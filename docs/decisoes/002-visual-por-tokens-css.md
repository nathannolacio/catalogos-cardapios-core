# ADR-002: Todo visual lê tokens em variáveis CSS, definidos num único arquivo

- Data: 2026-12-04
- Status: aceita

## Contexto
A linguagem visual (`docs/design/_linguagem-visual.md`) é um padrão neutro. Depois do front personalizado de cada
cliente, o Nathan aplica o design system dela por cima, inclusive no painel (fase 2, specs 003 a 006). Trocar o
visual precisa ser trocar valores, não reescrever componentes.

## Decisão
- Os tokens (`--cor-fundo`, `--cor-superficie`, `--cor-borda`, `--cor-borda-forte`, `--cor-divisor`, `--cor-texto`,
  `--cor-texto-2`, `--cor-texto-3`, `--cor-etiqueta`, `--cor-destaque`, `--fonte`, `--raio-cartao`,
  `--raio-controle`, `--raio-principal`, `--sombra-controle`, mais `--cor-erro`, `--cor-erro-fundo` para os estados
  de erro da 002) ficam em **um arquivo**: `template/src/app/tema.css` (no painel, o equivalente em `src/app/`).
- O Tailwind 4 mapeia os tokens com `@theme inline` (ex.: `bg-fundo`, `text-texto-2`, `rounded-cartao`), então os
  componentes usam classes que apontam para as variáveis.
- Componentes não têm cor em hex/rgb nem raio em px soltos. Um teste do template varre `src/components` e `src/app`
  (exceto `tema.css`) e falha se encontrar cor hex.
- Espaçamentos e tamanhos de fonte seguem a escala do Tailwind (não são tokens por enquanto).

## Alternativas consideradas
- Cores direto em classes do Tailwind (`bg-zinc-50`): trocar o tema exigiria editar todos os componentes.
- Biblioteca de temas/CSS-in-JS: dependência a mais sem ganho sobre variáveis CSS.

## Consequências
- Trocar o design system da cliente = editar `tema.css` (e a fonte no `layout.tsx`).
- Mudanças de estrutura (posição, layout) continuam sendo edição de componente, como previsto na spec.
