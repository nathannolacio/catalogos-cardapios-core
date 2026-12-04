# ADR-003: Cache de 30 s em duas camadas e "última versão boa" pela revalidação do Next

- Data: 2026-12-04
- Status: aceita

## Contexto
Spec 001: mudanças do painel aparecem em até 60 s (regra 8); se a API cair, a página mostra a última versão boa
(regra 13); a resposta de "suspenso" não é falha e vale mesmo com versão guardada; sem versão guardada, mostra
"Fora do ar".

## Decisão
- **Template:** a página `/` usa revalidação de 30 s (`export const revalidate = 30` e
  `fetch(..., { next: { revalidate: 30 } })`).
- **Core:** `CACHE_PUBLICO` = `public, s-maxage=30, stale-while-revalidate=30, stale-if-error=604800`.
  30 + 30 mantém o pior caso perto de 60 s.
- `carregarCatalogo()` no template devolve um destes: `catalogo`, `suspenso` (200 com `disponivel: false`),
  `nao-encontrado` (404). **Qualquer outra coisa (rede, 5xx, JSON inválido) lança erro.** Pela documentação do
  Next (guia de ISR), erro na revalidação mantém a última página gerada com sucesso e tenta de novo na próxima visita.
- Suspenso e não encontrado são respostas válidas: substituem a versão guardada na próxima revalidação.
- Durante o `next build` (`process.env.NEXT_PHASE === "phase-production-build"`), em vez de lançar, devolve
  `fora`, que renderiza a tela "Fora do ar" (noindex); a revalidação seguinte troca pela versão boa quando a API
  voltar. `error.tsx` mostra a mesma tela como rede de segurança.
- Camada extra: o `stale-if-error` da CDN do core serve a última resposta boa da API se a função ou o banco falharem.

## Alternativas consideradas
- Guardar a última versão em `localStorage` ou num KV: mais código e mais um serviço; o cache do Next já resolve.
- Renderizar no navegador (SPA): página em branco sem JS, pior para indexação e para "sempre de pé".
- `s-maxage=60` mantido: com o ISR somado, o pior caso passaria de 2 min.

## Consequências
- Com pouco tráfego, a primeira visita depois do prazo ainda vê a versão anterior (stale-while-revalidate).
- Suspensão com a API fora só aparece depois que a API volta (aceito pela regra 13).
- O mesmo desenho serve para qualquer página pública futura do template.
