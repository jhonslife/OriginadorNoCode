# 🐳 Docker & Infraestrutura

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Visão Geral

Guia de containerização e deploy da aplicação CorrePix.

---

## 🏗️ Docker Compose - Desenvolvimento Local

**Arquivo:** `docker-compose.yml`

```yaml
version: '3.9'

services:
  # ============================================
  # PostgreSQL Database
  # ============================================
  postgres:
    image: postgis/postgis:15-3.3
    container_name: correpix_postgres
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: ${DB_USER:-correpix}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-dev_password_123}
      POSTGRES_DB: ${DB_NAME:-correpix_dev}
      POSTGRES_INITDB_ARGS: "-c shared_preload_libraries=pg_stat_statements"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infra/db/init-db.sql:/docker-entrypoint-initdb.d/01-init.sql
      - ./infra/db/migrations:/migrations
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-correpix}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - correpix-net

  # ============================================
  # Redis Cache
  # ============================================
  redis:
    image: redis:7.0-alpine
    container_name: correpix_redis
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - correpix-net

  # ============================================
  # Backend API (NestJS)
  # ============================================
  backend:
    build:
      context: ./apps/backend
      dockerfile: Dockerfile.dev
    container_name: correpix_backend
    ports:
      - "3000:3000"
      - "9229:9229"                 # Debug port
    environment:
      NODE_ENV: development
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER:-correpix}
      DB_PASSWORD: ${DB_PASSWORD:-dev_password_123}
      DB_NAME: ${DB_NAME:-correpix_dev}
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET:-dev-secret-key-change-in-prod}
      JWT_EXPIRATION: 24h
      PAGAR_ME_API_KEY: ${PAGAR_ME_API_KEY:---}
      FIREBASE_CONFIG: ${FIREBASE_CONFIG:---}
    volumes:
      - ./apps/backend/src:/app/src
      - /app/node_modules
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    networks:
      - correpix-net
    command: npm run dev

  # ============================================
  # Web Admin (Next.js)
  # ============================================
  web:
    build:
      context: ./apps/web
      dockerfile: Dockerfile.dev
    container_name: correpix_web
    ports:
      - "3001:3000"
    environment:
      NODE_ENV: development
      NEXT_PUBLIC_API_URL: http://localhost:3000/api
      NEXT_PUBLIC_APP_URL: http://localhost:3001
    volumes:
      - ./apps/web/src:/app/src
      - ./apps/web/pages:/app/pages
      - /app/node_modules
    depends_on:
      - backend
    networks:
      - correpix-net
    command: npm run dev

  # ============================================
  # Adminer (DB Client)
  # ============================================
  adminer:
    image: adminer:latest
    container_name: correpix_adminer
    ports:
      - "8080:8080"
    environment:
      ADMINER_DEFAULT_SERVER: postgres
    depends_on:
      - postgres
    networks:
      - correpix-net

volumes:
  postgres_data:
  redis_data:

networks:
  correpix-net:
    driver: bridge
```

---

## 🚀 Backend Dockerfile (Development)

**Arquivo:** `apps/backend/Dockerfile.dev`

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY src ./src

# Expose ports
EXPOSE 3000 9229

# Start dev server with hot reload
CMD ["npm", "run", "dev"]
```

---

## 🎨 Web Dockerfile (Development)

**Arquivo:** `apps/web/Dockerfile.dev`

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY next.config.js ./
COPY tsconfig.json ./

RUN npm ci

COPY src ./src
COPY pages ./pages
COPY public ./public

EXPOSE 3000

CMD ["npm", "run", "dev"]
```

---

## 📱 Backend Dockerfile (Production)

**Arquivo:** `apps/backend/Dockerfile`

```dockerfile
# ============================================
# Build Stage
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

RUN npm ci

COPY src ./src

# Build NestJS app
RUN npm run build

# ============================================
# Runtime Stage
# ============================================
FROM node:20-alpine

WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy built app
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Run application
CMD ["node", "dist/main.js"]
```

---

## 🗄️ Database Initialization

**Arquivo:** `infra/db/init-db.sql`

```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create schemas
CREATE SCHEMA IF NOT EXISTS public;
CREATE SCHEMA IF NOT EXISTS audit;

-- UUID type
CREATE OR REPLACE FUNCTION uuid_generate_v4()
RETURNS uuid AS 'uuid-ossp', 'uuid_generate_v4'
LANGUAGE c IMMUTABLE STRICT PARALLEL SAFE;
```

---

## 🔄 CI/CD Pipeline (GitHub Actions)

**Arquivo:** `.github/workflows/ci-cd.yml`

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ============================================
  # Lint & Format Check
  # ============================================
  lint:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [20.x]
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run lint
        run: npm run lint

      - name: Check formatting
        run: npm run format:check

  # ============================================
  # Backend Tests
  # ============================================
  backend-test:
    runs-on: ubuntu-latest
    needs: lint
    services:
      postgres:
        image: postgis/postgis:15-3.3
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: correpix_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20.x
          cache: 'npm'

      - name: Install dependencies
        run: npm ci
        working-directory: ./apps/backend

      - name: Run tests
        run: npm run test:cov
        working-directory: ./apps/backend
        env:
          DB_HOST: localhost
          DB_PORT: 5432
          DB_USER: test
          DB_PASSWORD: test
          DB_NAME: correpix_test

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./apps/backend/coverage/coverage-final.json
          flags: backend

  # ============================================
  # Build Docker Images
  # ============================================
  build:
    runs-on: ubuntu-latest
    needs: [lint, backend-test]
    if: github.event_name == 'push'
    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2

      - name: Log in to Container Registry
        uses: docker/login-action@v2
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      # Build Backend
      - name: Build and push backend image
        uses: docker/build-push-action@v4
        with:
          context: ./apps/backend
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/backend:${{ github.sha }}
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/backend:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

      # Build Web
      - name: Build and push web image
        uses: docker/build-push-action@v4
        with:
          context: ./apps/web
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/web:${{ github.sha }}
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/web:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ============================================
  # Deploy to Staging
  # ============================================
  deploy-staging:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop' && github.event_name == 'push'
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to staging
        env:
          STAGING_HOST: ${{ secrets.STAGING_HOST }}
          STAGING_USER: ${{ secrets.STAGING_USER }}
          STAGING_KEY: ${{ secrets.STAGING_KEY }}
        run: |
          mkdir -p ~/.ssh
          echo "$STAGING_KEY" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          ssh-keyscan -H $STAGING_HOST >> ~/.ssh/known_hosts
          
          ssh $STAGING_USER@$STAGING_HOST << 'EOF'
            cd /app/correpix
            git pull origin develop
            docker-compose -f docker-compose.staging.yml pull
            docker-compose -f docker-compose.staging.yml up -d
            docker-compose exec -T backend npm run db:migrate
          EOF

  # ============================================
  # Deploy to Production
  # ============================================
  deploy-production:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    environment: production
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to production
        env:
          PROD_HOST: ${{ secrets.PROD_HOST }}
          PROD_USER: ${{ secrets.PROD_USER }}
          PROD_KEY: ${{ secrets.PROD_KEY }}
        run: |
          mkdir -p ~/.ssh
          echo "$PROD_KEY" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          ssh-keyscan -H $PROD_HOST >> ~/.ssh/known_hosts
          
          ssh $PROD_USER@$PROD_HOST << 'EOF'
            cd /app/correpix
            git pull origin main
            docker-compose -f docker-compose.production.yml pull
            docker-compose -f docker-compose.production.yml up -d
            docker-compose exec -T backend npm run db:migrate
          EOF
```

---

## 📝 .env.example

```env
# ============================================
# Database
# ============================================
DB_HOST=postgres
DB_PORT=5432
DB_USER=correpix
DB_PASSWORD=your_secure_password_here
DB_NAME=correpix_dev

# ============================================
# Redis
# ============================================
REDIS_URL=redis://redis:6379

# ============================================
# JWT
# ============================================
JWT_SECRET=your_jwt_secret_key_change_in_prod
JWT_EXPIRATION=24h

# ============================================
# Pagar.me (Pix)
# ============================================
PAGAR_ME_API_KEY=sk_your_key_here
PAGAR_ME_ENCRYPTION_KEY=your_encryption_key

# ============================================
# Firebase
# ============================================
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_email@appspot.gserviceaccount.com

# ============================================
# Twilio (SMS)
# ============================================
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+5511987654321

# ============================================
# Application
# ============================================
NODE_ENV=development
APP_PORT=3000
APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# ============================================
# Logging
# ============================================
LOG_LEVEL=debug
```

---

## 🚀 Comandos Úteis

### Desenvolvimento Local

```bash
# Iniciar ambiente local
docker-compose up -d

# Logs do backend
docker-compose logs -f backend

# Acessar shell do backend
docker-compose exec backend sh

# Rodar migrations
docker-compose exec backend npm run db:migrate

# Parar ambiente
docker-compose down

# Limpar tudo (volumes, imagens)
docker-compose down -v
```

### Deploy

```bash
# Build imagens para staging
docker build -t correpix/backend:staging ./apps/backend
docker build -t correpix/web:staging ./apps/web

# Push para registry
docker push correpix/backend:staging
docker push correpix/web:staging
```

---

## 🔐 Segurança

- Secrets em `.env` (não fazer commit)
- GitHub Secrets para CI/CD
- HTTPS obrigatório em produção
- Rate limiting em todos endpoints
- Input validation
- SQL injection prevention (ORM)
- CORS configurado

---

## 📊 Monitoramento

Considerar adicionar em V2:
- Prometheus + Grafana
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Sentry para error tracking
- New Relic ou DataDog

---

**Próxima Leitura:**
- [Runbooks Operacionais](../05-operacao-suporte/00-runbooks.md)
