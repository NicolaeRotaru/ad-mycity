// Undicesimo collaudo: il freno a mano, comandi scritti come li scrive chi lavora. Le forme nuove del decimo
// (screen $'…', -r, -x, tmux send/neww/splitw/respawnp, setsid con opzioni) nelle varianti che capitano da sole,
// e i comandi innocui vicini. Exit 1 se un comando è giudicato male.
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r11-freno-mano.mjs
const W = process.env.W;
if (!W) throw new Error("serve W=<worktree>");
const C = await import(W + "/cervello/colleghi.mjs");
const ferma = [
  String.raw`screen -S lavoro -p 0 -X stuff $'claude -p x\n'`,
  String.raw`screen -dr lavoro -X stuff 'claude -p x\n'`,
  String.raw`screen -S lavoro -X stuff "claude -p x$(printf '\r')"`,
  String.raw`screen -S lavoro -X stuff "claude -p x\n"`,
  String.raw`screen -S lavoro -X screen claude -p x`,
  String.raw`screen -S lavoro -X exec claude -p x`,
  "tmux send-keys -t lavoro:0 'claude -p x' C-m",
  "tmux send -t lavoro 'claude -p x' C-m",
  "tmux send -t lavoro:0.1 'claude -p x' Enter",
  "tmux send-keys -t lavoro -l 'claude -p x'",
  "tmux send -l -t lavoro 'claude -p x'",
  "tmux splitw -h 'claude -p x'",
  "tmux split-window -h 'claude -p x'",
  "tmux respawnp -k -t lavoro 'claude -p x'",
  "tmux new-window -d 'claude -p x'",
  "tmux neww -d -n capo 'claude -p x'",
  "tmux new -d -s lavoro 'claude -p x'",
  "setsid --fork claude -p x",
  "setsid -w claude -p x",
  "nohup setsid -f claude -p x > /dev/null 2>&1 &",
  "setsid nohup claude -p x &",
  "setsid -f bash -c 'claude -p x'",
  "setsid -f node cervello/colleghi.mjs capo qa x",
  "setsid -f tmux new -d 'claude -p x'",
  "setsid -w screen -dmS lavoro 'claude -p x'",
  "nohup claude -p x &",
  "script -qc 'claude -p x' /dev/null",
  "bash -c $'claude -p x\\n'",
  "sh -c \"claude -p 'fai il giro'\"",
];
const passa = [
  "screen -ls",
  "screen -r lavoro",
  "screen -x lavoro",
  "screen -S lavoro -X quit",
  String.raw`screen -S lavoro -X stuff $'ls -la\n'`,
  String.raw`screen -S lavoro -X stuff $'grep "claude -p" x\n'`,
  "tmux send -t lavoro 'npm test' Enter",
  "tmux send-keys -t lavoro C-c",
  "tmux splitw -h 'tail -f log'",
  "tmux respawnp -k -t lavoro 'npm run dev'",
  "tmux ls",
  "setsid -f node cervello/giro.mjs",
  "setsid --fork npm run dev",
  "echo $'claude -p x'",
  "printf $'claude -p x\\n' > nota.txt",
  "grep -rn 'tmux send' cervello/",
  "git commit -m 'il freno ferma tmux send e screen -r'",
  "cat <<'EOF'\nscreen -S x -X stuff $'claude -p x\\n'\nEOF",
];
let male = 0;
for (const c of ferma) { const r = C.lanciaUnCapo(c); if (!r) male++; console.log(r ? "ok    " : "PASSA ", "deve fermare:", JSON.stringify(c)); }
for (const c of passa) { const r = C.lanciaUnCapo(c); if (r) male++; console.log(!r ? "ok    " : "FERMA ", "deve passare:", JSON.stringify(c)); }
console.log(`\n${male} giudicati male su ${ferma.length + passa.length}`);
process.exitCode = male ? 1 : 0;
