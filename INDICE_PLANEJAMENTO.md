# 📚 Índice Completo - Documentos de Planejamento

**Última atualização:** 14/11/2025  
**Total de documentos:** 21 arquivos  
**Total de palavras:** 52,000+  
**Total de endpoints:** 67 especificados

---

## 🚀 Começar Aqui

### Para Gerentes / Stakeholders
1. [📊 Progress Dashboard](PROGRESS_DASHBOARD.md) - Status em tempo real
2. [📋 RESUMO_EXECUTIVO.md](RESUMO_EXECUTIVO.md) - Visão geral do projeto
3. [📖 Visão Geral](docs/01-estrategia-produto/00-visao-geral.md) - O que é CorrePix
4. [💰 Modelo de Negócio](docs/01-estrategia-produto/03-modelos-negocio.md) - Unit economics

### Para Tech Leads / Arquitetos
1. [🏗️ Arquitetura Alto Nível](docs/02-arquitetura-tecnica/00-arquitetura-alto-nivel.md)
2. [📡 Stack Tecnológica](docs/02-arquitetura-tecnica/02-stack-tecnologica.md)
3. [🗄️ Data Model / ER Diagram](docs/07-data-model/00-er-diagram.md)
4. [🔐 Security Overview](docs/04-seguranca-compliance/00-security-overview.md)

### Para Desenvolvedores
1. [🚀 Quick Start](docs/QUICK_START.md) - 30 minutos setup
2. [🎯 Sprint 1 Dia 1](SPRINT_1_DIA_1.md) - Comece por aqui
3. [🔐 Sprint 1 Dia 2-3](SPRINT_1_DIA_2-3.md) - Auth SMS
4. [📡 API Specifications](docs/03-especificacoes-api/) - Todos os endpoints

### Para DevOps / Infra
1. [🐳 Docker & CI/CD](docs/infra-docker.md)
2. [📋 Runbooks](docs/05-operacao-suporte/00-runbooks.md)
3. [🚀 Quick Start](docs/QUICK_START.md)

---

## 📋 Sprint Plans (Development Roadmap)

| Semana | Sprint | Link | Descrição |
|--------|--------|------|-----------|
| 1 | Sprint 1 Dia 1 | [SPRINT_1_DIA_1.md](SPRINT_1_DIA_1.md) | ✅ Scaffolding + Leitura |
| 1 | Sprint 1 Dia 2-3 | [SPRINT_1_DIA_2-3.md](SPRINT_1_DIA_2-3.md) | ✅ Auth SMS endpoints |
| 1 | Sprint 1 Dia 4 | [SPRINT_1_DIA_4.md](#) | ⏳ KYC Básico |
| 1 | Sprint 1 Dia 5-6 | [SPRINT_1_DIA_5-6.md](#) | ⏳ Missions CRUD |
| 1 | Sprint 1 Dia 7 | [SPRINT_1_DIA_7.md](#) | ⏳ Geo Search |
| 2-3 | Sprint 2 | [SPRINT_2_DIAS_1-5.md](#) | ⏳ Pix Integration |
| 3-4 | Sprint 3 | [SPRINT_3_DIAS_1-5.md](#) | ⏳ Gamification |
| 4 | Sprint 4 | [SPRINT_4_DIAS_1-5.md](#) | ⏳ Admin + Polish |

---

## 🎯 1. ESTRATÉGIA & PRODUTOS

### 📄 [00-visao-geral.md](docs/01-estrategia-produto/00-visao-geral.md)
**Conteúdo:**
- O que é CorrePix? (Hyperlocal microtask marketplace)
- Value propositions para cada persona
- 6 domínios do sistema
- Casos de uso principais
- KPIs de sucesso

**Quando ler:** Primeira coisa, entender o negócio

---

### 📄 [01-dominios-do-sistema.md](docs/01-estrategia-produto/01-dominios-do-sistema.md)
**Conteúdo:**
- User Domain - Autenticação, perfil, reputação
- Mission Domain - Criar, buscar, executar tarefas
- Payment Domain - Pix, wallets, transações
- Gamification Domain - XP, badges, leaderboard
- Geo/Urban Data Domain - Heatmaps, cities, supply/demand
- Admin Domain - Disputes, analytics, fraud

**Quando ler:** Depois da visão, para entender os negócios

---

### 📄 [02-personas-usuarios.md](docs/01-estrategia-produto/02-personas-usuarios.md)
**Conteúdo:**
- Marina (Executor) - Ganha realizando tarefas
- João (Requester) - Cria tarefas, paga por execução
- Maria (Business) - Gerencia marketplace
- Prefeitura (Government) - Dados urbanos

**Quando ler:** Para empatia, entender user flows

---

### 📄 [03-modelos-negocio.md](docs/01-estrategia-produto/03-modelos-negocio.md)
**Conteúdo:**
- Revenue model (15% plataforma fee)
- CAC/LTV analysis
- Unit economics
- 3-year financial projections
- Break-even analysis

**Quando ler:** Se precisa entender viabilidade

---

## 🏗️ 2. ARQUITETURA TÉCNICA

### 📄 [00-arquitetura-alto-nivel.md](docs/02-arquitetura-tecnica/00-arquitetura-alto-nivel.md)
**Conteúdo:**
- Macro architecture (Frontend → API → Microservices → DB)
- Layered architecture (Controllers → Services → Repositories)
- Data flow diagrams
- External integrations (Twilio, Firebase, PSP)

**Quando ler:** Para entender como tudo se conecta

---

### 📄 [01-decisoes-arquiteturais.md](docs/02-arquitetura-tecnica/01-decisoes-arquiteturais.md)
**Conteúdo:**
- ADR (Architecture Decision Record) template
- Exemplo de ADR: Por que NestJS?
- Por que monolito vs. microserviços?
- Por que TypeScript full-stack?

**Quando ler:** Para entender *por que* as decisões foram tomadas

---

### 📄 [02-stack-tecnologica.md](docs/02-arquitetura-tecnica/02-stack-tecnologica.md)
**Conteúdo:**
- Mobile: React Native (Expo) v50+
- Web: Next.js v14+ (admin)
- Backend: NestJS v10+ (modular)
- Database: PostgreSQL 15+ com PostGIS
- Cache: Redis v7+
- Auth: JWT + SMS (Twilio)
- Payments: Pagar.me/Gerencianet Pix
- Infra: Docker, GitHub Actions, PaaS

**Quando ler:** Para saber qual stack será usado

---

## 📡 3. ESPECIFICAÇÕES DE API (67 endpoints)

### 🔐 [00-user-domain.md](docs/03-especificacoes-api/00-user-domain.md) - 8 endpoints
**Endpoints:**
1. POST /auth/send-code - Enviar código SMS
2. POST /auth/verify-code - Verificar código, criar JWT
3. POST /auth/refresh - Refresh token
4. POST /users/kyc/submit - Enviar CPF + documento
5. GET /users/kyc/status - Status do KYC
6. GET /users/profile - Perfil do usuário
7. PATCH /users/profile - Atualizar perfil
8. POST /users/addresses - Adicionar endereço

**Schema completo** com request/response bodies

**Quando ler:** Antes de implementar Auth

---

### 🎯 [01-mission-domain.md](docs/03-especificacoes-api/01-mission-domain.md) - 13 endpoints
**Endpoints:**
1. POST /missions - Criar tarefa
2. GET /missions - Listar tarefas
3. GET /missions/search - Busca com filtros
4. GET /missions/:id - Detalhe
5. PATCH /missions/:id - Editar
6. DELETE /missions/:id - Deletar
7. POST /missions/:id/assign - Atribuir para usuário
8. POST /missions/:id/execute - Iniciar execução
9. POST /missions/:id/submit-evidence - Submeter prova
10. PATCH /missions/:id/status - Mudar status
11. POST /missions/:id/complete - Completar
12. POST /missions/:id/dispute - Abrir disputa
13. GET /missions/stats - Estatísticas

**Quando ler:** Antes de implementar Missions (Sprint 1 Dia 5-6)

---

### 💰 [02-payment-domain.md](docs/03-especificacoes-api/02-payment-domain.md) - 13 endpoints
**Endpoints:**
1. POST /pix/qr-code - Gerar QR code Pix
2. GET /pix/qr-code/:id - Detalhe do QR
3. POST /wallets - Criar wallet
4. GET /wallets/:id - Detalhe wallet
5. POST /wallets/transactions - Listar transações
6. POST /wallets/withdraw - Solicitar saque
7. GET /wallets/withdraw/:id - Status de saque
8. POST /payments/confirm - Confirmar pagamento
9. POST /webhooks/pix - Webhook confirmação Pix
10. GET /payments/history - Histórico de pagamentos
11. POST /payments/refund - Reembolsar
12. GET /payments/statement - Extrato
13. POST /payments/reconcile - Reconciliação

**Quando ler:** Antes de implementar Payments (Sprint 2)

---

### 🎮 [03-gamification-domain.md](docs/03-especificacoes-api/03-gamification-domain.md) - 8 endpoints
**Endpoints:**
1. GET /gamification/profile - Perfil gamificado
2. POST /gamification/events - Log de evento
3. GET /leaderboard - Ranking global
4. GET /leaderboard/:id - Ranking por categoria
5. GET /badges - Listar badges
6. GET /achievements - Listar achievements
7. POST /achievements/claim - Reclamar achievement
8. GET /streaks - Streaks do usuário

**Quando ler:** Antes de implementar Gamification (Sprint 3)

---

### 🗺️ [04-geo-urban-data-domain.md](docs/03-especificacoes-api/04-geo-urban-data-domain.md) - 10 endpoints
**Endpoints:**
1. POST /geo/search - Buscar tarefas por localização
2. GET /geo/heatmaps - Mapa de calor de tarefas
3. GET /geo/cities - Listar cidades ativas
4. GET /geo/forecast - Previsão de demanda
5. GET /geo/supply-demand - Supply/demand ratio
6. POST /urban-data/zones - Criar zona urbana
7. GET /urban-data/zones - Listar zonas
8. POST /urban-data/poi - Adicionar ponto de interesse
9. GET /urban-data/poi - Listar POIs
10. GET /urban-data/analytics - Análise urbana

**Quando ler:** Antes de implementar Geo Search (Sprint 1 Dia 7)

---

### 👨‍💼 [05-admin-domain.md](docs/03-especificacoes-api/05-admin-domain.md) - 15 endpoints
**Endpoints:**
1. GET /admin/disputes - Listar disputas
2. POST /admin/disputes/:id/resolve - Resolver disputa
3. GET /admin/users - Listar usuários
4. PATCH /admin/users/:id - Editar usuário
5. POST /admin/users/:id/ban - Banir usuário
6. GET /admin/missions - Listar missões
7. POST /admin/missions/:id/block - Bloquear missão
8. GET /admin/reports - Listar reports
9. POST /admin/reports/:id/action - Ação em report
10. GET /admin/analytics - Dashboard analytics
11. GET /admin/fraud - Alertas de fraude
12. POST /admin/fraud/:id/investigate - Investigar fraude
13. GET /admin/system-logs - Logs do sistema
14. POST /admin/config - Atualizar configuração
15. GET /admin/config - Listar configuração

**Quando ler:** Antes de implementar Admin (Sprint 4)

---

## 🔐 4. SEGURANÇA & COMPLIANCE

### 📄 [00-security-overview.md](docs/04-seguranca-compliance/00-security-overview.md)
**Conteúdo:**
- LGPD compliance
- KYC/KYB requirements
- Anti-fraud strategies
- Authentication layers (JWT + SMS)
- Rate limiting
- Data encryption
- Trust & Safety policies
- Incident response

**Quando ler:** Antes de implementar auth, durante security review

---

## 🚀 5. OPERAÇÃO & SUPORTE

### 📄 [00-runbooks.md](docs/05-operacao-suporte/00-runbooks.md)
**Conteúdo:**
- Incident response procedures
- Health check commands
- Troubleshooting guide
- Deployment procedures
- Rollback procedures
- Database maintenance
- Cache management
- Log analysis

**Quando ler:** Se precisa fazer deploy/manutenção

---

## 📋 6. ROADMAP MVP

### 📄 [00-mvp-escopo.md](docs/06-roadmap-mvp/00-mvp-escopo.md)
**Conteúdo:**
- Sprint breakdown (8 semanas, 4 sprints)
- Sprint 1: Auth + KYC (Semana 1)
- Sprint 2: Missions + Geo (Semana 2)
- Sprint 3: Payments + Gamification (Semanas 3-4)
- Sprint 4: Admin + Polish (Semanas 4+)
- Success metrics
- Risk analysis
- Milestones

**Quando ler:** Para entender o roadmap geral

---

## 🗄️ 7. MODELO DE DADOS

### 📄 [00-er-diagram.md](docs/07-data-model/00-er-diagram.md)
**Conteúdo:**
- 11 entidades principais
- User → UserReputation → Wallet
- Mission → MissionAssignment
- Payment → Transaction
- Gamification tables (XP, Badges, Achievements)
- Geo tables (HeatmapCell, CityData)
- ER Diagram visual
- PostGIS queries para geo search
- Relacionamentos e constraints

**Quando ler:** Ao implementar Prisma schema

---

## 🔧 8. INFRAESTRUTURA & BACKEND

### 📄 [backend-scaffolding.md](docs/backend-scaffolding.md)
**Conteúdo:**
- NestJS project structure
- Module organization patterns
- Prisma ORM setup
- Configuration management (.env)
- Dependency injection patterns
- Error handling
- Middleware setup
- Testing patterns

**Quando ler:** Antes de criar primeiro módulo

---

### 📄 [infra-docker.md](docs/infra-docker.md)
**Conteúdo:**
- Docker Compose configuration (dev/prod)
- PostgreSQL + PostGIS setup
- Redis configuration
- Backend container setup
- Frontend container setup
- GitHub Actions CI/CD pipeline
- Dockerfile patterns
- Network configuration

**Quando ler:** Se precisa fazer deploy ou setup local

---

## 📚 9. ONBOARDING & ÍNDICES

### 📄 [docs/INDICE_MASTER.md](docs/INDICE_MASTER.md)
**Conteúdo:**
- Master index com navegação por persona
- CEO perspective (business)
- PM perspective (product)
- Tech Lead perspective (architecture)
- Developer perspective (implementation)
- DevOps perspective (infrastructure)
- Security perspective (compliance)

**Quando ler:** Se não sabe por onde começar

---

### 📄 [docs/QUICK_START.md](docs/QUICK_START.md)
**Conteúdo:**
- 30-minute local setup guide
- Clone, install, migrate, run
- First feature implementation (Auth SMS)
- Test commands
- Troubleshooting

**Quando ler:** Primeiro dia de desenvolvimento

---

## 📊 10. DOCUMENTOS RAIZ

### 📄 [README.md](README.md)
**Conteúdo:**
- Project overview
- Quick navigation matrix
- Getting started
- Repository structure

**Quando ler:** Primeiro contato com repo

---

### 📄 [RESUMO_EXECUTIVO.md](RESUMO_EXECUTIVO.md)
**Conteúdo:**
- Executive summary (52k words)
- Vision statement
- Platform overview
- 6 domains summary
- All 67 endpoints listed
- Technical stack
- Timeline
- Success metrics

**Quando ler:** Para apresentação ou contexto rápido

---

### 📄 [GUIA_INICIO_RAPIDO.md](GUIA_INICIO_RAPIDO.md)
**Conteúdo:**
- Portuguese version of Quick Start
- Setup local environment
- Variáveis de ambiente
- Comandos iniciais

**Quando ler:** Se prefere guias em português

---

### 📄 [PROGRESS_DASHBOARD.md](PROGRESS_DASHBOARD.md)
**Conteúdo:**
- Real-time progress tracking
- Completion status por módulo
- Sprint breakdown
- File structure checklist
- Next actions

**Quando ler:** Para acompanhar progresso

---

## 🎯 Como Navegar

### Se você é...

**CEO / Stakeholder:**
1. RESUMO_EXECUTIVO.md (2 min)
2. Visão Geral (5 min)
3. Modelo de Negócio (10 min)

**Product Manager:**
1. Visão Geral (10 min)
2. Personas (15 min)
3. Roadmap MVP (20 min)
4. API Specs (30 min por domain)

**Tech Lead / Arquiteto:**
1. Arquitetura Alto Nível (15 min)
2. Stack Tecnológica (20 min)
3. Data Model (20 min)
4. Security Overview (15 min)

**Desenvolvedor Frontend:**
1. Quick Start (10 min)
2. User Domain API (20 min)
3. Personas (5 min)
4. Começar em: SPRINT_1_DIA_1.md

**Desenvolvedor Backend:**
1. Quick Start (10 min)
2. Data Model (30 min)
3. Arquitetura (20 min)
4. Todas as API Specs (1 hora)
5. Começar em: SPRINT_1_DIA_1.md

**DevOps / Infra:**
1. Docker & CI/CD (30 min)
2. Runbooks (20 min)
3. Quick Start (10 min)

**Security:**
1. Security Overview (45 min)
2. Data Model (15 min)
3. API Specs (30 min)

---

## 📊 Estatísticas

```
Total de Documentos:    21
Total de Palavras:      52,000+
Total de Endpoints:     67
Total de Entidades:     11
Total de Sprints:       4
Duração MVP:            8 semanas
```

---

**Última atualização:** 14/11/2025  
**Próxima atualização:** Após implementação Sprint 1
