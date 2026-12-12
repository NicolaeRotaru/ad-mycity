// Decimo collaudo: il freno a mano su varianti scomode. Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r10-freno-mano.mjs
const C = await import(process.env.W + "/cervello/colleghi.mjs");
const ferma = [
  "screen -d -m -S lavoro claude -p x", "screen -mdS lavoro claude -p x", "screen -dmS lavoro bash -c 'claude -p x'",
  String.raw`screen -S lavoro -X stuff "claude -p x\n"`, String.raw`screen -S lavoro -X stuff $'claude -p x\n'`, "screen -S lavoro -X stuff 'claude -p x^M'",
  String.raw`screen -r lavoro -X stuff 'claude -p x\n'`, String.raw`screen -x lavoro -X stuff 'claude -p x\n'`, String.raw`screen -S lavoro -p 0 -X stuff 'claude -p x\n'`,
  "tmux new-session -d -s lavoro 'claude -p x'", "tmux new -d -s lavoro claude -p x", "tmux new -s lavoro -d 'claude -p x'", "tmux new-window -d 'claude -p x'",
  "tmux send-keys -t lavoro 'claude -p x' C-m", "tmux send -t lavoro 'claude -p x' Enter", "tmux send-keys -t lavoro:0 'claude -p x' Enter",
  "flock -n /tmp/l -c 'claude -p x'", "flock -x -w 5 /tmp/l -c 'claude -p x'", "flock /tmp/l --command 'claude -p x'", "flock -n \"$LOCK\" -c 'claude -p x'",
  "flock -n /tmp/l claude -p x", "flock -n /tmp/l bash -c 'claude -p x'", "flock -n 9 claude -p x", "flock -E 3 /tmp/l claude -p x",
  "nohup claude -p x &", "setsid -f claude -p x", "timeout 600 claude -p x", "env -i PATH=$PATH claude -p x", "( claude -p x )",
  "claude --print x", "claude -p 'fai il giro'", "npx @anthropic-ai/claude-code -p x", "node cervello/colleghi.mjs capo designer x",
  "cd /tmp && claude -p x", "echo x | claude -p", "xargs -I{} claude -p {} < lista", "sudo -u nicola claude -p x",
];
const passa = [
  'flock -n /tmp/l rg -c "claude -p" cervello', 'flock -n /tmp/l git grep -c "claude -p"', 'flock -n /tmp/l grep -rc "claude -p" cervello',
  'flock /tmp/l grep --count "claude -p" f', 'flock -n /tmp/l wc -c cervello/x.sh', 'flock -n /tmp/l sort -c "claude -p"',
  'screen -ls | grep -c "claude -p"', 'tmux ls; grep -c "claude -p" log', "screen -S lavoro -X quit",
  'grep -c "claude -p" log.txt', 'rg "colleghi.mjs capo" cervello', 'git commit -m "screen -dmS lavoro claude -p x"',
  "echo 'tmux new -d claude -p x' >> nota.md", 'flock -n /tmp/l node x.mjs && echo "claude -p fatto"',
  'flock -n /tmp/l make -C dir', 'flock -n /tmp/l tar -c -f out.tar "claude -p"', 'flock -n /tmp/l cut -c 1-10 "claude -p.txt"',
];
let ko = 0;
for (const c of ferma) { const r = C.lanciaUnCapo(c); if (!r) { ko++; console.log("f+ PASSA  ", JSON.stringify(c), "→", JSON.stringify(C.partiEseguite(c))); } }
for (const c of passa) { const r = C.lanciaUnCapo(c); if (r) { ko++; console.log("f- FERMATO", JSON.stringify(c), "→", JSON.stringify(C.partiEseguite(c))); } }
console.log(`${ko} sbagliati su ${ferma.length + passa.length}`);
