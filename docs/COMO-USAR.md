# Como usar esta pasta-modelo

## 1. Copiar para o repositório (já feito neste projeto)
Copie todo o conteúdo para a raiz do repositório, incluindo as pastas ocultas `.claude` e `.github`.
Se já existir um `CLAUDE.md`, junte o conteúdo em vez de substituir. Preencha o topo (nome, produto, stack).

## 2. Criar o GitHub Project (uma vez só, serve para todos os projetos)
1. No GitHub: seu perfil → **Projects** → **New project** → modelo **Board**.
2. No campo **Status**, deixe exatamente estas opções: `A fazer`, `Fazendo`, `Revisão`, `QA`, `Feito`, `Bloqueada`.
3. Anote o número do Project (aparece na URL: `.../projects/3` → `3`).
4. Em `.github/project.env`, preencha `PROJECT_OWNER` (seu usuário) e `PROJECT_NUMBER`.
5. Nos **Workflows** do Project, ative "Item closed → Feito" e "Pull request merged → Feito".

Com um único Project para todos os repositórios, você vê o ecossistema inteiro num quadro e filtra por repositório quando quiser.

## 3. Ligar o quadro ao repositório (sincronização)
As sessões do Claude não acessam o Projects diretamente. Os agentes mudam o status trocando um label `status:*` na issue, e a Action `.github/workflows/sync-status.yml` move o card no quadro.
1. Crie um token clássico em GitHub → Settings → Developer settings → Personal access tokens (classic), com os escopos `project` e `repo`.
2. No repositório: Settings → Secrets and variables → Actions → **New repository secret**, nome `PROJECT_TOKEN`, valor = o token.
3. Crie os labels `task` e `bug` se não existirem (os `status:*` são criados sozinhos).

## 4. No dia a dia (uma thread nova por etapa)
- "**produto**, escreve a spec do cadastro de categorias do cardápio" → você aprova
- "**ux-ui**, desenha as telas da spec 003" → você aprova
- "**tech-lead**, planeja a spec 003 e cria as issues"
- "**dev**, faz a issue #14"
- "**tech-lead**, revisa o PR da #14"
- "**qa**, testa a #14"
- você valida e faz o merge
- "**marketing**, propõe opções de nome" ou "monta o roteiro de abordagem" → você aprova

## Economia de tokens
- **Uma thread por task.** O estado está nos arquivos e nas issues, então nada se perde.
- **Modelos por papel** já definidos: Opus para Produto, Tech Lead e Marketing, Sonnet para UX/UI, Dev e QA. Troque no campo `model:` de cada agente se quiser.
- **`CLAUDE.md` curto.** Detalhes vão para `docs/`.
- **Aprovações nos portões.** Retrabalho é o que mais gasta.
