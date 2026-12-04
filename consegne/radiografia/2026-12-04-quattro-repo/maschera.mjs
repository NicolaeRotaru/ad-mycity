// Le forme che controlla-rami.sh segnala (email, IBAN, cellulare, chiavi), mascherate: tipo, campo JSON, 25 caratteri prima, 3 caratteri e lunghezza. Mai il valore intero.
// Uso: node maschera.mjs referti/Q04.json · i numeri dopo /tmp/claude-0/s/ sono le cartelle temporanee delle sessioni (falso allarme).
import fs from 'node:fs';
const re = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|IT[0-9]{2}[A-Z][0-9]{10}[0-9A-Z]{12}|(\+39|0039)?[ ]?3[0-9]{2}[ ]?[0-9]{6,7}|sk_(live|test)_[A-Za-z0-9]{8,}|eyJ[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|re_[A-Za-z0-9]{20,}|phx_[A-Za-z0-9]{10,}/gi;
const ign = /@(example|anthropic)\.|noreply@|FINTO/i;
const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
function walk(v, p) {
  if (typeof v === 'string') {
    for (const m of v.matchAll(re)) {
      if (ign.test(m[0])) continue;
      const s = m[0], i = m.index;
      const tipo = s.includes('@') ? 'email' : /^IT\d/i.test(s) ? 'iban' : /^(sk_|eyJ|ghp_|re_|phx_)/i.test(s) ? 'chiave' : 'numero';
      const prima = v.slice(Math.max(0, i - 25), i).replace(/\s+/g, ' ');
      console.log(`${tipo}\t${p}\tprima:«${prima}»\tforma:${s.slice(0, 3)}…(${s.length})`);
    }
  } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, p + '.' + k);
}
walk(j, '');
