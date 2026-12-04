---
id: 009
titulo: Carrinho e pedido com vários itens (produtos e serviços)
status: aprovada
---

# Carrinho e pedido com vários itens (produtos e serviços)

Base: conversa com o Nathan em 04/12 · Issue: #78 · Depende de: 007 (tipo e vocabulário) e 008 (formas, atacado e pedido mínimo) · Afeta: 002, 005, 006.

## Conceito
Quem compra numa loja ou distribuidora quer montar um pedido com vários produtos, em quantidades e formas
diferentes, ver o total e mandar tudo de uma vez. O carrinho faz isso no site da cliente do tipo Produtos e termina
como hoje: o pedido é gravado com um código e o WhatsApp da loja abre com a mensagem pronta, agora com a lista dos
itens e o total. Não há pagamento online: valor final, entrega e pagamento são combinados na conversa.
Nos **serviços** vale a mesma ideia, mais simples: quem quer fazer cílios e sobrancelha no mesmo horário escolhe os
dois e manda **uma** solicitação só, em vez de duas. A profissional recebe uma mensagem só, com os serviços, o total e
a duração somada.

## Telas envolvidas
- **Site · Catálogo:** botão "Adicionar" em cada produto e barra fixa "Ver pedido" no rodapé.
- **Site · Escolher forma e quantidade:** folha que abre ao adicionar um produto com mais de uma forma.
- **Site · Meu pedido:** lista dos itens, quantidades, total, avisos de pedido mínimo e de atacado, observação.
- **Site · Seus dados e envio:** nome, celular e "Concordo" (como na 002), botão "Enviar pedido pelo WhatsApp".
- **Site · Pedido criado:** como a "Solicitação criada" da 002.
- **Site · Minha solicitação** (tipo Serviços): serviços escolhidos, total e duração somada, observação.
- **Painel · Pedidos/Solicitações** (005) e **… e clientes** (006): mostram itens e total.

## Regras

### Montar o pedido
1. **Vale para os dois tipos.** As regras 2 a 12 são do tipo Produtos; o tipo Serviços segue a seção "Serviços" abaixo,
   que aproveita a barra, o envio e o painel.
2. **Adicionar:** produto com **uma forma** entra no pedido com quantidade 1 ao tocar em "Adicionar", e o botão
   vira um seletor "− 1 +". Produto com **várias formas** abre a folha "Escolher forma e quantidade": a pessoa escolhe
   a forma, a quantidade e toca em "Adicionar ao pedido".
3. **Quantidade:** número inteiro de 1 a 9.999 por item. Pode digitar ou usar − e +. Chegar a 0 pelo "−" tira o item
   do pedido.
4. **Item do pedido** é o par produto + forma. O mesmo produto em formas diferentes vira linhas diferentes
   (ex.: "Bala Fini · Unidade" e "Bala Fini · Caixa com 50"). Adicionar de novo a mesma forma soma à quantidade. Se a soma passar de 9.999, a quantidade fica em 9.999
   e aparece "Quantidade máxima por item: 9.999."
5. **Limite:** até 50 itens diferentes num pedido. No 51º: "Seu pedido chegou ao limite de 50 itens. Envie este e
   faça outro."
6. **Barra "Ver pedido"** fica fixa no rodapé do site sempre que o pedido tiver algo: "Ver pedido · {N} itens ·
   R$ {total}". Tocar abre "Meu pedido".
7. **Produto "Sob consulta"** pode entrar no pedido. Aparece com "Sob consulta" no lugar do preço, não entra no total,
   e o total mostra a nota "+ itens sob consulta".

### Preços e totais
8. **Preço de cada linha** = quantidade × preço da forma. Com atacado pela quantidade (008), se a quantidade da linha
   atinge a quantidade de atacado, a linha usa o preço de atacado e mostra o selo "Atacado".
9. **Atacado pelo valor do pedido** (008): o total é somado com os preços normais; se esse total atinge o valor de
   atacado, todas as linhas que têm preço de atacado passam para ele, com o selo "Atacado". Abaixo do valor aparece
   "Faltam R$ {x} para o preço de atacado."
10. **Pedido mínimo** (008) é comparado com o **total final** (depois do atacado, sem os itens sob consulta). Abaixo
    dele: "Faltam R$ {x} para o pedido mínimo de R$ {mínimo}." e o botão de continuar fica desativado.
11. **Os preços são sempre os atuais do site.** O servidor confere preços, atacado e pedido mínimo no envio. Se algo
    mudou desde que a pessoa montou o pedido, o envio não acontece e aparece "Alguns preços mudaram. Confira seu
    pedido.", com os valores já atualizados.
12. **Produto ou forma que saiu do site** enquanto estava no pedido: a linha some do pedido com o aviso "{produto}
    não está mais disponível e saiu do seu pedido."

### Serviços
S1. **Escolher vários serviços:** no tipo Serviços, cada serviço tem o botão "Adicionar". Tocar marca o serviço como
    escolhido ("✓ Adicionado"); tocar de novo tira. Não existe quantidade nem forma: cada serviço entra uma vez.
S2. **Limite:** até 10 serviços numa solicitação. No 11º: "Você chegou ao limite de 10 serviços nesta solicitação."
S3. **Barra:** "Ver solicitação · {N} serviços · R$ {total}" fixa no rodapé enquanto houver algo escolhido.
S4. **Minha solicitação:** lista os serviços com preço e duração, o **total** e a **duração somada** (ex.: "Duração
    aprox.: 2h30"). Serviço sem duração não soma e a linha mostra "Duração a combinar" quando todos estiverem sem.
    Serviço "Sob consulta" segue a regra 7. Não há atacado nem pedido mínimo em serviços.
S5. **Mensagem no WhatsApp (serviços):**
    > Olá! Sou {nome} e quero agendar:
    > • Alongamento de cílios — R$ 150,00
    > • Design de sobrancelha — R$ 50,00
    > Total: R$ 200,00 · duração aprox. 2h30
    > Código da solicitação: #{código}

    Com um serviço só, a mensagem fica como hoje na 002 (regra 7), com o preço.
S6. **Horário** continua combinado na conversa, como na 002. Escolher vários serviços não cria agenda.

### Enviar
13. **Dados e consentimento como na 002:** nome, celular, "Concordo" uma vez por aparelho e por negócio, aparelho
    lembra nome e celular, anti-spam, campo isca, um toque um pedido. A observação (até 300 caracteres) fica em
    "Meu pedido", com o exemplo "Ex.: retiro na loja sábado de manhã".
14. **O pedido guarda**, copiado no momento: para cada item, nome do produto, nome e detalhe da forma, quantidade,
    preço unitário aplicado e se foi atacado; o total; a observação; e o resto como na 002 (código, nome, celular,
    status Pendente, data e hora, origem do aceite). Mudar ou apagar o produto depois não muda o pedido.
15. **Mensagem no WhatsApp:**
    > Olá! Sou {nome} e quero fazer um pedido:
    > • 2× Bala Fini · Pacote com 10 — R$ 44,00
    > • 1× Chocolate ao Leite · Caixa com 50 — R$ 95,00 (atacado)
    > • 3× Copo descartável · Unidade — sob consulta
    > Total: R$ 139,00 + itens sob consulta
    > Código do pedido: #{código}

    Se houver observação, ela entra numa linha "Obs.: {observação}" antes do código. A mensagem vai inteira, sem cortes.
16. **Mensagem muito longa:** se o WhatsApp não abrir com a mensagem completa, vale a tela de pedido criado da 002
    (regra 8): "Abrir o WhatsApp", "Copiar mensagem" e o número.
17. **O pedido fica no aparelho:** o que foi adicionado continua lá se a pessoa fechar e voltar ao site em até 7 dias,
    no mesmo aparelho. Depois de enviado, o pedido no aparelho é esvaziado. Há "Esvaziar pedido" em "Meu pedido",
    com confirmação.
18. **Prévia e suspensa:** como na 002. Em prévia funciona e grava; suspensa não mostra "Adicionar" nem a barra.
19. **Sem WhatsApp cadastrado:** não aparece "Adicionar" nem a barra (como o "Solicitar" na 002).

### No painel
20. **Lista de pedidos (005):** no lugar do nome do serviço, mostra "{N} itens · R$ {total}" (ou "+ sob consulta").
21. **Detalhe do pedido (005):** lista cada item com quantidade, forma, preço unitário, selo "Atacado" quando houver,
    subtotal da linha e o total, como foram gravados. O resto (status, observação, celular, "Conversar no WhatsApp",
    apagar) não muda.
22. **Pedidos e clientes (006):** o agrupamento por celular continua igual; cada pedido do grupo mostra itens e total
    como na regra 20.

## Casos de borda
- **Vazio:** "Meu pedido" sem itens → "Seu pedido está vazio." e "Ver produtos"; a barra do rodapé não aparece.
- **Erro:** sem internet no envio → mensagem da 002 com tudo mantido (itens, nome, celular, observação). Preço
  mudou → regra 11. Produto saiu → regra 12. Cliente suspensa durante o envio → "Este catálogo está temporariamente
  indisponível." (002).
- **Sem permissão:** pedido enviado com preço diferente do atual, quantidade fora do limite, mais de 50 itens ou
  abaixo do pedido mínimo é recusado pelo servidor, mesmo que alguém altere a página.
- **Muitos itens:** pedido com 50 itens e nomes longos → "Meu pedido" rola sem travar em 360 px, a mensagem sai
  completa e o detalhe no painel mostra todos.
- **Só itens sob consulta:** total "Sob consulta"; com pedido mínimo configurado, não dá para enviar ("Faltam…"),
  porque o total com preço é R$ 0,00.
- **Dois aparelhos:** cada aparelho tem o seu pedido; não há sincronia.
- **Cliente muda de Produtos para Serviços em prévia (007):** pedidos antigos com vários itens continuam legíveis no
  painel; o site passa a usar o fluxo da 002.

## O que muda
- **Antes:** todo pedido tem um serviço só; o site só tem "Solicitar".
- **Depois:** no tipo Produtos, o site tem carrinho e o pedido tem vários itens, com formas, quantidades, atacado,
  pedido mínimo e total. No tipo Serviços, nada muda.
- **Afeta:** 002 (o fluxo de envio é reaproveitado), 005 e 006 (lista e detalhe mostram itens), API pública e banco
  (pedido com itens), mensagem do WhatsApp. Responde à issue #78.

## Fora desta versão
- Agenda, escolha de horário e cálculo de disponibilidade para vários serviços.
- Pagamento online, Pix, frete, taxa ou área de entrega, escolha entre entrega e retirada como campo próprio
  (por ora vai na observação).
- A loja editar o pedido no painel (mudar quantidades ou itens depois de recebido).
- Compartilhar o carrinho por link, salvar pedidos favoritos, "repetir último pedido".
- Avisar o comprador sobre mudança de status.

## Pronto quando
- [ ] Cliente de Produtos: "Adicionar" num produto de uma forma coloca 1 no pedido e mostra "− 1 +".
- [ ] Produto com várias formas abre a folha; escolher forma e quantidade adiciona a linha certa.
- [ ] A mesma forma adicionada de novo soma; outra forma do mesmo produto vira outra linha.
- [ ] Somar além de 9.999 deixa a linha em 9.999 e mostra "Quantidade máxima por item: 9.999."
- [ ] Quantidade aceita de 1 a 9.999; "−" no 1 tira o item; o 51º item mostra a mensagem de limite.
- [ ] A barra "Ver pedido" mostra quantidade de itens e total certos e some com o pedido vazio.
- [ ] Atacado pela quantidade: ao atingir a quantidade, a linha muda para o preço de atacado com o selo.
- [ ] Atacado pelo valor: abaixo do valor aparece "Faltam R$ X…"; ao atingir, as linhas com atacado mudam de preço.
- [ ] Abaixo do pedido mínimo aparece "Faltam R$ X para o pedido mínimo…" e não é possível continuar.
- [ ] Item sob consulta entra no pedido, não soma no total, e o total mostra "+ itens sob consulta".
- [ ] Ao enviar, o WhatsApp abre com a mensagem da regra 15 (itens, formas, quantidades, preços, total, código).
- [ ] Mudar um preço no painel com o pedido aberto no site: o envio mostra "Alguns preços mudaram…" com os valores novos.
- [ ] Desativar um produto que está no pedido: ele sai com o aviso da regra 12.
- [ ] Fechar e reabrir o site no mesmo aparelho mantém o pedido; depois de enviar, o pedido fica vazio.
- [ ] No painel, a lista mostra "{N} itens · R$ total" e o detalhe mostra cada item como foi pedido, mesmo depois de renomear o produto.
- [ ] Pedidos e clientes (Pro) agrupa por celular e mostra itens e total em cada pedido.
- [ ] Cliente de Serviços: tocar em "Adicionar" em dois serviços mostra a barra com 2 serviços e o total; tocar de novo tira.
- [ ] "Minha solicitação" mostra total e duração somada; o 11º serviço mostra a mensagem de limite.
- [ ] O WhatsApp abre com a mensagem da regra S5, com os dois serviços, total, duração e código; o painel mostra os dois serviços na solicitação.
- [ ] Pedido com 50 itens funciona em 360 px do começo ao fim.

## Dúvidas para o Nathan
Até o Nathan responder, valem as propostas abaixo.
1. O pedido guardado no aparelho por **7 dias** está bom?
2. **Planos:** carrinho e vários serviços nos dois planos (sem ele a loja não funciona)? A proposta é sim.

## Histórico
- 2026-12-04: criada a partir da conversa com o Nathan e da issue #78
- 2026-12-04: Nathan aprovou e decidiu que serviços também podem ter vários itens numa solicitação (seção "Serviços")
