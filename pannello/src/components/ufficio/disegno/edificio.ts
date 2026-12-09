/* eslint-disable */
// L'edificio: muri e finestre, le vie, l'arredo delle vie, l'ingresso.
// Porting fedele di render5.js (anteprima approvata da Nicola il 9/12/2026): stessi nomi, stessi indici.
// I parametri restano larghi (any) apposta: il contratto è il disegno del prototipo, non un tipo nuovo.
import { chiusa, cieloGr, rr, sedieAttesa, stanzaTipo } from "./base";
import { sediaVuota } from "./persone";
import { albero, divano, pianta, quadranteOrologio } from "./stanze";

// ── l'edificio: muri esterni con le finestre, pavimento dei corridoi, marciapiede davanti all'ingresso
export function uscita(g?: any, x?: any, y?: any): any { g.fillStyle = '#1f8a4c'; g.fillRect(x - 0.6, y - 0.2, 1.2, 0.4); g.fillStyle = '#e8fff0'; g.font = '700 0.24px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('USCITA', x, y + 0.01); }
// ── l'ingresso: porta di vetro sulla strada, muro del nome con la reception, attesa, e la via dritta che sale alla piazza
export function disegnaIngresso(g?: any, L?: any, o?: any, px?: any, ost?: any): any {
  var lb = L.lobby; if (!lb) return; var x = lb[0], y = lb[1], w = lb[2], h = lb[3], mx = x + w / 2, H = L.h, cielo = o.cielo, i;
  g.fillStyle = '#ddd6cb'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(80,60,40,0.1)'; for (var tx = x; tx < x + w; tx += 2.5) g.fillRect(tx, y, px, h); for (var ty = y; ty < y + h; ty += 2.5) g.fillRect(x, ty, w, px);
  g.fillStyle = 'rgba(150,110,70,0.14)'; g.fillRect(mx - 2.0, y, 4.0, h);
  if (cielo !== 'notte') { g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(mx - 2, H); g.lineTo(mx + 2, H); g.lineTo(mx + 3, H - 5); g.lineTo(mx - 3, H - 5); g.closePath(); g.fill(); }
  g.fillStyle = '#1d1b19'; g.fillRect(mx - 2.15, H - 0.1, 4.3, 0.62); g.fillStyle = cielo === 'notte' ? '#2a3a66' : cielo === 'tramonto' ? '#f2c08a' : '#a8d4ef'; g.fillRect(mx - 2.0, H - 0.02, 1.95, 0.42); g.fillRect(mx + 0.05, H - 0.02, 1.95, 0.42);
  g.fillStyle = '#4a433d'; g.fillRect(mx - 3, H + 0.6, 6, 0.6); g.fillStyle = '#3e3833'; g.fillRect(mx - 3.4, H + 1.2, 6.8, 0.6);
  g.fillStyle = '#3a3532'; rr(g, mx - 2.4, H - 2.2, 4.8, 1.7, 0.15); g.fill(); g.fillStyle = 'rgba(233,160,132,0.95)'; g.font = '800 0.66px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MyCity', mx, H - 1.32);
  uscita(g, mx, H - 0.5);
  // il muro del nome, a sinistra in alto: listelli di legno, il nome, l'orologio vero
  var bx = x + 0.4, bw = mx - 2.6 - bx, by = y + 0.4;
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(bx + 0.2, by + 2.0, bw, 0.3); g.fillStyle = '#8a6244'; g.fillRect(bx, by, bw, 2.0); g.fillStyle = '#9b7350'; for (var sl = bx + 0.3; sl < bx + bw; sl += 0.45) g.fillRect(sl, by, 0.22, 2.0); g.fillStyle = '#5a3f2c'; g.fillRect(bx, by + 1.85, bw, 0.15);
  g.fillStyle = '#fff6ea'; g.font = '800 0.8px Inter, sans-serif'; g.fillText('MyCity', bx + bw / 2 - 0.6, by + 1.0); quadranteOrologio(g, bx + bw - 1.0, by + 0.95, 0.45); L._or.push([bx + bw - 1.0, by + 0.95, 0.45]);
  // a destra in alto: una fioriera lunga
  var fx = mx + 2.6, fw = x + w - 0.4 - fx; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(fx + 0.2, by + 1.5, fw, 0.3); g.fillStyle = '#6e5a46'; g.fillRect(fx, by + 0.6, fw, 1.0); for (var pp = fx + 0.6; pp < fx + fw - 0.3; pp += 1.2) pianta(g, pp, by + 1.25, 0.75);
  if (ost) ost.push([bx, by, bw, 2.2], [fx, by + 0.4, fw, 1.4]);
  // la reception, a sinistra della via, rivolta verso chi entra
  var rw = Math.min(6.2, mx - 4.2 - x), rx = x + 1.2, ry = y + h * 0.5;
  sediaVuota(g, rx + rw * 0.3, ry - 1.15, Math.PI); sediaVuota(g, rx + rw * 0.72, ry - 1.15, Math.PI);
  g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, rx + 0.2, ry + 0.35, rw, 1.7, 0.8); g.fill(); g.fillStyle = '#6e4f39'; rr(g, rx, ry, rw, 1.7, 0.8); g.fill(); g.fillStyle = '#efe6d8'; rr(g, rx, ry - 0.2, rw, 0.95, 0.45); g.fill();
  g.fillStyle = '#1d1b19'; g.fillRect(rx + rw * 0.3 - 0.65, ry - 0.45, 1.3, 0.32); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(rx + rw * 0.72, ry + 0.25, 0.14, 0, 7); g.fill();
  if (ost) ost.push([rx, ry - 0.2, rw, 1.9]);
  // l'attesa, a destra della via
  var dw = Math.min(4.6, x + w - mx - 4.0); divano(g, mx + 3.0, ry - 0.6, dw, '#3d4a5c', ost); g.fillStyle = '#d9c3a5'; rr(g, mx + 3.0 + dw / 2 - 0.9, ry + 1.4, 1.8, 0.9, 0.15); g.fill(); if (ost) ost.push([mx + 3.0 + dw / 2 - 0.9, ry + 1.4, 1.8, 0.9]);
  pianta(g, mx - 3.5, H - 0.7, 1.25); pianta(g, mx + 3.5, H - 0.7, 1.25);
}
// ── le strade: la principale in legno, le altre in cemento chiaro
export function disegnaVie(g?: any, L?: any, o?: any, px?: any): any {
  (L.vie || []).forEach(function (v?: any) {
    var x = v[0], y = v[1], w = v[2], h = v[3], k, j;
    if (v[4] === 'm') {
      g.fillStyle = '#cfb08a'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(90,60,30,0.15)';
      if (w >= h) { for (k = 0; k * 0.5 < h; k++) { g.fillRect(x, y + k * 0.5, w, px); for (j = x + (k % 3) * 1.1; j < x + w; j += 3.3) g.fillRect(j, y + k * 0.5, px, 0.5); } }
      else { for (k = 0; k * 0.5 < w; k++) { g.fillRect(x + k * 0.5, y, px, h); for (j = y + (k % 3) * 1.1; j < y + h; j += 3.3) g.fillRect(x + k * 0.5, j, 0.5, px); } }
      g.fillStyle = 'rgba(255,240,215,0.14)'; if (w >= h) { g.fillRect(x, y, w, 0.08); g.fillRect(x, y + h - 0.08, w, 0.08); } else { g.fillRect(x, y, 0.08, h); g.fillRect(x + w - 0.08, y, 0.08, h); }
    } else { g.fillStyle = '#cbc3b6'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(60,45,30,0.08)'; for (j = x; j < x + w; j += 4.5) g.fillRect(j, y, px, h); }
  });
}
// ── sulle strade: alberi lungo la principale, piante, estintori, le sedie fuori dalla tua porta, l'acqua, la stampante
export function disegnaArredoVie(g?: any, L?: any, o?: any, px?: any, ost?: any): any {
  var W = L.w, b = stanzaTipo(L, 'n'), d = stanzaTipo(L, 'd'), v = stanzaTipo(L, 'v'), z = stanzaTipo(L, 'z'), vm: any = null, libero: any[] = [], lb = L.lobby;
  (L.vie || []).forEach(function (q?: any) { if (q[4] === 'm' && q[2] > q[3]) vm = q; else if (q[4] === 'v' && q[3] > q[2] + 2) libero.push([q[0] - 1, q[0] + q[2] + 1]); });
  L.r.forEach(function (r?: any) { if (chiusa(r[1])) libero.push([r[7] - 2.4, r[7] + 2.4]); });
  if (b) libero.push([b[7], b[7] + 6.4]); if (d) libero.push([d[7], d[7] + 3.8]); if (v) libero.push([v[7], v[7] + 3.6]); if (z) libero.push([z[2] - 0.6, z[2] + z[4] + 0.6]); if (lb) libero.push([lb[0] + lb[2] / 2 - 3.4, lb[0] + lb[2] / 2 + 3.4]);
  var ok = function (x?: any, r0?: any) { return !libero.some(function (q?: any) { return x + r0 > q[0] && x - r0 < q[1]; }); };
  var lx0 = lb ? lb[0] + lb[2] / 2 : -99; if (vm) for (var x = 4.5; x < W - 3; x += 7.5) if (Math.abs(x - lx0) > 4.2) albero(g, x, vm[1] + vm[3] - 1.3, 1.2, ost);
  L.cy.forEach(function (cy?: any, i?: any) {
    [0.5, W - 0.5].forEach(function (ex?: any) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(ex, cy + 0.55, 0.25, 0.1, 0, 0, 7); g.fill(); g.fillStyle = '#c8303a'; rr(g, ex - 0.17, cy - 0.2, 0.34, 0.78, 0.12); g.fill(); g.fillStyle = '#1d1b19'; g.fillRect(ex - 0.06, cy - 0.32, 0.12, 0.16); });
    if (vm && Math.abs(cy - (vm[1] + vm[3] / 2)) < 0.1) return;
    for (var x2 = 8; x2 < W - 5; x2 += 13) { var vx = lb && Math.abs(x2 - (lb[0] + lb[2] / 2)) < 3.4; if (!vx && !libero.some(function (q?: any) { return x2 + 0.6 > q[0] && x2 - 0.6 < q[1] && q[1] - q[0] < 6; })) pianta(g, x2, cy + 0.5, 0.8); }
  });
  sedieAttesa(L).forEach(function (s?: any) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(s[0] - 0.4, s[1] + 0.45, 0.9, 0.15); g.fillStyle = '#2a2724'; rr(g, s[0] - 0.46, s[1] - 0.45, 0.92, 0.38, 0.12); g.fill(); g.fillStyle = '#5b4a3f'; rr(g, s[0] - 0.42, s[1] - 0.12, 0.84, 0.62, 0.15); g.fill(); });
  if (b) { var tx = b[7] + 5.35, ty = b[3] + b[5] + 0.62; g.fillStyle = '#7d5638'; g.beginPath(); g.arc(tx, ty, 0.36, 0, 7); g.fill(); g.fillStyle = '#86b562'; g.beginPath(); g.arc(tx, ty - 0.12, 0.2, 0, 7); g.fill(); }
  if (d) { var wx = d[7] + 2.6, wy = d[3] + d[5] + 0.6; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(wx - 0.3, wy + 0.5, 0.75, 0.15); g.fillStyle = '#e9ecee'; rr(g, wx - 0.32, wy - 0.3, 0.64, 0.85, 0.08); g.fill(); g.fillStyle = 'rgba(130,190,230,0.9)'; rr(g, wx - 0.24, wy - 0.95, 0.48, 0.7, 0.2); g.fill(); }
  if (v) { var px0 = v[7] + 2.4, py0 = v[3] + v[5] + 0.55; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px0 - 0.6, py0 + 0.55, 1.4, 0.18); g.fillStyle = '#d4d8dc'; g.fillRect(px0 - 0.7, py0 - 0.35, 1.4, 0.7); g.fillStyle = '#9aa0a6'; g.fillRect(px0 - 0.7, py0 + 0.35, 1.4, 0.3); g.fillStyle = '#2b2f36'; g.fillRect(px0 - 0.5, py0 - 0.25, 0.6, 0.18); g.fillStyle = '#fbf8f2'; g.fillRect(px0 - 0.45, py0 - 0.55, 0.9, 0.25); }
}
// ── l'edificio: muri, finestre su tutti e quattro i lati, la luce che entra
export function disegnaEdificio(g?: any, L?: any, o?: any, px?: any): any {
  var W = L.w, H = L.h, cielo = o.cielo, x, y, lb = L.lobby, cie = cielo === 'notte' ? '#2a3a66' : cielo === 'tramonto' ? '#f2c08a' : '#a8d4ef';
  g.fillStyle = '#26211d'; g.fillRect(-0.6, H + 0.6, W + 1.2, 2.8); g.fillStyle = '#332d28'; for (x = -0.6; x < W + 0.6; x += 1.5) g.fillRect(x, H + 0.6, 2 * px, 2.8);
  g.fillStyle = 'rgba(0,0,0,0.5)'; rr(g, -0.4, 0.3, W + 0.8, H + 0.8, 0.8); g.fill();
  g.fillStyle = '#2a221d'; rr(g, -0.6, -0.6, W + 1.2, H + 1.2, 0.6); g.fill(); g.fillStyle = '#3d322b'; g.fillRect(-0.6, -0.6, W + 1.2, 0.14);
  g.fillStyle = '#c4bbad'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(60,45,30,0.08)'; for (x = 0; x < W; x += 1.5) g.fillRect(x, 0, px, H); for (y = 0; y < H; y += 1.5) g.fillRect(0, y, W, px);
  g.fillStyle = 'rgba(80,60,40,0.07)'; for (var yy = 1.5; yy < H; yy += 3) for (var xx = 1.5 + ((yy - 1.5) / 3 % 2) * 1.5; xx < W; xx += 3) g.fillRect(xx - px, yy - px, 2 * px, 2 * px);
  var luce = cielo === 'tramonto' ? 'rgba(255,190,120,0.12)' : 'rgba(255,250,225,0.12)';
  for (var wy = 1.5; wy + 2.4 < H - 0.5; wy += 3.4) [[-0.5, 1], [W + 0.1, -1]].forEach(function (s?: any) {
    g.fillStyle = cieloGr(g, wy, wy + 2.4, cielo); g.fillRect(s[0], wy, 0.4, 2.4); g.fillStyle = '#2a221d'; g.fillRect(s[0], wy + 2.4, 0.4, 1.0);
    if (cielo !== 'notte') { g.fillStyle = luce; var x0 = s[1] > 0 ? 0 : W; g.beginPath(); g.moveTo(x0, wy); g.lineTo(x0, wy + 2.4); g.lineTo(x0 + s[1] * 2.6, wy + 3.4); g.lineTo(x0 + s[1] * 2.6, wy + 1.0); g.closePath(); g.fill(); }
  });
  for (var bx = 1.0; bx + 2.4 < W - 0.5; bx += 3.4) {
    g.fillStyle = cie; g.fillRect(bx, -0.48, 2.4, 0.38);
    if (cielo !== 'notte') { g.fillStyle = luce; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx + 2.4, 0); g.lineTo(bx + 3.0, 2.6); g.lineTo(bx + 0.6, 2.6); g.closePath(); g.fill(); }
    if (lb && bx + 2.4 > lb[0] + lb[2] / 2 - 2.6 && bx < lb[0] + lb[2] / 2 + 2.6) continue;
    g.fillStyle = cie; g.fillRect(bx, H + 0.1, 2.4, 0.38);
    if (cielo !== 'notte') { g.fillStyle = luce; g.beginPath(); g.moveTo(bx, H); g.lineTo(bx + 2.4, H); g.lineTo(bx + 1.8, H - 2.6); g.lineTo(bx - 0.6, H - 2.6); g.closePath(); g.fill(); }
  }
}
