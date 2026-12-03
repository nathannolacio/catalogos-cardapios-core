#!/usr/bin/env bash
# Muda a coluna (Status) de uma issue no GitHub Project.
# Uso: scripts/status.sh <numero-da-issue> "<Status>"
# Ex.: scripts/status.sh 14 "Revisão"
# Configure PROJECT_OWNER e PROJECT_NUMBER em .github/project.env
set -euo pipefail
source "$(dirname "$0")/../.github/project.env"
ISSUE="$1"; STATUS="$2"
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
URL="https://github.com/$REPO/issues/$ISSUE"

PID=$(gh project view "$PROJECT_NUMBER" --owner "$PROJECT_OWNER" --format json -q .id)
FIELDS=$(gh project field-list "$PROJECT_NUMBER" --owner "$PROJECT_OWNER" --format json)
FID=$(jq -r '.fields[] | select(.name=="Status") | .id' <<<"$FIELDS")
OID=$(jq -r --arg s "$STATUS" '.fields[] | select(.name=="Status") | .options[] | select(.name==$s) | .id' <<<"$FIELDS")
[ -z "$OID" ] && { echo "Status '$STATUS' não existe no Project."; exit 1; }

# adiciona ao Project se ainda não estiver (é idempotente) e pega o id do item
ITEM=$(gh project item-add "$PROJECT_NUMBER" --owner "$PROJECT_OWNER" --url "$URL" --format json -q .id)
gh project item-edit --id "$ITEM" --project-id "$PID" --field-id "$FID" --single-select-option-id "$OID" >/dev/null
echo "#$ISSUE → $STATUS"
