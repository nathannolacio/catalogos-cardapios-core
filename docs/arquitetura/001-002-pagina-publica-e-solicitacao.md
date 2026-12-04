# Plano: Página pública do catálogo (001) e Solicitação pelo WhatsApp (002)

- Specs: `docs/specs/001-pagina-publica-do-catalogo.md`, `docs/specs/002-solicitacao-pelo-whatsapp.md`
- Telas: PR #9 (branch `origin/claude/project-thread-cekcdj`, status aguardando-aprovacao):
  `docs/design/001-pagina-publica-do-catalogo.md`, `docs/design/002-solicitacao-pelo-whatsapp.md`,
  `docs/design/_linguagem-visual.md`. HTML de referência de cada tela: `/home/claude/telas-001-002/*.dc.html`.
  **Decisão provisória:** as telas são usadas como base antes da aprovação formal do Nathan (ver `docs/decisoes/pendentes-nathan.md`).
- ADRs: `docs/decisoes/001-template-do-front-no-repositorio.md`, `002-visual-por-tokens-css.md`,
  `003-cache-e-ultima-versao-boa.md`, `004-contrato-da-api-publica-para-fronts.md`

## Visão geral

```
navegador do cliente final
   │  GET página (HTML estático, ISR 30 s)          POST /api/solicitacoes (direto, CORS)
   ▼                                                 │
template/ (projeto Vercel por cliente) ──fetch 30 s──▶ core: GET /api/catalogo/{slug} (CDN 30 s)
                                                     ▼
                                                  Postgres (Neon)
```

- O **template** é um app Next.js separado em `template/` (ADR-001). Lê `NEXT_PUBLIC_CORE_API_URL` e
  `NEXT_PUBLIC_CLIENTE` (slug). Uma única rota (`/`), renderizada no servidor com revalidação de 30 s.
- O envio da solicitação sai **do navegador direto para a API do core** (não passa pelo servidor do template),
  para o anti-spam ver o IP real do visitante (ADR-004).
- O core continua sem saber qual domínio é de qual cliente: o template informa o slug.

## Modelo de dados

Só a tabela `solicitacoes` muda (migração nova em `drizzle/`, via `npm run db:generate`):

| Coluna | Tipo | Motivo |
|---|---|---|
| `aceite_origem` | enum `aceite_origem` (`marcado`, `lembrado`), not null, default `marcado` | 002 regra 4/5: se o "Concordo" foi marcado agora ou lembrado do aparelho. Linhas antigas ficam `marcado` (na fase 1 o concordo era sempre marcado). |
| `chave_envio` | text, nulo | 002 regra 15: chave de idempotência gerada pelo front. |
| índice único `solicitacoes_tenant_chave_uq` em (`tenant_id`, `chave_envio`) | | uma chave = um pedido dentro do negócio. Postgres permite vários nulos. |

Já existem e atendem: `consentimento_em` (data e hora do envio/aceite), `servico_nome` (cópia do nome),
`observacao`, `codigo` único por tenant, `status` default `pendente`, `ip_hash` (IP embaralhado, nunca o IP).

Nada muda em `tenants`, `categorias` e `servicos`.

## APIs (core)

### `GET /api/catalogo/{cliente}` (existe; ajuste pequeno)
- Já filtra categorias e serviços ativos, ordena por `ordem` e deixa fora serviço de categoria inativa
  (`semCategoria` só pega `categoria_id` nulo). **Ajuste:** omitir categorias sem nenhum serviço ativo (001 regra 2).
- Respostas: 200 catálogo (`disponivel: true`, `noindex`, `negocio`, `categorias`, `semCategoria`);
  200 com `disponivel: false` e `status: "suspenso"` (sem dados do negócio); 404 `{ erro }` cliente inexistente.
- Já expõe o que o template precisa para título e indexação (`negocio.nome`, `noindex`). Nenhum dado interno
  novo é exposto (e-mail não sai; `plano`/`recursos` saem na API mas o template não os mostra).
- **Cache:** `CACHE_PUBLICO` passa a `public, s-maxage=30, stale-while-revalidate=30, stale-if-error=604800`
  (ADR-003). Vale também para `/api/cliente/{id}/status`.

### `POST /api/solicitacoes` (existe; ajustes da 002)
Body: `{ cliente, servicoId, nome, telefone, observacao?, concordo: true, aceite: "marcado"|"lembrado", chave?, site? }`

| Situação | Hoje (fase 1) | Depois |
|---|---|---|
| Serviço inativo ou de categoria inativa | aceita | 409 `motivo: "servico_indisponivel"`, "Este serviço não está mais disponível." |
| `servicoId` ausente | aceita pedido geral | obrigatório (pedido sem serviço está fora da 002) |
| Observação | gravada, fora da mensagem | 3ª linha `Obs.: {observação}` quando houver |
| Origem do aceite | não registra | grava `aceite_origem` (default `marcado` se o campo faltar) |
| Cliente suspensa | 403 "Site indisponível no momento" | 403 `motivo: "suspenso"`, "Este catálogo está temporariamente indisponível." |
| Cliente sem WhatsApp | grava pedido sem link | 409 `motivo: "sem_whatsapp"` (o front já esconde o botão; defesa) |
| Anti-spam 5 por negócio / 15 por rede em 10 min | já existe (`excedeuLimite`) | mantém; resposta ganha `motivo: "limite"` |
| Toques repetidos | cria um pedido por toque | com `chave` já usada no negócio: devolve o mesmo pedido (200), sem contar no limite |
| Validação | 422 com `campos` | mantém; mensagens alinhadas à spec ("Informe o celular com DDD.", "Informe seu nome") e `motivo: "validacao"` |
| Campo isca | sucesso falso | mantém; resposta com o mesmo formato (inclui nome do serviço e observação na mensagem) |

Ordem no handler: validar → tenant (404/suspenso/sem WhatsApp) → isca → **chave já usada?** (devolve) →
limite (429) → serviço visível (409) → inserir. Corrida de duas inserções com a mesma chave: se o insert não
retornar linha, procurar pela chave antes de tentar outro código.

Todas as consultas filtram por `tenant_id` (serviço, categoria, chave, limite por negócio).

## Template (`template/`)

```
template/
  package.json  tsconfig.json  eslint.config.mjs  next.config.ts  .gitignore  .env.example  README.md
  src/app/layout.tsx          fonte, tema.css, lang pt-BR
  src/app/tema.css            ÚNICO lugar com valores visuais (tokens de _linguagem-visual.md) + @theme do Tailwind
  src/app/page.tsx            busca o catálogo e escolhe o estado; revalidate = 30; generateMetadata
  src/app/loading.tsx         esqueleto (tela Carregando)
  src/app/error.tsx           "Fora do ar" de segurança (Tentar de novo)
  src/app/not-found.tsx       "Catálogo não encontrado" (noindex)
  src/lib/api.ts              carregarCatalogo(): estados + regra da última versão boa (ADR-003)
  src/lib/tipos.ts            tipos da resposta da API
  src/lib/formato.ts          preço (R$ 80,00 | Sob consulta | Gratuito), duração (40 min | 1 h | 1 h 30 min), telefone
  src/lib/vitrine.ts          grupos (categorias + "Outros serviços" | lista única), atalhos
  src/lib/solicitacao.ts      validação, memória no aparelho, versão do aviso, envio e mapeamento de respostas
  src/components/estados.tsx  Indisponível, Fora do ar, Em montagem (EstadoMensagem)
  src/components/vitrine/*    Cabecalho, Atalhos, CartaoCategoria, ItemServico, Foto, Contato, Vitrine
  src/components/solicitar/*  Folha, FormularioSolicitacao, SolicitacaoCriada, AvisoFlutuante
  tests/*.test.mts            só lógica pura (sem React, sem rede real)
```

- Os testes de `template/tests` rodam também no `npm test` da raiz (lógica pura, só imports relativos).
  A raiz exclui `template/` do `tsc` e do ESLint; o template tem `typecheck`, `lint`, `test` e `build` próprios.
- `template/.gitignore` cobre `node_modules`, `.next`, `.env*` (o `.gitignore` da raiz ancora em `/`).

### Estados da página (001)
| Resposta da API | Tela | Indexação |
|---|---|---|
| 200, disponível, com serviços | Catálogo | `noindex` se `previa`; indexável se `ativo` |
| 200, disponível, sem serviços visíveis | Catálogo em montagem | idem |
| 200, `disponivel: false` | Indisponível (sem nome nem contato) | noindex |
| 404 | `notFound()` → Não encontrado | noindex |
| falha (rede, 5xx, JSON inválido) | revalidação lança erro → continua a última versão boa; no build sem versão → Fora do ar | noindex no Fora do ar |

Título: `"{nome} · serviços e preços"`; descrição curta com o nome. Subtítulo fixo "Serviços e preços" (provisório).

### Vitrine (001)
- Grupos: categorias na ordem da API; serviços sem categoria em "Outros serviços" no fim; se não houver nenhuma
  categoria com serviço, lista única sem título.
- Atalhos só com **2+ categorias de verdade** (provisório: 1 categoria + "Outros serviços" não tem atalhos);
  quando aparecem, "Outros serviços" é o último. Fixos no topo, rolagem horizontal, ativo conforme a seção visível.
- Foto: `<img loading="lazy">` 80 px; em `onError` o item vira "sem foto" (client component pequeno). Sem `next/image`
  para não depender de `remotePatterns` por cliente.
- Contato: só campos preenchidos; WhatsApp `https://wa.me/{numero}` sem texto; mapa via `mapsUrl`; no computador,
  coluna fixa à direita. Em montagem, o WhatsApp é botão central e não se repete no bloco de contato.
- "Solicitar" só aparece se `negocio.whatsapp` existir (002 regra 10).

### Solicitação (002)
- Folha (celular) / janela 480 px (computador) por cima da página.
- Validação local igual à da API (nome 2–80; celular 10–13 dígitos; observação até 300 com contador); erros só
  depois de tocar em enviar; botão "Enviando…" desativado durante o envio.
- **Memória no aparelho** (`localStorage`, chave por slug): `{ nome, telefone, aceite: { versao } }`. `versao` =
  hash do texto do aviso já com o nome do negócio: mudou o texto ou o nome, pede "Concordo" de novo. Falha de
  `localStorage` (modo anônimo) é ignorada. "Não é você? Limpar" apaga tudo. Observação não é lembrada.
  Os dados só são salvos depois de pedido criado.
- **Chave de envio:** `crypto.randomUUID()` ao abrir o formulário; a mesma em reenvios; nova depois do sucesso.
- Respostas: 201/200 → tela Solicitação criada e `window.location.href = whatsapp.url` (fallback com "Abrir o
  WhatsApp", "Copiar mensagem" e número formatado); `suspenso` → página vira Indisponível no cliente;
  `servico_indisponivel` → fecha a folha, tira o serviço da lista e mostra aviso flutuante; `limite` e falha de
  rede/5xx → aviso no topo da folha com os dados mantidos; `validacao` → erro no campo.

## Ordem das tasks (issues)
| # | Task | Depende de |
|---|---|---|
| #11 | [002] Gravar origem do aceite e chave de envio nas solicitações (dados) | - |
| #12 | [002] Aplicar as regras de envio na API de solicitações | #11 |
| #13 | [001] Omitir categorias vazias e reduzir o cache do catálogo para 30 s | - |
| #14 | [001] Criar o app template com tokens, cliente da API e estados da página | - |
| #15 | [001] Montar a vitrine do catálogo no template | #14 |
| #16 | [002] Implementar a lógica da solicitação no template | #12, #14 |
| #17 | [002] Montar as telas da solicitação no template | #15, #16 |
| #18 | [001/002] Guia de deploy do template e dados de volume para QA | #17 |

## Riscos
- **Prazo de 60 s:** ISR 30 s + CDN 30 s. ISR e CDN servem a versão antiga na primeira visita depois do prazo
  e atualizam em segundo plano; com pouco tráfego a mudança aparece na visita seguinte. Aceitável para a spec
  (o teste é recarregar). Se o QA medir acima de 60 s, baixar para 20 s.
- **Build com a API fora:** o build não falha; gera "Fora do ar" e tenta de novo a cada 30 s.
- **Duas fontes de validação** (API e template): o template copia as regras; a API é a autoridade.
  Testes dos dois lados cobrem os mesmos limites.
- **Popup do WhatsApp bloqueado** após o `await`: usamos navegação na mesma aba e mantemos a tela de fallback.
- **Pedidos da prévia:** apagados na publicação pela spec 003 (fora deste plano).
- **150 fotos:** lazy loading e miniaturas de 80 px; fotos vêm do Vercel Blob no tamanho enviado (otimização
  de imagem fica para depois se o QA notar lentidão).
- **Template no mesmo repositório do core:** um projeto Vercel apontando para `template/` redeploya a cada commit
  do core; para clientes com visual próprio, o Nathan copia a pasta para um repositório da cliente (ADR-001).
