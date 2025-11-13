# Domínio de Usuários (User Domain) - Especificações API

## 📋 Overview

O domínio de usuários gerencia:
- Cadastro e autenticação
- Perfis (tipo: USER, BUSINESS, GOV, ADMIN)
- KYC/KYB (verificação de identidade)
- Dados pessoais (endereço, chave Pix, etc)
- Sessões e tokens

---

## 🔑 Entidades

### User

```typescript
interface User {
  // Identificação
  id: UUID
  phoneNumber: string        // Único, chave de login
  email?: string
  name: string
  type: UserType            // USER | BUSINESS | GOV | ADMIN
  
  // Documentação
  cpf?: string              // Usuário comum (criptografado)
  cnpj?: string             // Empresa/prefeitura (criptografado)
  
  // Status
  status: 'pending' | 'active' | 'blocked' | 'deleted'
  kycStatus: 'pending' | 'approved' | 'rejected'
  
  // Pix
  pixKey?: string           // Chave aleatória, CPF, email, phone (criptografado)
  pixType?: 'random' | 'cpf' | 'email' | 'phone'
  
  // Perfil
  avatarUrl?: string
  bio?: string
  
  // Timestamps
  createdAt: DateTime
  updatedAt: DateTime
  deletedAt?: DateTime      // Soft delete (LGPD)
}
```

### Session

```typescript
interface Session {
  id: UUID
  userId: UUID
  accessToken: string
  refreshToken: string
  ipAddress: string
  userAgent: string
  expiresAt: DateTime
  createdAt: DateTime
}
```

---

## 🔐 Endpoints

### 1. Autenticação

#### **POST /auth/send-code**

Inicia fluxo de login via SMS/WhatsApp

**Request:**

```json
{
  "phoneNumber": "+5511999999999",
  "method": "sms"  // ou "whatsapp"
}
```

**Response (200):**

```json
{
  "expiresIn": 600,  // segundos
  "maskedPhone": "+5511999****99",
  "codeLength": 6,
  "method": "sms"
}
```

**Errors:**
- `400 Bad Request`: Telefone inválido
- `429 Too Many Requests`: Rate limit (3/min)
- `503 Service Unavailable`: SMS provider offline

**Rate Limiting:** 3 tentativas por IP por minuto

---

#### **POST /auth/verify-code**

Verifica código SMS e retorna tokens

**Request:**

```json
{
  "phoneNumber": "+5511999999999",
  "code": "123456"
}
```

**Response (200):**

```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "refresh_token_long_lived",
  "expiresIn": 900,  // 15 min
  "user": {
    "id": "uuid",
    "name": "Marina Silva",
    "type": "USER",
    "avatarUrl": "https://..."
  },
  "isNewUser": false
}
```

**Errors:**
- `400 Bad Request`: Código inválido/expirado
- `401 Unauthorized`: Código incorreto
- `429 Too Many Requests`: Muitas tentativas (após 5, lockout 30 min)

**Rate Limiting:** 5 tentativas, depois lockout 30 min

---

#### **POST /auth/refresh**

Renova access token usando refresh token

**Request:**

```json
{
  "refreshToken": "refresh_token_..."
}
```

**Response (200):**

```json
{
  "accessToken": "novo_access_token",
  "expiresIn": 900
}
```

**Errors:**
- `401 Unauthorized`: Refresh token inválido/expirado
- `400 Bad Request`: Refresh token ausente

---

#### **POST /auth/logout**

Invalida sessão

**Request:** (Bearer token)

**Response (200):**

```json
{
  "message": "Logged out successfully"
}
```

---

### 2. Usuário - Perfil

#### **GET /users/me**

Retorna perfil do usuário autenticado

**Request:** Autenticado (Bearer token)

**Response (200):**

```json
{
  "id": "uuid",
  "phoneNumber": "+5511999999999",
  "email": "marina@example.com",
  "name": "Marina Silva",
  "type": "USER",
  "cpf": "12345678901",
  "status": "active",
  "kycStatus": "approved",
  "avatarUrl": "https://...",
  "bio": "Entregadora desde 2023",
  "pixKey": "marina@email.com",
  "pixType": "email",
  "createdAt": "2025-01-10T10:00:00Z",
  "stats": {
    "level": 2,
    "xp": 150,
    "completedMissions": 12,
    "averageRating": 4.8
  }
}
```

**Errors:**
- `401 Unauthorized`: Não autenticado
- `404 Not Found`: Usuário não encontrado

---

#### **PUT /users/me**

Atualiza perfil do usuário

**Request:**

```json
{
  "name": "Marina Silva Santos",
  "email": "marina.new@example.com",
  "bio": "Entregadora experiente, 50+ entregas",
  "avatarUrl": "https://example.com/avatar.jpg"
}
```

**Allowed Fields:**
- `name` (string, 2-255 chars)
- `email` (string, válido)
- `bio` (string, máx 500 chars)
- `avatarUrl` (URL válida)

**NOT Allowed:**
- `phoneNumber` (imutável)
- `type` (imutável)
- `cpf` (somente KYC)

**Response (200):** User atualizado

**Errors:**
- `400 Bad Request`: Validação falhou
- `409 Conflict`: Email já existe
- `401 Unauthorized`: Não autenticado

---

#### **GET /users/:id**

Retorna perfil público de outro usuário (reduzido)

**Parameters:**
- `:id` - UUID do usuário

**Response (200):**

```json
{
  "id": "uuid",
  "name": "Marina Silva",
  "type": "USER",
  "avatarUrl": "https://...",
  "bio": "Entregadora desde 2023",
  "stats": {
    "level": 2,
    "completedMissions": 12,
    "averageRating": 4.8
  },
  "createdAt": "2025-01-10T10:00:00Z"
}
```

**Nota:** Phone, email, CPF, Pix NÃO retornados (dados privados)

**Errors:**
- `404 Not Found`: Usuário não encontrado

---

### 3. Endereço

#### **GET /users/me/addresses**

Lista todos os endereços do usuário

**Response (200):**

```json
{
  "addresses": [
    {
      "id": "uuid",
      "street": "Rua A",
      "number": "123",
      "neighborhood": "Pinheiros",
      "city": "São Paulo",
      "state": "SP",
      "zipCode": "01311-100",
      "coordinates": {
        "lat": -23.5505,
        "lng": -46.6333
      },
      "isPrimary": true,
      "createdAt": "2025-01-10T10:00:00Z"
    }
  ]
}
```

---

#### **POST /users/me/addresses**

Cria novo endereço

**Request:**

```json
{
  "street": "Rua B",
  "number": "456",
  "complement": "Apto 789",
  "neighborhood": "Vila Mariana",
  "city": "São Paulo",
  "state": "SP",
  "zipCode": "04014-130",
  "coordinates": {
    "lat": -23.5890,
    "lng": -46.5750
  },
  "isPrimary": false
}
```

**Response (201):** Address criado com ID

**Errors:**
- `400 Bad Request`: Campos inválidos
- `422 Unprocessable Entity`: Coordenadas não encontradas

---

#### **PUT /users/me/addresses/:addressId**

Atualiza endereço

**Parameters:**
- `:addressId` - UUID do endereço

**Request:**

```json
{
  "street": "Rua B Alterada",
  "isPrimary": true
}
```

**Response (200):** Address atualizado

---

#### **DELETE /users/me/addresses/:addressId**

Deleta endereço

**Response (204):** No content

**Validação:** Usuário deve ter pelo menos 1 endereço

---

### 4. Pix

#### **POST /users/me/pix**

Adiciona chave Pix

**Request:**

```json
{
  "pixKey": "12345678901",
  "pixType": "cpf"  // cpf | email | phone | random
}
```

**Validação:**
- `cpf`: Formato válido (11 dígitos)
- `email`: Email válido
- `phone`: Telefone válido
- `random`: UUID gerado pelo sistema

**Response (201):**

```json
{
  "pixKey": "12345678901",
  "pixType": "cpf",
  "verified": false,
  "createdAt": "2025-01-10T10:00:00Z"
}
```

**Errors:**
- `400 Bad Request`: Formato inválido
- `409 Conflict`: Pix já cadastrado nesse usuário

---

#### **GET /users/me/pix**

Lista chaves Pix do usuário

**Response (200):**

```json
{
  "pixKeys": [
    {
      "id": "uuid",
      "pixKey": "12345678901",
      "pixType": "cpf",
      "verified": true,
      "createdAt": "2025-01-10T10:00:00Z"
    }
  ]
}
```

---

### 5. KYC

#### **GET /users/me/kyc**

Retorna status KYC do usuário

**Response (200):**

```json
{
  "status": "pending",  // pending | approved | rejected
  "submittedAt": "2025-01-10T10:00:00Z",
  "approvedAt": null,
  "rejectionReason": null,
  "currentStep": 1,  // 1 = Basic, 2 = Document, 3 = Liveness
  "completionPercentage": 33
}
```

---

#### **POST /users/me/kyc/submit**

Submete documentação KYC

**Request:** (multipart/form-data)

```
{
  "name": "Marina Silva Santos",
  "cpf": "12345678901",
  "documentType": "rg",  // rg | cnh | passport
  "documentNumber": "1234567890",
  "documentFrontUrl": "https://... (file upload)",
  "documentBackUrl": "https://... (file upload)",
  "selfieUrl": "https://... (file upload)"
}
```

**Response (202):** Accepted (processamento assíncrono)

```json
{
  "kycId": "uuid",
  "status": "pending",
  "message": "Documentos recebidos. Processamento em andamento."
}
```

---

### 6. Exclusão de Conta (LGPD)

#### **POST /users/me/delete**

Solicita exclusão de conta (soft delete)

**Request:**

```json
{
  "reason": "Não estou usando mais",
  "confirmation": true
}
```

**Response (202):** Accepted

```json
{
  "message": "Requisição de exclusão recebida",
  "deletionDate": "2025-01-31",  // 30 dias após
  "info": "Você pode cancelar até a data de exclusão"
}
```

**Validações:**
- Sem saldo em carteira
- Sem missões em progresso
- Sem disputas abertas

**Errors:**
- `400 Bad Request`: Pendências
- `429 Too Many Requests`: Já solicitou exclusão

---

#### **POST /users/me/cancel-deletion**

Cancela exclusão de conta

**Request:** (vazio)

**Response (200):**

```json
{
  "message": "Exclusão cancelada",
  "status": "active"
}
```

---

### 7. Dados de Usuário (Data Portability - LGPD)

#### **GET /users/me/export**

Exporta todos os dados do usuário (GDPR/LGPD right to portability)

**Query Parameters:**
- `format`: json | csv (default: json)

**Response (200):** Arquivo com dados

```json
{
  "user": { ... },
  "addresses": [ ... ],
  "missions": [ ... ],
  "transactions": [ ... ],
  "ratings": [ ... ],
  "exportedAt": "2025-01-10T10:00:00Z"
}
```

**Nota:** Leva ~1 min, enviado por email também

---

## 🔄 State Machines

### User Status Flow

```
pending (KYC em aberto)
  │
  ├─ [KYC Approved] → active
  │                    │
  │                    ├─ [Manual block] → blocked
  │                    │
  │                    └─ [User requests] → deleted (soft)
  │
  └─ [KYC Rejected] → rejected (não pode logar)
```

### KYC Status Flow

```
pending (Initial)
  │
  ├─ [Auto-approved score > 0.9] → approved
  │
  ├─ [Manual review] → reviewing (custom status)
  │   │
  │   ├─ [Admin approved] → approved
  │   │
  │   └─ [Admin rejected] → rejected
  │
  └─ [Auto-rejected score < 0.5] → rejected
```

---

## 📊 DTOs (Data Transfer Objects)

```typescript
// Request DTOs
export class SignupDto {
  @IsMobilePhone('pt-BR')
  phoneNumber: string
  
  @IsString()
  @Length(2, 100)
  name: string
  
  @IsCpf()
  cpf: string
  
  @IsString()
  pixKey: string
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(2, 100)
  name?: string
  
  @IsOptional()
  @IsEmail()
  email?: string
  
  @IsOptional()
  @IsString()
  @Length(0, 500)
  bio?: string
}

// Response DTOs
export class UserResponseDto {
  id: string
  phoneNumber: string
  name: string
  email?: string
  type: UserType
  status: UserStatus
  kycStatus: KycStatus
  avatarUrl?: string
  createdAt: Date
}
```

---

## 🔍 Validações

### Telefone

```
Formato: +55 + DDD (2 dígitos) + número (8-9 dígitos)
Válido: +5511999999999, +551132345678
Inválido: 11999999999 (sem +55), +55999999 (muito curto)
```

### CPF

```
Formato: 11 dígitos
Válido: 12345678901
Checksum: Validar com algorítmo oficial
Inválido: 00000000000, 11111111111
```

### Pix Key

```
Random: UUID gerado
CPF: 11 dígitos
Email: Válido RFC 5322
Phone: +55 + 11 dígitos
```

---

## 🚨 Errors Padrão

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validação falhou",
  "details": [
    {
      "field": "phoneNumber",
      "constraint": "IsMobilePhone",
      "message": "Telefone inválido"
    }
  ],
  "requestId": "req-123-456"
}
```

---

## 📋 Exemplo de Fluxo Completo

```
1. POST /auth/send-code
   ├─ Usuário recebe SMS com código

2. POST /auth/verify-code
   ├─ Usuário verifica código
   ├─ Sistema cria usuário (se não existe)
   └─ Retorna access + refresh tokens

3. POST /users/me/addresses
   ├─ Usuário adiciona endereço

4. POST /users/me/pix
   ├─ Usuário adiciona chave Pix

5. POST /users/me/kyc/submit
   ├─ Usuário submete documentação
   ├─ Sistema valida (pode ser manual)
   └─ kycStatus = approved

6. GET /users/me
   ├─ Usuário visualiza perfil completo
   └─ Pronto para criar/aceitar missões
```

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Backend Lead
