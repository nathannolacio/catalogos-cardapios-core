# ADR-007: Tarefas agendadas por Vercel Cron em rotas protegidas por CRON_SECRET

- Data: 2026-12-04
- Status: aceita

## Contexto
Pedidos com mais de 12 meses precisam ser apagados automaticamente (005 r12, decisão do Nathan). Virão outras
tarefas (fase 3: prévias desativadas; fase 4: régua de cobrança).

## Decisão
- Cada tarefa é uma rota `GET /api/cron/<nome>` registrada em `vercel.json` (`crons`).
- A rota exige `Authorization: Bearer ${CRON_SECRET}` (a Vercel envia esse cabeçalho). Sem o segredo configurado,
  responde 500 e não faz nada; com cabeçalho errado, 401.
- A tarefa é idempotente (rodar duas vezes não causa dano) e responde um resumo (`{ apagadas: N }`).
- Frequência diária (compatível com o plano Hobby).

## Alternativas consideradas
- Apagar "na leitura" (filtrar e apagar ao abrir o painel): dados ficariam guardados se ninguém abrisse.
- Agendador externo (GitHub Actions): mais um lugar com segredo.

## Consequências
- `CRON_SECRET` precisa existir na Vercel (guia do Resend lista as variáveis da fase 2).
