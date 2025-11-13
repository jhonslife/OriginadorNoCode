# Data Model (ER) - CorrePix

## 🗄️ Diagrama Entidade-Relacionamento (Conceitual)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CORE ENTITIES                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────┐          ┌─────────────┐       ┌──────────────┐  │
│  │    User     │◄─────────┤  Address    │       │   Session    │  │
│  ├─────────────┤  1:1     └─────────────┘       └──────────────┘  │
│  │ id (PK)     │                                                    │
│  │ phoneNumber │                                                    │
│  │ name        │                                                    │
│  │ email       │          ┌─────────────┐                          │
│  │ type        │◄─────────┤  KYC        │                          │
│  │ status      │  1:1     │  Record     │                          │
│  │ cpf         │          └─────────────┘                          │
│  │ cnpj        │                                                    │
│  │ createdAt   │          ┌──────────────┐                         │
│  │ deletedAt   │◄─────────┤   Wallet     │                         │
│  └─────────────┘  1:1     └──────────────┘                         │
│        │                                                            │
│        │ 1:M                                                        │
│        │          ┌──────────────────┐                             │
│        └─────────►│    Mission       │                             │
│                   ├──────────────────┤                             │
│                   │ id (PK)          │                             │
│                   │ creatorId (FK)   │                             │
│                   │ title            │                             │
│                   │ description      │                             │
│                   │ type             │                             │
│                   │ price            │                             │
│                   │ status           │                             │
│                   │ location (GEO)   │                             │
│                   │ dueDate          │                             │
│                   │ createdAt        │                             │
│                   └──────────────────┘                             │
│                          │                                          │
│                   1:M    │                                          │
│           ┌──────────────┴────────────────┐                        │
│           │                               │                        │
│    ┌──────────────────┐         ┌─────────────────────┐            │
│    │ MissionAssignment│         │  MissionEvidence   │            │
│    ├──────────────────┤         ├─────────────────────┤            │
│    │ id (PK)          │         │ id (PK)             │            │
│    │ missionId (FK)   │         │ assignmentId (FK)   │            │
│    │ executorId (FK)  │         │ photos (ARRAY)      │            │
│    │ status           │         │ coordinates (GEO)   │            │
│    │ startedAt        │         │ submittedAt         │            │
│    │ completedAt      │         │ description         │            │
│    └──────────────────┘         └─────────────────────┘            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    PAYMENT & TRANSACTION                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────┐         ┌─────────────────┐                  │
│  │   PaymentIntent  │         │  Transaction    │                  │
│  ├──────────────────┤         ├─────────────────┤                  │
│  │ id (PK)          │         │ id (PK)         │                  │
│  │ missionId (FK)   │         │ walletId (FK)   │                  │
│  │ amount           │         │ missionId (FK)  │                  │
│  │ qrCode           │         │ type            │                  │
│  │ pixKey           │         │ amount          │                  │
│  │ status           │         │ reason          │                  │
│  │ expiresAt        │         │ status          │                  │
│  │ receivedAt       │         │ pixReference    │                  │
│  │ receivedTxId     │         │ createdAt       │                  │
│  └──────────────────┘         └─────────────────┘                  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                  GAMIFICATION & REPUTATION                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────┐         ┌─────────────────┐                  │
│  │   UserStats      │         │     Badge       │                  │
│  ├──────────────────┤         ├─────────────────┤                  │
│  │ id (PK)          │         │ id (PK)         │                  │
│  │ userId (FK)      │         │ userId (FK)     │                  │
│  │ level            │         │ name            │                  │
│  │ xp               │         │ icon            │                  │
│  │ reputationScore  │         │ unlockedAt      │                  │
│  │ averageRating    │         └─────────────────┘                  │
│  │ completedMissions│                                              │
│  │ currentStreak    │         ┌─────────────────┐                  │
│  │ updatedAt        │         │    Ranking      │                  │
│  └──────────────────┘         ├─────────────────┤                  │
│                               │ id (PK)         │                  │
│                               │ userId (FK)     │                  │
│                               │ city            │                  │
│                               │ position        │                  │
│                               │ reputationScore │                  │
│                               │ computedAt      │                  │
│                               └─────────────────┘                  │
│                                                                     │
│  ┌──────────────────────┐                                          │
│  │  ReputationEvent     │                                          │
│  ├──────────────────────┤                                          │
│  │ id (PK)              │                                          │
│  │ userId (FK)          │                                          │
│  │ type                 │ (RATING, CANCEL, DISPUTE, LATE)         │
│  │ impact               │ (XP, reputationScore)                   │
│  │ createdAt            │                                          │
│  └──────────────────────┘                                          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                   GEOLOCATION & URBAN DATA                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────┐                                          │
│  │   CivicMission       │                                          │
│  ├──────────────────────┤                                          │
│  │ id (PK)              │                                          │
│  │ missionId (FK)       │                                          │
│  │ problemType          │ (INFRA, LIGHT, CLEAN, etc)              │
│  │ severity             │ (LOW, MEDIUM, HIGH, CRITICAL)           │
│  │ resolvedAt           │                                          │
│  │ resolutionNotes      │                                          │
│  └──────────────────────┘                                          │
│                                                                     │
│  ┌──────────────────────────┐                                      │
│  │  UrbanDataSnapshot       │ (for dashboard, aggregated)          │
│  ├──────────────────────────┤                                      │
│  │ id (PK)                  │                                      │
│  │ city                     │                                      │
│  │ neighborhood             │                                      │
│  │ problemType              │                                      │
│  │ count                    │                                      │
│  │ averageSeverity          │                                      │
│  │ lastUpdated              │                                      │
│  └──────────────────────────┘                                      │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                       ADMIN & MODERATION                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────┐         ┌──────────────────┐              │
│  │     Dispute          │         │    AdminLog      │              │
│  ├──────────────────────┤         ├──────────────────┤              │
│  │ id (PK)              │         │ id (PK)          │              │
│  │ missionId (FK)       │         │ adminId (FK)     │              │
│  │ initiatorId (FK)     │         │ action           │              │
│  │ reason               │         │ targetType       │              │
│  │ evidence             │ (ARRAY) │ targetId         │              │
│  │ status               │         │ details (JSON)   │              │
│  │ resolution           │         │ createdAt        │              │
│  │ resolvedBy           │         └──────────────────┘              │
│  │ createdAt            │                                           │
│  └──────────────────────┘                                           │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📋 Tabelas Principais (SQL/Prisma)

### 1. `users`

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,
  cpf VARCHAR(11) UNIQUE,
  cnpj VARCHAR(14) UNIQUE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('USER', 'BUSINESS', 'GOV', 'ADMIN')),
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'active', 'blocked', 'deleted')),
  kyc_status VARCHAR(20) DEFAULT 'pending',
  avatar_url VARCHAR(500),
  bio TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP,
  
  INDEX idx_users_phone (phone_number),
  INDEX idx_users_email (email),
  INDEX idx_users_status (status),
  INDEX idx_users_kyc_status (kyc_status)
);
```

### 2. `addresses`

```sql
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  street VARCHAR(255) NOT NULL,
  number VARCHAR(20),
  complement VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(2) NOT NULL,
  zip_code VARCHAR(10) NOT NULL,
  neighborhood VARCHAR(100),
  coordinates GEOMETRY(Point, 4326) NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_addresses_user_id (user_id),
  INDEX idx_addresses_location USING GIST(coordinates)
);
```

### 3. `missions`

```sql
CREATE TABLE missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES users(id),
  type VARCHAR(20) NOT NULL CHECK (type IN ('PRESENCIAL', 'DIGITAL', 'CÍVICA')),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL, -- em centavos (e.g., 5000 = R$ 50)
  status VARCHAR(30) NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED', 'ACCEPTED', 'IN_PROGRESS', 'DELIVERED', 'APPROVED', 'REJECTED', 'PAID', 'CANCELLED')),
  location GEOMETRY(Point, 4326), -- só presencial/cívica
  radius_km NUMERIC(5, 2), -- raio de atuação (km)
  due_date TIMESTAMP,
  max_acceptances INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  published_at TIMESTAMP,
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_missions_creator_id (creator_id),
  INDEX idx_missions_status (status),
  INDEX idx_missions_status_published (status) WHERE status = 'PUBLISHED',
  INDEX idx_missions_location USING GIST(location),
  INDEX idx_missions_location_published USING GIST(location) WHERE status = 'PUBLISHED'
);
```

### 4. `mission_assignments`

```sql
CREATE TABLE mission_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  executor_id UUID NOT NULL REFERENCES users(id),
  status VARCHAR(30) NOT NULL,
  started_at TIMESTAMP,
  delivered_at TIMESTAMP,
  approved_at TIMESTAMP,
  rejected_at TIMESTAMP,
  paid_at TIMESTAMP,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_assignments_mission_id (mission_id),
  INDEX idx_assignments_executor_id (executor_id),
  INDEX idx_assignments_status (status),
  UNIQUE(mission_id, executor_id) -- um executor por missão
);
```

### 5. `mission_evidences`

```sql
CREATE TABLE mission_evidences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES mission_assignments(id) ON DELETE CASCADE,
  photos TEXT[] NOT NULL, -- array de URLs
  description TEXT,
  coordinates GEOMETRY(Point, 4326), -- geotag
  submitted_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_evidence_assignment_id (assignment_id)
);
```

### 6. `wallets`

```sql
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  balance_cents BIGINT NOT NULL DEFAULT 0, -- saldo total
  blocked_amount_cents BIGINT DEFAULT 0, -- em disputa
  currency VARCHAR(3) DEFAULT 'BRL',
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_wallet_user_id (user_id)
);
```

### 7. `transactions`

```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES wallets(id),
  mission_id UUID REFERENCES missions(id),
  type VARCHAR(10) NOT NULL CHECK (type IN ('CREDIT', 'DEBIT')),
  amount_cents BIGINT NOT NULL,
  reason VARCHAR(100), -- 'pix_received', 'platform_fee', 'payout', 'refund', etc
  status VARCHAR(20) DEFAULT 'COMPLETED',
  pix_reference VARCHAR(255), -- ID do webhook Pix
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_transactions_wallet_id (wallet_id),
  INDEX idx_transactions_mission_id (mission_id),
  INDEX idx_transactions_created_at (created_at)
);
```

### 8. `payment_intents`

```sql
CREATE TABLE payment_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL UNIQUE REFERENCES missions(id),
  creator_id UUID NOT NULL REFERENCES users(id),
  amount_cents INTEGER NOT NULL,
  qr_code TEXT,
  pix_key VARCHAR(255),
  status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'RECEIVED', 'FAILED', 'EXPIRED')),
  expires_at TIMESTAMP NOT NULL,
  received_at TIMESTAMP,
  received_tx_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_payment_intents_mission_id (mission_id),
  INDEX idx_payment_intents_status (status)
);
```

### 9. `user_stats`

```sql
CREATE TABLE user_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id),
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  reputation_score NUMERIC(3, 1) DEFAULT 50, -- 0-100
  average_rating NUMERIC(3, 2) DEFAULT 0, -- 0-5
  completed_missions INTEGER DEFAULT 0,
  rejected_missions INTEGER DEFAULT 0,
  cancelled_missions INTEGER DEFAULT 0,
  total_earnings_cents BIGINT DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_active_date DATE,
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_stats_user_id (user_id),
  INDEX idx_user_stats_level (level),
  INDEX idx_user_stats_reputation (reputation_score)
);
```

### 10. `badges`

```sql
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(255),
  description TEXT,
  unlocked_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_badges_user_id (user_id),
  UNIQUE(user_id, name)
);
```

### 11. `civic_missions`

```sql
CREATE TABLE civic_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL UNIQUE REFERENCES missions(id) ON DELETE CASCADE,
  problem_type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  location GEOMETRY(Point, 4326) NOT NULL,
  location_description TEXT,
  resolved_at TIMESTAMP,
  resolution_notes TEXT,
  city_official_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_civic_missions_problem_type (problem_type),
  INDEX idx_civic_missions_severity (severity),
  INDEX idx_civic_missions_location USING GIST(location)
);
```

### 12. `disputes`

```sql
CREATE TABLE disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID NOT NULL REFERENCES missions(id),
  initiator_id UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  evidence TEXT[], -- array de URLs
  status VARCHAR(20) NOT NULL CHECK (status IN ('OPEN', 'INVESTIGATING', 'RESOLVED', 'REJECTED')),
  resolution TEXT,
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_disputes_mission_id (mission_id),
  INDEX idx_disputes_initiator_id (initiator_id),
  INDEX idx_disputes_status (status)
);
```

---

## 🔑 Relacionamentos Críticos

```
1:M  users → missions (creator)
1:M  users → mission_assignments (executor)
1:1  users → wallets
1:M  wallets → transactions
1:M  missions → mission_assignments
1:M  missions → payment_intents
1:1  mission_assignments → mission_evidences
1:1  missions → civic_missions (para missões cívicas)
1:M  users → badges
1:M  missions → disputes
```

---

## 📊 Query Patterns

### 1. Encontrar Missões Próximas

```sql
SELECT m.*, 
  ST_Distance(m.location::geography, $1::geography) / 1000 as distance_km
FROM missions m
WHERE m.status = 'PUBLISHED'
  AND ST_DWithin(m.location::geography, $1::geography, 2000)
ORDER BY distance_km
LIMIT 20;
```

### 2. Agregar Dados Urbanos (Heatmap)

```sql
SELECT 
  ST_GeomFromText(cell) as cell_geom,
  cm.problem_type,
  COUNT(*) as count,
  AVG(CASE WHEN cm.severity = 'CRITICAL' THEN 4 
           WHEN cm.severity = 'HIGH' THEN 3
           WHEN cm.severity = 'MEDIUM' THEN 2
           ELSE 1 END) as avg_severity
FROM civic_missions cm
  JOIN h3_grid cells ON ST_Intersects(cm.location, cells.geom)
WHERE cm.created_at > NOW() - INTERVAL '30 days'
GROUP BY cell_geom, cm.problem_type
ORDER BY count DESC;
```

### 3. Ranking por Cidade

```sql
SELECT 
  u.id,
  u.name,
  us.reputation_score,
  us.completed_missions,
  RANK() OVER (PARTITION BY a.city ORDER BY us.reputation_score DESC) as rank_city
FROM users u
  JOIN user_stats us ON u.id = us.user_id
  JOIN addresses a ON u.id = a.user_id
WHERE u.status = 'active'
  AND a.is_primary = TRUE;
```

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Tech Lead + Database Architect
