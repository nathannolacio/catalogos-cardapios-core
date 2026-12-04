---
id: 005
titulo: Solicitações no painel da cliente
status: aprovada
---

# Solicitações no painel da cliente

Base: `docs/produto/visao-e-fluxo-da-cliente.md` · Índice: `docs/specs/000-fase-2-indice.md` · Relacionadas: `002` (como o pedido nasce), `003` (acesso), `006` (visão Pro "Solicitações e clientes")

## Conceito
Cada pedido feito no site (002) chega ao WhatsApp da profissional com um código (#A12). No painel ela vê todos os
pedidos, acha um pelo código e marca se virou atendimento (Confirmado) ou se a pessoa nem mandou a mensagem (Não
enviou). Assim ela não perde ninguém, pode chamar de volta quem desistiu e enxerga que o site traz clientes. É o
mesmo nos dois planos. A visão agrupada por cliente é do Pro (006).

## Telas envolvidas
- **Solicitações:** lista dos pedidos com filtros por status e busca.
- **Detalhe do pedido:** dados completos, ações de status, "Conversar no WhatsApp" e "Apagar".
- **Selo de pendentes:** no item "Solicitações" do menu da casca (003).

## Regras
1. **Isolamento:** a cliente só vê os pedidos do próprio negócio.
2. **Ordem:** os mais novos primeiro.
3. **Cada item da lista mostra:** código, nome, serviço (o nome copiado no momento do pedido), data e hora e status.
   O detalhe mostra também o celular, a observação e "Concordou com o aviso de privacidade em dd/mm/aaaa hh:mm",
   indicando se marcou na hora ou se o aceite veio lembrado do aparelho (002, regra 4).
4. **Status:** todo pedido nasce "Pendente". A cliente pode marcar "Confirmado" ou "Não enviou" e voltar para
   "Pendente", em qualquer ordem e quantas vezes quiser. A troca vale na hora, sem tela de confirmação.
5. **Nada muda sozinho:** um pendente antigo continua pendente até ela marcar. **Proposta (confirmar com o Nathan).**
6. **Selo de pendentes:** mostra quantos pedidos estão "Pendente" (de 1 a 99, depois "99+"); sem pendentes, não
   aparece. Atualiza ao abrir ou navegar no painel e a cada 1 minuto com o painel aberto. Não há notificação no
   celular. **Proposta (confirmar com o Nathan).**
7. **Filtros:** Todos (padrão), Pendentes, Confirmados e Não enviou, cada um com a contagem.
8. **Busca:** por código (com ou sem "#", sem diferenciar maiúsculas) ou por parte do nome. Serve para achar o pedido
   da mensagem que chegou no WhatsApp. **Proposta (confirmar com o Nathan).**
9. **Conversar no WhatsApp:** abre uma conversa com o celular do cliente final, sem mensagem pronta. Celular salvo
   sem o 55 é tratado como número do Brasil.
10. **Muitos pedidos:** a lista mostra 30 por vez, com "Ver mais" no fim.
11. **Apagar pedido:** a cliente pode apagar um pedido, com confirmação, sem volta. Serve para pedidos falsos ou para
    quem pede a exclusão dos dados (o aviso de privacidade diz que ela é a responsável). **Proposta (confirmar com o Nathan).**
12. **Retenção:** pedidos com mais de 12 meses são apagados automaticamente, nos dois planos. O painel informa isso
    no rodapé da lista. **Proposta (confirmar com o Nathan).**
13. **Pedidos da prévia** não aparecem: são apagados na publicação (003, regra 4).

## Casos de borda
- **Vazio:** nenhum pedido → "Nenhuma solicitação ainda. Quando alguém pedir um serviço no seu site, aparece aqui." e
  "Ver meu site". Filtro ou busca sem resultado → "Nada encontrado" e "Limpar filtros".
- **Erro:** falha ao trocar o status → o status volta ao anterior e aparece "Não foi possível salvar. Tente de
  novo." Falha ao carregar a lista → mensagem com "Tentar de novo".
- **Sem permissão:** abrir pelo endereço o pedido de outro negócio → "Não encontrado".
- **Muitos itens:** 5.000 pedidos → a lista abre rápido com os 30 mais novos, e filtros, busca e contagens consideram
  todos. Observação de 300 caracteres e nome de 80 → quebram linha no detalhe e aparecem cortados com "…" na lista.
- **Serviço apagado ou renomeado depois** → o pedido mostra o nome original.
- **Mesmo cliente com vários pedidos** → aparecem como itens separados (o agrupamento é do Pro, 006).
- **Pedido chega com o painel aberto** → aparece ao recarregar ou em até 1 minuto, junto com o selo.
- **Cliente suspensa** → segue a 006.

## O que muda
- **Antes:** os pedidos eram gravados (fase 1 e 002), mas ninguém os via fora do banco.
- **Depois:** a cliente vê, busca, filtra, muda o status e apaga pedidos no painel. Os pedidos com mais de 12 meses
  passam a ser apagados automaticamente.
- **Afeta:** 003 (item "Solicitações" deixa de mostrar "Em breve" e ganha o selo); 006 (a visão Pro usa estes pedidos
  e status).

## Fora desta versão
- Agrupamento por cliente / histórico por celular ("Solicitações e clientes", Pro, spec 006).
- Notificação no celular ou por e-mail a cada pedido.
- Exportar a lista, relatórios e números (fase 4).
- Editar os dados de um pedido, criar pedido à mão ou anotar coisas no pedido.
- Desfazer um pedido apagado.
- Ver os pedidos pelo admin do Nathan.

## Pronto quando
- [ ] Um pedido feito no site aparece no topo da lista com código, nome, serviço, data e hora e "Pendente".
- [ ] O detalhe mostra o celular, a observação e a data e hora do aceite com a origem (marcado agora ou lembrado).
- [ ] Marcar Confirmado, Não enviou e voltar para Pendente funciona em qualquer ordem e fica salvo ao recarregar.
- [ ] O selo mostra o número de pendentes, some quando não há nenhum e mostra "99+" a partir de 100.
- [ ] Um pedido novo atualiza a lista e o selo em até 1 minuto com o painel aberto.
- [ ] Os filtros mostram só o status escolhido, com contagens certas.
- [ ] Buscar "a12", "#A12" ou parte do nome encontra o pedido.
- [ ] "Conversar no WhatsApp" abre a conversa com o celular do cliente final.
- [ ] Com mais de 30 pedidos, "Ver mais" traz os próximos 30.
- [ ] Apagar pede confirmação, e o pedido some da lista e das contagens.
- [ ] Um pedido com data de mais de 12 meses é apagado automaticamente.
- [ ] Renomear o serviço não muda o nome nos pedidos antigos.
- [ ] Abrir pelo endereço um pedido de outro negócio mostra "Não encontrado".
- [ ] Falha ao trocar o status volta o status anterior e mostra o aviso.
- [ ] Tudo funciona em 360 px de largura.

## Perguntas abertas para o Nathan
1. Pendente antigo fica pendente para sempre, sem virar "Não enviou" sozinho (regra 5)?
2. Selo atualizado a cada 1 minuto, sem notificação no celular (regra 6)?
3. Busca por código e por nome (regra 8)?
4. A cliente pode apagar pedidos (regra 11)?
5. Pedidos apagados automaticamente depois de 12 meses (regra 12)?

## Histórico
- 2026-12-04: criada
- 2026-12-04: aprovada pelo Nathan, com as propostas como estão
- 2026-12-04: Nathan revisou e aprovou as propostas
