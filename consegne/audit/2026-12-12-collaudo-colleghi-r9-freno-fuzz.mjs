// Nono collaudo, lente A — falsi stop del freno: un comando che non lancia niente (prefisso innocuo + separatore + comando comune con "claude -p" citato).
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r9-freno-fuzz.mjs
const W = process.env.W || new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const C = await import(W + "/cervello/colleghi.mjs");
let seed = 11; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const pick = (a) => a[Math.floor(rnd() * a.length)];
const prefissi = ["screen -ls", "screen -dmS log tail -f x.log", "screen -S giro -X quit", "tmux ls", "tmux new -d -s g 'node x.mjs'", "tmux send-keys -t g 'npm test' Enter", "watch -n 5 'ls'", "flock -n /tmp/l.lock node x.mjs", "flock -w 30 /tmp/l -c 'npm test'", "flock /tmp/l npm test", "su -c 'npm test' nicola", "sudo -u nicola npm test", "timeout 60 npm test", "nohup node x.mjs > log 2>&1", "exec node x.mjs", "cd /srv", "git status", "npm test", "env FOO=1 npm test", "xargs -n1 echo < lista"];
const sep = [" ; ", " && ", " || ", " | ", "\n", " & "];
const comuni = ['grep -rn "claude -p" cervello/', 'git commit -m "claude -p tolto dal giro"', 'echo "claude -p finito"', "rg -c 'claude --agent' .", 'git log --grep "claude -p"', 'grep -c "claude -p" log.txt', "sed -n '/claude -p/p' x.sh", 'printf "%s\\n" "claude --print x"', "awk '/claude -p/' x", 'gh pr create --title "freno su claude -p" --body "x"'];
let n = 0, falsi = []; 
for (let i = 0; i < 20000; i++) {
  const parti = [pick(prefissi)]; for (let j = Math.floor(rnd() * 2); j >= 0; j--) parti.push(pick(sep), pick(rnd() < 0.5 ? prefissi : comuni));
  parti.push(pick(sep).replace(" | ", " ; ").replace(" & ", " ; "), pick(comuni));
  const c = parti.join(""); n++;
  if (C.lanciaUnCapo(c)) falsi.push(c);
}
const unici = [...new Set(falsi)];
console.log(`${n} comandi innocui · falsi stop ${falsi.length} (${unici.length} unici)`);
for (const f of unici.slice(0, 12)) console.log("  ", JSON.stringify(f), "→", JSON.stringify(C.partiEseguite(f)).slice(0, 140));
