# ADR-010: O admin grava catálogo pelas mesmas funções do painel da cliente (`catalogo-dados`), com `exigirAdmin()` e o tenant da rota

- Data: 2026-12-05
- Status: aceita

## Contexto
Até a 008 o admin tinha a própria cópia das regras de categoria e item em `src/app/admin/actions.ts` (validação
mais fraca, "Ordem" numérica, sem nome repetido de categoria, sem setas, sem ativar/desativar direto). O painel da
cliente usa `src/lib/catalogo-dados.ts` (regras e mensagens da 004, 007 e 008). A spec 010 pede que o Nathan veja
no admin o que a cliente vê (r28) e que nenhuma regra de 003 a 008 mude. Manter duas cópias garante divergência.

## Decisão
- As actions de catálogo do admin (`src/app/admin/catalogo-actions.ts`) são **casca fina** sobre
  `src/lib/catalogo-dados.ts`: `await exigirAdmin()`, depois o `tenantId` vem **da rota** (`/admin/clientes/[id]`),
  é validado (uuid e cliente existente) e passado como primeiro argumento, como no painel faz o tenant da sessão.
- Toda função de `catalogo-dados` continua filtrando por `tenant_id` **e** id do item ao mesmo tempo; item de
  outra cliente é "Não encontrado" (mesma barreira da ADR-006).
- O admin **não** aplica a regra de só leitura da suspensão (004 r4: o admin edita tudo, para suporte).
- Regra nova de catálogo entra em `catalogo-dados` (com teste) e vale para os dois lados.

## Alternativas consideradas
- Manter as actions próprias do admin e copiar as regras: duas fontes de verdade e mensagens diferentes.
- Fazer o admin chamar as actions do painel: elas tiram o tenant da sessão da cliente (ADR-006); misturar papéis
  enfraquece a barreira.

## Consequências
- Mensagens, limites e ordem no admin passam a ser exatamente os da 004/007/008 (ex.: nome do item de 2 a 80).
- `catalogo-dados.criarCategoria` passa a devolver o `id` criado (o painel ignora o campo).
- Testes de acesso cruzado de `catalogo-dados` (já existentes) cobrem também o admin; o admin ganha teste de que a
  action recusa tenant inexistente e não mexe em item de outra cliente.
