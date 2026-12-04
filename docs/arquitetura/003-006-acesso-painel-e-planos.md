# Plano: Publicação e acesso (003), Painel da cliente (004), Solicitações no painel (005), Planos e suspensão (006)

- Specs: `docs/specs/003-publicacao-e-acesso-da-cliente.md`, `004-painel-da-cliente-catalogo-e-dados.md`,
  `005-solicitacoes-no-painel-da-cliente.md`, `006-planos-e-suspensao.md`
- Telas: PR #9 (branch `origin/claude/project-thread-cekcdj`, aguardando aprovação): `docs/design/003-*.md` a `006-*.md`
  e `_linguagem-visual.md`. HTML de referência: `/home/claude/telas-003-006/*.dc.html` (nomes citados em cada issue).
  **Provisório:** usadas antes da aprovação formal (ver `docs/decisoes/pendentes-nathan.md`).
- ADRs novos: `005-envio-de-email-pelo-resend.md`, `006-autorizacao-do-painel-da-cliente.md`,
  `007-tarefas-agendadas-por-vercel-cron.md`, `008-fotos-reduzidas-no-navegador.md`
- Guia para o Nathan: `docs/arquitetura/guia-email-resend.md`

## Visão geral

```
/admin/...           (Nathan)   exigirAdmin()      → publicar, convite, plano, status
/painel/entrar ...   (público)  Better Auth        → login, esqueci, redefinir, convite, termos
/painel/(app)/...    (cliente)  exigirCliente()    → catálogo, dados, solicitações, clientes (Pro)
/termos              (público)  página fixa
/api/cron/limpar-solicitacoes   CRON_SECRET        → apaga pedidos com mais de 12 meses
src/lib/email.ts     → Resend (REST) ou só log, sem chave (ADR-005)
```

- Um app só (o core). O painel da cliente fica em `/painel`, o admin continua em `/admin`.
- **O tenant da cliente sai sempre da sessão** (`user.tenant_id`), nunca de parâmetro, formulário ou URL (ADR-006).
- Todo acesso a dados é feito no servidor (Server Components e Server Actions); nenhuma API REST nova para o painel.
- Não usamos `proxy.ts` (antigo middleware): a checagem fica nos layouts e em cada action, que são a barreira real.

## Modelo de dados (uma migração só, issue de dados)

| Tabela | Mudança | Motivo |
|---|---|---|
| `tenants` | `previa_desde timestamptz not null default now()` | 003 r4: apagar só os pedidos feitos desde a última entrada em prévia. Atualizado sempre que o status vira `previa`. |
| `tenants` | `plano_alterado_em timestamptz null` | 006 r10: "Plano alterado em dd/mm/aaaa". |
| `user` | `termos_aceitos_em timestamptz null`, `ultimo_acesso_em timestamptz null` | 003 r7 e r14. |
| `convites` (nova) | `id uuid pk`, `tenant_id uuid fk cascade`, `user_id text fk user cascade`, `email text`, `token text unique`, `expira_em`, `usado_em null`, `invalidado_em null`, `enviado_em null`, `falha_envio_em null`, `created_at`; índice `(tenant_id, created_at)` | 003 r6–r11. Convite próprio, separado do reset do Better Auth (validade diferente: 7 dias × 1 h). O token fica em texto porque "Copiar link" precisa dele (mesma escolha do Better Auth para o reset). |
| `tentativas_login` (nova) | `id uuid pk`, `email text`, `criado_em`; índice `(email, criado_em)` | 003 r16: limite por e-mail (o limitador do Better Auth é por IP). Só falhas são gravadas. |
| `envios_email` (nova) | `id uuid pk`, `email text`, `tipo text` (`convite`, `redefinir`, `troca_email`), `criado_em`; índice `(email, criado_em)` | Borda da 003: no máximo 3 e-mails de recuperação por hora por e-mail. |
| `solicitacoes` | índice `solicitacoes_created_idx (created_at)` | Retenção de 12 meses (005 r12) sem varrer a tabela. |

Depende da migração do PR #20 (issue #11: `aceite_origem`, `chave_envio`). A issue de dados parte da `main` depois
do merge do #20, ou da branch `task/11-aceite-origem-chave-envio` se ainda não entrou (dizer no PR). **Nenhuma outra
issue desta fase mexe no schema.** Limpeza: `tentativas_login` e `envios_email` com mais de 1 dia são apagadas pelo
mesmo cron da retenção.

Regras de dados que valem para todas as issues:
- E-mail sempre normalizado com `trim().toLowerCase()` antes de gravar e comparar (`tenants.email`, `user.email`).
- Celular do pedido: chave de agrupamento = só dígitos, tirando o `55` inicial quando tiver 12 ou 13 dígitos
  (`chaveTelefone()` em TS e a mesma expressão em SQL, em `src/lib/solicitacoes-painel.ts`).

## Configuração (variáveis de ambiente, nunca no código)

| Variável | Uso |
|---|---|
| `RESEND_API_KEY` | Sem ela, e-mails só vão para o log (dev e testes). |
| `EMAIL_REMETENTE` | Ex.: `Cardápios <nao-responda@mail.nathannolacio.dev>`. |
| `EMAIL_RESPOSTA` | Reply-to dos e-mails **e** e-mail de suporte mostrado no painel (Gmail do Nathan). |
| `SUPORTE_WHATSAPP` | WhatsApp do Nathan (só dígitos, com 55) para "Falar com o Nathan" (006 r5, r12). Vazio = botão some. |
| `SITE_URL_MODELO` | Modelo da URL do front para "Ver meu site" (ex.: `https://{slug}.exemplo.com`). Vazio = link escondido. |
| `CRON_SECRET` | Protege `/api/cron/*` (a Vercel manda `Authorization: Bearer <CRON_SECRET>`). |

Lidas num único lugar: `src/lib/config.ts` (`config.suporte.email`, `config.suporte.whatsapp`, etc.). O
`.env.example` ganha as chaves vazias.

## Autenticação (Better Auth 1.7, `src/lib/auth.ts`)

Conferido em `node_modules/better-auth/dist/api/routes/password.mjs`:
- `emailAndPassword.sendResetPassword({ user, url, token })` é chamado por `POST /api/auth/request-password-reset`;
  `resetPasswordTokenExpiresIn: 3600`; `revokeSessionsOnPasswordReset: true` (003 r21); `maxPasswordLength: 128`.
  O endpoint já responde igual para e-mail inexistente.
- Dentro do `sendResetPassword` nós: (a) se o usuário **não tem conta `credential`** (convite não aceito), mandamos um
  convite novo em vez do link (003 r20); (b) se já houve 3 envios na última hora para o e-mail, não enviamos (borda);
  (c) apagamos de `verification` os outros `reset-password:*` com `value = user.id` (r19, "pedir de novo invalida").
  O link enviado aponta para `/painel/redefinir?token=...` (montamos a URL com o `token`, sem usar o callback GET).
- `hooks.before` / `hooks.after` (`createAuthMiddleware` de `better-auth/api`) em `/sign-in/email`: antes, se houver
  ≥ 5 falhas em 15 min para o e-mail, responde 429 com "Muitas tentativas…"; depois, grava falha em `tentativas_login`.
- `databaseHooks.session.create.after`: grava `user.ultimo_acesso_em`.
- Sessão: `expiresIn` 30 dias já existe; `updateAge` padrão (1 dia) renova enquanto houver uso (003 r17).
- Admin e cliente usam o mesmo Better Auth; o papel está em `user.role`. `disableSignUp` continua.
- **Criar a senha pelo convite** é uma server action nossa: valida o convite (não usado, não invalidado, não expirado),
  checa senha 8–128 e diferente do e-mail, faz o hash com `(await auth.$context).password.hash`, cria a conta
  `credential` (`internalAdapter.createAccount`), marca `usado_em` (com `where usado_em is null` para o caso dos dois
  aparelhos) e chama `auth.api.signInEmail` (o plugin `nextCookies` grava o cookie). Depois vai para `/painel/termos`.
- **Redefinir**: server action que lê o e-mail do usuário do token (para checar senha ≠ e-mail), chama
  `auth.api.resetPassword` e em seguida `signInEmail`.
- A conta (`user`) da cliente é criada **na publicação**, sem senha (`role = "cliente"`, `tenant_id`, `name` = nome do
  negócio). Sem conta `credential`, o login falha com a mesma mensagem genérica (r15).

## Autorização (ADR-006)

`src/lib/cliente.ts`:
- `exigirCliente()` (páginas): sem sessão → `/painel/entrar`; `role = admin` → `/admin`; tenant em `previa` →
  `/painel/indisponivel`; termos não aceitos → `/painel/termos`. Devolve `{ sessao, tenant, somenteLeitura }`
  (`somenteLeitura = tenant.status === "suspenso"`).
- `exigirClienteEscrita()` (toda server action do painel que altera algo): igual, e se suspensa devolve erro
  "Disponível quando o pagamento for regularizado." sem gravar (006 r13).
- Toda query do painel filtra por `tenant.id` vindo daqui. Buscar por id de outro tenant devolve "Não encontrado"
  (`notFound()`), sem distinguir de inexistente.
- `exigirAdmin()` muda: `role = cliente` vai para `/painel` (003 borda "cliente tenta abrir o admin").

## Rotas e componentes

### Admin (003, 006)
- `/admin/clientes/[id]`: card **Publicação e acesso** (estados: sem e-mail, sem acesso, convite enviado/expirado,
  falha de envio, acesso ativo com datas) e card **Plano e status** ("Plano alterado em", ações Suspender / Voltar
  para prévia / Reativar). Telas: `Admin-Cliente.dc.html`.
- `/admin/clientes/[id]/publicar`: confirmação (contagens de serviços, categorias, pedidos desde `previa_desde`, e-mail).
  Tela: `Admin-ConfirmarPublicacao.dc.html`.
- O select de status do formulário de dados deixa de oferecer `previa → ativo`.
- Lógica em `src/lib/acesso.ts` (testável, sem `next/*`): `situacaoDoAcesso`, `publicar`, `criarConvite`,
  `reenviarConvite`, `linkDoConvite`, `trocarEmail`, `validarConvite`. `publicar` roda numa transação: apaga pedidos
  com `created_at >= previa_desde`, muda o status, cria o usuário se faltar, cria o convite; o envio do e-mail é
  **depois** da transação (falha de envio grava `falha_envio_em` e não desfaz a publicação, r10). Se a senha já existe
  (volta da prévia), não manda convite (r24).

### Acesso (003), fora do layout autenticado
| Rota | Tela |
|---|---|
| `/painel/entrar` | `Acesso-Entrar.dc.html` |
| `/painel/esqueci` | `Acesso-Esqueci.dc.html` |
| `/painel/convite/[token]` | `Acesso-CriarSenha.dc.html` (inválido → `Acesso-LinkInvalido.dc.html`) |
| `/painel/redefinir?token=` | mesma tela de senha, título "Redefinir senha" |
| `/painel/termos` | `Acesso-Termos.dc.html` (precisa de sessão; não exige termos) |
| `/painel/indisponivel` | `Acesso-PainelIndisponivel.dc.html` (prévia) |
| `/termos` | página pública com texto provisório; o Nathan troca o texto |

### Painel (`src/app/painel/(app)/`, layout com a casca)
| Rota | Spec | Tela |
|---|---|---|
| layout (casca, abas embaixo no celular, menu lateral no computador, faixa de suspensão, selo) | 003, 005, 006 | `Acesso-Casca`, `Painel-CatalogoPC`, `Planos-Suspensa` |
| `/painel` → redireciona para `/painel/catalogo` | | |
| `/painel/catalogo` | 004 | `Painel-Catalogo`, `Painel-CatalogoVazio`, `Painel-CatalogoPC` |
| `/painel/catalogo/servicos/novo`, `/painel/catalogo/servicos/[id]` | 004 | `Painel-Servico` |
| `/painel/catalogo/categorias` | 004 | `Painel-Categorias`, `Painel-ApagarCategoria` |
| `/painel/dados` | 004 | `Painel-Dados` |
| `/painel/solicitacoes` (`?status=&q=&pagina=`) | 005 | `Pedidos-Lista`, `Pedidos-Vazio`, `Pedidos-PC` |
| `/painel/solicitacoes/[id]` | 005 | `Pedidos-Detalhe` |
| `/painel/solicitacoes/clientes` (`?filtro=nao-enviou&pagina=`) | 006 | `Planos-Clientes` / `Planos-Bloqueio` (Start) |
| `/painel/solicitacoes/clientes/[chave]` | 006 | `Planos-Historico` / `Planos-Bloqueio` (Start) |

Componentes novos em `src/components/painel/`: `casca.tsx`, `abas.tsx`, `campo-senha.tsx`, `toast.tsx`,
`folha-confirmacao.tsx`, `segmentado.tsx`, `interruptor.tsx`, `pilula-situacao.tsx`, `faixa-suspensa.tsx`,
`botao-acao.tsx` (desativa e mostra a dica quando `somenteLeitura`). Estilo segue `_linguagem-visual.md` (neutro).

### Regras de dados compartilhadas (004)
`src/lib/catalogo-dados.ts`: validação com zod dos dados do negócio, categoria e serviço (limites da 004 r5, r9, r13),
`normalizarInstagram`, `normalizarWhatsapp`, `moverItem(tenantId, tabela, id, "cima"|"baixo")` (troca `ordem` com o
vizinho), `proximaOrdem`. Usada pelas actions da cliente (`src/app/painel/(app)/actions/*.ts`). O admin continua com o
código atual (não reescrever nesta fase; mesma regra de "vale o último que salvou").

### Fotos (ADR-008)
O navegador reduz a imagem (lado maior 1600 px, JPEG ~0,8) antes de enviar; o servidor aceita só `image/jpeg|png|webp`
até 2 MB depois da redução e grava no Blob em `servicos/{tenantId}/...`. HEIC: no iPhone o seletor já entrega JPEG;
onde o navegador não decodifica, mostra a mensagem da 004 r14. `next.config.ts`: `serverActions.bodySizeLimit = "3mb"`.

### Solicitações (005) e clientes (006)
`src/lib/solicitacoes-painel.ts` (sem `next/*`, testável): `listar(tenantId, { status, q, pagina })` (30 por página,
busca por código sem `#` e sem caixa ou `ilike` no nome), `contagens(tenantId, q)`, `pendentes(tenantId)`,
`detalhe(tenantId, id)`, `mudarStatus`, `apagar`, `listarClientes(tenantId, { naoEnviou, pagina })` (GROUP BY a
chave do celular; nome do pedido mais recente), `historico(tenantId, chave)`, `linkWhatsapp(telefone)`.
- Selo: pendentes (005 r6), "99+" a partir de 100. A casca tem um componente cliente que chama `router.refresh()` a
  cada 60 s com a aba visível.
- Visão Pro: o servidor checa `recursosDoPlano(tenant.plano).historicoClientes` antes de qualquer query; Start recebe
  a tela de bloqueio sem dados.
- Troca de status: action com atualização otimista; em erro volta e mostra o toast.

### Retenção (ADR-007)
`GET /api/cron/limpar-solicitacoes`: exige `Authorization: Bearer ${CRON_SECRET}` (401 sem ele; 500 se a variável
faltar), apaga `solicitacoes` com `created_at < now() - interval '12 months'` e as linhas de `tentativas_login` e
`envios_email` com mais de 1 dia; responde `{ apagadas }`. `vercel.json` ganha `crons: [{ path, schedule: "0 6 * * *" }]`.

## E-mail (ADR-005)
`src/lib/email.ts`: `enviarEmail({ para, assunto, html, texto, tipo })` faz `POST https://api.resend.com/emails` com
`fetch` (sem SDK), `from = EMAIL_REMETENTE`, `reply_to = EMAIL_RESPOSTA`. Sem `RESEND_API_KEY`: `console.info` com
destino, assunto e link, e devolve `{ ok: true, modo: "log" }`. Erro HTTP → `{ ok: false }` (não lança).
`src/lib/emails.ts`: modelos `convite`, `redefinirSenha`, `trocaDeEmail` (HTML simples + texto), conforme `Emails.dc.html`.

## Riscos
- **Vazamento entre clientes** no painel: mitigado pelo ADR-006 e por testes que tentam ler/alterar item de outro tenant
  em cada lib (critério de aceite nas issues).
- **E-mail no spam / DNS não configurado**: "Copiar link do convite" cobre; guia do Resend para o Nathan.
- **Corrida no convite** (dois aparelhos): `update ... where usado_em is null returning` decide quem ganha.
- **Tamanho do upload**: redução no navegador; limite de 3 MB no body das actions.
- **Agrupamento por celular** com telefones mal digitados: a chave ignora formatação e o 55; o resto é aceito.
- **Conflito de migração** com o PR #20: só uma issue mexe no schema e ela depende de #11.
- **Cron na Vercel Hobby**: uma vez por dia basta; se a variável faltar, a rota responde 500 e nada é apagado.

## Ordem das issues
dados → e-mail → auth → acesso/publicação (lib) → autorização + casca → telas de acesso → admin →
ações 004 → telas 004 → lib 005 + cron → telas 005 → lib 006 → telas 006.

| Issue | Tarefa | Depende de |
|---|---|---|
| #25 | Migração de dados | #11 |
| #26 | Envio de e-mail e modelos | — |
| #27 | Better Auth: recuperação, limites, último acesso | #25, #26 |
| #28 | Lógica de publicação, convite e troca de e-mail | #25, #26 |
| #29 | Autorização e casca do painel | #25, #26 |
| #30 | Telas de acesso e /termos | #27, #28, #29 |
| #31 | Admin: publicação e acesso | #28 |
| #32 | Regras de dados + ações de dados e categorias | #29 |
| #33 | Ações de serviços e foto | #32 |
| #34 | Tela Catálogo | #33 |
| #35 | Formulário de serviço | #33 |
| #36 | Telas Categorias e Dados | #32, #35 |
| #37 | Consultas e ações das solicitações | #29, #11 |
| #38 | Cron de retenção | #25, #26 |
| #39 | Telas Solicitações e selo | #37 |
| #40 | Agrupamento por celular e data do plano | #37, #31 |
| #41 | Telas Clientes, bloqueio e suspensão | #40, #39 |
