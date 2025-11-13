# 🎯 Especificações API - Mission Domain

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Visão Geral

O **Mission Domain** gerencia toda a lógica de criação, busca, execução e conclusão de missões (microtarefas) na plataforma.

**Responsabilidades:**
- CRUD de missões
- Busca geo-localizada
- Atribuição de executores
- Rastreamento de progresso
- Conclusão e validação

**Dados Relacionados:**
- User (executor, solicitante)
- Location (geo-dados)
- MissionAssignment (atribuições)
- Evidence (fotos/comprovação)

---

## 🔑 Entidades Principais

### Mission
```typescript
interface Mission {
  id: UUID
  createdBy: UUID                    // Solicitante
  title: string                      // "Distribuir 50 panfletos na Avenida Paulista"
  description: string
  category: MissionCategory          // task, delivery, survey, mapping, event
  status: MissionStatus              // draft, active, assigned, in_progress, completed, cancelled
  
  // Localização
  location: {
    latitude: number
    longitude: number
    address: string
    city: string
    radius: number                   // raio de busca em metros
  }
  
  // Recompensa
  reward: {
    amount: number                   // em centavos (Pix)
    currency: "BRL"
    paymentStatus: PaymentStatus
  }
  
  // Tempo
  deadline: ISO8601DateTime          // Quando deve estar pronta
  estimatedDuration: number          // minutos
  
  // Execução
  maxExecutors: number               // quantos podem fazer (default 1)
  currentExecutors: number
  
  // Evidências
  requiresEvidence: boolean
  evidenceType: EvidenceType[]       // photo, video, gps, receipt
  
  // Metadados
  tags: string[]
  priority: "low" | "medium" | "high"
  createdAt: ISO8601DateTime
  updatedAt: ISO8601DateTime
}

enum MissionCategory {
  task = "task",                    // Tarefa genérica
  delivery = "delivery",            // Entrega de algo
  survey = "survey",                // Pesquisa/coleta de dados
  mapping = "mapping",              // Mapeamento urbano
  event = "event"                   // Assistência a evento
}

enum MissionStatus {
  draft = "draft",                  // Rascunho
  active = "active",                // Aberta para candidatos
  assigned = "assigned",            // Tem executor(es)
  in_progress = "in_progress",      // Executor iniciou
  completed = "completed",          // Finalizada
  cancelled = "cancelled",          // Cancelada
  disputed = "disputed"             // Em disputa
}

enum EvidenceType {
  photo = "photo",
  video = "video",
  gps = "gps",
  receipt = "receipt",
  signature = "signature"
}
```

---

## 🔗 Endpoints

### 1. POST /missions
**Criar nova missão**

```http
POST /api/v1/missions
Content-Type: application/json
Authorization: Bearer {token}

{
  "title": "Distribuir panfletos - Avenida Paulista",
  "description": "Distribuir 50 panfletos de nossa pizzaria entre Rua A Brasil e Rua B Conceição",
  "category": "task",
  "location": {
    "latitude": -23.5505,
    "longitude": -46.6333,
    "address": "Avenida Paulista, 1000, São Paulo",
    "city": "São Paulo",
    "radius": 500
  },
  "reward": {
    "amount": 5000,          // R$ 50,00
    "currency": "BRL"
  },
  "deadline": "2025-11-20T18:00:00Z",
  "estimatedDuration": 120,
  "maxExecutors": 1,
  "requiresEvidence": true,
  "evidenceType": ["photo"],
  "tags": ["distribuição", "papelaria"],
  "priority": "medium"
}
```

**Response 201:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "createdBy": "user-123",
  "title": "Distribuir panfletos - Avenida Paulista",
  "status": "draft",
  "location": {
    "latitude": -23.5505,
    "longitude": -46.6333,
    "address": "Avenida Paulista, 1000, São Paulo"
  },
  "reward": {
    "amount": 5000,
    "currency": "BRL",
    "paymentStatus": "pending"
  },
  "deadline": "2025-11-20T18:00:00Z",
  "createdAt": "2025-11-13T10:00:00Z"
}
```

---

### 2. GET /missions/{id}
**Obter detalhes de uma missão**

```http
GET /api/v1/missions/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "createdBy": {
    "id": "user-123",
    "name": "João Silva",
    "avatar": "https://..."
  },
  "title": "Distribuir panfletos - Avenida Paulista",
  "description": "Distribuir 50 panfletos...",
  "category": "task",
  "status": "active",
  "location": {...},
  "reward": {...},
  "deadline": "2025-11-20T18:00:00Z",
  "estimatedDuration": 120,
  "maxExecutors": 1,
  "currentExecutors": 0,
  "requiresEvidence": true,
  "evidenceType": ["photo"],
  "assignments": [],
  "createdAt": "2025-11-13T10:00:00Z",
  "updatedAt": "2025-11-13T10:00:00Z"
}
```

---

### 3. PATCH /missions/{id}
**Atualizar missão**

```http
PATCH /api/v1/missions/550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json
Authorization: Bearer {token}

{
  "title": "Novo título",
  "status": "active",
  "deadline": "2025-11-21T18:00:00Z"
}
```

**Response 200:** Missão atualizada

---

### 4. POST /missions/{id}/publish
**Publicar missão (draft → active)**

```http
POST /api/v1/missions/550e8400-e29b-41d4-a716-446655440000/publish
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "publishedAt": "2025-11-13T10:30:00Z"
}
```

---

### 5. GET /missions/search
**Buscar missões (com filtros geográficos)**

```http
GET /api/v1/missions/search?latitude=-23.5505&longitude=-46.6333&radius=5000&category=task&status=active&sort=-reward
Authorization: Bearer {token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `latitude` | float | Latitude do executor |
| `longitude` | float | Longitude do executor |
| `radius` | int | Raio de busca em metros (default 5000) |
| `category` | string | Filtro por categoria |
| `status` | string | Filtro por status |
| `minReward` | int | Recompensa mínima (centavos) |
| `maxReward` | int | Recompensa máxima (centavos) |
| `sort` | string | Ordenação: `-reward`, `deadline`, `-distance` |
| `limit` | int | Paginação (default 20) |
| `offset` | int | Paginação |

**Response 200:**
```json
{
  "total": 42,
  "limit": 20,
  "offset": 0,
  "missions": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Distribuir panfletos - Avenida Paulista",
      "category": "task",
      "status": "active",
      "location": {
        "latitude": -23.5505,
        "longitude": -46.6333,
        "distance": 1200     // em metros
      },
      "reward": {
        "amount": 5000,
        "currency": "BRL"
      },
      "deadline": "2025-11-20T18:00:00Z",
      "estimatedDuration": 120,
      "currentExecutors": 0,
      "maxExecutors": 1
    }
  ]
}
```

**⚠️ Implementação Crítica:** Usar PostGIS para queries de distância

```sql
SELECT * FROM missions
WHERE ST_DWithin(
  location::geography,
  ST_SetSRID(ST_MakePoint($longitude, $latitude), 4326)::geography,
  $radius
)
AND status = 'active'
ORDER BY ST_Distance(location::geography, ST_SetSRID(ST_MakePoint($longitude, $latitude), 4326)::geography)
LIMIT $limit OFFSET $offset;
```

---

### 6. POST /missions/{id}/assignments
**Candidatar-se a uma missão (criar assignment)**

```http
POST /api/v1/missions/550e8400-e29b-41d4-a716-446655440000/assignments
Content-Type: application/json
Authorization: Bearer {token}

{
  "note": "Tenho experiência com distribuição",
  "estimatedStartTime": "2025-11-13T14:00:00Z"
}
```

**Response 201:**
```json
{
  "id": "assignment-uuid",
  "missionId": "550e8400-e29b-41d4-a716-446655440000",
  "executorId": "user-executor-123",
  "status": "pending_approval",
  "createdAt": "2025-11-13T10:45:00Z"
}
```

---

### 7. PATCH /missions/{id}/assignments/{assignmentId}
**Aceitar/rejeitar candidatura**

```http
PATCH /api/v1/missions/550e8400-e29b-41d4-a716-446655440000/assignments/assignment-uuid
Content-Type: application/json
Authorization: Bearer {token}

{
  "status": "approved",
  "rejectionReason": null
}
```

**Response 200:** Assignment atualizado

---

### 8. POST /missions/{id}/assignments/{assignmentId}/start
**Iniciar execução da missão**

```http
POST /api/v1/missions/550e8400-e29b-41d4-a716-446655440000/assignments/assignment-uuid/start
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "assignment-uuid",
  "status": "in_progress",
  "startedAt": "2025-11-13T14:00:00Z"
}
```

---

### 9. POST /missions/{id}/assignments/{assignmentId}/submit
**Submeter completação com evidências**

```http
POST /api/v1/missions/550e8400-e29b-41d4-a716-446655440000/assignments/assignment-uuid/submit
Content-Type: multipart/form-data
Authorization: Bearer {token}

{
  "photos": [file1.jpg, file2.jpg],
  "gpsLocation": {
    "latitude": -23.5510,
    "longitude": -46.6340,
    "timestamp": "2025-11-13T16:30:00Z"
  },
  "notes": "Missão completa, foram distribuídos 50 panfletos"
}
```

**Response 201:**
```json
{
  "id": "assignment-uuid",
  "status": "submitted",
  "submittedAt": "2025-11-13T16:35:00Z",
  "evidence": {
    "photoCount": 2,
    "gpsVerified": true,
    "distanceFromTarget": 50  // metros
  }
}
```

---

### 10. PATCH /missions/{id}/assignments/{assignmentId}/approve
**Solicitante aprova completação**

```http
PATCH /api/v1/missions/550e8400-e29b-41d4-a716-446655440000/assignments/assignment-uuid/approve
Content-Type: application/json
Authorization: Bearer {token}

{
  "approved": true,
  "feedback": "Perfeito! Muito obrigado",
  "rating": 5
}
```

**Response 200:**
```json
{
  "id": "assignment-uuid",
  "status": "completed",
  "approvedAt": "2025-11-13T17:00:00Z",
  "completedAt": "2025-11-13T16:35:00Z"
}
```

> Neste ponto, o **Payment Domain** é acionado para processar pagamento via Pix

---

### 11. DELETE /missions/{id}
**Cancelar missão**

```http
DELETE /api/v1/missions/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer {token}
```

**Response 204:** Sem conteúdo

---

### 12. GET /missions/my-missions
**Listar minhas missões (como solicitante)**

```http
GET /api/v1/missions/my-missions?status=active&sort=-createdAt
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "total": 5,
  "missions": [...]
}
```

---

### 13. GET /missions/executing
**Listar missões que estou executando**

```http
GET /api/v1/missions/executing?status=in_progress
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "total": 2,
  "missions": [...]
}
```

---

## 🔐 Permissões (RBAC)

| Ação | Solicitante | Executor | Admin |
|------|-------------|----------|-------|
| POST /missions | ✅ | ❌ | ✅ |
| PATCH /missions/{id} | ✅ (próprio) | ❌ | ✅ |
| POST /missions/{id}/publish | ✅ (próprio) | ❌ | ✅ |
| GET /missions/{id} | ✅ | ✅ | ✅ |
| POST /missions/{id}/assignments | ❌ | ✅ | ❌ |
| PATCH /missions/{id}/assignments/{id} | ✅ (próprio) | ❌ | ✅ |
| POST /missions/{id}/assignments/{id}/submit | ❌ | ✅ (próprio) | ✅ |
| PATCH /missions/{id}/assignments/{id}/approve | ✅ (próprio) | ❌ | ✅ |
| DELETE /missions/{id} | ✅ (próprio) | ❌ | ✅ |

---

## 📊 Rate Limiting

```
GET /missions/search: 100 req/min por IP
POST /missions: 10 req/min por usuário
POST /missions/{id}/assignments: 30 req/min por usuário
```

---

## ⚠️ Tratamento de Erros

```json
{
  "error": {
    "code": "MISSION_NOT_FOUND",
    "message": "Missão não encontrada",
    "statusCode": 404,
    "details": {
      "missionId": "invalid-id"
    }
  }
}
```

**Erros Comuns:**

| Código | Status | Descrição |
|--------|--------|-----------|
| MISSION_NOT_FOUND | 404 | Missão não existe |
| MISSION_NOT_ACTIVE | 400 | Missão não está aberta |
| INVALID_LOCATION | 400 | Coordenadas inválidas |
| UNAUTHORIZED | 401 | Não tem permissão |
| DUPLICATE_ASSIGNMENT | 409 | Já se candidatou |
| MISSION_FULL | 400 | Máx executores atingido |
| INVALID_EVIDENCE | 422 | Evidência não atende critérios |

---

## 📈 Métricas

Rastrear por mission:
- Tempo até primeira candidatura
- Taxa de aceitação (executores aprox / aceitos)
- Tempo médio de execução
- Taxa de aprovação (submissões / aprovadas)
- Avaliação média
- Valor total processado

---

## 🔄 Fluxos Principais

### Fluxo 1: Criar e Publicar Missão
```
Solicitante: POST /missions (draft)
Solicitante: PATCH /missions/{id} (editar se necessário)
Solicitante: POST /missions/{id}/publish (active)
Sistema: Notifica executores via geo-fence
```

### Fluxo 2: Candidatar e Executar
```
Executor: GET /missions/search (encontra missão)
Executor: POST /missions/{id}/assignments (se candidata)
Solicitante: PATCH /missions/{id}/assignments/{id} (aprova/rejeita)
Executor: POST /missions/{id}/assignments/{id}/start (inicia)
Executor: Faz o trabalho...
Executor: POST /missions/{id}/assignments/{id}/submit (entrega com fotos)
Solicitante: PATCH /missions/{id}/assignments/{id}/approve (aprova)
Sistema: Aciona Payment Domain para Pix
Gamification: Adiciona XP, atualiza reputação
```

---

## 📚 Relações com Outros Domínios

- **User Domain:** Validar solicitante e executor
- **Payment Domain:** Processar recompensa ao completar
- **Gamification Domain:** Atualizar badges, XP, reputação
- **Geo Domain:** Validar localização, gerar heatmaps
- **Admin Domain:** Moderar missões, resolver disputas

---

## 📝 Observações de Implementação

1. **Geolocalização:** UsePostGIS `ST_DWithin` para busca eficiente
2. **WebSocket:** Considerar para notificações em real-time (V2)
3. **Evidências:** Armazenar em S3/R2, não no BD
4. **Disputas:** Se executor e solicitante discordam → admin revisa
5. **Cancelamento:** Executor pode cancelar até 5 min após start
6. **Refund:** Automático se cancelado sem culpa do executor
7. **Índices DB:** `(status, location, createdAt)` para buscas rápidas

---

**Próxima Leitura:**
- [Payment Domain](01-payment-domain.md) - Como pagamentos são processados
- [Gamification Domain](03-gamification-domain.md) - Sistema de reputação
