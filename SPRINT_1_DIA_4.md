# 🔐 Sprint 1 Dia 4 - KYC Básico (Verificação de Identidade)

**Sprint:** 1  
**Dia:** 4  
**Objetivo:** Endpoints de KYC funcionando com validação básica  
**Referência:** [User Domain API](docs/03-especificacoes-api/00-user-domain.md#kyc-conhecer-seu-cliente)

---

## 📖 Fase 1: Releitura Rápida (30 min)

### 1. User Domain - KYC Endpoints (15 min)
📄 `docs/03-especificacoes-api/00-user-domain.md`

**Procure por:**
- POST /users/kyc/submit → Request/Response
- GET /users/kyc/status → Request/Response
- Status codes (200, 400, 422)

**Anote:**
```
Endpoint 1: POST /api/v1/users/kyc/submit
  Body: { 
    documentType: "CPF",
    documentNumber: "12345678900",
    documentUrl: "file_url",
    selfieUrl: "file_url"
  }
  Response 200: { kycSubmissionId, status, message }
  
Endpoint 2: GET /api/v1/users/kyc/status
  Response 200: { 
    status: "PENDING|IN_REVIEW|APPROVED|REJECTED",
    lastSubmission: {...},
    rejectionReason: "..."
  }
```

---

### 2. Security - KYC Section (15 min)
📄 `docs/04-seguranca-compliance/00-security-overview.md`

**Procure por:**
- KYC requirements no Brasil
- Document validation rules
- File upload security
- Data retention policies

---

## 💻 Fase 2: Implementação (2-3 horas)

### Step 1: DTOs para KYC

**Crie:** `apps/backend/src/modules/users/dto/submit-kyc.dto.ts`

```typescript
import { IsEnum, IsString, Length, IsUrl, IsNotEmpty } from 'class-validator';

enum DocumentType {
  CPF = 'CPF',
  RG = 'RG',
  CNH = 'CNH',
  PASSPORT = 'PASSPORT',
}

export class SubmitKycDto {
  @IsEnum(DocumentType)
  @IsNotEmpty()
  documentType: DocumentType;

  @IsString()
  @Length(11, 20, { message: 'Document number must be between 11-20 characters' })
  @IsNotEmpty()
  documentNumber: string;

  @IsUrl()
  @IsNotEmpty()
  documentUrl: string;

  @IsUrl()
  @IsNotEmpty()
  selfieUrl: string;
}
```

**Crie:** `apps/backend/src/modules/users/dto/kyc-status.dto.ts`

```typescript
import { IsNotEmpty } from 'class-validator';

export class KycStatusDto {
  @IsNotEmpty()
  status: string;

  lastSubmission?: {
    id: string;
    documentType: string;
    submittedAt: Date;
    reviewedAt?: Date;
    rejectionReason?: string;
  };
}
```

---

### Step 2: Users Service

**Crie:** `apps/backend/src/modules/users/users.service.ts`

```typescript
import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';
import { v4 as uuid } from 'uuid';

@Injectable()
export class UsersService {
  private logger = new Logger('UsersService');

  constructor(private prisma: PrismaService) {}

  /**
   * Submit KYC documents
   * - Validates document format
   * - Creates KYC submission record
   * - Stores document URLs
   * - Triggers automatic validation (mock)
   */
  async submitKyc(userId: string, dto: SubmitKycDto) {
    try {
      // 1. Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('Usuário não encontrado');
      }

      // 2. Validate document number format (basic CPF validation)
      if (dto.documentType === 'CPF') {
        if (!this.isValidCpf(dto.documentNumber)) {
          throw new BadRequestException('CPF inválido');
        }
      }

      // 3. Check if already submitted (pending review)
      const pendingSubmission = await this.prisma.kycSubmission.findFirst({
        where: {
          userId,
          status: 'PENDING',
        },
      });

      if (pendingSubmission) {
        throw new BadRequestException(
          'Você já possui uma submissão de KYC pendente de revisão',
        );
      }

      // 4. Create KYC submission
      const kycSubmission = await this.prisma.kycSubmission.create({
        data: {
          userId,
          documentType: dto.documentType,
          documentNumber: dto.documentNumber,
          documentUrl: dto.documentUrl,
          selfieUrl: dto.selfieUrl,
          status: 'PENDING',
          submittedAt: new Date(),
        },
      });

      // 5. Trigger automatic validation (mock)
      await this.validateKycAutomatically(userId, kycSubmission.id, dto);

      // 6. Update user KYC status
      await this.prisma.user.update({
        where: { id: userId },
        data: { kycStatus: 'IN_REVIEW' },
      });

      this.logger.log(`✅ KYC submitted for user ${userId}`);

      return {
        kycSubmissionId: kycSubmission.id,
        status: 'PENDING',
        message: 'KYC enviado para revisão',
        submittedAt: kycSubmission.submittedAt,
      };
    } catch (error) {
      this.logger.error('Erro ao submeter KYC:', error.message);
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException('Falha ao submeter KYC');
    }
  }

  /**
   * Get KYC status
   */
  async getKycStatus(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('Usuário não encontrado');
      }

      // Get latest KYC submission
      const latestSubmission = await this.prisma.kycSubmission.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      if (!latestSubmission) {
        return {
          status: 'NOT_SUBMITTED',
          message: 'Nenhuma submissão de KYC encontrada',
          lastSubmission: null,
        };
      }

      return {
        status: latestSubmission.status,
        userKycStatus: user.kycStatus,
        lastSubmission: {
          id: latestSubmission.id,
          documentType: latestSubmission.documentType,
          submittedAt: latestSubmission.submittedAt,
          reviewedAt: latestSubmission.reviewedAt,
          rejectionReason: latestSubmission.rejectionReason,
        },
      };
    } catch (error) {
      this.logger.error('Erro ao obter status KYC:', error.message);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Falha ao obter status KYC');
    }
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        reputation: true,
        wallet: true,
        addresses: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      name: user.name,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      role: user.role,
      kycStatus: user.kycStatus,
      phoneVerified: user.phoneVerified,
      emailVerified: user.emailVerified,
      reputation: user.reputation,
      wallet: user.wallet,
      addresses: user.addresses,
      createdAt: user.createdAt,
    };
  }

  /**
   * Update user profile
   */
  async updateUserProfile(userId: string, data: any) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name || undefined,
        bio: data.bio || undefined,
        avatarUrl: data.avatarUrl || undefined,
        email: data.email || undefined,
      },
      include: {
        reputation: true,
        wallet: true,
      },
    });

    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      name: user.name,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      role: user.role,
      kycStatus: user.kycStatus,
      reputation: user.reputation,
      wallet: user.wallet,
    };
  }

  // ============================================================
  // PRIVATE HELPERS
  // ============================================================

  /**
   * Validate CPF format (basic check)
   * Real implementation should use algorithm
   */
  private isValidCpf(cpf: string): boolean {
    // Remove non-digits
    const cleaned = cpf.replace(/\D/g, '');

    // Must be 11 digits
    if (cleaned.length !== 11) {
      return false;
    }

    // Check if all digits are the same
    if (/^(\d)\1{10}$/.test(cleaned)) {
      return false;
    }

    // TODO: Implement proper CPF validation algorithm
    // For MVP, this basic check is enough
    return true;
  }

  /**
   * Automatic KYC validation (mock implementation)
   * In production: call document verification service
   */
  private async validateKycAutomatically(
    userId: string,
    submissionId: string,
    dto: SubmitKycDto,
  ) {
    try {
      // Simulate async validation
      // In production: call external API for OCR/document verification

      const isValid = Math.random() > 0.3; // 70% approval rate for demo

      if (isValid) {
        // Auto-approve
        await this.prisma.kycSubmission.update({
          where: { id: submissionId },
          data: {
            status: 'APPROVED',
            reviewedAt: new Date(),
          },
        });

        await this.prisma.user.update({
          where: { id: userId },
          data: { kycStatus: 'APPROVED' },
        });

        this.logger.log(`✅ KYC auto-approved for user ${userId}`);
      } else {
        // Mark for manual review (in production)
        this.logger.log(`⏳ KYC marked for manual review: ${userId}`);
      }
    } catch (error) {
      this.logger.error('Erro na validação automática de KYC:', error);
    }
  }
}
```

---

### Step 3: Users Controller

**Crie:** `apps/backend/src/modules/users/users.controller.ts`

```typescript
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  /**
   * Submit KYC documents
   * Protected route - requires JWT
   */
  @Post('kyc/submit')
  @HttpCode(HttpStatus.OK)
  async submitKyc(@Request() req: any, @Body() dto: SubmitKycDto) {
    return this.usersService.submitKyc(req.user.sub, dto);
  }

  /**
   * Get KYC status
   * Protected route - requires JWT
   */
  @Get('kyc/status')
  @HttpCode(HttpStatus.OK)
  async getKycStatus(@Request() req: any) {
    return this.usersService.getKycStatus(req.user.sub);
  }

  /**
   * Get user profile
   * Protected route - requires JWT
   */
  @Get('profile')
  @HttpCode(HttpStatus.OK)
  async getProfile(@Request() req: any) {
    return this.usersService.getUserProfile(req.user.sub);
  }

  /**
   * Update user profile
   * Protected route - requires JWT
   */
  @Patch('profile')
  @HttpCode(HttpStatus.OK)
  async updateProfile(@Request() req: any, @Body() data: any) {
    return this.usersService.updateUserProfile(req.user.sub, data);
  }
}
```

---

### Step 4: JWT Guard (Proteção de Rotas)

**Crie:** `apps/backend/src/common/guards/jwt.guard.ts`

```typescript
import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
  ) {
    super();
  }

  canActivate(context: ExecutionContext) {
    // Check if route is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Validate JWT
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authorization header missing');
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer') {
      throw new UnauthorizedException('Invalid auth scheme');
    }

    try {
      const decoded = this.jwtService.verify(token);
      request.user = decoded;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
```

---

### Step 5: Atualizar Users Module

**Edite:** `apps/backend/src/modules/users/users.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { PrismaModule } from '@database/prisma.module';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  imports: [PrismaModule],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
```

---

### Step 6: Registrar JWT Guard Globalmente

**Edite:** `apps/backend/src/app.module.ts`

Adicione nas imports e providers:

```typescript
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt.guard';

@Module({
  imports: [
    // ... existing imports
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
```

---

## 🧪 Teste os Endpoints

### 1. Setup Local

```bash
cd apps/backend

# Verificar se as dependências estão instaladas
npm install

# Gerar Prisma client
npm run db:generate

# Iniciar servidor dev
npm run start:dev
```

### 2. Teste Completo (Fluxo KYC)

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

# Salve sessionId e code da resposta

# Step 2: Verificar código (get tokens)
curl -X POST http://localhost:3000/api/v1/auth/verify-code \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "PASTE_SESSION_ID", "code": "PASTE_CODE"}'

# Salve accessToken da resposta

# Step 3: Submeter KYC (com token)
curl -X POST http://localhost:3000/api/v1/users/kyc/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PASTE_ACCESS_TOKEN" \
  -d '{
    "documentType": "CPF",
    "documentNumber": "12345678900",
    "documentUrl": "https://example.com/doc.jpg",
    "selfieUrl": "https://example.com/selfie.jpg"
  }'

# Step 4: Verificar status KYC
curl -X GET http://localhost:3000/api/v1/users/kyc/status \
  -H "Authorization: Bearer PASTE_ACCESS_TOKEN"

# Step 5: Obter perfil do usuário
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer PASTE_ACCESS_TOKEN"

# Step 6: Atualizar perfil
curl -X PATCH http://localhost:3000/api/v1/users/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PASTE_ACCESS_TOKEN" \
  -d '{
    "name": "João Silva",
    "bio": "Executador de tarefas em São Paulo",
    "email": "joao@example.com"
  }'
```

---

### 3. Postman Collection

```json
{
  "info": {
    "name": "CorrePix Auth + KYC Flow",
    "version": "1.0.0"
  },
  "item": [
    {
      "name": "Send SMS Code",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {"mode": "raw", "raw": "{\"phone\": \"+5511987654321\"}"},
        "url": {"raw": "http://localhost:3000/api/v1/auth/send-code"}
      }
    },
    {
      "name": "Verify Code",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {"mode": "raw", "raw": "{\"sessionId\": \"{{sessionId}}\", \"code\": \"{{code}}\"}"},
        "url": {"raw": "http://localhost:3000/api/v1/auth/verify-code"}
      }
    },
    {
      "name": "Submit KYC",
      "request": {
        "method": "POST",
        "header": [
          {"key": "Content-Type", "value": "application/json"},
          {"key": "Authorization", "value": "Bearer {{accessToken}}"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"documentType\": \"CPF\", \"documentNumber\": \"12345678900\", \"documentUrl\": \"https://example.com/doc.jpg\", \"selfieUrl\": \"https://example.com/selfie.jpg\"}"
        },
        "url": {"raw": "http://localhost:3000/api/v1/users/kyc/submit"}
      }
    },
    {
      "name": "Get KYC Status",
      "request": {
        "method": "GET",
        "header": [{"key": "Authorization", "value": "Bearer {{accessToken}}"}],
        "url": {"raw": "http://localhost:3000/api/v1/users/kyc/status"}
      }
    },
    {
      "name": "Get Profile",
      "request": {
        "method": "GET",
        "header": [{"key": "Authorization", "value": "Bearer {{accessToken}}"}],
        "url": {"raw": "http://localhost:3000/api/v1/users/profile"}
      }
    },
    {
      "name": "Update Profile",
      "request": {
        "method": "PATCH",
        "header": [
          {"key": "Content-Type", "value": "application/json"},
          {"key": "Authorization", "value": "Bearer {{accessToken}}"}
        ],
        "body": {"mode": "raw", "raw": "{\"name\": \"João Silva\", \"bio\": \"Executor\"}"},
        "url": {"raw": "http://localhost:3000/api/v1/users/profile"}
      }
    }
  ]
}
```

---

## ✅ Checklist Dia 4

- [ ] DTOs criados (SubmitKycDto, KycStatusDto)
- [ ] Users Service com 4 métodos (submitKyc, getKycStatus, getUserProfile, updateUserProfile)
- [ ] Users Controller com 4 endpoints
- [ ] JWT Guard implementado
- [ ] @APP_GUARD registrado globalmente
- [ ] Testes completos com cURL
- [ ] Fluxo Auth → KYC → Profile funcionando
- [ ] Endpoints retornando schemas corretos

---

## 🎯 Commit

```bash
cd /workspaces/OriginadorNoCode

git add -A

git commit -m "feat(users): KYC submission and profile management

- POST /users/kyc/submit: Submit KYC documents (CPF, RG, CNH, PASSPORT)
  - Basic CPF validation
  - Auto-validation mock (70% approval)
  - Prevents duplicate pending submissions
  - Updates user KYC status to IN_REVIEW

- GET /users/kyc/status: Check KYC submission status
  - Returns current status: NOT_SUBMITTED|PENDING|IN_REVIEW|APPROVED|REJECTED
  - Shows last submission details
  - Shows rejection reason if applicable

- GET /users/profile: Get user profile with reputation/wallet
  - Returns all user details
  - Includes reputation metrics
  - Includes wallet info
  - Includes addresses

- PATCH /users/profile: Update user profile
  - Update name, bio, avatar, email
  - Phone cannot be changed (already verified)

- JWT Auth Guard: Global route protection
  - @Public decorator for public routes
  - Bearer token validation
  - Request.user populated with JWT payload

Users Module: Fully functional (5 endpoints total with auth)
- Auth endpoints: 2 (send-code, verify-code)
- Auth refresh: 1 (refresh)
- KYC endpoints: 2 (submit, status)
- Profile endpoints: 2 (get, update)

Total: 7/67 endpoints (10%)"
```

---

## 📊 Próximo: Missions CRUD (Dia 5-6)

Após KYC funcionando, vamos implementar:

1. **POST /missions** - Criar nova missão
2. **GET /missions** - Listar tarefas disponíveis
3. **GET /missions/search** - Busca com filtros geolocalização
4. **GET /missions/:id** - Detalhe da missão
5. **PATCH /missions/:id** - Editar missão
6. **DELETE /missions/:id** - Deletar missão
7. **POST /missions/:id/assign** - Atribuir para executor
8. **POST /missions/:id/execute** - Iniciar execução
9. **POST /missions/:id/submit-evidence** - Submeter prova
10. **PATCH /missions/:id/status** - Mudar status
11. **POST /missions/:id/complete** - Completar missão
12. **POST /missions/:id/dispute** - Abrir disputa
13. **GET /missions/stats** - Estatísticas

Referência: [Mission Domain API](docs/03-especificacoes-api/01-mission-domain.md)

---

**Você consegue! KYC + Profile funcionando! 🚀**
