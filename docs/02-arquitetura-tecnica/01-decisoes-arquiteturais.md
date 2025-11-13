# Decisões Arquiteturais (ADRs) - CorrePix

## Formato ADR

Cada decisão segue este formato:

```
# ADR-NNN: [Título da Decisão]

## Status
PROPOSED | ACCEPTED | DEPRECATED | SUPERSEDED

## Context
Por que essa decisão foi necessária?

## Decision
O que foi decidido?

## Consequences
Quais são as consequências (boas e ruins)?

## Alternatives Considered
Outras opções e por que não foram escolhidas
```

---

## ADR-001: TypeScript em Toda Stack

**Status:** ACCEPTED

**Context:**
- Time pequeno no MVP (3.5 FTE)
- Necessidade de rápido time-to-market
- Fácil contratação de devs em Brasil com TS
- Compartilhamento de tipos entre mobile, web e backend

**Decision:**
Usar TypeScript em:
- Backend: NestJS
- Web: Next.js
- Mobile: React Native
- Shared types: Package no monorepo

**Consequences:**
- ✅ Reduz bugs (type safety)
- ✅ Melhor DX (autocomplete, refactoring)
- ✅ Team ramp-up mais rápido
- ✅ Código compartilhado entre camadas
- ❌ Setup inicial mais complexo
- ❌ Maior bundle size (web/mobile)
- ❌ Learning curve se team não conhece

**Alternatives:**
- Python backend → Mais lento, menos type safety
- Go backend → Fora da expertise do team
- Kotlin mobile → Apenas Android, não iOS

---

## ADR-002: React Native (Expo) para Mobile

**Status:** ACCEPTED

**Context:**
- Necessidade de iOS + Android com time pequeno
- Expo permite deploy sem compilação local
- Comunidade grande em Brasil
- MVP em 8 semanas é agressivo

**Decision:**
Usar React Native com Expo (EAS build)
- MVP com Expo (simples, fast)
- V2+ avaliar eject se performance for crítica

**Consequences:**
- ✅ 1 código para iOS + Android
- ✅ Live reload rápido
- ✅ Expo EAS para CI/CD automático
- ✅ Community suporte em PT-BR
- ❌ Performance em lista grandes (geolocalização)
- ❌ Algumas APIs nativas não disponíveis
- ❌ Tamanho de app maior (Expo)

**Alternatives:**
- Native iOS + Android → Duplo effort, não viável MVP
- Flutter → Comunidade menor em Brasil, Pix menos maduro
- Ionic → Performance web fraca para mobile

**Notas:**
- Se performance for problema, migrar para EAS bare workflow
- Monitorar uptake em lojas (Play Store, App Store)

---

## ADR-003: Next.js para Web Admin

**Status:** ACCEPTED

**Context:**
- Admin painel precisa dashboards complexos
- Mesma linguagem (TypeScript) do backend
- Rápido desenvolvimento com shadcn/ui
- SSR pode ajudar com SEO (futuro marketing)

**Decision:**
Usar Next.js 14 (App Router) com Tailwind + shadcn/ui

**Consequences:**
- ✅ Rápido prototipagem
- ✅ Mesma linguagem backend
- ✅ API routes para proxying (opcional)
- ✅ Vercel deploy simples
- ❌ Overkill se precisa só SPA
- ❌ Vendor lock-in Vercel (optional)
- ❌ Learning curve App Router novo

**Alternatives:**
- React SPA → Seria feito, mas Next.js tem mais features
- Vue → Team não conhece, TS suporte menor

---

## ADR-004: PostgreSQL + PostGIS para Geo

**Status:** ACCEPTED

**Context:**
- Geolocalização é core para MVP (buscar missões próximas)
- PostGIS é SQL nativo (não requer serviço separado)
- PostgreSQL maduro, fácil de scale
- Community Pix em Brasil usa PG

**Decision:**
PostgreSQL 15+ com extensão PostGIS

**Consequences:**
- ✅ Queries de geo nativas (ST_Distance, ST_DWithin)
- ✅ Performance para ~100k registros
- ✅ ORM agnóstico (Prisma/TypeORM ambos suportam)
- ✅ Backup simples
- ❌ Curva de aprendizado PostGIS (se novo)
- ❌ Índices GIST precisam tuning
- ❌ Migração futura para NoSQL seria complexa

**Alternatives:**
- MongoDB + geospatial → Menos maduro para Pix, team tem mais exp com PG
- Elasticsearch → Overkill, complexo, mais caro
- Redis Geo → Só cache, não persistence

**Notas:**
- MVP testar geo queries cedo
- Índices GIST essencial para performance (semana 3)

---

## ADR-005: NestJS para Backend

**Status:** ACCEPTED

**Context:**
- Precisa estrutura clara (domínios, modules)
- Validação nativa importante (user inputs)
- Team conhece patterns OOP
- DI (Dependency Injection) reduz acoplamento

**Decision:**
NestJS 10 com arquitetura modular por domínio

**Consequences:**
- ✅ Estrutura clara (módulos, controllers, services)
- ✅ Validação integrada (class-validator)
- ✅ DI nativo (IoC container)
- ✅ Testing facilities boas
- ❌ Mais boilerplate que Express
- ❌ Overhead para casos simples
- ❌ Learning curve se não conhece

**Alternatives:**
- Express.js → Mais flexível mas estrutura cai em team
- Fastify → Performance melhor mas comunidade menor
- Django (Python) → Fora do stack TypeScript

**Decisão de Modularização:**
- UserModule (auth, perfil, KYC)
- MissionModule (CRUD, state machine)
- PaymentModule (Pix, wallet, transactions)
- GamificationModule (XP, badges, ranking)
- GeoModule (queries proximidade)
- AdminModule (suporte, moderação)
- NotificationModule (FCM, email, SMS)

---

## ADR-006: Prisma para ORM

**Status:** ACCEPTED

**Context:**
- Precisa type-safe queries (TypeScript)
- Schema como source of truth
- Migration management automático
- Ótima integração Next.js + NestJS

**Decision:**
Prisma 5.x como ORM padrão

**Consequences:**
- ✅ Type-safe queries
- ✅ Schema visual (Prisma Studio)
- ✅ Auto-generation de migrations
- ✅ Ótima DX (autocomplete)
- ❌ Performance em queries muito complexas
- ❌ Lock-in com Prisma (migração custosa)
- ❌ Raw SQL pode ser necessário (geo)

**Alternatives:**
- TypeORM → Mais flexível mas mais boilerplate
- Sequelize → Mais antigo, menos TS

**Notas:**
- PostGIS queries podem precisar raw SQL
- Prisma 5 tem beta support para raw SQL com type safety

---

## ADR-007: Redis para Cache + Sessions

**Status:** ACCEPTED

**Context:**
- Cache de missões por geo (5 min TTL)
- Rate limiting para endpoints críticos
- Sessions (JWT + refresh tokens)
- Pub/Sub para notificações futuras

**Decision:**
Redis 7+ gerenciado (Railway/Render)

**Consequences:**
- ✅ Performance de cache nativa
- ✅ Pub/Sub para eventos
- ✅ Rate limiting trivial
- ✅ TTL automático (expiração)
- ❌ Mais um serviço a manter
- ❌ Data não persistida por padrão
- ❌ Scaling horizontal mais complexo

**Alternatives:**
- Memcached → Simples mas sem features (pub/sub, ttl)
- Banco de dados → Mais lento, não é cache

**Notas:**
- MVP: Railway managed Redis (zero ops)
- Backups: configure snapshots se importante

---

## ADR-008: Railway/Render para Deploy (PaaS)

**Status:** ACCEPTED

**Context:**
- MVP não pode ter ops complexity
- Time pequeno sem DevOps dedicado
- Git-to-deploy é essencial
- Postgres + Redis managed ideais

**Decision:**
Railway ou Render (PaaS) para MVP
- Backend: Container (Docker)
- Database: Managed PostgreSQL
- Redis: Managed Redis
- CI/CD: GitHub Actions automático

**Consequences:**
- ✅ Zero ops (auto-scaling, backups, patches)
- ✅ Preview deployments
- ✅ GitHub integração nativa
- ✅ Custa menos que AWS/GCP bare metal
- ❌ Vendor lock-in (migração custosa)
- ❌ Menos control (não é IaC)
- ❌ Performance cap em plano small

**Alternatives:**
- AWS ECS/RDS → Mais control mas 10x ops
- Kubernetes (Render) → Overkill MVP
- VPS (DigitalOcean) → Mais barato mas ops

**Notas:**
- Se volume > 100k users, considerar k8s futuro
- Backup database antes de produção

---

## ADR-009: Pagar.me como Primary PSP

**Status:** ACCEPTED

**Context:**
- Pix é brasileiro, Pagar.me é brasileiro
- Webhooks confiáveis
- Suporte em português
- Documentação em PT

**Decision:**
Pagar.me como PSP principal
- Gerencianet como backup

**Consequences:**
- ✅ Suporte PT direto
- ✅ Integração Pix simples
- ✅ Webhooks + QR code nativo
- ❌ Fee mais alta que internationals
- ❌ Processamento pode ser lento (holiday)
- ❌ API menos maduro que Stripe

**Alternatives:**
- Stripe → Melhor API mas fee em dólar
- Gerencianet → Boa alternativa, usar como fallback
- Asaas → Mais voltado a SaaS

**Decision de Fallback:**
- Se Pagar.me falha: retry com Gerencianet
- Se ambas falham: marcar como PENDING, retry job noturno

---

## ADR-010: FCM para Push Notifications

**Status:** ACCEPTED

**Context:**
- Firebase é gratuito até certo volume
- React Native Expo integração nativa
- Cross-platform (iOS + Android)
- Google infrastructure robusta

**Decision:**
Firebase Cloud Messaging (FCM)

**Consequences:**
- ✅ Gratuito até volumes altos
- ✅ Integração Expo trivial
- ✅ Topics e targeting simples
- ✅ Analytics integrado
- ❌ Vendor lock-in (Google)
- ❌ Algumas mensagens não garantidas
- ❌ Latência pode ser alta em picos

**Alternatives:**
- Twilio SendGrid → Pago desde dia 1
- OneSignal → Mais features mas pago
- AWS SNS → Mais caro

**Notas:**
- Testar delivery rate em semana 6
- Implement fallback (polling) se crítico

---

## ADR-011: Estratégia de Autenticação (SMS + JWT)

**Status:** ACCEPTED

**Context:**
- Phone-first product (missões locais)
- SMS tem penetração alta em Brasil
- JWT simples, stateless
- OAuth pode vir futuro

**Decision:**
SMS code → JWT (access + refresh tokens)

**Consequences:**
- ✅ Sem senhas (menos phishing)
- ✅ SMS tem penetração alta BR
- ✅ Stateless (scale horizontal)
- ✅ Refresh tokens simples
- ❌ SMS SMS latência ocasional
- ❌ User churn se SMS falha
- ❌ Sem 2FA nativo

**Alternatives:**
- Email + Password → Menos comum em mobile BR
- OAuth (Google/Apple) → Bom para futuro
- Passkeys → Novo, menos tested

**Flow:**
1. POST /auth/send-code (insere phone)
2. SMS recebe 6-digit code (TTL 10 min)
3. POST /auth/verify-code (valida code)
4. Retorna accessToken (15 min) + refreshToken (7 dias)

---

## ADR-012: Geolocalização em Background (Executor)

**Status:** PROPOSED

**Context:**
- MVP: Geolocation on-demand (abrir app)
- V2: Background tracking (executor percorre rua)
- Privacy concern: só com permission explícita

**Decision:**
MVP: On-demand apenas
V2: Background + opt-in explícito

**Notas:**
- iOS: Precisa de entitlements especiais
- Android: Precisa de permission runtime
- Battery: Limitar updates a 30s intervals

---

## ADR-013: Plano de Roadmap (Feature Flags)

**Status:** ACCEPTED

**Context:**
- MVP precisa ser enxuto (1 tipo missão)
- V2 + features (badges, cívica, API)
- Precisa deplonar código sem ativar features

**Decision:**
Feature flags (Unleash ou simple env var)

```typescript
if (process.env.FEATURE_CIVIC_MISSIONS === 'true') {
  // Civic mission endpoints
}
```

**Consequences:**
- ✅ Deploy antes de launch
- ✅ A/B testing simples
- ✅ Gradual rollout
- ❌ Mais complexo na code
- ❌ Pode criar tech debt

**Alternatives:**
- Branches → Merge hell
- Tag versions → Menos flexível

---

## ADR-014: Atualizações Futuras

**Status:** OPEN (para ser revisado a cada sprint)

Este documento será atualizado com:
- ADR-015: Estratégia de caching avançada
- ADR-016: Migração para Kubernetes
- ADR-017: Integração com API pública
- ADR-018: Multi-idioma (i18n)
- ADR-019: Criptografia E2E para chats

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Tech Lead + Architecture
