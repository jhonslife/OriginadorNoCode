# Arquitetura de Alto Nível - CorrePix

## 🏗️ Visão Macro

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          CLIENTES (Frontend)                             │
├────────────────────────┬────────────────────────────┬───────────────────┤
│ React Native (Expo)    │ Next.js Web Admin          │ Public Dashboard  │
│ iOS + Android (1 code) │ Painel empresas/prefeitura │ (Dados urbanos)   │
└──────────┬─────────────┴────────────┬───────────────┴─────────┬─────────┘
           │                          │                         │
           │ HTTPS REST API (JSON)    │                         │
           │                          │                         │
┌──────────┴──────────────────────────┴─────────────────────────┴─────────┐
│                       API GATEWAY (Optional)                             │
│  ├─ Rate Limiting        ├─ JWT Validation        ├─ CORS              │
│  └─ Request Routing      └─ Logging               └─ Caching           │
└────────┬────────────────────────────────────────────────────────────────┘
         │
┌────────┴────────────────────────────────────────────────────────────────┐
│                        BACKEND (NestJS)                                  │
├─────────────────────┬─────────────────┬──────────────┬──────────────────┤
│ UserModule          │ MissionModule   │ PaymentMod   │ AdminModule      │
│ ├─ AuthController   │ ├─ Missions     │ ├─ Wallet    │ ├─ KYC           │
│ ├─ Users Service    │ ├─ Acceptance   │ ├─ Pix Mgmt  │ ├─ Disputes      │
│ └─ KYC Service      │ └─ Approval     │ └─ Payout    │ └─ Reporting     │
│                     │                 │              │                  │
│ GamificationModule  │ GeoModule       │ NotificationM│ IntegrationsM    │
│ ├─ XP Calc          │ ├─ Geolocation  │ ├─ Push      │ ├─ Pagar.me      │
│ ├─ Badges           │ ├─ Heatmap      │ ├─ Email     │ ├─ Google Maps   │
│ └─ Ranking          │ └─ Analytics    │ └─ SMS       │ └─ Twilio        │
└────┬────────────────┼─────────────────┼──────────────┼──────────────────┘
     │                │                 │              │
     │ ORM (Prisma)   │                 │              │
     │                │                 │              │
┌────┴────────────────┴─────────────────┴──────────────┴──────────────────┐
│                    DATA LAYER (PostgreSQL)                               │
├─────────────────────────────────────────────────────────────────────────┤
│ Tables:                                                                   │
│  ├─ users, addresses, kyc_records, sessions                             │
│  ├─ missions, mission_assignments, evidence                             │
│  ├─ wallets, transactions, payment_intents                              │
│  ├─ user_stats, badges, reputations                                     │
│  ├─ civic_missions, urban_snapshots                                     │
│  └─ disputes, admin_logs                                                │
│                                                                          │
│ Extensions:                                                              │
│  ├─ PostGIS (Geolocation: ST_Distance, ST_DWithin, heatmaps)           │
│  └─ UUID, JSON, ARRAY (modern SQL)                                      │
└────┬────────────────────────────────────────────────────────────────────┘
     │
┌────┴────────────────────────────────────────────────────────────────────┐
│                    CACHE & SESSION (Redis)                               │
├─────────────────────────────────────────────────────────────────────────┤
│  ├─ Sessions: JWT refresh tokens                                         │
│  ├─ Cache: Missões por região (15 min TTL)                              │
│  ├─ Rate Limit: 100 req/min por IP/user                                 │
│  ├─ Pub/Sub: Real-time notifications                                    │
│  └─ Queues: BullMQ (future: async tasks)                                │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📡 Fluxos de Dados Críticos

### Fluxo 1: Criar & Aceitar Missão

```
[Solicitante]
    ↓ POST /missions
[API → MissionService]
    ↓ Create mission (DRAFT status)
[Database → mission record]
    ↓ POST /missions/:id/publish
[MissionService → Geo search]
    ↓ Find executors nearby (10km radius)
[Redis cache → nearby missions list]
    ↓ Push notification (FCM)
[Executores] ← "Nova missão perto de você!"
    ↓ GET /missions (com geo filter)
[API → query PostGIS]
    ↓ SELECT * WHERE ST_DWithin(location, user_pos, 2km)
[Resultados com distância]
    ↓ POST /missions/:id/accept [Executor]
[API → MissionService]
    ↓ Update status = ACCEPTED
[Notify solicitante]
    ↓ Email/Push: "João aceitou sua missão"
```

### Fluxo 2: Pagamento (Pix)

```
[Solicitante cria missão com valor]
    ↓ POST /missions (amount = 10000 centavos = R$ 100)
[API → PaymentService]
    ↓ Generate Pix QR Code (via PSP)
[Pagar.me / Gerencianet]
    ← QR Code + Copia e Cola
[Solicitante] receives QR
    ↓ Abre app bancário, scaneia QR
[Banco] confirms payment
    ↓ Webhook → PSP → Our backend
[PaymentService]
    ├─ Parse webhook
    ├─ Verify signature
    ├─ Mark payment as RECEIVED
    └─ Update mission status = PAID_AWAITING_EXECUTOR
[Executor] ← "Missão pronta para começar"
    ↓ [Executor executa]
[Executor submits evidence]
    ├─ Upload fotos
    ├─ Mark as DELIVERED
    └─ Wait for approval
[Solicitante] ← "Missão entregue, aprovar?"
    ↓ POST /missions/:id/approve
[API → PaymentService]
    ├─ Calculate: R$ 100 (total) - 12% taxa (R$ 12) = R$ 88
    ├─ Credit wallet do executor: +88 centavos
    ├─ Record transaction
    └─ Call PSP: Pix Saque (transfer to executor's Pix key)
[PSP] → Transfer via Pix
[Executor wallet] ← R$ 88 received ✅
[Executor app] ← Notificação: "Ganhou R$ 88!"
```

### Fluxo 3: Dados Urbanos (Heatmap)

```
[Executor completa missão CÍVICA]
    ├─ Type: CIVIC (e.g., "Buraco na rua")
    ├─ Location: Geo point
    ├─ Photo: Evidence
    └─ Status: APPROVED
        ↓
[Database] ← civic_missions record criado
    ↓
[Nightly job / Real-time aggregation]
    ├─ ST_Buffer + ST_Intersects
    ├─ Group by quadrante (H3 ou grid)
    ├─ Count by problem_type
    └─ Store in urban_snapshots
        ↓
[Public API] → GET /public/heatmap?city=SP
    ├─ Query urban_snapshots (cached Redis 1h)
    └─ Return GeoJSON
        ↓
[Prefeitura / Dashboard] ← Heatmap visual
    ├─ Red zones (high concentration)
    ├─ Filter by problem type
    └─ Export CSV
```

---

## 🔀 Padrões Arquiteturais

### 1. Domain-Driven Design (DDD)

Cada domínio tem sua própria **bounded context**:

```
UserModule
├─ Entities: User, Address, Session
├─ ValueObjects: PhoneNumber, Pix, CPF
├─ Aggregates: UserAggregate
├─ Repositories: UserRepository
├─ Services: AuthService, KYCService
└─ Events: UserCreatedEvent, KYCApprovedEvent

MissionModule
├─ Entities: Mission, MissionAssignment
├─ ValueObjects: Coordinate, TaskType
├─ Aggregates: MissionAggregate
├─ State Machine: MissionState
├─ Events: MissionCreatedEvent, MissionCompletedEvent
└─ Services: MissionService
```

### 2. Repository Pattern

```typescript
// Interface (abstração)
interface IUserRepository {
  create(user: User): Promise<User>
  findById(id: UUID): Promise<User | null>
  findByPhone(phone: string): Promise<User | null>
  update(user: User): Promise<User>
  delete(id: UUID): Promise<void>
}

// Implementation (Prisma)
export class PrismaUserRepository implements IUserRepository {
  constructor(private prisma: PrismaClient) {}
  
  async create(user: User): Promise<User> {
    return this.prisma.user.create({ data: user })
  }
}
```

### 3. Service Layer

```typescript
export class MissionService {
  constructor(
    private repo: IMissionRepository,
    private geoService: GeoService,
    private paymentService: PaymentService,
    private notificationService: NotificationService,
  ) {}

  async createMission(input: CreateMissionInput): Promise<Mission> {
    // Validation, business logic
    const mission = new Mission(input)
    await this.repo.save(mission)
    // Emit event
    this.eventBus.emit(new MissionCreatedEvent(mission))
    return mission
  }
}
```

### 4. Event-Driven (Future)

```
MissionCompletedEvent (Domain Event)
  ├─ PaymentService listens → Process payment
  ├─ GamificationService listens → Award XP/badges
  ├─ NotificationService listens → Send notification
  └─ AnalyticsService listens → Log analytics
```

---

## 🔐 Segurança de Arquitetura

### Defense in Depth

```
Layer 1: Network
  ├─ HTTPS/TLS (certificate pinning mobile)
  └─ CDN (Cloudflare)

Layer 2: API Gateway
  ├─ Rate limiting (Redis)
  ├─ DDoS protection
  └─ Request validation

Layer 3: Application
  ├─ Input validation (class-validator)
  ├─ SQL injection protection (ORM)
  ├─ XSS protection (sanitization)
  ├─ CSRF protection (web)
  └─ Auth (JWT + refresh tokens)

Layer 4: Database
  ├─ Criptografia em repouso
  ├─ User isolation (row-level security)
  ├─ Audit logging
  └─ Backups encrypted

Layer 5: Data
  ├─ Sensitive fields encrypted (Pix key, CPF)
  └─ Anônimo para dados urbanos
```

---

## 📊 Desempenho & Escalabilidade

### Índices Críticos (PostgreSQL)

```sql
-- Geolocation queries (essencial para MVP)
CREATE INDEX idx_missions_location ON missions USING GIST(location);

-- User searches
CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_status ON users(status);

-- Mission queries
CREATE INDEX idx_missions_status_published ON missions(status) 
  WHERE status = 'PUBLISHED';
CREATE INDEX idx_missions_creator_id ON missions(creator_id);

-- Geo + Status combo
CREATE INDEX idx_missions_geo_status ON missions USING GIST(location) 
  WHERE status = 'PUBLISHED';
```

### Caching Strategy

```
Hot Data (Redis TTL)
├─ Nearby missions by user: 5 min
├─ User profile: 1 hour
├─ Rankings: 1 hour
└─ Heatmap aggregates: 1 hour

Cold Data (DB)
├─ Mission history: Direct query
├─ Detailed transactions: Direct query
└─ Audit logs: Direct query (slow queries OK)
```

### Horizontal Scaling

```
Phase 1 (MVP): Single backend instance
  └─ ~1k concurrent users

Phase 2 (Kubernetes): Multiple replicas
  ├─ Load balancer (NGINX)
  ├─ 3 backend pods (auto-scale)
  └─ Shared DB + Redis

Phase 3 (Microsservices): Optional future
  ├─ UserService (horizontal)
  ├─ MissionService (horizontal)
  ├─ PaymentService (critical)
  └─ Async queue (BullMQ)
```

---

## 🔌 Integrações Externas

### Critical Path (MVP)

```
1. Pagar.me / Gerencianet
   ├─ POST /qr-codes (generate Pix)
   ├─ Webhook: pix.received
   └─ POST /pix-transfers (saque)

2. Twilio / AWS SNS
   ├─ SMS OTP (login)
   └─ Optional: WhatsApp

3. Firebase Cloud Messaging (FCM)
   ├─ Push notifications
   └─ Topic subscriptions (city-based)

4. Google Maps / Mapbox
   ├─ Reverse geocoding (address from coords)
   ├─ Distance matrix
   └─ Mobile SDK for React Native
```

### Nice to Have (V2)

```
1. KYC Provider (Smile/Socure)
   └─ Liveness check + document recognition

2. Sentry / DataDog
   └─ Error tracking, performance monitoring

3. Segment / Mixpanel
   └─ Product analytics

4. Sendgrid
   └─ Transactional emails
```

---

## 📈 Observabilidade

### The Three Pillars

```
1. LOGS
   ├─ Format: JSON with request-id
   ├─ Level: INFO (default), ERROR, WARN
   ├─ Retention: 7 days (hot), 90 days (archive)
   └─ Tool: CloudWatch / Loki

2. METRICS
   ├─ Request latency (p50, p95, p99)
   ├─ Error rate (4xx, 5xx)
   ├─ Business: missions/day, revenue, users
   └─ Tool: Prometheus + Grafana

3. TRACES
   ├─ Request tracing (OpenTelemetry)
   ├─ Service dependencies
   └─ Tool: Jaeger / Datadog APM
```

### Alerts (SLA-based)

```
CRITICAL
├─ API error rate > 5% → Page oncall
├─ DB connection pool exhausted → Page oncall
└─ Pix webhook failures > 3 → Email + Slack

WARNING
├─ Latency p95 > 2s → Slack
├─ Cache miss rate > 20% → Slack
└─ Disk usage > 80% → Email
```

---

## 🚀 Deployment Strategy

### MVP (PaaS)

```
Opção 1: Railway
├─ GitHub push → Auto-build Docker image
├─ Deploy (zero-downtime)
└─ Scale: CPU/RAM slider

Opção 2: Render
├─ Similar ao Railway
├─ PostgreSQL managed
└─ Redis add-on available

Opção 3: Fly.io
├─ Global deployment (edge cases futuro)
└─ Similar workflow
```

### CI/CD Pipeline (GitHub Actions)

```
trigger: Push to main
  ├─ Run tests (Jest)
  ├─ Lint (ESLint)
  ├─ Build Docker image
  ├─ Push to registry
  └─ Deploy to Railway
       ├─ Run migrations (Prisma)
       ├─ Health check
       └─ Smoke tests
```

---

## 🔗 Relações Entre Camadas

```
Controller (HTTP endpoint)
  ├─ Parse request
  ├─ Call Service
  ├─ Format response
  └─ HTTP status

Service (Business logic)
  ├─ Validate input
  ├─ Call Repository
  ├─ Orchestrate operations
  └─ Emit domain events

Repository (Data access)
  ├─ Query builder (ORM)
  ├─ Return entities
  └─ Throw domain exceptions

Entity (Business rules)
  ├─ Properties
  ├─ Methods (invariants)
  └─ Equals & hash
```

---

## 📋 Checklist de Implementação

- [ ] Database setup (PostgreSQL + PostGIS)
- [ ] ORM (Prisma) + migrations
- [ ] API base project (NestJS scaffolding)
- [ ] Auth middleware (JWT)
- [ ] Rate limiting (Redis)
- [ ] Geo queries (PostGIS test)
- [ ] Payment provider integration (Webhook test)
- [ ] Push notification setup (FCM)
- [ ] Logging (structured logs)
- [ ] Error handling (consistent)
- [ ] Documentation (OpenAPI/Swagger)
- [ ] Deployment (first container build)

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Tech Lead + Architecture
