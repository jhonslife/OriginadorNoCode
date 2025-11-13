# 📋 Runbooks Operacionais

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Índice

1. [Observação de Saúde](#observação-de-saúde)
2. [Incidentes Comuns](#incidentes-comuns)
3. [Escalação de Eventos](#escalação-de-eventos)
4. [Procedimentos de Manutenção](#procedimentos-de-manutenção)
5. [Disaster Recovery](#disaster-recovery)

---

## 🏥 Observação de Saúde

### Status Page Monitorado

**Endpoints críticos a monitorar:**
```
Backend:     /health → 200 OK
Database:    SELECT 1 → OK
Redis:       PING → PONG
Pagar.me:    POST /webhooks/health → OK
```

### Alertas Automáticos

| Alerta | Threshold | Ação |
|--------|-----------|------|
| CPU Backend | > 80% por 5 min | Escalar |
| Memória | > 85% | Escalar |
| DB Connections | > 80 de 100 | Escalar |
| API Latency | > 2s | Investigar |
| Error Rate | > 5% | Page on-call |
| Disponibilidade | < 99% em 1h | Page on-call |

---

## 🚨 Incidentes Comuns

### 1. Backend Down (503 Service Unavailable)

**Sintomas:**
- `/health` retorna 503
- API requests timing out

**Investigação (5 min):**
```bash
# SSH no servidor
ssh deploy@prod.correpix.com

# Verificar status dos containers
docker-compose ps

# Verificar logs do backend
docker-compose logs backend | tail -100

# Verificar CPU/Memória
docker stats backend

# Verificar conexões BD
docker-compose exec postgres psql -U correpix -d correpix_prod -c "SELECT count(*) FROM pg_stat_activity;"
```

**Resolução:**

**Se memória cheia:**
```bash
# Reiniciar backend (vai reconectar)
docker-compose restart backend

# Aguardar health check (30s)
sleep 30
curl http://localhost:3000/health
```

**Se BD offline:**
```bash
# Verificar PostgreSQL
docker-compose logs postgres | tail -50

# Se corrompido, restaurar backup
docker-compose down
docker volume rm correpix_postgres_data
docker-compose up -d postgres
# Executar script de restore
```

**Se fila Redis cheia:**
```bash
# Limpar fila antiga
docker-compose exec redis redis-cli FLUSHDB

# Reiniciar redis
docker-compose restart redis
```

---

### 2. Payment Webhook Falhando

**Sintomas:**
- Missões completadas mas não pagando
- Webhook POST retorna 500
- Logs: "Webhook handler error"

**Investigação (10 min):**
```bash
# Ver últimas tentativas do Pagar.me
# Dashboard: https://dashboard.pagar.me

# Verificar logs do backend
docker-compose logs backend | grep -i webhook | tail -20

# Verificar BD para pagamentos pendentes
docker-compose exec postgres psql -U correpix -d correpix_prod -c \
  "SELECT id, status, externalId, lastError FROM payments WHERE status != 'completed' ORDER BY createdAt DESC LIMIT 10;"
```

**Resolução:**

**Se webhook estava com timeout:**
```bash
# Verificar endpoint URL em Pagar.me dashboard
# Pode ser que URL_WEBHOOK_PRODUCTION esteja errada

# Testar webhook manualmente
curl -X POST http://localhost:3000/api/v1/payments/webhook/pix-confirmation \
  -H "Content-Type: application/json" \
  -H "X-Signature: test" \
  -d '{"id":"test","status":"paid"}'
```

**Se muitos pagamentos em backlog:**
```bash
# Rodar job de retry
docker-compose exec backend npm run jobs:retry-failed-payments

# Ou manualmente por ID
curl -X POST http://localhost:3000/api/v1/payments/payment-uuid/retry \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

### 3. Database Slow Queries

**Sintomas:**
- API latência > 2s
- Logs: "Query took 5000ms"
- Usuários reclamam de lentidão

**Investigação (15 min):**
```bash
# Conectar ao database
docker-compose exec postgres psql -U correpix -d correpix_prod

# Ver top queries lentas
SELECT query, calls, total_time, mean_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC LIMIT 10;

# Ver plano de execução
EXPLAIN ANALYZE SELECT * FROM missions WHERE status = 'active' ORDER BY reward DESC LIMIT 20;

# Ver índices faltantes
SELECT schemaname, tablename FROM pg_tables 
WHERE schemaname NOT IN ('pg_catalog', 'information_schema');
```

**Resolução:**

**Se falta índice:**
```sql
-- Exemplo: criar índice em missions
CREATE INDEX idx_missions_status_reward ON missions(status, reward DESC) WHERE status = 'active';

-- Analisar tabela
ANALYZE missions;
```

**Se conexões excessivas:**
```sql
-- Ver conexões
SELECT pid, usename, application_name, state FROM pg_stat_activity;

-- Matar conexão idle (se necessário)
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle' AND query_start < NOW() - INTERVAL '1 hour';
```

---

### 4. Fraude Detectada em Tempo Real

**Sintomas:**
- Admin alert: "Possível fraude detectada"
- User com reputação caindo rapidamente

**Ação Imediata:**

```bash
# Suspender usuário AGORA
curl -X PATCH http://localhost:3000/api/v1/admin/users/USER_ID/action \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "suspend",
    "reason": "Fraude detectada em tempo real",
    "duration": 0
  }'

# Verificar histórico
curl http://localhost:3000/api/v1/admin/users/USER_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.auditLog'
```

---

### 5. Redis Memory Full

**Sintomas:**
- Redis returning "OOM command not allowed"
- Cache não funcionando
- Backend logs: Redis connection refused

**Investigação:**
```bash
docker-compose exec redis redis-cli

# Ver memory stats
INFO memory

# Ver top keys by size
--bigkeys

# Ver expiração
RANDOMKEY
TTL <key>
```

**Resolução:**
```bash
# Aumentar max memory no docker-compose.yml
# ou

# Limpar dados antigos
docker-compose exec redis redis-cli EVAL "
  local keys = redis.call('KEYS', 'cache:*')
  for i=1,#keys do
    redis.call('DEL', keys[i])
  end
  return #keys
" 0

# Ou flush tudo (cuidado!)
docker-compose exec redis redis-cli FLUSHDB
```

---

## 📊 Escalação de Eventos

### On-Call Rotation

**Semana 1:** João (06h-18h), Maria (18h-06h)  
**Semana 2:** Pedro (06h-18h), Ana (18h-06h)

### Escalação por Severidade

**P1 (Crítico - 5 min response):**
- Plataforma completamente down
- Pagamentos não processando
- Fraude massiva detectada
- Violation LGPD

→ **Ação:** Page on-call + Tech Lead + CTO

**P2 (Alto - 15 min response):**
- Latência > 5s
- Taxa erro > 10%
- Webhook falhando consistentemente
- BD offline

→ **Ação:** Slack #incidents + page on-call

**P3 (Médio - 1h response):**
- Latência 2-5s
- Taxa erro 2-10%
- Feature específica com bug

→ **Ação:** Slack channel, planeja fix

**P4 (Baixo - Backlog):**
- Issues cosméticas
- Performance otimizações
- Melhorias UX

→ **Ação:** Adiciona ao backlog

---

## 🔧 Procedimentos de Manutenção

### Daily Tasks (9:00 AM)

```bash
# 1. Verificar saúde (script automático)
./scripts/health-check.sh

# 2. Review logs da noite
docker-compose logs backend --since 12h | grep ERROR

# 3. Verificar BD backup
aws s3 ls s3://correpix-backups/daily/ --recursive | tail -5

# 4. Top issues overnight
curl http://localhost:3000/api/v1/admin/alerts?severity=P2,P3 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Weekly Maintenance (Segunda 22:00 UTC)

```bash
# 1. Backup completo
./scripts/backup-database.sh

# 2. Atualizar indices BD
docker-compose exec postgres psql -U correpix -d correpix_prod -c "VACUUM ANALYZE;"

# 3. Limpar logs antigos (> 30 dias)
docker-compose exec backend npm run jobs:clean-old-logs

# 4. Cache invalidation (se necessário)
docker-compose exec redis redis-cli FLUSHDB
```

### Monthly Maintenance (1º do mês, 22:00 UTC)

```bash
# 1. Security audit
./scripts/security-audit.sh

# 2. Backup restore test
./scripts/test-backup-restore.sh

# 3. Failover drill
# Simular falha de BD, testar recovery

# 4. Performance benchmarking
./scripts/performance-test.sh
```

---

## 🔄 Disaster Recovery

### Cenário: Perda Total de Dados BD

**RTO (Recovery Time Objective):** 15 min  
**RPO (Recovery Point Objective):** Última backup diária (24h)

**Procedimento:**

```bash
# 1. Verificar backup mais recente
aws s3 ls s3://correpix-backups/daily/ --recursive | tail -1

# 2. Parar aplicação
docker-compose down

# 3. Backup do volume corrompido (para análise)
sudo tar czf /backups/postgres_corrupted_$(date +%s).tar.gz /var/lib/docker/volumes/correpix_postgres_data/

# 4. Remover volume
docker volume rm correpix_postgres_data

# 5. Restaurar de backup
aws s3 cp s3://correpix-backups/daily/correpix_db_latest.sql.gz /tmp/
gunzip /tmp/correpix_db_latest.sql.gz

# 6. Iniciar BD vazio
docker-compose up -d postgres
sleep 10

# 7. Restaurar dados
docker-compose exec -T postgres psql -U correpix < /tmp/correpix_db_latest.sql

# 8. Verificar integridade
docker-compose exec postgres psql -U correpix -d correpix_prod -c "SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM missions;"

# 9. Iniciar aplicação
docker-compose up -d

# 10. Verificar saúde
curl http://localhost:3000/health
```

### Cenário: Redis Corrompido

**RTO:** 2 min (sem histórico)

```bash
# 1. Verificar status
docker-compose logs redis | tail -20

# 2. Se corrompido, limpar
docker volume rm correpix_redis_data

# 3. Reiniciar
docker-compose up -d redis

# 4. Cache será reconstruído automaticamente
```

### Cenário: App Code Broken Deploy

**RTO:** 5 min

```bash
# 1. Rollback para versão anterior
git revert HEAD~1

# 2. Rebuild image
docker build -t correpix/backend:latest ./apps/backend

# 3. Redeploy
docker-compose up -d backend

# Ou rápido:
docker-compose down
git checkout HEAD~1
docker-compose up -d
```

---

## 📞 Contatos de Emergência

```
On-Call Engineer: /find on-call in PagerDuty
Tech Lead: tech-lead@correpix.com
CTO: cto@correpix.com
Pagar.me Support: +55 (11) 3024-1000
AWS Support: https://console.aws.amazon.com/support/
```

---

## 📝 Checklist de Incidente

Quando abrir um incidente:

- [ ] Criar ticket em #incidents Slack
- [ ] Designar owner
- [ ] Começar logging timeline
- [ ] Comunicar stakeholders
- [ ] Começar investigação
- [ ] Implementar fix
- [ ] Testar fix
- [ ] Deploy
- [ ] Monitorar 1h pós-fix
- [ ] Fechar ticket
- [ ] Post-mortem em 24h

---

## 🎓 Recursos

- [runbooks/database.md](database.md) - Database específico
- [runbooks/payments.md](payments.md) - Pagamentos específico
- [runbooks/security.md](security.md) - Segurança específico

