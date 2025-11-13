# Segurança & Compliance - CorrePix

## 🔐 Visão Geral de Segurança

### Princípios

1. **Defense in Depth:** Múltiplas camadas
2. **Least Privilege:** Acesso mínimo necessário
3. **Zero Trust:** Verificar sempre
4. **Shift Left:** Segurança desde o design
5. **Transparency:** Ser claro sobre dados e privacidade

---

## 🔑 Autenticação & Autorização

### Fluxo de Login (Mobile/Web)

```
┌──────────────┐
│ Usuário      │ 1. Insere telefone
└──────┬───────┘
       │
       ▼
┌──────────────────────────┐
│ API /auth/send-code      │  2. Gera código (6 dígitos)
│ ├─ Rate limit: 3/min     │     TTL: 10 min
│ └─ Log: user.id, IP      │     Enviado via SMS/WhatsApp
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Usuário insere código    │  3. No app
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ API /auth/verify-code    │  4. Valida código
│ ├─ Check: code + ttl     │     Bloqueia após 5 tentativas
│ └─ Log: success/fail     │
└──────┬───────────────────┘
       │ SUCCESS
       ▼
┌──────────────────────────┐
│ Gera JWT Tokens:         │  5. Retorna tokens
│ ├─ Access: 15 min        │     Access = chamadas API
│ ├─ Refresh: 7 dias       │     Refresh = renovar access
│ └─ Armazena refresh no   │     (opcional) na BD
│    Redis/Banco           │
└──────────────────────────┘
```

### JWT Payload (Access Token)

```json
{
  "sub": "uuid-do-usuario",
  "type": "USER|BUSINESS|GOV|ADMIN",
  "phone": "11999999999",
  "iat": 1699862400,
  "exp": 1699863300,
  "iss": "correPix",
  "aud": "correPix-api"
}
```

### RBAC (Role-Based Access Control)

```typescript
// Rotas protegidas por role
POST /missions                 // PUBLIC → todos logados
GET  /missions/:id             // PUBLIC → todos
POST /missions/:id/accept      // ROLE: USER | ADMIN
POST /admin/users/:id/block    // ROLE: ADMIN (ONLY)
GET  /admin/reports            // ROLE: ADMIN (ONLY)
```

### Renovação de Token (Refresh)

```
POST /auth/refresh
{
  "refreshToken": "long-lived-token"
}

Response:
{
  "accessToken": "novo-access-token-15min",
  "refreshToken": "novo-refresh-token-7dias"
}
```

---

## 🔍 KYC/KYB (Know Your Customer/Business)

### Nível 1 (MVP - Básico)

**Usuário Comum (USER)**

```
1. Telefone (confirmado via SMS)
2. CPF (self-declared, sem validação)
3. Nome completo
4. Chave Pix (auto-validada)
5. Selfie (opcional MVP)

Limite: R$ 5.000/mês (saque)
Risco: Médio (reduzido com validação de Pix)
```

**Empresa/Prefeitura (BUSINESS/GOV)**

```
1. CNPJ (validado contra Receita Federal)
2. Razão social
3. Telefone de contato
4. Email empresarial
5. Comprovante de endereço (nota fiscal)
6. Representante legal (nome + CPF)

Limite: R$ 50.000/mês (BUSINESS), sem limite (GOV)
Risco: Baixo (validação externa)
Aprovação: Manual (24-48h)
```

### Nível 2 (V2 - Verificação Completa)

**Provider KYC** (Smile, Socure, Onfido)

```
1. OCR do documento (RG/CNH)
2. Liveness check (vídeo selfie)
3. Validação com Receita Federal
4. Score de risco automático

Limite: R$ 50.000/mês (USER after Level 2)
Tempo: ~5 min
Custo: ~$2-5 por verificação
```

### Flow de Aprovação/Rejeição

```
┌──────────────────────┐
│ KYC enviado          │  Status: pending
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Sistema automático analisa           │  1. OCR validation
│ ├─ Doc validity                      │  2. Signature check
│ ├─ Face matching                     │  3. Liveness check
│ └─ Fraud database check              │
└──────┬───────────────────────────────┘
       │
       ├─ Score > 0.9 → AUTO APPROVED
       │                Status: approved
       │
       ├─ Score 0.5-0.9 → MANUAL REVIEW
       │   └─ Admin revisa, aprova/rejeita
       │
       └─ Score < 0.5 → AUTO REJECTED
                         Status: rejected
                         Motivo: "Falha na validação"
```

---

## 🛡️ Proteção de Dados & LGPD

### Princípios LGPD

```
Lei Geral de Proteção de Dados (Lei 13.709/2018)

1. TRANSPARÊNCIA
   └─ Política de privacidade clara

2. CONSENTIMENTO
   └─ Opt-in explícito (não pré-marcado)

3. FINALIDADE
   └─ Coletar só o necessário

4. NECESSIDADE
   └─ Não coletar "só por coletar"

5. DIREITO AO ESQUECIMENTO
   └─ Usuário pode solicitar exclusão

6. PORTABILIDADE
   └─ Download dos dados em formato aberto

7. SEGURANÇA
   └─ Criptografia, acesso limitado, backups
```

### Dados Coletados & Finalidades

| Dado | Finalidade | Retenção | Necessário |
|------|-----------|----------|-----------|
| Telefone | Autenticação, contato | Até exclusão | ✅ Sim |
| CPF | KYC, anti-fraude | Até exclusão | ✅ Sim |
| Email | Notificações (opt-in) | Até exclusão | ❌ Não |
| Localização | Buscar missões próximas | Enquanto ativo | ✅ Sim |
| Foto (KYC) | Verificação de identidade | 90 dias (após aprovação) | ✅ Sim |
| Selfie | Liveness check | 7 dias | ✅ Sim (V2) |
| Histórico de transações | Auditoria, anti-fraude | 5 anos (lei fiscal) | ✅ Sim |
| Behavioural data | Analytics de produto | 1 ano (anonimizado) | ❌ Não |

### Fluxo de Exclusão (Right to Erasure)

```
┌─────────────────────────────────────┐
│ Usuário solicita exclusão            │
└──────┬──────────────────────────────┘
       │ DELETE /users/me (autenticado)
       ▼
┌─────────────────────────────────────┐
│ Verificação de pendências            │  1. Saldo > 0?
│ ├─ Saldo em carteira?               │  2. Missão em progresso?
│ ├─ Missões em andamento?            │  3. Disputas abertas?
│ └─ Disputas abertas?                │
└──────┬──────────────────────────────┘
       │ SIM → Error: "Impossível deletar agora"
       │
       │ NÃO
       ▼
┌─────────────────────────────────────┐
│ Marca para deleção (soft delete)     │  deleted_at = NOW()
│ ├─ Mascara telefone: "+55 999*****" │
│ ├─ Mascara CPF: "***000***"         │
│ ├─ Exclui foto KYC                  │
│ ├─ Anonimiza transações             │
│ └─ Aguarda 30 dias (right to object)│
└──────┬──────────────────────────────┘
       │
       │ Após 30 dias (job noturno)
       ▼
┌─────────────────────────────────────┐
│ Hard delete (GDPR compliance)        │  Linha da BD excluída
│ ├─ Audit log: "User XXXXX deleted"  │  Backup final criado
│ └─ SGPD notificado                  │
└─────────────────────────────────────┘
```

### Criptografia de Dados Sensíveis

```typescript
// Campos criptografados na BD (AES-256)
class User {
  id: UUID              // Sem criptografia
  phoneNumber: string   // ✅ CRIPTOGRAFADO
  cpf: string          // ✅ CRIPTOGRAFADO
  pixKey: string       // ✅ CRIPTOGRAFADO
  email: string        // ✅ CRIPTOGRAFADO (se coletado)
  name: string         // Sem criptografia (necessário para display)
}

// Implementação (Prisma + node:crypto)
import crypto from 'node:crypto'

const encryptField = (value: string, key: string) => {
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(key), ...)
  return cipher.update(value, 'utf8', 'hex')
}

const decryptField = (encrypted: string, key: string) => {
  const decipher = crypto.createDecipheriv('aes-256-gcm', ...)
  return decipher.update(encrypted, 'hex', 'utf8')
}
```

---

## 🚨 Anti-Fraude & Trust & Safety

### Sinais de Alerta (Red Flags)

#### Nível 1 (Automático - Aviso)

```
├─ Muitos cancelamentos (>30% em 7 dias)
├─ Múltiplas tentativas de login falhadas (>5)
├─ Tentativa de CPF inválido (format)
├─ Velocidade anormal (ex: 10 missões em 1 hora)
└─ Geolocalização impossível (São Paulo → Rio, 3 horas)
```

#### Nível 2 (Manual - Bloqueio Automático)

```
├─ Múltiplas reclamações (>3 em 7 dias)
├─ Disputa ganha contra (>2 em 30 dias)
├─ Saldo suspeito (grande quantia overnight)
├─ Fake review indicators (rating 1→5 oscillating)
└─ Fake account patterns (auto-referral)
```

#### Nível 3 (Critical - Bloqueio + Investigação)

```
├─ Tentativa de wash trading (auto-transações)
├─ Dados de documento falsificados
├─ Fraude comprovada em payment
├─ Abuso sexual/ameaças nos chats
└─ Atividade ilegal (tráfico, etc)
```

### Ações Automáticas

```typescript
// Rule engine (simples MVP)
if (user.cancelledMissionsLastWeek > user.completedMissionsLastWeek * 0.3) {
  // Flag: Muitos cancelamentos
  await flagUser(user.id, 'HIGH_CANCEL_RATE', {
    cancelled: user.cancelledMissionsLastWeek,
    completed: user.completedMissionsLastWeek,
  })
}

if (user.reputationScore < 20) {
  // Auto-block: Reputação péssima
  await blockUser(user.id, 'LOW_REPUTATION_SCORE')
  await notifySupport(user.id, 'CRITICAL: User blocked')
}

if (transaction.flagged && transaction.amount > 10000) {
  // Escrow: Grande transação suspeita
  await escrowTransaction(transaction.id, 'MANUAL_REVIEW_REQUIRED')
}
```

---

## 🔐 Segurança na Transmissão

### HTTPS/TLS

```
Todos os endpoints HTTPS obrigatórios

Certificado:
  ├─ Let's Encrypt (auto-renovação)
  └─ Railway/Render gerencia

TLS Version: >= 1.3

Cipher Suites: TLS_AES_256_GCM_SHA384, ...

Certificate Pinning (Mobile):
  ├─ Armazenar hash do certificado no app
  └─ Validar toda request
```

### Headers de Segurança

```
HTTP Response Headers:

Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: default-src 'self'
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=()
```

---

## 🛡️ Proteção da Aplicação

### Rate Limiting

```
Endpoints críticos:

POST /auth/send-code: 3 requests/min por IP
POST /auth/verify-code: 5 tentativas + 30 min lockout
POST /missions: 50 requests/min por user
POST /missions/:id/accept: 100 requests/min por user (liberal)
POST /admin/*: 20 requests/min por admin
```

### Input Validation & Sanitization

```typescript
// Exemplo: Criar missão
export class CreateMissionDto {
  @IsString()
  @Length(5, 255)
  @Matches(/^[a-zA-Z0-9\s\-.,]/i)  // Sem caracteres especiais perigosos
  title: string

  @IsString()
  @Length(10, 5000)
  description: string

  @IsInt()
  @Min(500)      // R$ 5 mínimo
  @Max(500000)   // R$ 5.000 máximo MVP
  priceCents: number

  @IsEnum(['PRESENCIAL', 'DIGITAL', 'CÍVICA'])
  type: string

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number
}

// Pipe de validação
@Controller('missions')
@UseGuards(JwtAuthGuard)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
export class MissionsController {
  @Post()
  async create(@Body() dto: CreateMissionDto) {
    // dto já validado
  }
}
```

### Proteção contra SQL Injection

```typescript
// ✅ BOM (ORM + parametrização)
const users = await prisma.user.findMany({
  where: { phoneNumber: input.phone }
})

// ❌ RUIM (raw SQL - NUNCA)
const users = await db.query(`
  SELECT * FROM users WHERE phone = '${input.phone}'
`)

// Se precisa raw SQL, usar prepared statements
const users = await db.query(
  'SELECT * FROM users WHERE phone = $1',
  [input.phone]
)
```

### Proteção contra XSS

```typescript
// ✅ React / Next.js sanitizam por padrão
<div>{userInput}</div>  // Safe (escaped)

// ❌ NUNCA usar dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// Se precisa HTML seguro
import DOMPurify from 'dompurify'
const safeHTML = DOMPurify.sanitize(userInput)
```

---

## 🔍 Auditoria & Logging

### O que Logar

```
SECURITY EVENTS:
├─ Login attempt (success/fail)
├─ Password/token change
├─ Permission change
├─ Admin action (block, delete, approve KYC)
├─ Payment received/failed
├─ Fraud flag triggered
└─ User deletion request

FORMAT: JSON estruturado
{
  "timestamp": "2025-11-13T10:30:00Z",
  "eventType": "login_attempt",
  "userId": "uuid",
  "requestId": "req-123",
  "ipAddress": "192.168.1.1",
  "userAgent": "Mozilla/...",
  "status": "success|failure",
  "details": {},
  "severity": "INFO|WARN|ERROR|CRITICAL"
}

RETENÇÃO: 2 anos (compliance)
```

---

## 📋 Checklist de Implementação

- [ ] JWT authentication setup
- [ ] Rate limiting com Redis
- [ ] HTTPS/TLS ativo em producção
- [ ] Headers de segurança (Helmet.js)
- [ ] Validação de input (class-validator)
- [ ] Criptografia de dados sensíveis
- [ ] Logging estruturado
- [ ] LGPD policy escrita + aceitar no signup
- [ ] Right to erasure implementado
- [ ] KYC básico no signup
- [ ] Anti-fraude rules ativas
- [ ] Audit log para ações críticas

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Security Officer + Tech Lead
