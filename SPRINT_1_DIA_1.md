# 🎯 Ciclo de Desenvolvimento Sprint 1 - Autenticação SMS

**Sprint:** 1 (Semana 1-2)  
**Objetivo:** Ter sistema de autenticação funcional (SMS + KYC básico)  
**Data Início:** Novembro 14, 2025  
**Status:** Iniciando  

---

## 📖 Fase 1: Leitura & Compreensão (2 horas)

### Dia 1 - Manhã (1h30)

Leia em ordem **para entender o contexto completo:**

#### 1. Visão do Produto (10 min)
📄 **Arquivo:** `docs/01-estrategia-produto/00-visao-geral.md`

**O que procurar:**
- Qual é o problema que CorrePix resolve?
- Quem são os 3 tipos de usuários?
- Qual é a proposta de valor?

**Saída esperada:** Contexto do negócio

---

#### 2. Personas (15 min)
📄 **Arquivo:** `docs/01-estrategia-produto/02-personas-usuarios.md`

**Foco:** Marina (Executor)
- Como ela descobrirá o app?
- Qual será sua jornada inicial?
- Qual é o principal pain point dela?

**Saída esperada:** User journey da persona principal

---

#### 3. Domínios do Sistema (15 min)
📄 **Arquivo:** `docs/01-estrategia-produto/01-dominios-do-sistema.md`

**Foco:** Domínio de Usuários
- Qual é a responsabilidade deste domínio?
- O que entra/sai dele?
- Como se conecta com outros?

**Saída esperada:** Entender scope do User Domain

---

#### 4. Tech Stack - Backend Section (20 min)
📄 **Arquivo:** `docs/02-arquitetura-tecnica/02-stack-tecnologica.md`

**Procure por:** "Backend API - NestJS"
- Por que NestJS?
- Qual versão?
- Quais são as dependências principais?
- Como se conecta com PostgreSQL, Redis, Twilio?

**Saída esperada:** Entender stack backend

---

#### 5. Data Model (15 min)
📄 **Arquivo:** `docs/07-data-model/00-er-diagram.md`

**Procure por:** User Entity
- Quais campos tem User?
- Como se relaciona com outras tabelas?
- Quais são os índices importantes?

**Saída esperada:** Schema do User

---

#### 6. User Domain API (20 min)
📄 **Arquivo:** `docs/03-especificacoes-api/00-user-domain.md`

**Procure por:**
- Endpoints de autenticação
- Request/response schemas
- Status codes esperados
- Rate limiting

**Saída esperada:** Contrato de API

---

#### 7. Security Overview (15 min)
📄 **Arquivo:** `docs/04-seguranca-compliance/00-security-overview.md`

**Procure por:**
- Autenticação (JWT, SMS)
- Validação de entrada
- Rate limiting
- KYC basics

**Saída esperada:** Requirements de segurança

---

### Dia 1 - Tarde (30 min)

#### 8. Quick Start (30 min)
📄 **Arquivo:** `docs/QUICK_START.md`

**Execute:**
```bash
# Setup local
docker-compose up -d
sleep 30
docker-compose ps

# Verificar que está tudo rodando
curl http://localhost:5432  # DB
curl http://localhost:6379  # Redis
```

**Saída esperada:** Ambiente rodando localmente

---

## 💻 Fase 2: Desenvolvimento (2 horas)

### Estrutura do Projeto

```bash
# Crie a estrutura do backend
cd projeto-root/apps/backend

# Crie os arquivos base
mkdir -p src/{common,config,database,modules/{users,auth},shared}
```

---

### Step 1: Configuração Base NestJS (30 min)

**Crie:** `apps/backend/package.json`

```json
{
  "name": "@correpix/backend",
  "version": "0.1.0",
  "description": "CorrePix Backend API",
  "main": "dist/main.js",
  "scripts": {
    "build": "nest build",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"src/**/*.ts\"",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate deploy",
    "db:seed": "ts-node prisma/seed.ts"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@prisma/client": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "dayjs": "^1.11.9",
    "passport": "^0.6.0",
    "passport-jwt": "^4.0.1",
    "redis": "^4.6.0",
    "twilio": "^3.85.0",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/schematics": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/express": "^4.17.17",
    "@types/jest": "^29.5.0",
    "@types/node": "^18.16.9",
    "@typescript-eslint/eslint-plugin": "^5.59.8",
    "@typescript-eslint/parser": "^5.59.8",
    "eslint": "^8.41.0",
    "jest": "^29.5.0",
    "prettier": "^2.8.8",
    "prisma": "^5.0.0",
    "ts-jest": "^29.1.0",
    "ts-loader": "^9.4.2",
    "ts-node": "^10.9.1",
    "typescript": "^5.0.0"
  }
}
```

---

### Step 2: Prisma Schema (30 min)

**Crie:** `apps/backend/prisma/schema.prisma`

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// Users
// ============================================
model User {
  id            String   @id @default(uuid())
  phone         String   @unique
  email         String   @unique
  cpf           String   @unique
  name          String
  
  role          String   @default("EXECUTOR")  // EXECUTOR, REQUESTER, ADMIN
  status        String   @default("ACTIVE")     // ACTIVE, SUSPENDED, BANNED
  
  // KYC
  kycStatus     String   @default("PENDING")    // PENDING, VERIFIED, REJECTED
  kycVerifiedAt DateTime?
  
  // SMS Verification
  phoneVerified Boolean  @default(false)
  
  // Timestamps
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  // Relations
  missions      Mission[]         @relation("creator")
  assignments   MissionAssignment[] @relation("executor")
  reputation    UserReputation?
  wallet        Wallet?
  
  @@index([phone])
  @@index([email])
  @@index([cpf])
  @@map("users")
}

model UserReputation {
  id                      String   @id @default(uuid())
  userId                  String   @unique
  user                    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  level                   Int      @default(1)
  xp                      Int      @default(0)
  reputationScore         Int      @default(50)
  totalMissionsCompleted  Int      @default(0)
  totalMissionsRejected   Int      @default(0)
  averageRating           Float    @default(0)
  
  createdAt               DateTime @default(now())
  updatedAt               DateTime @updatedAt
  
  @@map("user_reputations")
}

model Wallet {
  id                String   @id @default(uuid())
  userId            String   @unique
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  availableBalance  Int      @default(0)     // centavos
  pendingBalance    Int      @default(0)
  totalEarned       Int      @default(0)
  totalWithdrawn    Int      @default(0)
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@map("wallets")
}

// ============================================
// Missions
// ============================================
model Mission {
  id            String   @id @default(uuid())
  createdById   String
  createdBy     User     @relation("creator", fields: [createdById], references: [id])
  
  title         String
  description   String
  category      String   // TASK, DELIVERY, SURVEY, MAPPING, EVENT
  status        String   @default("DRAFT")  // DRAFT, ACTIVE, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED, DISPUTED
  
  location      Json     // {latitude, longitude, address, city, radius}
  reward        Int      // centavos
  deadline      DateTime
  
  maxExecutors  Int      @default(1)
  currentExecutors Int   @default(0)
  
  assignments   MissionAssignment[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([status])
  @@index([createdAt])
  @@index([createdById])
  @@map("missions")
}

model MissionAssignment {
  id            String   @id @default(uuid())
  missionId     String
  mission       Mission  @relation(fields: [missionId], references: [id], onDelete: Cascade)
  
  executorId    String
  executor      User     @relation("executor", fields: [executorId], references: [id])
  
  status        String   @default("PENDING_APPROVAL")  // PENDING_APPROVAL, APPROVED, IN_PROGRESS, SUBMITTED, COMPLETED, REJECTED
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([missionId])
  @@index([executorId])
  @@map("mission_assignments")
}

// ============================================
// Payments
// ============================================
model Payment {
  id            String   @id @default(uuid())
  externalId    String   @unique
  
  missionId     String
  payeeId       String
  
  amount        Int      // centavos
  platformFee   Int
  netAmount     Int
  
  status        String   @default("PENDING")  // PENDING, PIX_GENERATED, PAID, COMPLETED, FAILED, EXPIRED, REFUNDED
  pixQrCode     String?
  pixKeyUsed    String?
  
  createdAt     DateTime @default(now())
  expiresAt     DateTime
  confirmedAt   DateTime?
  
  @@index([status])
  @@index([externalId])
  @@map("payments")
}
```

---

### Step 3: Variáveis de Ambiente (15 min)

**Crie:** `apps/backend/.env.example`

```env
# ============================================
# Database
# ============================================
DATABASE_URL="postgresql://correpix:dev_password_123@postgres:5432/correpix_dev"

# ============================================
# Redis
# ============================================
REDIS_URL="redis://redis:6379"

# ============================================
# JWT
# ============================================
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRATION="24h"

# ============================================
# Twilio (SMS)
# ============================================
TWILIO_ACCOUNT_SID="your-account-sid"
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_PHONE_NUMBER="+5511987654321"

# ============================================
# Application
# ============================================
NODE_ENV="development"
APP_PORT=3000
APP_URL="http://localhost:3000"
LOG_LEVEL="debug"
```

---

### Step 4: Main Application File (15 min)

**Crie:** `apps/backend/src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS
  app.enableCors({
    origin: '*',
    credentials: true,
  });

  const port = process.env.APP_PORT || 3000;
  await app.listen(port);
  console.log(`✅ Application listening on port ${port}`);
}

bootstrap().catch(console.error);
```

---

### Step 5: App Module (30 min)

**Crie:** `apps/backend/src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './database/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
```

---

### Step 6: Prisma Service (15 min)

**Crie:** `apps/backend/src/database/prisma.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

**Crie:** `apps/backend/src/database/prisma.service.ts`

```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    console.log('✅ Database connected');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

---

## 🎯 Checkpoint: Dia 1 Pronto?

- [x] Leu documentação de contexto
- [x] Entendeu os domínios
- [x] Setup base NestJS criado
- [x] Prisma schema pronto
- [ ] **Próximo:** DTOs + Auth Service

---

## 📋 Próximos Steps (Dia 2)

1. Criar DTOs (Send Code, Verify Code)
2. Implementar Auth Service
3. Implementar Auth Controller
4. Testar endpoints
5. Commit ao Git

---

## 🧪 Teste Local

```bash
cd apps/backend

# Instale dependências
npm install

# Setup env
cp .env.example .env

# Gere Prisma client
npm run db:generate

# Rode migrations (criará tabelas)
npm run db:migrate

# Inicie dev server
npm run start:dev
```

**Esperado:** Servidor rodando na porta 3000

---

**Você está agora no caminho certo! Próximo: Auth Service 🚀**
