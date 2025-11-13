# Visão Geral - CorrePix

## 📌 O Que É

**CorrePix** é um marketplace hyperlocal de microtarefas que utiliza **geolocalização** + **Pix** + **gamificação** para conectar pessoas que querem ganhar dinheiro rápido com pessoas/empresas/prefeituras que precisam executar tarefas locais.

---

## 🎯 Proposta de Valor (Value Proposition)

### Para o **Executor** (Usuário que faz tarefas)
- ✅ Ganha dinheiro **ao seu próprio ritmo** (sem vínculo)
- ✅ Tarefas **perto de casa** (geolocalização)
- ✅ Pagamento **instantâneo via Pix**
- ✅ Gamificação (nível, badges, ranking) = motivação
- ✅ Sem burocracia: só telefone + CPF + chave Pix

### Para o **Solicitante** (Pessoa/Empresa/Prefeitura que cria tarefa)
- ✅ Exército de pessoas na rua **sob demanda**
- ✅ Controle de custo (paga conforme entrega)
- ✅ Tarefas executadas em **minutos/horas** vs dias
- ✅ Evidências em tempo real (fotos, geotag)
- ✅ Marketplace com confiança (reputação, disputas)

### Para a **Cidade** (Imprensa, ONG, Prefeitura)
- ✅ Mapa de calor de problemas urbanos em tempo real
- ✅ Crowdsourcing de dados públicos
- ✅ Visibilidade de ações cívicas (buraco, iluminação, lixo)
- ✅ Dashboard aberto para análise

---

## 💡 Casos de Uso Principais (MVP)

### Execução de Tarefas

| Tipo | Exemplos | Quem Cria | Características |
|------|----------|----------|-----------------|
| **Presenciais** | Buscar/levar pacote, fila, cartório, reparo básico | Pessoa, Loja | Requer geolocalização, foto/assinatura |
| **Digitais** | Pesquisa, teste de app, avaliação de campanha | Empresa | Remoto, foto de prova (screenshot) |
| **Cívicas** | Relatar buraco, iluminação, lixo | Prefeitura, ONG, Cidadão | Geotag obrigatório, foto comprobatória |

### Fluxo Típico

1. **Solicitante cria missão**
   - Título, descrição, valor (R$ 10-100 MVP)
   - Localização / raio

2. **Executor vê** (home feed, busca por proximidade)
   - Aceita a missão

3. **Executor executa**
   - Tira foto, faz comprovante, marca concluída

4. **Solicitante aprova** (ou rejeita com motivo)
   - Aprova evidência

5. **Pagamento saí**
   - Executor recebe via Pix
   - Ganha XP/reputação

---

## 🏆 Diferenciais

| Fator | Por quê |
|-------|--------|
| **Geo + Pix + Mobile** | Combinação única no Brasil (ainda em 2025) |
| **Sem burocracia** | Onboarding em < 2 min (telefone + CPF + Pix) |
| **Gamificação nativa** | Não é extra, é o core (motivação) |
| **Dados urbanos abertos** | Valor social + PR + parcerias públicas |
| **Escalabilidade horizontal** | Quanto mais executores, mais tarefas possíveis |

---

## 📊 Modelo de Negócio (Simplificado - MVP)

### Receita
- **Taxa da plataforma:** 10-15% por transação
  - Ex: Missão de R$ 100 → Executor recebe R$ 85-90

### Custos
- Cloud (DB, API, Redis): ~$500/mês MVP
- Payment gateway (Pagar.me/Gerencianet): ~2-3% por transação
- Push notifications: gratuito (FCM)
- Suporte: time pequeno (1-2 pessoas)

### Unit Economics (Hipotético)
- **Ticket médio por missão:** R$ 50
- **Taxa plataforma:** 12% = R$ 6
- **Custo PSP:** 2.5% = R$ 1.25
- **Margem bruta:** R$ 4.75

---

## 📈 Métricas de Sucesso (MVP)

| Métrica | Meta | Horizonte |
|---------|------|-----------|
| **Usuários cadastrados** | 1.000 | 3 meses |
| **Executores ativos** | 300 | 3 meses |
| **Solicitantes** | 50 | 3 meses |
| **Missões/dia** | 100 | 3 meses |
| **GMV (volume)** | R$ 5.000/dia | 3 meses |
| **NPS (Net Promoter Score)** | +30 | 3 meses |
| **Taxa conclusão** | >90% | 3 meses |

---

## 🌍 Visão de Expansão (Fase 2+)

### Mercados
- MVP: **São Paulo, Rio de Janeiro** (maior densidade)
- V2: Cidades médias (100k+ habitantes)
- V3: Brasil todo

### Features
- Missões corporativas (call center, pesquisa de mercado)
- Programas de fidelidade (desconto em parceiros)
- Integração com transportadoras (Loggi, Moto Boy)
- API para SaaS (seu app, nossa plataforma)

### Negócios
- **B2B2C:** Franchising de painel para empresas
- **B2G:** Contrato com prefeituras para dados urbanos
- **Ads:** Anúncios de missões patrocinadas

---

## 🔐 Segurança & Confiança (MVP)

- ✅ **KYC leve:** CPF + selfie (v1 manual, v2 provider)
- ✅ **Reputação:** 1-5 estrelas, cancelamentos, disputas
- ✅ **Escrow:** Valor travado até aprovação
- ✅ **LGPD:** Consentimento explícito, direito ao esquecimento
- ✅ **Anti-fraude:** Flags automáticas (muitos cancelamentos, etc.)

---

## 🚀 Timeline Executiva

| Fase | Sprint | Duração | Status |
|------|--------|---------|--------|
| **MVP (Fase 1)** | 1-4 | 8 semanas | Em planejamento |
| **KYC Completo + Gamificação Avançada** | 5-8 | 8 semanas | Roadmap |
| **Dados Urbanos + Painel Público** | 9-12 | 8 semanas | Roadmap |
| **ML + API Pública + Expansão** | 13+ | Contínuo | Roadmap |

---

## 🎓 Stack (Executivo)

- **Mobile:** React Native (1 código, iOS+Android)
- **Web:** Next.js (admin + painel empresas/prefeituras)
- **Backend:** NestJS (modular, TypeScript)
- **DB:** PostgreSQL + PostGIS (geo nativa)
- **Cache:** Redis (performance)
- **Infra:** Railway/Render (PaaS simples)
- **Pagamentos:** Pagar.me ou Gerencianet (webhooks Pix)

---

## 📋 Próximos Passos

1. ✅ Finalize spec de produto (este doc)
2. ⬜ Validar com 5-10 possíveis executores
3. ⬜ Validar com 2-3 potenciais solicitantes
4. ⬜ Iniciar MVP desenvolvimento (8 semanas)
5. ⬜ Alpha testing com grupo restrito
6. ⬜ Beta público + iteração rápida

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** Product
