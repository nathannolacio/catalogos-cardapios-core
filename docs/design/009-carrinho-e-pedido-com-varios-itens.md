---
spec: 009
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Carrinho e pedido com vários itens

Página **"009 · Carrinho"** do mesmo artifact: loja de produtos, vários serviços e painel.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Catálogo com pedido | produto de uma forma com "− 3 +", produto de várias formas com "No pedido: 2× Pacote com 10", barra "Ver pedido · 3 itens · R$ 224,00" |
| Escolher forma e quantidade | folha com as formas (preço e atacado), quantidade "− 2 +", "Adicionar ao pedido · R$ 44,00" |
| Meu pedido · abaixo do mínimo | atacado pelo valor: "Faltam R$ 228,40 para o preço de atacado", "Faltam R$ 28,40 para o pedido mínimo de R$ 100,00", "Continuar" desativado, item sob consulta, "+ itens sob consulta" |
| Meu pedido · pronto | atacado pela quantidade com selo "Atacado" e preço normal riscado, mínimo atingido, observação preenchida |
| Preços mudaram | aviso "Alguns preços mudaram. Confira seu pedido.", preço antigo riscado, total novo, aviso flutuante de produto que saiu |
| Pedido vazio | "Seu pedido está vazio." e "Ver produtos" |
| Seus dados | folha da 002 com o resumo do pedido e "Enviar pedido pelo WhatsApp" |
| Pedido criado | código, prévia da mensagem da regra 15, abrir, copiar e número da loja |
| Serviços · catálogo | dois serviços com "✓ Adicionado", barra "Ver solicitação · 2 serviços · R$ 200,00" |
| Minha solicitação | serviços com preço, duração e botão de tirar; "Duração aprox. 2h30"; total; observação |
| Solicitação criada (serviços) | mensagem da regra S5 |
| Painel · Pedidos | linha "3 itens · R$ 224,00 + sob consulta" |
| Painel · Detalhe do pedido | quantidade, forma, preço unitário, selo "Atacado", subtotal e total |

Estados sem tela própria (nota no artifact): limites (9.999, 50 itens, 10 serviços) e produto que saiu usam o aviso
flutuante escuro; envio sem internet usa o erro da 002; suspensa ou sem WhatsApp não mostram "Adicionar" nem a barra;
"Pedidos e clientes" (006) usa a mesma linha do painel.

## Componentes
- Reutilizados: item e cartão da 001, folha, campos, aviso de privacidade e tela de criado da 002, lista e detalhe da 005, aviso flutuante.
- Novos: **seletor de quantidade "− N +"** (40 px no site, 36 px nas linhas), **barra fixa "Ver pedido"**, **linha do pedido**, **cartão do total com avisos**, **selo "Atacado"**, **botão "✓ Adicionado"**.

## Decisões de interação
- "Meu pedido" é uma tela inteira, não folha, porque pode ter 50 linhas; o "Continuar" fica preso embaixo.
- Os avisos de atacado e mínimo ficam no cartão do total, perto do número que explicam.
- Produto de várias formas mantém o botão "Adicionar" (para outra forma) e mostra o que já está no pedido logo abaixo.
- Em serviços não há seletor de quantidade: o botão alterna entre "Adicionar" e "✓ Adicionado".

## Decisões do Nathan (04/12)
Respondeu "OK" às sugestões:
- A barra mostra o total sem "+ sob consulta" para caber em 360 px. **Decidido:** Ok, o aviso aparece em "Meu pedido".
- Na lista do painel de serviços, escrever "2 serviços · R$ 200,00" em vez de "2 itens"? **Decidido:** Sim, segue o vocabulário da 007.
- O detalhe da solicitação de serviços no painel mostra a duração somada? **Decidido:** Sim, uma linha "Duração aprox." acima do total.
