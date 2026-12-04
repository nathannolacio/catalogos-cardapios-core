---
id: 006
titulo: Planos e suspensão no painel
status: aprovada
---

# Planos e suspensão no painel

Base: `docs/produto/visao-e-fluxo-da-cliente.md` (seção 2, planos; seção 6, decisões) · Índice: `docs/specs/000-fase-2-indice.md` · Relacionadas: `001` (site suspenso), `003` (acesso), `004`, `005`

## Conceito
O Start custa R$ 29,90 e o Pro R$ 39,90. O produto é construído completo e, no Start, os recursos do Pro aparecem
bloqueados com convite para mudar de plano. Na fase 2, o único recurso do Pro que existe é "Solicitações e clientes".
Destaques, faixa de aviso, promoções e números são da fase 4. A cobrança é manual, então o Nathan troca o plano e
suspende pelo admin, e a cliente suspensa precisa entender no painel por que o site saiu do ar e como resolver.

## Telas envolvidas
- **Solicitações e clientes (Pro):** nova aba dentro de Solicitações (005). Mostra os clientes finais agrupados por
  celular, e cada um abre com o histórico de pedidos.
- **Bloqueio no Start:** a mesma aba, com "Disponível no Pro" e a chamada para falar com o Nathan.
- **Aviso de pagamento:** faixa no topo de todas as telas do painel da cliente suspensa.
- **Admin · cliente (já existe):** campos de plano e status, com as regras abaixo.

## Regras

### Solicitações e clientes (Pro)
1. **Agrupamento:** um item por celular (o mesmo número com ou sem 55 conta como um só). Cada item mostra o nome do
   pedido mais recente, o celular, o total de pedidos, quantos Confirmado e quantos Não enviou, e a data do último
   pedido. Ordem: último pedido mais recente primeiro.
2. **Filtro "Quem não enviou":** mostra só clientes com ao menos um pedido "Não enviou".
3. **Histórico do cliente:** ao abrir, lista os pedidos dele, mais novos primeiro, com as mesmas ações de status e o
   mesmo "Conversar no WhatsApp" da 005.
4. **Mesmos dados da 005:** segue a mesma retenção e, se um pedido for apagado, ele sai do histórico. Não há cadastro
   de cliente à parte.

### Plano Start
5. **O que o Start vê:** a aba "Solicitações e clientes" aparece com um cadeado. Ao tocar, abre uma tela com
   "Disponível no Pro", duas ou três frases do que o recurso faz e o botão "Falar com o Nathan no WhatsApp". O botão
   abre o WhatsApp do Nathan com a mensagem "Olá! Quero passar o {Negócio} para o plano Pro." O Start não vê nenhum
   dado agrupado.
6. **Recursos que ainda não existem** (destaques, faixa de aviso, promoções, números) não aparecem nem como
   bloqueados até serem feitos. **Proposta (confirmar com o Nathan).**
7. **Site público:** nesta fase, Start e Pro têm o mesmo site (001, regra 14).

### Troca de plano (admin)
8. **Upgrade (Start → Pro):** o Nathan troca no admin depois de combinar a diferença no WhatsApp. O painel libera o
   recurso na próxima tela que a cliente abrir.
9. **Downgrade (Pro → Start):** vale no mês seguinte. Como a cobrança é manual, o sistema não agenda: o Nathan anota a
   data e troca à mão no dia. **Proposta (confirmar com o Nathan).** Ao virar Start, a aba volta a ficar bloqueada e
   nenhum pedido é apagado.
10. **Registro:** o admin mostra "Plano alterado em dd/mm/aaaa" ao lado do plano. **Proposta (confirmar com o Nathan).**

### Suspensão
11. **Quem suspende:** o Nathan, à mão, no campo de status do admin. O site sai do ar em até 60 s (001, regra 12) e
    novos pedidos são recusados (002, regra 12).
12. **A cliente suspensa entra no painel** (003, regra 23) e vê no topo de todas as telas, sem poder fechar: "Seu site
    está fora do ar por falta de pagamento. Fale com o Nathan para regularizar." O aviso traz o botão "Falar no
    WhatsApp", com a mensagem "Olá! Quero regularizar o pagamento do {Negócio}.", e o e-mail de suporte.
13. **Painel só para leitura enquanto suspensa:** ela vê o catálogo, os dados e os pedidos, mas não consegue criar,
    editar, apagar nem marcar status. Os botões de ação aparecem desativados, com a dica "Disponível quando o
    pagamento for regularizado". Pode sair e redefinir a senha pelo "Esqueci a senha" (003). (Decidido pelo Nathan em 04/12.)
14. **Reativação:** o Nathan volta o status para ativo. O site volta em até 60 s e o aviso some na próxima tela que ela
    abrir.
15. **Contato do Nathan** (WhatsApp e e-mail de suporte) é o mesmo para todas as clientes e é definido uma vez pelo
    Nathan, não por cliente. **Proposta (confirmar com o Nathan).**

## Casos de borda
- **Vazio:** Pro sem pedidos → "Nenhum cliente ainda. Quem pedir pelo site aparece aqui."
- **Erro:** WhatsApp do Nathan não configurado → o botão não aparece e fica só o e-mail de suporte.
- **Sem permissão:** cliente Start que abre pelo endereço a página de um cliente agrupado → vê a tela "Disponível no
  Pro", sem dados. A cliente não muda o plano nem o status (004, regra 6).
- **Muitos itens:** 2.000 clientes e 5.000 pedidos → lista com 30 por vez e "Ver mais", como na 005.
- **Mesmo celular com nomes diferentes** → um só cliente, mostrando o nome do pedido mais recente.
- **Troca de plano com o painel aberto** → vale na próxima tela que ela abrir.
- **Suspensa e Start** → aviso de pagamento e aba bloqueada ao mesmo tempo, sem conflito.

## O que muda
- **Antes:** o plano e o status eram só campos no admin, sem efeito no painel (não havia painel da cliente). A
  suspensão já tirava o site do ar pela API.
- **Depois:** o plano libera ou bloqueia "Solicitações e clientes"; a suspensão mostra o aviso de pagamento no painel;
  o admin registra a data da última troca de plano; o contato do Nathan passa a ser uma configuração única.
- **Afeta:** 005 (nova aba dentro de Solicitações) e 003 (aviso dentro da casca).

## Fora desta versão
- Cobrança integrada, troca de plano automática, agendamento de downgrade, cálculo da diferença proporcional (fase 4,
  Asaas).
- Aviso de atraso antes da suspensão (3º dia) dentro do painel; por enquanto é pelo WhatsApp.
- A cliente pedir a troca de plano ou o cancelamento por botão no painel.
- Destaques, faixa de aviso, promoções programadas e números (fase 4).
- Status "cancelada" (fase 3).
- Exportar a lista de clientes finais, etiquetas e anotações por cliente.

## Pronto quando
- [ ] Pro: a aba "Solicitações e clientes" agrupa os pedidos por celular, com total, confirmados, não enviou e data do último pedido.
- [ ] O mesmo número com e sem 55 vira um só cliente, com o nome do pedido mais recente.
- [ ] O filtro "Quem não enviou" mostra só clientes com pedido "Não enviou".
- [ ] Abrir um cliente mostra o histórico, permite trocar status e "Conversar no WhatsApp".
- [ ] Start: a aba aparece com cadeado; ao tocar, mostra "Disponível no Pro" sem dados, e o botão abre o WhatsApp do Nathan com a mensagem pronta.
- [ ] Start: abrir pelo endereço a página de um cliente agrupado mostra o bloqueio, sem dados.
- [ ] Nenhum recurso da fase 4 aparece no painel.
- [ ] Mudar de Start para Pro no admin libera a aba na próxima tela; de Pro para Start, bloqueia, e nenhum pedido some.
- [ ] O admin mostra a data da última troca de plano.
- [ ] Suspender no admin: a cliente entra no painel e vê o aviso de pagamento em todas as telas, sem poder fechar, com WhatsApp e e-mail do Nathan.
- [ ] A cliente suspensa vê catálogo, dados e pedidos, mas não consegue criar, editar, apagar nem marcar status; ao ser reativada, volta a editar.
- [ ] Reativar: o aviso some na próxima tela e o site volta em até 60 s.
- [ ] Tudo funciona em 360 px de largura.

## Perguntas abertas para o Nathan
1. Os recursos da fase 4 ficam escondidos até existirem, sem aparecer como bloqueados (regra 6)?
2. Downgrade aplicado à mão pelo Nathan na data, sem agendamento (regra 9)?
3. O admin mostra a data da última troca de plano (regra 10)?
4. ~~A cliente suspensa pode editar?~~ Decidido: painel só para leitura (regra 13).
5. WhatsApp e e-mail de suporte únicos, definidos uma vez pelo Nathan (regra 15)?

## Histórico
- 2026-12-04: criada
- 2026-12-04: aprovada pelo Nathan, com as propostas como estão, exceto: cliente suspensa fica com o painel só para leitura
- 2026-12-04: Nathan revisou e aprovou; tela Clientes do Pro segue a spec (sem busca, contagem nos filtros nem valores em R$)
