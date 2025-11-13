# 🗺️ Especificações API - Geo/Urban Data Domain

**Versão:** 1.0.0  
**Status:** MVP  
**Última Atualização:** Novembro 2025

---

## 📋 Visão Geral

O **Geo/Urban Data Domain** gerencia geolocalização, mapas de calor, análise de dados urbanos e heatmaps de atividade.

**Responsabilidades:**
- Heatmaps de missões por localização
- Análise de demanda geográfica
- Dados urbanos (pontos de interesse, sazonalidade)
- Geo-fencing (alertas por área)
- Análise de regiões

**Objetivo:** Insights para solicitantes, análise de mercado, otimização de supply

---

## 🔑 Entidades Principais

### HeatmapCell
```typescript
interface HeatmapCell {
  id: UUID
  
  // Grid (H3 Hexagonal Indexing)
  h3Index: string                    // "89283472bffffff"
  latitude: number
  longitude: number
  resolution: number                 // 0-15 (quanto menor, mais zoom)
  
  // Dados
  totalMissions: number
  completedMissions: number
  activeMissionsNow: number
  
  // Temporal
  peakHour: number                   // 0-23
  peakDay: string                    // MON, TUE, etc
  
  // Trending
  trend: "up" | "stable" | "down"    // comparado ao período anterior
  growthPercent: number
  
  lastUpdatedAt: ISO8601DateTime
}

interface CityMetrics {
  id: UUID
  cityCode: string
  cityName: string
  state: string
  
  // Cobertura
  totalExecutors: number
  activeExecutorsToday: number
  totalRequests: number
  
  // Atividade
  missionsCompletedToday: number
  missionsCompletedWeek: number
  missionsCompletedMonth: number
  
  // Saúde
  averageCompletionRate: number
  averageRating: number
  medianTimeToComplete: number       // minutos
  
  // Econômico
  totalValueProcessedToday: number   // centavos
  totalValueProcessedMonth: number
  averageRewardPerMission: number
  
  // Demanda
  demandLevel: "low" | "medium" | "high" | "critical"
  peakHours: number[]
  
  updatedAt: ISO8601DateTime
}

interface UrbanDataPoint {
  id: UUID
  
  // Tipo
  type: UrbanDataType                // poi, event, hazard, etc
  
  // Localização
  latitude: number
  longitude: number
  address: string
  city: string
  
  // Dados
  name: string
  description: string
  relevance: number                  // 0-100 (quão útil é)
  
  // Temporal
  createdAt: ISO8601DateTime
  expiresAt: ISO8601DateTime         // Para eventos sazonais
}

enum UrbanDataType {
  poi = "poi",                       // Ponto de interesse
  event = "event",                   // Evento urbano
  hazard = "hazard",                 // Risco (construção, etc)
  opportunity = "opportunity",       // Oportunidade (feira, etc)
  infrastructure = "infrastructure"  // Infraestrutura
}
```

---

## 🔗 Endpoints

### 1. GET /geo/heatmap
**Obter heatmap de missões por localização**

```http
GET /api/v1/geo/heatmap?latitude=-23.5505&longitude=-46.6333&zoom=8&period=week
Authorization: Bearer {token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `latitude` | float | Centro do mapa |
| `longitude` | float | Centro do mapa |
| `zoom` | int | Nível de zoom H3 (6-12) |
| `period` | string | today, week, month, all_time |

**Response 200:**
```json
{
  "zoom": 8,
  "period": "week",
  "center": {
    "latitude": -23.5505,
    "longitude": -46.6333
  },
  "cells": [
    {
      "h3Index": "89283472bffffff",
      "latitude": -23.550,
      "longitude": -46.633,
      "totalMissions": 42,
      "completedMissions": 39,
      "activeMissionsNow": 3,
      "intensity": 0.85,                // 0-1 para colorir no mapa
      "trend": "up",
      "growthPercent": 12
    },
    {
      "h3Index": "89283473bffffff",
      "latitude": -23.560,
      "longitude": -46.640,
      "totalMissions": 28,
      "completedMissions": 25,
      "intensity": 0.61
    }
  ]
}
```

**Front-end:** Usar com biblioteca de mapas (Google Maps, Mapbox)
- Verde → Baixa atividade
- Amarelo → Média atividade
- Vermelho → Alta atividade
- Preto/Cinza → Crítico (muita demanda)

---

### 2. GET /geo/cities
**Listar cidades com atividade**

```http
GET /api/v1/geo/cities?sort=-demandLevel&limit=50
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "total": 15,
  "cities": [
    {
      "id": "city-uuid",
      "name": "São Paulo",
      "state": "SP",
      "latitude": -23.5505,
      "longitude": -46.6333,
      "executors": {
        "total": 342,
        "activeToday": 87,
        "activeWeek": 156
      },
      "missionsCompletedToday": 234,
      "missionsCompletedWeek": 1205,
      "missionsCompletedMonth": 5432,
      "averageCompletionRate": 0.94,
      "averageRating": 4.6,
      "demandLevel": "high",
      "totalValueProcessed": {
        "today": 125000,               // R$ 1.250
        "week": 542000,
        "month": 2105000
      },
      "peakHours": [12, 13, 14, 18, 19, 20]
    },
    {
      "name": "Rio de Janeiro",
      "state": "RJ",
      "demandLevel": "medium"
    }
  ]
}
```

---

### 3. GET /geo/cities/{cityId}/metrics
**Métricas detalhadas de uma cidade**

```http
GET /api/v1/geo/cities/city-uuid/metrics?period=week
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "cityId": "city-uuid",
  "cityName": "São Paulo",
  "period": "week",
  "metrics": {
    "executorsTotal": 342,
    "executorsActiveToday": 87,
    "executorsNewThisWeek": 12,
    "missionsCompleted": 1205,
    "missionsRejected": 45,
    "completionRate": 0.964,
    "averageRating": 4.62,
    "medianTimeToComplete": 68,      // minutos
    "totalValueProcessed": 542000,   // centavos
    "averageRewardPerMission": 450,  // centavos
    "topCategories": [
      {
        "category": "task",
        "count": 567,
        "percentage": 47
      },
      {
        "category": "delivery",
        "count": 421,
        "percentage": 35
      }
    ],
    "peakHours": [12, 13, 14, 18, 19, 20],
    "demandTrend": "up",
    "growthWeekOnWeek": 0.12
  }
}
```

---

### 4. GET /geo/heatmap-animated
**Heatmap animado (últimas 24 horas)**

```http
GET /api/v1/geo/heatmap-animated?latitude=-23.5505&longitude=-46.6333&zoom=9
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "zoom": 9,
  "frames": [
    {
      "hour": 0,
      "timestamp": "2025-11-13T00:00:00Z",
      "cells": [...]        // Mesmo formato de /heatmap
    },
    {
      "hour": 1,
      "timestamp": "2025-11-13T01:00:00Z",
      "cells": [...]
    }
  ]
}
```

---

### 5. GET /geo/demand-forecast
**Previsão de demanda (próximas 7 dias)**

```http
GET /api/v1/geo/demand-forecast?latitude=-23.5505&longitude=-46.6333&radius=5000
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "forecast": [
    {
      "date": "2025-11-13",
      "dayOfWeek": "Thursday",
      "demandLevel": "high",
      "estimatedMissionsCount": 342,
      "bestHours": [12, 13, 18, 19, 20],
      "confidence": 0.92
    },
    {
      "date": "2025-11-14",
      "dayOfWeek": "Friday",
      "demandLevel": "critical",
      "estimatedMissionsCount": 512,
      "bestHours": [11, 12, 13, 17, 18, 19, 20],
      "confidence": 0.88
    }
  ]
}
```

---

### 6. GET /geo/urban-data
**Obter dados urbanos (POIs, eventos, etc)**

```http
GET /api/v1/geo/urban-data?latitude=-23.5505&longitude=-46.6333&radius=5000&type=event,poi&active=true
Authorization: Bearer {token}
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `latitude` | float | Centro |
| `longitude` | float | Centro |
| `radius` | int | Raio em metros |
| `type` | string | poi, event, hazard, opportunity |
| `active` | bool | Apenas dados ativos |

**Response 200:**
```json
{
  "total": 23,
  "data": [
    {
      "id": "data-uuid",
      "type": "event",
      "name": "Feira de Saúde - Av. Paulista",
      "description": "Distribuição de folders sobre saúde e prevenção",
      "latitude": -23.5505,
      "longitude": -46.6333,
      "address": "Avenida Paulista, 1000",
      "relevance": 85,
      "potentialMissions": 15,         // Missões que poderiam surgir
      "date": "2025-11-15T09:00:00Z",
      "expiresAt": "2025-11-15T18:00:00Z"
    },
    {
      "type": "poi",
      "name": "Shoppoing Center X",
      "relevance": 60,
      "potentialMissions": 8
    }
  ]
}
```

---

### 7. POST /geo/urban-data (INTERNAL)
**Criar dado urbano (por admin ou integração)**

```http
POST /api/v1/geo/urban-data
Content-Type: application/json
Authorization: Bearer {admin-token}

{
  "type": "event",
  "name": "Limpeza de Praia",
  "description": "Necessário pessoal para limpeza de praia",
  "latitude": -23.8050,
  "longitude": -46.3941,
  "address": "Praia Grande, São Paulo",
  "relevance": 90,
  "startDate": "2025-11-15T08:00:00Z",
  "endDate": "2025-11-15T17:00:00Z"
}
```

**Response 201:** Dado criado

---

### 8. GET /geo/supply-demand
**Análise Supply vs Demand**

```http
GET /api/v1/geo/supply-demand?latitude=-23.5505&longitude=-46.6333&radius=5000
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "location": "São Paulo",
  "analysis": {
    "supplyScore": 75,                // Quantos executores disponíveis (0-100)
    "demandScore": 85,                // Quantas missões (0-100)
    "ratio": 0.88,                    // demand/supply
    "status": "balanced",             // balanced, shortage, surplus
    "recommendation": "Boa oportunidade de ganho. Executores podem estar concentrados em outras áreas"
  },
  "details": {
    "executorsAvailable": 87,
    "missionsAvailable": 53,
    "executorsExpected24h": 120,
    "missionsExpected24h": 200
  }
}
```

---

### 9. GET /geo/hotspots
**Zonas com mais atividade (hotspots)**

```http
GET /api/v1/geo/hotspots?limit=10&period=week
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "period": "week",
  "hotspots": [
    {
      "id": "hotspot-uuid",
      "name": "Av. Paulista",
      "center": {
        "latitude": -23.5505,
        "longitude": -46.6333
      },
      "radius": 500,
      "missionsCount": 245,
      "intensity": 0.92,
      "averageRating": 4.7,
      "topCategories": ["task", "delivery"],
      "bestTime": "12:00-14:00"
    }
  ]
}
```

---

### 10. GET /geo/coverage
**Cobertura geográfica (quais cidades/regiões temos)**

```http
GET /api/v1/geo/coverage
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "states": [
    {
      "state": "SP",
      "coverage": 0.85,               // % de cobertura no estado
      "cities": 8,
      "totalExecutors": 1250
    },
    {
      "state": "RJ",
      "coverage": 0.60,
      "cities": 3,
      "totalExecutors": 320
    }
  ]
}
```

---

## 🔐 Permissões (RBAC)

| Ação | Executor | Solicitante | Admin |
|------|----------|-------------|-------|
| GET /geo/heatmap | ✅ | ✅ | ✅ |
| GET /geo/cities | ✅ | ✅ | ✅ |
| GET /geo/cities/{id}/metrics | ✅ | ✅ | ✅ |
| GET /geo/demand-forecast | ✅ | ✅ | ✅ |
| GET /geo/urban-data | ✅ | ✅ | ✅ |
| POST /geo/urban-data | ❌ | ❌ | ✅ |
| GET /geo/supply-demand | ✅ | ✅ | ✅ |
| GET /geo/hotspots | ✅ | ✅ | ✅ |

---

## 📊 Rate Limiting

```
GET /geo/*: 200 req/min por IP
POST /geo/urban-data: 10 req/min (admin)
```

---

## 📈 Cálculo de Demanda

```
demandScore = (
  (activeMissions / maxCapacity) * 50 +
  (trend == "up" ? 20 : 0) +
  (recentRating * 30 / 5)
)
```

---

## 💡 Implementação Crítica

### Geolocalização com PostGIS
```sql
-- Heatmap query (exemplo)
SELECT 
  h3_lat_lng_to_cell(geography_point.lat, geography_point.lng, 8) as h3_index,
  COUNT(*) as total_missions,
  AVG(rating) as avg_rating
FROM missions m
WHERE ST_DWithin(
  m.location::geography,
  ST_SetSRID(ST_MakePoint($lng, $lat), 4326)::geography,
  $radius
)
AND m.created_at >= NOW() - INTERVAL '7 days'
GROUP BY h3_index
ORDER BY total_missions DESC;
```

### H3 Hexagonal Indexing
- Usar biblioteca `h3-js` para conversão de lat/lng
- Resoluções: 6 (país), 8 (cidade), 10 (bairro), 12 (rua)
- Cache Redis por H3 index

### Cache Strategy
```
Redis:
- heatmap:{zoom}:{period} → 1h TTL
- city:metrics:{cityId}:{period} → 30min TTL
- hotspots:{period} → 2h TTL
- demand_forecast:{lat}:{lng} → 6h TTL
```

---

## 🔄 Fluxos Principais

### Fluxo 1: Atualizar Heatmap
```
1. Cada missão completada → gera evento
2. Event stream processa em tempo real
3. Atualiza H3 cells afetadas no Redis
4. A cada 10 min, persiste BD
5. Frontend faz polling a cada 5 min
```

---

## 📚 Relações com Outros Domínios

- **Mission Domain:** Localização das missões
- **User Domain:** Localização dos executores
- **Admin Domain:** Análise e reports

---

**Próxima Leitura:**
- [Admin Domain](05-admin-domain.md) - Moderar, disputes, reports
