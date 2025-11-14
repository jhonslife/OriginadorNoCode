# 🗺️ Sprint 1 - Day 7: Geo Search Optimization - Planning

**Status:** Ready to Start  
**Objetivo:** Otimizar buscas geolocalidas com PostGIS  
**Endpoints Novos:** 0 (otimização)  
**Performance Target:** 50ms → 5ms (10x melhoria)

---

## 📋 Escopo do Day 7

### O que NÃO muda
```
✅ Endpoints da API (13 mantêm mesma interface)
✅ DTOs (SearchMissionDto continua igual)
✅ Retornos HTTP (mesma estrutura)
```

### O que MUDA
```
🔧 Implementação interna:
   - Haversine formula → PostGIS ST_DWithin()
   - Filtragem em-memory → Índices espaciais
   - Query dentro do DB → Muito mais rápido
```

---

## 🎯 Tasks do Day 7

### 1. Setup PostgreSQL PostGIS
```sql
-- Conectar como superuser
psql -U postgres -d correpix_db

-- Instalar extensões
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- Verificar
SELECT postgis_version();

-- Output esperado: POSTGIS version 3.x.x release candidate
```

**Arquivo:** Criar `scripts/init-postgis.sql`

### 2. Adicionar Coluna Geográfica ao Schema
```prisma
// Antes (prisma/schema.prisma)
model Mission {
  latitude  Float
  longitude Float
  radius    Int
}

// Depois
model Mission {
  latitude  Float
  longitude Float
  radius    Int
  geom      Unsupported("geometry")?  // PostGIS geometry type
}
```

**Comando:**
```bash
npx prisma migrate dev --name add_geom_column
```

### 3. Criar Índices Geográficos
```sql
-- Índice GIST para buscas de proximidade
CREATE INDEX idx_mission_geo ON "Mission" USING GIST (geom);

-- Índice composto (status + geo)
CREATE INDEX idx_mission_status_geo 
  ON "Mission" (status) 
  WHERE status = 'OPEN';
```

**Arquivo:** `prisma/migrations/[timestamp]_add_geo_indexes.sql`

### 4. Otimizar searchMissions() Service

#### Antes (Haversine - Dia 5-6)
```typescript
async searchMissions(dto: SearchMissionDto) {
  // Busca todos, depois filtra em JS
  const missions = await this.prisma.mission.findMany({ where });
  
  let filtered = missions;
  if (dto.latitude && dto.longitude && dto.radiusKm) {
    const radiusMeters = dto.radiusKm * 1000;
    filtered = missions.filter((m) => {
      const distance = this.calculateDistance(
        dto.latitude, dto.longitude,
        m.latitude, m.longitude
      );
      return distance <= radiusMeters;
    });
  }
  return filtered;
}
// Performance: ~50ms (N² complexity em JS)
```

#### Depois (PostGIS - Dia 7)
```typescript
async searchMissions(dto: SearchMissionDto) {
  // Filtra no banco com índices
  const where: any = { status: { not: MissionStatus.DRAFT } };
  
  if (dto.latitude && dto.longitude && dto.radiusKm) {
    // ST_DWithin usa índices automáticamente
    where: raw(`
      ST_DWithin(
        "Mission"."geom",
        ST_SetSRID(ST_MakePoint(${dto.longitude}, ${dto.latitude}), 4326),
        ${dto.radiusKm * 1000}
      )
    `)
  }
  
  // Outras filters...
  const [missions, total] = await Promise.all([...]);
  return { missions, total };
}
// Performance: ~5ms (índice GIST)
```

**Versão type-safe com Prisma Raw Query:**
```typescript
const missions = await this.prisma.$queryRaw`
  SELECT * FROM "Mission"
  WHERE status != 'DRAFT'
  AND ST_DWithin(
    geom,
    ST_SetSRID(ST_MakePoint(${dto.longitude}, ${dto.latitude}), 4326),
    ${dto.radiusKm * 1000}
  )
  ORDER BY createdAt DESC
  LIMIT ${dto.take || 20}
  OFFSET ${dto.skip || 0}
`;
```

### 5. Implementar Heatmap Analytics

#### Novo Endpoint (Futuro)
```typescript
// GET /missions/heatmap?zoom=13&bounds=-23.5,-46.6,-23.5,-46.6
// Retorna grid de densidade de missões

async getMissionHeatmap(zoom: number, bounds: GeoJSON) {
  // Agregar missões em células de 1km²
  const heatmap = await this.prisma.$queryRaw`
    SELECT 
      ST_GeoHash(geom, 6) as cell,
      COUNT(*) as count,
      AVG(budget) as avg_budget,
      ST_AsGeoJSON(ST_Centroid(ST_Collect(geom))) as center
    FROM "Mission"
    WHERE ST_Intersects(geom, ST_GeomFromGeoJSON(...))
    AND status = 'OPEN'
    GROUP BY ST_GeoHash(geom, 6)
  `;
  
  return heatmap.map(h => ({
    cell: h.cell,
    center: JSON.parse(h.center),
    intensity: h.count,
    avgBudget: h.avg_budget
  }));
}
```

### 6. Testes de Performance

#### Script de Benchmark
```bash
#!/bin/bash
# benchmark.sh

# Teste 1: Busca simples (Haversine)
time curl -X GET "http://localhost:3000/missions/search?latitude=-23.5&longitude=-46.6&radiusKm=5"

# Teste 2: Busca com mais filtros
time curl -X GET "http://localhost:3000/missions/search?category=DELIVERY&latitude=-23.5&longitude=-46.6&radiusKm=5&budgetMin=10&budgetMax=100"

# Teste 3: Heatmap (quando implementado)
time curl -X GET "http://localhost:3000/missions/heatmap?zoom=13"
```

**Resultado esperado:**
```
Antes (Haversine):  ~50-100ms
Depois (PostGIS):   ~5-10ms
Melhoria:           10x mais rápido
```

### 7. Atualizar Documentação

**Arquivo:** `docs/GEO_OPTIMIZATION_DAY_7.md`
- Explicar mudanças
- Performance comparisons
- Exemplos de query PostGIS
- Troubleshooting

---

## 🔧 Arquivos a Modificar

```
prisma/
  └── schema.prisma
      - Adicionar coluna "geom" ao Mission
      - Adicionar migration
      
src/modules/missions/
  └── missions.service.ts
      - Atualizar searchMissions() para PostGIS
      - Remover Haversine (ou manter como fallback)
      - Adicionar getMissionHeatmap() [futuro]
      - Atualizar calculateDistance() comments

scripts/
  └── init-postgis.sql [NEW]
      - Criar extensões
      - Criar índices

docs/
  └── GEO_OPTIMIZATION_DAY_7.md [NEW]
      - Technical details
      - Migration guide
      - Performance metrics
```

---

## 🚀 Sequência de Execução

### Pré-requisitos
```bash
# 1. PostgreSQL rodando localmente
psql --version

# 2. Banco criado
psql -l | grep correpix_db

# 3. Backend compilado
cd apps/backend && npm run build
```

### Execução
```bash
# 1. Setup PostGIS
psql -U user -d correpix_db -f scripts/init-postgis.sql

# 2. Atualizar schema
vi prisma/schema.prisma
# Adicionar coluna geom

# 3. Gerar migration
npx prisma migrate dev --name add_mission_geom

# 4. Aplicar migration
# (automático no comando acima)

# 5. Criar índices
psql -U user -d correpix_db -f prisma/migrations/[timestamp]_add_geo_indexes.sql

# 6. Atualizar código
# Editar missions.service.ts - searchMissions()

# 7. Compilar
npm run build

# 8. Testar
npm run start:dev
# Testar endpoint /missions/search com geo
```

---

## 📊 Comparação Antes vs Depois

| Aspecto | Antes (Haversine) | Depois (PostGIS) |
|---------|-------------------|-----------------|
| **Localização** | JavaScript | PostgreSQL |
| **Índices** | Não | GIST/BRIN |
| **Query Time** | 50-100ms | 5-10ms |
| **Escalabilidade** | O(n) | O(log n) |
| **Banco de Dados** | SQLite/MySQL | PostgreSQL Only |
| **Características** | Básica | Completa (geometry) |
| **Próximos passos** | Heatmap | Clustering |

---

## 💡 Otimizações Futuras (Sprint 2+)

### Imediato (Após Day 7)
```
1. Cache de queries com Redis
   - Cache por zona (lat/lon grid)
   - TTL: 5 minutos
   
2. Pagination optimization
   - Cursor-based (não offset)
   - Mais eficiente em grandes datasets
```

### Médio termo
```
1. Geohash para agrupamento
   - Clustering automático
   - Heatmap em tempo real
   
2. Reverse geocoding
   - Endereço → Coordenadas
   - Integração com Google Maps
```

### Longo termo
```
1. Real-time updates
   - WebSocket para mudanças de missão
   - Notificação de novas proximidades
   
2. Machine learning
   - Recomendação de missões
   - Previsão de demanda
```

---

## ✅ Success Criteria

```
Compilação
  [_] npm run build → 0 errors
  [_] npm run start:dev → OK

PostGIS
  [_] Extension criada
  [_] Índices criados
  [_] Schema migrado

API
  [_] GET /missions/search funciona
  [_] Geo-filtering retorna resultados corretos
  [_] Response time < 10ms

Performance
  [_] Benchmark antes: ~50ms
  [_] Benchmark depois: ~5ms
  [_] Melhoria: > 5x

Documentação
  [_] GEO_OPTIMIZATION_DAY_7.md criado
  [_] Exemplos PostGIS inclusos
  [_] Performance metrics documentados
```

---

## 📚 Referências PostGIS

```sql
-- Básico
ST_MakePoint(lon, lat)           -- Criar ponto
ST_SetSRID(geom, 4326)           -- EPSG 4326 (WGS84)
ST_DWithin(geom1, geom2, dist)  -- Distância
ST_Distance(geom1, geom2)        -- Calcular distância

-- Avançado
ST_GeoHash(geom, precision)      -- Geohash
ST_Centroid(geom)                -- Centro
ST_Collect(geom)                 -- Agregar
ST_AsGeoJSON(geom)               -- Converter para JSON
ST_Intersects(geom1, geom2)      -- Interseção

-- Índices
CREATE INDEX idx_geo USING GIST (geom);
CREATE INDEX idx_geo USING BRIN (geom);
```

---

## 📝 Documentação a Criar

```
Arquivo: docs/GEO_OPTIMIZATION_DAY_7.md

Seções:
1. O que é PostGIS?
2. Instalação e setup
3. Migração do schema
4. Otimização de queries
5. Performance benchmarks
6. Troubleshooting
7. Próximos passos (Heatmap)
8. Referências
```

---

## 🎯 Próximo Passo (Sprint 2)

Após completar Day 7:
```
Sprint 2: Payment Integration (Pix)
  - 8-10 endpoints
  - Integração com Banco Central
  - Webhook handling
  - Transações seguras
```

---

**Status:** Planejado ✅  
**Pronto para:** Day 7 Implementation  
**Tempo Estimado:** 4-5 horas  
**Dependências:** PostgreSQL + PostGIS + Prisma

🚀 **Próximo: Começar Day 7 quando estiver pronto!**
