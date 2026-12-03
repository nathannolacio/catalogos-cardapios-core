#!/usr/bin/env bash
# Muda o status de uma issue trocando o label "status:*" (API REST do repositório).
# A GitHub Action .github/workflows/sync-status.yml leva a mudança para o quadro do Project.
# Uso: scripts/status.sh <numero-da-issue> "<Status>"   Ex.: scripts/status.sh 14 "Revisão"
set -euo pipefail
ISSUE="$1"; STATUS="$2"
case "$STATUS" in
  "A fazer") L="status:a-fazer";; "Fazendo") L="status:fazendo";; "Revisão") L="status:revisao";;
  "QA") L="status:qa";; "Feito") L="status:feito";; "Bloqueada") L="status:bloqueada";;
  *) echo "Status inválido: use A fazer | Fazendo | Revisão | QA | Feito | Bloqueada"; exit 1;;
esac
R="repos/$(git remote get-url origin | sed -E 's#.*github.com[:/]##; s#\.git$##')"
gh api "$R/labels" -f name="$L" -f color=ededed >/dev/null 2>&1 || true   # cria se não existir
for old in $(gh api "$R/issues/$ISSUE/labels" -q '.[].name | select(startswith("status:"))'); do
  [ "$old" != "$L" ] && gh api -X DELETE "$R/issues/$ISSUE/labels/$old" >/dev/null
done
gh api "$R/issues/$ISSUE/labels" -f "labels[]=$L" >/dev/null
echo "#$ISSUE → $STATUS"
