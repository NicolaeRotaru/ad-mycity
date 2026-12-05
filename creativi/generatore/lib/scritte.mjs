// Le scritte sopra il reel: come vanno a capo e quando sono troppo lunghe.
// Sta in un modulo suo perché la usano due momenti: il controllo del piano (prima di spendere) e il montaggio (alla fine).
// Collaudo del 4/12/2026, G13: una scritta troppo lunga si scopriva solo al montaggio, dopo il giro pagato, e una parola
// lunga (un indirizzo web) usciva dal fotogramma da tutti e due i lati senza che niente diventasse rosso.

import { readFileSync } from 'node:fs';

export const RIGA_MAX = 18;   // caratteri per riga, a 72 punti su 1080 di larghezza
export const RIGHE_MAX = 3;
export const PAROLA_MAX = 22; // oltre, a 72 punti la parola da sola supera circa 950 pixel ed esce dai bordi

// Collaudo del 4/12/2026, N7: le emoji («Pane fresco 🥖») non stanno nel font delle scritte e uscivano come riquadri
// «NO GLYPH» in mezzo al reel, con piano e forma verdi. Si rifiutano PRIMA di disegnare, dicendo quali sono.
const FONT_SCRITTE = '/usr/share/fonts/opentype/inter/Inter-Bold.otf';
let _caratteriFont; // Set dei codici che il font ha davvero, o null se il file non si legge

/** I codici di carattere che un font .otf/.ttf sa disegnare (tabella «cmap», formati 4 e 12). null se non si legge. */
export function caratteriDelFont(file) {
  try {
    const b = readFileSync(file);
    const nTab = b.readUInt16BE(4);
    let cmap = null;
    for (let i = 0; i < nTab; i++) if (b.toString('latin1', 12 + i * 16, 16 + i * 16) === 'cmap') cmap = b.readUInt32BE(12 + i * 16 + 8);
    if (cmap === null) return null;
    const insieme = new Set();
    const nSub = b.readUInt16BE(cmap + 2);
    for (let i = 0; i < nSub; i++) {
      const t = cmap + b.readUInt32BE(cmap + 4 + i * 8 + 4);
      const formato = b.readUInt16BE(t);
      if (formato === 4) {
        const segX2 = b.readUInt16BE(t + 6), fine = t + 14, inizio = fine + segX2 + 2;
        for (let s = 0; s < segX2 / 2; s++) {
          const a = b.readUInt16BE(inizio + s * 2), z = b.readUInt16BE(fine + s * 2);
          if (a === 0xffff) continue;
          for (let c = a; c <= z; c++) insieme.add(c);
        }
      } else if (formato === 12) {
        const n = b.readUInt32BE(t + 12);
        for (let g = 0; g < n; g++) {
          const a = b.readUInt32BE(t + 16 + g * 12), z = b.readUInt32BE(t + 20 + g * 12);
          for (let c = a; c <= z && c - a < 0x20000; c++) insieme.add(c);
        }
      }
    }
    return insieme.size ? insieme : null;
  } catch { return null; }
}

// Se il font non si legge (altra macchina), le emoji si riconoscono dalla loro classe Unicode.
const RE_EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u200d\ufe0f\u20e3]/u;

/** I caratteri di una scritta che il font non sa disegnare (senza doppioni). */
export function caratteriMancanti(testo, font = FONT_SCRITTE) {
  if (font === FONT_SCRITTE) _caratteriFont ??= caratteriDelFont(FONT_SCRITTE) || false;
  const ha = font === FONT_SCRITTE ? _caratteriFont : caratteriDelFont(font);
  const mancanti = new Set();
  for (const ch of String(testo)) {
    if (/[\p{Cc}\s]/u.test(ch)) continue; // a capo, tabulazione, spazi: non si disegnano
    if (ha ? !ha.has(ch.codePointAt(0)) : RE_EMOJI.test(ch)) mancanti.add(ch);
  }
  return [...mancanti];
}

/** Va a capo da sola: righe di al massimo `max` caratteri, al massimo tre righe. Lancia un errore se non ci sta. */
export function aCapo(testo, max = RIGA_MAX) {
  const mancano = caratteriMancanti(testo);
  if (mancano.length) throw new Error(`scritta «${testo}»: il font non ha ${mancano.length > 1 ? 'questi caratteri' : 'questo carattere'} (${mancano.map((c) => `${c.trim() && !/\p{Cf}|\p{M}/u.test(c) ? c + ' ' : ''}U+${c.codePointAt(0).toString(16).toUpperCase()}`).join(', ')}) e nel reel uscirebbe un riquadro «NO GLYPH». Toglili (le emoji, per esempio, non si scrivono sul video)`);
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
