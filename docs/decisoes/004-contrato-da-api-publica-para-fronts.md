# ADR-004: Contrato da API pública para os fronts: chamadas do navegador, erros com `motivo` e idempotência por chave

- Data: 2026-12-04
- Status: aceita

## Contexto
Os fronts das clientes ficam em outros domínios. A spec 002 pede anti-spam por rede (IP), mensagens diferentes por
tipo de falha (suspensa, serviço indisponível, limite, validação) e "um toque, um pedido".

## Decisão
- **Escritas públicas saem do navegador direto para o core** (CORS já liberado em `src/lib/http.ts`). Nunca por um
  proxy no servidor do front: o core veria o IP do servidor da Vercel e o limite por rede deixaria de funcionar.
- **Erros da API pública** têm o formato `{ erro: string, motivo: string, campos?: string[] }`. `erro` é o texto em
  português pronto para mostrar; `motivo` é estável para o front decidir o que fazer: `validacao`,
  `nao_encontrado`, `suspenso`, `sem_whatsapp`, `servico_indisponivel`, `limite`. O front decide pelo `motivo`,
  nunca pelo texto.
- **Idempotência:** o front envia `chave` (UUID gerado ao abrir o formulário). O core guarda em
  `solicitacoes.chave_envio` com índice único por (`tenant_id`, `chave_envio`); chave repetida devolve o pedido já
  criado (200, mesmo corpo), sem contar no anti-spam. Sem `chave`, o comportamento é o antigo.

## Alternativas consideradas
- Proxy pelo servidor do template (esconde a URL do core): quebra o anti-spam por IP.
- Idempotência só no front (botão desativado): não cobre reenvio após falha de rede em que o pedido foi gravado.
- Deduplicar por telefone + serviço em janela de tempo: bloquearia pedidos legítimos repetidos.

## Consequências
- Novos endpoints públicos seguem o mesmo formato de erro.
- A URL do core fica visível no navegador (já é pública).
