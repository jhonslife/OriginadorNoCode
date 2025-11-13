# Domínios do Sistema - CorrePix

## 📋 Mapa Mental

O CorrePix é dividido em **6 domínios principais** que se relacionam:

```
┌─────────────────────────────────────────────────────────────┐
│                                                               │
│    DOMÍNIO USUÁRIO (User)                                    │
│    └─ Executores, Solicitantes, Admin                        │
│                                                               │
│    ├─ DOMÍNIO MISSÕES (Mission)                              │
│    │  └─ Criação, aceite, execução, aprovação               │
│    │                                                           │
│    ├─ DOMÍNIO PAGAMENTOS (Payment)                           │
│    │  └─ Cobranças, escrow, repasse Pix                     │
│    │                                                           │
│    ├─ DOMÍNIO GAMIFICAÇÃO (Gamification)                    │
│    │  └─ XP, nível, badges, reputação, ranking             │
│    │                                                           │
│    ├─ DOMÍNIO GEO & DADOS URBANOS (Geolocation + Urban Data)│
│    │  └─ Heatmaps, APIs abertas, relatórios                │
│    │                                                           │
│    └─ DOMÍNIO ADMINISTRAÇÃO (Admin & Governance)            │
│       └─ Suporte, moderação, KYC, disputas, relatórios     │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 1️⃣ DOMÍNIO USUÁRIO (User Management)

### Responsabilidades
- Cadastro e autenticação
- Perfis de usuário (tipos e permissões)
- Dados pessoais e localização
- KYC/KYB (verificação de identidade)
- Gestão de chaves Pix

### Tipos de Usuário

| Tipo | Descrição | Restrições MVP | Fluxo |
|------|-----------|----------------|-------|
| **USER** | Pessoa comum (executor e/ou solicitante) | Limite R$ 5k/mês emitindo | Auto aprovado (KYC básico) |
| **BUSINESS** | Loja, empresa, startup | Limite R$ 50k/mês | Aprovação manual (KYB completo) |
| **GOV** | Prefeitura, órgão público | Sem limite | Aprovação manual + contrato |
| **ADMIN** | Time CorrePix | - | Provisionado manualmente |

### Fluxo de Onboarding (MVP)

```
1. Tela inicial → "Entrar com telefone"
2. Insere telefone → Recebe SMS/WhatsApp com código
3. Verifica código → Tela de perfil básico
4. Nome completo, CPF, Pix (copia/cola)
5. Selfie (opcional MVP, obrigatório V2)
6. ✅ Conta ativa, pode criar/aceitar missões
```

### Entities Principais

```typescript
// User (simplificado)
{
  id: UUID
  phoneNumber: string // Chave única
  email?: string
  name: string
  cpf?: string // Para USER
  cnpj?: string // Para BUSINESS/GOV
  type: 'USER' | 'BUSINESS' | 'GOV' | 'ADMIN'
  
  // Localização
  addressId: UUID
  serviceRadius: number // em km
  
  // Pix
  pixKey: string // chave aleatória, CPF, email ou telefone
  pixType: 'random' | 'cpf' | 'email' | 'phone'
  
  // Status
  status: 'pending' | 'active' | 'blocked' | 'deleted'
  kycStatus: 'pending' | 'approved' | 'rejected'
  
  // Timestamps
  createdAt: Date
  updatedAt: Date
  deletedAt?: Date // LGPD soft delete
}

// Address
{
  id: UUID
  userId: UUID
  street: string
  city: string
  state: string
  zipCode: string
  coordinates: Point // PostGIS
  neighborhood: string
}
```

### Endpoints Principais (User Domain)

```
POST /users/signup                    // Cadastro
POST /users/verify-code              // SMS verification
GET  /users/me                        // Perfil próprio
PUT  /users/me                        // Atualizar perfil
GET  /users/:id                       // Perfil público (reduzido)
POST /users/me/pix                    // Adicionar chave Pix
DELETE /users/me                      // Solicitar exclusão (LGPD)
```

---

## 2️⃣ DOMÍNIO MISSÕES (Mission Management)

### Responsabilidades
- Criar missões (solicitante)
- Listar missões (executor)
- Aceitar/rejeitar (executor)
- Executar e submeter evidências
- Aprovar/rejeitar (solicitante)
- Gerenciar estados e transições

### Tipos de Missão

| Tipo | Descrição | Exemplos | Evidência |
|------|-----------|----------|-----------|
| **PRESENCIAL** | Requer presença física | Fila, buscar, levar, reparo | Foto + geotag + assinatura |
| **DIGITAL** | Remoto, no app/site | Teste de app, pesquisa | Screenshot + prova enviada |
| **CÍVICA** | Relato de problema urbano | Buraco, lixo, iluminação | Foto + geotag + descrição |

### Estados da Missão (State Machine)

```
┌─────────────┐
│   DRAFT     │  Solicitante criando
└──────┬──────┘
       │ [Confirmar]
       ▼
┌─────────────┐
│  PUBLISHED  │  Visível para executores
└──────┬──────┘
       │ [Aceitar]
       ▼
┌─────────────┐
│   ACCEPTED  │  Executor foi atribuído
└──────┬──────┘
       │ [Iniciar]
       ▼
┌─────────────────┐
│  IN_PROGRESS    │  Executor trabalhando
└──────┬──────────┘
       │ [Submeter evidências]
       ▼
┌─────────────┐
│ DELIVERED   │  Aguardando aprovação
└──────┬──────┘
       │ [Aprovar] ou [Rejeitar]
       ├────────────────────────┐
       ▼                        ▼
┌──────────┐           ┌─────────────┐
│ APPROVED │           │  REJECTED   │
└──────┬───┘           └──────┬──────┘
       │ [Pagar]              │ [Reabrir]
       ▼                      ▼
  PAID               REPUBLISHED
```

### Entities Principais

```typescript
// Mission
{
  id: UUID
  creatorId: UUID          // Quem criou
  type: 'PRESENCIAL' | 'DIGITAL' | 'CÍVICA'
  title: string
  description: string
  status: 'DRAFT' | 'PUBLISHED' | 'ACCEPTED' | ... (vide state machine)
  
  // Localização (só presencial/cívica)
  location?: Point         // PostGIS
  radius?: number         // em km
  
  // Valor
  priceFixed: number      // Valor (R$ centavos)
  
  // Prazo
  dueDate: Date
  maxAcceptances: number  // Máximo de pessoas aceitas (default 1)
  
  // Timestamps
  createdAt: Date
  publishedAt?: Date
  completedAt?: Date
}

// MissionAssignment (Executor aceitou/foi atribuído)
{
  id: UUID
  missionId: UUID
  executorId: UUID
  status: 'ACCEPTED' | 'STARTED' | 'DELIVERED' | 'APPROVED' | 'REJECTED' | 'PAID'
  startedAt?: Date
  submittedAt?: Date
  approvedAt?: Date
  paidAt?: Date
}

// MissionEvidence (Comprovante de execução)
{
  id: UUID
  assignmentId: UUID
  photos: string[]        // URLs das fotos
  description?: string
  coordinates?: Point     // Geotag
  submittedAt: Date
}
```

### Endpoints Principais

```
POST   /missions                  // Criar missão
GET    /missions                  // Listar (com filtros geo, status, etc)
GET    /missions/:id              // Detalhes
PUT    /missions/:id              // Editar (só rascunho)
DELETE /missions/:id              // Cancelar (só rascunho)

POST   /missions/:id/accept       // Executor aceita
POST   /missions/:id/start        // Executor inicia
POST   /missions/:id/submit       // Submeter evidências
POST   /missions/:id/approve      // Solicitante aprova
POST   /missions/:id/reject       // Solicitante rejeita

GET    /missions/near             // Missões perto (geo)
GET    /missions/recommended      // Recomendações personalizadas
```

---

## 3️⃣ DOMÍNIO PAGAMENTOS (Payment & Wallet)

### Responsabilidades
- Cobranças ao solicitante (Pix)
- Carteira interna (saldo em plataforma)
- Repasse ao executor (Pix)
- Transações (auditoria)
- Resolução de disputas (escrow)

### Fluxo de Pagamento

```
1. Missão criada com preço = R$ 100

2. Gerar QR Code Pix
   └─ Endereço: account.correPix@pix
   └─ Valor: R$ 100
   └─ Referência: mission_123

3. Solicitante paga (via app bancário)

4. Webhook do PSP confirma
   └─ Credita na carteira interna da plataforma
   └─ Status mission = PAGA E AGUARDANDO

5. Executor executa, entrega evidências

6. Solicitante aprova
   └─ Plataforma retém 12% (taxa) = R$ 12
   └─ Credita R$ 88 na carteira do executor

7. Executor saca (Pix Saque ou automático)
   └─ PSP faz transfer via Pix instantâneo
```

### Entities Principais

```typescript
// Wallet (Saldo em plataforma)
{
  id: UUID
  userId: UUID
  balance: number         // Centavos
  blockedAmount: number   // Em disputa/escrow
  currency: 'BRL'
  updatedAt: Date
}

// Transaction
{
  id: UUID
  walletId: UUID
  missionId?: UUID        // Relacionada à missão
  type: 'CREDIT' | 'DEBIT'
  amount: number          // Centavos
  reason: string          // 'pix_received', 'platform_fee', 'payout', 'refund'
  status: 'PENDING' | 'COMPLETED' | 'FAILED'
  pixReference?: string   // ID do webhook Pix
  createdAt: Date
}

// PaymentIntent (Cobrança)
{
  id: UUID
  missionId: UUID
  creatorsId: UUID
  amount: number
  qrCode: string          // QR code copia e cola
  pixKey: string
  status: 'PENDING' | 'RECEIVED' | 'FAILED' | 'EXPIRED'
  expiresAt: Date
  receivedAt?: Date
  receivedTxId?: string   // ID do banco
}
```

### Endpoints Principais

```
GET    /payments/wallet           // Saldo próprio
GET    /payments/transactions     // Histórico
GET    /payments/missions/:id/qr  // Gerar QR code
POST   /payments/payout           // Solicitar saque
GET    /payments/disputes/:id     // Ver disputa
```

### Webhook do PSP (Pagar.me/Gerencianet)

```json
{
  "event": "pix.received",
  "data": {
    "qr_code_id": "mission_123",
    "amount": 10000,
    "sender_pix_key": "111222333",
    "timestamp": "2025-11-13T10:30:00Z"
  }
}
```

---

## 4️⃣ DOMÍNIO GAMIFICAÇÃO (Gamification & Reputation)

### Responsabilidades
- Cálculo de XP por ação
- Nível e progressão
- Badges e conquistas
- Score de reputação (1-5 estrelas)
- Ranking local (bairro/cidade)

### Sistema de Pontos (MVP)

| Ação | XP | Descrição |
|------|-----|-----------|
| Missão concluída | +50 | Execução aprovada |
| Avaliação 5⭐ | +20 | Extra se perfeito |
| Streak 7 dias | +100 | Bônus semanal |
| Avaliação <3⭐ | -50 | Penalidade |
| Cancelamento | -30 | Executor cancela |
| Reclamação comprovada | -100 | Fraude/abuso |

### Níveis (Progression)

```
Level 1:   0 XP       (Iniciante)
Level 2:   500 XP     (Aprendiz)
Level 3:   1.500 XP   (Experiente)
Level 4:   3.000 XP   (Mestre)
Level 5:   6.000 XP   (Lenda)
```

### Score de Reputação

```
Baseado em:
  - Média de avaliações (1-5 estrelas)
  - Taxa de conclusão (%)
  - Cancelamentos (penalidade)
  - Atrasos (penalidade)
  - Disputas resolvidas contra

Score: 0-100
  0-20:   Péssimo (⚠️ BLOQUEIO)
  20-50:  Ruim (⚠️ ALERTA)
  50-70:  Neutro
  70-90:  Bom
  90+:    Excelente (⭐ DESTAQUE)
```

### Badges (Conquistas)

```
🔥 First Blood       → Primeira missão completa
⚡ Speed Demon      → 5 missões em 1 dia
🎯 Precision Master  → 10 missões sem rejeição
🌍 Neighborhood Hero → Completa 50 missões em 1 bairro
💎 Diamond Ranked   → Score >= 95
🏆 Top 10 City      → Ranking top 10 de cidade
```

### Entities Principais

```typescript
// UserStats
{
  id: UUID
  userId: UUID
  level: number
  xp: number
  reputationScore: number  // 0-100
  averageRating: number    // 1-5 (2 decimais)
  
  // Contadores
  completedMissions: number
  rejectedMissions: number
  cancelledMissions: number
  totalEarnings: number    // R$ centavos
  
  // Streak
  currentStreak: number    // dias consecutivos
  longestStreak: number
  lastActiveDate: Date
}

// Badge (Conquista)
{
  id: UUID
  userId: UUID
  name: string
  icon: string
  unlockedAt: Date
}

// Ranking
{
  id: UUID
  userId: UUID
  city: string
  neighborhood: string
  position: number         // Ranking na cidade/bairro
  reputationScore: number
  missionsCompleted: number
  computedAt: Date
}
```

---

## 5️⃣ DOMÍNIO GEO & DADOS URBANOS

### Responsabilidades
- Armazenar geolocalização de missões
- Heatmaps de problemas urbanos
- API pública para imprensa/ONG/prefeitura
- Analytics de dados urbanos

### Tipos de Problema Urbano (Cívico)

```
🕳️  INFRAESTRUTURA
    └─ Buraco na rua, pavimentação ruim, sarjeta

💡 ILUMINAÇÃO
    └─ Poste queimado, iluminação baixa

🗑️  LIMPEZA
    └─ Lixo acumulado, entulho, mato

🚗 TRANSPORTE
    └─ Semáforo quebrado, sinalização faltando

🏗️  OBRAS
    └─ Obra irregular, escavação

🌳 AMBIENTAL
    └─ Árvore caída, poda necessária
```

### Queries Geoespaciais

```sql
-- Missões próximas (raio 2km)
SELECT * FROM missions
WHERE ST_DWithin(location, user_location, 2000)
AND status = 'PUBLISHED'
ORDER BY ST_Distance(location, user_location)
LIMIT 20;

-- Heatmap por problema urbano (agregado por quadrante)
SELECT 
  ST_GeomFromText('POLYGON((...))') as cell,
  problem_type,
  COUNT(*) as count
FROM civic_missions
WHERE completed_at > now() - interval '30 days'
GROUP BY cell, problem_type;
```

### Entities Principais

```typescript
// CivicMission (estende Mission)
{
  id: UUID
  missionId: UUID
  problemType: 'INFRASTRUCTURE' | 'LIGHTING' | 'CLEANLINESS' | ...
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  
  // Geo
  location: Point          // PostGIS
  locationDescription: string
  
  // Status de resolução
  resolvedAt?: Date
  resolutionNotes?: string
  cityOfficialId?: UUID    // Quem verificou
}

// UrbanDataSnapshot (Para dashboard público)
{
  id: UUID
  city: string
  neighborhood: string
  problemType: string
  count: number            // Quantidade
  averageSeverity: number  // 1-5
  lastUpdated: Date
}
```

### Endpoints Públicos

```
GET /public/heatmap?city=SP&problemType=INFRASTRUCTURE
   → Retorna agregações de problemas

GET /public/reports?city=SP&startDate=2025-01-01&endDate=2025-11-30
   → Relatório de atividades urbanas

GET /public/statistics?neighborhood=Pinheiros
   → Estatísticas por região
```

---

## 6️⃣ DOMÍNIO ADMINISTRAÇÃO (Admin & Governance)

### Responsabilidades
- Painel de suporte (search users/missions)
- Moderação (flags, bloqueios)
- KYC/KYB (aprovação de contas)
- Resolução de disputas
- Relatórios internos

### Ações de Suporte

| Ação | Trigger | Efeito |
|------|---------|--------|
| **Bloquear usuário** | Fraude comprovada | Impossibilita logar / criar missões |
| **Estornar pagamento** | Disputa ganha pelo executor | Devolver R$ ao solicitante |
| **Forçar aprovar** | Executor não responde | Marcar concluída e pagar |
| **Reportar conteúdo** | Descrição suspeita | Revisar, possível remoção |
| **Reimbursar executor** | Pagamento não saiu | Reembolsar wallet interna |

### Endpoints Admin

```
POST   /admin/users/:id/block          // Bloquear
POST   /admin/users/:id/unblock        // Desbloquear
GET    /admin/users/:id/timeline       // Histórico completo
POST   /admin/missions/:id/force-approve
POST   /admin/disputes/:id/resolve
GET    /admin/disputes                 // Listar abertas
GET    /admin/reports/revenue          // Receita por período
GET    /admin/reports/activities       // Atividades por cidade
```

---

## 🔗 Relações Entre Domínios

```
User ──┬── Mission (cria como solicitante)
       └── Mission (aceita como executor)
           └── Payment (recebe)
           └── Gamification (ganha XP)
           └── CivicData (gera ponto de dados urbanos)
           └── Admin (pode gerar disputa)

Admin ──┬── User (moderação, KYC)
        └── Dispute (resolução)
        └── Reports (gera)
```

---

## 📊 Resumo de Responsabilidades por Domínio

| Domínio | MVP | V2 | V3+ |
|---------|-----|-----|-----|
| **User** | ✅ Básico (SMS) | ✅ KYC video | ✅ Social login |
| **Mission** | ✅ CRUD completo | ✅ Licitações | ✅ Marketplace |
| **Payment** | ✅ Pix básico | ✅ Garantia | ✅ Parcelamento |
| **Gamification** | ✅ Simples (nível, XP) | ✅ Badges avançadas | ✅ Economias virtuais |
| **Geo & Urban** | ✅ Heatmap básico | ✅ API pública | ✅ Dashboard ONG |
| **Admin** | ✅ Support básico | ✅ BI | ✅ Automação |

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Product + Tech Lead
