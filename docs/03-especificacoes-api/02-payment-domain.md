# 💳 Especificações API - Payment Domain

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Visão Geral

O **Payment Domain** gerencia toda a integração com Pix, processamento de pagamentos, wallets e transações financeiras.

**Responsabilidades:**
- Integração com PSP (Pagar.me/Gerencianet)
- Criação e rastreamento de pagamentos via Pix
- Gerenciamento de carteira (wallet) dos usuários
- Histórico de transações
- Webhooks de confirmação

**Fluxo Principal:**
```
Missão Completada → Payment criado → Pix gerado → Executor recebe → Wallet atualizado
```

---

## 🔑 Entidades Principais

### Wallet
```typescript
interface Wallet {
  id: UUID
  userId: UUID
  
  // Saldos
  availableBalance: number           // Pode sacar
  pendingBalance: number             // Aguardando confirmação
  totalBalance: number               // Total = available + pending
  
  // Histórico
  totalEarned: number                // Total já ganho (histórico)
  totalWithdrawn: number             // Total já sacado
  
  // Configuração
  pixKeys: PixKey[]
  bankAccount: BankAccount
  
  // Metadados
  createdAt: ISO8601DateTime
  updatedAt: ISO8601DateTime
  lastTransactionAt: ISO8601DateTime
}

interface PixKey {
  id: UUID
  type: PixKeyType                   // cpf, email, phone, random
  value: string
  isDefault: boolean
  createdAt: ISO8601DateTime
}

interface BankAccount {
  id: UUID
  bank: string
  agency: string
  account: string
  accountType: "checking" | "savings"
  verified: boolean
  createdAt: ISO8601DateTime
}

enum PixKeyType {
  cpf = "cpf",                       // "12345678900"
  email = "email",                   // "usuario@email.com"
  phone = "phone",                   // "+5511987654321"
  random = "random"                  // UUID (chave aleatória)
}
```

### Payment
```typescript
interface Payment {
  id: UUID
  
  // Identificação
  externalId: string                 // ID do PSP (para reconciliação)
  status: PaymentStatus
  
  // Origem
  missionId: UUID
  assignmentId: UUID
  payerId: UUID                      // Solicitante (ou plataforma)
  payeeId: UUID                      // Executor
  
  // Valores
  amount: number                     // Valor total (centavos)
  platformFee: number                // Taxa plataforma (15%)
  netAmount: number                  // Para executor = amount - platformFee
  
  // Pix
  pixQrCode: string                  // QR code para scannear
  pixCopyPaste: string               // Copia e cola
  pixKeyUsed: string                 // Chave Pix utilizada
  
  // Tempo
  createdAt: ISO8601DateTime
  expiresAt: ISO8601DateTime         // 24h
  confirmedAt: ISO8601DateTime
  completedAt: ISO8601DateTime
  
  // Rastreamento
  attempts: PaymentAttempt[]
  retryCount: number
  lastError: string
}

interface PaymentAttempt {
  id: UUID
  timestamp: ISO8601DateTime
  status: PaymentStatus
  error: string | null
}

enum PaymentStatus {
  pending = "pending",               // Aguardando geração Pix
  pix_generated = "pix_generated",   // QR code gerado
  paid = "paid",                     // Confirmado pelo PSP
  completed = "completed",           // Creditado em wallet
  failed = "failed",                 // Falhou
  expired = "expired",               // Expirou (24h)
  refunded = "refunded"              // Devolvido
}
```

### Transaction
```typescript
interface Transaction {
  id: UUID
  
  // Tipo
  type: TransactionType
  status: TransactionStatus
  
  // Participantes
  fromUserId: UUID
  toUserId: UUID
  
  // Valores
  amount: number                     // em centavos
  currency: "BRL"
  
  // Origem
  paymentId: UUID                    // Se é de um payment Pix
  withdrawalId: UUID                 // Se é um saque
  
  // Metadados
  description: string
  reference: string                  // Para rastreamento
  
  createdAt: ISO8601DateTime
  settledAt: ISO8601DateTime
}

enum TransactionType {
  payment_in = "payment_in",         // Entrada de pagamento
  withdrawal = "withdrawal",         // Saque
  refund = "refund",                 // Reembolso
  bonus = "bonus",                   // Bônus/promoção
  platform_fee = "platform_fee"      // Taxa descontada
}

enum TransactionStatus {
  pending = "pending",
  settled = "settled",
  failed = "failed"
}
```

---

## 🔗 Endpoints

### 1. GET /payments/wallet
**Obter saldo da carteira**

```http
GET /api/v1/payments/wallet
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "wallet-uuid",
  "userId": "user-123",
  "availableBalance": 50000,         // R$ 500,00
  "pendingBalance": 10000,           // R$ 100,00 em confirmação
  "totalBalance": 60000,             // R$ 600,00
  "totalEarned": 200000,             // Ganho total histórico
  "totalWithdrawn": 140000,
  "pixKeys": [
    {
      "id": "key-uuid",
      "type": "cpf",
      "value": "12345678900",
      "isDefault": true
    }
  ],
  "lastTransactionAt": "2025-11-13T10:30:00Z"
}
```

---

### 2. POST /payments/pix-keys
**Registrar chave Pix**

```http
POST /api/v1/payments/pix-keys
Content-Type: application/json
Authorization: Bearer {token}

{
  "type": "email",
  "value": "usuario@email.com"
}
```

**Response 201:**
```json
{
  "id": "key-uuid",
  "type": "email",
  "value": "usuario@email.com",
  "isDefault": false,
  "createdAt": "2025-11-13T10:35:00Z"
}
```

**Validações:**
- CPF: Formato 12345678900 (11 dígitos)
- Email: RFC 5322 válido
- Phone: +55 + DDD + número

---

### 3. PATCH /payments/pix-keys/{keyId}/set-default
**Definir chave Pix padrão**

```http
PATCH /api/v1/payments/pix-keys/key-uuid/set-default
Authorization: Bearer {token}
```

**Response 200:** Chave definida como padrão

---

### 4. DELETE /payments/pix-keys/{keyId}
**Deletar chave Pix**

```http
DELETE /api/v1/payments/pix-keys/key-uuid
Authorization: Bearer {token}
```

**Response 204:** Sem conteúdo

---

### 5. POST /payments/create
**Criar pagamento Pix (chamado pelo Mission Domain após conclusão)**

```http
POST /api/v1/payments/create
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "missionId": "mission-uuid",
  "assignmentId": "assignment-uuid",
  "payerId": "user-solicitante",
  "payeeId": "user-executor",
  "amount": 5000,                    // R$ 50,00
  "description": "Pagamento missão: Distribuir panfletos"
}
```

**Response 201:**
```json
{
  "id": "payment-uuid",
  "externalId": "pagar_me_12345",
  "status": "pix_generated",
  "missionId": "mission-uuid",
  "payeeId": "user-executor",
  "amount": 5000,
  "platformFee": 750,                // 15% = R$ 7,50
  "netAmount": 4250,                 // O que executor recebe
  "pixQrCode": "00020126580014br.gov.bcb.brcode0136...",
  "pixCopyPaste": "00020126580014br.gov.bcb.brcode...",
  "pixKeyUsed": "usuario@email.com",
  "createdAt": "2025-11-13T16:35:00Z",
  "expiresAt": "2025-11-14T16:35:00Z"
}
```

---

### 6. GET /payments/{paymentId}
**Obter status de um pagamento**

```http
GET /api/v1/payments/payment-uuid
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "payment-uuid",
  "status": "completed",
  "amount": 5000,
  "netAmount": 4250,
  "confirmedAt": "2025-11-13T16:45:00Z",
  "completedAt": "2025-11-13T17:00:00Z",
  "attempts": [
    {
      "id": "attempt-1",
      "timestamp": "2025-11-13T16:40:00Z",
      "status": "paid",
      "error": null
    }
  ]
}
```

---

### 7. GET /payments/transactions
**Listar transações (histórico)**

```http
GET /api/v1/payments/transactions?limit=20&offset=0&type=payment_in&startDate=2025-11-01&endDate=2025-11-30
Authorization: Bearer {token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `type` | string | Filtro: payment_in, withdrawal, refund |
| `status` | string | pending, settled, failed |
| `startDate` | ISO8601 | Data início |
| `endDate` | ISO8601 | Data fim |
| `limit` | int | Paginação (default 20) |
| `offset` | int | Paginação |

**Response 200:**
```json
{
  "total": 45,
  "transactions": [
    {
      "id": "txn-uuid",
      "type": "payment_in",
      "status": "settled",
      "amount": 4250,                // R$ 42,50
      "description": "Pagamento missão #123",
      "createdAt": "2025-11-13T17:00:00Z",
      "settledAt": "2025-11-13T17:15:00Z"
    }
  ]
}
```

---

### 8. POST /payments/withdraw
**Sacar dinheiro da wallet**

```http
POST /api/v1/payments/withdraw
Content-Type: application/json
Authorization: Bearer {token}

{
  "amount": 50000,                   // R$ 500,00
  "pixKey": "usuario@email.com",
  "requestedAt": "2025-11-13T18:00:00Z"
}
```

**Validações:**
- Mínimo: R$ 50,00 (5000 centavos)
- Máximo: Saldo disponível
- Não pode ter saques em andamento
- Máx 1 saque por dia

**Response 201:**
```json
{
  "id": "withdrawal-uuid",
  "status": "pending_confirmation",
  "amount": 50000,
  "pixKey": "usuario@email.com",
  "createdAt": "2025-11-13T18:00:00Z",
  "estimatedDate": "2025-11-14T12:00:00Z"
}
```

---

### 9. GET /payments/withdraw/{withdrawalId}
**Rastrear saque**

```http
GET /api/v1/payments/withdraw/withdrawal-uuid
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "withdrawal-uuid",
  "status": "completed",
  "amount": 50000,
  "pixKey": "usuario@email.com",
  "createdAt": "2025-11-13T18:00:00Z",
  "processedAt": "2025-11-14T10:30:00Z"
}
```

---

### 10. POST /payments/webhook/pix-confirmation
**Webhook do PSP (Pagar.me/Gerencianet) - CONFIDENCIAL**

```http
POST /api/v1/payments/webhook/pix-confirmation
Content-Type: application/json
X-Signature: {hmac-sha256}

{
  "id": "pagar_me_12345",
  "status": "paid",
  "amount": 5000,
  "timestamp": "2025-11-13T16:45:00Z",
  "endToEndId": "e12345678901234567890123456"
}
```

**⚠️ IMPORTANTE:**
- Validar assinatura HMAC antes de processar
- Idempotente (pode receber múltiplas vezes)
- Responder com 200 rapidamente, processar async

**Response 200:**
```json
{
  "success": true,
  "paymentId": "payment-uuid"
}
```

**Interno (não responder para PSP):**
1. Validar assinatura
2. Encontrar payment pelo externalId
3. Atualizar status para `paid`
4. Creditar na wallet do executor
5. Emitir evento para Gamification
6. Notificar executor

---

### 11. POST /payments/{paymentId}/retry
**Tentar processar payment novamente**

```http
POST /api/v1/payments/payment-uuid/retry
Authorization: Bearer {admin-token}
```

**Response 200:** Payment retry iniciado

---

### 12. GET /payments/bank-account
**Obter dados bancários cadastrados**

```http
GET /api/v1/payments/bank-account
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": "account-uuid",
  "bank": "001",                     // Banco do Brasil
  "agency": "12345",
  "account": "987654321",
  "accountType": "checking",
  "verified": true,
  "createdAt": "2025-11-13T09:00:00Z"
}
```

---

### 13. POST /payments/bank-account
**Registrar conta bancária**

```http
POST /api/v1/payments/bank-account
Content-Type: application/json
Authorization: Bearer {token}

{
  "bank": "001",
  "agency": "12345",
  "account": "987654321",
  "accountType": "checking"
}
```

**Response 201:** Conta registrada (verifica via CPF)

---

## 🔐 Permissões (RBAC)

| Ação | Executor | Solicitante | Admin |
|------|----------|-------------|-------|
| GET /payments/wallet | ✅ | ✅ | ❌ |
| POST /payments/pix-keys | ✅ | ✅ | ❌ |
| PATCH /payments/pix-keys/{id}/set-default | ✅ | ✅ | ❌ |
| POST /payments/create | ❌ | ❌ | ✅ (interno) |
| GET /payments/{id} | ✅ (envolvido) | ✅ (envolvido) | ✅ |
| GET /payments/transactions | ✅ | ✅ | ✅ |
| POST /payments/withdraw | ✅ | ❌ | ✅ |
| POST /payments/webhook/* | 🔓 (PSP apenas) | 🔓 | 🔓 |

---

## 📊 Rate Limiting

```
GET /payments/wallet: 100 req/min
POST /payments/withdraw: 5 req/min
POST /payments/create: 100 req/min (admin)
POST /payments/webhook/*: sem limite (confiável)
```

---

## ⚠️ Tratamento de Erros

```json
{
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Saldo insuficiente para saque",
    "statusCode": 400,
    "details": {
      "available": 30000,
      "requested": 50000
    }
  }
}
```

**Erros Comuns:**

| Código | Status | Descrição |
|--------|--------|-----------|
| PAYMENT_NOT_FOUND | 404 | Payment não existe |
| INSUFFICIENT_BALANCE | 400 | Saldo insuficiente |
| INVALID_PIX_KEY | 400 | Chave Pix inválida |
| PAYMENT_EXPIRED | 400 | Pix expirou (24h) |
| DUPLICATE_WITHDRAWAL | 409 | Já tem saque em andamento |
| PSP_ERROR | 502 | Erro ao conectar PSP |
| INVALID_WEBHOOK_SIGNATURE | 401 | Assinatura inválida |
| WITHDRAWAL_LIMIT_EXCEEDED | 429 | Limite de saques diários |

---

## 📈 Métricas

Rastrear por payment/transaction:
- Taxa de sucesso (completed / created)
- Tempo médio até confirmação
- Valor processado total
- Retenção de saldo (quanto fica no app)
- Taxa de saques vs saldo
- Chaves Pix mais usadas
- Erros mais frequentes do PSP

---

## 🔄 Fluxos Principais

### Fluxo 1: Receber Pagamento de Missão
```
1. Executor completa missão
2. Solicitante aprova
3. Sistema: POST /payments/create (admin)
4. Sistema: Gera Pix, salva payment.status = "pix_generated"
5. PSP: Executa pagamento (usuário escaneou QR)
6. PSP: POST /payments/webhook/pix-confirmation
7. Sistema: Atualiza payment.status = "paid"
8. Sistema: Credita wallet do executor
9. Sistema: Emite evento para Gamification
10. Executor: Recebe notificação
```

### Fluxo 2: Sacar Dinheiro
```
1. Executor: POST /payments/withdraw (R$ 500)
2. Sistema: Valida saldo, limites
3. Sistema: Cria withdrawal.status = "pending_confirmation"
4. Executor: Recebe SMS de confirmação
5. Executor: Confirma via OTP
6. Sistema: withdrawal.status = "processing"
7. Sistema: Envia para PSP (via chave Pix)
8. PSP: Processa em até 24h
9. Sistema: withdrawal.status = "completed"
10. Executor: Dinheiro chega na conta
```

---

## 💡 Implementação Crítica

### Webhook de Confirmação
- **Timeout:** 30 segundos máximo
- **Retry:** Se não responder com 200 em 3 tentativas, resync manual
- **Verificação:** HMAC-SHA256 com secret do PSP
- **Idempotência:** Guardar processamento por `externalId`

### Segurança Pix
- Nunca armazenar QR code em plain text (é dinâmico)
- Regenerar a cada 24h
- Validar CPF/CNPJ antes de registrar chave
- Rate limit em saques

### Reconciliação
- A cada 6h, comparar wallet com transações
- Alertar em discrepâncias
- Log completo de auditoria

---

## 🧮 Cálculo de Taxas

```
Exemplo: Missão com recompensa de R$ 100

Recebimento:
- Valor bruto: R$ 100,00 (10000 centavos)
- Taxa plataforma (15%): R$ 15,00 (1500 centavos)
- Líquido para executor: R$ 85,00 (8500 centavos)

Saque:
- Não há taxa adicional (absorvido na comissão)
- Leva 24-48h para chegar
```

---

## 📚 Relações com Outros Domínios

- **Mission Domain:** Aciona após conclusão
- **User Domain:** Valida dados bancários
- **Gamification Domain:** Emite bonificações
- **Admin Domain:** Histórico de transações, disputas
- **Geo Domain:** Análise por região

---

**Próxima Leitura:**
- [Gamification Domain](03-gamification-domain.md) - Bônus, badges, reputação
- [Admin Domain](05-admin-domain.md) - Disputas de pagamento
