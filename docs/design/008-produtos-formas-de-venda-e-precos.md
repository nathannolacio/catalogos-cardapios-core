---
spec: 008
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Produtos · formas de venda, atacado e pedido mínimo

Página **"008 · Formas de venda"** do mesmo artifact. Só aparece para clientes do tipo Produtos.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Novo produto | uma forma "Unidade" pronta, só falta o preço; lixeira desativada (última forma); "Adicionar forma de venda (1 de 5)" |
| Editar produto | 4 formas com ↑↓ e lixeira, "Principal" na primeira, atacado pela quantidade (preço + "A partir de"), erros ao salvar: atacado maior que o normal e forma sem nome (com as sugestões em pílulas) |
| Apagar forma | folha de confirmação |
| Dados do negócio › Regras de venda | "Vende no atacado?" com 3 cartões de opção, valor dentro de "pelo valor do pedido" (erro de campo vazio), pedido mínimo, tipo do catálogo e plano só leitura |
| Site · catálogo | forma principal em destaque, outras formas em linhas curtas, "Atacado: R$ X a partir de N", produto de uma forma "Unidade" só com preço, "Sob consulta", faixa "Pedido mínimo" |
| Site em 360 px | produto de nome longo com 5 formas, todas com atacado, botão "Adicionar" visível |
| Faixa do topo | só mínimo; mínimo + atacado pelo valor; só atacado pelo valor; sem nenhum, não aparece |

Estados sem tela própria (nota no artifact): modo "pelo valor do pedido" mostra só "Preço de atacado" na forma (sem
"A partir de"); modo "Não" esconde o atacado; "Sob consulta" esconde valor e atacado; na 5ª forma o botão de adicionar
some; admin usa o mesmo formulário; suspensa vê tudo só leitura (006).

## Componentes
- Reutilizados: formulário do serviço (004), seletor segmentado "Valor / Sob consulta", setas ↑↓ das categorias, folha de confirmação, cartão de opção (007).
- Novos: **cartão de forma de venda** (nome com sugestões, detalhe, preço, bloco cinza de atacado), **etiqueta "Principal"**, **faixa do topo** do site, **linhas de formas** no item do site.

## Decisões de interação
- Cada forma é um cartão próprio dentro de "Formas de venda", com os controles no topo, para caber em 360 px sem tabela.
- Sugestões de nome como pílulas que preenchem o campo ao tocar (mais fácil que lista suspensa no celular).
- Regras de venda ficam no fim de "Dados do negócio", não numa aba nova, porque mudam pouco.
- No site, o botão "Adicionar" fica sempre na linha do preço principal; as outras formas vêm abaixo, sem botão próprio (a escolha da forma é na folha da 009).

## Decisões do Nathan (04/12)
Respondeu "OK" às sugestões:
- No modo "pelo valor do pedido", o site mostra o preço de atacado de cada forma? **Decidido:** Sim, "Atacado: R$ 20,00", sem "a partir de", para o cliente ver a vantagem.
