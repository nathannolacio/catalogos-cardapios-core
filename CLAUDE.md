@AGENTS.md

# Cardápios · Core

## O produto
Backend único dos cardápios e catálogos digitais: API pública consumida pelo front personalizado de cada cliente, e painel admin.

## Stack
Next.js 16 (App Router) · Drizzle · Postgres no Neon (PGlite local) · Better Auth · Vercel Blob · Tailwind 4 · deploy na Vercel.

## Regras do código
- Responda e escreva textos de interface em português.
- Toda query de dados de cliente filtra por `tenant_id`. Toda server action do painel chama `exigirAdmin()` (ou, na fase 2, a checagem da cliente).
- Mudou o schema: `npm run db:generate` e commite a migração em `drizzle/`.
- Antes de commitar: `npm run typecheck && npm run lint && npm test`.

## Time (subagentes em `.claude/agents/`)
| Papel | Agente | Entrega |
|---|---|---|
| Produto | `produto` | spec em `docs/specs/` |
| UX/UI | `ux-ui` | telas como artifact de Design, link em `docs/design/` |
| Tech Lead | `tech-lead` | plano em `docs/arquitetura/`, ADRs, issues de task; revisa PRs |
| Dev | `dev` | código + testes de uma issue, em um PR |
| QA | `qa` | testa a issue; bugs viram issues |
| Marketing | `marketing` | nome, marca e materiais de demonstração em `docs/marketing/` |

O **Nathan é o diretor** e aprova: spec (1), telas (2), entrega final (3).

## Fluxo
1. `produto` → spec → **Nathan aprova**
2. `ux-ui` → telas → **Nathan aprova**
3. `tech-lead` → plano + issues (template `task`) no Project
4. `dev` → uma issue por vez → PR com `Closes #N` → status Revisão
5. `tech-lead` revisa o PR → status QA
6. `qa` testa → Feito, ou abre issues de `bug`
7. **Nathan valida** e faz o merge

## Onde fica cada coisa
- **Repositório:** `docs/produto`, `docs/specs`, `docs/design`, `docs/arquitetura`, `docs/decisoes`, `docs/marketing` (modelos `_modelo-*.md` em cada pasta). Como usar o processo: `docs/COMO-USAR.md`.
- **GitHub Issues + Project:** tasks e bugs. Status = coluna do Project: `A fazer | Fazendo | Revisão | QA | Feito | Bloqueada`. Mudar status: `scripts/status.sh N "Coluna"`.
- Comentários nas issues começam com o papel: `Dev:`, `Tech Lead:`, `QA:`.

## Comandos do GitHub (só REST: `gh issue`/`gh pr` não funcionam nas sessões)
`R=repos/nathannolacio/catalogos-cardapios-core`
- Ver issue: `gh api $R/issues/N -q '.title,.body'` · comentários: `gh api $R/issues/N/comments -q '.[].body'`
- Criar issue: `gh api $R/issues -f title='...' -f body="$(cat arquivo.md)" -f 'labels[]=task'`
- Comentar: `gh api $R/issues/N/comments -f body='Dev: ...'`
- Abrir PR: `gh api $R/pulls -f title='...' -f head=BRANCH -f base=main -f body='Closes #N ...'`
- Ver PR: `gh api $R/pulls/P/files -q '.[].filename'` · diff: `git fetch origin BRANCH && git diff main...FETCH_HEAD`
- Mudar status: `scripts/status.sh N "Coluna"` (troca o label `status:*`; uma Action atualiza o quadro)

## Regras do processo
- Comunicação por documentos e issues, não por conversa. O que não está escrito não foi decidido.
- Só o `produto` muda escopo.
- Leia apenas o que a issue e a spec apontam; não explore o repositório sem necessidade.
- Saídas enxutas: em testes e comandos, mostre só falhas e resumos.
