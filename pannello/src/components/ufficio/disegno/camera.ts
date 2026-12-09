/* eslint-disable */
// La telecamera: tutta la pianta o una stanza, la corsa morbida fra le due, e chi sta sotto il dito.
// Porting fedele di render5.js (anteprima approvata da Nicola il 9/12/2026): stessi nomi, stessi indici.
// I parametri restano larghi (any) apposta: il contratto è il disegno del prototipo, non un tipo nuovo.
import { doveSta } from "./base";

// ── la telecamera: tutta la pianta, o una stanza
export function camTutta(L?: any, cw?: any, ch?: any): any { var k = Math.min(cw / L.w, ch / L.h); return { k: k, ox: (cw - L.w * k) / 2, oy: (ch - L.h * k) / 2 }; }
export function camStanza(L?: any, r?: any, cw?: any, ch?: any): any { var k = Math.min(cw / (r[4] + 6), ch / (r[5] + 5)); return { k: k, ox: cw / 2 - (r[2] + r[4] / 2) * k, oy: ch / 2 - (r[3] + r[5] / 2) * k }; }
export function camMix(a?: any, b?: any, u?: any): any { u = u < 0 ? 0 : u > 1 ? 1 : u; u = 1 - Math.pow(1 - u, 3); return { k: a.k + (b.k - a.k) * u, ox: a.ox + (b.ox - a.ox) * u, oy: a.oy + (b.oy - a.oy) * u }; }
// `raggioPx` (in più rispetto al prototipo): sul telefono il dito è largo, quindi chi sta entro tanti punti dallo schermo conta.
export function chiSotto(L?: any, cam?: any, mx?: any, my?: any, o?: any, raggioPx?: any): any {
  var x = (mx - cam.ox) / cam.k, y = (my - cam.oy) / cam.k, best: any = null, bd = Math.max(1.4, (raggioPx || 0) / cam.k);
  Object.keys(L.p).forEach(function (nm?: any) { var p: any = doveSta(L, nm, o); var d = Math.hypot(p[0] - x, p[1] - 0.5 - y); if (d < bd) { bd = d; best = nm; } });
  if (best) return { tipo: 'p', nome: best };
  for (var i = 0; i < L.r.length; i++) { var r = L.r[i]; if (x >= r[2] && x <= r[2] + r[4] && y >= r[3] && y <= r[3] + r[5]) return { tipo: 'r', r: r }; }
  return null;
}
