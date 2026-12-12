// Fa la parte delle «altre venti prove»: riscrive i quattro file della madre ogni 10 ms finché non lo si ferma.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
const R = process.cwd();
const F = ["_tmp_intento-turno.json", "_tmp_stop-ancora.json", "_tmp_sorvegliante-battito.json", "_tmp_consegna-contesto.json"].map((f) => join(R, "cervello", f));
let n = 0;
setInterval(() => { n++; for (const f of F) writeFileSync(f, JSON.stringify({ scrittore: n, viste: {}, scatto: 0 })); }, 10);
