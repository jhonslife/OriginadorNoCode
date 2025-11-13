# Modelo de Negócio - CorrePix

## 💰 Unit Economics

### Por Missão (Exemplo)

```
Executor executa missão de R$ 100

┌────────────────────────────────────┐
│ RECEITA                            │
├────────────────────────────────────┤
│ Preço da missão (solicitante paga) │ R$ 100,00
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ CUSTOS DIRETOS                     │
├────────────────────────────────────┤
│ PSP fee (Pagar.me, 2.5%)          │ (R$ 2,50)
│ Pix Saque fee (0.5%)              │ (R$ 0,50)
│ ─────────────────────────────────  │
│ Total custos diretos              │ (R$ 3,00)
├────────────────────────────────────┤
│ Bruto antes de taxa               │ R$ 97,00
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ TAXA PLATAFORMA                    │
├────────────────────────────────────┤
│ Taxa CorrePix (12% do bruto)       │ (R$ 12,00)
│ Executor recebe                    │ R$ 85,00
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ RESULTADO (CorrePix)               │
├────────────────────────────────────┤
│ Taxa plataforma                    │ R$ 12,00
│ Menos custos diretos               │ (R$ 3,00)
│ ─────────────────────────────────  │
│ MARGEM BRUTA                       │ R$ 9,00
│ (9% de margem)                     │
└────────────────────────────────────┘
```

### Scaling Unit Economics

```
Missões/mês: 1.000
Preço médio: R$ 75
─────────────────────────
GMV (Gross Merchandise Value): R$ 75.000/mês
Taxa média: R$ 9.000/mês
Custos diretos: R$ 2.250/mês
─────────────────────────
MARGEM BRUTA: R$ 6.750/mês (9% GMV)
```

---

## 🎯 Modelo de Receita

### Fluxos de Receita

```
1. PLATAFORMA (Principal)
   ├─ Taxa por transação: 10-15%
   └─ Esperado: 70% da receita

2. PREMIUM/VIP (Futuro V2)
   ├─ Executor paga R$ 9,90/mês
   ├─ Acesso a missões premium
   └─ Esperado: 10% da receita

3. B2B (Futuro V2)
   ├─ API para empresas
   ├─ Limite de missões + suporte
   └─ Esperado: 15% da receita

4. DATA & ANALYTICS (Futuro V3)
   ├─ Venda de dados anônimos (heatmaps)
   ├─ Relatórios para prefeituras/ONGs
   └─ Esperado: 5% da receita

TOTAL: 100% receita
```

### Taxa Recomendada (MVP)

```
Taxa CorrePix: 12%
└─ 10% = muito agressivo (competição)
└─ 12% = sweet spot (Uber ~25%, mas dependência diferente)
└─ 15% = agressivo (pode afastar solicitantes)

Teste no MVP com early users:
├─ Fase 1: 10% (growth, validação)
├─ Fase 2: 12% (modelo estável)
└─ Fase 3: 15% (mercado maduro)
```

---

## 📊 Projeções Financeiras (24 Meses)

### Cenário Base (Otimista)

```
MÊS 1-2 (Soft Launch - SP Piloto)
├─ Usuários: 500
├─ Executores ativos: 150
├─ Missões/mês: 300
├─ GMV: R$ 22.500
├─ Receita: R$ 2.700
└─ Status: Validação

MÊS 3-4 (Ramp-up - SP Expansão)
├─ Usuários: 2.000
├─ Executores ativos: 500
├─ Missões/mês: 1.500
├─ GMV: R$ 112.500
├─ Receita: R$ 13.500
└─ Status: Product-market fit

MÊS 5-6 (RJ Launch)
├─ Usuários: 5.000
├─ Executores ativos: 1.200
├─ Missões/mês: 3.500
├─ GMV: R$ 262.500
├─ Receita: R$ 31.500
└─ Status: Escalação

MÊS 12 (6 meses depois - SP + RJ)
├─ Usuários: 20.000
├─ Executores ativos: 4.000
├─ Missões/mês: 12.000
├─ GMV: R$ 900.000
├─ Receita: R$ 108.000
└─ Status: Modelo validado

MÊS 24 (12 meses depois - Múltiplas cidades)
├─ Usuários: 100.000
├─ Executores ativos: 15.000
├─ Missões/mês: 50.000
├─ GMV: R$ 3.750.000
├─ Receita: R$ 450.000
└─ Status: Plataforma escalada
```

### Curva de CAC vs LTV

```
Month 1-3 (Produto market fit)
├─ CAC (Customer Acquisition Cost): R$ 50/usuário
├─ LTV (Lifetime Value): R$ 300 (primeira iteração)
└─ Ratio: 1:6 ✅ OK para MVP

Month 6-12 (Escalação)
├─ CAC: R$ 40/usuário (economia de escala)
├─ LTV: R$ 800 (mais engajamento)
└─ Ratio: 1:20 ✅ Excelente

Month 12+ (Maduro)
├─ CAC: R$ 30/usuário (viral + referral)
├─ LTV: R$ 2.000
└─ Ratio: 1:67 ✅ Muito bom
```

---

## 💳 Custos Operacionais

### Custos Fixos (Mensal)

```
INFRAESTRUTURA
├─ Cloud (Railway + DB): R$ 1.000
├─ Redis + Cache: R$ 500
└─ CDN + Storage: R$ 300
   Subtotal: R$ 1.800

SERVIÇOS EXTERNO
├─ SMS/Twilio (100k SMS/mês): R$ 1.000
├─ Maps API: R$ 500
├─ FCM (gratuito): R$ 0
└─ Stripe/PSP base: R$ 100
   Subtotal: R$ 1.600

PESSOAL (MVP - Mês 1-6)
├─ Tech Lead (1 FTE): R$ 12.000
├─ Backend Dev (1 FTE): R$ 8.000
├─ Mobile Dev (1 FTE): R$ 8.000
├─ Web Dev/Admin (0.5 FTE): R$ 4.000
├─ Product (0.5 FTE): R$ 4.000
├─ Support (0.5 FTE): R$ 2.000
└─ Operations (0.5 FTE): R$ 2.000
   Subtotal: R$ 40.000

TOTAL FIXO: R$ 43.400/mês
```

### Custos Variáveis (% do GMV)

```
Por missão (% do GMV)
├─ PSP fees: 2.5%
├─ Payment processing: 0.5%
├─ Chargeback reserve: 0.5%
└─ Contingency: 1%
   Total: 4.5% do GMV
```

### Break-even Analysis

```
Custos fixos: R$ 43.400/mês
Margem bruta por missão: 7.5% (após custos diretos)

Break-even GMV:
  43.400 / 0.075 = R$ 579.000 GMV/mês

Break-even missões (preço médio R$ 75):
  579.000 / 75 = 7.700 missões/mês

Break-even executores (5 missões/executor/mês):
  7.700 / 5 = 1.540 executores ativos

Timeline estimado: Mês 4-5 (com growth)
```

---

## 🚀 Cenários de Crescimento

### Conservador (70% taxa de realização)

```
M1: 300 missões/mês → R$ 2.700 receita
M2: 450 missões/mês → R$ 4.050 receita
M3: 675 missões/mês → R$ 6.075 receita
M6: 2.500 missões/mês → R$ 22.500 receita
M12: 8.000 missões/mês → R$ 72.000 receita
```

### Agressivo (150% crescimento mensal)

```
M1: 300 missões/mês → R$ 2.700 receita
M2: 750 missões/mês → R$ 6.750 receita
M3: 1.875 missões/mês → R$ 16.875 receita
M6: 7.500 missões/mês → R$ 67.500 receita
M12: 30.000 missões/mês → R$ 270.000 receita
```

### Realista (100% crescimento mensal)

```
M1: 300 missões/mês → R$ 2.700 receita
M2: 600 missões/mês → R$ 5.400 receita
M3: 1.200 missões/mês → R$ 10.800 receita
M6: 4.800 missões/mês → R$ 43.200 receita
M12: 15.000 missões/mês → R$ 135.000 receita
```

---

## 🎯 Métricas Chave (KPIs)

### GMV (Gross Merchandise Value)

```
GMV = Valor total de transações na plataforma

KPI MVP Target:
├─ Semana 1: R$ 3.000
├─ Semana 4: R$ 15.000
├─ Mês 1: R$ 22.500
├─ Mês 3: R$ 112.500
└─ Mês 6: R$ 262.500
```

### Receita

```
Receita = GMV × taxa (12%)

Target:
├─ Mês 1: R$ 2.700
├─ Mês 3: R$ 13.500
├─ Mês 6: R$ 31.500
└─ Mês 12: R$ 108.000
```

### Cost of Revenue

```
COR = (Custos PSP + Chargeback + Contingency) / Receita

Target:
├─ MVP: 30-40% (Q1)
├─ Growth: 20-25% (Q2-Q3)
└─ Scale: 15-20% (Q4+)

= Gross Margin 60-85%
```

### CAC (Customer Acquisition Cost)

```
CAC = Despesas de marketing / Novos usuários

Target:
├─ MVP: R$ 50/usuário (referral + organic)
├─ Growth: R$ 40/usuário
└─ Scale: R$ 30/usuário
```

### LTV (Lifetime Value)

```
LTV = (ARPU × Gross Margin × Retention months)

Executor:
├─ ARPU (Average Revenue Per User): R$ 300/mês
├─ Gross margin: 70%
├─ Retention: 6 meses average
└─ LTV: R$ 1.260

Solicitante:
├─ ARPU: R$ 2.000/mês
├─ Gross margin: 85%
├─ Retention: 12 meses average
└─ LTV: R$ 20.400
```

### LTV/CAC Ratio

```
Target: >= 3:1

MVP: 1.260 / 50 = 25:1 ✅ Excelente
Growth: 2.000 / 40 = 50:1 ✅ Ideal
Scale: 3.000 / 30 = 100:1 ✅ Ótimo
```

### Churn Rate

```
Executor:
├─ M1: 30% (muitos experimentam)
├─ M3: 20%
└─ M6: 15% (core users)

Solicitante:
├─ M1: 10%
├─ M3: 5%
└─ M6: 3% (business customers sticky)
```

### Retention Curves

```
Retention por coorte (%)

         M1   M2   M3   M4   M5   M6
User1:  100% 70%  50%  35%  25%  18%
User2:  100% 65%  45%  30%  20%  15%
User3:  100% 75%  55%  40%  30%  22%

Average month 6 retention: ~18% (Executores)
```

---

## 💡 Estratégias de Monetização (V2+)

### 1. Premium/VIP (10% receita V2)

```
Executor Premium
├─ R$ 9,90/mês
├─ Acesso a missões premium (pagam mais)
├─ Priority notification
├─ No ads (futuro)
└─ Expected: 5% de penetração
```

### 2. B2B API (15% receita V2)

```
Empresas usam CorrePix via API
├─ Tier 1: R$ 99/mês (100 missões)
├─ Tier 2: R$ 299/mês (500 missões)
├─ Tier 3: R$ 999/mês (unlimited)
└─ Expected: 50 empresas M12

Revenue: R$ 99 × 30 + R$ 299 × 15 + R$ 999 × 5 = R$ 13.975/mês
```

### 3. B2G (Prefeituras - 5% receita V3)

```
Contrato anual com prefeituras
├─ Dashboard de dados urbanos
├─ API de heatmaps
├─ Relatórios customizados
├─ Suporte dedicado
└─ Preço: R$ 10k-50k/ano
   (dependendo da cidade)

Expected: 5 cidades × R$ 25k = R$ 125k/ano
```

---

## 📋 Checklist Financeiro (MVP)

- [ ] Definir taxa plataforma final (10-15%)
- [ ] Escolher PSP e negociar taxas
- [ ] Setup de contabilidade (Neon Business, etc)
- [ ] Projeções financeiras detalhadas
- [ ] Modelo de fundraising (se needed)
- [ ] Dashboard de métricas financeiras
- [ ] Audit trail de transações (compliance)
- [ ] Relatórios mensais de GMV/Receita

---

**Última atualização:** Novembro 2025  
**Versão:** 1.0  
**Dono:** CEO + Finance
