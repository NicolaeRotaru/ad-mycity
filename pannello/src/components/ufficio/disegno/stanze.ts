/* eslint-disable */
// Le stanze: pavimenti, pareti, arredi, la piazza, la biblioteca, il relax, le cabine, gli angoli.
// Porting fedele di render5.js (anteprima approvata da Nicola il 9/12/2026): stessi nomi, stessi indici.
// I parametri restano larghi (any) apposta: il contratto è il disegno del prototipo, non un tipo nuovo.
import { PAV, UFF, cieloGr, contaStanza, hh, postiSpeciali, rr, serieStanza, settimana } from "./base";
import { sediaVuota } from "./persone";

export function pianta(g?: any, x?: any, y?: any, s?: any): any {
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x, y + 0.1 * s, 0.5 * s, 0.18 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#b5653f'; rr(g, x - 0.38 * s, y - 0.55 * s, 0.76 * s, 0.62 * s, 0.12 * s); g.fill(); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x - 0.38 * s, y - 0.55 * s, 0.76 * s, 0.1 * s);
  [['#4f7d3f', -0.35, -1.0, 0.42], ['#6a9a4f', 0.2, -1.2, 0.45], ['#86b562', -0.05, -1.55, 0.38], ['#5b8c47', 0.35, -0.85, 0.3]].forEach(function (f?: any) { g.fillStyle = f[0]; g.beginPath(); g.arc(x + f[1] * s, y + f[2] * s, f[3] * s, 0, 7); g.fill(); });
}
export function disegnaPavimento(g?: any, r?: any, fx?: any, fy?: any, fw?: any, fh?: any, o?: any, frac?: any, px?: any): any {
  var tipo = r[1], seme = hh(r[0]), tinta = r[6], i, tx, ty;
  if (tipo === 's') {
    g.fillStyle = o.heat ? 'hsl(' + Math.round(220 - 195 * frac) + ',' + Math.round(20 + 55 * frac) + '%,' + Math.round(52 + 8 * frac) + '%)' : 'hsl(' + tinta + ',12%,55%)'; g.fillRect(fx, fy, fw, fh);
    for (ty = 0; ty * 1.5 < fh; ty++) for (tx = 0; tx * 1.5 < fw; tx++) { g.fillStyle = (tx + ty) % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.045)'; g.fillRect(fx + tx * 1.5, fy + ty * 1.5, Math.min(1.5, fw - tx * 1.5), Math.min(1.5, fh - ty * 1.5)); }
    g.fillStyle = 'rgba(0,0,0,0.04)'; for (var ly = fy + 0.25; ly < fy + fh; ly += 0.5) g.fillRect(fx, ly, fw, px);
  } else if (tipo === 'n' || tipo === 'd') {
    g.fillStyle = tipo === 'n' ? '#b98a5e' : '#c9a37b'; g.fillRect(fx, fy, fw, fh);
    g.fillStyle = 'rgba(90,55,30,0.18)'; for (var py = fy + 0.5, k = 0; py < fy + fh; py += 0.5, k++) { g.fillRect(fx, py, fw, px); var off = ((seme >> (k % 16)) % 5) * 0.6; for (var jx = fx + off; jx < fx + fw; jx += 3) g.fillRect(jx, py - 0.5, px, 0.5); }
    var tap = tipo === 'n' ? '#8f4a36' : '#9a8466'; rr(g, fx + 1.2, fy + 1.0, fw - 2.4, fh - 2.6, 0.3); g.fillStyle = tap; g.fill();
    g.lineWidth = 0.14; g.strokeStyle = 'rgba(255,230,190,0.35)'; rr(g, fx + 1.5, fy + 1.3, fw - 3.0, fh - 3.2, 0.2); g.stroke();
  } else if (tipo === 'v') {
    g.fillStyle = '#b9ab97'; g.fillRect(fx, fy, fw, fh); g.fillStyle = 'rgba(70,55,40,0.10)';
    for (ty = fy; ty < fy + fh; ty += 1) for (tx = fx + ((ty - fy) % 2 ? 0.5 : 0); tx < fx + fw; tx += 1) g.fillRect(tx, ty, 0.94, 0.94);
  } else if (tipo === 'm') {
    g.fillStyle = '#5d6470'; g.fillRect(fx, fy, fw, fh);
    for (ty = 0; ty * 1.5 < fh; ty++) for (tx = 0; tx * 1.5 < fw; tx++) { g.fillStyle = (tx + ty) % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'; g.fillRect(fx + tx * 1.5, fy + ty * 1.5, Math.min(1.5, fw - tx * 1.5), Math.min(1.5, fh - ty * 1.5)); }
  } else if (tipo === 'k') {
    g.fillStyle = '#e6dccb'; g.fillRect(fx, fy, fw, fh); g.fillStyle = '#c9b89e';
    for (ty = 0; ty * 0.75 < fh; ty++) for (tx = 0; tx * 0.75 < fw; tx++) if ((tx + ty) % 2) g.fillRect(fx + tx * 0.75, fy + ty * 0.75, Math.min(0.75, fw - tx * 0.75), Math.min(0.75, fh - ty * 0.75));
  } else if (tipo === 'x') {
    g.fillStyle = '#9aa0a6'; g.fillRect(fx, fy, fw, fh); g.fillStyle = 'rgba(30,35,40,0.25)';
    for (tx = fx; tx < fx + fw; tx += 1) g.fillRect(tx, fy, px, fh); for (ty = fy; ty < fy + fh; ty += 1) g.fillRect(fx, ty, fw, px);
    g.fillStyle = 'rgba(30,35,40,0.18)'; for (ty = fy + 0.5; ty < fy + fh; ty += 1) for (tx = fx + 0.5; tx < fx + fw; tx += 1) g.fillRect(tx - 0.05, ty - 0.05, 0.1, 0.1);
  } else {
    g.fillStyle = '#e9ecee'; g.fillRect(fx, fy, fw, fh); g.fillStyle = 'rgba(120,135,145,0.25)';
    for (tx = fx; tx < fx + fw; tx += 0.5) g.fillRect(tx, fy, px, fh); for (ty = fy; ty < fy + fh; ty += 0.5) g.fillRect(fx, ty, fw, px);
  }
}
export function lavagna(g?: any, r?: any, x?: any, y?: any, w?: any): any {
  g.fillStyle = '#b9bcc0'; g.fillRect(x - 0.1, y - 0.1, w + 0.2, 1.62); g.fillStyle = '#fbfbf8'; g.fillRect(x, y, w, 1.42);
  g.fillStyle = '#9da1a6'; g.fillRect(x + 0.2, y + 1.42, w - 0.4, 0.14);
  var seme = hh(r[0]); g.lineWidth = 0.06; g.strokeStyle = '#3d5a80'; g.beginPath(); g.moveTo(x + 0.3, y + 0.35); g.bezierCurveTo(x + 0.9, y + 0.2, x + 1.2, y + 0.5, x + 1.9, y + 0.32); g.stroke();
  g.strokeStyle = '#c8553d'; g.beginPath(); g.moveTo(x + 0.3, y + 0.75); g.lineTo(x + 1.5 + (seme % 5) * 0.1, y + 0.75); g.stroke(); g.beginPath(); g.moveTo(x + 0.3, y + 1.05); g.lineTo(x + 1.1, y + 1.05); g.stroke();
  var n = Math.min(settimana(r), 18), col = ['#f9e27a', '#f7a8b8', '#9fd9c4', '#a8c8f7'], x0 = x + 2.2, cols = Math.max(1, Math.floor((w - 2.4) / 0.48));
  for (var i = 0; i < n; i++) { g.fillStyle = col[(i + seme) % 4]; g.fillRect(x0 + (i % cols) * 0.48, y + 0.12 + Math.floor(i / cols) * 0.42, 0.38, 0.34); }
}
export function televisore(g?: any, r?: any, x?: any, y?: any, w?: any, serie?: any, cielo?: any): any {
  g.fillStyle = '#121316'; rr(g, x - 0.1, y - 0.1, w + 0.2, 1.62, 0.08); g.fill(); g.fillStyle = cielo === 'notte' ? '#16233f' : '#1b2a45'; g.fillRect(x, y, w, 1.42);
  var mx = Math.max.apply(null, serie.concat([1])), bw = (w - 0.4) / serie.length;
  for (var i = 0; i < serie.length; i++) { var hgt = serie[i] / mx * 1.0; g.fillStyle = i >= serie.length - 7 ? '#e9a084' : '#7b95ff'; g.fillRect(x + 0.2 + i * bw, y + 1.22 - hgt, Math.max(0.04, bw * 0.7), Math.max(0.03, hgt)); }
}
export function quadro(g?: any, x?: any, y?: any, tinta?: any, seme?: any): any {
  g.fillStyle = '#3a2f28'; g.fillRect(x, y, 1.3, 1.0); g.fillStyle = '#f2ebe0'; g.fillRect(x + 0.1, y + 0.1, 1.1, 0.8);
  g.fillStyle = 'hsl(' + tinta + ',35%,55%)'; g.beginPath(); g.moveTo(x + 0.15, y + 0.85); g.lineTo(x + 0.55, y + 0.35 + (seme % 3) * 0.08); g.lineTo(x + 0.8, y + 0.6); g.lineTo(x + 1.15, y + 0.4); g.lineTo(x + 1.15, y + 0.85); g.closePath(); g.fill();
  g.fillStyle = '#f0b04f'; g.beginPath(); g.arc(x + 0.85, y + 0.3, 0.1, 0, 7); g.fill();
}
export function quadranteOrologio(g?: any, x?: any, y?: any, ro?: any): any { g.fillStyle = '#3a2f28'; g.beginPath(); g.arc(x, y, ro + 0.08, 0, 7); g.fill(); g.fillStyle = '#fbf8f2'; g.beginPath(); g.arc(x, y, ro, 0, 7); g.fill(); g.fillStyle = '#5a4a3f'; for (var i = 0; i < 12; i++) { var a = i / 12 * 6.2832; g.fillRect(x + Math.cos(a) * ro * 0.8 - 0.025, y + Math.sin(a) * ro * 0.8 - 0.025, 0.05, 0.05); } }
export function finestre(g?: any, fx?: any, y?: any, fw?: any, T?: any, fy?: any, cielo?: any, seme?: any, da?: any): any {
  var nw = Math.max(1, Math.floor((fw - da) / 3.4));
  for (var wi = 0; wi < nw; wi++) {
    var wx = fx + fw - 1.2 - (wi + 1) * 3.4 + 0.6, wy = y + T + 0.32;
    g.fillStyle = '#f7f1e6'; g.fillRect(wx - 0.12, wy - 0.12, 2.64, 1.34); g.fillStyle = cieloGr(g, wy, wy + 1.1, cielo); g.fillRect(wx, wy, 2.4, 1.1);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(wx + 1.17, wy, 0.06, 1.1);
    if (cielo === 'notte') { g.fillStyle = '#fff'; g.fillRect(wx + 0.4 + (seme % 7) * 0.2, wy + 0.25, 0.08, 0.08); g.fillRect(wx + 1.6, wy + 0.6 + (seme % 3) * 0.1, 0.06, 0.06); g.fillStyle = 'rgba(200,190,170,0.5)'; for (var b = 0; b < 4; b++) g.fillRect(wx, wy + b * 0.28, 2.4, 0.05); }
    else { g.fillStyle = cielo === 'tramonto' ? 'rgba(255,190,120,0.13)' : 'rgba(255,250,225,0.14)'; g.beginPath(); g.moveTo(wx, fy); g.lineTo(wx + 2.4, fy); g.lineTo(wx + 3.6, fy + 3.4); g.lineTo(wx + 1.2, fy + 3.4); g.closePath(); g.fill(); }
  }
}
// ── le stanze chiuse, lungo le finestre: muri veri, parete di vetro verso il corridoio, porta di vetro
export function disegnaStanza(g?: any, L?: any, r?: any, o?: any, px?: any, cielo?: any): any {
  var x = r[2], y = r[3], w = r[4], h = r[5], tipo = r[1], T = 0.35, PA = 2.1, esterna = r[9] === 0, seme = hh(r[0]);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 0.2, y + 0.4, w, h);
  g.fillStyle = '#2d241f'; g.fillRect(x, y, w, h);
  var fx = x + T, fy = y + T + PA, fw = w - 2 * T, fh = h - T - PA - T, wy = y + T;
  disegnaPavimento(g, r, fx, fy, fw, fh, o, 0, px);
  g.fillStyle = tipo === 'n' ? '#efd9c8' : tipo === 'x' ? '#c9ced3' : tipo === 'b' ? '#f1f3f4' : tipo === 'm' ? '#e4e6ea' : '#e9dece'; g.fillRect(fx, wy, fw, PA);
  g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(fx, wy, fw, 0.3); g.fillStyle = '#8c6a50'; g.fillRect(fx, wy + PA - 0.24, fw, 0.24);
  g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(fx, fy, fw, 0.3); g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(fx, fy, 0.25, fh); g.fillRect(fx + fw - 0.25, fy, 0.25, fh);
  if (tipo === 'v') { for (var bx = fx + 0.6; bx < fx + fw - 2.2; bx += 2.3) { g.fillStyle = '#6e4f39'; g.fillRect(bx, wy + 0.3, 2.1, 1.5); for (var b2 = 0; b2 < 5; b2++) { g.fillStyle = ['#c8553d', '#3d5a80', '#d4a24c', '#588157', '#e9dcc6'][(seme + b2 + bx | 0) % 5]; g.fillRect(bx + 0.15 + b2 * 0.38, wy + 0.45, 0.3, 0.6); g.fillRect(bx + 0.15 + b2 * 0.38, wy + 1.12, 0.3, 0.55); } } }
  else if (tipo === 'd') { var lw = Math.min(5.6, fw * 0.4); lavagna(g, r, fx + 0.8, wy + 0.22, lw); quadranteOrologio(g, fx + lw + 2.0, wy + 0.85, 0.45); L._or.push([fx + lw + 2.0, wy + 0.85, 0.45]); if (esterna) finestre(g, fx, y, fw, T, fy, cielo, seme, lw + 3.2); }
  else if (tipo === 'n') { for (var sx = fx + 0.6; sx < fx + 4.4; sx += 1.9) { g.fillStyle = '#5b3f2c'; g.fillRect(sx, wy + 0.25, 1.8, 1.6); for (var lb = 0; lb < 4; lb++) { g.fillStyle = ['#7a2e1f', '#3d5a80', '#d4a24c', '#2f4a3a'][(lb + seme) % 4]; g.fillRect(sx + 0.15 + lb * 0.4, wy + 0.4, 0.32, 0.62); g.fillRect(sx + 0.15 + lb * 0.4, wy + 1.12, 0.32, 0.6); } } if (esterna) finestre(g, fx, y, fw, T, fy, cielo, seme, 5.6); else { quadro(g, fx + fw - 2.0, wy + 0.4, 25, seme); quadro(g, fx + fw - 3.7, wy + 0.4, 200, seme + 1); } }
  else if (tipo === 'm') { var tvw = Math.min(5.0, fw * 0.38); televisore(g, r, fx + 0.8, wy + 0.2, tvw, (UFF.B || []).slice(-30), cielo); quadranteOrologio(g, fx + tvw + 1.8, wy + 0.85, 0.42); L._or.push([fx + tvw + 1.8, wy + 0.85, 0.42]); if (esterna) finestre(g, fx, y, fw, T, fy, cielo, seme, tvw + 3.0); }
  else if (tipo === 'x') { g.fillStyle = '#f2f4f5'; rr(g, fx + fw - 3.2, wy + 0.3, 2.6, 1.0, 0.12); g.fill(); g.fillStyle = '#b5bcc2'; for (var gl = 0; gl < 5; gl++) g.fillRect(fx + fw - 3.0, wy + 0.45 + gl * 0.16, 2.2, 0.06); }
  else if (tipo === 'b') { for (var mx = fx + 0.8; mx + 1.6 < fx + fw * 0.55; mx += 2.0) { g.fillStyle = '#9fb3c2'; g.fillRect(mx, wy + 0.3, 1.6, 1.1); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(mx + 0.2, wy + 0.35, 0.15, 1.0); } }
  // la parete verso il corridoio: vetro con i montanti; solida per server e bagni
  var vetro = 'ndmv'.indexOf(tipo) >= 0, dx0 = r[7];
  g.fillStyle = '#2d241f'; g.fillRect(x, y + h - T, w, T);
  if (vetro) { g.fillStyle = 'rgba(178,214,236,0.85)'; g.fillRect(x + T, y + h - T + 0.08, w - 2 * T, T - 0.16); g.fillStyle = '#2d241f'; for (var vx = x + 1.6; vx < x + w - 0.4; vx += 1.6) g.fillRect(vx, y + h - T, 0.07, T); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x + T, y + h - T + 0.1, w - 2 * T, 0.04); }
  g.fillStyle = PAV[tipo] || '#bdb3a4'; g.fillRect(dx0 - 1, y + h - T, 2, T);
  g.fillStyle = vetro ? 'rgba(178,214,236,0.95)' : '#9b7350'; g.fillRect(dx0 - 1, y + h - T - 1.75, 0.14, 1.75); g.fillStyle = vetro ? '#5a6a75' : '#6e5340'; g.fillRect(dx0 - 0.9, y + h - T - 1.75, 0.04, 1.75);
  g.strokeStyle = 'rgba(0,0,0,0.13)'; g.lineWidth = px; g.setLineDash([3 * px, 3 * px]); g.beginPath(); g.arc(dx0 - 1, y + h - T, 1.75, -Math.PI / 2, 0); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#7a5a44'; rr(g, dx0 - 0.85, y + h - 1.0, 1.7, 0.55, 0.15); g.fill();
  if (tipo === 'n' || tipo === 'd') pianta(g, x + w - 1.35, y + h - 1.0, 1);
  if (tipo === 'n') { g.fillStyle = 'rgba(178,214,236,0.85)'; g.fillRect(x + 0.08, fy, T - 0.16, fh); g.fillStyle = '#2d241f'; for (var gv = fy + 1.6; gv < fy + fh - 0.3; gv += 1.6) g.fillRect(x, gv, T, 0.07); }
  if (tipo === 'v') {
    var c = L.c; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(c[0] + 0.15, c[1] + c[3] + 0.3, c[2], 0.25); g.fillStyle = '#a77a55'; g.fillRect(c[0], c[1], c[2], c[3]); g.fillStyle = '#7d5638'; g.fillRect(c[0], c[1] + c[3], c[2], 0.4);
    var n = (UFF.coda && UFF.coda.in_attesa || 0) + (o.codaPiu || 0); for (var s = 0; s < Math.min(n, 12); s++) { g.fillStyle = '#fbf8f2'; g.fillRect(c[0] + 0.4 + (s % 6) * 0.6, c[1] + 0.3 + Math.floor(s / 6) * 0.9, 0.5, 0.65); g.fillStyle = '#c8553d'; g.fillRect(c[0] + 0.4 + (s % 6) * 0.6, c[1] + 0.3 + Math.floor(s / 6) * 0.9, 0.5, 0.08); }
    g.fillStyle = '#d9cdb8'; g.fillRect(c[0] + c[2] - 1.1, c[1] + 0.3, 0.9, 0.7); g.fillStyle = '#b8ab95'; g.fillRect(c[0] + c[2] - 1.1, c[1] + 0.3, 0.9, 0.12);
    for (var fc = 0; fc < 4; fc++) { var cy0 = fy + 1.0 + fc * 1.35; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(fx + 0.5, cy0 + 1.1, 1.2, 0.18); g.fillStyle = '#9aa0a6'; g.fillRect(fx + 0.4, cy0, 1.2, 0.5); g.fillStyle = '#7d848b'; g.fillRect(fx + 0.4, cy0 + 0.5, 1.2, 0.6); g.fillStyle = '#5c6268'; g.fillRect(fx + 0.85, cy0 + 0.72, 0.3, 0.08); }
  }
  if (tipo === 'n') {
    var nn = L.n, nx = nn[0] - 0.4, nw2 = nn[2] + 0.8;
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(nx + 0.15, nn[1] + 1.6, nw2, 0.25);
    g.fillStyle = '#6b4530'; g.fillRect(nx, nn[1] - 0.1, nw2, 1.25); g.fillStyle = '#7d5539'; g.fillRect(nx, nn[1] - 0.1, nw2, 0.12); g.fillStyle = '#4a2f20'; g.fillRect(nx, nn[1] + 1.15, nw2, 0.45);
    g.fillStyle = '#1d1b19'; rr(g, nn[0] + nn[2] / 2 - 0.75, nn[1] - 0.55, 1.5, 0.9, 0.08); g.fill(); g.fillStyle = '#2b2f36'; g.fillRect(nn[0] + nn[2] / 2 - 0.65, nn[1] - 0.47, 1.3, 0.68);
    g.fillStyle = '#2f5d3a'; g.beginPath(); g.ellipse(nx + 0.6, nn[1] + 0.15, 0.32, 0.18, 0, 0, 7); g.fill(); g.fillStyle = '#c9a35a'; g.fillRect(nx + 0.57, nn[1] + 0.15, 0.06, 0.5);
    g.fillStyle = '#fbf8f2'; g.fillRect(nx + nw2 - 1.1, nn[1] + 0.25, 0.7, 0.5);
    sediaVuota(g, L.ns[0], L.ns[1] + 0.1, 0, '#3b2a22');
    var so = fy + fh * 0.48; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(fx + 0.6, so + 0.3, 1.6, 4.4);
    g.fillStyle = '#8a4a32'; rr(g, fx + 0.4, so, 0.55, 4.4, 0.2); g.fill(); rr(g, fx + 0.4, so - 0.1, 1.6, 0.5, 0.2); g.fill(); rr(g, fx + 0.4, so + 4.0, 1.6, 0.5, 0.2); g.fill();
    g.fillStyle = '#a65d40'; rr(g, fx + 0.95, so + 0.4, 1.0, 1.75, 0.18); g.fill(); rr(g, fx + 0.95, so + 2.25, 1.0, 1.75, 0.18); g.fill();
    g.fillStyle = '#d9cdb8'; rr(g, fx + 2.6, so + 1.2, 1.3, 1.9, 0.15); g.fill(); g.fillStyle = '#3d5a80'; g.fillRect(fx + 2.85, so + 1.5, 0.6, 0.45);
  }
  if (tipo === 'd') { var tx0 = fx + fw - 2.6, ty0 = fy + fh - 3.2; sediaVuota(g, tx0 - 1.25, ty0, 1.57); sediaVuota(g, tx0 + 1.25, ty0, -1.57); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(tx0 + 0.12, ty0 + 0.25, 0.95, 0, 7); g.fill(); g.fillStyle = '#d9c3a5'; g.beginPath(); g.arc(tx0, ty0, 0.95, 0, 7); g.fill(); g.fillStyle = '#fbf8f2'; g.fillRect(tx0 - 0.3, ty0 - 0.2, 0.55, 0.4); }
  if (tipo === 'm') {
    var mcx = fx + fw / 2, mcy = fy + fh / 2 + 0.1, tw2 = fw * 0.58, th2 = Math.min(3.0, fh * 0.36), ns2 = Math.max(2, Math.floor(tw2 / 1.35));
    for (var ch = 0; ch < ns2; ch++) { var chx = mcx - tw2 / 2 + (ch + 0.5) * tw2 / ns2; sediaVuota(g, chx, mcy - th2 / 2 - 0.55, Math.PI); sediaVuota(g, chx, mcy + th2 / 2 + 0.25, 0); }
    sediaVuota(g, mcx - tw2 / 2 - 0.7, mcy, 1.57); sediaVuota(g, mcx + tw2 / 2 + 0.7, mcy, -1.57);
    g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, mcx - tw2 / 2 + 0.2, mcy - th2 / 2 + 0.35, tw2, th2, th2 / 2); g.fill();
    g.fillStyle = '#8a6244'; rr(g, mcx - tw2 / 2, mcy - th2 / 2, tw2, th2, th2 / 2); g.fill(); g.fillStyle = 'rgba(255,235,205,0.16)'; rr(g, mcx - tw2 / 2 + 0.3, mcy - th2 / 2 + 0.2, tw2 - 0.6, th2 * 0.35, th2 / 3); g.fill();
    for (var bt = 0; bt < 3; bt++) { g.fillStyle = 'rgba(190,220,240,0.85)'; g.beginPath(); g.arc(mcx - 1.4 + bt * 1.4, mcy, 0.16, 0, 7); g.fill(); }
    pianta(g, fx + fw - 1.0, fy + fh - 0.6, 1.1);
  }
  if (tipo === 'x') {
    var nr = Math.max(2, Math.floor((fw - 6.2) / 1.7)), led: any[] = [];
    for (var ri = 0; ri < nr; ri++) for (var fila2 = 0; fila2 < 2; fila2++) {
      var rx = fx + 3.0 + ri * 1.7, ry = fy + 0.9 + fila2 * 3.9;
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(rx + 0.2, ry + 2.1, 1.35, 0.3); g.fillStyle = '#16181c'; g.fillRect(rx, ry - 0.4, 1.35, 0.6); g.fillStyle = '#23262c'; g.fillRect(rx, ry + 0.2, 1.35, 1.9);
      for (var u = 0; u < 6; u++) { g.fillStyle = '#2d3138'; g.fillRect(rx + 0.1, ry + 0.3 + u * 0.3, 1.15, 0.22); led.push([rx + 0.22, ry + 0.41 + u * 0.3, ri * 13 + fila2 * 7 + u]); led.push([rx + 0.42, ry + 0.41 + u * 0.3, ri * 11 + u * 3 + fila2]); }
    }
    L._led = led;
    g.fillStyle = '#f2f4f5'; g.fillRect(fx + fw - 1.8, fy + 0.8, 1.3, 2.4); g.fillStyle = '#c9ced3'; g.fillRect(fx + fw - 1.8, fy + 3.2, 1.3, 0.6); g.fillStyle = '#9aa0a6'; for (var gr2 = 0; gr2 < 6; gr2++) g.fillRect(fx + fw - 1.65, fy + 1.0 + gr2 * 0.35, 1.0, 0.08);
    g.strokeStyle = '#3d5a80'; g.lineWidth = 0.08; g.beginPath(); g.moveTo(fx + 3.0, fy + 0.3); g.lineTo(fx + 3.0 + nr * 1.7, fy + 0.3); g.stroke(); g.strokeStyle = '#d4a24c'; g.beginPath(); g.moveTo(fx + 3.0, fy + 0.45); g.lineTo(fx + 3.0 + nr * 1.7, fy + 0.45); g.stroke();
  }
  if (tipo === 'b') {
    var nst = Math.max(1, Math.floor((fw * 0.55 - 0.4) / 2.0));
    for (var st = 0; st < nst; st++) { var stx = fx + 0.4 + st * 2.0; g.fillStyle = '#c9ced3'; g.fillRect(stx, fy, 0.12, 3.0); g.fillStyle = '#f7f8f8'; g.beginPath(); g.ellipse(stx + 1.0, fy + 0.9, 0.42, 0.55, 0, 0, 7); g.fill(); g.strokeStyle = '#c9ced3'; g.lineWidth = 0.06; g.stroke(); g.fillStyle = '#e1e5e8'; g.fillRect(stx + 0.62, fy + 0.05, 0.76, 0.35); g.fillStyle = '#a8b5bf'; g.fillRect(stx + 0.12, fy + 3.0, 1.9, 0.12); }
    g.fillStyle = '#c9ced3'; g.fillRect(fx + 0.4 + nst * 2.0, fy, 0.12, 3.12);
    for (var sk = 0; sk < 2; sk++) { var skx = fx + fw * 0.6 + sk * 1.6; g.fillStyle = '#d9d4cc'; g.fillRect(skx, fy, 1.3, 0.8); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(skx + 0.65, fy + 0.4, 0.4, 0.25, 0, 0, 7); g.fill(); g.fillStyle = '#9aa0a6'; g.fillRect(skx + 0.6, fy, 0.1, 0.22); }
    pianta(g, fx + fw - 0.9, fy + fh - 0.4, 0.9);
  }
  return { sv: contaStanza(r, o), tot: r[8].length };
}
// ── l'isola di una squadra nell'open space: tappeto, lavagna con un foglietto per ogni esito della settimana, schermo, mobile basso con le piante
export function disegnaZona(g?: any, L?: any, r?: any, o?: any, px?: any, cielo?: any, ost?: any): any {
  var x = r[2], y = r[3], w = r[4], h = r[5], tinta = r[6], sv = contaStanza(r, o), tot = r[8].length, frac = tot ? sv / tot : 0, seme = hh(r[0]);
  g.fillStyle = 'rgba(0,0,0,0.1)'; rr(g, x + 0.12, y + 0.22, w, h, 0.5); g.fill();
  g.save(); rr(g, x, y, w, h, 0.5); g.clip();
  g.fillStyle = o.heat ? 'hsl(' + Math.round(220 - 195 * frac) + ',' + Math.round(22 + 55 * frac) + '%,' + Math.round(52 + 8 * frac) + '%)' : 'hsl(' + tinta + ',16%,58%)'; g.fillRect(x, y, w, h);
  for (var ty = 0; ty * 1.5 < h; ty++) for (var tx = 0; tx * 1.5 < w; tx++) { g.fillStyle = (tx + ty) % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.045)'; g.fillRect(x + tx * 1.5, y + ty * 1.5, 1.5, 1.5); }
  g.fillStyle = 'rgba(0,0,0,0.035)'; for (var ly = y + 0.25; ly < y + h; ly += 0.5) g.fillRect(x, ly, w, px);
  g.restore();
  g.lineWidth = 0.12; g.strokeStyle = 'rgba(0,0,0,0.14)'; rr(g, x + 0.06, y + 0.06, w - 0.12, h - 0.12, 0.45); g.stroke();
  var bw = Math.min(5.0, w - 3.8), bx = x + w - bw - 0.9;
  g.fillStyle = '#7d848b'; g.fillRect(bx + 0.3, y + 1.6, 0.08, 0.5); g.fillRect(bx + bw - 0.38, y + 1.6, 0.08, 0.5); g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(bx + 0.34, y + 2.12, 0.08, 0, 7); g.arc(bx + bw - 0.34, y + 2.12, 0.08, 0, 7); g.fill();
  lavagna(g, r, bx, y + 0.25, bw);
  if (tot >= 5 && bx - 4.3 > x + w * 0.3) { g.fillStyle = '#3a3f47'; g.fillRect(bx - 2.6, y + 1.6, 0.1, 0.55); televisore(g, r, bx - 4.3, y + 0.25, 3.4, serieStanza(r, 21), cielo); }
  var cx0 = x + w - 1.25, cy0 = y + 2.6, ch = h - 3.6;
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx0 + 0.15, cy0 + 0.25, 0.95, ch); g.fillStyle = '#d9cdb8'; g.fillRect(cx0, cy0, 0.9, ch); g.fillStyle = '#b8ab95'; g.fillRect(cx0, cy0 + ch, 0.9, 0.4); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(cx0, cy0, 0.12, ch);
  for (var py = cy0 + 0.7; py < cy0 + ch - 0.4; py += 2.2) { g.fillStyle = '#e9e4dc'; rr(g, cx0 + 0.15, py - 0.3, 0.6, 0.6, 0.1); g.fill(); g.fillStyle = (py | 0) % 2 ? '#6a9a4f' : '#4f7d3f'; g.beginPath(); g.arc(cx0 + 0.45, py - 0.2, 0.3, 0, 7); g.fill(); g.fillStyle = '#86b562'; g.beginPath(); g.arc(cx0 + 0.36, py - 0.38, 0.17, 0, 7); g.fill(); }
  if (ost) ost.push([cx0, cy0, 0.9, ch + 0.4], [bx, y, bw, 2.2]);
  pianta(g, x + 0.9, y + h - 0.45, 0.95); if (ost) ost.push([x + 0.4, y + h - 1.3, 1.0, 1.0]);
  return { sv: sv, tot: tot };
}
export function tavolino(g?: any, x?: any, y?: any, rad?: any, ost?: any): any { sediaVuota(g, x - rad - 0.35, y, 1.57); sediaVuota(g, x + rad + 0.35, y, -1.57); sediaVuota(g, x, y + rad + 0.2, 0); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + 0.12, y + 0.25, rad, 0, 7); g.fill(); g.fillStyle = '#f2ebe0'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); if (ost) ost.push([x - rad, y - rad, rad * 2, rad * 2]); }
export function divano(g?: any, x?: any, y?: any, w?: any, col?: any, ost?: any): any { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 0.2, y + 0.3, w, 1.3); g.fillStyle = col; rr(g, x, y, w, 0.55, 0.2); g.fill(); rr(g, x - 0.1, y, 0.5, 1.4, 0.2); g.fill(); rr(g, x + w - 0.4, y, 0.5, 1.4, 0.2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; for (var i = 0; i < 2; i++) { rr(g, x + 0.45 + i * (w - 0.9) / 2, y + 0.55, (w - 0.9) / 2 - 0.08, 0.8, 0.15); g.fill(); } if (ost) ost.push([x - 0.1, y, w + 0.2, 1.4]); }
// ── gli alberi veri dentro l'ufficio: vaso tondo e chioma vista dall'alto
export function albero(g?: any, x?: any, y?: any, R?: any, ost?: any): any {
  var s = hh('a' + Math.round(x * 10) + ',' + Math.round(y * 10)), V = ['#3f6b3a', '#4f7d44', '#5f9150', '#6fa35c'];
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(x + R * 0.25, y + R * 0.35, R * 1.05, R * 0.8, 0, 0, 7); g.fill();
  g.fillStyle = '#8f887d'; g.beginPath(); g.arc(x, y + R * 0.15, R * 0.5, 0, 7); g.fill(); g.fillStyle = '#6e5a46'; g.beginPath(); g.arc(x, y + R * 0.15, R * 0.4, 0, 7); g.fill();
  for (var i = 0; i < 7; i++) { var a = ((s >>> (i * 3)) % 628) / 100, dd = R * (0.22 + ((s >>> i) % 5) * 0.08); g.fillStyle = V[i % 4]; g.beginPath(); g.arc(x + Math.cos(a) * dd, y - R * 0.25 + Math.sin(a) * dd * 0.8, R * (0.48 + ((s >>> (i + 2)) % 4) * 0.06), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,230,0.18)'; g.beginPath(); g.arc(x - R * 0.3, y - R * 0.55, R * 0.35, 0, 7); g.fill();
  if (ost) ost.push([x - R * 0.45, y - R * 0.3, R * 0.9, R * 0.9]);
}
// ── il muro verde: piante vere appese alla parete
export function muroVerde(g?: any, x?: any, y?: any, w?: any, h?: any, seme?: any): any {
  if (w < 0.6) return; var V = ['#3f6b3a', '#4f7d44', '#5f9150', '#6fa35c', '#86b562', '#355e33'];
  g.fillStyle = '#2f4a2c'; g.fillRect(x, y, w, h);
  for (var yy = y + 0.18; yy < y + h - 0.1; yy += 0.32) for (var xx = x + 0.18; xx < x + w - 0.1; xx += 0.32) { var s = hh(seme + ':' + Math.round(xx * 10) + ':' + Math.round(yy * 10)); g.fillStyle = V[s % 6]; g.beginPath(); g.arc(xx + (s % 7) * 0.02, yy + ((s >>> 3) % 7) * 0.02, 0.19 + (s % 3) * 0.03, 0, 7); g.fill(); }
}
// ── lo schermo grande della piazza: i lavori chiusi da tutta la squadra, giorno per giorno, negli ultimi 30 giorni
export function schermone(g?: any, x?: any, y?: any, w?: any, h?: any, serie?: any, cielo?: any): any {
  g.fillStyle = '#0d0e11'; rr(g, x - 0.15, y - 0.12, w + 0.3, h + 0.24, 0.12); g.fill();
  g.fillStyle = cielo === 'notte' ? '#132036' : '#18263f'; g.fillRect(x, y, w, h);
  var mx = Math.max.apply(null, serie.concat([1])), bw = (w - 0.6) / Math.max(1, serie.length);
  for (var i = 0; i < serie.length; i++) { var hg = serie[i] / mx * (h - 0.45); g.fillStyle = i >= serie.length - 7 ? '#e9a084' : '#7b95ff'; g.fillRect(x + 0.3 + i * bw, y + h - 0.2 - hg, Math.max(0.05, bw * 0.72), Math.max(0.04, hg)); }
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, y, w, h * 0.32);
}
// ── la piazza: gradinata che scende verso lo schermo grande, bancone del caffè, muro verde, albero vero
export function disegnaPiazza(g?: any, L?: any, r?: any, o?: any, px?: any, cielo?: any, ost?: any): any {
  var x = r[2], y = r[3], w = r[4], h = r[5], T = 0.35, PA = 2.1, ey = y + T, fy = ey + PA, seme = hh(r[0]), i, j;
  g.fillStyle = '#d9d2c6'; g.fillRect(x, y, w, h + 0.02);
  g.fillStyle = 'rgba(80,60,40,0.09)'; for (var lx = x; lx < x + w; lx += 3) g.fillRect(lx, fy, px, h); for (var ly = fy; ly < y + h; ly += 3) g.fillRect(x, ly, w, px);
  g.fillStyle = '#2d241f'; g.fillRect(x, y, w, T); g.fillStyle = '#e9e2d6'; g.fillRect(x, ey, w, PA);
  var sw = Math.min(w * 0.44, 11), sx = x + w / 2 - sw / 2 + 1.2, cw = Math.min(5.0, w * 0.22);
  g.fillStyle = '#2b2f2b'; g.fillRect(x + 0.5, ey + 0.25, cw - 1.0, 1.3); g.fillStyle = '#f2ebe0'; g.font = '700 0.42px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Caffè', x + cw / 2, ey + 0.62);
  g.fillStyle = 'rgba(242,235,224,0.5)'; for (i = 0; i < 3; i++) g.fillRect(x + 0.9, ey + 0.95 + i * 0.17, cw - 1.8 - i * 0.4, 0.06);
  muroVerde(g, x + cw, ey + 0.1, sx - 0.5 - (x + cw), PA - 0.25, seme); muroVerde(g, sx + sw + 0.5, ey + 0.1, x + w - 0.3 - (sx + sw + 0.5), PA - 0.25, seme + 1);
  schermone(g, sx, ey + 0.22, sw, PA - 0.45, (UFF.B || []).slice(-30), cielo);
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, fy, w, 0.3);
  if (ost) ost.push([x, y, w, PA + T + 0.2]);
  // la gradinata: chi siede guarda lo schermo; i gradini in alto, verso la strada, sono più chiari
  var gx = sx - 0.4, gw = sw + 0.8, g0 = fy + 2.6, ng = 4, gd = Math.min(1.5, (y + h - 1.6 - g0) / ng);
  g.fillStyle = 'rgba(60,40,30,0.1)'; g.fillRect(gx, fy + 0.3, gw, g0 - fy - 0.3); g.fillStyle = '#4a3b33'; rr(g, gx + gw * 0.3, fy + 0.6, gw * 0.4, 1.3, 0.3); g.fill();
  for (i = 0; i < ng; i++) {
    var sy = g0 + i * gd; g.fillStyle = 'hsl(30,36%,' + (50 + i * 7) + '%)'; g.fillRect(gx, sy, gw, gd);
    g.fillStyle = 'rgba(255,240,215,0.28)'; g.fillRect(gx, sy, gw, 0.08); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(gx, sy, gw, 0.04);
    for (var tv = gx + 0.8; tv < gx + gw; tv += 0.9) { g.fillStyle = 'rgba(90,60,35,0.18)'; g.fillRect(tv, sy + 0.12, px, gd - 0.2); }
    for (j = 0; j < 6; j++) { var s2 = hh(r[0] + i + ':' + j); if (s2 % 3) continue; g.fillStyle = ['#c8553d', '#3d5a80', '#d4a24c', '#588157', '#6d597a'][s2 % 5]; rr(g, gx + 0.6 + ((s2 >>> 4) % 97) / 97 * (gw - 1.8), sy + 0.25, 0.9, Math.min(0.75, gd - 0.45), 0.2); g.fill(); }
  }
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(gx - 0.14, g0, 0.14, ng * gd); g.fillRect(gx + gw, g0, 0.14, ng * gd);
  // il bancone del caffè
  var bx = x + 0.9, by = fy + 1.2, bh = Math.min(7.2, y + h - 2.2 - by);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(bx + 0.25, by + 0.3, 1.6, bh);
  g.fillStyle = '#5a3f2c'; g.fillRect(bx, by, 1.6, bh); g.fillStyle = '#e8e2d8'; g.fillRect(bx, by, 1.25, bh); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(bx, by, 0.08, bh);
  g.fillStyle = '#1d1b19'; rr(g, bx + 0.15, by + 0.35, 0.95, 1.1, 0.1); g.fill(); g.fillStyle = '#ef6b7d'; g.fillRect(bx + 0.3, by + 0.5, 0.1, 0.1); g.fillStyle = '#c9ced3'; g.fillRect(bx + 0.55, by + 1.1, 0.35, 0.2);
  L._caffe = [bx + 0.62, by + 0.3];
  for (i = 0; i < 4; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(bx + 0.55, by + 2.2 + i * 0.42, 0.15, 0, 7); g.fill(); }
  g.fillStyle = '#c8553d'; g.beginPath(); g.arc(bx + 0.6, by + bh - 1.0, 0.3, 0, 7); g.fill(); g.fillStyle = '#f0b04f'; g.beginPath(); g.arc(bx + 0.5, by + bh - 1.05, 0.13, 0, 7); g.fill(); g.fillStyle = '#86b562'; g.beginPath(); g.arc(bx + 0.72, by + bh - 0.92, 0.12, 0, 7); g.fill();
  postiSpeciali(L).K.forEach(function (q?: any) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(q[0] + 0.08, q[1] + 0.12, 0.34, 0, 7); g.fill(); g.fillStyle = '#2a2724'; g.beginPath(); g.arc(q[0], q[1], 0.34, 0, 7); g.fill(); g.fillStyle = '#b5653f'; g.beginPath(); g.arc(q[0], q[1] - 0.03, 0.25, 0, 7); g.fill(); });
  if (ost) ost.push([bx, by, 1.6, bh]);
  var dx = x + w - gx - gw, ax = gx + gw + dx / 2;
  albero(g, ax, fy + 3.3, Math.min(2.3, dx / 2 - 0.3), ost);
  tavolino(g, ax, y + h - 3.3, 0.6, ost);
  return { sv: 0, tot: 0 };
}
// ── la biblioteca: si lavora in silenzio; scaffali bassi, tavoli lunghi con le lampade verdi, poltrone alla finestra
export function libri(g?: any, x?: any, y?: any, w?: any, h?: any, seme?: any): any {
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 0.15, y + 0.2, w, h); g.fillStyle = '#5b3f2c'; g.fillRect(x, y, w, h);
  var vert = h > w, n = Math.floor((vert ? h : w) / 0.26);
  for (var i = 0; i < n; i++) { var s = hh(seme + ':' + i); if (s % 9 === 0) continue; g.fillStyle = ['#c8553d', '#3d5a80', '#d4a24c', '#588157', '#e9dcc6', '#6d597a', '#9c6644'][s % 7]; if (vert) g.fillRect(x + 0.12 + (s % 3) * 0.04, y + 0.06 + i * 0.26, w - 0.24 - (s % 3) * 0.08, 0.2); else g.fillRect(x + 0.06 + i * 0.26, y + 0.12 + (s % 3) * 0.04, 0.2, h - 0.24 - (s % 3) * 0.08); }
}
export function disegnaBiblioteca(g?: any, L?: any, r?: any, o?: any, px?: any, cielo?: any, ost?: any): any {
  var x = r[2] + 0.5, y = r[3] + 0.4, w = r[4] - 0.9, h = r[5] - 1.0, i, seme = hh(r[0]);
  g.fillStyle = 'rgba(0,0,0,0.1)'; rr(g, x + 0.12, y + 0.22, w, h, 0.5); g.fill();
  g.fillStyle = '#4b6352'; rr(g, x, y, w, h, 0.5); g.fill(); g.strokeStyle = 'rgba(235,220,190,0.22)'; g.lineWidth = 0.1; rr(g, x + 0.35, y + 0.35, w - 0.7, h - 0.7, 0.35); g.stroke();
  var vx = x + w * 0.62;
  libri(g, x + 0.3, y + 0.25, vx - 1.3 - x - 0.3, 0.85, seme); libri(g, vx + 1.3, y + 0.25, x + w - 0.3 - vx - 1.3, 0.85, seme + 1); libri(g, x + w - 1.15, y + 1.5, 0.85, h - 2.0, seme + 2);
  if (ost) ost.push([x + 0.3, y + 0.25, vx - 1.3 - x - 0.3, 0.85], [vx + 1.3, y + 0.25, x + w - 0.3 - vx - 1.3, 0.85], [x + w - 1.15, y + 1.5, 0.85, h - 2.0]);
  g.fillStyle = '#2b2f2b'; rr(g, vx - 1.05, y - 0.15, 2.1, 0.5, 0.1); g.fill(); g.fillStyle = '#e9dcc6'; g.font = '700 0.26px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SILENZIO', vx, y + 0.11);
  L._lamp = L._lamp || [];
  var nt = h > 10.5 ? 2 : 1;
  for (var t = 0; t < nt; t++) {
    var tx = x + 1.4, tw = w - 4.2, ty = y + 3.0 + t * 4.4, nc = Math.max(2, Math.floor(tw / 1.5));
    for (i = 0; i < nc; i++) { var chx = tx + (i + 0.5) * tw / nc; sediaVuota(g, chx, ty - 0.55, Math.PI, '#4a3b33'); sediaVuota(g, chx, ty + 1.85, 0, '#4a3b33'); }
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(tx + 0.2, ty + 0.35, tw, 1.4); g.fillStyle = '#7a5236'; g.fillRect(tx, ty, tw, 1.4); g.fillStyle = '#8d6142'; g.fillRect(tx, ty, tw, 0.1);
    for (var lp = tx + 1.5; lp < tx + tw - 0.5; lp += 3.0) { g.fillStyle = '#c9a35a'; g.fillRect(lp - 0.04, ty + 0.55, 0.08, 0.3); g.fillStyle = '#2f6b4a'; g.beginPath(); g.ellipse(lp, ty + 0.5, 0.42, 0.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,190,0.5)'; g.fillRect(lp - 0.3, ty + 0.62, 0.6, 0.05); L._lamp.push([lp, ty + 0.8]); }
    for (i = 0; i < nc; i += 2) { g.fillStyle = '#fbf8f2'; g.fillRect(tx + (i + 0.5) * tw / nc - 0.3, ty + 0.85, 0.55, 0.4); }
    if (ost) ost.push([tx, ty, tw, 1.4]);
  }
  if (h > 10.5 && w > 9) { [[x + 1.4, y + h - 1.5], [x + 3.4, y + h - 1.5]].forEach(function (a?: any) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(a[0] - 0.55, a[1] - 0.4, 1.3, 1.2); g.fillStyle = '#a65d40'; rr(g, a[0] - 0.65, a[1] - 0.55, 1.3, 1.2, 0.3); g.fill(); g.fillStyle = '#8a4a32'; rr(g, a[0] - 0.65, a[1] - 0.55, 1.3, 0.35, 0.15); g.fill(); }); }
  pianta(g, x + w - 1.9, y + h - 0.6, 1.0);
  return { sv: 0, tot: 0 };
}
// ── la zona relax: parquet, divani su un tappeto, ping-pong, pouf vicino alle finestre
export function disegnaRelax(g?: any, L?: any, r?: any, o?: any, px?: any, cielo?: any, ost?: any): any {
  var x = r[2] + 0.4, y = r[3] + 0.4, w = r[4] - 0.9, h = r[5] - 1.0, i;
  g.fillStyle = 'rgba(0,0,0,0.1)'; rr(g, x + 0.12, y + 0.22, w, h, 0.5); g.fill();
  g.fillStyle = '#b48a62'; rr(g, x, y, w, h, 0.5); g.fill(); g.fillStyle = 'rgba(70,45,25,0.16)'; for (var ly = y + 0.6; ly < y + h; ly += 0.6) { g.fillRect(x, ly, w, px); for (var lx = x + ((ly - y) * 1.7 % 2.4); lx < x + w; lx += 2.4) g.fillRect(lx, ly - 0.6, px, 0.6); }
  var rw = Math.min(8.4, w * 0.5), rh = Math.min(7.6, h - 1.6), rx = x + 0.9, ry = y + 0.8;
  g.fillStyle = '#7d6a58'; rr(g, rx, ry, rw, rh, 0.4); g.fill(); g.strokeStyle = 'rgba(255,230,190,0.3)'; g.lineWidth = 0.12; rr(g, rx + 0.3, ry + 0.3, rw - 0.6, rh - 0.6, 0.3); g.stroke();
  var sw = rw - 2.0; divano(g, rx + 1.0, ry + 0.45, sw, '#3d5a80', ost);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(rx + 2.15, ry + rh / 2 - 0.4, sw - 2.2, 1.2); g.fillStyle = '#d9c3a5'; rr(g, rx + 2.0, ry + rh / 2 - 0.6, sw - 2.2, 1.2, 0.2); g.fill(); g.fillStyle = '#c8553d'; g.fillRect(rx + 2.4, ry + rh / 2 - 0.4, 0.6, 0.75); if (ost) ost.push([rx + 2.0, ry + rh / 2 - 0.6, sw - 2.2, 1.2]);
  g.save(); g.translate(rx + 1.0 + sw, ry + rh - 0.45); g.rotate(Math.PI); divano(g, 0, 0, sw, '#588157', null); g.restore(); if (ost) ost.push([rx + 0.9, ry + rh - 1.85, sw + 0.2, 1.4]);
  var px0 = rx + rw + 1.6, pw = Math.min(5.2, x + w - px0 - 1.2), py0 = y + 1.6;
  if (pw > 3.6) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px0 + 0.2, py0 + 0.35, pw, 2.8); g.fillStyle = '#2f6b4a'; g.fillRect(px0, py0, pw, 2.8); g.fillStyle = '#fff'; g.fillRect(px0, py0 + 1.37, pw, 0.06); g.fillRect(px0 + pw / 2 - 0.05, py0 - 0.15, 0.1, 3.1); g.strokeStyle = '#fff'; g.lineWidth = 0.06; g.strokeRect(px0, py0, pw, 2.8);
    g.fillStyle = '#c8303a'; g.beginPath(); g.arc(px0 - 0.45, py0 + 1.0, 0.25, 0, 7); g.fill(); g.fillStyle = '#1d1b19'; g.beginPath(); g.arc(px0 + pw + 0.45, py0 + 1.8, 0.25, 0, 7); g.fill(); if (ost) ost.push([px0, py0, pw, 2.8]); }
  var bb = ['#c8553d', '#d4a24c', '#6d597a', '#2a9d8f'];
  for (i = 0; i < 4; i++) { var bx = x + w - 1.6 - i * 1.7, by = y + h - 1.4; if (bx < rx + rw + 0.8) break; g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(bx + 0.12, by + 0.15, 0.72, 0.6, 0, 0, 7); g.fill(); g.fillStyle = bb[i]; g.beginPath(); g.ellipse(bx, by, 0.72, 0.6, 0.3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(bx - 0.2, by - 0.18, 0.3, 0.2, 0.3, 0, 7); g.fill(); }
  pianta(g, x + w - 1.0, y + 1.6, 1.1); pianta(g, rx + rw + 0.6, y + h - 0.6, 1.0);
  return { sv: 0, tot: 0 };
}
// ── le cabine per telefonare, in fondo alla fila delle stanze: armadietti sulla parete, tre cabine di vetro, mensola alta
export function disegnaCabine(g?: any, L?: any, r?: any, o?: any, px?: any, cielo?: any, ost?: any): any {
  var x = r[2], y = r[3], w = r[4], h = r[5], T = 0.35, PA = 2.1, ey = y + T, i;
  g.fillStyle = '#cfc8bc'; g.fillRect(x, y, w, h);
  g.fillStyle = '#2d241f'; g.fillRect(x, y, w, T); g.fillRect(x + w - T, y, T, h);
  g.fillStyle = '#e4e0d8'; g.fillRect(x, ey, w - T, PA);
  var nl = Math.max(2, Math.floor((w - T - 0.6) / 0.9));
  for (i = 0; i < nl; i++) for (var rI = 0; rI < 2; rI++) { var lx = x + 0.3 + i * 0.9, ly = ey + 0.15 + rI * 0.9; g.fillStyle = (i + rI) % 5 === 2 ? '#d4a24c' : (i + rI) % 5 === 4 ? '#3d5a80' : '#b9bec3'; g.fillRect(lx, ly, 0.82, 0.82); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(lx + 0.62, ly + 0.36, 0.08, 0.14); }
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, ey + PA, w - T, 0.3);
  if (ost) ost.push([x, y, w, PA + T + 0.2], [x + w - T, y, T, h]);
  postiSpeciali(L).T.forEach(function (q?: any, k?: any) {
    var bx = x + 0.5, by = q[1] - 1.25, bw = 2.6, bh = 2.6;
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx + 0.2, by + 0.3, bw, bh); g.fillStyle = '#8d959c'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#e4e6ea'; g.fillRect(bx + 0.12, by + 0.12, bw - 0.24, bh - 0.24);
    g.fillStyle = '#d9cdb8'; g.fillRect(bx + 0.25, by + 0.25, 0.55, bh - 0.5); g.fillStyle = '#3b3733'; g.beginPath(); g.arc(q[0], q[1], 0.36, 0, 7); g.fill();
    g.fillStyle = 'rgba(178,214,236,0.75)'; g.fillRect(bx + bw - 0.16, by, 0.16, bh); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(bx + bw - 0.12, by + 0.2, 0.04, bh - 0.4);
    if (ost) ost.push([bx, by, bw - 0.2, bh]);
  });
  var sx = x + w - T - 0.7; g.fillStyle = '#7a5236'; g.fillRect(sx, y + 3.4, 0.6, h - 5.0); if (ost) ost.push([sx, y + 3.4, 0.6, h - 5.0]);
  for (i = 0; i < 3; i++) { var stY = y + 4.2 + i * 2.4; if (stY > y + h - 2) break; g.fillStyle = '#2a2724'; g.beginPath(); g.arc(sx - 0.5, stY, 0.3, 0, 7); g.fill(); g.fillStyle = '#b5653f'; g.beginPath(); g.arc(sx - 0.5, stY - 0.03, 0.22, 0, 7); g.fill(); }
  return { sv: 0, tot: 0 };
}
// ── angoli tra le isole: tavolino, divanetto, cabina singola, piccola cucina
export function cabinaSola(g?: any, bx?: any, by?: any, ost?: any): any {
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx + 0.2, by + 0.3, 2.4, 2.4); g.fillStyle = '#8d959c'; g.fillRect(bx, by, 2.4, 2.4); g.fillStyle = '#e4e6ea'; g.fillRect(bx + 0.12, by + 0.12, 2.16, 2.16);
  g.fillStyle = '#d9cdb8'; g.fillRect(bx + 0.25, by + 0.25, 1.9, 0.5); g.fillStyle = '#3b3733'; g.beginPath(); g.arc(bx + 1.2, by + 1.3, 0.34, 0, 7); g.fill();
  g.fillStyle = 'rgba(178,214,236,0.75)'; g.fillRect(bx, by + 2.24, 2.4, 0.16); if (ost) ost.push([bx, by, 2.4, 2.4]);
}
export function disegnaAngolo(g?: any, a?: any, i?: any, ost?: any): any {
  var cx = a[0] + a[2] / 2, cy = a[1] + a[3] / 2, v = i % 4;
  if (v === 0) { tavolino(g, cx, cy - 0.3, 0.75, ost); pianta(g, cx + 2.4, cy + 0.6, 0.8); }
  else if (v === 1) { divano(g, cx - 1.8, cy - 1.2, 3.6, '#6d597a', ost); g.fillStyle = '#d9c3a5'; rr(g, cx - 0.8, cy + 0.5, 1.6, 0.9, 0.15); g.fill(); if (ost) ost.push([cx - 0.8, cy + 0.5, 1.6, 0.9]); pianta(g, cx + 2.6, cy + 0.6, 0.8); }
  else if (v === 2) { if (a[2] >= 5.6) { cabinaSola(g, cx - 2.6, cy - 1.3, ost); cabinaSola(g, cx + 0.2, cy - 1.3, ost); } else cabinaSola(g, cx - 1.2, cy - 1.3, ost); }
  else if (a[2] < 5.8) { pianta(g, cx - 1.2, cy + 0.6, 1.0); pianta(g, cx + 0.2, cy + 0.9, 1.15); if (ost) ost.push([cx - 1.7, cy - 0.2, 2.6, 1.2]); }
  else { var kx = cx - 2.65, ky = cy - 0.9; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(kx + 0.2, ky + 1.0, 4.0, 0.3); g.fillStyle = '#7a5a44'; g.fillRect(kx, ky + 0.8, 4.0, 0.35); g.fillStyle = '#e1dbd1'; g.fillRect(kx, ky, 4.0, 0.8);
    g.fillStyle = '#b8bec4'; rr(g, kx + 0.3, ky + 0.12, 0.9, 0.55, 0.1); g.fill(); g.fillStyle = '#1d1b19'; rr(g, kx + 1.6, ky - 0.2, 0.7, 0.85, 0.06); g.fill(); g.fillStyle = '#c8553d'; g.beginPath(); g.arc(kx + 3.2, ky + 0.4, 0.28, 0, 7); g.fill(); g.fillStyle = '#86b562'; g.beginPath(); g.arc(kx + 3.1, ky + 0.36, 0.12, 0, 7); g.fill();
    g.fillStyle = '#d4d8dc'; g.fillRect(kx + 4.2, ky - 0.6, 1.1, 1.9); g.fillStyle = '#b8bec4'; g.fillRect(kx + 4.2, ky + 0.5, 1.1, 0.06); if (ost) ost.push([kx, ky - 0.6, 5.3, 1.9]); }
}
