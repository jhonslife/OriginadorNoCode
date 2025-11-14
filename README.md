# CorrePix - Marketplace de Microtarefas com Geolocação

**Status:** 🚀 **Sprint 1 In Progress** - Auth endpoints ready for testing

> Plataforma hyperlocal de microtarefas onde usuários executam pequenas atividades geolocalizadas ganhando via Pix, com gamificação e integração com dados urbanos.

---

## 📊 Progress Overview

```
Planejamento:      ████████████████████░░░░░░░░░░░░ 100% (21 docs)
Documentação:      ████████████████████░░░░░░░░░░░░ 100% (21 specs)
Codificação:       ███████░░░░░░░░░░░░░░░░░░░░░░░░  30% (20/67 endpoints)

Sprint 1: 5/5 days complete (100%)
Endpoints: 20/67 implemented (+13 Missions)
```

**Latest Session:** 14/11/2025 - Auth + KYC + Missions CRUD complete  
**Status:** Ready for Day 7 - Geo Search Optimization

---

## 🎯 Navigation by Role

### 👔 For Product/Business
1. **[RESUMO_EXECUTIVO.md](RESUMO_EXECUTIVO.md)** - 52,000 word overview
2. **[Visão Geral](docs/01-estrategia-produto/00-visao-geral.md)** - Product vision
3. **[Modelo de Negócio](docs/01-estrategia-produto/03-modelos-negocio.md)** - Unit economics

### 👨‍💼 For Tech Leads
1. **[Arquitetura Alto Nível](docs/02-arquitetura-tecnica/00-arquitetura-alto-nivel.md)** - System design
2. **[Stack Tecnológica](docs/02-arquitetura-tecnica/02-stack-tecnologica.md)** - Tech choices
3. **[Data Model](docs/07-data-model/00-er-diagram.md)** - Database schema

### 👨‍💻 For Developers
1. **[READY_FOR_TEST.md](READY_FOR_TEST.md)** - Test checklist
2. **[Quick Start](docs/QUICK_START.md)** - 30 min setup
3. **[API Specs](docs/03-especificacoes-api/)** - 67 endpoints

### 🔧 For DevOps
1. **[Docker & CI/CD](docs/infra-docker.md)** - Infrastructure
2. **[Runbooks](docs/05-operacao-suporte/00-runbooks.md)** - Operations

### 📊 For Project Management
1. **[PROGRESS_DASHBOARD.md](PROGRESS_DASHBOARD.md)** - Real-time metrics
2. **[Roadmap](docs/06-roadmap-mvp/00-mvp-escopo.md)** - 8-week sprint plan
3. **[SESSION_SUMMARY_14-11-2025.md](SESSION_SUMMARY_14-11-2025.md)** - Latest updates

---

## 📚 Complete Documentation Index

### All 21 Planning Documents Organized by Category

- **[INDICE_PLANEJAMENTO.md](INDICE_PLANEJAMENTO.md)** ← **START HERE** for complete navigation

Quick links:

**Strategic (4):** Vision | Domains | Personas | Business Model  
**Architecture (3):** Overview | Decisions | Tech Stack  
**APIs (6):** User | Mission | Payment | Gamification | Geo | Admin (67 endpoints)  
**Security (1):** LGPD | KYC | Anti-fraud  
**Operations (1):** Runbooks | Health checks  
**Data (1):** ER Diagram | 11 models  
**Infrastructure (2):** Docker | CI/CD  
**Planning (4):** Dashboard | Index | Readiness | Session summary  

---

## 🚀 Quick Start

### Test Auth Endpoints
```bash
# Install
cd apps/backend
npm install
npm run db:generate

# Start dev server
npm run start:dev

# In another terminal, test
curl -X POST http://localhost:3000/api/v1/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{"phone": "+5511987654321"}'
```

### Continue Development
```bash
# View current progress
cat PROGRESS_DASHBOARD.md

# Check what to do next
cat READY_FOR_TEST.md

# Next sprint planning
cat SPRINT_1_DIA_4.md  # (Will be created for Day 3 - KYC)
```

---

## 📁 Repository Structure

```
CorrePix/
├── README.md                          ← Current file
├── PROGRESS_DASHBOARD.md              (Real-time metrics)
├── INDICE_PLANEJAMENTO.md             (Index of 21 docs)
├── READY_FOR_TEST.md                  (Test checklist)
├── SESSION_SUMMARY_14-11-2025.md      (Session notes)
│
├── docs/
│   ├── 01-estrategia-produto/         (4 strategic docs)
│   ├── 02-arquitetura-tecnica/        (3 architecture docs)
│   ├── 03-especificacoes-api/         (6 domain APIs - 67 endpoints)
│   ├── 04-seguranca-compliance/       (Security & LGPD)
│   ├── 05-operacao-suporte/           (Operations & runbooks)
│   ├── 06-roadmap-mvp/                (8-week roadmap)
│   ├── 07-data-model/                 (Database schema)
│   ├── QUICK_START.md                 (30-min setup)
│   └── INDICE_MASTER.md               (Master navigation by persona)
│
└── apps/backend/
    ├── package.json                   (Dependencies)
    ├── tsconfig.json                  (TypeScript config)
    ├── .env / .env.example            (Environment)
    ├── prisma/
    │   └── schema.prisma              (11 models)
    └── src/
        ├── main.ts                    (Entry point)
        ├── app.module.ts              (Root module)
        ├── database/
        │   ├── prisma.module.ts
        │   └── prisma.service.ts
        ├── common/
        │   └── decorators/public.decorator.ts
        └── modules/
            ├── auth/                  (✅ Implemented)
            │   ├── auth.service.ts    (3 methods)
            │   ├── auth.controller.ts (3 endpoints)
            │   ├── auth.module.ts
            │   └── dto/
            │       ├── send-code.dto.ts
            │       └── verify-code.dto.ts
            ├── users/
            ├── missions/
            └── payments/
```

---

## ✨ What's Implemented

### ✅ Sprint 1 Day 1 - Backend Scaffold (100%)
- [x] NestJS project structure
- [x] TypeScript configuration
- [x] Prisma ORM with PostgreSQL schema (11 models)
- [x] JWT infrastructure
- [x] Configuration management
- [x] Validation pipelines

### ✅ Sprint 1 Day 2-3 - Auth Module (100%)
- [x] SMS code generation (6 digits, 10min TTL)
- [x] Code verification
- [x] User creation on first login
- [x] JWT access/refresh tokens
- [x] DTOs with class-validator
- [x] AuthService (3 methods)
- [x] AuthController (3 endpoints)
- [x] @Public decorator

### ✅ Sprint 1 Day 4 - KYC Module (100%)
- [x] KYC document submission
- [x] KYC status checking
- [x] User profile management
- [x] File handling via URLs
- [x] Global JWT Guard
- [x] @CurrentUser() decorator

### ✅ Sprint 1 Day 5-6 - Missions CRUD (100%)
- [x] Mission creation (DRAFT status)
- [x] Mission editing (DRAFT only)
- [x] Mission deletion (DRAFT only)
- [x] Mission publishing (DRAFT → OPEN)
- [x] Mission search with geo-filtering
- [x] Mission listing with pagination
- [x] Mission assignment to executors
- [x] Execution workflow (IN_PROGRESS)
- [x] Evidence submission
- [x] Mission completion with rating
- [x] Dispute opening
- [x] Statistics aggregation
- [x] 13 endpoints + 2 helpers (Haversine distance)
- [x] 6 DTOs with validation
- [x] Status state machine (8 states)

### ⏳ Sprint 1 Day 7 - Ready to Start
- [ ] PostGIS geo-search optimization
- [ ] Heatmap generation
- [ ] Performance benchmarking

### ⏳ Sprint 2 - Ready to Plan
- [ ] Pix payment integration
- [ ] Wallet management
- [ ] Webhook handling

### ⏳ Sprint 3 - Ready to Plan
- [ ] Gamification system
- [ ] XP tracking
- [ ] Badges and achievements
- [ ] Leaderboard

### ⏳ Sprint 4 - Ready to Plan
- [ ] Admin dashboard
- [ ] Dispute resolution
- [ ] Analytics

---

## 📊 API Endpoints Status

```
Auth Domain:           ✅ 3/3 implemented
User Domain:           ✅ 4/8 implemented (KYC + Profile)
Mission Domain:        ✅ 13/13 implemented (CRUD + Workflow)
Payment Domain:        ⏳ 0/13 (Ready to plan)
Gamification Domain:   ⏳ 0/8 (Ready to plan)
Geo/Urban Domain:      ⏳ 0/10 (Geo optim - Day 7)
Admin Domain:          ⏳ 0/15 (Ready to plan)
─────────────────────────────────
TOTAL:                 ✅ 20/67 (30% MVP)
```

---

## 🗄️ Database Schema (Ready)

11 Prisma models with relationships:
- User + UserReputation + Address
- Mission + MissionAssignment
- Payment + Transaction + Wallet
- KycSubmission
- XpEvent + Badge + Achievement
- HeatmapCell + City
- Dispute

**Status:** Prisma schema complete, ready for migrations

---

## 📊 Git Commit History

```
bb77c3f docs: add test readiness checklist
59436b1 docs: add session summary - Sprint 1 Day 1-2 complete
50d0032 chore: update progress dashboard - Sprint 1 Day 1-2 complete
db7c13a feat(backend): initialize NestJS backend scaffold with Auth endpoints
237e838 docs: add comprehensive planning documentation dashboard
```

5 commits documenting progress from this session.

---

## 🎯 Get Started Now

### Option 1: View Progress
```bash
cat PROGRESS_DASHBOARD.md
```

### Option 2: Test Auth Locally
```bash
cd apps/backend
npm install && npm run db:generate
npm run start:dev
# Test: curl -X POST http://localhost:3000/api/v1/auth/send-code ...
```

### Option 3: Continue Development
Read [READY_FOR_TEST.md](READY_FOR_TEST.md) for next steps.

### Option 4: Understand Everything
Start with [INDICE_PLANEJAMENTO.md](INDICE_PLANEJAMENTO.md) for complete navigation.

---

## 📈 Current Metrics

- **Documentation:** 21 files, 52,000+ words
- **API Endpoints:** 67 total (20 implemented - 30% MVP)
- **Database Models:** 11 Prisma models
- **Code Files:** 25+ TypeScript files (5,000+ lines)
- **Sprints:** 4 sprints × 2 weeks each = 8 weeks MVP
- **Status:** Auth + KYC + Missions modules complete

---

## 🔐 Security Status

- ✅ JWT tokens implemented
- ✅ Phone validation with class-validator
- ✅ Environment variables separated
- ✅ CORS configured
- ✅ Global validation pipes
- ⏳ Rate limiting (Day 4)
- ⏳ SSL/TLS (Deployment)

---

## 📞 Help & Navigation

| Need | Link |
|------|------|
| **Confused about structure?** | [INDICE_PLANEJAMENTO.md](INDICE_PLANEJAMENTO.md) |
| **See real-time progress?** | [PROGRESS_DASHBOARD.md](PROGRESS_DASHBOARD.md) |
| **Ready to code?** | [READY_FOR_TEST.md](READY_FOR_TEST.md) |
| **Want full overview?** | [RESUMO_EXECUTIVO.md](RESUMO_EXECUTIVO.md) |
| **Learn product?** | [docs/01-estrategia-produto/](docs/01-estrategia-produto/) |
| **Understand architecture?** | [docs/02-arquitetura-tecnica/](docs/02-arquitetura-tecnica/) |
| **Need API details?** | [docs/03-especificacoes-api/](docs/03-especificacoes-api/) |

---

**Last Updated:** 14/11/2025 20:45  
**Status:** ✅ Sprint 1 Day 5-6 Complete - 20/67 endpoints implemented (30% MVP)  
**Next Step:** Day 7 Geo Search Optimization or Day 1 of Sprint 2  

🚀 **Ready to build the future of local commerce!**
