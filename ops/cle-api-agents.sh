#!/usr/bin/env bash
# Pose la clé d'API Anthropic des agents autonomes sur le VPS (décision de Max, 15/12/2026 :
# l'organisation a coupé l'accès par abonnement à Claude Code). À lancer DU MAC, depuis
# n'importe quel dossier :
#
#   bash /Users/macbookair/maxmorrys.me-main/ops/cle-api-agents.sh
#
# Lit ANTHROPIC_API_KEY (dernière occurrence) dans .env.local, l'écrit dans
# /etc/mm-agents/anthropic.env (root, 600 — lu par systemd), puis fait un appel d'essai très
# court sous l'utilisateur des agents. La clé n'est jamais affichée.
set -euo pipefail
trap 'echo "✖ arrêt à la ligne $LINENO (aucun secret affiché) : copie ce message à Claude"' ERR
RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CLE="$(grep -E '^(export )?ANTHROPIC_API_KEY=' "$RACINE/.env.local" | tail -1 | sed -E 's/^(export )?ANTHROPIC_API_KEY=//; s/^["'\'']|["'\'']$//g' | tr -d '\r\n')"
[ -n "$CLE" ] || { echo "✖ ANTHROPIC_API_KEY absente de .env.local"; exit 1; }
echo "clé trouvée dans .env.local (${#CLE} caractères, non affichée)"
printf 'ANTHROPIC_API_KEY=%s\n' "$CLE" | ssh -o ConnectTimeout=15 maxmorrys-vps \
  'umask 077; cat > /etc/mm-agents/anthropic.env.tmp && chown root:root /etc/mm-agents/anthropic.env.tmp && chmod 600 /etc/mm-agents/anthropic.env.tmp && mv -f /etc/mm-agents/anthropic.env.tmp /etc/mm-agents/anthropic.env && echo "✔ clé posée dans /etc/mm-agents/anthropic.env (root, 600)"'
ssh -o ConnectTimeout=15 maxmorrys-vps 'set -a; . /etc/mm-agents/anthropic.env; set +a; unset CLAUDE_CODE_OAUTH_TOKEN
  R=$(cd /tmp && sudo -u maxmorrys env HOME=/home/maxmorrys ANTHROPIC_API_KEY="$ANTHROPIC_API_KEY" timeout 120 claude -p --output-format json --max-turns 1 "Réponds seulement : OK" 2>&1)
  echo "$R" | node -e "let t=\"\";process.stdin.on(\"data\",d=>t+=d).on(\"end\",()=>{try{const j=JSON.parse(t);console.log(j.is_error?\"✖ essai refusé : \"+String(j.result).slice(0,160):\"✔ essai réussi : réponse « \"+String(j.result).trim().slice(0,20)+\" », coût \"+Number(j.total_cost_usd||0).toFixed(4)+\" \$\")}catch(e){console.log(\"✖ réponse illisible : \"+t.slice(0,200))}})"'
echo "→ Les agents utiliseront cette clé dès leur prochain passage (plafond : 60 \$ par mois, réglable)."
