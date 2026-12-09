/* eslint-disable */
// Le basi del disegno dell'ufficio: colori, stati, posti speciali, nomi corti.
// Porting fedele di render5.js (anteprima approvata da Nicola il 9/12/2026): stessi nomi, stessi indici.
// I parametri restano larghi (any) apposta: il contratto è il disegno del prototipo, non un tipo nuovo.

/** I dati vivi che il prototipo leggeva da UFF: stati S, profili P, battiti H, serie B, coda, wk. */
export const UFF: any = { S: {}, P: {}, H: {}, B: [], coda: null, wk: null };
export function impostaDati(d: any) { UFF.S = d.S || {}; UFF.P = d.P || {}; UFF.H = d.H || {}; UFF.B = d.B || []; UFF.coda = d.coda || null; UFF.wk = d.wk || null; }

export const COL: any = { L: '#3cc0b0', A: '#f0b04f', C: '#6cc17a', E: '#ef6b7d', S: '#7b95ff', D: '#9a9aa6', M: '#6b645c' };
export const SCHERMO: any = { L: '#6ff0de', A: '#ffd27f', C: '#9ff0aa', E: '#ff97a6', S: '#b3c3ff', D: '#262a31', M: '#202328' };
export const NOME_ST: any = { L: 'Al lavoro', A: 'Aspetta te', C: 'Ha consegnato', E: 'Errore', S: 'Sveglio', D: 'Dorme', M: 'Mai usato' };
export const DOVE_ST: any = { L: 'scrive alla sua scrivania', A: 'seduto fuori dalla tua porta', C: 'ha posato il lavoro finito', E: 'alza la mano: qualcosa non va', S: 'alla sua scrivania', D: 'scrivania vuota: è a casa', M: 'scrivania ancora imballata' };
export const GIACCA: any = ['#3a3f4b', '#6b4f3a', '#2f4a3a', '#5a2f2f', '#7a6a55'];
export const PELLE: any = ['#f1c7a5', '#e0ac83', '#c68863', '#8d5a3b', '#5e3a24'];
export const CAPELLI: any = ['#2b1d14', '#5a3825', '#a4672f', '#d8b35a', '#1a1a1a', '#8a8a8a', '#7a2e1f'];
export const MAGLIA: any = ['#c8553d', '#3d5a80', '#588157', '#d4a24c', '#6d597a', '#2a9d8f', '#bc6c25', '#457b9d', '#9c6644'];
export function hh(s?: any): any { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function sveglio(c?: any): any { return c && c !== 'D' && c !== 'M'; }
export function statoDi(nm?: any, o?: any): any { return (o && o.extra && o.extra[nm]) || UFF.S[nm] || 'M'; }
export function contaStanza(r?: any, o?: any): any { var a = 0; r[8].forEach(function (n?: any) { if (sveglio(statoDi(n, o))) a++; }); return a; }
export function stanzaDi(L?: any, nm?: any): any { for (var i = 0; i < L.r.length; i++) if (L.r[i][8].indexOf(nm) >= 0) return L.r[i]; return null; }
export function stanzaTipo(L?: any, t?: any): any { for (var i = 0; i < L.r.length; i++) if (L.r[i][1] === t) return L.r[i]; return null; }
export function oraPiacenza(): any { var s = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false }); var p = s.split(':'); return Number(p[0]) + Number(p[1]) / 60; }
export function luce(h?: any): any { if (h >= 7.5 && h < 17) return 'giorno'; if ((h >= 17 && h < 19.5) || (h >= 6.5 && h < 7.5)) return 'tramonto'; return 'notte'; }
// ── le strade: dalla sedia alla porta, lungo il corridoio, su per la spina se serve
export function lungh(pts?: any): any { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return s; }
export function puntoA(pts?: any, d?: any): any { for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); if (d <= l) { var u = l ? d / l : 0; return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * u, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u, dx: pts[i].x - pts[i - 1].x }; } d -= l; } var e = pts[pts.length - 1]; return { x: e.x, y: e.y, dx: 0 }; }
// ── pezzi del disegno, in quadretti
export function rr(g?: any, x?: any, y?: any, w?: any, h?: any, r?: any): any { g.beginPath(); g.roundRect(x, y, w, h, r); }
export function presente(c?: any): any { return c === 'L' || c === 'S' || c === 'C' || c === 'E'; }
export function sedieAttesa(L?: any): any { var b: any = stanzaTipo(L, 'n'); if (!b) return []; var y = b[3] + b[5] + 0.62; return [0, 1, 2].map(function (i?: any) { return [b[7] + 1.75 + i * 1.3, y]; }); }
export function inAttesa(L?: any, o?: any): any { return Object.keys(L.p).filter(function (n?: any) { return statoDi(n, o) === 'A'; }).slice(0, 3); }
export function doveSta(L?: any, nm?: any, o?: any): any { var p = L.p[nm]; if (!p) return null; var k = o && o.posto && o.posto[nm]; if (k) { var ii = chiAlPosto(L, o, k).indexOf(nm), q = postiSpeciali(L)[k][ii]; if (q) return [q[0], q[1] + 0.2]; } if (statoDi(nm, o) === 'A') { var i = inAttesa(L, o).indexOf(nm), s = sedieAttesa(L)[i]; if (s) return [s[0], s[1] + 0.2]; } return [p[0], p[1]]; }
export function settimana(r?: any): any { var n = 0; r[8].forEach(function (m?: any) { var h = UFF.H && UFF.H[m]; if (h) for (var i = h.length - 7; i < h.length; i++) n += h[i] || 0; }); return n; }
export function serieStanza(r?: any, giorni?: any): any { var s: any[] = []; for (var i = 0; i < giorni; i++) s.push(0); r[8].forEach(function (m?: any) { var h = UFF.H && UFF.H[m]; if (h) for (var i = 0; i < giorni; i++) s[i] += h[h.length - giorni + i] || 0; }); return s; }
export function statoMacchina(o?: any): any { var w = o && o.wk !== undefined && o.wk !== null ? o.wk : (UFF.wk ? UFF.wk.vivo : null); return w === true ? 'ok' : w === false ? 'ferma' : 'ignoto'; }
export const MACCHINA: any = { ok: '#7bd389', ignoto: '#f0b04f', ferma: '#ef6b7d' };
export const MACCHINA_TESTO: any = { ok: 'la macchina gira', ignoto: 'battito non letto', ferma: 'la macchina è ferma' };
export function cieloGr(g?: any, y0?: any, y1?: any, cielo?: any): any { var gr = g.createLinearGradient(0, y0, 0, y1); if (cielo === 'notte') { gr.addColorStop(0, '#0f1736'); gr.addColorStop(1, '#22305e'); } else if (cielo === 'tramonto') { gr.addColorStop(0, '#f2a65a'); gr.addColorStop(1, '#f6d6a8'); } else { gr.addColorStop(0, '#8ec5ea'); gr.addColorStop(1, '#dff0fa'); } return gr; }
// ── i nomi corti per le targhe strette: senza «Squadra», la parte prima della virgola, la prima parola se non la usa nessun altro
export function nomiCorti(L?: any, lab?: any): any {
  var su = function (s?: any) { return s.charAt(0).toUpperCase() + s.slice(1); }, base = su(lab.replace(/^(Squadra|La|Il|Lo) /, '')), prima = base.split(/\s*[,&]\s*/)[0].trim(), parola = prima.split(' ')[0];
  if (!L._pw) { L._pw = {}; L.r.forEach(function (r?: any) { var p = su(r[0].replace(/^(Squadra|La|Il|Lo) /, '')).split(/[\s,&]+/)[0]; L._pw[p] = (L._pw[p] || 0) + 1; }); }
  var c = [base, prima]; if (parola.length >= 4 && L._pw[parola] === 1) c.push(parola); c.push(parola.length >= 4 && L._pw[parola] === 1 ? parola : prima); return c;
}
// ── la parte ferma: si ridisegna solo quando cambia qualcosa (stati, filtro, ricerca, luce, telecamera)
// ── la parte viva: sopra la ferma, 9 volte al secondo (o a ogni fotogramma se qualcuno cammina)
export const PAV: any = { n: '#b98a5e', d: '#c9a37b', v: '#b9ab97', m: '#5d6470', x: '#9aa0a6', b: '#e9ecee' };
export function chiusa(t?: any): any { return 'ndmvxb'.indexOf(t) >= 0; }
// ── i posti dove si va quando succede qualcosa di vero: caffè (ha appena consegnato), riunione (si passano un lavoro),
//    cabina (ha pronto un messaggio per fuori), ingresso (il primo lavoro della sua vita). Calcolati una volta sola.
export function postiSpeciali(L?: any): any {
  if (L._ps) return L._ps; var ps: any = { K: [], R: [], T: [], I: [] }, z = stanzaTipo(L, 'z'), p = stanzaTipo(L, 'p'), lb = L.lobby, i;
  var m = L.r.filter(function (r?: any) { return r[1] === 'm'; }).sort(function (a?: any, b?: any) { return b[4] - a[4]; })[0];
  if (z) { var fy = z[3] + 2.45, by = fy + 1.2, bh = Math.min(7.2, z[3] + z[5] - 2.2 - by); for (i = 0; i < Math.floor(bh / 1.4); i++) ps.K.push([z[2] + 0.9 + 2.3, by + 0.8 + i * 1.4]); }
  if (m) { var T = 0.35, fx = m[2] + T, fw = m[4] - 2 * T, fy2 = m[3] + T + 2.1, fh = m[5] - T - 2.1 - T, mcx = fx + fw / 2, mcy = fy2 + fh / 2 + 0.1, tw2 = fw * 0.58, th2 = Math.min(3.0, fh * 0.36), ns2 = Math.max(2, Math.floor(tw2 / 1.35));
    for (i = 0; i < ns2; i++) ps.R.push([mcx - tw2 / 2 + (i + 0.5) * tw2 / ns2, mcy + th2 / 2 + 0.25]); }
  if (p) { for (i = 0; i < 3; i++) ps.T.push([p[2] + 1.8, p[3] + 3.9 + i * 2.85]); }
  if (lb) { var mx = lb[0] + lb[2] / 2, rcx = lb[0] + 1.2 + Math.min(6.2, mx - 4.2 - lb[0]) / 2, ry0 = lb[1] + lb[3] * 0.5, dw = Math.min(4.6, lb[0] + lb[2] - mx - 4.0); ps.I.push([rcx - 0.65, ry0 + 2.6], [rcx + 0.65, ry0 + 2.6], [mx + 3.0 + dw * 0.28, ry0 + 0.5], [mx + 3.0 + dw * 0.72, ry0 + 0.5]); }
  return (L._ps = ps);
}
export function alPosto(L?: any, o?: any, nm?: any): any { var k = o && o.posto && o.posto[nm]; return !!k && chiAlPosto(L, o, k).indexOf(nm) >= 0; }
export const DOVE_POSTO: any = { K: 'al caffè: ha consegnato da poco', R: 'in sala riunioni: si passano un lavoro', T: 'in cabina: ha un messaggio pronto per fuori', I: 'all\'ingresso: il suo primo lavoro' };
export function chiAlPosto(L?: any, o?: any, k?: any): any { var p = o && o.posto; if (!p) return []; return Object.keys(p).filter(function (n?: any) { return p[n] === k && L.p[n]; }).slice(0, postiSpeciali(L)[k].length); }
export function quando(iso?: any): any { if (!iso) return 'mai'; var d = new Date(iso), m = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']; var p = d.toLocaleString('en-GB', { timeZone: 'Europe/Rome', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '').split(/[ /:]+/); return Number(p[0]) + ' ' + m[Number(p[1]) - 1] + ' · ' + p[2] + ':' + p[3]; }
export function giornoBreve(g?: any): any { var m = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']; var p = g.split('-'); return Number(p[2]) + ' ' + m[Number(p[1]) - 1]; }
