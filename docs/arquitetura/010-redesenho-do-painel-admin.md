# Plano: Redesenho do painel admin · navegação por seções e cadastro rápido de produtos (010)

- Spec: `docs/specs/010-redesenho-do-painel-admin.md` (aprovada)
- Telas: `docs/design/010-redesenho-do-painel-admin.md` (aprovadas, página "010 · Admin"; artboards `Admin010-*.dc.html`)
- Tokens: `docs/design/_linguagem-visual.md` e ADR-002 · Decisão nova: ADR-010 (admin grava pelo `catalogo-dados`)
- Não depende da 009. Painel da cliente, site e API pública **não mudam**.

## Visão geral

```
/admin                                  Clientes (lista + busca)            CascaAdmin
/admin/clientes/nova                    Nova cliente                        CascaAdmin
/admin/clientes/[id]                    → redirect para /catalogo
/admin/clientes/[id]/layout.tsx         cabeçalho da cliente + 4 seções     CascaCliente (abas embaixo | menu lateral)
  ├── catalogo                          lista por categoria
  │     ?produto=<uuid>                 painel do produto (editar)
  │     ?produto=novo[&categoria=<uuid>] painel do produto (novo)
  │     ?categorias=1                   painel de categorias
  ├── pedidos                           ("Pedidos" | "Solicitações" pelo vocabulário)
  ├── dados                             Dados do negócio + Regras de venda (só Produtos)
  ├── publicacao                        Publicação e acesso, plano, status, tipo, Excluir cliente
  └── publicar                          confirmação de publicação (já existe; só muda o "voltar")
```

**Sem mudança de schema e sem migração.** Tudo que a spec pede já existe no banco: `servicos.ordem` e
`categorias.ordem` (setas), `servicos.ativo` e `categorias.ativo` (interruptores), `servicos.preco_centavos`
(cópia do preço da forma principal, 008), `servicos.foto_url`.

### Por que search params para o produto e as categorias
O produto e as categorias abrem **sobre** o Catálogo (spec r15: fechar não perde a posição da lista). Com
`?produto=` a lista continua montada, recarregar reabre o mesmo produto (r2) e o voltar do navegador fecha o
painel. Abrir/fechar usa `router.push(url, { scroll: false })`. Rotas interceptadas/paralelas resolveriam o
mesmo com mais arquivos e mais casos de borda; não valem aqui.

## Autorização e isolamento
- `exigirAdmin()` em **toda** página e layout do admin (o layout não roda de novo em toda navegação, então a
  página também confere) e em **toda** server action.
- O tenant vem da rota. `[id]/layout.tsx` valida uuid e existência; inexistente → `notFound()` → "Cliente não
  encontrada" + "Voltar para clientes" (`src/app/admin/(painel)/clientes/not-found.tsx`; conferir em
  `node_modules/next/dist/docs/` como o `not-found` do segmento pai captura o `notFound()` do layout filho).
- Toda query de dados da cliente filtra por `tenant_id`. O produto aberto por `?produto=` é carregado com
  `tenant_id = [id] and id = produto`; id de outra cliente na URL = painel não abre (igual a inexistente).
- Actions de catálogo: ADR-010 (casca fina sobre `catalogo-dados`, tenant validado, sem regra de suspensão).

## Server actions

### `src/app/admin/catalogo-actions.ts` (novo, `"use server"`)
Todas com o helper `comAdmin(tenantId, fn)`: `exigirAdmin()` → tenant uuid + existente (senão
`{ erro: "Cliente não encontrada." }`) → chama `catalogo-dados` → em `ok` faz
`revalidatePath(`/admin/clientes/${id}`, "layout")`. Retorno: `ResultadoDados`.

| Action | Usa | Para |
|---|---|---|
| `criarCategoriaAdmin(tenantId, nome)` | `criarCategoria` (passa a devolver `id`) | painel de categorias e "+ Nova categoria" no produto (r18) |
| `renomearCategoriaAdmin(tenantId, id, nome)` | `renomearCategoria` | r24 |
| `moverCategoriaAdmin(tenantId, id, "cima"\|"baixo")` | `moverItem(…, "categorias", …)` | r13 |
| `alternarCategoriaAdmin(tenantId, id, ativo)` | `ativarCategoria` | r24 |
| `apagarCategoriaAdmin(tenantId, id)` | `apagarCategoria` | r24 (itens ficam sem categoria, 004 r12) |
| `criarProdutoAdmin(tenantId, fd)` | `criarServico` | r19, r20 (entra no fim da categoria) |
| `salvarProdutoAdmin(tenantId, id, fd)` | `salvarServico` | r16, r17 |
| `moverProdutoAdmin(tenantId, id, direcao)` | `moverItem(…, "servicos", …)` | r13 |
| `alternarProdutoAdmin(tenantId, id, ativo)` | `ativarServico` | r11 |
| `apagarProdutoAdmin(tenantId, id)` | `apagarServico` | r23 |

O FormData do produto segue o do painel (`nome`, `descricao`, `preco`/`sobConsulta` ou `formas` em Produtos,
`duracaoMin` só em Serviços, `categoriaId`, `ativo`, `foto`, `removerFoto`). Não existe mais campo `ordem`.

### `src/app/admin/actions.ts` (muda pouco)
- **Saem** (substituídas acima): `criarCategoria`, `salvarCategoria`, `excluirCategoria`, `criarServico`,
  `salvarServico`, `excluirServico` e os auxiliares `dadosServico`, `validarCategoria`, `formasDoFormulario`.
- `criarCliente`: mesmos campos e validações; o `redirect` passa a ser `/admin/clientes/${id}/catalogo` (r3, r8).
- `excluirCliente`: a confirmação compara com o **nome** da cliente (`confirmacao.trim() === t.nome.trim()`, r26),
  não mais com o slug. Continua apagando as fotos do Blob antes do `delete`.
- `publicarCliente`: `redirect` para `/admin/clientes/${id}/publicacao`.
- `revalidatePath` das demais: trocar `/admin/clientes/${id}` por `(…, "layout")` para atualizar o cabeçalho e as
  seções juntos.
- `salvarCliente`, `mudarPlanoCliente`, `mudarTipoCliente`, `mudarStatusCliente`, `salvarRegrasVendaCliente`,
  `reenviarConviteCliente`, `linkDoConviteCliente`, `mudarStatusSolicitacao`: **sem mudança de regra**. Ajuste
  pequeno: as que hoje não devolvem nada (`mudarPlanoCliente`, `mudarStatusCliente`, `mudarStatusSolicitacao`)
  passam a devolver `Resultado` para a tela mostrar o aviso flutuante; `mudarStatusSolicitacao` valida uuid.

### `src/lib/catalogo-dados.ts`
- `criarCategoria` devolve `{ ok: true, id }` (tipo `ResultadoDados` ganha `id?: string`). Nada mais muda.

## Componentes

### Reaproveitados de `src/components/painel/` (sem mudar o comportamento no painel)
| Componente | Onde no admin |
|---|---|
| `interruptor.tsx` | Visível na linha do produto e no formulário; "No site" das categorias |
| `folha-confirmacao.tsx` | excluir produto, apagar categoria, sair sem salvar, excluir cliente (com campo, ver abaixo), confirmações da Publicação |
| `toast.tsx` (`useToast`) | todos os avisos "Salvo…", "Produto oculto do site", erros |
| `campo-foto.tsx` | foto do produto, com a **variante grande** nova (ver abaixo) |
| `formas-venda-campo.tsx` + `src/lib/formas-form.ts` | formas de venda (Produtos) |
| `regras-venda-campo.tsx` | Regras de venda em Dados e regras |
| `segmentado.tsx` | "Valor / Sob consulta", plano, tipo |
| `abas.tsx` (`rotuloSelo`) | selo de pendentes na aba Pedidos |
| `pilula-situacao.tsx` | status do pedido |

**`campo-foto.tsx` ganha `variante?: "padrao" | "grande"`** (padrão = como hoje; o painel não muda). Na grande:
área inteira clicável com prévia grande, arrastar e soltar (`onDragOver`/`onDrop`, usa só o primeiro arquivo),
"Trocar foto" e "Remover foto" como botões, mesma validação (`tipoAceito`, `FOTO_ENTRADA_MAX`, `MSG_FOTO`) e
mesma redução (`reduzirFoto`, ADR-008). O `<input type="file">` sem `capture` já oferece câmera ou galeria no
celular.

`folha-confirmacao.tsx` ganha `children?: React.ReactNode` (renderizado entre o texto e os botões) e
`confirmarDesativado?: boolean`, para o campo "Digite o nome da cliente para confirmar" (r26). Sem esses props, a
folha é a de hoje.

### Novos
| Arquivo | O que é |
|---|---|
| `src/components/admin/casca-admin.tsx` | casca da lista e da nova cliente: menu lateral (computador, item "Clientes" ativo, conta e Sair) e topo no celular |
| `src/components/admin/casca-cliente.tsx` | cabeçalho fixo (voltar, nome cortado com reticências, pílulas tipo/situação/plano, "Ver site") + 4 seções: abas embaixo (celular) e menu lateral da cliente (computador) |
| `src/components/admin/abas-cliente.tsx` | as 4 seções com `aria-current`, rótulos curtos nas abas ("Catálogo", v.Pedidos, "Dados", "Publicação") e completos no menu lateral |
| `src/components/admin/pilulas.tsx` | pílulas de tipo, situação ("Prévia", "Ativa", "Suspensa", textos da spec 010) e plano |
| `src/components/admin/campo-busca.tsx` | campo de busca com "Limpar busca" (padrão de `catalogo-busca.tsx` do painel) |
| `src/components/admin/estado-vazio.tsx` | cartão de vazio / "Nada encontrado para “x”" + botão |
| `src/components/admin/use-sair-sem-salvar.ts` | hook: `beforeunload` + intercepta cliques em links internos quando há alteração (mesma técnica do `servico-form.tsx` do painel) |
| `src/lib/admin-catalogo.ts` | funções puras: montar grupos (categoria → itens, primeiro/último, "Sem categoria" no fim, lista única sem categorias), filtrar clientes por nome/endereço (`casa` de `src/lib/busca.ts`) |

Telas em `src/app/admin/(painel)/`: `page.tsx` + `lista-clientes.tsx`; `clientes/nova/page.tsx` (reaproveita
`nova-cliente-form.tsx` e `opcoes-tipo.tsx`); `clientes/[id]/layout.tsx`, `page.tsx` (redirect),
`catalogo/{page,catalogo-lista,produto-painel,campo-categoria,categorias-painel}.tsx`, `pedidos/page.tsx`,
`dados/page.tsx`, `publicacao/{page,excluir-cliente}.tsx`. Os formulários atuais `dados-form.tsx`,
`regras-venda-form.tsx`, `publicacao-card.tsx`, `tipo-form.tsx` são movidos para as seções e reestilizados;
`servico-form.tsx`, `nova-categoria-form.tsx` e `filtro-nome.tsx` são apagados quando o Catálogo novo entra.

### Tokens (ADR-002)
`src/app/globals.css` ganha os tokens de `_linguagem-visual.md` no `@theme inline` (`--color-fundo`,
`--color-superficie`, `--color-borda`, `--color-borda-forte`, `--color-divisor`, `--color-texto`,
`--color-texto-2`, `--color-texto-3`, `--color-etiqueta`, `--color-destaque`, `--color-erro` `#B91C1C`,
`--color-erro-fundo` `#FEF2F2`, `--color-erro-borda` `#FECACA`, `--color-aviso` `#92400E`,
`--color-aviso-fundo` `#FEF3C7`, `--color-aviso-borda` `#FDE68A`, raios `--radius-cartao` 16px,
`--radius-controle` 10px, `--radius-principal` 12px). Código **novo** do admin usa só essas classes
(`bg-fundo`, `text-texto-2`, `rounded-cartao`…). Um teste varre `src/components/admin` e `src/app/admin` e falha
com cor hex (com lista de exceção para os arquivos antigos ainda não reescritos, esvaziada até a última issue). Os
componentes reaproveitados do painel ficam como estão (fora do escopo: o painel não muda).

## Comportamentos que valem para mais de uma issue
- **Visível na lista (r11):** otimista; chama `alternarProdutoAdmin`; aviso `v.itemOculto` / `v.itemVisivel`; erro →
  volta o interruptor e mostra o erro. Item oculto: pílula "Oculto".
- **Setas (r13):** `moverProdutoAdmin`/`moverCategoriaAdmin`; desativadas nas pontas; no celular aparecem no modo
  "Ordenar" (troca o interruptor pelas setas); no computador ficam sempre na linha.
- **Preço na lista (r10):** `formatarPreco(servicos.preco_centavos)` (em Produtos já é o da forma principal).
- **Busca (r7, r12):** no cliente, `casa()` de `src/lib/busca.ts` (ignora maiúsculas, acentos e ordem); 200 clientes e
  500 produtos filtram em memória sem servidor.
- **Avisos:** salvar → "Salvo. No site em até 1 minuto."; falha de rede/exceção → "Não foi possível salvar. Tente de
  novo." sem perder o digitado; erros de validação no campo (`campos` do `ResultadoDados`), borda vermelha e rolagem
  até o primeiro erro.
- **Alterações não salvas (r22):** `use-sair-sem-salvar` no painel do produto (fechar, trocar de seção, voltar) com a
  folha do painel da cliente: "Sair sem salvar?" / "Você fez alterações que ainda não foram salvas. Se sair agora,
  elas serão perdidas." / "Sair sem salvar" / "Continuar editando".
- **Vocabulário (r5):** tudo por `vocabulario(t.tipo)`. Textos novos entram em `src/lib/vocabulario.ts` nos dois
  conjuntos (frases inteiras): `itemOculto` ("Produto oculto do site" / "Serviço oculto do site"), `itemVisivel`,
  `itemAqui` ("+ Produto aqui"), `nenhumItemAinda` ("Nenhum produto ainda"), `cadastrarPrimeiro` ("Cadastrar o
  primeiro produto"), `excluirItem` ("Excluir produto").

## Respostas às "Dúvidas para o Produto" do registro de design (o código já responde)
1. **Campos de Nova cliente** (hoje, `criarCliente` + `nova-cliente-form.tsx`): Nome do negócio (obrigatório,
   "Informe o nome."); Endereço (slug), opcional, placeholder "gerado a partir do nome" (o servidor faz `slugify`:
   minúsculas, sem acento, outros caracteres viram hífen, até 60; inválido: "Endereço (slug) inválido."; repetido:
   "Já existe uma cliente com esse endereço (slug)."); Plano Start/Pro (padrão Start); Tipo do catálogo
   (obrigatório, sem pré-marcação, "Escolha o tipo do catálogo."). **Não há e-mail na criação**: ele é cadastrado
   em Dados e regras antes de publicar (vai para o convite). O dev tira o e-mail do desenho e mantém o Plano; não
   usar o texto "Só letras minúsculas, números e hífen".
2. **Textos oficiais** (o dev usa estes, não os provisórios do desenho):
   - nome do item: "O nome precisa ter pelo menos 2 caracteres." / "O nome pode ter até 80 caracteres."
     (`catalogo-dados.ts`);
   - preço (Serviços): "Informe um preço entre R$ 0,00 e R$ 99.999,99, ou marque \"Sob consulta\"."; formas de
     venda (Produtos): mensagens de `src/lib/formas-venda.ts`;
   - categoria: vazia "Dê um nome para a categoria."; repetida "Você já tem uma categoria com esse nome.";
   - foto: "Use uma foto JPG, PNG ou HEIC de até 10 MB." (`MSG_FOTO`); se o envio ao Blob falha, o item é salvo
     sem foto com o aviso `v.itemSalvoSemFoto` (comportamento da 004);
   - categoria desativada: `v.categoriaDesativada` ("Categoria desativada: nenhum destes produtos aparece no site").
3. **Modo "Ordenar" no celular:** adotado como desenhado (telas aprovadas); não muda regra.
4. **Estados do pedido:** três, `pendente` / `confirmado` / `nao_enviou` → "Pendente", "Confirmado", "Não enviou"
   (`ROTULO_STATUS_SOLICITACAO`). Não existe "Concluído".
5. **Vazio de Serviços:** `v.nenhumPedidoAinda` = "Nenhuma solicitação ainda." (Produtos: "Nenhum pedido ainda.").
6. **Tipo do catálogo:** em prévia, "Trocar o tipo não apaga nada: categorias, itens, fotos e pedidos ficam.";
   fora de prévia, `MSG_TIPO_TRAVADO` "O tipo só muda em prévia. Volte para prévia para trocar."
7. **O que Excluir cliente apaga:** a cliente e, em cascata, categorias, itens, formas de venda, pedidos e convites,
   mais as fotos no Blob. Texto oficial de hoje: "Apaga a cliente, categorias, {v.itens}, fotos e {v.pedidos}. Não
   tem volta." **Não** apaga a conta de login da cliente (`user.tenant_id` vira nulo), ver riscos.
8. **Dica da foto:** não repete formatos (o painel não repete); a mensagem aparece só no erro.
9. **Pedidos no admin:** a 009 não está implementada; o pedido tem um item só (`servico_nome`). A seção mostra o
   que o admin mostra hoje (código, nome, item, celular, data/hora, "Concordo marcado/lembrado", observação,
   status e os botões Confirmar / Não enviou / Pendente) com busca por código ou nome e "Ver mais" de 30 em 30
   (`listar()` de `src/lib/solicitacoes-painel.ts`, filtrada por tenant), e o aviso de retenção que já existe:
   "Pedidos com mais de 12 meses são apagados automaticamente." Itens e total entram quando a 009 for feita.

Outras divergências do desenho resolvidas pela spec/código:
- **Suspensa:** a nota do desenho diz "tudo só leitura"; vale a spec (004 r4, 010 casos de borda): o admin edita
  tudo; o cabeçalho só mostra a situação.
- **Dados e regras:** o desenho omite "Endereço (slug)" e "E-mail"; eles continuam no formulário Dados do negócio
  (são os 8 campos de hoje do `salvarCliente`: nome, slug, WhatsApp, Instagram, e-mail, horário, endereço, link do
  mapa). Trocar o e-mail segue a 003 (`trocarEmail`).

## Dúvidas que só o produto decide (o plano segue com o padrão indicado)
1. **Confirmações da r27.** Hoje só "Publicar" tem confirmação (página `/publicar`). Suspender, trocar plano e
   trocar tipo mudam na hora, e as specs 006/007 não definem textos de confirmação. Padrão do plano: folha de
   confirmação com textos provisórios — Suspender: "Suspender {nome}?" / "O site sai do ar em até 1 minuto e o
   painel da cliente fica só para leitura."; Plano: "Mudar para o plano {Pro|Start}?" / "Vale na hora para o painel
   da cliente."; Tipo (em prévia): "Mudar o tipo para {Produtos|Serviços}?" / texto do item 6 acima. O produto
   confirma ou troca os textos.
2. **Falha ao enviar a foto ao servidor.** A spec 010 diz "mostra a mensagem no campo e mantém o resto"; a 004 (que
   a 010 diz não mudar) salva o item sem foto e avisa. Padrão do plano: comportamento da 004 (arquivo inválido é
   barrado no campo antes de enviar; falha do Blob salva sem foto com `v.itemSalvoSemFoto`).
3. **Validação de Dados do negócio no admin.** Hoje o admin aceita WhatsApp e link do mapa sem a validação da 004
   (o painel valida). A r25 manda manter "as regras de hoje"; padrão do plano: não muda. Alinhar com a 004 é decisão
   de produto (seria outra spec).
4. **Excluir cliente deixa a conta de login.** A conta (`user`) da cliente fica sem negócio e o e-mail continua
   ocupado (único), então recriar a cliente com o mesmo e-mail falha. Comportamento atual, fora desta spec;
   registrar para uma spec futura se o Nathan quiser.

## Riscos
- **Isolamento com tenant na URL:** o admin vê todas as clientes, mas cada action precisa conferir que o item é da
  cliente da rota. Mitigação: ADR-010 + teste de acesso cruzado nas actions/loader do produto.
- **Auth só no layout:** layouts não re-renderizam em toda navegação; por isso `exigirAdmin()` também em cada página
  e action.
- **Perder digitação:** painel do produto com `?produto=` + navegação client-side; o hook de saída cobre links, voltar
  (`popstate`) e fechar aba. QA testa trocar de aba com alteração.
- **500 itens:** lista renderiza tudo (sem paginação) com miniaturas `loading="lazy"`; filtro em memória. Se travar
  em celular fraco, a mitigação é `content-visibility: auto` nos grupos, não paginação.
- **Mudança de mensagens no admin:** ao usar `catalogo-dados`, o admin passa a recusar nomes de 1 caractere etc.
  (regra da 004, desejada pela r28). Itens antigos fora da regra só falham ao serem salvos de novo.
- **Rota `clientes/nova` vs `clientes/[id]`:** segmento estático tem precedência; o layout `[id]` valida uuid, então
  qualquer outro texto cai em "Cliente não encontrada".
- **Next 16:** conferir em `node_modules/next/dist/docs/` `searchParams`/`params` como Promise, `not-found` e
  `redirect` antes de codar (AGENTS.md).

## Issues (ordem: base → seções → cadastro de produto → computador)
| # | Issue | Depende de |
|---|---|---|
| #104 | Casca do admin, tokens e lista de clientes com busca | — |
| #105 | Actions do catálogo no admin sobre `catalogo-dados` (ADR-010) e excluir cliente pelo nome | — |
| #106 | Casca da cliente: cabeçalho, 4 seções com endereço próprio e "Cliente não encontrada" | #104, #105 |
| #107 | Nova cliente em página própria | #104, #106 |
| #108 | Seção Catálogo: lista por categoria, busca, Visível na lista, setas e vazios | #105, #106 |
| #109 | Painel de categorias | #108 |
| #110 | Seção Pedidos / Solicitações | #105, #106 |
| #111 | Seção Dados e regras | #106 |
| #112 | Seção Publicação e plano e Excluir cliente | #105, #106 |
| #113 | Campo de foto grande com arrastar e soltar | #104 |
| #114 | Painel do produto: formulário, salvar, excluir e alterações não salvas | #108, #113 |
| #115 | Produto: "+ Nova categoria", "Salvar e cadastrar outro" e "+ Produto aqui" | #114, #109 |
| #116 | Computador: tabela de clientes, setas na linha e produto ao lado da lista | #104, #108, #115 |

Um PR por issue, cada um com `Closes #N`.
