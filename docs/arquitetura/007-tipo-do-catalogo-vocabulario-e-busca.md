# Plano: Tipo do catálogo (serviços ou produtos), vocabulário e busca (007)

- Spec: `docs/specs/007-tipo-do-catalogo-vocabulario-e-busca.md` (aprovada)
- Telas: `docs/design/007-tipo-do-catalogo-vocabulario-e-busca.md` (aprovadas, página "007 · Tipo e busca")
- Prioridade: MVP (pedido do Nathan em 05/12: o primeiro lead vende produtos).

## Visão geral

```
tenants.tipo  (servicos | produtos)           ← admin escolhe ao criar; troca só em prévia
     │
     ├── src/lib/vocabulario.ts   → textos do painel e do admin (vocabulario(tipo))
     ├── GET /api/catalogo/{c}    → campo novo "tipo"
     │        └── template/src/lib/vocabulario.ts → textos do site (cópia, o template não importa src/)
     └── busca: template/src/lib/busca.ts (site) e src/lib/busca.ts (painel e admin), mesma regra
```

Sem tabela nova. As URLs continuam as mesmas (`/painel/catalogo/servicos/...`, `/painel/solicitacoes`):
só os textos mudam. Renomear rotas e tabelas não traz nada para a cliente e quebraria links salvos.

## Modelo de dados (uma migração)

| Tabela | Mudança | Motivo |
|---|---|---|
| `tenants` | enum `tipo_catalogo` (`servicos`, `produtos`); coluna `tipo tipo_catalogo not null default 'servicos'` | r1, r2: as clientes que já existem viram Serviços pela migração. O default do banco existe só para elas; a action de criar exige o tipo (r1). |

`servicos.duracao_min` fica como está. Em Produtos a duração não aparece e **não é apagada** (r4, r7): as
actions de salvar item mantêm o valor gravado quando a cliente é de Produtos (o formulário não manda o campo).

## Regras de servidor

- `criarCliente` (admin): `tipo` obrigatório, um de `servicos | produtos`; sem ele devolve "Escolha o tipo do catálogo."
- `mudarTipoCliente` (admin, nova): `exigirAdmin()`; só grava se `status = 'previa'`. Ativa ou suspensa: recusa com
  "O tipo só muda em prévia. Volte para prévia para trocar." (borda "por fora da tela").
- Painel da cliente: nenhuma action recebe `tipo`. O tipo aparece só como informação em Dados do negócio.
- API pública: `statusPublico()` passa a ter `tipo`. Fronts antigos ignoram o campo; o template trata ausência como
  `servicos`.
- O cache da API pública (60 s) já cobre "textos mudam em até 60 s no site".

## Vocabulário

`src/lib/vocabulario.ts` exporta `vocabulario(tipo)` com os textos da tabela da regra 6 e os demais textos do painel
(serviço → produto, solicitação → pedido). O template tem a sua cópia em `template/src/lib/vocabulario.ts`. Testes
garantem que o conjunto Serviços é igual aos textos de hoje (r2: clientes atuais não veem mudança).

| Chave | Serviços | Produtos |
|---|---|---|
| `item` / `itens` | serviço / serviços | produto / produtos |
| `Item` / `Itens` | Serviço / Serviços | Produto / Produtos |
| `novoItem` | Novo serviço | Novo produto |
| `pedido` / `pedidos` | solicitação / solicitações | pedido / pedidos |
| `Pedido` / `Pedidos` | Solicitação / Solicitações | Pedido / Pedidos |
| `subtitulo` (site) | Serviços e preços | Produtos e preços |
| `outros` (site) | Outros serviços | Outros produtos |
| `botao` (site) | Solicitar | Adicionar |
| `buscar` (site) | Buscar serviços | Buscar produtos |

Gênero: "serviço" e "produto" são masculinos, "solicitação" é feminino e "pedido" masculino. Frases com artigo ou
adjetivo (ex.: "Nenhuma solicitação" × "Nenhum pedido", "Solicitação criada" × "Pedido criado") ficam como chaves
inteiras no vocabulário, nunca montadas por concatenação.

No tipo Produtos, até a spec 009, "Adicionar" abre a mesma folha de hoje para um item, com o título "Fazer pedido".

## Busca

Regra única nos dois lados (função pura, testada):
- `normalizar(s)`: minúsculas, sem acentos (NFD sem marcas), espaços colapsados.
- `casa(item, consulta)`: cada palavra da consulta aparece em `normalizar(nome + " " + descricao)`, em qualquer ordem.
  Painel e admin buscam só pelo nome (r12).
- Consulta só com espaços = sem filtro.
- `trechos(nome, consulta)`: faixas do nome original a destacar (índices mapeados caractere a caractere, para os
  acentos não deslocarem o destaque).

Site: filtro no navegador sobre o catálogo já carregado (funciona sem internet, r10 e borda "Erro"). Campo aparece
com 15 ou mais itens visíveis (r9). Resultados num cartão único "Resultados · N produtos" com a categoria acima de
cada item; atalhos somem enquanto há texto. 500 itens: filtro O(n) com `useDeferredValue`, sem travar a digitação.

Painel e admin: filtro no cliente sobre a lista já carregada, sempre visível; no painel o filtro de categorias some
enquanto há texto.

## Issues

1. **[007] Tipo do catálogo no banco, no admin e na API**: migração, `criarCliente` com tipo, cartão de opção na
   Nova cliente, seletor na tela da cliente (travado fora de prévia), `mudarTipoCliente`, `tipo` na API.
2. **[007] Textos por tipo no painel e no admin**: `src/lib/vocabulario.ts`, troca dos textos fixos, duração some e é
   preservada em Produtos, tipo como informação em Dados do negócio. Depende de 1.
3. **[007] Textos por tipo e busca no site (template)**: `vocabulario.ts` e `busca.ts` do template, campo de busca,
   resultados, estado vazio. Depende de 1.
4. **[007] Busca na lista do catálogo no painel e no admin**: `src/lib/busca.ts`, campo na lista. Depende de 2.

Por pedido do Nathan (MVP), as quatro saem num PR só, com um commit por issue.
