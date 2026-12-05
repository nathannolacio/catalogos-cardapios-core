# Plano: Produtos · formas de venda, atacado e pedido mínimo (008)

- Spec: `docs/specs/008-produtos-formas-de-venda-e-precos.md` (aprovada)
- Telas: `docs/design/008-produtos-formas-de-venda-e-precos.md` (aprovadas, página "008 · Formas de venda")
- Depende de: 007 (PR #94, na `main`). Segue: 009 (carrinho), que usa as formas e as regras de venda daqui.
- Prioridade: MVP (05/12: o primeiro lead é uma doceria que vende por unidade e por caixa).

## Visão geral

```
tenants  ── atacado_modo (nao | quantidade | valor), atacado_valor_centavos, pedido_minimo_centavos
   │
servicos ── formas_venda (1 a 5 por produto, ordem 0 = principal)
   │            nome, detalhe, preco_centavos | null (sob consulta), atacado_centavos, atacado_qtd
   │
   ├── painel/admin: formulário do produto ganha "Formas de venda"; Dados do negócio ganha "Regras de venda"
   └── GET /api/catalogo/{c}: cada item de Produtos traz `formas`; o catálogo traz `regrasVenda`
```

Tudo desta spec só vale para `tenants.tipo = 'produtos'` (r15). Serviços não recebem formas nem regras na API.

## Modelo de dados (uma migração)

| Tabela | Mudança | Motivo |
|---|---|---|
| `tenants` | enum `atacado_modo` (`nao`, `quantidade`, `valor`); `atacado_modo not null default 'nao'`; `atacado_valor_centavos int null`; `pedido_minimo_centavos int null` | r6, r11. Trocar o modo não apaga nada (r10). |
| `formas_venda` (nova) | `id uuid pk`, `tenant_id uuid fk cascade`, `servico_id uuid fk servicos cascade`, `nome text`, `detalhe text null`, `preco_centavos int null`, `atacado_centavos int null`, `atacado_qtd int null`, `ordem int`, timestamps; índice `(tenant_id, servico_id, ordem)` | r1–r5, r7–r9. `tenant_id` repetido para toda query filtrar por tenant sem join. |
| dados | a migração cria uma forma "Unidade" com o preço atual para cada item de cliente de Produtos | "Clientes de Produtos criadas antes desta spec". |

`servicos.preco_centavos` passa a ser cópia do preço da forma principal, gravada no mesmo salvamento. Assim a
solicitação, o detalhe do pedido e o admin continuam lendo um preço só, e a 009 copia o preço da forma escolhida.
Trocar o tipo de uma cliente para Produtos cria a forma "Unidade" dos itens que ainda não têm forma.

## Regras de servidor

- **Salvar produto** (`src/lib/formas-venda.ts`, chamado por `salvarServico`/`criarServico` quando o tipo é Produtos):
  as formas chegam como JSON no campo `formas` do FormData; tudo é validado antes de gravar e gravado numa transação
  (apaga as formas do item e insere a lista nova, na ordem recebida). Erros por forma e campo (`formas.2.atacado`):
  - 1 a 5 formas; nome 1–40 (vazio: "Dê um nome para a forma de venda."); detalhe até 40;
  - nome repetido no produto, sem maiúsculas e acentos (usa `normalizar` da 007);
  - preço como hoje (`lerReais`) ou "Sob consulta";
  - atacado opcional, só com preço, menor que o preço (mensagem da r8); no modo `quantidade`, `atacado_qtd` de 2 a
    9.999, obrigatório quando há atacado;
  - no modo `nao`, os campos de atacado recebidos são ignorados e os gravados ficam como estão (r10).
- **Regras de venda** (`salvarRegrasVenda`): modo; valor obrigatório no modo `valor` ("Informe a partir de quanto vale
  o atacado."); pedido mínimo vazio = sem mínimo, senão R$ 1,00 a R$ 99.999,99. Painel: `exigirClienteEscrita()`;
  admin: `exigirAdmin()`. Recusa se a cliente for de Serviços.
- **Ordem e apagar** acontecem no formulário e são salvos juntos; não há action por forma. A confirmação de apagar
  (r5) é da tela; o servidor garante ao menos 1 forma.

## API pública (contrato, ADR-004)

Só em Produtos (campos novos e opcionais; fronts antigos seguem usando `precoCentavos` do item = forma principal):

```json
"regrasVenda": { "atacado": "nao", "atacadoAPartirDeCentavos": null, "pedidoMinimoCentavos": 10000 },
"formas": [ { "id": "…", "nome": "Caixa", "detalhe": "com 9", "precoCentavos": 3000, "atacadoCentavos": null, "atacadoQtd": null } ]
```

No modo `nao`, `atacadoCentavos` e `atacadoQtd` saem `null`; no modo `valor`, `atacadoQtd` sai `null`.

## Site (template)

- Item: linha principal "R$ 2,50 · Unidade" (só o preço quando é uma única forma "Unidade" sem detalhe, r12); demais
  formas em linhas curtas "Caixa com 50 · R$ 95,00"; atacado "Atacado: R$ 2,00 a partir de 10" (modo quantidade) ou
  "Atacado: R$ 20,00" (modo valor). "Adicionar" fica na linha do preço principal.
- Faixa do topo (r14), acima da busca: "Pedido mínimo: R$ 100,00" e/ou "Preço de atacado em pedidos a partir de R$ 300,00".
- Textos das linhas e da faixa em funções puras (`template/src/lib/formas.ts`), com testes.

## Issues

1. **Formas de venda e regras de venda no banco e no servidor**: migração com a forma "Unidade" das atuais,
   `formas-venda.ts`, `salvarRegrasVenda`, API pública, testes.
2. **Formas de venda no formulário do produto (painel e admin)**: cartões de forma com sugestões, ↑↓, lixeira com
   confirmação, "Principal", bloco de atacado conforme o modo, "N formas" na lista do catálogo. Depende de 1.
3. **Regras de venda em Dados do negócio (painel e admin)**: três cartões de opção, valor, pedido mínimo. Depende de 1.
4. **Formas, atacado e faixa do topo no site**: item e faixa; 5 formas com atacado cabem em 360 px. Depende de 1.

Um PR com um commit por issue, como na 007.

## Decisões técnicas

- **Formas em JSON no FormData**, não uma action por forma: o formulário já salva tudo de uma vez (004), e "não apagar
  a última" e "nome não repete" precisam ver a lista inteira.
- **Preço da principal copiado no item**: duplicação controlada, sempre na mesma transação; evita mexer agora em
  solicitação, detalhe do pedido e admin.
- **500 produtos × 5 formas** = 2.500 linhas: uma query por tenant, agrupada em memória.
