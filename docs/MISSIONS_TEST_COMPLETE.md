# 🧪 Missions CRUD - Teste Completo

**Objetivo:** Validar todos os 13 endpoints com sequência realista de uso

---

## ⚠️ Pré-requisitos

1. Backend rodando: `npm run start:dev`
2. JWT token válido (obtém via `/auth/verify-code`)
3. Substituir `YOUR_JWT_TOKEN` por token real
4. Substituir `MISSION_ID` com ID retornado

---

## 📋 Sequência de Teste Completa

### Fase 1: Preparação (Obter Token)

```bash
# 1. Enviar SMS
curl -X POST http://localhost:3000/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+5511999999999"
  }'

# Response: { "message": "Código enviado" }

# 2. Verificar código (usar 000000 em dev)
curl -X POST http://localhost:3000/auth/verify-code \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+5511999999999",
    "code": "000000"
  }'

# Response: { "access_token": "eyJhbGc...", "user": { "id": "user-xxx", ... } }
# Copiar access_token para usar como YOUR_JWT_TOKEN
```

---

### Fase 2: CRUD Básico

#### 2.1 Criar Missão (POST /missions) - Status: DRAFT
```bash
curl -X POST http://localhost:3000/missions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Fotografar cardápio de restaurante",
    "description": "Tirar foto clara do cardápio completo do restaurante no Brás",
    "category": "DATA_COLLECTION",
    "budget": 25.00,
    "duration": 15,
    "latitude": -23.5508,
    "longitude": -46.6189,
    "radius": 300,
    "maxExecutors": 2,
    "imageUrl": "https://example.com/restaurant.jpg",
    "tags": ["restaurante", "cardápio", "SP"],
    "requirements": "[\"smartphone com câmera\",\"boa iluminação\"]"
  }' | jq .
```

**Validações Testadas:**
- ✅ title: obrigatório, string
- ✅ budget: Min 0.01
- ✅ duration: Min 5 minutos
- ✅ latitude: -90 a 90
- ✅ longitude: -180 a 180
- ✅ radius: Min 100 metros
- ✅ maxExecutors: Min 1

**Expected Response:**
```json
{
  "id": "clm1a8c9s0000...",
  "createdById": "user-xxx",
  "title": "Fotografar cardápio...",
  "status": "DRAFT",
  "budget": 25.00,
  "duration": 15,
  "latitude": -23.5508,
  "longitude": -46.6189,
  "radius": 300,
  "maxExecutors": 2,
  "assignedCount": 0,
  "completedCount": 0,
  "createdAt": "2025-11-14T15:30:00.000Z",
  "createdBy": {
    "id": "user-xxx",
    "name": "João Silva",
    "avatarUrl": null
  }
}
```

**Salvar ID da missão:**
```bash
export MISSION_ID="clm1a8c9s0000..."
```

#### 2.2 Tentar Editar (PATCH /missions/:id) - Permitido em DRAFT
```bash
curl -X PATCH http://localhost:3000/missions/$MISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "budget": 30.00,
    "title": "Fotografar cardápio (URGENTE)"
  }' | jq .
```

**Validações:**
- ✅ Apenas criador pode editar
- ✅ Apenas DRAFT pode ser editada
- ✅ Campos opcionais

#### 2.3 Obter Detalhes (GET /missions/:id)
```bash
curl -X GET http://localhost:3000/missions/$MISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq .
```

**Validações:**
- ✅ Retorna dados completos
- ✅ Inclui creator
- ✅ Inclui assignments (vazio)
- ✅ Inclui disputes (vazio)

#### 2.4 Listar Missões (GET /missions)
```bash
curl -X GET "http://localhost:3000/missions?skip=0&take=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq .
```

**Validações:**
- ✅ Paginação com skip/take
- ✅ Retorna array de missões
- ✅ Retorna total count
- ✅ Exclui DRAFT (status !== DRAFT)

---

### Fase 3: Workflow - Publicação

#### 3.1 Publicar Missão (POST /missions/:id/publish) - DRAFT → OPEN
```bash
curl -X POST http://localhost:3000/missions/$MISSION_ID/publish \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq .
```

**Expected:**
```json
{
  "id": "clm1a8c9s0000...",
  "status": "OPEN",
  "title": "Fotografar cardápio (URGENTE)"
}
```

**Validações:**
- ✅ Status muda para OPEN
- ✅ Apenas criador pode publicar
- ✅ Apenas DRAFT pode ser publicado

---

### Fase 4: Workflow - Atribuição

#### 4.1 Buscar Missão Aberta (GET /missions/search)

Simular outro usuário procurando missões:

```bash
curl -X GET "http://localhost:3000/missions/search" \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" \
  -G \
  --data-urlencode 'status=OPEN' \
  --data-urlencode 'latitude=-23.5508' \
  --data-urlencode 'longitude=-46.6189' \
  --data-urlencode 'radiusKm=1' | jq .
```

**Validações:**
- ✅ Filtra por status=OPEN
- ✅ Geo-filtragem funciona
- ✅ Retorna apenas missões próximas

#### 4.2 Atribuir-se à Missão (POST /missions/:id/assign)

Com outro token (executor):

```bash
curl -X POST http://localhost:3000/missions/$MISSION_ID/assign \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" | jq .
```

**Expected:**
```json
{
  "id": "assign-xxx",
  "missionId": "clm1a8c9s0000...",
  "executorId": "user-executor-xxx",
  "status": "ASSIGNED",
  "executor": {
    "id": "user-executor-xxx",
    "name": "Maria Santos",
    "avatarUrl": null
  }
}
```

**Validações:**
- ✅ Cria MissionAssignment
- ✅ Executor é extraído de JWT
- ✅ Validação de limite maxExecutors
- ✅ Não permite atribuição duplicada
- ✅ Missão muda para ASSIGNED

#### 4.3 Tentar Atribuir Novamente (deve falhar)
```bash
curl -X POST http://localhost:3000/missions/$MISSION_ID/assign \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" | jq .
```

**Expected Error:**
```json
{
  "statusCode": 400,
  "message": "Você já está atribuído a essa missão",
  "error": "Bad Request"
}
```

---

### Fase 5: Workflow - Execução

#### 5.1 Iniciar Execução (POST /missions/:id/execute)
```bash
curl -X POST http://localhost:3000/missions/$MISSION_ID/execute \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" | jq .
```

**Expected:**
```json
{
  "id": "assign-xxx",
  "status": "IN_PROGRESS",
  "startedAt": "2025-11-14T15:40:00.000Z"
}
```

**Validações:**
- ✅ Apenas assigned executor pode iniciar
- ✅ Status ASSIGNED → IN_PROGRESS
- ✅ Registra startedAt

#### 5.2 Tentar Iniciar Novamente (deve falhar)
```bash
curl -X POST http://localhost:3000/missions/$MISSION_ID/execute \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" | jq .
```

**Expected Error:**
```json
{
  "statusCode": 400,
  "message": "Missão deve estar ASSIGNED para iniciar",
  "error": "Bad Request"
}
```

---

### Fase 6: Workflow - Submissão de Evidência

#### 6.1 Submeter Evidência (POST /missions/:id/submit-evidence)
```bash
curl -X POST http://localhost:3000/missions/$MISSION_ID/submit-evidence \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "submissionUrl": "https://s3.example.com/uploads/cardapio-brasileiro.jpg",
    "description": "Foto clara do cardápio completo tirada com boa iluminação"
  }' | jq .
```

**Expected:**
```json
{
  "id": "assign-xxx",
  "status": "SUBMITTED",
  "submittedAt": "2025-11-14T15:45:00.000Z",
  "submissionUrl": "https://s3.example.com/uploads/cardapio-brasileiro.jpg"
}
```

**Validações:**
- ✅ Apenas IN_PROGRESS pode submeter
- ✅ Registra submittedAt
- ✅ Armazena submissionUrl
- ✅ Status IN_PROGRESS → SUBMITTED

---

### Fase 7: Workflow - Aprovação

#### 7.1 Obter Detalhes (GET /missions/:id) - Verificar Estado

```bash
curl -X GET http://localhost:3000/missions/$MISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq '.assignments[0]'
```

**Expected:**
```json
{
  "id": "assign-xxx",
  "status": "SUBMITTED",
  "submissionUrl": "https://s3.example.com/uploads/cardapio-brasileiro.jpg",
  "submittedAt": "2025-11-14T15:45:00.000Z"
}
```

#### 7.2 Completar Missão (POST /missions/:id/complete)

Como criador (YOUR_JWT_TOKEN):

```bash
curl -X POST "http://localhost:3000/missions/$MISSION_ID/complete?rating=5&comment=Excelente%20qualidade%20de%20foto" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq .
```

**Expected:**
```json
{
  "id": "clm1a8c9s0000...",
  "status": "COMPLETED",
  "completedCount": 1,
  "updatedAt": "2025-11-14T15:50:00.000Z"
}
```

**Validações:**
- ✅ Apenas criador pode aprovar
- ✅ Apenas SUBMITTED pode completar
- ✅ Rating registrado (1-5)
- ✅ Comentário registrado
- ✅ completedCount incrementado

#### 7.3 Verificar Assignment com Rating
```bash
curl -X GET http://localhost:3000/missions/$MISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq '.assignments[0]'
```

**Expected:**
```json
{
  "id": "assign-xxx",
  "status": "COMPLETED",
  "rating": 5,
  "ratingComment": "Excelente qualidade de foto",
  "completedAt": "2025-11-14T15:50:00.000Z"
}
```

---

### Fase 8: Workflow Alternativo - Disputa

#### 8.1 Criar Nova Missão para Teste de Disputa

```bash
curl -X POST http://localhost:3000/missions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Visita de localização de ponto turístico",
    "description": "Verificar localização e tirar foto",
    "category": "VERIFICATION",
    "budget": 20.00,
    "duration": 45,
    "latitude": -23.5476,
    "longitude": -46.6455,
    "radius": 200,
    "maxExecutors": 1
  }' | jq '.id' -r > /tmp/mission2.txt

export MISSION_ID_2=$(cat /tmp/mission2.txt)

# Publicar
curl -X POST http://localhost:3000/missions/$MISSION_ID_2/publish \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Atribuir (como executor)
curl -X POST http://localhost:3000/missions/$MISSION_ID_2/assign \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN"

# Iniciar
curl -X POST http://localhost:3000/missions/$MISSION_ID_2/execute \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN"

# Submeter evidência
curl -X POST http://localhost:3000/missions/$MISSION_ID_2/submit-evidence \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "submissionUrl": "https://s3.example.com/ponto-turistico.jpg"
  }'
```

#### 8.2 Abrir Disputa (POST /missions/:id/dispute)

Como criador (recusando aprovação):

```bash
curl -X POST "http://localhost:3000/missions/$MISSION_ID_2/dispute" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -G \
  --data-urlencode 'reason=POOR_QUALITY' \
  --data-urlencode 'description=Foto está de má qualidade, não mostra o local claramente'
```

**Expected:**
```json
{
  "id": "dispute-xxx",
  "missionId": "clm1a8c9s0000...",
  "reporterId": "user-xxx",
  "reason": "POOR_QUALITY",
  "description": "Foto está de má qualidade...",
  "status": "OPEN",
  "createdAt": "2025-11-14T15:55:00.000Z"
}
```

**Validações:**
- ✅ Cria Dispute record
- ✅ Missão muda para DISPUTED
- ✅ Registro de reason e description

#### 8.3 Verificar Estado da Missão
```bash
curl -X GET http://localhost:3000/missions/$MISSION_ID_2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq '.disputes'
```

**Expected:**
```json
[
  {
    "id": "dispute-xxx",
    "reason": "POOR_QUALITY",
    "status": "OPEN"
  }
]
```

---

### Fase 9: Busca Avançada

#### 9.1 Busca Complexa (GET /missions/search)

```bash
curl -X GET "http://localhost:3000/missions/search" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -G \
  --data-urlencode 'category=DATA_COLLECTION' \
  --data-urlencode 'budgetMin=15' \
  --data-urlencode 'budgetMax=50' \
  --data-urlencode 'latitude=-23.5508' \
  --data-urlencode 'longitude=-46.6189' \
  --data-urlencode 'radiusKm=5' \
  --data-urlencode 'status=OPEN' \
  --data-urlencode 'skip=0' \
  --data-urlencode 'take=10' | jq .
```

**Validações:**
- ✅ Filtra por múltiplas categorias
- ✅ Range de orçamento
- ✅ Geo-filtragem por raio
- ✅ Status filtering
- ✅ Paginação

---

### Fase 10: Estatísticas

#### 10.1 Obter Estatísticas (GET /missions/stats)

```bash
curl -X GET http://localhost:3000/missions/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" | jq .
```

**Expected:**
```json
{
  "total": 2,
  "byStatus": {
    "open": 0,
    "inProgress": 0,
    "completed": 1
  },
  "totalBudget": 45.00
}
```

**Validações:**
- ✅ Contagem por status
- ✅ Orçamento agregado
- ✅ Total de missões

---

### Fase 11: Controle de Acesso

#### 11.1 Tentar Deletar Missão Publicada (deve falhar)

```bash
curl -X DELETE http://localhost:3000/missions/$MISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Error:**
```json
{
  "statusCode": 400,
  "message": "Apenas missões em DRAFT podem ser deletadas",
  "error": "Bad Request"
}
```

#### 11.2 Tentar Editar Missão Publicada (deve falhar)

Criar e publicar nova missão, depois tentar editar:

```bash
curl -X PATCH http://localhost:3000/missions/$MISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"budget": 100}'
```

**Expected Error:**
```json
{
  "statusCode": 400,
  "message": "Apenas missões em DRAFT podem ser editadas",
  "error": "Bad Request"
}
```

#### 11.3 Tentar Completar com Outro Usuário (deve falhar)

```bash
curl -X POST "http://localhost:3000/missions/$MISSION_ID/complete?rating=1" \
  -H "Authorization: Bearer EXECUTOR_JWT_TOKEN"
```

**Expected Error:**
```json
{
  "statusCode": 400,
  "message": "Apenas o criador pode completar essa missão",
  "error": "Bad Request"
}
```

---

## 📊 Checklist de Validação

### ✅ Endpoints Testados

- [x] POST /missions (Criar)
- [x] GET /missions (Listar)
- [x] GET /missions/search (Buscar)
- [x] GET /missions/stats (Estatísticas)
- [x] GET /missions/:id (Detalhes)
- [x] PATCH /missions/:id (Atualizar)
- [x] DELETE /missions/:id (Deletar)
- [x] POST /missions/:id/publish (Publicar)
- [x] POST /missions/:id/assign (Atribuir)
- [x] POST /missions/:id/execute (Executar)
- [x] POST /missions/:id/submit-evidence (Evidência)
- [x] POST /missions/:id/complete (Completar)
- [x] POST /missions/:id/dispute (Disputa)

### ✅ Validações Testadas

- [x] DTOs com class-validator
- [x] JWT Authentication
- [x] User extraction via @CurrentUser
- [x] Authorization (creator/executor checks)
- [x] Status state machine
- [x] Geo-filtragem
- [x] Paginação
- [x] Error handling
- [x] HTTP status codes
- [x] Edge cases

---

## 🐛 Debugging

### Logs Úteis

```bash
# Ver logs do backend
npm run start:dev 2>&1 | grep -E "Mission|Error|Warn"

# Testar JWT
jwt decode YOUR_JWT_TOKEN

# Verificar database
psql -U user -d correpix_db -c "SELECT * FROM \"Mission\" LIMIT 5;"
```

### Erros Comuns

| Erro | Causa | Solução |
|------|-------|---------|
| 401 Unauthorized | Token ausente/inválido | Verificar Authorization header |
| 400 Bad Request | Validação DTO falhou | Conferir formato dos dados |
| 404 Not Found | Missão não existe | Verificar ID |
| 400 Estado inválido | Transição não permitida | Verificar status atual |

---

**Última atualização:** 14/11/2025  
**Status:** Ready for Integration Testing 🚀
