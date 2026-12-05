---
id: 008
titulo: Produtos · formas de venda, atacado e pedido mínimo
status: aprovada
---

# Produtos · formas de venda, atacado e pedido mínimo

Base: conversa com o Nathan em 04/12 · Depende de: 007 (tipo Produtos) · Segue esta: 009 (carrinho e pedido com vários itens) · Afeta: 001, 004.

## Conceito
Uma loja ou distribuidora vende o mesmo produto de jeitos diferentes (unidade, pacote, caixa), às vezes com preço
de varejo e de atacado, e às vezes só aceita pedidos a partir de um valor. Esta spec define **como a cliente do tipo
Produtos cadastra isso e como o site mostra**. Tem que servir para todos os cenários sem obrigar ninguém a usar o
que não precisa: a loja simples, que vende por unidade com um preço só, cadastra igual a um serviço hoje. O cálculo
no carrinho e o envio do pedido são da spec 009.

## Telas envolvidas
- **Painel da cliente e admin · Produto:** formulário do produto ganha as formas de venda, cada uma com preço e,
  se a loja vende no atacado, preço de atacado.
- **Painel da cliente e admin · Regras de venda** (nova seção em "Dados do negócio", só no tipo Produtos): pedido
  mínimo e como funciona o atacado.
- **Site · Catálogo:** cada produto mostra o preço e as formas; o topo mostra pedido mínimo e regra de atacado.

## Regras

### Formas de venda
1. **Todo produto tem de 1 a 5 formas de venda.** Cada forma tem: **nome** (obrigatório, 1 a 40 caracteres, com
   sugestões "Unidade", "Pacote", "Caixa", "Fardo", "Display", "Kg"; pode digitar outro), **detalhe** (opcional, até
   40, ex.: "com 50 un", "500 g") e **preço** (como hoje: R$ 0,00 a R$ 99.999,99, ou "Sob consulta").
2. **Produto novo** já vem com uma forma "Unidade". Quem vende só por unidade não precisa mexer em nada além do preço.
3. **Ordem das formas:** a cliente escolhe a ordem (setas ↑↓, como nas categorias). A primeira é a principal: é o
   preço que aparece em destaque no site.
4. **Nome de forma não repete** dentro do mesmo produto (sem diferenciar maiúsculas e acentos).
5. **Apagar uma forma** pede confirmação; não é possível apagar a última (todo produto tem ao menos uma).

### Atacado
6. **Regras de venda da loja** têm a opção "Vende no atacado?" com três respostas:
   - **Não** (padrão): só existe um preço por forma. Serve para varejo puro e também para quem **vende só no
     atacado**: nesse caso o preço cadastrado já é o de atacado, e o pedido mínimo (regra 11) faz o resto.
   - **Sim, pela quantidade do item:** cada forma pode ter um preço de atacado e a quantidade a partir da qual ele
     vale (ex.: caixa a R$ 40,00, ou R$ 36,00 a partir de 5 caixas).
   - **Sim, pelo valor do pedido:** a loja define um valor (ex.: R$ 300,00); quando o pedido atinge esse valor, todos
     os itens que têm preço de atacado passam a custar o preço de atacado.
7. **Preço de atacado é opcional por forma.** Forma sem preço de atacado custa sempre o preço normal.
8. **Preço de atacado tem que ser menor** que o preço normal da mesma forma; se não for: "O preço de atacado precisa
   ser menor que o preço normal." Forma "Sob consulta" não tem preço de atacado.
9. **Quantidade para atacado** (no modo pela quantidade): número inteiro de 2 a 9.999, obrigatório quando há preço
   de atacado.
10. **Trocar o modo de atacado** guarda os preços de atacado já cadastrados. Ao voltar para "Não", eles somem do site
    e do formulário, mas não são apagados.

### Pedido mínimo
11. **Pedido mínimo** é opcional: "Sem pedido mínimo" (padrão) ou um valor de R$ 1,00 a R$ 99.999,99. O efeito no
    carrinho está na 009.

### No site
12. **Cada produto mostra:** nome, foto, descrição (como hoje) e a forma principal com preço, ex.: "R$ 2,50 · Unidade".
    Se houver mais formas, aparecem abaixo em linhas curtas: "Pacote com 10 · R$ 22,00", "Caixa com 50 · R$ 95,00".
    Produto com uma forma só chamada "Unidade" mostra só o preço, sem a palavra.
13. **Atacado pela quantidade:** a forma mostra também "Atacado: R$ 2,00 a partir de 10".
14. **Topo do catálogo:** quando existirem, aparecem em uma faixa discreta "Pedido mínimo: R$ 100,00" e (no modo
    pelo valor do pedido) "Preço de atacado em pedidos a partir de R$ 300,00".
15. **Tipo Serviços não muda:** nada desta spec aparece para clientes de serviços.

## Casos de borda
- **Vazio:** forma sem nome → "Dê um nome para a forma de venda." Pedido mínimo em branco → sem pedido mínimo.
  Modo "pelo valor do pedido" sem valor → "Informe a partir de quanto vale o atacado."
- **Erro:** salvar com preço de atacado maior ou igual ao normal → mensagem da regra 8 no campo; nada é salvo.
- **Sem permissão:** cliente de Serviços não vê formas, atacado nem regras de venda. A cliente suspensa vê tudo só
  para leitura (006).
- **Muitos itens:** produto com 5 formas, todas com atacado, cabe no cartão em 360 px sem esconder o botão
  "Adicionar". Loja com 500 produtos e 5 formas em cada carrega sem travar.
- **Todas as formas "Sob consulta":** o produto aparece com "Sob consulta", como os serviços hoje.
- **Forma apagada** que estava em pedidos antigos: o pedido mantém o nome e o preço copiados no momento (009).

## O que muda
- **Antes:** um item tem um preço só (ou "Sob consulta") e não existe regra de venda da loja.
- **Depois:** no tipo Produtos, o item tem formas de venda com preço e preço de atacado opcional; a loja tem pedido
  mínimo e modo de atacado opcionais; o site mostra tudo isso.
- **Clientes de Produtos criadas antes desta spec** (se houver): cada produto ganha uma forma "Unidade" com o preço
  que já tinha.
- **Afeta:** 001 (cartão do item e topo do catálogo, só em Produtos), 004 (formulário do item e dados do negócio, só
  em Produtos), API pública (formas e regras de venda), admin.

## Fora desta versão
- **Variações** (sabor, cor, tamanho) com escolha no site. Por ora, cada variação vira um produto, ou vai na
  observação do pedido.
- **Estoque** e marcação "Esgotado" automática. Hoje a cliente desativa o produto quando acaba.
- **Atacado por cliente cadastrado** (CNPJ, tabela de preço por cliente, login do comprador).
- **Mais de uma faixa de atacado** (ex.: um preço a partir de 10 e outro a partir de 50).
- **Pedido mínimo por produto** (ex.: "mínimo 3 caixas").
- Frete, taxa de entrega, cupons e promoções (promoções estão na fase 4).
- Importar produtos por planilha (útil para 100+ itens; candidata forte à próxima versão).

## Pronto quando
- [ ] Produto novo nasce com a forma "Unidade"; preencher só o preço e salvar funciona.
- [ ] Dá para ter até 5 formas; a 6ª não pode ser criada; a última não pode ser apagada.
- [ ] Nome de forma repetido no mesmo produto é recusado.
- [ ] A ordem das formas muda com ↑↓ e o site mostra a primeira em destaque.
- [ ] Produto com uma forma "Unidade" mostra só o preço no site; com várias formas, mostra cada uma com preço.
- [ ] Com atacado "Não", o formulário não mostra preço de atacado.
- [ ] Com atacado pela quantidade, a forma aceita preço de atacado e quantidade, e o site mostra "Atacado: R$ X a partir de N".
- [ ] Preço de atacado maior ou igual ao normal é recusado com a mensagem da regra 8.
- [ ] Com atacado pelo valor do pedido, o site mostra a faixa "Preço de atacado em pedidos a partir de R$ X".
- [ ] Pedido mínimo definido aparece na faixa do topo; sem pedido mínimo, a faixa não mostra nada sobre isso.
- [ ] Trocar o modo para "Não" e voltar mantém os preços de atacado cadastrados.
- [ ] Cliente de Serviços: nada desta spec aparece no painel, no admin nem no site.
- [ ] Cartão com 5 formas com atacado cabe em 360 px com o botão "Adicionar" visível.

## Decisões do Nathan (04/12)
1. Os três modos de atacado (não, pela quantidade, pelo valor do pedido) ficam como estão.
2. Até **5 formas** de venda por produto.
3. **Planos:** formas de venda, atacado e pedido mínimo valem **nos dois planos** (Start e Pro). Atacado é essencial
   para quem vende no atacado, não um extra do Pro.

## Histórico
- 2026-12-04: criada a partir da conversa com o Nathan (unidade, pacote e caixa; varejo e atacado; pedido mínimo opcional)
- 2026-12-04: Nathan aprovou; as dúvidas seguem com a proposta até ele responder
- 2026-12-04: Nathan respondeu as dúvidas (seção "Decisões do Nathan")
