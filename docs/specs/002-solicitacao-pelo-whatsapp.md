---
id: 002
titulo: Solicitação pelo WhatsApp (template do front)
status: aprovada
---

# Solicitação pelo WhatsApp (template do front)

Base: `docs/produto/visao-e-fluxo-da-cliente.md` (PR #6, ainda não mergeado) · Índice: `docs/specs/000-fase-2-indice.md` · Página: `docs/specs/001-pagina-publica-do-catalogo.md`

## Conceito
O cliente final escolhe um serviço na página, informa nome e celular, concorda com o aviso de privacidade e é levado
ao WhatsApp da profissional com uma mensagem pronta e um código curto (ex.: #A12). Não tem conta nem senha, e não
escolhe horário: o horário é combinado na conversa. Com o código, a profissional liga a conversa ao pedido no painel
(spec 005) e sabe quem pediu e não chegou a mandar a mensagem. É o que transforma visita em contato e mostra
para a profissional o valor do produto.

## Telas envolvidas
- **Formulário de solicitação** (abre ao tocar em "Solicitar" num serviço, sem sair da página): serviço escolhido
  (nome, preço ou "Sob consulta", duração), nome, celular, observação opcional, aviso de privacidade com "Concordo"
  e botão "Enviar pelo WhatsApp".
- **Solicitação criada:** código #A12, "Abrindo o WhatsApp…", botão "Abrir o WhatsApp" (para tentar de novo),
  botão "Copiar mensagem" e o número da profissional.

## Regras
1. **Sem conta:** o cliente final não cria login nem senha.
2. **Campos:** nome (obrigatório, 2 a 80 caracteres); celular (obrigatório, 10 a 13 dígitos, aceitando espaços,
   parênteses, traço e "+"; DDD obrigatório); observação (opcional, até 300 caracteres, com contador).
   Exemplo na observação: "Ex.: prefiro sábado de manhã".
3. **Aviso de privacidade e "Concordo":** caixa desmarcada; sem marcar, o botão de enviar não funciona e o aviso
   indica o que falta. Texto proposto, com o nome do negócio no lugar de {Negócio}.
   > Seu nome e celular vão para **{Negócio}**, que é responsável por eles e só os usa para falar com você sobre este
   > pedido. Também ficam salvos neste aparelho para o próximo pedido.
   >
   > ☐ Concordo
4. **"Concordo" uma vez por aparelho:** o cliente marca "Concordo" no primeiro pedido. Nos pedidos seguintes no mesmo
   aparelho e **para o mesmo negócio**, a caixa não aparece de novo; no lugar fica a linha "Você já concordou com o
   aviso de privacidade" com o link "ver aviso". O aceite lembrado vale só para o negócio nomeado no aviso: pedido para
   outro negócio pede um novo "Concordo". Cada pedido grava a data e hora do envio e se o aceite foi marcado
   agora ou veio lembrado do aparelho. Volta a
   pedir o "Concordo" se o cliente tocar em "Não é você? Limpar", se os dados do aparelho forem apagados ou se o texto
   do aviso mudar.
5. **O que cada pedido guarda:** nome, celular, nome do serviço como estava no momento (não muda se o serviço for
   renomeado ou apagado depois), observação, código, status "Pendente", data e hora do envio e se o "Concordo" foi marcado agora ou lembrado do aparelho. O IP não é
   guardado, só uma forma embaralhada dele para o limite anti-spam.
6. **Código:** curto, letra e números (ex.: #A12), único dentro do negócio, mostrado na tela e incluído na mensagem.
7. **Mensagem no WhatsApp:**
   > Olá! Sou {nome} e quero agendar: {serviço}
   > Código da solicitação: #{código}

   Se houver observação, ela entra numa terceira linha: "Obs.: {observação}".
8. **Abrir o WhatsApp:** ao criar o pedido, a página abre o WhatsApp do número do negócio com a mensagem pronta. No
   celular, abre o aplicativo; no computador, abre o WhatsApp Web ou o aplicativo de computador. Se nada abrir
   (bloqueio do navegador, WhatsApp não instalado), a tela "Solicitação criada" continua visível com "Abrir o
   WhatsApp", "Copiar mensagem" e o número, para o cliente mandar como preferir.
9. **O aparelho lembra o cliente:** depois de um pedido criado, nome e celular ficam salvos no aparelho e já vêm
   preenchidos no próximo pedido neste mesmo site. Um link "Não é você? Limpar" apaga os dados salvos e limpa o
   formulário. A observação não é lembrada.
10. **Cliente sem WhatsApp cadastrado:** o botão "Solicitar" não aparece nos serviços; o resto da página continua
    igual. Assim ninguém cria pedido que não chega a lugar nenhum.
11. **Em prévia:** o fluxo funciona inteiro e o pedido é gravado, para a cliente experimentar na prévia como os
    clientes dela vão pedir. Na publicação (spec 003), os pedidos feitos na prévia são apagados junto com os
    serviços de exemplo, e ela começa o painel com a lista zerada.
12. **Suspensa:** não há formulário (a página está "indisponível", spec 001). Se a suspensão acontecer com o
    formulário aberto, o envio mostra "Este catálogo está temporariamente indisponível." e a página passa para o
    estado de suspensa.
13. **Anti-spam:** até 5 pedidos por negócio e 15 no total a partir da mesma rede em 10 minutos. Acima disso:
    "Muitas solicitações em pouco tempo. Tente de novo em alguns minutos." Os dados digitados continuam no formulário.
    Robôs que preenchem o campo isca (invisível para pessoas) veem a tela de sucesso, mas nada é gravado.
14. **Serviço válido:** só é possível pedir um serviço que está visível na página (ativo e em categoria ativa).
15. **Um toque, um pedido:** tocar várias vezes em "Enviar" cria um pedido só.

## Casos de borda
- **Vazio:** sem serviços visíveis, a página está em "Catálogo em montagem" (spec 001) e não há "Solicitar".
  Formulário enviado com nome ou celular em branco → mensagem no próprio campo, nada é enviado.
- **Erro:** sem internet ou falha do servidor → "Não foi possível enviar agora. Verifique a conexão e tente de novo."
  com os dados mantidos. Serviço desativado ou apagado enquanto a página estava aberta → "Este serviço não está mais
  disponível." e o formulário fecha. Celular com menos de 10 ou mais de 13 dígitos → "Informe o celular com DDD."
- **Sem permissão:** não existe login; qualquer visitante pode pedir, limitado pelo anti-spam. O cliente final nunca
  vê pedidos dele nem de outros depois de enviados.
- **Muitos itens:** observação no limite de 300 caracteres → o contador avisa e não aceita mais; o texto inteiro vai
  para a mensagem. Nome de 80 caracteres e serviço de nome longo → a mensagem é montada sem cortes.
- **Aparelho compartilhado:** dados lembrados de outra pessoa → "Não é você? Limpar".
- **Navegador que não deixa salvar dados** (ex.: modo anônimo) → o fluxo funciona; só não lembra no próximo pedido.

## O que muda
- **Antes:** a gravação do pedido, o código, a mensagem pronta, o consentimento obrigatório, o campo isca e o limite
  por IP já existiam na API (fase 1), mas não havia tela.
- **Depois:** o template ganha o formulário, a tela de pedido criado e a memória no aparelho.
- **Ajustes pedidos ao backend** (o Tech Lead avalia): recusar pedido de serviço inativo ou de categoria inativa
  (regra 14); incluir a observação na mensagem (regra 7, se aprovada); apagar os pedidos da prévia na publicação
  (regra 11, entra na spec 003); registrar em cada pedido se o aceite foi marcado agora ou lembrado do aparelho (regra 4).
- **Afeta:** a spec 003 (apagar pedidos da prévia na publicação) e a spec 005 (lista no painel, status "Pendente" como padrão).

## Fora desta versão
- Pedido sem serviço escolhido (pedido geral pelo botão do WhatsApp do contato: esse botão só abre a conversa, spec 001).
- Pedir vários serviços de uma vez (carrinho).
- Escolha de data e horário, agenda, confirmação automática ao cliente.
- Pagamento ou sinal no pedido.
- Cliente final ver o histórico dos próprios pedidos; login do cliente final.
- Página de política de privacidade completa e pedido de exclusão automático (a exclusão é pedida à profissional).
- Celular estrangeiro.

## Pronto quando
- [ ] Tocar em "Solicitar" abre o formulário com nome, preço ou "Sob consulta" e duração do serviço, sem sair da página.
- [ ] No primeiro pedido do aparelho para o negócio, sem marcar "Concordo", nada é enviado e o aviso indica o que falta; com o aceite já lembrado, o pedido é enviado sem a caixa.
- [ ] Nome com menos de 2 caracteres, celular fora de 10 a 13 dígitos e observação acima de 300 são recusados com mensagem no campo.
- [ ] Com dados válidos, aparece a tela com o código (#A12) e o WhatsApp abre no número do negócio com a mensagem pronta, contendo nome, serviço e código.
- [ ] No computador, abre o WhatsApp Web ou o aplicativo; se for bloqueado, "Abrir o WhatsApp" e "Copiar mensagem" funcionam e o número aparece.
- [ ] O pedido aparece gravado (admin ou painel) com nome, celular, serviço, observação, código, status Pendente e data e hora do envio e a origem do aceite (marcado agora ou lembrado); o IP não aparece em lugar nenhum.
- [ ] Renomear o serviço depois não muda o nome do serviço no pedido já feito.
- [ ] No segundo pedido do mesmo aparelho para o mesmo negócio, nome e celular já vêm preenchidos e o "Concordo" não é pedido de novo (aparece "Você já concordou…"); "Não é você? Limpar" esvazia os campos e o próximo pedido volta a pedir nome, celular e "Concordo".
- [ ] Um pedido para outro negócio, no mesmo aparelho, pede o "Concordo" de novo.
- [ ] Tocar várias vezes em "Enviar" cria um pedido só.
- [ ] O 6º pedido ao mesmo negócio pela mesma rede em 10 minutos mostra "Muitas solicitações em pouco tempo…" e mantém os dados digitados.
- [ ] Preencher o campo isca mostra sucesso e nenhum pedido é gravado.
- [ ] Cliente sem WhatsApp cadastrado: nenhum serviço mostra "Solicitar".
- [ ] Em prévia, o pedido é gravado e abre o WhatsApp normalmente.
- [ ] Suspender a cliente com o formulário aberto: o envio mostra "temporariamente indisponível".
- [ ] Desativar o serviço com o formulário aberto: o envio mostra "Este serviço não está mais disponível.".
- [ ] Sem internet, o envio mostra o erro de conexão e mantém os dados.
- [ ] Em 360 px de largura, o formulário e a tela de pedido criado cabem sem sair da tela, com o teclado aberto.

## Histórico
- 2026-12-03: criada
- 2026-12-04: Nathan confirmou o texto do aviso, a observação na mensagem, sem "Solicitar" quando não há WhatsApp e os pedidos da prévia; "Concordo" passou a ser uma vez por aparelho
- 2026-12-04: Nathan revisou e aprovou o ajuste da regra 4 (aceite lembrado por negócio); pedido continua com um serviço só no piloto, vários serviços ficam para depois da fase 2
