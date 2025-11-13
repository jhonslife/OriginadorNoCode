# 🛡️ Especificações API - Admin Domain

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Visão Geral

O **Admin Domain** gerencia moderação, resolução de disputas, denúncias de fraude, relatórios e governança da plataforma.

**Responsabilidades:**
- Painel administrativo
- Moderação de conteúdo/missões
- Resolução de disputas
- Gerenciamento de fraudes
- Reports e analytics
- Gerenciamento de usuários

**Objetivo:** Garantir confiança, segurança e conformidade legal

---

## 🔑 Entidades Principais

### Dispute
```typescript
interface Dispute {
  id: UUID
  
  // Contexto
  missionId: UUID
  assignmentId: UUID
  
  // Partes
  claimantId: UUID                   // Quem abriu
  respondentId: UUID                 // Outro lado
  claimantRole: "executor" | "requester"
  
  // Conteúdo
  reason: DisputeReason
  description: string
  attachments: File[]                // Fotos, vídeos, etc
  
  // Status
  status: DisputeStatus
  createdAt: ISO8601DateTime
  resolvedAt: ISO8601DateTime
  
  // Resolução
  resolution: DisputeResolution
  resolution.decision: "claimant_wins" | "respondent_wins" | "partial"
  resolution.refundAmount: number
  resolution.notes: string
  resolution.decidedBy: UUID         // Admin que decidiu
  resolution.decidedAt: ISO8601DateTime
  
  // Apelação
  canAppeal: boolean
  appealDeadline: ISO8601DateTime
}

enum DisputeReason {
  poor_quality = "poor_quality",                      // Trabalho de má qualidade
  not_completed = "not_completed",                    // Não completou
  no_show = "no_show",                               // Não compareceu
  fraudulent = "fraudulent",                         // Fraude
  payment_issue = "payment_issue",                   // Problema com pagamento
  safety_concern = "safety_concern",                 // Preocupação de segurança
  communication = "communication"                    // Problema de comunicação
}

enum DisputeStatus {
  opened = "opened",                 // Aberta
  under_review = "under_review",     // Em análise
  more_info_requested = "more_info_requested",
  resolved = "resolved",             // Resolvida
  appealed = "appealed"              // Apelada
}

interface DisputeResolution {
  decision: "claimant_wins" | "respondent_wins" | "partial"
  refundAmount: number
  xpPenalty: number
  reputationPenalty: number
  notes: string
  decidedBy: UUID
  decidedAt: ISO8601DateTime
}

### Report (Denúncia)
interface Report {
  id: UUID
  
  // Tipo
  reportType: ReportType
  reportedItemType: "user" | "mission" | "comment"
  reportedItemId: UUID
  
  // Denunciante
  reporterId: UUID
  reporterAnonymous: boolean         // false = identificado
  
  // Conteúdo
  reason: ReportReason
  description: string
  attachments: File[]
  
  // Status
  status: ReportStatus
  
  // Resolução
  action: ReportAction
  actionTakenAt: ISO8601DateTime
  createdAt: ISO8601DateTime
}

enum ReportType {
  abuse = "abuse",
  spam = "spam",
  fraud = "fraud",
  content = "content",
  safety = "safety"
}

enum ReportReason {
  violent_threatening = "violent_threatening",
  hateful_abusive = "hateful_abusive",
  scam_fraud = "scam_fraud",
  sexually_explicit = "sexually_explicit",
  misleading = "misleading"
}

enum ReportStatus {
  new = "new",
  under_review = "under_review",
  investigating = "investigating",
  resolved = "resolved"
}

enum ReportAction {
  no_action = "no_action",
  warning = "warning",
  suspension = "suspension",
  ban = "ban",
  content_removed = "content_removed"
}

### AuditLog
interface AuditLog {
  id: UUID
  
  // Admin
  adminId: UUID
  adminName: string
  
  // Ação
  action: string                     // "user_suspended", "mission_removed", etc
  resourceType: string               // "user", "mission", "dispute"
  resourceId: UUID
  
  // Detalhes
  changes: Record<string, any>
  reason: string
  
  // IP/User-Agent
  ipAddress: string
  userAgent: string
  
  createdAt: ISO8601DateTime
}
```

---

## 🔗 Endpoints

### 1. GET /admin/dashboard
**Dashboard admin com métricas chave**

```http
GET /api/v1/admin/dashboard?period=week
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "period": "week",
  "metrics": {
    "newUsers": 342,
    "newExecutors": 156,
    "totalMissions": 5234,
    "missionsCompleted": 4982,
    "missionsRejected": 252,
    "totalValueProcessed": 2105000,   // R$ 21.050
    "activeDisputes": 12,
    "openReports": 8,
    "fraudCasesDetected": 3,
    "averageRating": 4.62,
    "platformHealth": 0.96            // 0-1 score
  }
}
```

---

### 2. GET /admin/disputes
**Listar disputas**

```http
GET /api/v1/admin/disputes?status=under_review&limit=20&offset=0
Authorization: Bearer {admin-token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `status` | string | opened, under_review, resolved |
| `reason` | string | Filtro por razão |
| `sort` | string | `-createdAt`, `priority` |

**Response 200:**
```json
{
  "total": 24,
  "disputes": [
    {
      "id": "dispute-uuid",
      "missionId": "mission-uuid",
      "claimant": {
        "id": "user-123",
        "name": "João Silva",
        "role": "executor"
      },
      "respondent": {
        "id": "user-456",
        "name": "Maria Santos",
        "role": "requester"
      },
      "reason": "poor_quality",
      "description": "O trabalho foi feito muito mal...",
      "status": "under_review",
      "priority": "high",
      "createdAt": "2025-11-13T10:30:00Z"
    }
  ]
}
```

---

### 3. GET /admin/disputes/{disputeId}
**Obter detalhes de uma disputa**

```http
GET /api/v1/admin/disputes/dispute-uuid
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "id": "dispute-uuid",
  "mission": {
    "id": "mission-uuid",
    "title": "Distribuir panfletos",
    "reward": 5000
  },
  "assignment": {
    "executedAt": "2025-11-13T14:00:00Z",
    "completedAt": "2025-11-13T16:30:00Z"
  },
  "claimant": {...},
  "respondent": {...},
  "reason": "poor_quality",
  "description": "...",
  "attachments": [
    {
      "url": "https://...",
      "type": "photo",
      "uploadedBy": "claimant",
      "uploadedAt": "2025-11-13T17:00:00Z"
    }
  ],
  "status": "under_review",
  "createdAt": "2025-11-13T17:00:00Z",
  "history": [
    {
      "status": "opened",
      "timestamp": "2025-11-13T17:00:00Z"
    }
  ]
}
```

---

### 4. PATCH /admin/disputes/{disputeId}/resolve
**Resolver disputa**

```http
PATCH /api/v1/admin/disputes/dispute-uuid/resolve
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "decision": "claimant_wins",
  "refundAmount": 5000,              // Reembolso ao solicitante
  "xpPenalty": 100,                  // XP tirado do executor
  "reputationPenalty": 15,
  "notes": "Evidências indicam que trabalho foi mal executado"
}
```

**Response 200:**
```json
{
  "id": "dispute-uuid",
  "status": "resolved",
  "resolution": {
    "decision": "claimant_wins",
    "refundAmount": 5000,
    "xpPenalty": 100,
    "decidedBy": "admin-uuid",
    "decidedAt": "2025-11-13T18:00:00Z"
  }
}
```

---

### 5. POST /admin/disputes/{disputeId}/request-more-info
**Solicitar mais informações**

```http
POST /api/v1/admin/disputes/dispute-uuid/request-more-info
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "party": "claimant",               // De quem quer mais info
  "message": "Preciso de mais fotos mostrando o trabalho completo"
}
```

**Response 200:** Notificação enviada

---

### 6. GET /admin/reports
**Listar denúncias (reports)**

```http
GET /api/v1/admin/reports?status=new&sort=-createdAt&limit=20
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "total": 28,
  "reports": [
    {
      "id": "report-uuid",
      "reportType": "fraud",
      "reportedItemType": "user",
      "reportedItem": {
        "id": "user-123",
        "name": "Usuário Suspeito",
        "totalMissions": 250
      },
      "reason": "scam_fraud",
      "description": "Este usuário está fazendo... fotos idênticas...",
      "reporterId": "user-456",
      "status": "new",
      "createdAt": "2025-11-13T15:30:00Z"
    }
  ]
}
```

---

### 7. PATCH /admin/reports/{reportId}/action
**Tomar ação em denúncia**

```http
PATCH /api/v1/admin/reports/report-uuid/action
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "action": "suspension",            // no_action, warning, suspension, ban
  "reason": "Fraude detectada: múltiplas fotos idênticas em missões diferentes",
  "duration": 30,                    // dias (null = permanente)
  "notifyUser": true
}
```

**Response 200:** Ação tomada, usuário notificado

---

### 8. GET /admin/users
**Listar/buscar usuários**

```http
GET /api/v1/admin/users?role=executor&status=active&minMissions=10&search=joao&limit=50
Authorization: Bearer {admin-token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `role` | string | executor, requester, all |
| `status` | string | active, suspended, banned |
| `minMissions` | int | Filtro por # missões |
| `search` | string | Busca por nome/email/CPF |
| `sort` | string | `-createdAt`, `reputation` |

**Response 200:**
```json
{
  "total": 245,
  "users": [
    {
      "id": "user-uuid",
      "name": "João Silva",
      "email": "joao@email.com",
      "role": "executor",
      "status": "active",
      "missionsCompleted": 42,
      "reputation": 87,
      "averageRating": 4.7,
      "lastActivityAt": "2025-11-13T16:30:00Z",
      "createdAt": "2025-10-15T14:30:00Z"
    }
  ]
}
```

---

### 9. GET /admin/users/{userId}
**Detalhes completos de um usuário**

```http
GET /api/v1/admin/users/user-uuid
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "id": "user-uuid",
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "***45678901",              // Mascarado
  "phone": "+5511***4321",           // Mascarado
  "role": "executor",
  "status": "active",
  "kyc": {
    "status": "verified",
    "verifiedAt": "2025-10-15T14:30:00Z"
  },
  "reputation": 87,
  "missionsCompleted": 42,
  "missionsRejected": 2,
  "totalEarnings": 250000,           // R$ 2.500
  "disputes": 1,
  "warnings": 0,
  "createdAt": "2025-10-15T14:30:00Z",
  "lastActivityAt": "2025-11-13T16:30:00Z",
  "auditLog": [...]                  // Ações de admin
}
```

---

### 10. PATCH /admin/users/{userId}/action
**Tomar ação contra usuário**

```http
PATCH /api/v1/admin/users/user-uuid/action
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "action": "suspend",               // suspend, ban, warn, unsuspend
  "reason": "Múltiplas rejeições de qualidade",
  "duration": 7,                     // dias
  "notifyUser": true,
  "refundPendingMissions": true
}
```

**Response 200:** Ação aplicada

---

### 11. GET /admin/missions
**Listar/buscar missões (moderação)**

```http
GET /api/v1/admin/missions?flagged=true&category=survey&sort=-createdAt&limit=50
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "total": 12,
  "missions": [
    {
      "id": "mission-uuid",
      "title": "...",
      "createdBy": "user-uuid",
      "category": "survey",
      "status": "active",
      "flagged": true,
      "flagReason": "Potencial conteúdo adulto",
      "createdAt": "2025-11-13T10:00:00Z"
    }
  ]
}
```

---

### 12. PATCH /admin/missions/{missionId}/action
**Tomar ação em missão**

```http
PATCH /api/v1/admin/missions/mission-uuid/action
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "action": "remove",                // approve, remove, flag
  "reason": "Conteúdo violentento",
  "refundRequester": true,
  "notifyCreator": true
}
```

**Response 200:** Ação aplicada

---

### 13. GET /admin/analytics
**Relatórios e analytics**

```http
GET /api/v1/admin/analytics?metric=fraud_rate&period=month&groupBy=city
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "metric": "fraud_rate",
  "period": "month",
  "data": [
    {
      "city": "São Paulo",
      "fraudRate": 0.012,             // 1.2%
      "flaggedMissions": 15,
      "suspendedUsers": 3
    },
    {
      "city": "Rio de Janeiro",
      "fraudRate": 0.008,
      "flaggedMissions": 5,
      "suspendedUsers": 1
    }
  ]
}
```

---

### 14. GET /admin/audit-log
**Auditoria de ações de admins**

```http
GET /api/v1/admin/audit-log?adminId=admin-uuid&resource=user&action=suspend&limit=100
Authorization: Bearer {super-admin-token}
```

**Response 200:**
```json
{
  "total": 245,
  "logs": [
    {
      "id": "log-uuid",
      "admin": "Maria Admin",
      "action": "user_suspended",
      "resource": {
        "type": "user",
        "id": "user-123",
        "name": "João Silva"
      },
      "changes": {
        "status": ["active", "suspended"],
        "reason": "Multiple rejections"
      },
      "ipAddress": "192.168.1.1",
      "createdAt": "2025-11-13T18:00:00Z"
    }
  ]
}
```

---

### 15. GET /admin/fraud-detection
**Casos de fraude detectados automaticamente**

```http
GET /api/v1/admin/fraud-detection?status=flagged&priority=high&limit=20
Authorization: Bearer {admin-token}
```

**Response 200:**
```json
{
  "total": 8,
  "cases": [
    {
      "id": "case-uuid",
      "type": "duplicate_photos",      // duplicate_photos, impossible_speed, etc
      "severity": "high",
      "suspectedUser": "user-123",
      "evidence": {
        "missionIds": ["m1", "m2", "m3"],
        "description": "Mesmas fotos em 3 missões diferentes"
      },
      "recommendedAction": "ban",
      "flaggedAt": "2025-11-13T12:30:00Z"
    }
  ]
}
```

---

## 🔐 Permissões (RBAC)

| Ação | Admin | Super Admin |
|------|-------|------------|
| GET /admin/dashboard | ✅ | ✅ |
| GET /admin/disputes | ✅ | ✅ |
| PATCH /admin/disputes/{id}/resolve | ✅ | ✅ |
| GET /admin/reports | ✅ | ✅ |
| PATCH /admin/reports/{id}/action | ✅ | ✅ |
| GET /admin/users | ✅ | ✅ |
| PATCH /admin/users/{id}/action | ✅ | ✅ |
| GET /admin/audit-log | ❌ | ✅ |
| PATCH /admin/users/{id}/role | ❌ | ✅ |
| DELETE /admin/users/{id} | ❌ | ✅ |

---

## 📊 Rate Limiting

```
GET /admin/*: 50 req/min por admin
PATCH /admin/*: 20 req/min por admin
POST /admin/*: 10 req/min por admin
```

---

## 📈 Métricas Monitoradas

- Taxa de fraude (% de missões com suspeita)
- Taxa de disputa (% de missões disputadas)
- Tempo médio de resolução
- Taxa de rejeição por admin
- Taxa de apelação bem-sucedida
- KYC check tempo médio
- Reembolsos processados

---

## 🔄 Fluxos Principais

### Fluxo 1: Disputa de Missão
```
1. Executor ou Solicitante: Abre disputa
2. Executor/Solicitante: Fornece evidências
3. Admin: Revisa, pede mais info se necessário
4. Admin: Decide (claimant/respondent/partial)
5. Sistema: Aplica resolução (refund, XP penalty)
6. Sistema: Notifica ambas partes
7. Usuário pode apelar em 7 dias
```

### Fluxo 2: Relatório de Fraude
```
1. Usuário: Reporta fraude
2. Sistema: Auto-analisa (foto duplicada, speed, etc)
3. Admin: Revisa relatório
4. Admin: Toma ação (warn, suspend, ban)
5. Sistema: Aplica punição, notifica usuário
6. Auditoria: Registra tudo
```

---

## 💡 Implementação Crítica

### Fraude Detection (Automático)
```
1. Duplicate Photos: Hash PERCEPTUAL de fotos
2. Impossible Speed: Se location jump > 500km em 30 min
3. Pattern Matching: Mesmas palavras em descrição
4. KYC Mismatch: CPF/foto não batem
5. Payment Anomaly: Saque > 5x normal
```

### Auditoria
- Log toda ação de admin
- Não permitir exclusão de logs
- Timezone no admin's account
- IP address capturado
- 2FA obrigatório para admins

### Webhook para Fraud
```
POST /webhook/fraud-detected
- ID do caso
- Tipo de fraude
- Ação recomendada
- Evidências
```

---

## 📚 Relações com Outros Domínios

- **User Domain:** Validar usuários, suspender
- **Mission Domain:** Moderação de missões
- **Payment Domain:** Processar reembolsos
- **Gamification Domain:** Aplicar penalidades XP
- **All Domains:** Auditoria de ações

---

**Próxima Leitura:**
- [Roadmap](../06-roadmap-mvp/00-mvp-escopo.md) - Timeline MVP
