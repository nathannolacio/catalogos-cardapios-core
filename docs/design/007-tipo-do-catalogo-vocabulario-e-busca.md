---
spec: 007
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Tipo do catálogo, vocabulário e busca

Página **"007 · Tipo e busca"** do mesmo artifact da fase 2. Segue `docs/design/_linguagem-visual.md`; exemplo de
produtos: "Doces da Lu".

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Site de produtos (celular) | "Produtos e preços", campo "Buscar produtos" acima dos atalhos, botão "Adicionar" |
| Buscando | texto "choc bran", atalhos somem, resultados num cartão com a categoria acima de cada item e o trecho achado em destaque, "×" para limpar |
| Busca sem resultado | "Nenhum produto encontrado para "…"." e "Limpar busca" |
| Painel de produtos · catálogo | busca sempre visível, "Novo produto", menu "Pedidos", linha com preço e número de formas |
| Painel · buscando | filtro de categorias some, item desativado aparece com a etiqueta |
| Admin · Nova cliente (computador) | escolha "Tipo do catálogo" em dois cartões, nada marcado, erro "Escolha o tipo do catálogo." ao criar |
| Admin · Tipo na tela da cliente | prévia: seletor Serviços/Produtos com a explicação de que nada é apagado; ativa: seletor travado com cadeado e "O tipo só muda em prévia. Volte para prévia para trocar." |

Estados sem tela própria (nota "Comportamento" no artifact): busca só com espaços (lista inteira), menos de 15 itens
(sem campo), cliente vê o tipo só como informação em Dados do negócio (tela 4 da 008), admin · catálogo da cliente
igual ao painel, serviços com 15+ itens usam "Buscar serviços".

## Componentes
- Reutilizados: cabeçalho, atalhos, cartão de categoria e item da 001; casca, lista e botão flutuante do painel (004); seletor segmentado; estado de mensagem.
- Novos: **campo de busca** (46 px, ícone, "×" de 44 px; borda escura quando tem texto), **destaque do trecho achado** (fundo cinza), **cartão de opção** (rádio grande com título e explicação, usado também nas regras de venda da 008).

## Decisões de interação
- A busca fica presa no topo junto com os atalhos ao rolar, para buscar de qualquer ponto da lista.
- Resultados num cartão único ("Resultados · N produtos") com o nome da categoria em cima de cada item, em vez de manter os cartões de categoria.
- No painel, enquanto há texto na busca, o filtro de categorias some (os dois juntos confundem).
- No admin, trocar o tipo em prévia vale na hora, sem confirmação, porque nada é apagado.

## Decisões do Nathan (04/12)
Respondeu "OK" às sugestões:
- Trocar o tipo em prévia sem confirmação está ok? **Decidido:** Sim, porque nada se perde e dá para voltar.
