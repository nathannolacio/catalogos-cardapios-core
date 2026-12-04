---
spec: 006
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Planos e suspensão

Página **"006 · Planos e suspensão"** do mesmo artifact. O plano e o status no admin estão no board "Admin-Cliente" da página 003.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Clientes (Pro) | aba "Clientes" dentro de Solicitações; clientes agrupadas pelo celular com total, confirmados, não enviou e última data; filtro "Quem não enviou" |
| Histórico da cliente | resumo (total, confirmados, não enviou), "Conversar no WhatsApp", pedidos com situação |
| Bloqueio no Start | a aba "Clientes" mostra cadeado; ao abrir: "Disponível no Pro", 2 frases e "Falar com o Nathan no WhatsApp" |
| Painel com site suspenso | aviso vermelho fixo "Seu site está fora do ar por falta de pagamento…", WhatsApp e suporte; ações desativadas com "Disponível quando o pagamento for regularizado." |

## Componentes
- Reutilizados: casca, abas segmentadas, cards, pílulas de situação.
- Novos: aviso de erro fixo no topo, botão desativado com explicação.

## Decisões de interação
- A visão Pro fica como segunda aba em Solicitações, para não criar uma 4ª aba no celular.
- Na suspensão, a cliente ainda vê os dados (só leitura), mas não edita nada.

## Dúvidas para o Produto
- Na suspensão, a cliente ainda pode mudar a situação das solicitações? Desenhei tudo desativado.
- O texto de venda do Pro está como rascunho: precisa da sua aprovação.
- A tela "Painel indisponível" (003) e o painel com aviso de suspensão (006) se sobrepõem. Usei a regra da spec 006: a cliente suspensa entra e vê o aviso. A tela da 003 fica para a prévia. Confirmar.
