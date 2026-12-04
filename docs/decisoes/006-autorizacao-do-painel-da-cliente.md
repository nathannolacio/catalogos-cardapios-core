# ADR-006: Autorização do painel da cliente: tenant da sessão, checagem no servidor e só leitura na suspensão

- Data: 2026-12-04
- Status: aceita

## Contexto
A partir da fase 2 a cliente edita o próprio catálogo e vê pedidos com dados pessoais. Isolamento entre clientes é
inegociável. A cliente suspensa vê o painel só para leitura (decisão do Nathan, 04/12).

## Decisão
- O tenant da cliente vem **sempre** de `user.tenant_id` da sessão. Nenhuma action ou página do painel aceita
  `tenantId` de formulário, URL ou corpo.
- `src/lib/cliente.ts` expõe `exigirCliente()` (páginas) e `exigirClienteEscrita()` (toda server action que altera
  dados). Elas tratam sessão, papel, prévia (painel indisponível), termos e suspensão.
- Toda query do painel filtra por `tenant_id` e por id do item ao mesmo tempo (`where tenant_id = $t and id = $id`).
  Item de outro tenant é tratado como inexistente ("Não encontrado").
- Só leitura é garantido no servidor (`exigirClienteEscrita` recusa); desativar botões na tela é só conveniência.
- `exigirAdmin()` manda a cliente para `/painel`; `exigirCliente()` manda o admin para `/admin`.
- Não usamos `proxy.ts` para autorização: layouts e actions são a barreira (actions podem ser chamadas direto).

## Alternativas consideradas
- Row Level Security no Postgres: mais robusto, mas exige papel por conexão e complica o Drizzle no Neon serverless.
- `proxy.ts` com checagem de cookie: não protege server actions nem confere o tenant.

## Consequências
- Cada lib do painel recebe `tenantId` como primeiro argumento e tem teste de acesso cruzado.
- Na fase de "várias contas por negócio" o vínculo continua pelo `tenant_id` do usuário.
