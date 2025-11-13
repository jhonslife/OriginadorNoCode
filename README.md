# CorrePix - Plataforma de Missões Locais com Pix

## 🎯 Sobre o Projeto

**CorrePix** é um marketplace hyperlocal de microtarefas com foco em simplicidade, segurança e gamificação. Conecta executores de tarefas locais com solicitantes (pessoas, lojas, empresas e prefeituras) através de uma plataforma mobile e web.

### Proposta de Valor

- **Para Executores:** Qualquer pessoa com celular + Pix ganha dinheiro fazendo microtarefas locais
- **Para Solicitantes:** Montar um "exército" de pessoas na rua para executar missões rápidas
- **Para Cidades:** Mapear e resolver problemas urbanos em tempo real (buracos, iluminação, etc.)

**Stack:** TypeScript full-stack (React Native + Next.js + NestJS)

---

## 📚 Estrutura de Documentação

Esta documentação é organizada por **domínios e níveis de detalhe**, permitindo fácil navegação para diferentes públicos (desenvolvimento, negócio, investidores).

### 📁 Diretórios Principais

```
CorrePix/
├── docs/                                    # 📋 Documentação centralizada
│   ├── 01-estrategia-produto/              # Visão de negócio
│   ├── 02-arquitetura-tecnica/             # Decisões arquiteturais
│   ├── 03-especificacoes-api/              # Contratos e endpoints
│   ├── 04-seguranca-compliance/            # Segurança, LGPD, KYC
│   ├── 05-operacao-suporte/                # Runbooks, painel admin
│   ├── 06-roadmap-mvp/                     # Fases e releases
│   ├── 07-data-model/                      # Esquema de dados
│   └── images/                             # Diagramas e assets
│
├── projeto-root/                           # 🚀 Monorepo (será iniciado)
│   ├── apps/
│   │   ├── mobile/                         # React Native + Expo
│   │   ├── web/                            # Next.js (admin + empresas)
│   │   └── backend/                        # NestJS API
│   ├── packages/
│   │   ├── shared-types/                   # Tipos compartilhados
│   │   ├── ui-components/                  # Design system
│   │   └── utils/                          # Utilitários comuns
│   ├── infra/                              # Configurações IaC
│   └── package.json                        # Root package
│
└── README.md                               # Este arquivo
```

---

## 🎬 Como Começar

### 1️⃣ **Entenda a Visão** 
Comece por `docs/01-estrategia-produto/00-visao-geral.md`

### 2️⃣ **Estude a Arquitetura**
Consulte `docs/02-arquitetura-tecnica/00-arquitetura-alto-nivel.md`

### 3️⃣ **Explore Domínios**
Mergulhe nos domínios em `docs/03-especificacoes-api/`

### 4️⃣ **Prepare a Infra**
Siga as orientações em `docs/02-arquitetura-tecnica/02-stack-tecnologica.md`

### 5️⃣ **Implemente o MVP**
Roadmap em `docs/06-roadmap-mvp/`

---

## 👥 Públicos-Alvo da Documentação

| Público | Comece por | Próximos passos |
|---------|-----------|-----------------|
| **CEO / Investidor** | Visão Geral + Roadmap | Modelo financeiro, TAM/SAM/SOM |
| **PO / Negócio** | Domínios do Sistema | Especificações API, Roadmap detalhado |
| **Arquiteto Técnico** | Arquitetura + Stack | Data Model, Segurança, Observabilidade |
| **Dev Backend** | Stack + Especificações API | Módulos NestJS, DB Schema |
| **Dev Mobile** | Stack + Domínios | React Native setup, State management |
| **Dev Web/Admin** | Stack + Operação | Next.js setup, Painel admin |
| **DevOps/SRE** | Arquitetura + Infra | Deployment, Observabilidade, Backup |
| **Segurança** | Segurança/Compliance + LGPD | Anti-fraude, Criptografia |

---

## 🔑 Destaques Técnicos

### Full-Stack TypeScript
```
Mobile:  React Native (Expo)
Web:     Next.js 
Backend: NestJS
Types:   Compartilhados via monorepo
```

### Geolocalização & Dados Urbanos
- **PostGIS** para queries de proximidade
- **Heatmaps** de problemas públicos
- **API** aberta para imprensa/ONGs/prefeituras

### Pagamentos & Gamificação
- **Pix** com PSP integrado
- **Reputação, níveis, badges, streaks**
- **Ranking** local por bairro/cidade

### Segurança desde o MVP
- **HTTPS/TLS**, validação robusta
- **LGPD** com anonimização de dados
- **Anti-fraude** com flags automáticas

---

## 🚀 Tecnologias Principais

| Camada | Tecnologia | Versão | Motivo |
|--------|-----------|--------|--------|
| Mobile | React Native (Expo) | ^50 | Código único, rápido de iterar |
| Web | Next.js | ^14 | SSR, dashboards, mesma linguagem |
| Backend | NestJS | ^10 | Modular, validação, full TS |
| Banco | PostgreSQL + PostGIS | 15+ | Geolocalização nativa |
| Cache | Redis | ^7 | Performance, rate limiting |
| Infra | Docker + Railway/Render | - | PaaS simples para MVP |
| Auth | JWT + Twilio/Whatsapp | - | SMS para Brasil |
| Pagamentos | PSP (Pagar.me/Gerencianet) | - | Webhooks Pix confiáveis |
| Mapas | Google Maps / Mapbox | - | React Native maps |
| Push | Firebase Cloud Messaging | - | Notificações mobile |

---

## 📝 Notas Importantes

- ✅ **Documentação viva**: Atualize docs conforme aprende. Use ADRs para decisões.
- ✅ **Monorepo TS**: Compartilhe tipos entre mobile, web e backend
- ✅ **LGPD First**: Desde o MVP, implemente consentimento e direito ao esquecimento
- ✅ **Observabilidade**: Logs estruturados e alertas desde o dia 1
- ✅ **Segurança**: Rate limiting, validação de entrada, HTTPS obrigatório

---

**Última atualização:** Novembro 2025  
**Status:** MVP em definição  
**Versão da Documentação:** 1.0.0
