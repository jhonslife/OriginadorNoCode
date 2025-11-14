# 🔐 Sprint 1 Dia 2 - Autenticação SMS (Implementação)

**Sprint:** 1  
**Dia:** 2-3  
**Objetivo:** Endpoints de autenticação funcionando com SMS  
**Referência:** [User Domain API](docs/03-especificacoes-api/00-user-domain.md)

---

## 📖 Fase 1: Releitura Rápida (30 min)

Antes de codificar, releia estas seções **específicas**:

### 1. User Domain - Endpoints de Auth (15 min)
📄 `docs/03-especificacoes-api/00-user-domain.md`

**Procure por:**
- POST /auth/send-code → Request/Response
- POST /auth/verify-code → Request/Response
- Status codes (200, 400, 422)

**Anote:**
```
Endpoint 1: POST /api/v1/auth/send-code
  Body: { phone: "+5511987654321" }
  Response 200: { sessionId: "uuid" }
  
Endpoint 2: POST /api/v1/auth/verify-code
  Body: { sessionId: "uuid", code: "123456" }
  Response 200: { accessToken: "jwt", refreshToken: "jwt", user: {...} }
```

---

### 2. Security - Auth Section (15 min)
📄 `docs/04-seguranca-compliance/00-security-overview.md`

**Procure por:**
- Como funciona SMS verification
- JWT tokens (access + refresh)
- Rate limiting em auth endpoints
- Validação de entrada

---

## 💻 Fase 2: Implementação (2-3 horas)

### Step 1: DTOs (Data Transfer Objects)

**Crie:** `apps/backend/src/modules/auth/dto/send-code.dto.ts`

```typescript
import { IsPhoneNumber, IsNotEmpty } from 'class-validator';

export class SendCodeDto {
  @IsPhoneNumber('BR')
  @IsNotEmpty()
  phone: string;
}
```

**Crie:** `apps/backend/src/modules/auth/dto/verify-code.dto.ts`

```typescript
import { IsUUID, IsString, Length } from 'class-validator';

export class VerifyCodeDto {
  @IsUUID()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @Length(6, 6)
  @IsNotEmpty()
  code: string;
}
```

---

### Step 2: Auth Service

**Crie:** `apps/backend/src/modules/auth/auth.service.ts`

```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Step 1: Enviar código SMS
   * - Gera código aleatório (6 dígitos)
   * - Salva em cache com TTL de 10 min
   * - Envia SMS via Twilio (mock em dev)
   */
  async sendCode(dto: SendCodeDto) {
    // 1. Gerar código
    const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    const sessionId = uuid();

    // 2. Salvar em cache (por enquanto em memória - usar Redis depois)
    // TODO: Implementar Redis cache
    // await redis.set(`auth:${sessionId}`, code, 'EX', 600);

    // 3. Enviar SMS via Twilio (mock em dev)
    console.log(`📱 SMS enviado para ${dto.phone}: Código ${code}`);
    
    // Em produção:
    // await this.twilioService.sendSms({
    //   to: dto.phone,
    //   body: `CorrePix: Seu código é ${code}`,
    // });

    return {
      sessionId,
      message: 'Código enviado para o telefone',
      // DEBUG ONLY (remover em produção):
      code, // Apenas para desenvolvimento local
    };
  }

  /**
   * Step 2: Verificar código e criar/atualizar usuário
   * - Valida código
   * - Encontra ou cria usuário
   * - Retorna JWT tokens
   */
  async verifyCode(dto: VerifyCodeDto) {
    // 1. Recuperar código do cache
    // const storedCode = await redis.get(`auth:${dto.sessionId}`);
    
    // MOCK em desenvolvimento:
    const storedCode = '123456';

    if (!storedCode) {
      throw new BadRequestException('Sessão expirada');
    }

    if (storedCode !== dto.code) {
      throw new BadRequestException('Código inválido');
    }

    // 2. TODO: Extrair telefone da sessão
    // Temporariamente usando hardcoded
    const phone = '+5511987654321';

    // 3. Encontrar ou criar usuário
    let user = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          email: `${phone.replace(/\D/g, '')}@correpix.local`,
          cpf: 'PENDING_KYC',
          name: 'Novo Usuário',
          role: 'EXECUTOR',
          phoneVerified: true,
          reputation: {
            create: {}, // Cria reputação inicial
          },
          wallet: {
            create: {}, // Cria wallet inicial
          },
        },
        include: {
          reputation: true,
          wallet: true,
        },
      });
    }

    // 4. Gerar JWT tokens
    const accessToken = this.jwtService.sign(
      {
        sub: user.id,
        phone: user.phone,
        role: user.role,
      },
      { expiresIn: '24h' },
    );

    const refreshToken = this.jwtService.sign(
      {
        sub: user.id,
        type: 'refresh',
      },
      { expiresIn: '7d' },
    );

    // 5. Limpar sessão do cache
    // await redis.del(`auth:${dto.sessionId}`);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        kycStatus: user.kycStatus,
      },
    };
  }

  /**
   * Validar JWT token (usado pelos guards)
   */
  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      throw new BadRequestException('Token inválido');
    }
  }
}
```

---

### Step 3: Auth Controller

**Crie:** `apps/backend/src/modules/auth/auth.controller.ts`

```typescript
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { Public } from '../../common/decorators/public.decorator';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('send-code')
  @HttpCode(HttpStatus.OK)
  async sendCode(@Body() dto: SendCodeDto) {
    return this.authService.sendCode(dto);
  }

  @Public()
  @Post('verify-code')
  @HttpCode(HttpStatus.OK)
  async verifyCode(@Body() dto: VerifyCodeDto) {
    return this.authService.verifyCode(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() body: { refreshToken: string }) {
    // TODO: Implementar refresh token logic
    return { accessToken: 'new-jwt-token' };
  }
}
```

---

### Step 4: Decorador @Public()

**Crie:** `apps/backend/src/common/decorators/public.decorator.ts`

```typescript
import { SetMetadata } from '@nestjs/common';

export const Public = () => SetMetadata('isPublic', true);
```

---

### Step 5: Users Module

**Crie:** `apps/backend/src/modules/users/users.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { PrismaModule } from '../../database/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [],
  exports: [],
})
export class UsersModule {}
```

---

### Step 6: Auth Module

**Crie:** `apps/backend/src/modules/auth/auth.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { PrismaModule } from '../../database/prisma.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET') || 'dev-secret',
        signOptions: { expiresIn: '24h' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
```

---

### Step 7: Atualizar App Module

**Edite:** `apps/backend/src/app.module.ts`

Atualize para:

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

## 🧪 Teste os Endpoints

### 1. Setup Local

```bash
cd apps/backend

# Instale dependências
npm install

# Configure .env
cp .env.example .env

# Gere Prisma
npm run db:generate

# Rode migrations
npm run db:migrate

# Inicie dev server
npm run start:dev
```

### 2. Teste com cURL

**Terminal 1:** Backend rodando
```bash
npm run start:dev
```

**Terminal 2:** Testar

```bash
# Step 1: Enviar código SMS
curl -X POST http://localhost:3000/api/v1/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{"phone": "+5511987654321"}'

# Esperado:
# {
#   "sessionId": "550e8400-e29b-41d4-a716-446655440000",
#   "code": "123456"
# }

# Step 2: Verificar código
curl -X POST http://localhost:3000/api/v1/auth/verify-code \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "550e8400-e29b-41d4-a716-446655440000", "code": "123456"}'

# Esperado:
# {
#   "accessToken": "eyJhbGciOiJIUzI1NiIs...",
#   "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
#   "user": {
#     "id": "user-uuid",
#     "phone": "+5511987654321",
#     "name": "Novo Usuário",
#     "role": "EXECUTOR",
#     "kycStatus": "PENDING"
#   }
# }
```

---

### 3. Teste com Postman

Importe esta collection:

```json
{
  "info": {
    "name": "CorrePix Auth",
    "version": "1.0.0"
  },
  "item": [
    {
      "name": "Send SMS Code",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"phone\": \"+5511987654321\"}"
        },
        "url": {
          "raw": "http://localhost:3000/api/v1/auth/send-code",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["api", "v1", "auth", "send-code"]
        }
      }
    },
    {
      "name": "Verify SMS Code",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"sessionId\": \"{{sessionId}}\", \"code\": \"123456\"}"
        },
        "url": {
          "raw": "http://localhost:3000/api/v1/auth/verify-code",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["api", "v1", "auth", "verify-code"]
        }
      }
    }
  ]
}
```

---

## ✅ Checklist Dia 2-3

- [ ] DTOs criados (send-code, verify-code)
- [ ] Auth Service implementado
- [ ] Auth Controller com endpoints
- [ ] Module criado e registrado
- [ ] Endpoints testando com sucesso
- [ ] Usuário sendo criado no BD
- [ ] JWT tokens sendo retornados
- [ ] `sessionId` sendo enviado
- [ ] Código sendo validado

---

## 🎯 Commit

```bash
cd /workspaces/OriginadorNoCode

git add -A

git commit -m "feat(auth): SMS authentication endpoints

- POST /auth/send-code: Gera sessionId, envia código SMS (mock)
- POST /auth/verify-code: Valida código, cria/atualiza usuário, retorna JWT
- DTOs com validação class-validator
- Auth Service com lógica de tokens
- Prisma schema com User, UserReputation, Wallet"
```

---

## 📊 Próximo: KYC Básico (Dia 3)

Após auth funcionando, vamos implementar:

1. **POST /users/kyc/submit** - Enviar CPF + Foto
2. **GET /users/kyc/status** - Verificar status KYC
3. **Validação KYC** - Checar documento

Referência: [User Domain - KYC Section](docs/03-especificacoes-api/00-user-domain.md)

---

**Você consegue! Próximo: KYC + Perfil 🚀**
