// Le scritte sopra il reel: come vanno a capo e quando sono troppo lunghe.
// Sta in un modulo suo perché la usano due momenti: il controllo del piano (prima di spendere) e il montaggio (alla fine).
// Collaudo del 4/12/2026, G13: una scritta troppo lunga si scopriva solo al montaggio, dopo il giro pagato, e una parola
// lunga (un indirizzo web) usciva dal fotogramma da tutti e due i lati senza che niente diventasse rosso.

export const RIGA_MAX = 18;   // caratteri per riga, a 72 punti su 1080 di larghezza
export const RIGHE_MAX = 3;
export const PAROLA_MAX = 22; // oltre, a 72 punti la parola da sola supera circa 950 pixel ed esce dai bordi

/** Va a capo da sola: righe di al massimo `max` caratteri, al massimo tre righe. Lancia un errore se non ci sta. */
export function aCapo(testo, max = RIGA_MAX) {
  const parole = String(testo).trim().split(/\s+/);
  const lunga = parole.find((p) => p.length > PAROLA_MAX);
  if (lunga) throw new Error(`scritta «${testo}»: la parola «${lunga}» ha ${lunga.length} caratteri e esce dal fotogramma (al massimo ${PAROLA_MAX}); accorciala o spezzala`);
  const righe = [];
  for (const parola of parole) {
    const ultima = righe[righe.length - 1];
    if (ultima && (ultima + ' ' + parola).length <= max) righe[righe.length - 1] = ultima + ' ' + parola;
    else righe.push(parola);
  }
  if (righe.length > RIGHE_MAX) throw new Error(`scritta troppo lunga per un reel («${testo}»): al massimo ${RIGHE_MAX} righe da ${max} caratteri`);
  return righe.join('\n');
}
