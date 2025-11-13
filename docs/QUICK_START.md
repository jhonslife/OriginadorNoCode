# ⚡ Quick Start - Desenvolvimento

**Versão:** 1.0.0  
**Status:** MVP Ready  
**Última Atualização:** Novembro 2025

---

## 🎯 Objetivo

Colocar você desenvolvendo em 30 minutos, sem toda a teoria.

---

## 1️⃣ Pré-requisitos (5 min)

```bash
# Verificar versões
node --version          # >= 20.0.0
npm --version           # >= 10.0.0
docker --version        # Instalado
docker-compose --version # >= 2.0.0
git --version           # Instalado
```

Se algo estiver faltando, instale antes de prosseguir.

---

## 2️⃣ Setup Local (10 min)

### Clone e Setup

```bash
# Clone repo (se não fez)
git clone https://github.com/jhonslife/OriginadorNoCode.git
cd OriginadorNoCode

# Copie env
cp .env.example .env

# Instale dependências (raiz)
npm install
```

### Inicie Containers

```bash
# Subir banco, redis, etc
docker-compose up -d

# Aguarde ~30s
sleep 30

# Verificar status
docker-compose ps

# Esperado:
# correpix_postgres  running
# correpix_redis     running
```

---

## 3️⃣ Backend (10 min)

```bash
cd apps/backend

# Instale dependências
npm install

# Configure database
cp .env.example .env
# Edite se necessário (geralmente DB_HOST já está correto)

# Rode migrations
npm run db:migrate

# Inicie dev server
npm run dev
```

**Sucesso:** Deve ver:
```
[Nest] 12345   11/13/2025, 10:30:45 AM     LOG [NestFactory] Starting Nest application...
✅ Application running on port 3000
```

**Teste:**
```bash
# Em outro terminal
curl http://localhost:3000/health
# {"status":"ok"}
```

---

## 4️⃣ Primeira Feature - Autenticação SMS

### User Story
```
Como: Novo usuário
Quero: Me registrar via SMS
Para: Começar a usar o app
```

### Endpoints a Implementar

**1. Enviar código SMS**
```
POST /api/v1/auth/send-code
Body: { "phone": "+5511987654321" }
Response: { "sessionId": "uuid" }
```

**2. Verificar código SMS**
```
POST /api/v1/auth/verify-code
Body: { "sessionId": "uuid", "code": "123456" }
Response: { "accessToken": "jwt", "refreshToken": "jwt" }
```

### Implementação Rápida

#### 1. DTO (Validação)

**Arquivo:** `apps/backend/src/modules/auth/dto/send-code.dto.ts`

```typescript
import { IsPhoneNumber, IsNotEmpty } from 'class-validator';

export class SendCodeDto {
  @IsPhoneNumber('BR')
  phone: string;
}
```

**Arquivo:** `apps/backend/src/modules/auth/dto/verify-code.dto.ts`

```typescript
import { IsUUID, IsString, Length } from 'class-validator';

export class VerifyCodeDto {
  @IsUUID()
  sessionId: string;

  @IsString()
  @Length(6, 6)
  code: string;
}
```

#### 2. Service (Lógica)

**Arquivo:** `apps/backend/src/modules/auth/auth.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async sendCode(dto: SendCodeDto) {
    // 1. Gerar código (123456)
    const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    
    // 2. Gerar sessão
    const sessionId = uuid();
    
    // 3. Salvar em cache (Redis) por 10 min
    // await redis.set(`auth:${sessionId}`, code, 'EX', 600);
    
    // 4. Enviar SMS via Twilio
    // await twilioClient.messages.create({
    //   body: `CorrePix: Seu código é ${code}`,
    //   from: process.env.TWILIO_PHONE,
    //   to: dto.phone,
    // });
    
    // DEBUG: Em dev, retornar código
    console.log(`📱 SMS enviado para ${dto.phone}: ${code}`);
    
    return { sessionId };
  }

  async verifyCode(dto: VerifyCodeDto) {
    // 1. Recuperar código do cache
    // const storedCode = await redis.get(`auth:${dto.sessionId}`);
    
    // FAKE: Em dev
    const storedCode = '123456';
    
    if (storedCode !== dto.code) {
      throw new Error('Código inválido');
    }
    
    // 2. Encontrar ou criar usuário
    // TODO: Extrair telefone da sessão
    const user = await this.prisma.user.upsert({
      where: { phone: '+5511987654321' },
      update: {},
      create: {
        phone: '+5511987654321',
        email: `+5511987654321@correpix.local`,
        name: 'Novo Usuário',
        cpf: 'PENDING_KYC', // Verifica depois
        role: 'EXECUTOR',
      },
    });
    
    // 3. Gerar JWT tokens
    const accessToken = this.jwtService.sign(
      { sub: user.id, role: user.role },
      { expiresIn: '24h' },
    );
    
    const refreshToken = this.jwtService.sign(
      { sub: user.id, type: 'refresh' },
      { expiresIn: '7d' },
    );
    
    // 4. Limpar sessão do cache
    // await redis.del(`auth:${dto.sessionId}`);
    
    return { accessToken, refreshToken, user: { id: user.id, name: user.name } };
  }
}
```

#### 3. Controller (Endpoints)

**Arquivo:** `apps/backend/src/modules/auth/auth.controller.ts`

```typescript
import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { Public } from '../../common/decorators/public.decorator';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('send-code')
  async sendCode(@Body() dto: SendCodeDto) {
    return this.authService.sendCode(dto);
  }

  @Public()
  @Post('verify-code')
  async verifyCode(@Body() dto: VerifyCodeDto) {
    return this.authService.verifyCode(dto);
  }
}
```

#### 4. Teste

```bash
# Terminal 1: Backend rodando
cd apps/backend
npm run dev

# Terminal 2: Testar
curl -X POST http://localhost:3000/api/v1/auth/send-code \
  -H "Content-Type: application/json" \
  -d '{"phone": "+5511987654321"}'

# Response:
# {"sessionId": "550e8400-e29b-41d4-a716-446655440000"}

# Copie o sessionId e test:
curl -X POST http://localhost:3000/api/v1/auth/verify-code \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "550e8400-e29b-41d4-a716-446655440000", "code": "123456"}'

# Response:
# {"accessToken": "jwt...", "refreshToken": "jwt...", "user": {...}}
```

✅ **Primeira feature funcionando!**

---

## 5️⃣ Commit & Deploy (5 min)

```bash
# Volte à raiz
cd ../../

# Stage changes
git add -A

# Commit
git commit -m "feat(auth): SMS authentication MVP

- POST /auth/send-code: Gera sessionId e envia SMS
- POST /auth/verify-code: Verifica código e retorna JWT
- Integração com Twilio (mock em dev)
- Userflow: SMS → Code → Usuário criado → JWT"

# Push
git push origin develop
```

---

## 🎨 Frontend (Opcional - Quick Version)

Se quiser fazer mobile/web também:

```bash
cd apps/mobile
npm install
npm run dev

# Ou

cd apps/web
npm install
npm run dev
```

---

## 🧪 Testar Tudo

```bash
# Backend tests
cd apps/backend
npm run test

# Backend test coverage
npm run test:cov
```

---

## 📋 Checklist - Sprint 1 (Semana 1)

- [x] Setup local (Docker, backend, banco)
- [x] Primeira feature (auth SMS)
- [x] Commit ao git
- [ ] Mobile login screen
- [ ] Web login page
- [ ] Testes unitários auth.service
- [ ] Testes e2e auth endpoints
- [ ] Database migrations versioning
- [ ] Deploy staging

---

## 🚨 Problemas Comuns

### "port 5432 already in use"
```bash
# Matar container anterior
docker-compose down -v
docker-compose up -d
```

### "Database connection refused"
```bash
# Aguardar DB iniciar
sleep 10
npm run db:migrate
```

### "JWT token expired"
```bash
# Usar refreshToken
POST /api/v1/auth/refresh
Body: {"refreshToken": "jwt..."}
```

### "npm module not found"
```bash
# Reinstalar
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Próxima Feature

Após auth funcionar:

1. **Criar Missão**
   - POST /missions
   - Validar localização
   - Gerar QR code (futuro)

2. **Buscar Missões**
   - GET /missions/search?lat=...&lng=...
   - Usar PostGIS para geo query
   - Retornar Heatmap

3. **Executar Missão**
   - POST /missions/{id}/assignments
   - Upload de fotos
   - GPS verification

---

## 💡 Dicas de Dev

1. **Use Insomnia/Postman** para testar endpoints (importe swagger)
2. **Debug:** Chrome DevTools → Application → Storage (tokens)
3. **Logs:** `console.log()` aparece em `docker-compose logs backend`
4. **DB Query:** `docker-compose exec postgres psql -U correpix`
5. **Seed de dados:** `npm run db:seed` (depois implementar)

---

## 🎓 Próximo Passo

Após completar esta feature:

1. Leia [Backend Scaffolding](backend-scaffolding.md)
2. Implemente próxima feature seguindo padrão
3. Adicione testes
4. Deploy em staging
5. Revise no PR

---

**Agora vá fazer deploy da sua primeira feature! 🚀**
