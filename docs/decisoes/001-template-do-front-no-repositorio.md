# ADR-001: O template do front é um app Next.js separado em `template/` neste repositório

- Data: 2026-12-04
- Status: aceita (decisão provisória, confirmar com o Nathan)

## Contexto
A spec 001 diz que cada cliente tem um projeto próprio na Vercel copiado de um template, com o visual refeito à
mão. O template precisa existir em algum lugar versionado, com testes, e as sessões do time só têm acesso a este
repositório. O template consome apenas a API pública do core.

## Decisão
- O template fica em `template/`, como app Next.js independente: `package.json`, `tsconfig.json`, ESLint e
  `.gitignore` próprios. Não importa nada de `src/` do core; fala com o core só pela API pública.
- Configuração por variável de ambiente: `NEXT_PUBLIC_CORE_API_URL` (URL do core) e `NEXT_PUBLIC_CLIENTE` (slug).
  São `NEXT_PUBLIC_` porque o envio da solicitação sai do navegador (ADR-004).
- A raiz exclui `template/` do `tsc` e do ESLint. Os testes de lógica pura do template (`template/tests`) também
  rodam no `npm test` da raiz, para que o "antes de commitar" pegue regressões.
- Uso: para a **prévia** (visual neutro), o Nathan pode criar um projeto Vercel apontando para este repositório com
  Root Directory `template` e as duas variáveis. Para o **front personalizado**, copia a pasta `template/` para um
  repositório da cliente e cria o projeto a partir dele.

## Alternativas consideradas
- Repositório separado de template: as sessões não têm acesso; o contrato com a API ficaria sem teste junto.
- Monorepo com workspaces (npm workspaces/turbo): mais configuração e build do core mais lento, sem ganho agora.
- Front servido pelo próprio core (rota por domínio): contraria a spec (projeto próprio por cliente, visual à mão).

## Consequências
- Mudança de contrato da API e do template entram no mesmo PR e são testadas juntas.
- Cópias por cliente divergem do template; correções no template precisam ser levadas à mão para cada cópia.
- Projeto Vercel apontando para `template/` redeploya a cada commit do repositório (aceitável para prévias).
