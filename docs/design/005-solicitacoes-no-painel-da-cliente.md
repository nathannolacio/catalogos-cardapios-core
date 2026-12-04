---
spec: 005
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Solicitações no painel da cliente

Página **"005 · Solicitações"** do mesmo artifact.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Lista (celular) | busca por nome, celular ou código; filtros com contagem (Todos, Pendentes, Confirmados, Não enviou); ponto vermelho nas novas; pílula de situação; "Ver mais"; aviso de que pedidos com mais de 12 meses são apagados; selo na aba |
| Detalhe | nome, celular, data, "Conversar no WhatsApp", serviços e total, observação, situação em seletor de 3 opções, registro do aceite de privacidade (na hora ou lembrado do aparelho), "Apagar solicitação" |
| Vazio | "Nenhuma solicitação ainda." e "Ver meu site" |
| Computador | lista à esquerda e detalhe ao lado, sem trocar de página |

## Componentes
- Reutilizados: casca do painel, seletor segmentado, pílulas, cards.
- Novos: pílula de situação (Pendente com contorno, Confirmado preta, Não enviou cinza), ponto de "novo".

## Decisões de interação
- As 3 situações usam só preto, branco e cinza para seguir o template neutro; a diferença vem do preenchimento, não da cor.
- O selo da aba conta as pendentes ainda não abertas.
- Apagar pede confirmação (mesmo padrão da folha de "Apagar categoria").

## Dúvidas para o Produto
- O selo deve contar "não abertas" ou "pendentes"? Usei pendentes não abertas.
