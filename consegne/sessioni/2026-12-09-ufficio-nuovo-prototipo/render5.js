var COL = { L: '#3cc0b0', A: '#f0b04f', C: '#6cc17a', E: '#ef6b7d', S: '#7b95ff', D: '#9a9aa6', M: '#6b645c' };
var SCHERMO = { L: '#6ff0de', A: '#ffd27f', C: '#9ff0aa', E: '#ff97a6', S: '#b3c3ff', D: '#262a31', M: '#202328' };
var NOME_ST = { L: 'Al lavoro', A: 'Aspetta te', C: 'Ha consegnato', E: 'Errore', S: 'Sveglio', D: 'Dorme', M: 'Mai usato' };
var DOVE_ST = { L: 'scrive alla sua scrivania', A: 'seduto fuori dalla tua porta', C: 'ha posato il lavoro finito', E: 'alza la mano: qualcosa non va', S: 'alla sua scrivania', D: 'scrivania vuota: è a casa', M: 'scrivania ancora imballata' };
var GIACCA = ['#3a3f4b', '#6b4f3a', '#2f4a3a', '#5a2f2f', '#7a6a55'];
var PELLE = ['#f1c7a5', '#e0ac83', '#c68863', '#8d5a3b', '#5e3a24'];
var CAPELLI = ['#2b1d14', '#5a3825', '#a4672f', '#d8b35a', '#1a1a1a', '#8a8a8a', '#7a2e1f'];
var MAGLIA = ['#c8553d', '#3d5a80', '#588157', '#d4a24c', '#6d597a', '#2a9d8f', '#bc6c25', '#457b9d', '#9c6644'];
function hh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function sveglio(c) { return c && c !== 'D' && c !== 'M'; }
function statoDi(nm, o) { return (o && o.extra && o.extra[nm]) || UFF.S[nm] || 'M'; }
function contaStanza(r, o) { var a = 0; r[8].forEach(function (n) { if (sveglio(statoDi(n, o))) a++; }); return a; }
function stanzaDi(L, nm) { for (var i = 0; i < L.r.length; i++) if (L.r[i][8].indexOf(nm) >= 0) return L.r[i]; return null; }
function stanzaTipo(L, t) { for (var i = 0; i < L.r.length; i++) if (L.r[i][1] === t) return L.r[i]; return null; }
function oraPiacenza() { var s = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false }); var p = s.split(':'); return Number(p[0]) + Number(p[1]) / 60; }
function luce(h) { if (h >= 7.5 && h < 17) return 'giorno'; if ((h >= 17 && h < 19.5) || (h >= 6.5 && h < 7.5)) return 'tramonto'; return 'notte'; }
// ── la telecamera: tutta la pianta, o una stanza
function camTutta(L, cw, ch) { var k = Math.min(cw / L.w, ch / L.h); return { k: k, ox: (cw - L.w * k) / 2, oy: (ch - L.h * k) / 2 }; }
function camStanza(L, r, cw, ch) { var k = Math.min(cw / (r[4] + 6), ch / (r[5] + 5)); return { k: k, ox: cw / 2 - (r[2] + r[4] / 2) * k, oy: ch / 2 - (r[3] + r[5] / 2) * k }; }
function camMix(a, b, u) { u = u < 0 ? 0 : u > 1 ? 1 : u; u = 1 - Math.pow(1 - u, 3); return { k: a.k + (b.k - a.k) * u, ox: a.ox + (b.ox - a.ox) * u, oy: a.oy + (b.oy - a.oy) * u }; }
// ── le strade: dalla sedia alla porta, lungo il corridoio, su per la spina se serve
function lungh(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return s; }
function puntoA(pts, d) { for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); if (d <= l) { var u = l ? d / l : 0; return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * u, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u, dx: pts[i].x - pts[i - 1].x }; } d -= l; } var e = pts[pts.length - 1]; return { x: e.x, y: e.y, dx: 0 }; }
// ── pezzi del disegno, in quadretti
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function presente(c) { return c === 'L' || c === 'S' || c === 'C' || c === 'E'; }
function sedieAttesa(L) { var b = stanzaTipo(L, 'n'); if (!b) return []; var y = b[3] + b[5] + 0.62; return [0, 1, 2].map(function (i) { return [b[7] + 1.75 + i * 1.3, y]; }); }
function inAttesa(L, o) { return Object.keys(L.p).filter(function (n) { return statoDi(n, o) === 'A'; }).slice(0, 3); }
function doveSta(L, nm, o) { var p = L.p[nm]; if (!p) return null; var k = o && o.posto && o.posto[nm]; if (k) { var ii = chiAlPosto(L, o, k).indexOf(nm), q = postiSpeciali(L)[k][ii]; if (q) return [q[0], q[1] + 0.2]; } if (statoDi(nm, o) === 'A') { var i = inAttesa(L, o).indexOf(nm), s = sedieAttesa(L)[i]; if (s) return [s[0], s[1] + 0.2]; } return [p[0], p[1]]; }
function settimana(r) { var n = 0; r[8].forEach(function (m) { var h = UFF.H && UFF.H[m]; if (h) for (var i = h.length - 7; i < h.length; i++) n += h[i] || 0; }); return n; }
function serieStanza(r, giorni) { var s = []; for (var i = 0; i < giorni; i++) s.push(0); r[8].forEach(function (m) { var h = UFF.H && UFF.H[m]; if (h) for (var i = 0; i < giorni; i++) s[i] += h[h.length - giorni + i] || 0; }); return s; }
function statoMacchina(o) { var w = o && o.wk !== undefined && o.wk !== null ? o.wk : (UFF.wk ? UFF.wk.vivo : null); return w === true ? 'ok' : w === false ? 'ferma' : 'ignoto'; }
var MACCHINA = { ok: '#7bd389', ignoto: '#f0b04f', ferma: '#ef6b7d' };
var MACCHINA_TESTO = { ok: 'la macchina gira', ignoto: 'battito non letto', ferma: 'la macchina è ferma' };
function cieloGr(g, y0, y1, cielo) { var gr = g.createLinearGradient(0, y0, 0, y1); if (cielo === 'notte') { gr.addColorStop(0, '#0f1736'); gr.addColorStop(1, '#22305e'); } else if (cielo === 'tramonto') { gr.addColorStop(0, '#f2a65a'); gr.addColorStop(1, '#f6d6a8'); } else { gr.addColorStop(0, '#8ec5ea'); gr.addColorStop(1, '#dff0fa'); } return gr; }
function pianta(g, x, y, s) {
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x, y + 0.1 * s, 0.5 * s, 0.18 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#b5653f'; rr(g, x - 0.38 * s, y - 0.55 * s, 0.76 * s, 0.62 * s, 0.12 * s); g.fill(); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x - 0.38 * s, y - 0.55 * s, 0.76 * s, 0.1 * s);
  [['#4f7d3f', -0.35, -1.0, 0.42], ['#6a9a4f', 0.2, -1.2, 0.45], ['#86b562', -0.05, -1.55, 0.38], ['#5b8c47', 0.35, -0.85, 0.3]].forEach(function (f) { g.fillStyle = f[0]; g.beginPath(); g.arc(x + f[1] * s, y + f[2] * s, f[3] * s, 0, 7); g.fill(); });
}
function sediaVuota(g, x, y, ang, colore) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.strokeStyle = '#2a2724'; g.lineWidth = 0.09; for (var i = 0; i < 5; i++) { var a = i * 1.2566 + 0.3; g.beginPath(); g.moveTo(0, 0.2); g.lineTo(Math.cos(a) * 0.48, 0.2 + Math.sin(a) * 0.4); g.stroke(); g.fillStyle = '#1d1b19'; g.beginPath(); g.arc(Math.cos(a) * 0.48, 0.2 + Math.sin(a) * 0.4, 0.07, 0, 7); g.fill(); }
  g.fillStyle = colore || '#3b3733'; rr(g, -0.46, -0.3, 0.92, 0.8, 0.22); g.fill(); g.fillStyle = 'rgba(255,255,255,0.07)'; rr(g, -0.36, -0.2, 0.72, 0.55, 0.18); g.fill();
  g.fillStyle = '#2a2724'; rr(g, -0.5, 0.42, 1.0, 0.3, 0.12); g.fill();
  g.restore();
}
function disegnaPavimento(g, r, fx, fy, fw, fh, o, frac, px) {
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
function lavagna(g, r, x, y, w) {
  g.fillStyle = '#b9bcc0'; g.fillRect(x - 0.1, y - 0.1, w + 0.2, 1.62); g.fillStyle = '#fbfbf8'; g.fillRect(x, y, w, 1.42);
  g.fillStyle = '#9da1a6'; g.fillRect(x + 0.2, y + 1.42, w - 0.4, 0.14);
  var seme = hh(r[0]); g.lineWidth = 0.06; g.strokeStyle = '#3d5a80'; g.beginPath(); g.moveTo(x + 0.3, y + 0.35); g.bezierCurveTo(x + 0.9, y + 0.2, x + 1.2, y + 0.5, x + 1.9, y + 0.32); g.stroke();
  g.strokeStyle = '#c8553d'; g.beginPath(); g.moveTo(x + 0.3, y + 0.75); g.lineTo(x + 1.5 + (seme % 5) * 0.1, y + 0.75); g.stroke(); g.beginPath(); g.moveTo(x + 0.3, y + 1.05); g.lineTo(x + 1.1, y + 1.05); g.stroke();
  var n = Math.min(settimana(r), 18), col = ['#f9e27a', '#f7a8b8', '#9fd9c4', '#a8c8f7'], x0 = x + 2.2, cols = Math.max(1, Math.floor((w - 2.4) / 0.48));
  for (var i = 0; i < n; i++) { g.fillStyle = col[(i + seme) % 4]; g.fillRect(x0 + (i % cols) * 0.48, y + 0.12 + Math.floor(i / cols) * 0.42, 0.38, 0.34); }
}
function televisore(g, r, x, y, w, serie, cielo) {
  g.fillStyle = '#121316'; rr(g, x - 0.1, y - 0.1, w + 0.2, 1.62, 0.08); g.fill(); g.fillStyle = cielo === 'notte' ? '#16233f' : '#1b2a45'; g.fillRect(x, y, w, 1.42);
  var mx = Math.max.apply(null, serie.concat([1])), bw = (w - 0.4) / serie.length;
  for (var i = 0; i < serie.length; i++) { var hgt = serie[i] / mx * 1.0; g.fillStyle = i >= serie.length - 7 ? '#e9a084' : '#7b95ff'; g.fillRect(x + 0.2 + i * bw, y + 1.22 - hgt, Math.max(0.04, bw * 0.7), Math.max(0.03, hgt)); }
}
function quadro(g, x, y, tinta, seme) {
  g.fillStyle = '#3a2f28'; g.fillRect(x, y, 1.3, 1.0); g.fillStyle = '#f2ebe0'; g.fillRect(x + 0.1, y + 0.1, 1.1, 0.8);
  g.fillStyle = 'hsl(' + tinta + ',35%,55%)'; g.beginPath(); g.moveTo(x + 0.15, y + 0.85); g.lineTo(x + 0.55, y + 0.35 + (seme % 3) * 0.08); g.lineTo(x + 0.8, y + 0.6); g.lineTo(x + 1.15, y + 0.4); g.lineTo(x + 1.15, y + 0.85); g.closePath(); g.fill();
  g.fillStyle = '#f0b04f'; g.beginPath(); g.arc(x + 0.85, y + 0.3, 0.1, 0, 7); g.fill();
}
function quadranteOrologio(g, x, y, ro) { g.fillStyle = '#3a2f28'; g.beginPath(); g.arc(x, y, ro + 0.08, 0, 7); g.fill(); g.fillStyle = '#fbf8f2'; g.beginPath(); g.arc(x, y, ro, 0, 7); g.fill(); g.fillStyle = '#5a4a3f'; for (var i = 0; i < 12; i++) { var a = i / 12 * 6.2832; g.fillRect(x + Math.cos(a) * ro * 0.8 - 0.025, y + Math.sin(a) * ro * 0.8 - 0.025, 0.05, 0.05); } }
function finestre(g, fx, y, fw, T, fy, cielo, seme, da) {
  var nw = Math.max(1, Math.floor((fw - da) / 3.4));
  for (var wi = 0; wi < nw; wi++) {
    var wx = fx + fw - 1.2 - (wi + 1) * 3.4 + 0.6, wy = y + T + 0.32;
    g.fillStyle = '#f7f1e6'; g.fillRect(wx - 0.12, wy - 0.12, 2.64, 1.34); g.fillStyle = cieloGr(g, wy, wy + 1.1, cielo); g.fillRect(wx, wy, 2.4, 1.1);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(wx + 1.17, wy, 0.06, 1.1);
    if (cielo === 'notte') { g.fillStyle = '#fff'; g.fillRect(wx + 0.4 + (seme % 7) * 0.2, wy + 0.25, 0.08, 0.08); g.fillRect(wx + 1.6, wy + 0.6 + (seme % 3) * 0.1, 0.06, 0.06); g.fillStyle = 'rgba(200,190,170,0.5)'; for (var b = 0; b < 4; b++) g.fillRect(wx, wy + b * 0.28, 2.4, 0.05); }
    else { g.fillStyle = cielo === 'tramonto' ? 'rgba(255,190,120,0.13)' : 'rgba(255,250,225,0.14)'; g.beginPath(); g.moveTo(wx, fy); g.lineTo(wx + 2.4, fy); g.lineTo(wx + 3.6, fy + 3.4); g.lineTo(wx + 1.2, fy + 3.4); g.closePath(); g.fill(); }
  }
}
// ── una stanza vera: pavimento, parete di fondo con quello che ci sta appeso, porta, arredi del suo uso
// ── una postazione: pannello, piano, schermi, tastiera, tazza; la sedia; e la persona solo se c'è davvero
function disegnaPostazione(g, nm, p, c, cielo) {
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
  mon.forEach(function (mx) {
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
function disegnaSeduto(g, nm, sx, sy, c, notte) {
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
function disegnaInAttesa(g, nm, x, y) {
  var hs = hh(nm), pel = PELLE[(hs >> 3) % PELLE.length];
  g.fillStyle = 'rgba(240,176,79,0.45)'; g.beginPath(); g.ellipse(x, y + 0.2, 0.8, 0.32, 0, 0, 7); g.fill();
  g.fillStyle = '#2f3442'; g.fillRect(x - 0.24, y - 0.05, 0.2, 0.42); g.fillRect(x + 0.04, y - 0.05, 0.2, 0.42); g.fillStyle = '#1d1b19'; g.fillRect(x - 0.26, y + 0.33, 0.24, 0.1); g.fillRect(x + 0.02, y + 0.33, 0.24, 0.1);
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, x - 0.36, y - 0.82, 0.72, 0.8, 0.22); g.fill();
  g.fillStyle = '#e8d3a8'; g.fillRect(x - 0.3, y - 0.32, 0.6, 0.38); g.fillStyle = '#f0b04f'; g.fillRect(x - 0.3, y - 0.32, 0.6, 0.07);
  g.fillStyle = pel; g.beginPath(); g.arc(x, y - 1.12, 0.32, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(x, y - 1.2, 0.33, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = '#2b1d14'; g.fillRect(x - 0.13, y - 1.12, 0.06, 0.07); g.fillRect(x + 0.07, y - 1.12, 0.06, 0.07);
}
function disegnaInPiedi(g, nm, x, y, t, cammina, dir) {
  var hs = hh(nm), ph = cammina ? Math.sin(t * 14) : 0;
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x, y, 0.42, 0.16, 0, 0, 7); g.fill();
  g.fillStyle = '#2f3442'; g.fillRect(x - 0.2, y - 0.5 + Math.max(0, ph) * 0.1, 0.17, 0.5 - Math.max(0, ph) * 0.1); g.fillRect(x + 0.03, y - 0.5 + Math.max(0, -ph) * 0.1, 0.17, 0.5 - Math.max(0, -ph) * 0.1);
  g.fillStyle = MAGLIA[hs % MAGLIA.length]; rr(g, x - 0.33, y - 1.12, 0.66, 0.66, 0.18); g.fill();
  g.fillRect(x - 0.43, y - 1.05 + ph * 0.06, 0.12, 0.45); g.fillRect(x + 0.31, y - 1.05 - ph * 0.06, 0.12, 0.45);
  var pel = PELLE[(hs >> 3) % PELLE.length]; g.fillStyle = pel; g.beginPath(); g.arc(x, y - 1.4, 0.31, 0, 7); g.fill();
  g.fillStyle = CAPELLI[(hs >> 6) % CAPELLI.length]; g.beginPath(); g.arc(x, y - 1.47, 0.32, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = '#2b1d14'; var ex = dir > 0 ? 0.07 : dir < 0 ? -0.07 : 0; g.fillRect(x - 0.12 + ex, y - 1.42, 0.06, 0.07); g.fillRect(x + 0.07 + ex, y - 1.42, 0.06, 0.07);
}
// ── l'edificio: muri esterni con le finestre, pavimento dei corridoi, marciapiede davanti all'ingresso
function uscita(g, x, y) { g.fillStyle = '#1f8a4c'; g.fillRect(x - 0.6, y - 0.2, 1.2, 0.4); g.fillStyle = '#e8fff0'; g.font = '700 0.24px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('USCITA', x, y + 0.01); }
// ── i nomi corti per le targhe strette: senza «Squadra», la parte prima della virgola, la prima parola se non la usa nessun altro
function nomiCorti(L, lab) {
  var su = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }, base = su(lab.replace(/^(Squadra|La|Il|Lo) /, '')), prima = base.split(/\s*[,&]\s*/)[0].trim(), parola = prima.split(' ')[0];
  if (!L._pw) { L._pw = {}; L.r.forEach(function (r) { var p = su(r[0].replace(/^(Squadra|La|Il|Lo) /, '')).split(/[\s,&]+/)[0]; L._pw[p] = (L._pw[p] || 0) + 1; }); }
  var c = [base, prima]; if (parola.length >= 4 && L._pw[parola] === 1) c.push(parola); c.push(parola.length >= 4 && L._pw[parola] === 1 ? parola : prima); return c;
}
// ── la parte ferma: si ridisegna solo quando cambia qualcosa (stati, filtro, ricerca, luce, telecamera)
// ── la parte viva: sopra la ferma, 9 volte al secondo (o a ogni fotogramma se qualcuno cammina)
var PAV = { n: '#b98a5e', d: '#c9a37b', v: '#b9ab97', m: '#5d6470', x: '#9aa0a6', b: '#e9ecee' };
function chiusa(t) { return 'ndmvxb'.indexOf(t) >= 0; }
// ── le stanze chiuse, lungo le finestre: muri veri, parete di vetro verso il corridoio, porta di vetro
function disegnaStanza(g, L, r, o, px, cielo) {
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
    var nr = Math.max(2, Math.floor((fw - 6.2) / 1.7)), led = [];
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
function disegnaZona(g, L, r, o, px, cielo, ost) {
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
function tavolino(g, x, y, rad, ost) { sediaVuota(g, x - rad - 0.35, y, 1.57); sediaVuota(g, x + rad + 0.35, y, -1.57); sediaVuota(g, x, y + rad + 0.2, 0); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + 0.12, y + 0.25, rad, 0, 7); g.fill(); g.fillStyle = '#f2ebe0'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); if (ost) ost.push([x - rad, y - rad, rad * 2, rad * 2]); }
function divano(g, x, y, w, col, ost) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 0.2, y + 0.3, w, 1.3); g.fillStyle = col; rr(g, x, y, w, 0.55, 0.2); g.fill(); rr(g, x - 0.1, y, 0.5, 1.4, 0.2); g.fill(); rr(g, x + w - 0.4, y, 0.5, 1.4, 0.2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; for (var i = 0; i < 2; i++) { rr(g, x + 0.45 + i * (w - 0.9) / 2, y + 0.55, (w - 0.9) / 2 - 0.08, 0.8, 0.15); g.fill(); } if (ost) ost.push([x - 0.1, y, w + 0.2, 1.4]); }
// ── gli alberi veri dentro l'ufficio: vaso tondo e chioma vista dall'alto
function albero(g, x, y, R, ost) {
  var s = hh('a' + Math.round(x * 10) + ',' + Math.round(y * 10)), V = ['#3f6b3a', '#4f7d44', '#5f9150', '#6fa35c'];
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(x + R * 0.25, y + R * 0.35, R * 1.05, R * 0.8, 0, 0, 7); g.fill();
  g.fillStyle = '#8f887d'; g.beginPath(); g.arc(x, y + R * 0.15, R * 0.5, 0, 7); g.fill(); g.fillStyle = '#6e5a46'; g.beginPath(); g.arc(x, y + R * 0.15, R * 0.4, 0, 7); g.fill();
  for (var i = 0; i < 7; i++) { var a = ((s >>> (i * 3)) % 628) / 100, dd = R * (0.22 + ((s >>> i) % 5) * 0.08); g.fillStyle = V[i % 4]; g.beginPath(); g.arc(x + Math.cos(a) * dd, y - R * 0.25 + Math.sin(a) * dd * 0.8, R * (0.48 + ((s >>> (i + 2)) % 4) * 0.06), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,230,0.18)'; g.beginPath(); g.arc(x - R * 0.3, y - R * 0.55, R * 0.35, 0, 7); g.fill();
  if (ost) ost.push([x - R * 0.45, y - R * 0.3, R * 0.9, R * 0.9]);
}
// ── il muro verde: piante vere appese alla parete
function muroVerde(g, x, y, w, h, seme) {
  if (w < 0.6) return; var V = ['#3f6b3a', '#4f7d44', '#5f9150', '#6fa35c', '#86b562', '#355e33'];
  g.fillStyle = '#2f4a2c'; g.fillRect(x, y, w, h);
  for (var yy = y + 0.18; yy < y + h - 0.1; yy += 0.32) for (var xx = x + 0.18; xx < x + w - 0.1; xx += 0.32) { var s = hh(seme + ':' + Math.round(xx * 10) + ':' + Math.round(yy * 10)); g.fillStyle = V[s % 6]; g.beginPath(); g.arc(xx + (s % 7) * 0.02, yy + ((s >>> 3) % 7) * 0.02, 0.19 + (s % 3) * 0.03, 0, 7); g.fill(); }
}
// ── lo schermo grande della piazza: i lavori chiusi da tutta la squadra, giorno per giorno, negli ultimi 30 giorni
function schermone(g, x, y, w, h, serie, cielo) {
  g.fillStyle = '#0d0e11'; rr(g, x - 0.15, y - 0.12, w + 0.3, h + 0.24, 0.12); g.fill();
  g.fillStyle = cielo === 'notte' ? '#132036' : '#18263f'; g.fillRect(x, y, w, h);
  var mx = Math.max.apply(null, serie.concat([1])), bw = (w - 0.6) / Math.max(1, serie.length);
  for (var i = 0; i < serie.length; i++) { var hg = serie[i] / mx * (h - 0.45); g.fillStyle = i >= serie.length - 7 ? '#e9a084' : '#7b95ff'; g.fillRect(x + 0.3 + i * bw, y + h - 0.2 - hg, Math.max(0.05, bw * 0.72), Math.max(0.04, hg)); }
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, y, w, h * 0.32);
}
// ── i posti dove si va quando succede qualcosa di vero: caffè (ha appena consegnato), riunione (si passano un lavoro),
//    cabina (ha pronto un messaggio per fuori), ingresso (il primo lavoro della sua vita). Calcolati una volta sola.
function postiSpeciali(L) {
  if (L._ps) return L._ps; var ps = { K: [], R: [], T: [], I: [] }, z = stanzaTipo(L, 'z'), p = stanzaTipo(L, 'p'), lb = L.lobby, i;
  var m = L.r.filter(function (r) { return r[1] === 'm'; }).sort(function (a, b) { return b[4] - a[4]; })[0];
  if (z) { var fy = z[3] + 2.45, by = fy + 1.2, bh = Math.min(7.2, z[3] + z[5] - 2.2 - by); for (i = 0; i < Math.floor(bh / 1.4); i++) ps.K.push([z[2] + 0.9 + 2.3, by + 0.8 + i * 1.4]); }
  if (m) { var T = 0.35, fx = m[2] + T, fw = m[4] - 2 * T, fy2 = m[3] + T + 2.1, fh = m[5] - T - 2.1 - T, mcx = fx + fw / 2, mcy = fy2 + fh / 2 + 0.1, tw2 = fw * 0.58, th2 = Math.min(3.0, fh * 0.36), ns2 = Math.max(2, Math.floor(tw2 / 1.35));
    for (i = 0; i < ns2; i++) ps.R.push([mcx - tw2 / 2 + (i + 0.5) * tw2 / ns2, mcy + th2 / 2 + 0.25]); }
  if (p) { for (i = 0; i < 3; i++) ps.T.push([p[2] + 1.8, p[3] + 3.9 + i * 2.85]); }
  if (lb) { var mx = lb[0] + lb[2] / 2, rcx = lb[0] + 1.2 + Math.min(6.2, mx - 4.2 - lb[0]) / 2, ry0 = lb[1] + lb[3] * 0.5, dw = Math.min(4.6, lb[0] + lb[2] - mx - 4.0); ps.I.push([rcx - 0.65, ry0 + 2.6], [rcx + 0.65, ry0 + 2.6], [mx + 3.0 + dw * 0.28, ry0 + 0.5], [mx + 3.0 + dw * 0.72, ry0 + 0.5]); }
  return (L._ps = ps);
}
function alPosto(L, o, nm) { var k = o && o.posto && o.posto[nm]; return !!k && chiAlPosto(L, o, k).indexOf(nm) >= 0; }
var DOVE_POSTO = { K: 'al caffè: ha consegnato da poco', R: 'in sala riunioni: si passano un lavoro', T: 'in cabina: ha un messaggio pronto per fuori', I: 'all\'ingresso: il suo primo lavoro' };
function chiAlPosto(L, o, k) { var p = o && o.posto; if (!p) return []; return Object.keys(p).filter(function (n) { return p[n] === k && L.p[n]; }).slice(0, postiSpeciali(L)[k].length); }
// ── la piazza: gradinata che scende verso lo schermo grande, bancone del caffè, muro verde, albero vero
function disegnaPiazza(g, L, r, o, px, cielo, ost) {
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
  postiSpeciali(L).K.forEach(function (q) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(q[0] + 0.08, q[1] + 0.12, 0.34, 0, 7); g.fill(); g.fillStyle = '#2a2724'; g.beginPath(); g.arc(q[0], q[1], 0.34, 0, 7); g.fill(); g.fillStyle = '#b5653f'; g.beginPath(); g.arc(q[0], q[1] - 0.03, 0.25, 0, 7); g.fill(); });
  if (ost) ost.push([bx, by, 1.6, bh]);
  var dx = x + w - gx - gw, ax = gx + gw + dx / 2;
  albero(g, ax, fy + 3.3, Math.min(2.3, dx / 2 - 0.3), ost);
  tavolino(g, ax, y + h - 3.3, 0.6, ost);
  return { sv: 0, tot: 0 };
}
// ── la biblioteca: si lavora in silenzio; scaffali bassi, tavoli lunghi con le lampade verdi, poltrone alla finestra
function libri(g, x, y, w, h, seme) {
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 0.15, y + 0.2, w, h); g.fillStyle = '#5b3f2c'; g.fillRect(x, y, w, h);
  var vert = h > w, n = Math.floor((vert ? h : w) / 0.26);
  for (var i = 0; i < n; i++) { var s = hh(seme + ':' + i); if (s % 9 === 0) continue; g.fillStyle = ['#c8553d', '#3d5a80', '#d4a24c', '#588157', '#e9dcc6', '#6d597a', '#9c6644'][s % 7]; if (vert) g.fillRect(x + 0.12 + (s % 3) * 0.04, y + 0.06 + i * 0.26, w - 0.24 - (s % 3) * 0.08, 0.2); else g.fillRect(x + 0.06 + i * 0.26, y + 0.12 + (s % 3) * 0.04, 0.2, h - 0.24 - (s % 3) * 0.08); }
}
function disegnaBiblioteca(g, L, r, o, px, cielo, ost) {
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
  if (h > 10.5 && w > 9) { [[x + 1.4, y + h - 1.5], [x + 3.4, y + h - 1.5]].forEach(function (a) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(a[0] - 0.55, a[1] - 0.4, 1.3, 1.2); g.fillStyle = '#a65d40'; rr(g, a[0] - 0.65, a[1] - 0.55, 1.3, 1.2, 0.3); g.fill(); g.fillStyle = '#8a4a32'; rr(g, a[0] - 0.65, a[1] - 0.55, 1.3, 0.35, 0.15); g.fill(); }); }
  pianta(g, x + w - 1.9, y + h - 0.6, 1.0);
  return { sv: 0, tot: 0 };
}
// ── la zona relax: parquet, divani su un tappeto, ping-pong, pouf vicino alle finestre
function disegnaRelax(g, L, r, o, px, cielo, ost) {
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
function disegnaCabine(g, L, r, o, px, cielo, ost) {
  var x = r[2], y = r[3], w = r[4], h = r[5], T = 0.35, PA = 2.1, ey = y + T, i;
  g.fillStyle = '#cfc8bc'; g.fillRect(x, y, w, h);
  g.fillStyle = '#2d241f'; g.fillRect(x, y, w, T); g.fillRect(x + w - T, y, T, h);
  g.fillStyle = '#e4e0d8'; g.fillRect(x, ey, w - T, PA);
  var nl = Math.max(2, Math.floor((w - T - 0.6) / 0.9));
  for (i = 0; i < nl; i++) for (var rI = 0; rI < 2; rI++) { var lx = x + 0.3 + i * 0.9, ly = ey + 0.15 + rI * 0.9; g.fillStyle = (i + rI) % 5 === 2 ? '#d4a24c' : (i + rI) % 5 === 4 ? '#3d5a80' : '#b9bec3'; g.fillRect(lx, ly, 0.82, 0.82); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(lx + 0.62, ly + 0.36, 0.08, 0.14); }
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, ey + PA, w - T, 0.3);
  if (ost) ost.push([x, y, w, PA + T + 0.2], [x + w - T, y, T, h]);
  postiSpeciali(L).T.forEach(function (q, k) {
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
function cabinaSola(g, bx, by, ost) {
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx + 0.2, by + 0.3, 2.4, 2.4); g.fillStyle = '#8d959c'; g.fillRect(bx, by, 2.4, 2.4); g.fillStyle = '#e4e6ea'; g.fillRect(bx + 0.12, by + 0.12, 2.16, 2.16);
  g.fillStyle = '#d9cdb8'; g.fillRect(bx + 0.25, by + 0.25, 1.9, 0.5); g.fillStyle = '#3b3733'; g.beginPath(); g.arc(bx + 1.2, by + 1.3, 0.34, 0, 7); g.fill();
  g.fillStyle = 'rgba(178,214,236,0.75)'; g.fillRect(bx, by + 2.24, 2.4, 0.16); if (ost) ost.push([bx, by, 2.4, 2.4]);
}
function disegnaAngolo(g, a, i, ost) {
  var cx = a[0] + a[2] / 2, cy = a[1] + a[3] / 2, v = i % 4;
  if (v === 0) { tavolino(g, cx, cy - 0.3, 0.75, ost); pianta(g, cx + 2.4, cy + 0.6, 0.8); }
  else if (v === 1) { divano(g, cx - 1.8, cy - 1.2, 3.6, '#6d597a', ost); g.fillStyle = '#d9c3a5'; rr(g, cx - 0.8, cy + 0.5, 1.6, 0.9, 0.15); g.fill(); if (ost) ost.push([cx - 0.8, cy + 0.5, 1.6, 0.9]); pianta(g, cx + 2.6, cy + 0.6, 0.8); }
  else if (v === 2) { if (a[2] >= 5.6) { cabinaSola(g, cx - 2.6, cy - 1.3, ost); cabinaSola(g, cx + 0.2, cy - 1.3, ost); } else cabinaSola(g, cx - 1.2, cy - 1.3, ost); }
  else if (a[2] < 5.8) { pianta(g, cx - 1.2, cy + 0.6, 1.0); pianta(g, cx + 0.2, cy + 0.9, 1.15); if (ost) ost.push([cx - 1.7, cy - 0.2, 2.6, 1.2]); }
  else { var kx = cx - 2.65, ky = cy - 0.9; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(kx + 0.2, ky + 1.0, 4.0, 0.3); g.fillStyle = '#7a5a44'; g.fillRect(kx, ky + 0.8, 4.0, 0.35); g.fillStyle = '#e1dbd1'; g.fillRect(kx, ky, 4.0, 0.8);
    g.fillStyle = '#b8bec4'; rr(g, kx + 0.3, ky + 0.12, 0.9, 0.55, 0.1); g.fill(); g.fillStyle = '#1d1b19'; rr(g, kx + 1.6, ky - 0.2, 0.7, 0.85, 0.06); g.fill(); g.fillStyle = '#c8553d'; g.beginPath(); g.arc(kx + 3.2, ky + 0.4, 0.28, 0, 7); g.fill(); g.fillStyle = '#86b562'; g.beginPath(); g.arc(kx + 3.1, ky + 0.36, 0.12, 0, 7); g.fill();
    g.fillStyle = '#d4d8dc'; g.fillRect(kx + 4.2, ky - 0.6, 1.1, 1.9); g.fillStyle = '#b8bec4'; g.fillRect(kx + 4.2, ky + 0.5, 1.1, 0.06); if (ost) ost.push([kx, ky - 0.6, 5.3, 1.9]); }
}
// ── l'ingresso: porta di vetro sulla strada, muro del nome con la reception, attesa, e la via dritta che sale alla piazza
function disegnaIngresso(g, L, o, px, ost) {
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
function disegnaVie(g, L, o, px) {
  (L.vie || []).forEach(function (v) {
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
function disegnaArredoVie(g, L, o, px, ost) {
  var W = L.w, b = stanzaTipo(L, 'n'), d = stanzaTipo(L, 'd'), v = stanzaTipo(L, 'v'), z = stanzaTipo(L, 'z'), vm = null, libero = [], lb = L.lobby;
  (L.vie || []).forEach(function (q) { if (q[4] === 'm' && q[2] > q[3]) vm = q; else if (q[4] === 'v' && q[3] > q[2] + 2) libero.push([q[0] - 1, q[0] + q[2] + 1]); });
  L.r.forEach(function (r) { if (chiusa(r[1])) libero.push([r[7] - 2.4, r[7] + 2.4]); });
  if (b) libero.push([b[7], b[7] + 6.4]); if (d) libero.push([d[7], d[7] + 3.8]); if (v) libero.push([v[7], v[7] + 3.6]); if (z) libero.push([z[2] - 0.6, z[2] + z[4] + 0.6]); if (lb) libero.push([lb[0] + lb[2] / 2 - 3.4, lb[0] + lb[2] / 2 + 3.4]);
  var ok = function (x, r0) { return !libero.some(function (q) { return x + r0 > q[0] && x - r0 < q[1]; }); };
  var lx0 = lb ? lb[0] + lb[2] / 2 : -99; if (vm) for (var x = 4.5; x < W - 3; x += 7.5) if (Math.abs(x - lx0) > 4.2) albero(g, x, vm[1] + vm[3] - 1.3, 1.2, ost);
  L.cy.forEach(function (cy, i) {
    [0.5, W - 0.5].forEach(function (ex) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(ex, cy + 0.55, 0.25, 0.1, 0, 0, 7); g.fill(); g.fillStyle = '#c8303a'; rr(g, ex - 0.17, cy - 0.2, 0.34, 0.78, 0.12); g.fill(); g.fillStyle = '#1d1b19'; g.fillRect(ex - 0.06, cy - 0.32, 0.12, 0.16); });
    if (vm && Math.abs(cy - (vm[1] + vm[3] / 2)) < 0.1) return;
    for (var x2 = 8; x2 < W - 5; x2 += 13) { var vx = lb && Math.abs(x2 - (lb[0] + lb[2] / 2)) < 3.4; if (!vx && !libero.some(function (q) { return x2 + 0.6 > q[0] && x2 - 0.6 < q[1] && q[1] - q[0] < 6; })) pianta(g, x2, cy + 0.5, 0.8); }
  });
  sedieAttesa(L).forEach(function (s) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(s[0] - 0.4, s[1] + 0.45, 0.9, 0.15); g.fillStyle = '#2a2724'; rr(g, s[0] - 0.46, s[1] - 0.45, 0.92, 0.38, 0.12); g.fill(); g.fillStyle = '#5b4a3f'; rr(g, s[0] - 0.42, s[1] - 0.12, 0.84, 0.62, 0.15); g.fill(); });
  if (b) { var tx = b[7] + 5.35, ty = b[3] + b[5] + 0.62; g.fillStyle = '#7d5638'; g.beginPath(); g.arc(tx, ty, 0.36, 0, 7); g.fill(); g.fillStyle = '#86b562'; g.beginPath(); g.arc(tx, ty - 0.12, 0.2, 0, 7); g.fill(); }
  if (d) { var wx = d[7] + 2.6, wy = d[3] + d[5] + 0.6; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(wx - 0.3, wy + 0.5, 0.75, 0.15); g.fillStyle = '#e9ecee'; rr(g, wx - 0.32, wy - 0.3, 0.64, 0.85, 0.08); g.fill(); g.fillStyle = 'rgba(130,190,230,0.9)'; rr(g, wx - 0.24, wy - 0.95, 0.48, 0.7, 0.2); g.fill(); }
  if (v) { var px0 = v[7] + 2.4, py0 = v[3] + v[5] + 0.55; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px0 - 0.6, py0 + 0.55, 1.4, 0.18); g.fillStyle = '#d4d8dc'; g.fillRect(px0 - 0.7, py0 - 0.35, 1.4, 0.7); g.fillStyle = '#9aa0a6'; g.fillRect(px0 - 0.7, py0 + 0.35, 1.4, 0.3); g.fillStyle = '#2b2f36'; g.fillRect(px0 - 0.5, py0 - 0.25, 0.6, 0.18); g.fillStyle = '#fbf8f2'; g.fillRect(px0 - 0.45, py0 - 0.55, 0.9, 0.25); }
}
// ── l'edificio: muri, finestre su tutti e quattro i lati, la luce che entra
function disegnaEdificio(g, L, o, px) {
  var W = L.w, H = L.h, cielo = o.cielo, x, y, lb = L.lobby, cie = cielo === 'notte' ? '#2a3a66' : cielo === 'tramonto' ? '#f2c08a' : '#a8d4ef';
  g.fillStyle = '#26211d'; g.fillRect(-0.6, H + 0.6, W + 1.2, 2.8); g.fillStyle = '#332d28'; for (x = -0.6; x < W + 0.6; x += 1.5) g.fillRect(x, H + 0.6, 2 * px, 2.8);
  g.fillStyle = 'rgba(0,0,0,0.5)'; rr(g, -0.4, 0.3, W + 0.8, H + 0.8, 0.8); g.fill();
  g.fillStyle = '#2a221d'; rr(g, -0.6, -0.6, W + 1.2, H + 1.2, 0.6); g.fill(); g.fillStyle = '#3d322b'; g.fillRect(-0.6, -0.6, W + 1.2, 0.14);
  g.fillStyle = '#c4bbad'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(60,45,30,0.08)'; for (x = 0; x < W; x += 1.5) g.fillRect(x, 0, px, H); for (y = 0; y < H; y += 1.5) g.fillRect(0, y, W, px);
  g.fillStyle = 'rgba(80,60,40,0.07)'; for (var yy = 1.5; yy < H; yy += 3) for (var xx = 1.5 + ((yy - 1.5) / 3 % 2) * 1.5; xx < W; xx += 3) g.fillRect(xx - px, yy - px, 2 * px, 2 * px);
  var luce = cielo === 'tramonto' ? 'rgba(255,190,120,0.12)' : 'rgba(255,250,225,0.12)';
  for (var wy = 1.5; wy + 2.4 < H - 0.5; wy += 3.4) [[-0.5, 1], [W + 0.1, -1]].forEach(function (s) {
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
// ── chi è andato in un posto per una cosa vera: caffè con la tazza, riunione col blocco, cabina col telefono, ingresso col badge
function disegnaOspite(g, nm, x, y, k) {
  var hs = hh(nm), pel = PELLE[(hs >> 3) % PELLE.length], alone = { K: 'rgba(108,193,122,0.45)', R: 'rgba(123,149,255,0.42)', T: 'rgba(233,160,132,0.45)', I: 'rgba(242,193,78,0.45)' }[k] || 'rgba(255,255,255,0.3)';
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
function disegnaScrivaniaFronte(g, nm, p, c) {
  var dx = p[2], yc = p[3], dw = p[4], cx = dx + dw / 2, hs = hh(nm), top = yc - 1.14, doppio = hs % 10 < 3;
  g.fillStyle = '#d0a477'; g.fillRect(dx, top, dw, 1.14); g.fillStyle = '#e3bd92'; g.fillRect(dx, top, dw, 0.08); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(dx + dw - 0.04, top, 0.04, 1.14);
  if (c === 'M') { g.fillStyle = '#b88a57'; rr(g, cx - 0.6, top + 0.1, 1.15, 0.8, 0.05); g.fill(); g.fillStyle = '#e2c79a'; g.fillRect(cx - 0.6, top + 0.26, 1.15, 0.1); g.fillRect(cx - 0.08, top + 0.1, 0.1, 0.5); }
  else {
    g.fillStyle = '#e9e4dc'; g.fillRect(cx - 0.5, top + 0.18, 1.0, 0.2); g.fillStyle = '#e9e4dc'; rr(g, cx + 0.62, top + 0.16, 0.16, 0.24, 0.07); g.fill();
    if (hs % 3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(dx + 0.36, top + 0.4, 0.14, 0, 7); g.fill(); g.fillStyle = c === 'D' ? '#8a7a6a' : '#6b4a35'; g.beginPath(); g.arc(dx + 0.36, top + 0.4, 0.08, 0, 7); g.fill(); }
    g.fillStyle = '#f6f1e8'; g.fillRect(dx + dw - 0.75, top + 0.2, 0.55, 0.45);
    if (hs % 5 === 1) { g.fillStyle = '#b5653f'; g.fillRect(dx + 0.12, top + 0.62, 0.22, 0.2); g.fillStyle = '#6a9a4f'; g.beginPath(); g.arc(dx + 0.23, top + 0.56, 0.14, 0, 7); g.fill(); }
    (doppio ? [cx - 0.64, cx + 0.64] : [cx]).forEach(function (mx) { g.fillStyle = '#2a2a2e'; rr(g, mx - 0.6, yc - 1.02, 1.2, 0.78, 0.08); g.fill(); g.fillStyle = '#3a3a40'; g.fillRect(mx - 0.12, yc - 0.3, 0.24, 0.14); g.fillStyle = presente(c) ? COL[c] : c === 'A' ? COL.A : '#3a3f47'; g.fillRect(mx - 0.08, yc - 0.94, 0.16, 0.05); });
    if (c === 'C') { g.fillStyle = '#e8d3a8'; g.fillRect(dx + 0.15, top + 0.5, 0.7, 0.5); g.fillStyle = '#6cc17a'; g.fillRect(dx + 0.15, top + 0.5, 0.7, 0.1); }
  }
  g.fillStyle = '#69766e'; g.fillRect(dx - 0.06, yc - 0.52, dw + 0.12, 0.52); g.fillStyle = '#7f8c83'; g.fillRect(dx - 0.06, yc - 0.52, dw + 0.12, 0.1);
}
function disegnaSedutoFronte(g, nm, sx, sy, c) {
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
function griglia(L) {
  if (L._g) return L._g;
  var R = 2, GW = Math.ceil(L.w * R), GH = Math.ceil(L.h * R), m = new Uint8Array(GW * GH);
  var metti = function (x0, y0, x1, y1, v) { var a = Math.max(0, Math.floor(x0 * R)), b = Math.min(GW, Math.ceil(x1 * R)), c = Math.max(0, Math.floor(y0 * R)), d = Math.min(GH, Math.ceil(y1 * R)); for (var gy = c; gy < d; gy++) for (var gx = a; gx < b; gx++) m[gy * GW + gx] = v; };
  L.r.forEach(function (r) {
    var x = r[2], y = r[3], w = r[4], h = r[5]; if (!chiusa(r[1])) return;
    metti(x, y, x + w, y + 2.6, 1); metti(x, y, x + 0.5, y + h, 1); metti(x + w - 0.5, y, x + w, y + h, 1); metti(x, y + h - 0.5, x + w, y + h + 0.05, 1); metti(r[7] - 0.9, y + h - 0.7, r[7] + 0.9, y + h + 0.2, 0);
    if (r[1] === 'm') metti(x + w * 0.18, y + 5.6, x + w * 0.82, y + h - 3.4, 1);
    if (r[1] === 'n') metti(L.n[0] - 0.5, L.n[1] - 0.2, L.n[0] + L.n[2] + 0.5, L.n[1] + 1.6, 1);
    if (r[1] === 'v') metti(L.c[0], L.c[1], L.c[0] + L.c[2], L.c[1] + L.c[3] + 0.4, 1);
  });
  Object.keys(L.p).forEach(function (nm) { var p = L.p[nm]; if (p[5] === -1) metti(p[2], p[3] - 1.2, p[2] + p[4], p[3] + 0.05, 1); else metti(p[2], p[3] - 0.7, p[2] + p[4], p[3] + 1.4, 1); });
  (L._ost || []).forEach(function (q) { metti(q[0], q[1], q[0] + q[2], q[1] + q[3], 1); });
  metti(0, 0, 0.4, L.h, 1); metti(L.w - 0.4, 0, L.w, L.h, 1); metti(0, L.h - 0.4, L.w, L.h, 1);
  return (L._g = { m: m, GW: GW, GH: GH, R: R });
}
function cammino(L, a, b) {
  var G = griglia(L), R = G.R, GW = G.GW, GH = G.GH, m = G.m;
  var cella = function (x, y) { var gx = Math.max(0, Math.min(GW - 1, Math.floor(x * R))), gy = Math.max(0, Math.min(GH - 1, Math.floor(y * R))); if (!m[gy * GW + gx]) return gy * GW + gx; for (var rad = 1; rad < 10; rad++) for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) { var X = gx + dx, Y = gy + dy; if (X >= 0 && Y >= 0 && X < GW && Y < GH && !m[Y * GW + X]) return Y * GW + X; } return gy * GW + gx; };
  var s = cella(a.x, a.y), t = cella(b.x, b.y), prev = new Int32Array(GW * GH).fill(-1), q = new Int32Array(GW * GH), qh = 0, qt = 0, D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  prev[s] = s; q[qt++] = s;
  while (qh < qt) { var c = q[qh++]; if (c === t) break; var cx = c % GW, cy = (c / GW) | 0; for (var k = 0; k < 8; k++) { var nx = cx + D8[k][0], ny = cy + D8[k][1]; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue; var n = ny * GW + nx; if (m[n] || prev[n] >= 0) continue; if (k >= 4 && (m[cy * GW + nx] || m[ny * GW + cx])) continue; prev[n] = c; q[qt++] = n; } }
  if (prev[t] < 0) return [a, b];
  var celle = []; for (var cc = t; cc !== s; cc = prev[cc]) celle.push(cc); celle.push(s); celle.reverse();
  var pts = celle.map(function (cc) { return { x: (cc % GW + 0.5) / R, y: ((cc / GW | 0) + 0.5) / R }; });
  var vede = function (p, q2) { var dd = Math.hypot(q2.x - p.x, q2.y - p.y), n = Math.ceil(dd * R * 3); for (var i = 1; i < n; i++) { var x = p.x + (q2.x - p.x) * i / n, y = p.y + (q2.y - p.y) * i / n; if (m[Math.floor(y * R) * GW + Math.floor(x * R)]) return false; } return true; };
  var out = [a, pts[0]], i = 0; while (i < pts.length - 1) { var j = pts.length - 1; while (j > i + 1 && !vede(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
  out.push(b); return out;
}
function strada(L, nm, verso, idx) {
  var p = L.p[nm]; if (!p) return null; var su = p[5] === -1, b;
  if (verso === '__nicola') { var s = sedieAttesa(L)[inAttesa(L, {}).length] || sedieAttesa(L)[0]; if (!s) return null; b = { x: s[0], y: s[1] + 0.9 }; }
  else if (verso === '__archivio') b = { x: L.c[0] + L.c[2] / 2, y: L.c[1] + L.c[3] + 0.9 };
  else if (/^__[KRTI]$/.test(verso)) { var lista = postiSpeciali(L)[verso.slice(2)], q0 = lista[Math.min(lista.length - 1, idx || 0)]; if (!q0) return null; b = { x: q0[0], y: q0[1] + 0.9 }; }
  else { var q = L.p[verso]; if (!q) return null; b = { x: q[0] + 0.95, y: q[1] + (q[5] === -1 ? -0.4 : 0.4) }; }
  var pts = cammino(L, { x: p[0], y: p[1] + (su ? -0.7 : 0.7) }, b); pts.unshift({ x: p[0], y: p[1] }); return pts;
}
// ── la parte ferma: si ridisegna solo quando cambia qualcosa (stati, filtro, ricerca, luce, telecamera)
function disegnaFermo(cv, L, o, cam, dpr) {
  var W = cv.width, H = cv.height, g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.ox, dpr * cam.oy);
  var px = 1 / cam.k, cielo = o.cielo, notte = cielo === 'notte', reg = !L._ost, ost = reg ? (L._ost = []) : null; L._or = []; L._led = null; L._caffe = null; L._lamp = [];
  disegnaEdificio(g, L, o, px); disegnaVie(g, L, o, px);
  var conti = {};
  L.r.forEach(function (r) { var t = r[1]; conti[r[0]] = t === 's' ? disegnaZona(g, L, r, o, px, cielo, ost) : t === 'z' ? disegnaPiazza(g, L, r, o, px, cielo, ost) : t === 'q' ? disegnaBiblioteca(g, L, r, o, px, cielo, ost) : t === 'l' ? disegnaRelax(g, L, r, o, px, cielo, ost) : t === 'p' ? disegnaCabine(g, L, r, o, px, cielo, ost) : disegnaStanza(g, L, r, o, px, cielo); });
  (L.angoli || []).forEach(function (a, i) { disegnaAngolo(g, a, i, ost); });
  disegnaIngresso(g, L, o, px, ost); disegnaArredoVie(g, L, o, px, ost);
  var cose = [];
  Object.keys(L.p).forEach(function (nm) { var p = L.p[nm]; if (p[5] === -1) cose.push([p[1], nm, 'pN'], [p[3] - 0.5, nm, 'dN']); else cose.push([p[3] + 0.3, nm, 'dS'], [p[1], nm, 'pS']); });
  cose.sort(function (a, b) { return a[0] - b[0]; });
  cose.forEach(function (it) {
    var nm = it[1], p = L.p[nm], c = statoDi(nm, o), hs = hh(nm), spento = (o.match && !o.match[nm]) || (o.filtro && o.filtro !== c), via = o.via && o.via[nm], su = it[2] === 'pN';
    g.globalAlpha = spento ? 0.25 : 1;
    if (it[2] === 'dN') disegnaScrivaniaFronte(g, nm, p, c);
    else if (it[2] === 'dS') disegnaPostazione(g, nm, p, c, cielo);
    else if (presente(c) && !via && !alPosto(L, o, nm)) { if (su) disegnaSedutoFronte(g, nm, p[0], p[1], c); else disegnaSeduto(g, nm, p[0], p[1], c); }
    else {
      var ang = c === 'M' ? 0 : ((hs % 7) - 3) * 0.13, off = c === 'M' ? 0 : c === 'D' ? -0.12 : 0.3, cy = su ? p[1] - 0.3 - off : p[1] + off, rot = su ? Math.PI + ang : ang;
      sediaVuota(g, p[0], cy, rot);
      if (c === 'M') { g.fillStyle = 'rgba(255,255,255,0.3)'; rr(g, p[0] - 0.62, cy - 0.44, 1.24, 1.3, 0.32); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(p[0] - 0.4, cy - 0.3); g.quadraticCurveTo(p[0] - 0.1, cy + 0.1, p[0] - 0.35, cy + 0.6); g.stroke(); }
      if (c === 'D' && hs % 3 === 0) { g.save(); g.translate(p[0], cy); g.rotate(rot); g.fillStyle = GIACCA[hs % GIACCA.length]; rr(g, -0.5, 0.25, 1.0, 0.55, 0.2); g.fill(); g.fillRect(-0.5, 0.6, 0.18, 0.45); g.fillRect(0.32, 0.6, 0.18, 0.45); g.restore(); }
    }
    g.globalAlpha = 1;
  });
  var sedie = sedieAttesa(L);
  inAttesa(L, o).forEach(function (nm, i) { if (o.via && o.via[nm]) return; var spento = (o.match && !o.match[nm]) || (o.filtro && o.filtro !== 'A'); g.globalAlpha = spento ? 0.25 : 1; disegnaInAttesa(g, nm, sedie[i][0], sedie[i][1] + 0.2); g.globalAlpha = 1; });
  ['K', 'R', 'T', 'I'].forEach(function (k) { var ps = postiSpeciali(L)[k]; chiAlPosto(L, o, k).forEach(function (nm, i) { if (o.via && o.via[nm]) return; var spento = (o.match && !o.match[nm]) || (o.filtro && o.filtro !== statoDi(nm, o)); g.globalAlpha = spento ? 0.25 : 1; disegnaOspite(g, nm, ps[i][0], ps[i][1] + 0.2, k); g.globalAlpha = 1; }); });
  var stM = statoMacchina(o);
  if (notte) {
    g.fillStyle = 'rgba(8,10,28,0.64)'; g.fillRect(-0.7, -0.7, L.w + 1.4, L.h + 4);
    g.globalCompositeOperation = 'lighter';
    var pool = function (cx, cy, rad, col) { var gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); };
    L.cy.forEach(function (cy) { for (var x = 6; x < L.w; x += 10) pool(x, cy, 2.6, 'rgba(255,205,150,0.08)'); });
    L.r.forEach(function (r) { if (r[1] !== 's' || !contaStanza(r, o)) return; pool(r[2] + r[4] / 2, r[3] + r[5] / 2, Math.max(r[4], r[5]) * 0.62, 'rgba(255,190,120,0.14)'); });
    Object.keys(L.p).forEach(function (nm) {
      var c = statoDi(nm, o); if (!presente(c) && c !== 'A') return; var p = L.p[nm], cx = p[2] + p[4] / 2, cy = p[5] === -1 ? p[3] - 0.9 : p[3] + 0.1;
      pool(cx, cy, 2.6, c === 'A' ? 'rgba(255,200,110,0.3)' : c === 'L' ? 'rgba(110,240,222,0.5)' : 'rgba(140,165,255,0.42)');
    });
    var xr = stanzaTipo(L, 'x'); if (xr) pool(xr[2] + xr[4] / 2, xr[3] + xr[5] / 2 + 1, xr[4] * 0.55, stM === 'ok' ? 'rgba(90,220,140,0.16)' : stM === 'ferma' ? 'rgba(255,80,90,0.2)' : 'rgba(240,176,79,0.14)');
    if (L.lobby) { var lb = L.lobby; pool(lb[0] + lb[2] / 2, lb[1] + 5.0, 4.0, 'rgba(255,205,150,0.16)'); pool(lb[0] + lb[2] / 2, L.h - 0.5, 1.4, 'rgba(60,230,120,0.5)'); }
    if (L._caffe) pool(L._caffe[0], L._caffe[1] + 0.6, 1.6, 'rgba(255,90,100,0.18)');
    (L._lamp || []).forEach(function (l) { pool(l[0], l[1], 1.5, 'rgba(255,215,140,0.26)'); });
    var zz = stanzaTipo(L, 'z'); if (zz) { pool(zz[2] + zz[4] / 2 + 1.2, zz[3] + 2.6, 5.0, 'rgba(110,140,255,0.16)'); pool(zz[2] + zz[4] / 2, zz[3] + zz[5] - 4, 4.5, 'rgba(255,200,140,0.1)'); }
    g.globalCompositeOperation = 'source-over';
  }
  // le targhe, nitide in pixel veri
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var nomi = { n: 'Nicola', v: 'Archivio', x: 'La macchina', b: 'Servizi', z: 'Piazza', q: 'Biblioteca', l: 'Zona relax', p: 'Cabine' };
  var targa = function (X, Y, maxW, lab, cnt, lum) {
    var fs = Math.max(9.5, Math.min(13, cam.k * 1.15)); g.font = '600 ' + fs + 'px Inter, system-ui, sans-serif';
    var cw = cnt ? g.measureText(cnt).width + 8 : 0; if (g.measureText(lab).width + cw + 23 > maxW) { var cand = nomiCorti(L, lab); for (var ci = 0; ci < cand.length; ci++) { lab = cand[ci]; if (g.measureText(lab).width + cw + 23 <= maxW) break; } } while (g.measureText(lab).width + cw + 23 > maxW && lab.length > 4) lab = lab.slice(0, -2) + '…';
    var bw = g.measureText(lab).width + cw + 23, bh = fs + 9;
    g.fillStyle = 'rgba(28,22,18,0.88)'; rr(g, X, Y, bw, bh, 6); g.fill();
    g.fillStyle = lum; g.beginPath(); g.arc(X + 10, Y + bh / 2, 3.2, 0, 7); g.fill();
    g.fillStyle = '#fff6ea'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(lab, X + 17, Y + bh / 2 + 0.5);
    if (cnt) { g.fillStyle = 'rgba(255,246,234,0.6)'; g.fillText(cnt, X + bw - cw, Y + bh / 2 + 0.5); }
  };
  L.r.forEach(function (r) {
    var t = r[1], cnt = t === 's' ? conti[r[0]].sv + '/' + conti[r[0]].tot : t === 'x' ? ({ ok: 'gira', ignoto: '?', ferma: 'ferma' })[stM] : '';
    var lum = t === 's' ? (conti[r[0]].sv ? (r[8].some(function (n) { return statoDi(n, o) === 'A'; }) ? COL.A : '#7bd389') : '#5f574f') : t === 'x' ? MACCHINA[stM] : t === 'n' ? (inAttesa(L, o).length ? COL.A : '#f2c14e') : t === 'd' || t === 'v' ? '#f2c14e' : '#b5a998';
    var inX = t === 's' ? 0.35 : 0.5, inY = t === 's' ? 0.3 : t === 'z' ? r[5] - 2.3 : 0.62, larg = t === 's' ? r[4] - 0.7 : r[4] - 0.45;
    targa(cam.ox + (r[2] + inX) * cam.k, cam.oy + (r[3] + inY) * cam.k, Math.max(larg * cam.k, 74), nomi[t] || r[0], cnt, lum);
  });
  if (L.lobby) targa(cam.ox + (L.lobby[0] + 0.6) * cam.k, cam.oy + (L.lobby[1] + L.lobby[3] - 3.0) * cam.k, (L.lobby[2] - 1.5) * cam.k, 'Ingresso', '', '#b5a998');
  if (o.zoom && o.nomiZoom !== false) { o.zoom[8].forEach(function (nm) { var p = doveSta(L, nm, o); if (!p) return; var su = L.p[nm][5] === -1 && statoDi(nm, o) !== 'A', X = cam.ox + p[0] * cam.k, Y = su ? cam.oy + (p[1] - 0.05) * cam.k - 9.5 : cam.oy + (p[1] + 1.05) * cam.k; g.font = '600 12px Inter, sans-serif'; var nn = nm, mw = Math.max(40, 2.4 * cam.k - 5); while (g.measureText(nn).width + 12 > mw && nn.length > 3) nn = nn.slice(0, -2) + '…'; var tw = g.measureText(nn).width + 12; g.fillStyle = 'rgba(28,22,18,0.82)'; rr(g, X - tw / 2, Y, tw, 19, 9); g.fill(); g.fillStyle = '#fff6ea'; g.textAlign = 'center'; g.fillText(nn, X, Y + 10); }); }
}
// ── la parte viva: sopra la ferma, 9 volte al secondo (o a ogni fotogramma se qualcuno cammina)
function disegnaVivo(g, L, o, cam, dpr, t) {
  g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.ox, dpr * cam.oy);
  var px = 1 / cam.k, scrive = false;
  Object.keys(L.p).forEach(function (nm) {
    var c = statoDi(nm, o); if (!presente(c) || (o.match && !o.match[nm]) || (o.filtro && o.filtro !== c) || (o.via && o.via[nm]) || alPosto(L, o, nm)) return;
    var p = L.p[nm], hs = hh(nm), cx = p[2] + p[4] / 2;
    var su = p[5] === -1; if (c === 'L') { scrive = true; for (var i = 0; i < 3; i++) { g.fillStyle = 'rgba(111,240,222,' + (0.3 + 0.7 * ((Math.sin(t * 8 - i) + 1) / 2)) + ')'; g.fillRect(cx - 0.3 + i * 0.25, su ? p[3] - 0.95 : p[3] + 0.5, 0.12, 0.12); } if (!su) { var sc = (t * 0.9 + (hs % 7) / 7) % 1; g.fillStyle = 'rgba(20,60,55,0.55)'; for (var l = 0; l < 3; l++) g.fillRect(cx - 0.44, p[3] - 0.42 + ((sc + l / 3) % 1) * 0.55, 0.3 + ((hs >> l) % 4) * 0.12, 0.05); } }
    if (c === 'S' && (t + (hs % 11)) % 11 < 1.2) { g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] + 0.45, p[1] - (su ? 0.5 : 1.05), 0.13, 0, 7); g.fill(); g.fillStyle = '#6b4a35'; g.beginPath(); g.arc(p[0] + 0.45, p[1] - (su ? 0.5 : 1.05), 0.08, 0, 7); g.fill(); }
  });
  (L._or || []).forEach(function (oc) {
    var s = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false }).split(':'), hr = +s[0] % 12, mi = +s[1];
    var ah = (hr + mi / 60) / 12 * 6.2832 - 1.5708, am = mi / 60 * 6.2832 - 1.5708;
    g.strokeStyle = '#2b1d14'; g.lineCap = 'round'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(oc[0], oc[1]); g.lineTo(oc[0] + Math.cos(ah) * oc[2] * 0.5, oc[1] + Math.sin(ah) * oc[2] * 0.5); g.stroke();
    g.lineWidth = 0.045; g.beginPath(); g.moveTo(oc[0], oc[1]); g.lineTo(oc[0] + Math.cos(am) * oc[2] * 0.78, oc[1] + Math.sin(am) * oc[2] * 0.78); g.stroke(); g.lineCap = 'butt';
  });
  var stM = statoMacchina(o);
  (L._led || []).forEach(function (ld) {
    var acceso, col;
    if (stM === 'ok') { acceso = Math.sin(t * 6 + ld[2] * 1.7) > -0.3; col = ld[2] % 9 === 0 ? '#f0b04f' : '#5dff9a'; }
    else if (stM === 'ferma') { acceso = ld[2] % 5 === 0; col = '#ff5a68'; }
    else { acceso = Math.sin(t * 2.2 + (ld[2] % 3)) > 0; col = '#f0b04f'; }
    g.fillStyle = acceso ? col : '#3a3f47'; g.fillRect(ld[0] - 0.05, ld[1] - 0.05, 0.1, 0.1);
  });
  if (L._caffe && scrive) { for (var k = 0; k < 3; k++) { var u = (t * 0.6 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI) * 0.5; g.strokeStyle = '#ffffff'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(L._caffe[0] + (k - 1) * 0.15, L._caffe[1] - u * 1.1); g.quadraticCurveTo(L._caffe[0] + (k - 1) * 0.15 + Math.sin(t * 3 + k) * 0.2, L._caffe[1] - u * 1.1 - 0.25, L._caffe[0] + (k - 1) * 0.15, L._caffe[1] - u * 1.1 - 0.5); g.stroke(); } g.globalAlpha = 1; }
  if (o.match) Object.keys(o.match).forEach(function (nm) { var p = doveSta(L, nm, o); if (!p || o.via && o.via[nm]) return; g.beginPath(); g.arc(p[0], p[1] - 0.35, 1.25 + 0.09 * Math.sin(t * 5), 0, 7); g.strokeStyle = '#f4c25b'; g.lineWidth = 2.5 * px; g.stroke(); });
  var tags = [];
  if (o.sel && L.p[o.sel]) {
    var s = doveSta(L, o.sel, o);
    var gr = g.createRadialGradient(s[0], s[1] - 0.4, 2, s[0], s[1] - 0.4, 16); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,8,6,0.28)'); g.fillStyle = gr; g.fillRect(-1, -1, L.w + 2, L.h + 2);
    (o.colleghi || []).forEach(function (cn, i) {
      var d = doveSta(L, cn, o); if (!d) return;
      var mx = (s[0] + d[0]) / 2, my = Math.min(s[1], d[1]) - 5 - i * 1.6; if (my < 1) my = Math.max(s[1], d[1]) + 4 + i * 1.6;
      g.beginPath(); g.moveTo(s[0], s[1] - 0.4); g.quadraticCurveTo(mx, my, d[0], d[1] - 0.4); g.strokeStyle = 'rgba(233,160,132,0.95)'; g.lineWidth = 2.2 * px; g.setLineDash([7 * px, 6 * px]); g.lineDashOffset = -t * 22 * px; g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(d[0], d[1] - 0.35, 1.1, 0, 7); g.strokeStyle = '#e9a084'; g.lineWidth = 2 * px; g.stroke(); tags.push([cn, d[0], d[1] - 1.6, 0]);
    });
    g.beginPath(); g.arc(s[0], s[1] - 0.35, 1.3 + 0.1 * Math.sin(t * 4), 0, 7); g.strokeStyle = '#ffb48f'; g.lineWidth = 3 * px; g.stroke(); tags.push([o.sel, s[0], s[1] - 1.75, 1]);
  }
  (o.walkers || []).forEach(function (w) {
    var tot = lungh(w.pts), dur = tot / w.v, el = t - w.t0, d, sosta = 0.9;
    if (w.resta && el >= dur) return;
    if (el < dur) d = el * w.v; else if (el < dur + sosta) d = tot; else d = Math.max(0, tot - (el - dur - sosta) * w.v);
    var q = puntoA(w.pts, d), muove = el < dur || el > dur + sosta; disegnaInPiedi(g, w.nm, q.x, q.y + 0.2, t, muove, el < dur ? q.dx : -q.dx);
    if (w.foglio && el < dur) { g.fillStyle = '#e8d3a8'; g.fillRect(q.x + 0.3, q.y - 0.95, 0.45, 0.55); g.fillStyle = '#c8553d'; g.fillRect(q.x + 0.3, q.y - 0.95, 0.45, 0.08); }
    g.beginPath(); g.moveTo(w.pts[0].x, w.pts[0].y); for (var i = 1; i < w.pts.length; i++) g.lineTo(w.pts[i].x, w.pts[i].y); g.strokeStyle = 'rgba(244,194,91,0.35)'; g.lineWidth = 1.5 * px; g.setLineDash([3 * px, 4 * px]); g.stroke(); g.setLineDash([]);
    tags.push([w.nm, q.x, q.y - 1.95, 2]);
  });
  if (o.hover && o.hover !== o.sel && L.p[o.hover] && !(o.via && o.via[o.hover])) { var hv = doveSta(L, o.hover, o), hc = statoDi(o.hover, o); tags.push([o.hover + ' · ' + (alPosto(L, o, o.hover) ? DOVE_POSTO[o.posto[o.hover]] : DOVE_ST[hc]), hv[0], hv[1] - 1.75, 0]); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var cw = g.canvas.width / dpr, presi = [];
  tags.forEach(function (tg) {
    g.font = '600 12px Inter, sans-serif'; var tw = g.measureText(tg[0]).width + 16, X = cam.ox + tg[1] * cam.k - tw / 2, Y = cam.oy + tg[2] * cam.k - 22;
    X = Math.max(4, Math.min(cw - tw - 4, X)); if (Y < 4) Y = cam.oy + (tg[2] + 2.6) * cam.k;
    for (var i = 0; i < presi.length; i++) { var b = presi[i]; if (X < b[0] + b[2] && X + tw > b[0] && Y < b[1] + 22 && Y + 22 > b[1]) { Y = b[1] - 24; i = -1; } }
    presi.push([X, Y, tw]);
    g.fillStyle = tg[3] === 1 ? '#b35e44' : tg[3] === 2 ? '#f4c25b' : 'rgba(255,250,242,0.96)'; rr(g, X, Y, tw, 22, 11); g.fill();
    g.fillStyle = tg[3] === 1 ? '#fff' : '#1a1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tg[0], X + tw / 2, Y + 11.5);
  });
}
function chiSotto(L, cam, mx, my, o) {
  var x = (mx - cam.ox) / cam.k, y = (my - cam.oy) / cam.k, best = null, bd = 1.4;
  Object.keys(L.p).forEach(function (nm) { var p = doveSta(L, nm, o); var d = Math.hypot(p[0] - x, p[1] - 0.5 - y); if (d < bd) { bd = d; best = nm; } });
  if (best) return { tipo: 'p', nome: best };
  for (var i = 0; i < L.r.length; i++) { var r = L.r[i]; if (x >= r[2] && x <= r[2] + r[4] && y >= r[3] && y <= r[3] + r[5]) return { tipo: 'r', r: r }; }
  return null;
}
function quando(iso) { if (!iso) return 'mai'; var d = new Date(iso), m = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']; var p = d.toLocaleString('en-GB', { timeZone: 'Europe/Rome', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '').split(/[ /:]+/); return Number(p[0]) + ' ' + m[Number(p[1]) - 1] + ' · ' + p[2] + ':' + p[3]; }
function giornoBreve(g) { var m = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']; var p = g.split('-'); return Number(p[2]) + ' ' + m[Number(p[1]) - 1]; }
function trovaVero(q) {
  if (!q || q.trim().length < 2 || typeof chiSaFare !== 'function') return [];
  var prof = Object.keys(UFF.P).map(function (n) { var p = UFF.P[n]; return { nome: n, descrizione: p.de, sa_fare: p.sa, richieste: p.re }; });
  return chiSaFare(q, prof, 5).map(function (c) { return { nome: c.nome, perche: c.perche, stanza: UFF.P[c.nome] ? UFF.P[c.nome].st : '' }; });
}
