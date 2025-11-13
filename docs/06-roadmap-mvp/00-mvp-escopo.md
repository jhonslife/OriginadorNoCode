# MVP - Escopo & Roadmap - CorrePix

## 🎯 Definição do MVP

**MVP** = Produto mínimo viável com apenas 1 tipo de missão bem executado

**Objetivo:** Validar produto-market fit, não cobertura máxima de features

**Timeline:** 8 semanas (2 sprints de 4 semanas cada)

---

## ✅ O que ENTRA no MVP

### 1. Core Loop (Essencial)

```
┌─────────────────┐
│ Executor        │
├─────────────────┤
│ 1. Cadastro     │ ← Telefone + Nome + CPF + Pix
│ 2. Login        │ ← SMS code
│ 3. Home Feed    │ ← Missões próximas (geo)
│ 4. Aceitar      │ ← 1 missão
│ 5. Entregar     │ ← Foto + geotag
│ 6. Ganha XP     │ ← +50 XP
└─────────────────┘

┌──────────────────┐
│ Solicitante      │
├──────────────────┤
│ 1. Cadastro      │ ← Email + Pix
│ 2. Login         │ ← SMS code
│ 3. Criar missão  │ ← Título + foto + valor
│ 4. Paga via Pix  │ ← QR code
│ 5. Aguarda       │ ← Executor executa
│ 6. Aprova        │ ← Review foto
│ 7. Paga executor │ ← Via Pix automático
└──────────────────┘
```

### 2. Tipos de Missão

**Apenas 1 tipo MVP: PRESENCIAL SIMPLES**

Exemplos:
- Buscar pacote no Correios
- Levar documento para órgão público
- Comprar algo e entregar
- Tirar foto em um local

**Não entra:** Missões digitais, cívicas (V2)

### 3. Plataforma & Clientes

```
Mobile App (React Native + Expo)
├─ iOS
├─ Android (primário)
└─ Deploy via Expo EAS (beta)

Web Admin Panel (Next.js)
├─ Painel suporte básico
└─ Visualização de missões/usuários

NÃO ENTRA: App web para usuários finais (V2)
```

### 4. Funcionalidades Incluídas

| Feature | MVP | Notas |
|---------|-----|-------|
| **Auth** | SMS/email + JWT | Sem OAuth V2 |
| **Geolocalização** | Missões próximas (2km) | Sem algoritmo ML |
| **Pagamentos** | Pix básico (QR + CT) | 1 PSP apenas |
| **Gamificação** | Nível + XP + rating 1-5 | Sem badges V2 |
| **Reputação** | Score simples | Sem sistema complexo |
| **Suporte** | Chat + search (admin) | Sem ticket system |
| **Notificações** | Push via FCM | Sem email V2 |
| **Analytics** | Logs + dashboards básicos | Sem BI avançado |

---

## ❌ O que NÃO ENTRA no MVP

| Feature | Motivo | V2? |
|---------|--------|-----|
| Badges customizadas | Complexo, não essencial | ✅ Sim |
| Ranking por bairro | Legal mas pode waiting | ✅ Sim |
| Heatmap de problemas | Requer muitos dados | ✅ Sim |
| Painel B2B (empresas) | Foco em produto core | ✅ Sim |
| KYC avançado (vídeo) | Pode ser manual inicial | ✅ Sim |
| Integração com Stripe/PayPal | Só Pix (Brasil focused) | ❌ Não |
| API pública | Requer versioning | ✅ Sim |
| Multi-idioma | Português primeiro | ✅ Sim |
| Websocket real-time | HTTP polling OK | ✅ Sim |
| Criptografia E2E | Não urgente | ✅ Sim |

---

## 🗓️ Cronograma (8 Semanas)

### Sprint 1 (Semanas 1-2): Fundação & Setup

**Objetivo:** Infra pronta, autenticação funcionando

#### Semana 1: Project Setup & Database

```
Backend:
  ├─ NestJS scaffold
  ├─ Prisma setup + PostgreSQL local
  ├─ Migrations
  ├─ Seed data (fake data para testes)
  └─ Docker compose

Frontend Mobile:
  ├─ Expo project
  ├─ Navigation setup (React Navigation)
  ├─ Zustand store structure
  └─ API client (axios)

Frontend Web:
  ├─ Next.js setup
  ├─ Tailwind + shadcn/ui
  └─ Basic layout

DevOps:
  ├─ Railway account + setup
  ├─ GitHub actions CI/CD
  └─ Deployment script
```

**Entrega:** Ambiente local setup, sem features ainda

#### Semana 2: Authentication

```
Backend:
  ├─ JWT + refresh tokens
  ├─ SMS via Twilio/AWS SNS
  ├─ Rate limiting (login endpoints)
  ├─ User repository pattern
  └─ Tests (30% coverage)

Mobile:
  ├─ Tela de login (SMS code)
  ├─ State management (auth store)
  ├─ Token storage (Secure Store)
  └─ Redirect to home if authenticated

Web Admin:
  ├─ Login page
  ├─ Protected routes (layout)
  └─ Logout
```

**Entrega:** Autenticação via SMS funcionando

---

### Sprint 2 (Semanas 3-4): Missões Core

**Objetivo:** Create + list + accept missão funcionando

#### Semana 3: Missões (Backend + Geo)

```
Backend:
  ├─ Mission entity + repository
  ├─ Create mission endpoint
  ├─ Publish mission endpoint
  ├─ PostGIS setup + nearby query
  ├─ State machine (DRAFT → PUBLISHED)
  └─ Tests

Database:
  ├─ PostGIS extension installed
  ├─ Indices otimizados
  └─ Test queries
```

**Entrega:** Criar missão + query de proximidade

#### Semana 4: Mobile UI + Acceptance

```
Mobile:
  ├─ Home screen com feed de missões
  ├─ Map (react-native-maps) mostrando próximas
  ├─ Missão detail screen
  ├─ Accept mission button
  ├─ Geolocation permission + tracking
  └─ Tests

Backend:
  ├─ Accept mission endpoint
  ├─ Mission assignment creation
  ├─ Notifications (FCM setup)
  └─ Tests
```

**Entrega:** MVP mobile funcional (cadastro → aceitar missão)

---

### Sprint 3 (Semanas 5-6): Execução & Pagamentos

**Objetivo:** Executar missão + aprovar + pagar

#### Semana 5: Mission Execution + Evidence

```
Mobile:
  ├─ Mission started screen
  ├─ Camera integration (foto)
  ├─ Geotag capture (expo-location)
  ├─ Submit evidence
  └─ Signature pad (react-native-signature-canvas)

Backend:
  ├─ Evidence upload endpoint
  ├─ S3 integration (imagens)
  ├─ State transition (delivered)
  ├─ Notifications
  └─ Tests

Web Admin:
  ├─ Mission detail com evidence
  ├─ Approve/reject button
  └─ Logs
```

**Entrega:** Executor pode entregar com fotos

#### Semana 6: Pagamentos (Pix)

```
Backend:
  ├─ PSP integration (Pagar.me/Gerencianet)
  ├─ QR code generation endpoint
  ├─ Webhook receiver (pix.received)
  ├─ Wallet creation + transactions
  ├─ Payout endpoint (Pix Saque)
  └─ Tests

Mobile Solicitante:
  ├─ Criar missão com preço
  ├─ Tela de QR code (exibir)
  ├─ Payment confirmation screen
  └─ Wallet view (saldo)

Mobile Executor:
  ├─ Wallet view (saldo)
  ├─ Saque button
  └─ Transaction history

Web Admin:
  ├─ Transaction logs
  ├─ Manual override (refund, etc)
  └─ Revenue dashboard
```

**Entrega:** Fluxo completo de pagamento funcionando

---

### Sprint 4 (Semanas 7-8): Polish + Launch

**Objetivo:** Bug fixes, performance, deploy

#### Semana 7: Gamification + Polish

```
Mobile:
  ├─ XP system (award on complete)
  ├─ Level calculation
  ├─ User stats screen
  ├─ Rating system (1-5 stars)
  ├─ Performance optimization
  └─ Bug fixes

Backend:
  ├─ XP endpoints
  ├─ Stats calculation
  ├─ Rating aggregation
  ├─ Caching (Redis)
  └─ Tests
```

**Entrega:** Gamificação básica funcionando

#### Semana 8: Testing + Deploy

```
QA:
  ├─ End-to-end testing (todos os flows)
  ├─ Performance testing (latency)
  ├─ Security testing (inputs, auth)
  ├─ Device testing (multiple Android devices)
  └─ Bug report + fixes

Deploy:
  ├─ Production database setup
  ├─ Railway deployment
  ├─ Health checks
  ├─ Monitoring setup (Sentry, logs)
  ├─ Expo build + store (TestFlight/Google Play beta)
  └─ Smoke tests

Docs:
  ├─ Atualizar API docs (Swagger)
  ├─ Runbook de suporte
  └─ Incident response plan
```

**Entrega:** MVP em produção para testes de beta

---

## 📊 Velocity & Estimativa

### Story Points por Sprint

| Sprint | US | Points | Days | Vel |
|--------|-----|--------|------|-----|
| 1 | 8 | 21 | 10 | 2.1 |
| 2 | 12 | 34 | 10 | 3.4 |
| 3 | 14 | 42 | 10 | 4.2 |
| 4 | 10 | 28 | 10 | 2.8 |
| **Total** | **44** | **125** | **40** | **3.1** |

**Assumptions:**
- 1 backend dev (full-stack NestJS + Prisma)
- 1 mobile dev (React Native)
- 1 web dev (Next.js admin)
- Sem product/design delays

---

## 🧪 QA & Testing

### Test Coverage Target (Sprint 4)

```
Unit Tests:
├─ Services: >80%
├─ Utils: >90%
└─ Controllers: >40% (integration focus)

Integration Tests:
├─ Auth flow
├─ Mission flow (create → accept → deliver → pay)
├─ Payment flow
└─ Geolocation queries

E2E Tests (Cypress/Playwright):
├─ Happy path: executor
├─ Happy path: solicitante
├─ Edge cases (cancelamento, etc)
└─ Performance baseline

Coverage Total: >70%
```

### Bugs Conhecidos (Aceitáveis MVP)

```
❓ KNOWN ISSUES (A RESOLVER V2):

1. Geolocalização pode falhar em algumas regiões
   → Workaround: Manual address input
   
2. Upload de fotos lento em 3G
   → Workaround: Compression automática
   
3. Push notifications ocasionalmente atrasadas
   → Workaround: Polling na tela home

4. Rating 1-5 não persiste em edge cases
   → Workaround: Admin pode forçar

5. Pix webhook pode durar até 30 min
   → Workaround: Polling no backend job

❌ NÃO ACEITÁVEL (MUST FIX):
- Payment loss (nunca perder transação)
- Auth bypass
- Crash on startup
- Missão duplicada no BD
```

---

## 🚀 Métricas de Sucesso (MVP)

### Técnicas

```
Latência:
  ├─ P50: < 500ms
  ├─ P95: < 2s
  └─ P99: < 5s

Uptime: >= 99%
Error Rate: < 1%
```

### Produto

```
Adoption:
  ├─ 100 usuários no dia 1
  ├─ 500 usuários na semana 1
  └─ 1.000 usuários no mês 1

Engagement:
  ├─ 30-day retention: >= 40%
  ├─ Daily active users: >= 20%
  └─ Missions/day: >= 50

Revenue:
  ├─ Primeira missão paga na hora H
  ├─ GMV: R$ 5k na primeira semana
  └─ Margem: >= 12% (antes CS)

NPS:
  ├─ Executor: >= +30
  ├─ Solicitante: >= +35
  └─ Churn rate: <= 50% M1
```

---

## 📋 Dependências & Riscos

### Riscos Críticos

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|--------|-----------|
| PSP (Pagar.me) atrasa | Média | Crítico | Ter backup (Gerencianet) |
| PostGIS complexity | Baixa | Alto | Dev sênior, testes cedo |
| Apple TestFlight rejection | Média | Alto | Revisar guidelines cedo |
| Auth SMS falha | Baixa | Crítico | Backup email, manual code |
| Geolocation no Android | Baixa | Médio | Fallback manual address |

### Dependências Externas

```
Críticas:
├─ Pagar.me API (account aprovado)
├─ Google Maps API key
├─ Firebase (FCM credentials)
└─ Twilio (SMS)

Nice-to-have:
├─ PostGIS expertise
├─ iOS dev experience
└─ DevOps expertise
```

---

## 🎯 Critério de Conclusão (Done Definition)

### Por Feature

```
✅ DONE quando:

1. Code review aprovado (2+ reviewers)
2. Tests automatizados passing (>70% coverage)
3. Documentação atualizada (código + specs)
4. Funcionando localmente (dev machine)
5. Deployado em staging
6. QA testing passou
7. Documentação de produto (release notes)
```

### Sprint Done

```
✅ SPRINT DONE quando:

1. Todas user stories completed
2. Total de bugs < 3 critical
3. Retrospectiva realizada
4. Release notes prontas
5. Deployment checklist 100%
6. Stakeholder sign-off
```

---

## 📞 Contatos & Decisões

| Decisão | Dono | Status |
|---------|------|--------|
| PSP choice (Pagar.me vs Gerencianet) | CEO | ⏳ Pending |
| Cidades iniciais (SP, RJ, etc) | Product | ⏳ Pending |
| Launch date | CEO + Tech | ⏳ Pending |
| Limite de missão/usuário | Product | ⏳ Pending |
| Primeira taxa (%) | CEO | ⏳ Pending |

---

## 📚 Recursos MVP

```
Time:
├─ Backend Lead: 1 dev
├─ Mobile Lead: 1 dev
├─ Web/Admin: 1 dev
├─ Product Manager: 0.5 FTE
├─ QA: 0.5 FTE
└─ Total: 3.5 FTE

Budget (Estimate):
├─ Infra (Railway): $500/mês
├─ Services (FCM, Maps, SMS): $1k/mês
├─ PSP fees: 2-3% GMV
└─ Contingency (15%): $250/mês

Timeline:
├─ Setup & hiring: 2 semanas
├─ Development: 8 semanas
├─ Beta & fixes: 2 semanas
└─ Launch: Semana 12
```

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Product + Tech Lead
