/* eslint-disable */
// Le persone e le loro scrivanie: seduti, in piedi, ospiti; la griglia per camminare e la strada.
// Porting fedele di render5.js (anteprima approvata da Nicola il 9/12/2026): stessi nomi, stessi indici.
// I parametri restano larghi (any) apposta: il contratto è il disegno del prototipo, non un tipo nuovo.
import { CAPELLI, COL, MAGLIA, PELLE, SCHERMO, chiusa, hh, inAttesa, postiSpeciali, presente, rr, sedieAttesa } from "./base";

export function sediaVuota(g?: any, x?: any, y?: any, ang?: any, colore?: any): any {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.strokeStyle = '#2a2724'; g.lineWidth = 0.09; for (var i = 0; i < 5; i++) { var a = i * 1.2566 + 0.3; g.beginPath(); g.moveTo(0, 0.2); g.lineTo(Math.cos(a) * 0.48, 0.2 + Math.sin(a) * 0.4); g.stroke(); g.fillStyle = '#1d1b19'; g.beginPath(); g.arc(Math.cos(a) * 0.48, 0.2 + Math.sin(a) * 0.4, 0.07, 0, 7); g.fill(); }
  g.fillStyle = colore || '#3b3733'; rr(g, -0.46, -0.3, 0.92, 0.8, 0.22); g.fill(); g.fillStyle = 'rgba(255,255,255,0.07)'; rr(g, -0.36, -0.2, 0.72, 0.55, 0.18); g.fill();
  g.fillStyle = '#2a2724'; rr(g, -0.5, 0.42, 1.0, 0.3, 0.12); g.fill();
  g.restore();
}
// ── una stanza vera: pavimento, parete di fondo con quello che ci sta appeso, porta, arredi del suo uso
// ── una postazione: pannello, piano, schermi, tastiera, tazza; la sedia; e la persona solo se c'è davvero
export function disegnaPostazione(g?: any, nm?: any, p?: any, c?: any, cielo?: any): any {
  var dx = p[2], dy = p[3], dw = p[4], cx = dx + dw / 2, hs = hh(nm), doppio = hs % 10 < 3 && dw >= 2.6;
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(dx + 0.12, dy + 1.38, dw - 0.1, 0.22);
  g.fillStyle = '#69766e'; g.fillRect(dx - 0.06, dy - 0.68, dw + 0.12, 0.52); g.fillStyle = '#7f8c83'; g.fillRect(dx - 0.06, dy - 0.68, dw + 0.12, 0.1);
  g.fillStyle = '#d0a477'; g.fillRect(dx, dy - 0.16, dw, 1.14); g.fillStyle = '#e3bd92'; g.fillRect(dx, dy - 0.16, dw, 0.1);
  g.fillStyle = '#8a8580'; g.fillRect(dx, dy + 0.98, dw, 0.42); g.fillStyle = '#6f6a65'; g.fillRect(dx + 0.06, dy + 0.98, 0.1, 0.42); g.fillRect(dx + dw - 0.16, dy + 0.98, 0.1, 0.42);
  if (c === 'M') {
    g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(cx - 0.5, dy + 0.75, 1.15, 0.15);
    g.fillStyle = '#b88a57'; rr(g, cx - 0.62, dy - 0.05, 1.15, 0.85, 0.05); g.fill(); g.fillStyle = '#9c7245'; g.fillRect(cx - 0.62, dy + 0.5, 1.15, 0.3);
    g.fillStyle = '#e2c79a'; g.fillRect(cx - 0.62, dy + 0.12, 1.15, 0.1); g.fillRect(cx - 0.1, dy - 0.05, 0.1, 0.55);
    if (hs % 2) { g.fillStyle = '#c49a66'; rr(g, dx + dw - 0.8, dy + 0.15, 0.6, 0.55, 0.04); g.fill(); g.fillStyle = '#e2c79a'; g.fillRect(dx + dw - 0.8, dy + 0.35, 0.6, 0.07); }
    return;
  }
  var schermo = presente(c) ? SCHERMO[c] : c === 'A' ? '#ffd27f' : '#1e2126';
  var mon = doppio ? [cx - 0.66, cx + 0.66] : [cx];
  mon.forEach(function (mx?: any) {
    g.fillStyle = '#1d1b19'; rr(g, mx - 0.64, dy - 0.56, 1.28, 0.84, 0.08); g.fill(); g.fillRect(mx - 0.07, dy + 0.26, 0.14, 0.18); g.fillRect(mx - 0.3, dy + 0.4, 0.6, 0.08);
    g.fillStyle = schermo; g.fillRect(mx - 0.54, dy - 0.47, 1.08, 0.64);
    if (presente(c)) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(mx - 0.44, dy - 0.37, 0.5, 0.06); g.fillRect(mx - 0.44, dy - 0.24, 0.75, 0.06); g.fillRect(mx - 0.44, dy - 0.11, 0.35, 0.06); }
    else if (c === 'D') { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(mx - 0.5, dy - 0.45, 0.3, 0.6); }
  });
  if (c === 'A') { g.fillStyle = '#7a4d10'; g.font = '800 0.5px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, dy - 0.13); }
  g.fillStyle = '#e9e4dc'; g.fillRect(cx - 0.5, dy + 0.58, 1.0, 0.2); g.fillStyle = '#cfc9bf'; g.fillRect(cx - 0.46, dy + 0.62, 0.92, 0.04);
  g.fillStyle = '#e9e4dc'; rr(g, cx + 0.62, dy + 0.58, 0.16, 0.24, 0.07); g.fill();
  if (hs % 3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(dx + dw - 0.36, dy + 0.42, 0.14, 0, 7); g.fill(); g.fillStyle = c === 'D' ? '#8a7a6a' : '#6b4a35'; g.beginPath(); g.arc(dx + dw - 0.36, dy + 0.42, 0.08, 0, 7); g.fill(); }
  g.fillStyle = '#f6f1e8'; g.fillRect(dx + 0.16, dy + 0.3, 0.55, 0.45); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(dx + 0.2, dy + 0.38, 0.4, 0.04);
  if (hs % 4 === 0) { g.fillStyle = '#2b2f36'; g.fillRect(dx + 0.2, dy - 0.05, 0.08, 0.3); g.fillStyle = '#3a3f4b'; g.beginPath(); g.ellipse(dx + 0.34, dy - 0.08, 0.2, 0.1, 0, 0, 7); g.fill(); }
  if (hs % 5 === 1) { g.fillStyle = '#b5653f'; g.fillRect(dx + dw - 0.32, dy - 0.08, 0.22, 0.2); g.fillStyle = '#6a9a4f'; g.beginPath(); g.arc(dx + dw - 0.21, dy - 0.14, 0.14, 0, 7); g.fill(); }
  if (c === 'C') { g.fillStyle = '#e8d3a8'; g.fillRect(dx + 0.15, dy + 0.15, 0.7, 0.55); g.fillStyle = '#6cc17a'; g.fillRect(dx + 0.15, dy + 0.15, 0.7, 0.1); }
}
export function disegnaSeduto(g?: any, nm?: any, sx?: any, sy?: any, c?: any, notte?: any): any {
  var hs = hh(nm);
  g.fillStyle = COL[c]; g.globalAlpha *= 0.42; g.beginPath(); g.ellipse(sx, sy + 0.55, 0.95, 0.4, 0, 0, 7); g.fill(); g.globalAlpha /= 0.42;
  g.strokeStyle = '#2a2724'; g.lineWidth = 0.09; for (var i = 0; i < 5; i++) { var a = i * 1.2566 + 0.3; g.beginPath(); g.moveTo(sx, sy + 0.35); g.lineTo(sx + Math.cos(a) * 0.5, sy + 0.35 + Math.sin(a) * 0.4); g.stroke(); }
  g.fillStyle = '#3b3733'; rr(g, sx - 0.53, sy - 0.32, 1.06, 0.95, 0.25); g.fill();
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, sx - 0.5, sy - 0.84, 1.0, 0.64, 0.26); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(sx - 0.03, sy - 0.8, 0.06, 0.55);
  var hy = sy - 1.1, pel = PELLE[(hs >> 3) % PELLE.length];
  g.fillStyle = pel; g.beginPath(); g.arc(sx - 0.33, hy + 0.04, 0.08, 0, 7); g.arc(sx + 0.33, hy + 0.04, 0.08, 0, 7); g.fill();
  g.beginPath(); g.arc(sx, hy, 0.34, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(sx, hy - 0.04, 0.35, Math.PI * 0.92, Math.PI * 2.08); g.fill(); g.beginPath(); g.arc(sx, hy - 0.02, 0.3, 0, 7); g.fill();
  g.fillStyle = '#2a2724'; rr(g, sx - 0.52, sy + 0.38, 1.04, 0.3, 0.12); g.fill();
  if (c === 'E') { g.fillStyle = pel; g.fillRect(sx + 0.42, sy - 1.6, 0.14, 0.75); g.beginPath(); g.arc(sx + 0.49, sy - 1.62, 0.12, 0, 7); g.fill(); }
  if (c === 'C' || c === 'E') { var bx = sx + 0.68, by = sy - 1.7; g.fillStyle = '#fffaf2'; g.beginPath(); g.arc(bx, by, 0.32, 0, 7); g.fill(); g.lineWidth = 0.08; g.strokeStyle = COL[c]; g.stroke(); g.fillStyle = COL[c]; g.font = '700 0.42px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c === 'C' ? '✓' : '!', bx, by + 0.02); }
}
export function disegnaInAttesa(g?: any, nm?: any, x?: any, y?: any): any {
  var hs = hh(nm), pel = PELLE[(hs >> 3) % PELLE.length];
  g.fillStyle = 'rgba(240,176,79,0.45)'; g.beginPath(); g.ellipse(x, y + 0.2, 0.8, 0.32, 0, 0, 7); g.fill();
  g.fillStyle = '#2f3442'; g.fillRect(x - 0.24, y - 0.05, 0.2, 0.42); g.fillRect(x + 0.04, y - 0.05, 0.2, 0.42); g.fillStyle = '#1d1b19'; g.fillRect(x - 0.26, y + 0.33, 0.24, 0.1); g.fillRect(x + 0.02, y + 0.33, 0.24, 0.1);
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, x - 0.36, y - 0.82, 0.72, 0.8, 0.22); g.fill();
  g.fillStyle = '#e8d3a8'; g.fillRect(x - 0.3, y - 0.32, 0.6, 0.38); g.fillStyle = '#f0b04f'; g.fillRect(x - 0.3, y - 0.32, 0.6, 0.07);
  g.fillStyle = pel; g.beginPath(); g.arc(x, y - 1.12, 0.32, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(x, y - 1.2, 0.33, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = '#2b1d14'; g.fillRect(x - 0.13, y - 1.12, 0.06, 0.07); g.fillRect(x + 0.07, y - 1.12, 0.06, 0.07);
}
export function disegnaInPiedi(g?: any, nm?: any, x?: any, y?: any, t?: any, cammina?: any, dir?: any): any {
  var hs = hh(nm), ph = cammina ? Math.sin(t * 14) : 0;
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x, y, 0.42, 0.16, 0, 0, 7); g.fill();
  g.fillStyle = '#2f3442'; g.fillRect(x - 0.2, y - 0.5 + Math.max(0, ph) * 0.1, 0.17, 0.5 - Math.max(0, ph) * 0.1); g.fillRect(x + 0.03, y - 0.5 + Math.max(0, -ph) * 0.1, 0.17, 0.5 - Math.max(0, -ph) * 0.1);
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, x - 0.33, y - 1.12, 0.66, 0.66, 0.18); g.fill();
  g.fillRect(x - 0.43, y - 1.05 + ph * 0.06, 0.12, 0.45); g.fillRect(x + 0.31, y - 1.05 - ph * 0.06, 0.12, 0.45);
  var pel = PELLE[(hs >> 3) % PELLE.length]; g.fillStyle = pel; g.beginPath(); g.arc(x, y - 1.4, 0.31, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(x, y - 1.47, 0.32, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = '#2b1d14'; var ex = dir > 0 ? 0.07 : dir < 0 ? -0.07 : 0; g.fillRect(x - 0.12 + ex, y - 1.42, 0.06, 0.07); g.fillRect(x + 0.07 + ex, y - 1.42, 0.06, 0.07);
}
// ── chi è andato in un posto per una cosa vera: caffè con la tazza, riunione col blocco, cabina col telefono, ingresso col badge
export function disegnaOspite(g?: any, nm?: any, x?: any, y?: any, k?: any): any {
  var hs = hh(nm), pel = PELLE[(hs >> 3) % PELLE.length], alone = ({ K: 'rgba(108,193,122,0.45)', R: 'rgba(123,149,255,0.42)', T: 'rgba(233,160,132,0.45)', I: 'rgba(242,193,78,0.45)' } as any)[k] || 'rgba(255,255,255,0.3)';
  g.fillStyle = alone; g.beginPath(); g.ellipse(x, y + 0.2, 0.8, 0.32, 0, 0, 7); g.fill();
  g.fillStyle = '#2f3442'; g.fillRect(x - 0.24, y - 0.05, 0.2, 0.42); g.fillRect(x + 0.04, y - 0.05, 0.2, 0.42); g.fillStyle = '#1d1b19'; g.fillRect(x - 0.26, y + 0.33, 0.24, 0.1); g.fillRect(x + 0.02, y + 0.33, 0.24, 0.1);
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, x - 0.36, y - 0.82, 0.72, 0.8, 0.22); g.fill();
  if (k === 'K') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 0.12, y - 0.3, 0.15, 0, 7); g.fill(); g.fillStyle = '#6b4a35'; g.beginPath(); g.arc(x + 0.12, y - 0.3, 0.09, 0, 7); g.fill(); }
  else if (k === 'R') { g.fillStyle = '#fbf8f2'; g.fillRect(x - 0.28, y - 0.4, 0.5, 0.36); g.fillStyle = '#3d5a80'; g.fillRect(x - 0.22, y - 0.32, 0.36, 0.04); g.fillRect(x - 0.22, y - 0.22, 0.28, 0.04); }
  else if (k === 'I') { g.fillStyle = '#fbf8f2'; g.fillRect(x - 0.14, y - 0.62, 0.28, 0.2); g.fillStyle = '#c8553d'; g.fillRect(x - 0.14, y - 0.62, 0.28, 0.05); }
  g.fillStyle = pel; g.beginPath(); g.arc(x, y - 1.12, 0.32, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(x, y - 1.2, 0.33, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = '#2b1d14'; g.fillRect(x - 0.13, y - 1.12, 0.06, 0.07); g.fillRect(x + 0.07, y - 1.12, 0.06, 0.07);
  if (k === 'T') { g.fillStyle = '#1d1b19'; rr(g, x + 0.26, y - 1.3, 0.14, 0.32, 0.04); g.fill(); g.fillStyle = pel; g.beginPath(); g.arc(x + 0.3, y - 0.95, 0.09, 0, 7); g.fill(); }
}
export function disegnaScrivaniaFronte(g?: any, nm?: any, p?: any, c?: any): any {
  var dx = p[2], yc = p[3], dw = p[4], cx = dx + dw / 2, hs = hh(nm), top = yc - 1.14, doppio = hs % 10 < 3;
  g.fillStyle = '#d0a477'; g.fillRect(dx, top, dw, 1.14); g.fillStyle = '#e3bd92'; g.fillRect(dx, top, dw, 0.08); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(dx + dw - 0.04, top, 0.04, 1.14);
  if (c === 'M') { g.fillStyle = '#b88a57'; rr(g, cx - 0.6, top + 0.1, 1.15, 0.8, 0.05); g.fill(); g.fillStyle = '#e2c79a'; g.fillRect(cx - 0.6, top + 0.26, 1.15, 0.1); g.fillRect(cx - 0.08, top + 0.1, 0.1, 0.5); }
  else {
    g.fillStyle = '#e9e4dc'; g.fillRect(cx - 0.5, top + 0.18, 1.0, 0.2); g.fillStyle = '#e9e4dc'; rr(g, cx + 0.62, top + 0.16, 0.16, 0.24, 0.07); g.fill();
    if (hs % 3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(dx + 0.36, top + 0.4, 0.14, 0, 7); g.fill(); g.fillStyle = c === 'D' ? '#8a7a6a' : '#6b4a35'; g.beginPath(); g.arc(dx + 0.36, top + 0.4, 0.08, 0, 7); g.fill(); }
    g.fillStyle = '#f6f1e8'; g.fillRect(dx + dw - 0.75, top + 0.2, 0.55, 0.45);
    if (hs % 5 === 1) { g.fillStyle = '#b5653f'; g.fillRect(dx + 0.12, top + 0.62, 0.22, 0.2); g.fillStyle = '#6a9a4f'; g.beginPath(); g.arc(dx + 0.23, top + 0.56, 0.14, 0, 7); g.fill(); }
    (doppio ? [cx - 0.64, cx + 0.64] : [cx]).forEach(function (mx?: any) { g.fillStyle = '#2a2a2e'; rr(g, mx - 0.6, yc - 1.02, 1.2, 0.78, 0.08); g.fill(); g.fillStyle = '#3a3a40'; g.fillRect(mx - 0.12, yc - 0.3, 0.24, 0.14); g.fillStyle = presente(c) ? COL[c] : c === 'A' ? COL.A : '#3a3f47'; g.fillRect(mx - 0.08, yc - 0.94, 0.16, 0.05); });
    if (c === 'C') { g.fillStyle = '#e8d3a8'; g.fillRect(dx + 0.15, top + 0.5, 0.7, 0.5); g.fillStyle = '#6cc17a'; g.fillRect(dx + 0.15, top + 0.5, 0.7, 0.1); }
  }
  g.fillStyle = '#69766e'; g.fillRect(dx - 0.06, yc - 0.52, dw + 0.12, 0.52); g.fillStyle = '#7f8c83'; g.fillRect(dx - 0.06, yc - 0.52, dw + 0.12, 0.1);
}
export function disegnaSedutoFronte(g?: any, nm?: any, sx?: any, sy?: any, c?: any): any {
  var hs = hh(nm), pel = PELLE[(hs >> 3) % PELLE.length], hy = sy - 0.8;
  g.fillStyle = COL[c]; g.globalAlpha *= 0.42; g.beginPath(); g.ellipse(sx, sy + 0.05, 0.95, 0.4, 0, 0, 7); g.fill(); g.globalAlpha /= 0.42;
  g.fillStyle = '#2a2724'; rr(g, sx - 0.52, sy - 1.18, 1.04, 0.52, 0.16); g.fill(); g.fillStyle = '#3b3733'; rr(g, sx - 0.5, sy - 0.7, 1.0, 0.95, 0.25); g.fill();
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, sx - 0.48, sy - 0.52, 0.96, 1.0, 0.3); g.fill(); rr(g, sx - 0.64, sy - 0.4, 0.22, 0.8, 0.1); g.fill(); rr(g, sx + 0.42, sy - 0.4, 0.22, 0.8, 0.1); g.fill();
  g.fillStyle = pel; g.beginPath(); g.arc(sx - 0.53, sy + 0.42, 0.11, 0, 7); g.arc(sx + 0.53, sy + 0.42, 0.11, 0, 7); g.fill();
  g.fillRect(sx - 0.09, sy - 0.56, 0.18, 0.12);
  g.beginPath(); g.arc(sx - 0.33, hy + 0.04, 0.08, 0, 7); g.arc(sx + 0.33, hy + 0.04, 0.08, 0, 7); g.fill(); g.beginPath(); g.arc(sx, hy, 0.33, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(sx, hy - 0.06, 0.34, Math.PI * 1.02, Math.PI * 1.98); g.fill(); g.fillRect(sx - 0.33, hy - 0.12, 0.66, 0.1);
  g.fillStyle = '#2b1d14'; g.fillRect(sx - 0.14, hy + 0.02, 0.07, 0.08); g.fillRect(sx + 0.07, hy + 0.02, 0.07, 0.08);
  g.fillStyle = 'rgba(120,50,40,0.55)'; g.fillRect(sx - 0.08, hy + 0.17, 0.16, 0.035);
  if (c === 'E') { g.fillStyle = pel; g.fillRect(sx + 0.44, sy - 1.5, 0.14, 0.9); g.beginPath(); g.arc(sx + 0.51, sy - 1.52, 0.12, 0, 7); g.fill(); }
  if (c === 'C' || c === 'E') { var bx = sx + 0.7, by = sy - 1.45; g.fillStyle = '#fffaf2'; g.beginPath(); g.arc(bx, by, 0.32, 0, 7); g.fill(); g.lineWidth = 0.08; g.strokeStyle = COL[c]; g.stroke(); g.fillStyle = COL[c]; g.font = '700 0.42px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c === 'C' ? '✓' : '!', bx, by + 0.02); }
}
// ── come si cammina davvero: una griglia di mezzo passo, i mobili e i muri la bloccano, le porte no
export function griglia(L?: any): any {
  if (L._g) return L._g;
  var R = 2, GW = Math.ceil(L.w * R), GH = Math.ceil(L.h * R), m = new Uint8Array(GW * GH);
  var metti = function (x0?: any, y0?: any, x1?: any, y1?: any, v?: any) { var a = Math.max(0, Math.floor(x0 * R)), b = Math.min(GW, Math.ceil(x1 * R)), c = Math.max(0, Math.floor(y0 * R)), d = Math.min(GH, Math.ceil(y1 * R)); for (var gy = c; gy < d; gy++) for (var gx = a; gx < b; gx++) m[gy * GW + gx] = v; };
  L.r.forEach(function (r?: any) {
    var x = r[2], y = r[3], w = r[4], h = r[5]; if (!chiusa(r[1])) return;
    metti(x, y, x + w, y + 2.6, 1); metti(x, y, x + 0.5, y + h, 1); metti(x + w - 0.5, y, x + w, y + h, 1); metti(x, y + h - 0.5, x + w, y + h + 0.05, 1); metti(r[7] - 0.9, y + h - 0.7, r[7] + 0.9, y + h + 0.2, 0);
    if (r[1] === 'm') metti(x + w * 0.18, y + 5.6, x + w * 0.82, y + h - 3.4, 1);
    if (r[1] === 'n') metti(L.n[0] - 0.5, L.n[1] - 0.2, L.n[0] + L.n[2] + 0.5, L.n[1] + 1.6, 1);
    if (r[1] === 'v') metti(L.c[0], L.c[1], L.c[0] + L.c[2], L.c[1] + L.c[3] + 0.4, 1);
  });
  Object.keys(L.p).forEach(function (nm?: any) { var p = L.p[nm]; if (p[5] === -1) metti(p[2], p[3] - 1.2, p[2] + p[4], p[3] + 0.05, 1); else metti(p[2], p[3] - 0.7, p[2] + p[4], p[3] + 1.4, 1); });
  (L._ost || []).forEach(function (q?: any) { metti(q[0], q[1], q[0] + q[2], q[1] + q[3], 1); });
  metti(0, 0, 0.4, L.h, 1); metti(L.w - 0.4, 0, L.w, L.h, 1); metti(0, L.h - 0.4, L.w, L.h, 1);
  return (L._g = { m: m, GW: GW, GH: GH, R: R });
}
export function cammino(L?: any, a?: any, b?: any): any {
  var G = griglia(L), R = G.R, GW = G.GW, GH = G.GH, m = G.m;
  var cella = function (x?: any, y?: any) { var gx = Math.max(0, Math.min(GW - 1, Math.floor(x * R))), gy = Math.max(0, Math.min(GH - 1, Math.floor(y * R))); if (!m[gy * GW + gx]) return gy * GW + gx; for (var rad = 1; rad < 10; rad++) for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) { var X = gx + dx, Y = gy + dy; if (X >= 0 && Y >= 0 && X < GW && Y < GH && !m[Y * GW + X]) return Y * GW + X; } return gy * GW + gx; };
  var s = cella(a.x, a.y), t = cella(b.x, b.y), prev = new Int32Array(GW * GH).fill(-1), q = new Int32Array(GW * GH), qh = 0, qt = 0, D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  prev[s] = s; q[qt++] = s;
  while (qh < qt) { var c = q[qh++]; if (c === t) break; var cx = c % GW, cy = (c / GW) | 0; for (var k = 0; k < 8; k++) { var nx = cx + D8[k][0], ny = cy + D8[k][1]; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue; var n = ny * GW + nx; if (m[n] || prev[n] >= 0) continue; if (k >= 4 && (m[cy * GW + nx] || m[ny * GW + cx])) continue; prev[n] = c; q[qt++] = n; } }
  if (prev[t] < 0) return [a, b];
  var celle: any[] = []; for (var cc = t; cc !== s; cc = prev[cc]) celle.push(cc); celle.push(s); celle.reverse();
  var pts = celle.map(function (cc?: any) { return { x: (cc % GW + 0.5) / R, y: ((cc / GW | 0) + 0.5) / R }; });
  var vede = function (p?: any, q2?: any) { var dd = Math.hypot(q2.x - p.x, q2.y - p.y), n = Math.ceil(dd * R * 3); for (var i = 1; i < n; i++) { var x = p.x + (q2.x - p.x) * i / n, y = p.y + (q2.y - p.y) * i / n; if (m[Math.floor(y * R) * GW + Math.floor(x * R)]) return false; } return true; };
  var out = [a, pts[0]], i = 0; while (i < pts.length - 1) { var j = pts.length - 1; while (j > i + 1 && !vede(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
  out.push(b); return out;
}
export function strada(L?: any, nm?: any, verso?: any, idx?: any): any {
  var p = L.p[nm]; if (!p) return null; var su = p[5] === -1, b;
  if (verso === '__nicola') { var s = sedieAttesa(L)[inAttesa(L, {}).length] || sedieAttesa(L)[0]; if (!s) return null; b = { x: s[0], y: s[1] + 0.9 }; }
  else if (verso === '__archivio') b = { x: L.c[0] + L.c[2] / 2, y: L.c[1] + L.c[3] + 0.9 };
  else if (/^__[KRTI]$/.test(verso)) { var lista = postiSpeciali(L)[verso.slice(2)], q0 = lista[Math.min(lista.length - 1, idx || 0)]; if (!q0) return null; b = { x: q0[0], y: q0[1] + 0.9 }; }
  else { var q = L.p[verso]; if (!q) return null; b = { x: q[0] + 0.95, y: q[1] + (q[5] === -1 ? -0.4 : 0.4) }; }
  var pts = cammino(L, { x: p[0], y: p[1] + (su ? -0.7 : 0.7) }, b); pts.unshift({ x: p[0], y: p[1] }); return pts;
}
