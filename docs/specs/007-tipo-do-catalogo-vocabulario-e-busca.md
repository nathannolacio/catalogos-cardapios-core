---
id: 007
titulo: Tipo do catálogo (serviços ou produtos), vocabulário e busca
status: aprovada
---

# Tipo do catálogo (serviços ou produtos), vocabulário e busca

Base: conversa com o Nathan em 04/12 (thread "Decidir entre catálogo e cardápio no produto") · Specs afetadas: 001, 002, 004, 005, 006 · Seguem esta: 008 (produtos: formas de venda e preços) e 009 (carrinho e pedido com vários itens).

## Conceito
A Vitrinete atende dois tipos de negócio com o mesmo sistema: quem vende **serviços** (ex.: profissional de cílios e
sobrancelha) e quem vende **produtos** (ex.: doceria ou distribuidora de doces). Ao criar a cliente, o Nathan escolhe
o tipo. O tipo muda as palavras que aparecem no site, no painel da cliente e no admin, e liga os recursos próprios de
cada um (as specs 008 e 009 trazem os de produtos). É **um produto só, com uma marca só**: não há dois sistemas nem
dois templates. Esta spec também cria a **busca**, para os dois tipos, porque um catálogo de produtos pode ter
centenas de itens.

## Telas envolvidas
- **Admin · Nova cliente:** ganha a escolha "Tipo do catálogo": Serviços ou Produtos.
- **Admin · Cliente:** mostra o tipo; permite trocar enquanto a cliente está em prévia.
- **Site (template):** textos conforme o tipo; campo de busca.
- **Painel da cliente:** textos conforme o tipo; busca na lista do catálogo.
- **Admin · catálogo da cliente:** textos conforme o tipo; busca na lista.

## Regras

### Tipo
1. **Toda cliente tem um tipo:** Serviços ou Produtos. É obrigatório escolher ao criar a cliente no admin; não há
   valor pré-marcado, para o Nathan não esquecer de escolher.
2. **Clientes que já existem** passam a ser do tipo Serviços. Textos, campos e fluxo de pedido continuam como hoje;
   a única novidade que elas veem é a busca (regras 9 e 12).
3. **Quem muda o tipo:** só o Nathan, no admin, e só enquanto a cliente está **em prévia**. Depois de publicada, a
   opção aparece travada com "O tipo só muda em prévia. Volte para prévia para trocar." A cliente vê o tipo no painel,
   mas não muda.
4. **Trocar o tipo não apaga nada.** Categorias, itens, fotos e pedidos ficam. Campos que o novo tipo não usa (ex.:
   duração, ao passar para Produtos) somem das telas, mas ficam guardados e voltam se o tipo voltar.
5. **A marca é a mesma** (Vitrinete) para os dois tipos. Nome do sistema nos e-mails, no admin e no painel não muda
   com o tipo.

### Vocabulário
6. **Palavras por tipo.** Onde hoje aparece uma palavra da coluna Serviços, aparece a da coluna Produtos quando a
   cliente é de produtos:

   | Onde | Serviços (como hoje) | Produtos |
   |---|---|---|
   | Nome do item | Serviço / Serviços | Produto / Produtos |
   | Subtítulo do site | Serviços e preços | Produtos e preços |
   | Grupo sem categoria | Outros serviços | Outros produtos |
   | Botão no item | Adicionar (na 009; até lá, Solicitar) | Adicionar (comportamento na 009) |
   | Nome do pedido | Solicitação / Solicitações | Pedido / Pedidos |
   | Menu do painel | Solicitações | Pedidos |
   | Catálogo vazio | Catálogo em montagem | Catálogo em montagem (igual) |
   | Painel: botão de criar | Novo serviço | Novo produto |
   | Aviso ao apagar WhatsApp | "…o botão Solicitar some do seu site." | "…o botão de pedir some do seu site." |

   Textos de outras telas seguem a mesma troca (serviço → produto, solicitação → pedido). A lista completa fica no
   plano técnico, e o QA confere tela a tela.
7. **Duração** só existe no tipo Serviços: no tipo Produtos o campo some do formulário do item, do site e do pedido.
8. **Sem vocabulário personalizado** por cliente nesta versão: só os dois conjuntos acima.

### Busca
9. **Busca no site:** um campo "Buscar" no topo do catálogo aparece quando há **15 ou mais itens visíveis**. Com
   menos, não aparece (seria ruído numa lista curta). Vale para os dois tipos.
10. **Como busca:** pelo nome e pela descrição do item; ignora maiúsculas, acentos e a ordem das palavras (ex.:
    "choc bran" acha "Chocolate Branco"). Os resultados aparecem enquanto a pessoa digita, mantendo o nome da
    categoria de cada item.
11. **Busca não muda o resto:** os atalhos de categoria somem enquanto há texto na busca e voltam ao limpar
    (botão "×"). O botão de pedir funciona igual nos resultados.
12. **Busca no painel da cliente e no admin:** a lista de itens do catálogo ganha o mesmo campo de busca, sempre
    visível, pelo nome, também ignorando maiúsculas e acentos. Itens desativados também aparecem, marcados como hoje.

## Casos de borda
- **Vazio:** busca sem resultado → "Nenhum produto encontrado para "{texto}"." (ou "serviço") e o botão "Limpar
  busca". Busca só com espaços → mostra a lista inteira.
- **Erro:** a busca do site funciona sem internet depois que a página carregou (não depende de nova consulta à API).
- **Sem permissão:** a cliente tenta mudar o tipo pelo painel → não há como; o tipo aparece só como informação.
  Tentativa de trocar o tipo de uma cliente ativa por fora da tela → recusada pelo servidor.
- **Muitos itens:** com 500 itens visíveis, a busca responde enquanto digita, sem travar, num celular comum.
  Item de nome longo destacado no resultado não quebra o layout em 360 px.
- **Troca de tipo com pedidos gravados:** os pedidos antigos continuam legíveis no painel com os textos do novo tipo;
  os dados não mudam.

## O que muda
- **Antes:** tudo diz "serviço" e "solicitação", fixo no código. Não existe busca no site nem no painel.
- **Depois:** cada cliente tem um tipo; os textos vêm do tipo; o site, o painel e o admin têm busca.
- **Afeta:** 001 (subtítulo, "Outros serviços", busca), 002 (botão e textos do formulário), 004 (textos, campo
  duração, busca na lista), 005 e 006 ("Solicitações" vira "Pedidos" em produtos), o admin (nova cliente) e a API
  pública (o site precisa saber o tipo).
- **Clientes atuais:** só ganham a busca; o resto fica igual (regra 2).

## Fora desta versão
- Vocabulário escolhido livremente por cliente (ex.: "Cardápio", "Procedimentos"). Quando aparecer um restaurante,
  "Cardápio" pode virar uma terceira opção de textos sobre o tipo Produtos.
- Filtros na busca (por preço, por categoria) e ordenar resultados.
- Busca na lista de pedidos por item (a 005 já busca por código e nome).
- Dois tipos na mesma cliente (vender serviços e produtos juntos).

## Pronto quando
- [ ] No admin, criar cliente sem escolher o tipo não é possível; escolhendo Produtos, a cliente nasce desse tipo.
- [ ] Clientes que já existiam aparecem como Serviços; no site e no painel delas os textos, os campos (inclusive duração) e o fluxo de solicitação continuam iguais, e a única mudança é a busca.
- [ ] Cliente de Produtos: o site mostra "Produtos e preços", "Outros produtos" e "Adicionar"; não mostra duração.
- [ ] Cliente de Produtos: o painel mostra "Produtos", "Novo produto" e "Pedidos" no menu; o formulário do item não tem duração.
- [ ] Em prévia, o Nathan troca o tipo e os textos do site e do painel mudam (em até 60 s no site), sem perder itens.
- [ ] Voltar o tipo para Serviços faz a duração aparecer de novo com o valor que tinha.
- [ ] Cliente ativa: a troca de tipo aparece travada com a mensagem da regra 3.
- [ ] A cliente não consegue mudar o tipo pelo painel.
- [ ] Site com 14 itens visíveis não mostra busca; com 15, mostra.
- [ ] "choc bran" acha "Chocolate Branco"; "acucar" acha "Açúcar"; busca sem resultado mostra a mensagem e "Limpar busca".
- [ ] Durante a busca os atalhos de categoria somem e voltam ao limpar; o botão de pedir funciona nos resultados.
- [ ] Painel da cliente e admin: a lista do catálogo tem busca por nome que acha itens desativados também.
- [ ] Com 500 itens, a busca do site responde enquanto digita em 360 px.

## Dúvidas para o Nathan
1. Busca no site a partir de **15 itens** está bom, ou prefere sempre visível?
2. Tipo travado depois de publicar (regra 3) está bom? A alternativa é deixar trocar a qualquer hora com confirmação.

## Histórico
- 2026-12-04: criada a partir da conversa com o Nathan (serviços × produtos, marca única Vitrinete, busca desde o começo)
- 2026-12-04: Nathan aprovou; as dúvidas seguem com a proposta até ele responder
