# 🎮 Especificações API - Gamification Domain

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Visão Geral

O **Gamification Domain** gerencia reputação, badges, níveis, XP e sistema de confiança dos executores na plataforma.

**Responsabilidades:**
- Sistema de XP (experiência)
- Níveis de executor (Iniciante → Expert)
- Badges e achievements
- Score de reputação
- Histórico de eventos

**Objetivo:** Aumentar confiança, retenção e qualidade dos executores

---

## 🔑 Entidades Principais

### UserReputation
```typescript
interface UserReputation {
  id: UUID
  userId: UUID
  
  // Nível e XP
  level: UserLevel                   // 1-10
  xp: number                         // Total XP acumulado
  xpNextLevel: number                // XP para próximo nível
  
  // Score
  reputationScore: number            // 0-100 (público)
  internalScore: number              // 0-100 (privado, com mais fatores)
  
  // Estatísticas
  totalMissionsCompleted: number
  totalMissionsApproved: number      // Sem rejeição
  totalMissionsRejected: number
  averageRating: number              // 1-5 stars
  
  // Badges
  badges: Badge[]
  
  // Streaks
  completionStreak: number           // Missões consecutivas aceitas
  maxStreak: number                  // Máximo histórico
  
  // Trust
  trustScore: number                 // 0-100 (confiabilidade)
  lastActivityAt: ISO8601DateTime
  
  createdAt: ISO8601DateTime
  updatedAt: ISO8601DateTime
}

enum UserLevel {
  iniciante = 1,                     // 0 - 1000 XP
  aprendiz = 2,                      // 1000 - 3000 XP
  assistente = 3,                    // 3000 - 6000 XP
  especialista = 4,                  // 6000 - 10000 XP
  mestre = 5,                        // 10000+ XP
}

interface Badge {
  id: UUID
  userId: UUID
  badgeType: BadgeType
  earnedAt: ISO8601DateTime
  
  metadata?: {
    missionId?: UUID
    count?: number                   // Para badges com múltiplos níveis
  }
}

enum BadgeType {
  // Atividade
  first_mission = "first_mission",           // Completou primeira missão
  five_missions = "five_missions",           // 5 missões
  ten_missions = "ten_missions",             // 10 missões
  fifty_missions = "fifty_missions",         // 50 missões
  
  // Qualidade
  perfect_streak_week = "perfect_streak_week",    // 7 dias sem rejeição
  perfect_streak_month = "perfect_streak_month",  // 30 dias sem rejeição
  high_rating = "high_rating",               // 5+ médias por 10 missões
  
  // Velocidade
  quick_executor = "quick_executor",         // Completou em 50% do tempo
  lightning_fast = "lightning_fast",         // 3 vezes mais rápido
  
  // Localização
  city_explorer = "city_explorer",           // Completou 10 missões em cidades diferentes
  local_hero = "local_hero",                 // Completou 50 missões na mesma cidade
  
  // Confiança
  trusted_executor = "trusted_executor",     // 50+ missões com 95%+ aprovação
  legend = "legend",                         // 100+ missões, 98%+ aprovação
  
  // Especiais
  early_adopter = "early_adopter",           // Mês 1 de CorrePix
  referral_success = "referral_success"      // Indicou alguém que completou missão
}
```

### ReputationEvent
```typescript
interface ReputationEvent {
  id: UUID
  userId: UUID
  
  type: ReputationEventType
  source: string                     // mission_completed, payment_received, etc
  sourceId: UUID                     // missionId, etc
  
  xpGain: number
  reputationChange: number           // pode ser negativo
  
  description: string                // "Completou missão com 5 estrelas"
  
  createdAt: ISO8601DateTime
}

enum ReputationEventType {
  mission_completed = "mission_completed",      // +50 XP
  mission_approved = "mission_approved",        // +30 XP
  mission_rejected = "mission_rejected",        // -50 XP
  high_rating_received = "high_rating_received", // +50-200 XP (4-5 stars)
  low_rating_received = "low_rating_received",  // -100 XP (1-2 stars)
  streak_milestone = "streak_milestone",        // +100 XP
  badge_earned = "badge_earned",               // +20 XP
  referral_signup = "referral_signup",          // +50 XP
  payment_successful = "payment_successful",    // +10 XP
  dispute_lost = "dispute_lost",                // -200 XP
  fraud_suspected = "fraud_suspected"           // -500 XP
}
```

---

## 🔗 Endpoints

### 1. GET /gamification/profile
**Obter perfil de reputação completo**

```http
GET /api/v1/gamification/profile
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "reputation-uuid",
  "userId": "user-123",
  "level": 3,
  "levelName": "Assistente",
  "xp": 5500,
  "xpNextLevel": 6000,
  "xpProgress": 91.67,               // Percentual
  "reputationScore": 87,
  "internalScore": 85,
  "totalMissionsCompleted": 42,
  "totalMissionsApproved": 40,
  "totalMissionsRejected": 2,
  "averageRating": 4.7,
  "completionStreak": 8,
  "maxStreak": 15,
  "trustScore": 88,
  "badges": [
    {
      "id": "badge-uuid",
      "type": "first_mission",
      "name": "Primeira Missão",
      "description": "Completou sua primeira missão",
      "icon": "https://...",
      "earnedAt": "2025-10-15T14:30:00Z"
    },
    {
      "type": "ten_missions",
      "name": "10 Missões",
      "icon": "https://..."
    }
  ],
  "nextMilestone": {
    "type": "fifty_missions",
    "progress": 42,
    "target": 50,
    "reward": "+300 XP"
  }
}
```

---

### 2. GET /gamification/profile/{userId}
**Obter perfil público de outro usuário**

```http
GET /api/v1/gamification/profile/user-123
Authorization: Bearer {token}
```

**Response 200:** Perfil resumido (sem internal score)

```json
{
  "userId": "user-123",
  "name": "João Silva",
  "level": 3,
  "reputationScore": 87,
  "totalMissionsCompleted": 42,
  "averageRating": 4.7,
  "badges": [...]  // Apenas badges públicas
}
```

---

### 3. GET /gamification/events
**Listar histórico de eventos de reputação**

```http
GET /api/v1/gamification/events?limit=20&offset=0&type=mission_completed
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "total": 42,
  "events": [
    {
      "id": "event-uuid",
      "type": "mission_completed",
      "description": "Completou missão: Distribuir panfletos",
      "xpGain": 50,
      "reputationChange": 5,
      "source": "mission-123",
      "createdAt": "2025-11-13T16:35:00Z"
    },
    {
      "type": "high_rating_received",
      "description": "Recebeu 5 ⭐ de João Silva",
      "xpGain": 200,
      "reputationChange": 10,
      "createdAt": "2025-11-13T16:40:00Z"
    }
  ]
}
```

---

### 4. GET /gamification/leaderboard
**Listar ranking de executores**

```http
GET /api/v1/gamification/leaderboard?limit=100&scope=global&period=all_time
Authorization: Bearer {token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `scope` | string | global, city, region |
| `period` | string | all_time, month, week |
| `metric` | string | xp, missions_completed, rating |

**Response 200:**
```json
{
  "period": "all_time",
  "metric": "xp",
  "total": 1250,
  "yourRank": 45,
  "leaderboard": [
    {
      "rank": 1,
      "userId": "user-456",
      "name": "Maria Santos",
      "level": 5,
      "xp": 15500,
      "missionsCompleted": 150,
      "rating": 4.9,
      "badge": "legend"
    },
    {
      "rank": 2,
      "userId": "user-789",
      "name": "Pedro Costa",
      "level": 4,
      "xp": 14200,
      "missionsCompleted": 120,
      "rating": 4.8
    }
  ]
}
```

---

### 5. POST /gamification/events (INTERNAL)
**Registrar evento de reputação (chamado por outros domínios)**

```http
POST /api/v1/gamification/events
Content-Type: application/json
Authorization: Bearer {system-token}

{
  "userId": "user-123",
  "type": "mission_completed",
  "source": "mission",
  "sourceId": "mission-uuid",
  "description": "Completou missão: Distribuir panfletos"
}
```

**Response 201:**
```json
{
  "id": "event-uuid",
  "userId": "user-123",
  "type": "mission_completed",
  "xpGain": 50,
  "reputationChange": 5,
  "newLevel": 3,
  "newXp": 5500,
  "badgesEarned": [],
  "createdAt": "2025-11-13T16:35:00Z"
}
```

---

### 6. GET /gamification/badges
**Listar todas as badges (catálogo)**

```http
GET /api/v1/gamification/badges
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "badges": [
    {
      "id": "first_mission",
      "name": "Primeira Missão",
      "description": "Completou sua primeira missão",
      "icon": "https://...",
      "category": "activity",
      "rarity": "common",
      "requirements": {
        "metric": "missions_completed",
        "value": 1
      }
    },
    {
      "id": "legend",
      "name": "Lenda",
      "description": "100+ missões com 98%+ aprovação",
      "icon": "https://...",
      "rarity": "legendary",
      "requirements": {
        "missions_completed": 100,
        "approval_rate": 0.98
      }
    }
  ]
}
```

---

### 7. GET /gamification/stats
**Estatísticas gerais de gamificação do usuário**

```http
GET /api/v1/gamification/stats
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "userId": "user-123",
  "stats": {
    "totalMissionsCompleted": 42,
    "totalMissionsApproved": 40,
    "totalEarnings": 250000,         // R$ 2.500
    "averageTimeToComplete": 75,     // minutos
    "averageRating": 4.7,
    "mostUsedCategory": "task",
    "mostActiveCity": "São Paulo",
    "joinDate": "2025-10-15T14:30:00Z",
    "lastActivityAt": "2025-11-13T16:35:00Z"
  }
}
```

---

### 8. GET /gamification/achievements
**Próximos achievements a conquistar**

```http
GET /api/v1/gamification/achievements
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "current": [
    {
      "badge": "fifty_missions",
      "name": "50 Missões",
      "progress": 42,
      "target": 50,
      "percentComplete": 84,
      "reward": "+200 XP",
      "daysEstimated": 3
    }
  ],
  "upcoming": [
    {
      "badge": "perfect_streak_week",
      "name": "Semana Perfeita",
      "description": "7 dias seguidos sem rejeição"
    }
  ]
}
```

---

## 🔐 Permissões (RBAC)

| Ação | Executor | Solicitante | Admin |
|------|----------|-------------|-------|
| GET /gamification/profile (próprio) | ✅ | ✅ | ✅ |
| GET /gamification/profile/{userId} | ✅ (público) | ✅ (público) | ✅ |
| GET /gamification/events | ✅ | ✅ | ✅ |
| GET /gamification/leaderboard | ✅ | ✅ | ✅ |
| POST /gamification/events | 🔓 (sistema) | 🔓 | 🔓 |
| GET /gamification/badges | ✅ | ✅ | ✅ |

---

## 📊 XP & Levelamento

### Tabela de XP por Nível
```
Nível 1 (Iniciante): 0 - 1.000 XP
Nível 2 (Aprendiz): 1.000 - 3.000 XP (1.000 XP necessário)
Nível 3 (Assistente): 3.000 - 6.000 XP (3.000 XP necessário)
Nível 4 (Especialista): 6.000 - 10.000 XP (4.000 XP necessário)
Nível 5 (Mestre): 10.000+ XP (4.000+ XP necessário)
```

### Ganho de XP por Evento

| Evento | XP | Condição |
|--------|----|---------| 
| Mission Completed | +50 | Base |
| Mission Approved | +30 | Sem rejeição |
| High Rating (5⭐) | +200 | Prêmio máximo |
| High Rating (4⭐) | +100 | - |
| Low Rating (1⭐) | -100 | Penalidade |
| Mission Rejected | -50 | - |
| Streak 7 dias | +100 | 7+ missões aceitas |
| Streak 30 dias | +300 | 30+ missões aceitas |
| Badge Earned | +20 | Cada badge |
| Referral Signup | +50 | Amigo se cadastrou |
| Payment Successful | +10 | Pagamento confirmado |
| Dispute Lost | -200 | Perdeu disputa |
| Fraud Suspected | -500 | Sistema detectou fraude |

---

## 🎯 Badges Detalhadas

### Tier 1 (Common)
- **First Mission** - Completou primeira missão
- **Five Missions** - 5 missões completadas
- **City Explorer** - 10 missões em cidades diferentes
- **Quick Executor** - 3 vezes mais rápido que estimado

### Tier 2 (Uncommon)
- **Ten Missions** - 10 missões completadas
- **High Rating** - Média 5⭐ por 10 missões
- **Perfect Streak Week** - 7 dias sem rejeição
- **Local Hero** - 50 missões na mesma cidade

### Tier 3 (Rare)
- **Fifty Missions** - 50 missões completadas
- **Perfect Streak Month** - 30 dias sem rejeição
- **Lightning Fast** - 3 vezes mais rápido (múltiplas vezes)
- **Trusted Executor** - 50+ missões com 95%+ aprovação

### Tier 4 (Epic)
- **Hundred Missions** - 100 missões completadas
- **Legend** - 100+ missões com 98%+ aprovação

### Tier 5 (Legendary)
- **Early Adopter** - Usuário do mês 1
- **Referral Success** - 5 referrals com missões completadas

---

## 📈 Métricas de Reputação

### Cálculo de Reputation Score (0-100)
```
score = (
  (approved_missions / total_missions) * 40 +      // Aprovação 40%
  (average_rating / 5) * 30 +                      // Rating 30%
  (min(completed_missions, 100) / 100) * 20 +      // Atividade 20%
  (trust_score / 100) * 10                         // Confiança 10%
)
```

### Cálculo de Trust Score (0-100)
```
trust_score = (
  (1 - dispute_rate) * 50 +                        // Sem disputas 50%
  (1 - rejection_rate) * 30 +                      // Sem rejeições 30%
  (payment_success_rate) * 20                      // Pagamentos OK 20%
)
```

---

## 🔄 Fluxos Principais

### Fluxo 1: Missão Completada
```
1. Executor: POST /missions/{id}/assignments/{id}/submit
2. Solicitante: PATCH /missions/{id}/assignments/{id}/approve
3. Payment Domain: Processa pagamento
4. Gamification: POST /gamification/events
   {type: "mission_completed", xpGain: 50}
5. Sistema: Calcula novo nível, badges
6. Sistema: Emite notificação ao executor
```

### Fluxo 2: Rating Recebido
```
1. Solicitante: Rating missão (1-5 ⭐)
2. Gamification: POST /gamification/events
   {type: "high_rating_received", xpGain: 100-200}
3. Sistema: Atualiza reputation_score
4. Sistema: Verifica badges (high_rating, streak)
5. Sistema: Se ganhou badge, POST /gamification/events
   {type: "badge_earned"}
```

---

## 💡 Implementação Crítica

### Cache de Leaderboard
- Recalcular a cada 1h
- Redis: `leaderboard:global:all_time`
- Redis: `leaderboard:city:{cityId}:month`

### Eventos Assíncronos
- Usar queue (Bull/RabbitMQ)
- Processar XP e badges async
- Garantir idempotência

### Penalidades
- Fraud detection automático (múltiplas rejeições)
- Manual review se reputação < 30
- Shadow ban se < 10

---

## 📚 Relações com Outros Domínios

- **Mission Domain:** Acionado após conclusão
- **Payment Domain:** Bônus em XP
- **User Domain:** Validar usuário
- **Admin Domain:** Revisar fraudes
- **Geo Domain:** Badges por região

---

**Próxima Leitura:**
- [Geo/Urban Data Domain](04-geo-urban-data-domain.md) - Mapas e análise
- [Admin Domain](05-admin-domain.md) - Disputas e fraude
