# Linguagem visual padrão (template neutro)

Vale para a página pública e para o painel. É o **padrão** de todo cliente: depois que o front personalizado da
cliente fica pronto, o design system dela substitui estes tokens, inclusive no painel, para dar continuidade visual.
Por isso o código deve ler **só tokens** (variáveis CSS), nunca cores ou raios soltos.

Referências do Nathan (03/12), em `docs/design/referencias/`: CareOps, Untitled UI e "Overview". Usamos delas
a **estrutura e o acabamento** (fundo cinza-claro, cartões brancos com borda fina, números grandes, abas discretas,
etiquetas em pílula, muito respiro), não as cores: o padrão é neutro.

## Tokens
| Token | Valor padrão | Uso |
|---|---|---|
| `--cor-fundo` | `#F6F6F7` | fundo da página |
| `--cor-superficie` | `#FFFFFF` | cartões, botões secundários |
| `--cor-borda` | `#EBEBED` | borda dos cartões |
| `--cor-borda-forte` | `#E4E4E7` | borda de botões e campos |
| `--cor-divisor` | `#F0F0F1` | linhas entre itens dentro de um cartão |
| `--cor-texto` | `#18181B` | texto principal |
| `--cor-texto-2` | `#52525B` | texto secundário (7,7:1 sobre branco) |
| `--cor-texto-3` | `#71717A` | rótulos pequenos, contagens (4,8:1) |
| `--cor-etiqueta` | `#F4F4F5` | fundo de etiquetas (duração, status) |
| `--cor-destaque` | `#18181B` | ação principal (WhatsApp, botão primário) |
| `--fonte` | Inter | tudo |
| `--raio-cartao` | `16px` | cartões |
| `--raio-controle` | `10px` (botões), `12px` (botão principal e fotos) | |
| `--sombra-controle` | `0 1px 2px rgba(24,24,27,.05)` | botões e aba ativa |

## Padrões
- **Cartão:** branco, borda de 1 px, cantos de 16 px, sem sombra. Título 17–18 px semibold, contagem à direita em cinza.
- **Abas / atalhos:** inativas sem fundo e com texto cinza; ativa em fundo branco, borda e sombra leve (como "Dashboard" nas referências).
- **Botão secundário:** branco, borda, cantos de 10 px, 40–44 px de altura.
- **Botão principal:** fundo `--cor-destaque`, texto branco, cantos de 12 px.
- **Etiqueta:** pílula cinza de 24 px com ícone opcional (duração, status).
- **Números:** grandes e semibold (preço 17–18 px na página; métricas maiores no painel).
- **Ícones:** traço fino (1,5–1,8), dentro de quadrado com borda quando acompanham uma lista.
