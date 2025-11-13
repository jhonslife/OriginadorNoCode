# Stack Tecnológica - CorrePix

## 🎯 Princípios de Seleção

1. **Produtividade:** TypeScript everywhere (mobile, web, backend)
2. **Confiabilidade:** Tech maduro, community ativa
3. **Custo:** Open source + PaaS simples
4. **Time:** Fácil de contratar devs com essas skills
5. **Time-to-market:** MVP em 8 semanas

---

## 📱 Frontend Mobile (Executores & Solicitantes)

### Framework: **React Native + Expo**

**Por quê?**
- ✅ Um único codebase para iOS + Android
- ✅ Live reload + instant feedback loop
- ✅ Comunidade grande no Brasil
- ✅ Deploy via Expo (sem compilação local necessária)

**Versão:** `^50.0.0` (Nov 2025)

### Stack Complementar

```json
{
  "react": "18.3.1",
  "react-native": "0.74.x",
  "expo": "^50.0.0",
  
  "Navegação": "react-navigation@6.x",
  "Estado": "zustand@4.x (mais simples) ou redux-toolkit",
  "HTTP": "axios@1.x",
  "Mapas": "react-native-maps@1.x + Mapbox",
  "Geolocalização": "@react-native-camera-roll + expo-location",
  "Câmera": "expo-camera",
  "Push": "expo-notifications (wrapper FCM)",
  "Storage": "expo-secure-store (async-storage alternativa)",
  "Formulários": "react-hook-form@7.x",
  "Validação": "zod@3.x",
  "UI": "react-native-paper ou nativewind (tailwind)"
}
```

**Project Structure**

```
apps/mobile/
├── app.json                 # Expo config
├── src/
│   ├── screens/            # Telas principais
│   │   ├── HomeScreen.tsx
│   │   ├── MissionsScreen.tsx
│   │   ├── MissionDetailScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   └── PaymentScreen.tsx
│   ├── components/         # Reusable components
│   │   ├── MissionCard.tsx
│   │   ├── Map.tsx
│   │   └── BottomSheet.tsx
│   ├── hooks/             # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useMissions.ts
│   │   └── useLocation.ts
│   ├── store/             # State management (Zustand)
│   │   ├── useUserStore.ts
│   │   ├── useMissionStore.ts
│   │   └── useWalletStore.ts
│   ├── services/          # API calls
│   │   ├── api.ts
│   │   ├── authService.ts
│   │   ├── missionService.ts
│   │   └── paymentService.ts
│   ├── utils/             # Helpers
│   │   ├── formatCurrency.ts
│   │   ├── formatLocation.ts
│   │   └── validators.ts
│   ├── types/             # TypeScript types (shared from packages)
│   └── App.tsx
└── package.json
```

**Exemplo: Buscar Missões Próximas**

```typescript
// hooks/useMissions.ts
import { useMissionStore } from '@/store/useMissionStore'
import { missionService } from '@/services/missionService'
import * as Location from 'expo-location'

export const useMissions = () => {
  const { missions, loading, setMissions, setLoading } = useMissionStore()
  
  const fetchNearby = async (radius = 2) => {
    setLoading(true)
    try {
      const loc = await Location.getCurrentPositionAsync()
      const data = await missionService.getNearby({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        radiusKm: radius
      })
      setMissions(data)
    } finally {
      setLoading(false)
    }
  }
  
  return { missions, loading, fetchNearby }
}
```

---

## 🌐 Frontend Web (Admin + Painel Empresas/Prefeitura)

### Framework: **Next.js 14 (App Router)**

**Por quê?**
- ✅ Mesma linguagem TypeScript (fullstack)
- ✅ SSR + API routes (backend integrado)
- ✅ Performance (Vercel CDN, otimizações automáticas)
- ✅ Suporte a dashboards complexos

**Versão:** `^14.0.0`

### Stack Complementar

```json
{
  "react": "18.3.1",
  "next": "14.x",
  
  "Styling": "tailwindcss@3.x + shadcn/ui",
  "Estado": "zustand ou jotai",
  "HTTP": "axios ou fetch (built-in)",
  "Tabelas": "tanstack-table (react-table)",
  "Gráficos": "recharts ou chart.js",
  "Mapas": "leaflet@1.x ou mapbox-gl",
  "Formulários": "react-hook-form + zod",
  "Validação": "zod (shared com backend)",
  "Icons": "lucide-react",
  "Notificações": "sonner (toasts)",
  "Paginação": "built-in tanstack",
  "Auth": "next-auth@5.x (opcional MVP)"
}
```

**Project Structure**

```
apps/web/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home
│   ├── auth/
│   │   └── login/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx            # Dashboard main
│   │   ├── missions/
│   │   │   ├── page.tsx        # Lista missões
│   │   │   └── [id]/page.tsx   # Detalhe
│   │   ├── users/page.tsx
│   │   ├── support/page.tsx
│   │   └── reports/page.tsx
│   ├── api/                    # API routes (proxies)
│   │   └── auth/[...nextauth]/route.ts
│   └── public/
├── components/
│   ├── dashboard/
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   └── StatsCard.tsx
│   ├── ui/                     # Shadcn components
│   │   ├── button.tsx
│   │   ├── table.tsx
│   │   └── ...
│   └── forms/
│       ├── MissionForm.tsx
│       └── UserSearchForm.tsx
├── lib/
│   ├── api.ts                  # API client
│   ├── auth.ts                 # Auth helpers
│   └── utils.ts
├── hooks/
│   ├── useMissions.ts
│   ├── useUsers.ts
│   └── useAdmin.ts
├── store/
│   └── (zustand stores)
└── package.json
```

**Exemplo: Dashboard Painel Admin**

```typescript
// app/dashboard/page.tsx
import { StatsCard } from '@/components/dashboard/StatsCard'
import { MissionsList } from '@/components/dashboard/MissionsList'
import { api } from '@/lib/api'

export default async function DashboardPage() {
  const stats = await api.get('/admin/stats')
  const recentMissions = await api.get('/admin/missions?limit=10')
  
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard Admin</h1>
      
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatsCard label="Receita Hoje" value={`R$ ${stats.revenue}`} />
        <StatsCard label="Missões Ativas" value={stats.activeMissions} />
        <StatsCard label="Usuários Novos" value={stats.newUsers} />
        <StatsCard label="Disputas Abertas" value={stats.openDisputes} />
      </div>
      
      <MissionsList missions={recentMissions} />
    </div>
  )
}
```

---

## 🔧 Backend API (NestJS)

### Framework: **NestJS 10**

**Por quê?**
- ✅ Modular, estruturado (clean architecture)
- ✅ Suporte nativo a dependency injection
- ✅ Validação (@class-validator, @class-transformer)
- ✅ Documentação automática (Swagger)
- ✅ TypeScript first
- ✅ Comunidade crescente no Brasil

**Versão:** `^10.0.0`

### Stack Complementar

```json
{
  "@nestjs/core": "^10.0.0",
  "@nestjs/common": "^10.0.0",
  "@nestjs/platform-express": "^10.0.0",
  "@nestjs/typeorm": "^9.0.0",
  "@nestjs/jwt": "^10.0.0",
  "@nestjs/passport": "^10.0.0",
  
  "ORM": "prisma@5.x (recomendado MVP) ou typeorm",
  "Banco": "pg@8.x (PostgreSQL driver)",
  "Validação": "class-validator@0.14.x",
  "Transformação": "class-transformer@0.5.x",
  "Documentação": "@nestjs/swagger@7.x",
  "Cache": "cache-manager@5.x + redis",
  "Filas": "bull@4.x (async tasks v2)",
  "Autenticação": "passport@0.6.x + passport-jwt",
  "Rate Limiting": "@nestjs/throttler@5.x",
  "Logging": "winston@3.x",
  "Validação de Entrada": "pipe nativo do NestJS",
  "Testing": "jest@29.x + @nestjs/testing"
}
```

**Project Structure (Modular)**

```
apps/backend/
├── src/
│   ├── main.ts                      # Entry point
│   ├── app.module.ts                # Root module
│   │
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── is-auth.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── filters/
│   │   │   └── exception.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── pipes/
│   │   │   └── validation.pipe.ts
│   │   └── middleware/
│   │       └── logger.middleware.ts
│   │
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   └── update-user.dto.ts
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   └── repositories/
│   │       └── users.repository.ts
│   │
│   ├── missions/
│   │   ├── missions.module.ts
│   │   ├── missions.controller.ts
│   │   ├── missions.service.ts
│   │   ├── dto/
│   │   ├── entities/
│   │   └── repositories/
│   │
│   ├── payments/
│   │   ├── payments.module.ts
│   │   ├── payments.controller.ts
│   │   ├── payments.service.ts
│   │   ├── dto/
│   │   └── integrations/
│   │       ├── pagar-me.service.ts
│   │       └── gerencianet.service.ts
│   │
│   ├── gamification/
│   │   ├── gamification.module.ts
│   │   ├── gamification.service.ts
│   │   └── entities/
│   │
│   ├── geo/
│   │   ├── geo.module.ts
│   │   ├── geo.service.ts
│   │   └── dto/
│   │
│   ├── admin/
│   │   ├── admin.module.ts
│   │   ├── admin.controller.ts
│   │   ├── admin.service.ts
│   │   └── dto/
│   │
│   ├── notifications/
│   │   ├── notifications.module.ts
│   │   ├── notifications.service.ts
│   │   └── providers/
│   │       ├── fcm.provider.ts
│   │       ├── email.provider.ts
│   │       └── sms.provider.ts
│   │
│   ├── integrations/
│   │   ├── integrations.module.ts
│   │   ├── external-payment/
│   │   │   ├── pagar-me.service.ts
│   │   │   └── pagar-me.types.ts
│   │   ├── external-messaging/
│   │   │   ├── twilio.service.ts
│   │   │   └── fcm.service.ts
│   │   └── external-maps/
│   │       └── google-maps.service.ts
│   │
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── env.validation.ts
│   │
│   └── events/               # Domain events (v2+)
│       ├── mission.events.ts
│       └── user.events.ts
│
├── migrations/               # Prisma migrations
├── prisma/
│   └── schema.prisma        # Data model
├── test/                    # Testes
│   ├── users.service.spec.ts
│   └── missions.service.spec.ts
└── package.json
```

**Exemplo: Criar Missão (Service)**

```typescript
// missions/missions.service.ts
import { Injectable } from '@nestjs/common'
import { MissionsRepository } from './repositories/missions.repository'
import { CreateMissionDto } from './dto/create-mission.dto'
import { GeoService } from '@/geo/geo.service'
import { NotificationsService } from '@/notifications/notifications.service'

@Injectable()
export class MissionsService {
  constructor(
    private repo: MissionsRepository,
    private geoService: GeoService,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateMissionDto, userId: string) {
    // Validação
    if (!dto.title || dto.title.length < 5) {
      throw new BadRequestException('Título muito curto')
    }

    // Criar missão
    const mission = await this.repo.create({
      title: dto.title,
      description: dto.description,
      price: dto.price,
      type: dto.type,
      status: 'DRAFT',
      creatorId: userId,
      location: dto.location,
    })

    return mission
  }

  async getNearby(latitude: number, longitude: number, radiusKm = 2) {
    // Query PostGIS
    return this.geoService.queryNearby({
      point: { latitude, longitude },
      radiusKm,
      filter: { status: 'PUBLISHED' },
    })
  }

  async accept(missionId: string, executorId: string) {
    const mission = await this.repo.findById(missionId)
    
    // State machine validation
    if (mission.status !== 'PUBLISHED') {
      throw new BadRequestException('Missão não está disponível')
    }

    // Update
    mission.status = 'ACCEPTED'
    mission.assignedTo = executorId
    await this.repo.update(mission)

    // Notificar criador
    await this.notificationsService.send({
      userId: mission.creatorId,
      title: 'Missão aceita!',
      body: `${executor.name} aceitou sua missão`,
    })

    return mission
  }
}
```

---

## 🗄️ Banco de Dados (PostgreSQL + PostGIS)

### Versão: **PostgreSQL 15+**

**Extensions**

```sql
-- Geolocalização (ESSENCIAL para MVP)
CREATE EXTENSION IF NOT EXISTS postgis;

-- UUID (já built-in)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- JSON (built-in)
-- Já suportado nativamente

-- Full-text search (v2+)
-- CREATE EXTENSION IF NOT EXISTS unaccent;
```

### Exemplo: Query com PostGIS

```sql
-- Missões próximas a um ponto (raio 2km)
SELECT 
  m.id,
  m.title,
  m.price,
  m.created_at,
  ST_Distance(
    m.location::geography,
    ST_GeomFromText('POINT(-46.6522 -23.5505)', 4326)::geography
  ) / 1000 as distance_km
FROM missions m
WHERE 
  m.status = 'PUBLISHED'
  AND ST_DWithin(
    m.location::geography,
    ST_GeomFromText('POINT(-46.6522 -23.5505)', 4326)::geography,
    2000  -- 2km em metros
  )
ORDER BY distance_km
LIMIT 20;
```

### Indices Críticos

```sql
-- Geolocation (GIST index)
CREATE INDEX idx_missions_location ON missions USING GIST(location);

-- Searches rápidas
CREATE INDEX idx_missions_status ON missions(status);
CREATE INDEX idx_missions_creator ON missions(creator_id);
CREATE INDEX idx_users_phone ON users(phone_number);

-- Compound indices
CREATE INDEX idx_missions_status_location ON missions USING GIST(
  location
) WHERE status = 'PUBLISHED';
```

---

## ⚡ Cache (Redis)

### Versão: **Redis 7+**

**Uso**

```typescript
// Cache de missões por região (TTL 5 min)
const nearby = await redis.get(
  `missions:nearby:${lat}:${lng}`
)
if (!nearby) {
  const data = await queryDatabase()
  await redis.setex(
    `missions:nearby:${lat}:${lng}`,
    300,  // 5 min
    JSON.stringify(data)
  )
}

// Rate limiting
await redis.incr(`ratelimit:${userId}:missionsCreated`)
await redis.expire(`ratelimit:${userId}:missionsCreated`, 3600)

// Sessions (JWT tokens)
await redis.set(
  `session:${userId}:${token}`,
  JSON.stringify({ createdAt, expiresAt }),
  'EX',
  86400
)
```

---

## 📦 Shared Types & Utils (Monorepo)

```json
// packages/shared-types/src/index.ts
export type UserType = 'USER' | 'BUSINESS' | 'GOV' | 'ADMIN'
export type MissionStatus = 'DRAFT' | 'PUBLISHED' | 'ACCEPTED' | ...
export type MissionType = 'PRESENCIAL' | 'DIGITAL' | 'CÍVICA'

export interface User {
  id: string
  phoneNumber: string
  name: string
  type: UserType
  createdAt: Date
}

export interface Mission {
  id: string
  title: string
  price: number
  type: MissionType
  status: MissionStatus
  creatorId: string
}

// packages/shared-utils/src/index.ts
export const formatCurrency = (cents: number): string =>
  `R$ ${(cents / 100).toLocaleString('pt-BR')}`

export const isValidPix = (pix: string): boolean => {
  // Validações de Pix
  return pix.length > 0
}
```

---

## 🚀 Infraestrutura (PaaS para MVP)

### Opção Recomendada: **Railway**

```yaml
# railway.json
{
  "services": [
    {
      "name": "backend",
      "build": {
        "dockerfile": "Dockerfile"
      },
      "env": {
        "DATABASE_URL": "${{ DATABASE_URL }}",
        "REDIS_URL": "${{ REDIS_URL }}",
        "JWT_SECRET": "${{ JWT_SECRET }}",
        "PAGAR_ME_KEY": "${{ PAGAR_ME_KEY }}"
      }
    }
  ],
  "plugins": [
    {
      "name": "postgresql",
      "version": "15"
    },
    {
      "name": "redis",
      "version": "7"
    }
  ]
}
```

### Dockerfile

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 🔍 Qualidade & Testing

### Testing Stack

```json
{
  "jest": "^29.0.0",
  "@nestjs/testing": "^10.0.0",
  "supertest": "^6.3.0",
  "ts-jest": "^29.0.0"
}
```

### Coverage Target

```
Functions:   >80%
Branches:    >70%
Statements:  >80%
Lines:       >80%
```

---

## 📊 Observabilidade

### Logging

```typescript
// Structured logging com Winston
import { Logger } from '@nestjs/common'
import * as winston from 'winston'

const logger = winston.createLogger({
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
})

logger.info('Mission created', {
  missionId,
  creatorId,
  requestId,
  timestamp: new Date().toISOString()
})
```

### Monitoring

```
Grafana dashboards:
├─ Latência P50, P95, P99
├─ Taxa de erro
├─ CPU/Memória
└─ Business metrics (missions/day, revenue)

Alertas:
├─ Error rate > 5% → PagerDuty
├─ Latência P95 > 2s → Slack
└─ DB connection exhausted → Email
```

---

## 🔐 Segurança

### HTTPS/TLS

```
Railway + Cloudflare
├─ SSL certificado automático
├─ Certificate pinning (mobile)
└─ HSTS headers
```

### Validação de Entrada

```typescript
// class-validator + pipes
import { IsEmail, IsString, Length } from 'class-validator'

export class CreateUserDto {
  @IsString()
  @Length(11, 11)
  cpf: string

  @IsEmail()
  email: string

  @IsString()
  @Length(5, 100)
  name: string
}
```

---

## 📋 Checklist de Setup

- [ ] Node.js 20 LTS instalado
- [ ] Docker instalado (local dev com PostgreSQL)
- [ ] NestJS CLI: `npm i -g @nestjs/cli`
- [ ] Prisma CLI: `npm i -D prisma`
- [ ] Railway account criada
- [ ] GitHub connected to Railway
- [ ] Monorepo initialized (Turborepo/Nx)
- [ ] Shared types package criado
- [ ] Backend scaffold gerado
- [ ] Mobile Expo project iniciado
- [ ] Web Next.js project iniciado

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Tech Lead + DevOps
