# Guardia della macchina anche nelle sessioni con più progetti (Nicola, 12/12/2026).
# Con più progetti Claude Code parte da questa cartella e legge solo il suo .claude/settings.json.
# Con un progetto solo parte dentro ad-mycity e usa le guardie di ad-mycity: questo file non si legge.
if [ -f ad-mycity/cervello/pre-scrittura.mjs ]; then
  mkdir -p .claude
  cat > .claude/settings.json <<'EOF'
{"hooks":{"PreToolUse":[{"matcher":"Agent|Task","hooks":[{"type":"command","timeout":10,
"command":"f=\"$CLAUDE_PROJECT_DIR/ad-mycity/cervello/pre-scrittura.mjs\"; if [ -f \"$f\" ]; then node \"$(readlink -f \"$f\")\" --hook; fi"}]}]}}
EOF
fi
