# Índice Master da Documentação - CorrePix

Este é o mapa de navegação centralizado para toda documentação do projeto.

---

## 📚 Navegação por Audiência

### 👔 Para Executivos / Investidores (15 min)

Leia em ordem:

1. [README.md](../../README.md) - Overview do projeto
2. [Visão Geral](../01-estrategia-produto/00-visao-geral.md) - Proposta de valor
3. [Modelo de Negócio](../01-estrategia-produto/03-modelos-negocio.md) - Unit economics e receita
4. [MVP Escopo](../06-roadmap-mvp/00-mvp-escopo.md) - Timeline e metas

**Tempo:** ~20 minutos  
**Saída:** Entendimento da oportunidade, viabilidade, plano de execução

---

### 👨‍💼 Para Product Manager / Negócio (1-2 horas)

Leia em ordem:

1. [Visão Geral](../01-estrategia-produto/00-visao-geral.md)
2. [Domínios do Sistema](../01-estrategia-produto/01-dominios-do-sistema.md) - 6 domínios principais
3. [Personas & Usuários](../01-estrategia-produto/02-personas-usuarios.md) - Quem são os usuários
4. [Modelo de Negócio](../01-estrategia-produto/03-modelos-negocio.md) - Economia
5. [MVP Escopo](../06-roadmap-mvp/00-mvp-escopo.md) - O que entra/sai
6. [Operação & Suporte](../05-operacao-suporte/00-painel-admin.md) - Features admin

**Tempo:** ~2 horas  
**Saída:** Visão completa de produto, roadmap, métricas

---

### 🏗️ Para Tech Lead / Arquiteto (2-4 horas)

Leia em ordem:

1. [Arquitetura Alto Nível](../02-arquitetura-tecnica/00-arquitetura-alto-nivel.md)
2. [Decisões Arquiteturais (ADRs)](../02-arquitetura-tecnica/01-decisoes-arquiteturais.md)
3. [Stack Tecnológica](../02-arquitetura-tecnica/02-stack-tecnologica.md) - Detalhe tech
4. [Data Model / ER](../07-data-model/00-er-diagram.md) - Schema BD
5. [Segurança & Compliance](../04-seguranca-compliance/00-security-overview.md)
6. [User Domain API](../03-especificacoes-api/00-user-domain.md) - Exemplo domínio

**Tempo:** ~3 horas  
**Saída:** Arquitetura clara, decisões, roadmap técnico

---

### 👨‍💻 Para Backend Developer (2-3 horas)

Leia em ordem:

1. [Stack Tecnológica](../02-arquitetura-tecnica/02-stack-tecnologica.md) - Setup Backend
2. [Arquitetura Alto Nível](../02-arquitetura-tecnica/00-arquitetura-alto-nivel.md) - Visão geral
3. [Data Model](../07-data-model/00-er-diagram.md) - Entities
4. [User Domain API](../03-especificacoes-api/00-user-domain.md) - Endpoints
5. [Security Overview](../04-seguranca-compliance/00-security-overview.md) - Auth, validation
6. [Domínios do Sistema](../01-estrategia-produto/01-dominios-do-sistema.md) - Negócio context

**Tempo:** ~2.5 horas  
**Saída:** Setup NestJS, estrutura módulos, primeira feature

---

### 📱 Para Mobile Developer (2-3 horas)

Leia em ordem:

1. [Stack Tecnológica](../02-arquitetura-tecnica/02-stack-tecnologica.md) - Setup Mobile
2. [Arquitetura Alto Nível](../02-arquitetura-tecnica/00-arquitetura-alto-nivel.md) - Visão geral
3. [Personas & Usuários](../01-estrategia-produto/02-personas-usuarios.md) - Jornada executor
4. [User Domain API](../03-especificacoes-api/00-user-domain.md) - Endpoints auth
5. [MVP Escopo](../06-roadmap-mvp/00-mvp-escopo.md) - Prioridades

**Tempo:** ~2 horas  
**Saída:** Setup Expo, primeira tela, API integration

---

### 🌐 Para Web Developer / Admin Panel (2 horas)

Leia em ordem:

1. [Stack Tecnológica](../02-arquitetura-tecnica/02-stack-tecnologica.md) - Setup Web
2. [Painel Admin](../05-operacao-suporte/00-painel-admin.md) - Features admin
3. [User Domain API](../03-especificacoes-api/00-user-domain.md) - Endpoints

**Tempo:** ~1.5 horas  
**Saída:** Setup Next.js, layout admin, primeira tabela

---

### 🔐 Para Security Officer (1-2 horas)

Leia em ordem:

1. [Segurança Overview](../04-seguranca-compliance/00-security-overview.md) - Completo
2. [KYC/KYB](../04-seguranca-compliance/02-kyc-kyb.md) - Verificação identidade
3. [LGPD & Privacidade](../04-seguranca-compliance/03-lgpd-privacidade.md)
4. [Anti-Fraude](../04-seguranca-compliance/04-anti-fraude.md)

**Tempo:** ~1.5 horas  
**Saída:** Compliance requirements, security checklist

---

### 🚀 Para DevOps / SRE (1.5 horas)

Leia em ordem:

1. [Stack Tecnológica](../02-arquitetura-tecnica/02-stack-tecnologica.md) - Infra section
2. [Arquitetura Alto Nível](../02-arquitetura-tecnica/00-arquitetura-alto-nivel.md) - Observabilidade
3. [Infraestrutura Cloud](../02-arquitetura-tecnica/03-infraestrutura-cloud.md) - Deployment

**Tempo:** ~1.5 horas  
**Saída:** Deploy pipeline, monitoring, runbook

---

## 🗂️ Navegação por Domínio

### 1. Estratégia & Produto

```
docs/01-estrategia-produto/
├── 00-visao-geral.md                 ⭐ Comece aqui
├── 01-dominios-do-sistema.md         Sistema arquitetura business
├── 02-personas-usuarios.md           Quem usa, como usa
└── 03-modelos-negocio.md             Economia, receita
```

### 2. Arquitetura & Tech

```
docs/02-arquitetura-tecnica/
├── 00-arquitetura-alto-nivel.md      Visão macro + fluxos
├── 01-decisoes-arquiteturais.md      ADRs (por quê cada tech)
├── 02-stack-tecnologica.md           ⭐ Detalhe por framework
└── 03-infraestrutura-cloud.md        Deploy, CI/CD, observabilidade
```

### 3. Especificações API

```
docs/03-especificacoes-api/
├── 00-user-domain.md                 ⭐ Auth, perfil, KYC
├── 01-mission-domain.md              (Próximo: Missões CRUD)
├── 02-payment-domain.md              (Próximo: Pix, wallet)
├── 03-gamification-domain.md         (Próximo: XP, badges)
├── 04-geo-urban-data-domain.md       (Próximo: Geo, heatmap)
└── 05-admin-governance-domain.md     (Próximo: Admin, moderação)
```

### 4. Segurança & Compliance

```
docs/04-seguranca-compliance/
├── 00-security-overview.md           ⭐ Tudo em um lugar
├── 01-autenticacao-autorizacao.md    JWT, RBAC, MFA
├── 02-kyc-kyb.md                     Verificação identidade
├── 03-lgpd-privacidade.md            Direitos do usuário
└── 04-anti-fraude.md                 Detecção e prevenção
```

### 5. Operação & Suporte

```
docs/05-operacao-suporte/
├── 00-painel-admin.md                Features do painel
├── 01-runbook-support.md             Procedimentos padrão
├── 02-escalation-disputes.md         Resolução de conflitos
└── 03-monitoring-alerts.md           Observabilidade
```

### 6. Roadmap & Release

```
docs/06-roadmap-mvp/
├── 00-mvp-escopo.md                  ⭐ O que entra/sai MVP
├── 01-fase-1-timeline.md             Sprint por sprint (8 sem)
└── 02-fase-2-features.md             V2+ roadmap
```

### 7. Data Model

```
docs/07-data-model/
├── 00-er-diagram.md                  ⭐ ER + todas tabelas
├── 01-tabelas-principais.md          Schema SQL detalhado
└── 02-indices-performance.md         Otimizações
```

---

## 🔍 Busca por Tópico

### Autenticação
- [User Domain](03-especificacoes-api/00-user-domain.md#-autenticação)
- [Security Overview](04-seguranca-compliance/00-security-overview.md#-autenticação--autorização)

### Missões
- [Domínios](01-estrategia-produto/01-dominios-do-sistema.md#2️⃣-domínio-missões)
- [API](03-especificacoes-api/01-mission-domain.md) (ainda não criado)

### Pagamentos
- [Domínios](01-estrategia-produto/01-dominios-do-sistema.md#3️⃣-domínio-pagamentos)
- [Modelo de Negócio](01-estrategia-produto/03-modelos-negocio.md)
- [API](03-especificacoes-api/02-payment-domain.md) (ainda não criado)

### Geolocalização
- [Domínios](01-estrategia-produto/01-dominios-do-sistema.md#5️⃣-domínio-geo--dados-urbanos)
- [Data Model](07-data-model/00-er-diagram.md#-queries-geoespaciais)
- [Stack](02-arquitetura-tecnica/02-stack-tecnologica.md#-banco-de-dados)

### Gamificação
- [Domínios](01-estrategia-produto/01-dominios-do-sistema.md#4️⃣-domínio-gamificação)
- [API](03-especificacoes-api/03-gamification-domain.md) (ainda não criado)

### Segurança
- [Security Overview](04-seguranca-compliance/00-security-overview.md) ⭐
- [KYC](04-seguranca-compliance/02-kyc-kyb.md)
- [LGPD](04-seguranca-compliance/03-lgpd-privacidade.md)
- [Anti-Fraude](04-seguranca-compliance/04-anti-fraude.md)

### Tech Stack
- [Stack Completo](02-arquitetura-tecnica/02-stack-tecnologica.md) ⭐
- [ADRs (decisões)](02-arquitetura-tecnica/01-decisoes-arquiteturais.md)

### Deployment
- [Arquitetura](02-arquitetura-tecnica/00-arquitetura-alto-nivel.md#-deployment-strategy)
- [Infraestrutura Cloud](02-arquitetura-tecnica/03-infraestrutura-cloud.md)

### Roadmap
- [MVP Escopo](06-roadmap-mvp/00-mvp-escopo.md) ⭐
- [Timeline](06-roadmap-mvp/01-fase-1-timeline.md)

---

## 🎯 Quick Links

| Necessidade | Link | Tempo |
|-----------|------|-------|
| Entender produto em 5 min | [Visão Geral](01-estrategia-produto/00-visao-geral.md) | 5 min |
| Setup backend | [Stack Tech](02-arquitetura-tecnica/02-stack-tecnologica.md) | 30 min |
| Setup mobile | [Stack Tech](02-arquitetura-tecnica/02-stack-tecnologica.md) | 30 min |
| Setup web/admin | [Stack Tech](02-arquitetura-tecnica/02-stack-tecnologica.md) | 30 min |
| Entender auth | [User Domain](03-especificacoes-api/00-user-domain.md) | 30 min |
| Entender segurança | [Security](04-seguranca-compliance/00-security-overview.md) | 1h |
| Ver dados BD | [Data Model](07-data-model/00-er-diagram.md) | 30 min |
| Entender timeline MVP | [MVP Escopo](06-roadmap-mvp/00-mvp-escopo.md) | 1h |

---

## 📝 Status de Conclusão da Documentação

```
DOCUMENTAÇÃO ESTRATÉGICA
[✅] 00-visao-geral.md
[✅] 01-dominios-do-sistema.md
[✅] 02-personas-usuarios.md
[✅] 03-modelos-negocio.md

ARQUITETURA TÉCNICA
[✅] 00-arquitetura-alto-nivel.md
[✅] 01-decisoes-arquiteturais.md
[✅] 02-stack-tecnologica.md
[⏳] 03-infraestrutura-cloud.md (esboço)

ESPECIFICAÇÕES API
[✅] 00-user-domain.md
[⏳] 01-mission-domain.md
[⏳] 02-payment-domain.md
[⏳] 03-gamification-domain.md
[⏳] 04-geo-urban-data-domain.md
[⏳] 05-admin-governance-domain.md

SEGURANÇA & COMPLIANCE
[✅] 00-security-overview.md
[⏳] 01-autenticacao-autorizacao.md
[⏳] 02-kyc-kyb.md
[⏳] 03-lgpd-privacidade.md
[⏳] 04-anti-fraude.md

OPERAÇÃO & SUPORTE
[⏳] 00-painel-admin.md
[⏳] 01-runbook-support.md
[⏳] 02-escalation-disputes.md
[⏳] 03-monitoring-alerts.md

ROADMAP
[✅] 00-mvp-escopo.md
[⏳] 01-fase-1-timeline.md
[⏳] 02-fase-2-features.md

DATA MODEL
[✅] 00-er-diagram.md
[⏳] 01-tabelas-principais.md
[⏳] 02-indices-performance.md

STATUS: 45% completo (~27/60 docs)
```

---

## 🚀 Próximos Passos

1. **Hoje:** Ler este índice + visão geral
2. **Amanhã:** Setup dev environment (backend + mobile + web)
3. **Dia 3:** Implementar auth flow (User Domain completo)
4. **Dia 4:** Implementar missions CRUD (criar, listar próximas)
5. **Dia 5:** Integrar Pix webhook (payments flow)

---

## 📞 Dúvidas?

- **Produto:** Ver [Personas](01-estrategia-produto/02-personas-usuarios.md) + [Domínios](01-estrategia-produto/01-dominios-do-sistema.md)
- **Tech:** Ver [Stack](02-arquitetura-tecnica/02-stack-tecnologica.md) + [ADRs](02-arquitetura-tecnica/01-decisoes-arquiteturais.md)
- **API:** Ver [User Domain](03-especificacoes-api/00-user-domain.md)
- **Segurança:** Ver [Security](04-seguranca-compliance/00-security-overview.md)
- **Roadmap:** Ver [MVP Escopo](06-roadmap-mvp/00-mvp-escopo.md)

---

**Última atualização:** Novembro 2025  
**Status:** 45% Documentação completa  
**Próxima revisão:** Após dia 3 do projeto
