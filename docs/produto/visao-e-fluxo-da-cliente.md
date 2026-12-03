---
status: em-discussao
dono: produto
atualizado: 2026-12-03
fonte: Plano estratégico (doc de 24 e 25/11) + estado do repositório após a fase 1
---

# Visão do produto e fluxo da cliente

Documento de produto, anterior às specs. Junta o que já foi decidido e desenha a jornada da cliente do Nathan,
da prévia até o uso diário do painel. Quando o Nathan aprovar este fluxo, cada etapa vira uma spec em `docs/specs/`.

## 1. O que é o produto

Cardápio ou catálogo digital **com a cara de cada negócio**, feito à mão por cima de um backend único, por uma
mensalidade de app. A profissional edita tudo sozinha no painel; o Nathan não faz manutenção.

- **Público inicial:** profissionais autônomas de beleza que atendem sozinhas. Comida (negócios caseiros) fica para depois.
- **Venda:** pela prévia pronta. O Nathan monta a página antes do contato e manda o link.
- **Meta:** R$ 2.000/mês com cerca de 30 clientes.
- **Posicionamento:** "seu catálogo com a sua cara, e eu cuido de tudo". Concorre mais com o informal (catálogo do WhatsApp, link na bio) do que com apps.

## 2. Planos e preços (decididos)

| | **Start** | **Pro** |
|---|---|---|
| Mensal (lançamento, travado) | R$ 29,90 | R$ 39,90 |
| Mensal (depois do lote de lançamento, exemplo) | R$ 39,90 | R$ 59,90 |
| Página com front sob medida, serviços e categorias ilimitados, foto, preço e duração | ✓ | ✓ |
| Painel de edição | ✓ | ✓ |
| Solicitação com nome e telefone, código (#A12) e envio pelo WhatsApp | ✓ | ✓ |
| Status da solicitação (Pendente, Confirmado, Não enviou) | ✓ | ✓ |
| Contato, Instagram, mapa, horário, SEO básico, domínio próprio opcional | ✓ | ✓ |
| Página de links para a bio (brinde) | ✓ | ✓ |
| Promoções programadas (de/por, selo, datas), destaques e faixa de aviso | | ✓ |
| "Solicitações e clientes" (histórico, quem não enviou) | | ✓ |
| Números (visitas, solicitações, confirmados) | | ✓ |
| Preço diferenciado no futuro plano Agenda | | ✓ |

- **Implantação:** R$ 147 no lançamento, R$ 197 depois. Paga 100% no fechamento. **Grátis no anual** (à vista, Pix ou boleto).
- **Mensalidade:** começa na publicação. Sem fidelidade, sem plano grátis, sem teste grátis. Reajuste anual pelo IPCA (opcional).
- **Upgrade** imediato, pagando a diferença proporcional. **Downgrade** vale no mês seguinte.
- **Cancelou, o site sai do ar.** Não há venda do código.
- O front é construído completo para todas; no Start os recursos do Pro ficam bloqueados.

## 3. Fases (decididas) e onde estamos

| Fase | Conteúdo | Situação |
|---|---|---|
| 1. Base | Banco no Neon, API pública, painel admin do Nathan, status prévia/ativo/suspenso | **Pronta** |
| 2. Template e painel da cliente | Template do front com o fluxo completo, painel da cliente com login, bloqueio do Pro, recuperação de senha (Resend) | Próxima |
| 3. Pilotos | Primeira prévia real para conhecidos, meta de 2 ou 3 pilotos | |
| 4. Automação | Asaas automático com suspensão, onboarding guiado, números do Pro, promoções programadas | Até 5 clientes dá para fazer à mão |
| 5. Escala | Skill de catálogo, kit de entrega, prévias em série | |
| 6. Futuro | Plano Agenda, cardápios de comida | |

## 4. Fluxo da cliente

```mermaid
flowchart TD
  subgraph P["1 · Prospecção (Nathan)"]
    P1["Acha o perfil no Instagram ou Google Maps"] --> P2["Cria a cliente no painel<br/>status: prévia"]
    P2 --> P3["Monta a prévia com o template<br/>endereço .vercel.app, noindex<br/>limite de 2 a 3 h"]
  end

  subgraph V["2 · Venda"]
    V1["Envia link + vídeo de 30 s<br/>ou apresenta pessoalmente"] --> V2{"Fechou?"}
    V2 -- "não, após follow-up no 2º e 5º dia" --> V3["Prévia desativada em 30 dias"]
    V2 -- sim --> V4["Escolhe Start ou Pro<br/>e mensal ou anual"]
    V4 --> V5["Aceita os termos online"]
    V5 --> V6["Paga a implantação<br/>R$ 147 · grátis no anual"]
  end

  subgraph I["3 · Implantação (até 5 dias úteis)"]
    I1["Briefing curto: serviços e preços reais,<br/>fotos, WhatsApp, domínio"] --> I2["Nathan faz o primeiro cadastro<br/>e ajusta o visual"]
    I2 --> I3["Cliente recebe o acesso ao painel<br/>por e-mail e cria a senha"]
    I3 --> I4["Primeiro acesso: tutorial guiado"]
    I4 --> I5{"Aprova a página?<br/>1 rodada de ajustes"}
    I5 -- ajustes --> I2
  end

  subgraph PUB["4 · Publicação"]
    U1["Nathan publica: status ativo,<br/>sai o noindex, domínio ligado"] --> U2["Começa a mensalidade"]
    U2 --> U3["Entrega: vídeo e PDF de passo a passo,<br/>imagem de compartilhamento, página de links"]
  end

  subgraph USO["5 · Uso no dia a dia (cliente)"]
    D1["Cadastra e edita serviços,<br/>categorias, fotos e preços"]
    D2["Recebe solicitações (#A12) no WhatsApp"] --> D3["Marca Confirmado ou Não enviou<br/>selo de pendentes no painel"]
    D4["Pro: promoções, destaques,<br/>faixa de aviso, números"]
  end

  subgraph COB["6 · Cobrança mensal"]
    C1["Lembrete 3 dias antes e no dia"] --> C2{"Pagou?"}
    C2 -- sim --> C1
    C2 -- "3º dia de atraso" --> C3["Aviso"]
    C3 -- "7º dia" --> C4["Status suspenso<br/>site indisponível"]
    C4 -- pagou --> C1
  end

  P3 --> V1
  V6 --> I1
  I5 -- aprovou --> U1
  U3 --> D1
  U2 --> C1
```

### Status da cliente ao longo do fluxo

```mermaid
stateDiagram-v2
  [*] --> previa: Nathan cria a cliente
  previa --> previa: implantação e ajustes
  previa --> desativada: não fechou em 30 dias
  previa --> ativo: publicação
  ativo --> suspenso: 7º dia de atraso
  suspenso --> ativo: pagamento
  ativo --> cancelada: cliente cancela
  suspenso --> cancelada: sem pagamento
```

Hoje o sistema só tem `previa`, `ativo` e `suspenso`. "Desativada" e "cancelada" ainda não existem (ver seção 6).

## 5. Etapa por etapa

| Etapa | Quem faz | O que a cliente vê | Existe hoje? |
|---|---|---|---|
| Prospecção e prévia | Nathan | Nada ainda | Painel admin cria a cliente em prévia. Falta o template do front (fase 2) |
| Abordagem e fechamento | Nathan | Link da prévia; depois termos e cobrança da implantação | Não. Termos e cobrança ainda não existem |
| Implantação | Nathan, com o briefing da cliente | A prévia mudando com os dados reais | Nathan já cadastra serviços e fotos pelo admin |
| Acesso ao painel | Sistema envia, cliente cria a senha | E-mail de boas-vindas, tela de criar senha, tutorial | Não. Painel da cliente e Resend são fase 2 |
| Publicação | Nathan | Site no ar, no `.vercel.app` ou no domínio dela | Status `ativo` existe; publicar o front é manual |
| Uso diário | Cliente | Painel com serviços, categorias e solicitações | Só no admin do Nathan |
| Cobrança e suspensão | Manual até ~5 clientes, Asaas na fase 4 | Lembretes, aviso, site fora do ar | Status `suspenso` existe; régua não |
| Upgrade, downgrade, cancelamento | Cliente pede, Nathan aplica | Recursos do Pro liberados ou bloqueados | Plano `start`/`pro` existe; bloqueio é fase 2 |

## 6. Em aberto

### Perguntas para o Nathan (precisam de resposta antes das specs)

1. **Quando a cliente ganha acesso ao painel?** Recomendo **no fechamento**, logo depois de pagar a implantação: ela mesma
   sobe fotos e confere serviços e preços durante a implantação, e o Nathan só revisa. Isso troca o "Nathan faz o primeiro
   cadastro" por "Nathan revisa o cadastro", e o tutorial vira parte da implantação. A alternativa é liberar o acesso só na publicação.
2. **Como é a cobrança até a fase 4?** Recomendo: implantação por Pix ou link avulso do Asaas, mensalidade por assinatura
   do Asaas criada à mão na publicação, e o Nathan muda o status para suspenso à mão. O painel só mostra o status.
3. **Preço dos pilotos:** o plano fala em "preço de piloto bem baixo" para os 10 primeiros e em lançamento a R$ 29,90 e
   R$ 39,90. É o mesmo preço ou os pilotos pagam menos ainda? E o lote de lançamento vai até quantas clientes (10, 15 ou 20)?

### Pontos com proposta (aceitos se o Nathan não contestar)

- **Cliente suspensa entra no painel** e vê um aviso de pagamento com o que fazer; o site público fica fora do ar.
- **Termos aceitos no primeiro acesso ao painel**, com data e hora gravadas, se a resposta da pergunta 1 for "no fechamento".
  Antes disso, o aceite vai junto da cobrança da implantação.
- **Prévia que não fecha** fica oculta (não some do banco) por 30 dias e depois é apagada, com as fotos.
- **Cancelamento** é um status próprio ("cancelada"), diferente de suspensa: não recebe lembretes e o site sai do ar.
- **Domínio próprio** é configurado pelo Nathan na implantação; a cliente registra no nome dela no registro.br.
- **Uma conta por negócio** no painel. Mais de um usuário por cliente fica fora desta versão.

### Fora do MVP (já decidido)

Agenda com horários livres, avaliação, cupom, pagamento no agendamento, login do cliente final, atualização instantânea do site.
