---
spec: 002
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Solicitação pelo WhatsApp (template do front)

Mesmo artifact da spec 001, página **"002 · Solicitação"**. Segue `docs/design/_linguagem-visual.md` (padrão neutro;
o design system de cada cliente troca os tokens).

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Formulário (celular, folha por cima da página) | primeiro pedido: serviço escolhido, nome, celular, observação com contador, aviso de privacidade com "Concordo" desmarcado |
| Campos com erro | nome vazio, celular sem DDD, "Concordo" não marcado (aviso fica vermelho e diz o que falta) |
| Segundo pedido | nome e celular preenchidos, "Olá, Mariana" com "Não é você? Limpar", linha "Você já concordou com o aviso de privacidade. ver aviso" no lugar da caixa |
| Erro ao enviar | aviso no topo da folha com "Não foi possível enviar agora…", dados mantidos |
| Solicitação criada | código #A12, "Abrindo o WhatsApp…", prévia da mensagem, "Abrir o WhatsApp", "Copiar mensagem" e o número do negócio |
| Serviço não está mais disponível | folha fechada, serviço some da lista, aviso escuro no rodapé |
| Formulário no computador | janela central de 480 px, nome e celular lado a lado, "Cancelar" e "Enviar pelo WhatsApp" |

Estados sem tela própria (notas no artifact):
- **Enviando:** botão "Enviando…" desativado (um toque, um pedido).
- **Limite anti-spam:** mesmo aviso do erro de envio, com "Muitas solicitações em pouco tempo. Tente de novo em alguns minutos."
- **Suspensa durante o envio:** a página vai para a tela "Indisponível" da 001.
- **Sem WhatsApp cadastrado:** a página não mostra "Solicitar".
- **Teclado aberto:** a folha ocupa a tela inteira e rola; o botão de enviar fica preso acima do teclado.

## Componentes
- Reutilizados (001): cartão, etiqueta de duração, botão principal e secundário, tokens.
- Novos:
  - **Folha (celular) / janela (computador):** cantos de 20 px, alça, título e X de 44 px; fundo da página escurecido.
  - **Resumo do serviço:** cartão com nome, preço e etiqueta de duração.
  - **Campo:** rótulo acima, 46 px, cantos de 10 px; erro com borda vermelha, halo e mensagem com ícone abaixo.
  - **Contador:** "0/300" à direita do rótulo.
  - **Aviso de privacidade:** caixa cinza com o texto da spec e a caixa "Concordo"; em erro, fundo vermelho-claro.
  - **Aviso em linha:** caixa vermelho-clara no topo da folha para falhas de envio.
  - **Aviso flutuante:** faixa escura no rodapé da página para mensagens depois que a folha fecha.

## Decisões de interação
- O formulário abre em folha por cima da página (não navega), então o cliente não perde onde estava.
- Os erros só aparecem depois de tocar em enviar; o botão nunca fica desativado por campo vazio, para o cliente sempre receber o motivo.
- "Não é você? Limpar" fica no topo, junto do nome lembrado, para quem usa aparelho compartilhado ver de cara.
- "ver aviso" abre o texto do aviso ali mesmo, sem sair do formulário.
- A tela de pedido criado mostra a mensagem que vai para o WhatsApp, assim "Copiar mensagem" fica claro.
- Nenhum indicativo de prévia no formulário (mesma regra da 001).

## Dúvidas para o Produto
- Nenhuma que bloqueie. Saudação "Olá, {primeiro nome}" no segundo pedido é só apresentação; se não quiser, some sem mudar regra.
