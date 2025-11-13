# 🚀 Backend Scaffolding - NestJS

**Versão:** 1.0.0  
**Status:** MVP Ready  
**Stack:** NestJS + TypeScript + PostgreSQL + PostGIS

---

## 📦 Estrutura de Pastas

```
apps/backend/
├── src/
│   ├── main.ts                          # Entry point
│   ├── app.module.ts                    # Root module
│   ├── common/                          # Compartilhado
│   │   ├── decorators/
│   │   │   ├── auth.decorator.ts
│   │   │   ├── roles.decorator.ts
│   │   │   └── public.decorator.ts
│   │   ├── filters/
│   │   │   ├── http-exception.filter.ts
│   │   │   └── prisma-exception.filter.ts
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   ├── jwt.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── middleware/
│   │   │   ├── logging.middleware.ts
│   │   │   ├── request-id.middleware.ts
│   │   │   └── rate-limit.middleware.ts
│   │   └── pipes/
│   │       ├── validation.pipe.ts
│   │       └── parse-uuid.pipe.ts
│   │
│   ├── config/                          # Configuração
│   │   ├── configuration.ts
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── payment.config.ts
│   │
│   ├── database/                        # Prisma/ORM
│   │   ├── prisma.module.ts
│   │   ├── prisma.service.ts
│   │   └── migrations/
│   │
│   ├── modules/
│   │   ├── users/                      # User Domain
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   ├── update-user.dto.ts
│   │   │   │   └── login-user.dto.ts
│   │   │   └── entities/
│   │   │       └── user.entity.ts
│   │   │
│   │   ├── auth/                       # Authentication
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── local.strategy.ts
│   │   │   └── dto/
│   │   │       ├── send-code.dto.ts
│   │   │       └── verify-code.dto.ts
│   │   │
│   │   ├── missions/                   # Mission Domain
│   │   │   ├── missions.module.ts
│   │   │   ├── missions.controller.ts
│   │   │   ├── missions.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-mission.dto.ts
│   │   │   │   ├── search-missions.dto.ts
│   │   │   │   └── submit-evidence.dto.ts
│   │   │   ├── services/
│   │   │   │   ├── mission-search.service.ts
│   │   │   │   └── geolocation.service.ts
│   │   │   └── entities/
│   │   │       ├── mission.entity.ts
│   │   │       └── mission-assignment.entity.ts
│   │   │
│   │   ├── payments/                   # Payment Domain
│   │   │   ├── payments.module.ts
│   │   │   ├── payments.controller.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── services/
│   │   │   │   ├── pagar-me.service.ts
│   │   │   │   └── wallet.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-payment.dto.ts
│   │   │   │   └── withdraw.dto.ts
│   │   │   └── entities/
│   │   │       ├── payment.entity.ts
│   │   │       └── wallet.entity.ts
│   │   │
│   │   ├── gamification/               # Gamification Domain
│   │   │   ├── gamification.module.ts
│   │   │   ├── gamification.controller.ts
│   │   │   ├── gamification.service.ts
│   │   │   ├── services/
│   │   │   │   ├── reputation.service.ts
│   │   │   │   ├── badges.service.ts
│   │   │   │   └── leaderboard.service.ts
│   │   │   └── entities/
│   │   │       ├── reputation.entity.ts
│   │   │       └── badge.entity.ts
│   │   │
│   │   ├── geo/                        # Geo Domain
│   │   │   ├── geo.module.ts
│   │   │   ├── geo.controller.ts
│   │   │   ├── geo.service.ts
│   │   │   ├── services/
│   │   │   │   ├── heatmap.service.ts
│   │   │   │   └── h3.service.ts
│   │   │   └── entities/
│   │   │       └── heatmap-cell.entity.ts
│   │   │
│   │   └── admin/                      # Admin Domain
│   │       ├── admin.module.ts
│   │       ├── admin.controller.ts
│   │       ├── admin.service.ts
│   │       ├── services/
│   │       │   ├── dispute.service.ts
│   │       │   ├── fraud-detection.service.ts
│   │       │   └── audit-log.service.ts
│   │       └── entities/
│   │           ├── dispute.entity.ts
│   │           └── report.entity.ts
│   │
│   └── shared/                          # Shared
│       ├── services/
│       │   ├── notification.service.ts
│       │   ├── email.service.ts
│       │   └── sms.service.ts
│       ├── utils/
│       │   ├── validators.ts
│       │   ├── formatters.ts
│       │   └── logger.ts
│       └── types/
│           └── index.ts
│
├── test/                                # Testes
│   ├── app.e2e-spec.ts
│   └── auth.e2e-spec.ts
│
├── prisma/
│   └── schema.prisma                    # Data model
│
├── .env.example
├── package.json
├── tsconfig.json
├── nest-cli.json
├── Dockerfile
├── Dockerfile.dev
└── README.md
```

---

## 📝 package.json

```json
{
  "name": "@correpix/backend",
  "version": "0.1.0",
  "description": "CorrePix Backend API",
  "author": "CorrePix Team",
  "private": true,
  "license": "MIT",
  "scripts": {
    "prebuild": "rimraf dist",
    "build": "nest build",
    "format": "prettier --write \\\"src/**/*.ts\\\" \\\"test/**/*.ts\\\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \\\"src/**/*.{js,ts}\\\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "db:migrate": "prisma migrate deploy",
    "db:generate": "prisma generate",
    "db:seed": "ts-node prisma/seed.ts",
    "jobs:retry-failed-payments": "ts-node src/jobs/retry-failed-payments.job.ts"
  },
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/typeorm": "^9.0.0",
    "@prisma/client": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "dayjs": "^1.11.9",
    "h3-js": "^4.0.0",
    "passport": "^0.6.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "pino": "^8.14.0",
    "pino-http": "^8.3.3",
    "pino-pretty": "^10.2.0",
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
    "@types/passport-jwt": "^3.0.8",
    "@types/uuid": "^9.0.2",
    "@typescript-eslint/eslint-plugin": "^5.59.8",
    "@typescript-eslint/parser": "^5.59.8",
    "eslint": "^8.41.0",
    "jest": "^29.5.0",
    "prettier": "^2.8.8",
    "prisma": "^5.0.0",
    "rimraf": "^5.0.1",
    "ts-jest": "^29.1.0",
    "ts-loader": "^9.4.2",
    "ts-node": "^10.9.1",
    "typescript": "^5.0.0"
  }
}
```

---

## 🗄️ Prisma Schema (Resumido)

**Arquivo:** `prisma/schema.prisma`

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ============================================
// Users
// ============================================
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  cpf           String   @unique
  phone         String
  name          String
  
  role          UserRole @default(EXECUTOR)
  status        UserStatus @default(ACTIVE)
  
  kyc           KYC?
  wallet        Wallet?
  reputation    UserReputation?
  
  missionsCreated    Mission[]      @relation("creator")
  missionsExecuting  MissionAssignment[] @relation("executor")
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([email])
  @@index([cpf])
}

enum UserRole {
  EXECUTOR
  REQUESTER
  ADMIN
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  BANNED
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
  category      MissionCategory
  status        MissionStatus @default(DRAFT)
  
  location      Json     // {latitude, longitude, address, city, radius}
  reward        Int      // centavos
  deadline      DateTime
  
  maxExecutors  Int      @default(1)
  assignments   MissionAssignment[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([status])
  @@index([createdAt])
  @@index([createdById])
  @@map("missions")
}

enum MissionCategory {
  TASK
  DELIVERY
  SURVEY
  MAPPING
  EVENT
}

enum MissionStatus {
  DRAFT
  ACTIVE
  ASSIGNED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  DISPUTED
}

// ============================================
// Payments
// ============================================
model Payment {
  id            String   @id @default(uuid())
  externalId    String   @unique
  
  missionId     String
  mission       Mission  @relation(fields: [missionId], references: [id])
  
  payeeId       String
  payee         User     @relation(fields: [payeeId], references: [id])
  
  amount        Int      // centavos
  platformFee   Int
  netAmount     Int
  
  status        PaymentStatus @default(PENDING)
  pixQrCode     String?
  pixKeyUsed    String?
  
  createdAt     DateTime @default(now())
  expiresAt     DateTime
  confirmedAt   DateTime?
  
  @@index([status])
  @@index([externalId])
  @@map("payments")
}

enum PaymentStatus {
  PENDING
  PIX_GENERATED
  PAID
  COMPLETED
  FAILED
  EXPIRED
  REFUNDED
}

// ============================================
// Gamification
// ============================================
model UserReputation {
  id            String   @id @default(uuid())
  userId        String   @unique
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  level         Int      @default(1)
  xp            Int      @default(0)
  reputationScore Int    @default(50)
  
  totalMissionsCompleted Int @default(0)
  averageRating Float    @default(0)
  
  badges        Badge[]
  
  updatedAt     DateTime @updatedAt
  
  @@index([userId])
  @@map("user_reputations")
}

// ============================================
// Geo
// ============================================
model HeatmapCell {
  id            String   @id @default(uuid())
  h3Index       String   @unique
  
  totalMissions Int      @default(0)
  completedMissions Int @default(0)
  
  updatedAt     DateTime @updatedAt
  
  @@index([h3Index])
  @@map("heatmap_cells")
}
```

---

## 🏃 main.ts

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingMiddleware } from './common/middleware/logging.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Middlewares
  app.use(new LoggingMiddleware());

  // Pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // CORS
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    credentials: true,
  });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('CorrePix API')
    .setDescription('The CorrePix API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.APP_PORT || 3000;
  await app.listen(port);
  console.log(`✅ Application running on port ${port}`);
}

bootstrap().catch(console.error);
```

---

## 📝 app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

import configuration from './config/configuration';

import { PrismaModule } from './database/prisma.module';

import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { MissionsModule } from './modules/missions/missions.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { GeoModule } from './modules/geo/geo.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    UsersModule,
    AuthModule,
    MissionsModule,
    PaymentsModule,
    GamificationModule,
    GeoModule,
    AdminModule,
  ],
})
export class AppModule {}
```

---

## ✅ Próximos Passos

1. Criar controllers para cada módulo
2. Implementar services
3. Adicionar testes unitários
4. Setup database migrations
5. Implementar autenticação JWT
6. Adicionar validação de DTOs
7. Setup logging estruturado
8. Implementar rate limiting

---

**Referência:** [Backend Setup Guide](../../infra-docker.md)
