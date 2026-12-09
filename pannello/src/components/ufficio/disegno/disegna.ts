/* eslint-disable */
// I due strati: quello fermo (si ridisegna solo se cambia qualcosa) e quello vivo (111 ms, o ogni fotogramma).
// Porting fedele di render5.js (anteprima approvata da Nicola il 9/12/2026): stessi nomi, stessi indici.
// I parametri restano larghi (any) apposta: il contratto è il disegno del prototipo, non un tipo nuovo.
import { COL, DOVE_POSTO, DOVE_ST, GIACCA, MACCHINA, alPosto, chiAlPosto, contaStanza, doveSta, hh, inAttesa, lungh, nomiCorti, postiSpeciali, presente, puntoA, rr, sedieAttesa, stanzaTipo, statoDi, statoMacchina } from "./base";
import { disegnaArredoVie, disegnaEdificio, disegnaIngresso, disegnaVie } from "./edificio";
import { disegnaInAttesa, disegnaInPiedi, disegnaOspite, disegnaPostazione, disegnaScrivaniaFronte, disegnaSeduto, disegnaSedutoFronte, sediaVuota } from "./persone";
import { disegnaAngolo, disegnaBiblioteca, disegnaCabine, disegnaPiazza, disegnaRelax, disegnaStanza, disegnaZona } from "./stanze";

// ── la parte ferma: si ridisegna solo quando cambia qualcosa (stati, filtro, ricerca, luce, telecamera)
export function disegnaFermo(cv?: any, L?: any, o?: any, cam?: any, dpr?: any): any {
  var W = cv.width, H = cv.height, g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.ox, dpr * cam.oy);
  var px = 1 / cam.k, cielo = o.cielo, notte = cielo === 'notte', reg = !L._ost, ost = reg ? (L._ost = []) : null; L._or = []; L._led = null; L._caffe = null; L._lamp = [];
  disegnaEdificio(g, L, o, px); disegnaVie(g, L, o, px);
  var conti: any = {};
  L.r.forEach(function (r?: any) { var t = r[1]; conti[r[0]] = t === 's' ? disegnaZona(g, L, r, o, px, cielo, ost) : t === 'z' ? disegnaPiazza(g, L, r, o, px, cielo, ost) : t === 'q' ? disegnaBiblioteca(g, L, r, o, px, cielo, ost) : t === 'l' ? disegnaRelax(g, L, r, o, px, cielo, ost) : t === 'p' ? disegnaCabine(g, L, r, o, px, cielo, ost) : disegnaStanza(g, L, r, o, px, cielo); });
  (L.angoli || []).forEach(function (a?: any, i?: any) { disegnaAngolo(g, a, i, ost); });
  disegnaIngresso(g, L, o, px, ost); disegnaArredoVie(g, L, o, px, ost);
  var cose: any[] = [];
  Object.keys(L.p).forEach(function (nm?: any) { var p = L.p[nm]; if (p[5] === -1) cose.push([p[1], nm, 'pN'], [p[3] - 0.5, nm, 'dN']); else cose.push([p[3] + 0.3, nm, 'dS'], [p[1], nm, 'pS']); });
  cose.sort(function (a?: any, b?: any) { return a[0] - b[0]; });
  cose.forEach(function (it?: any) {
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
  inAttesa(L, o).forEach(function (nm?: any, i?: any) { if (o.via && o.via[nm]) return; var spento = (o.match && !o.match[nm]) || (o.filtro && o.filtro !== 'A'); g.globalAlpha = spento ? 0.25 : 1; disegnaInAttesa(g, nm, sedie[i][0], sedie[i][1] + 0.2); g.globalAlpha = 1; });
  ['K', 'R', 'T', 'I'].forEach(function (k?: any) { var ps = postiSpeciali(L)[k]; chiAlPosto(L, o, k).forEach(function (nm?: any, i?: any) { if (o.via && o.via[nm]) return; var spento = (o.match && !o.match[nm]) || (o.filtro && o.filtro !== statoDi(nm, o)); g.globalAlpha = spento ? 0.25 : 1; disegnaOspite(g, nm, ps[i][0], ps[i][1] + 0.2, k); g.globalAlpha = 1; }); });
  var stM = statoMacchina(o);
  if (notte) {
    g.fillStyle = 'rgba(8,10,28,0.64)'; g.fillRect(-0.7, -0.7, L.w + 1.4, L.h + 4);
    g.globalCompositeOperation = 'lighter';
    var pool = function (cx?: any, cy?: any, rad?: any, col?: any) { var gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); };
    L.cy.forEach(function (cy?: any) { for (var x = 6; x < L.w; x += 10) pool(x, cy, 2.6, 'rgba(255,205,150,0.08)'); });
    L.r.forEach(function (r?: any) { if (r[1] !== 's' || !contaStanza(r, o)) return; pool(r[2] + r[4] / 2, r[3] + r[5] / 2, Math.max(r[4], r[5]) * 0.62, 'rgba(255,190,120,0.14)'); });
    Object.keys(L.p).forEach(function (nm?: any) {
      var c = statoDi(nm, o); if (!presente(c) && c !== 'A') return; var p = L.p[nm], cx = p[2] + p[4] / 2, cy = p[5] === -1 ? p[3] - 0.9 : p[3] + 0.1;
      pool(cx, cy, 2.6, c === 'A' ? 'rgba(255,200,110,0.3)' : c === 'L' ? 'rgba(110,240,222,0.5)' : 'rgba(140,165,255,0.42)');
    });
    var xr: any = stanzaTipo(L, 'x'); if (xr) pool(xr[2] + xr[4] / 2, xr[3] + xr[5] / 2 + 1, xr[4] * 0.55, stM === 'ok' ? 'rgba(90,220,140,0.16)' : stM === 'ferma' ? 'rgba(255,80,90,0.2)' : 'rgba(240,176,79,0.14)');
    if (L.lobby) { var lb = L.lobby; pool(lb[0] + lb[2] / 2, lb[1] + 5.0, 4.0, 'rgba(255,205,150,0.16)'); pool(lb[0] + lb[2] / 2, L.h - 0.5, 1.4, 'rgba(60,230,120,0.5)'); }
    if (L._caffe) pool(L._caffe[0], L._caffe[1] + 0.6, 1.6, 'rgba(255,90,100,0.18)');
    (L._lamp || []).forEach(function (l?: any) { pool(l[0], l[1], 1.5, 'rgba(255,215,140,0.26)'); });
    var zz: any = stanzaTipo(L, 'z'); if (zz) { pool(zz[2] + zz[4] / 2 + 1.2, zz[3] + 2.6, 5.0, 'rgba(110,140,255,0.16)'); pool(zz[2] + zz[4] / 2, zz[3] + zz[5] - 4, 4.5, 'rgba(255,200,140,0.1)'); }
    g.globalCompositeOperation = 'source-over';
  }
  // le targhe, nitide in pixel veri
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var nomi: any = { n: 'Nicola', v: 'Archivio', x: 'La macchina', b: 'Servizi', z: 'Piazza', q: 'Biblioteca', l: 'Zona relax', p: 'Cabine' };
  // Sul telefono (o.compatto) le targhe non escono dalla loro stanza e non si coprono: se una non ci sta,
  // prima perde il conto, poi si accorcia, e se ancora tocca una vicina non si scrive. I nomi interi stanno
  // nella striscia degli uffici sopra la pianta.
  var targhe: any[] = [];
  var tocca = function (X?: any, Y?: any, w?: any, h?: any) { for (var i = 0; i < targhe.length; i++) { var b = targhe[i]; if (X < b[0] + b[2] + 3 && X + w + 3 > b[0] && Y < b[1] + b[3] + 2 && Y + h + 2 > b[1]) return true; } return false; };
  var targa = function (X?: any, Y?: any, maxW?: any, lab?: any, cnt?: any, lum?: any) {
    var fs = o.compatto ? Math.max(11, Math.min(13, cam.k * 1.15)) : Math.max(9.5, Math.min(13, cam.k * 1.15)); g.font = '600 ' + fs + 'px Inter, system-ui, sans-serif';
    if (o.compatto && cnt && g.measureText(lab).width + g.measureText(cnt).width + 31 > maxW) cnt = '';
    var cw = cnt ? g.measureText(cnt).width + 8 : 0; if (g.measureText(lab).width + cw + 23 > maxW) { var cand = nomiCorti(L, lab); for (var ci = 0; ci < cand.length; ci++) { lab = cand[ci]; if (g.measureText(lab).width + cw + 23 <= maxW) break; } } while (g.measureText(lab).width + cw + 23 > maxW && lab.length > 4) lab = lab.slice(0, -2) + '…';
    var bw = g.measureText(lab).width + cw + 23, bh = fs + 9;
    if (o.compatto) { if (tocca(X, Y, bw, bh)) return; targhe.push([X, Y, bw, bh]); }
    g.fillStyle = 'rgba(28,22,18,0.88)'; rr(g, X, Y, bw, bh, 6); g.fill();
    g.fillStyle = lum; g.beginPath(); g.arc(X + 10, Y + bh / 2, 3.2, 0, 7); g.fill();
    g.fillStyle = '#fff6ea'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(lab, X + 17, Y + bh / 2 + 0.5);
    if (cnt) { g.fillStyle = 'rgba(255,246,234,0.6)'; g.fillText(cnt, X + bw - cw, Y + bh / 2 + 0.5); }
  };
  L.r.forEach(function (r?: any) {
    // Sul telefono, nella stanza aperta, il nome della stanza è già sopra (striscia e tasto «Tutta la pianta»):
    // la sua targa lascia il posto ai nomi delle persone.
    if (o.compatto && o.zoom && o.zoom[0] === r[0]) return;
    var t = r[1], cnt = t === 's' ? conti[r[0]].sv + '/' + conti[r[0]].tot : t === 'x' ? ({ ok: 'gira', ignoto: '?', ferma: 'ferma' } as any)[stM] : '';
    var lum = t === 's' ? (conti[r[0]].sv ? (r[8].some(function (n?: any) { return statoDi(n, o) === 'A'; }) ? COL.A : '#7bd389') : '#5f574f') : t === 'x' ? MACCHINA[stM] : t === 'n' ? (inAttesa(L, o).length ? COL.A : '#f2c14e') : t === 'd' || t === 'v' ? '#f2c14e' : '#b5a998';
    var inX = t === 's' ? 0.35 : 0.5, inY = t === 's' ? 0.3 : t === 'z' ? r[5] - 2.3 : 0.62, larg = t === 's' ? r[4] - 0.7 : r[4] - 0.45;
    targa(cam.ox + (r[2] + inX) * cam.k, cam.oy + (r[3] + inY) * cam.k, o.compatto ? Math.max(larg * cam.k, 44) : Math.max(larg * cam.k, 74), nomi[t] || r[0], cnt, lum);
  });
  if (L.lobby) targa(cam.ox + (L.lobby[0] + 0.6) * cam.k, cam.oy + (L.lobby[1] + L.lobby[3] - 3.0) * cam.k, (L.lobby[2] - 1.5) * cam.k, 'Ingresso', '', '#b5a998');
  // I nomi sotto le persone: nella stanza aperta, e dappertutto quando la pianta è ingrandita abbastanza
  // (13 punti per quadretto). Un nome che toccherebbe un altro, o una targa, scende (o sale) di 21 punti, fino a
  // tre volte; se non trova posto non si scrive, invece di accavallarsi. Fino a 155 punti di larghezza: interi quasi sempre.
  // Ogni nome scritto finisce in L._nomi (punti dello schermo): il tocco guarda prima lì (Pianta.tsx).
  // Sul telefono, rimpicciolendo la stanza aperta sotto i 9 punti per quadretto, i nomi spariscono come da lontano.
  L._nomi = [];
  var chi = o.nomiZoom === false ? [] : o.compatto && cam.k < 9 ? [] : o.zoom ? o.zoom[8] : cam.k >= 13 ? Object.keys(L.p) : [];
  if (chi.length) {
    var lw = W / dpr, lh = H / dpr, nomiFatti: any[] = targhe.map(function (b?: any) { return [b[0], b[1] + (b[3] - 19) / 2, b[2]]; });
    g.font = '600 12px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    chi.forEach(function (nm?: any) {
      var p: any = doveSta(L, nm, o); if (!p) return;
      var X = cam.ox + p[0] * cam.k; if (X < -60 || X > lw + 60) return;
      var su = L.p[nm][5] === -1 && statoDi(nm, o) !== 'A', Y0 = su ? cam.oy + (p[1] - 0.05) * cam.k - 9.5 : cam.oy + (p[1] + 1.05) * cam.k, verso = su ? -1 : 1;
      var nn = nm; while (g.measureText(nn).width + 12 > 155 && nn.length > 3) nn = nn.slice(0, -2) + '…';
      var tw = g.measureText(nn).width + 12, x0 = X - tw / 2, Y: any = null;
      for (var v = 0; v < 4 && Y === null; v++) { var yy = Y0 + verso * v * 21, libero = yy > -19 && yy < lh; for (var i = 0; libero && i < nomiFatti.length; i++) { var b = nomiFatti[i]; if (x0 < b[0] + b[2] + 2 && x0 + tw + 2 > b[0] && yy < b[1] + 21 && yy + 21 > b[1]) libero = false; } if (libero) Y = yy; }
      if (Y === null) return;
      nomiFatti.push([x0, Y, tw]); L._nomi.push([x0, Y, tw, 19, nm, nn]);
      g.fillStyle = 'rgba(28,22,18,0.82)'; rr(g, x0, Y, tw, 19, 9); g.fill(); g.fillStyle = '#fff6ea'; g.fillText(nn, X, Y + 10);
    });
  }
}
// ── la parte viva: sopra la ferma, 9 volte al secondo (o a ogni fotogramma se qualcuno cammina)
export function disegnaVivo(g?: any, L?: any, o?: any, cam?: any, dpr?: any, t?: any): any {
  g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.ox, dpr * cam.oy);
  var px = 1 / cam.k, scrive = false;
  Object.keys(L.p).forEach(function (nm?: any) {
    var c = statoDi(nm, o); if (!presente(c) || (o.match && !o.match[nm]) || (o.filtro && o.filtro !== c) || (o.via && o.via[nm]) || alPosto(L, o, nm)) return;
    var p = L.p[nm], hs = hh(nm), cx = p[2] + p[4] / 2;
    var su = p[5] === -1; if (c === 'L') { scrive = true; for (var i = 0; i < 3; i++) { g.fillStyle = 'rgba(111,240,222,' + (0.3 + 0.7 * ((Math.sin(t * 8 - i) + 1) / 2)) + ')'; g.fillRect(cx - 0.3 + i * 0.25, su ? p[3] - 0.95 : p[3] + 0.5, 0.12, 0.12); } if (!su) { var sc = (t * 0.9 + (hs % 7) / 7) % 1; g.fillStyle = 'rgba(20,60,55,0.55)'; for (var l = 0; l < 3; l++) g.fillRect(cx - 0.44, p[3] - 0.42 + ((sc + l / 3) % 1) * 0.55, 0.3 + ((hs >> l) % 4) * 0.12, 0.05); } }
    if (c === 'S' && (t + (hs % 11)) % 11 < 1.2) { g.fillStyle = '#fff'; g.beginPath(); g.arc(p[0] + 0.45, p[1] - (su ? 0.5 : 1.05), 0.13, 0, 7); g.fill(); g.fillStyle = '#6b4a35'; g.beginPath(); g.arc(p[0] + 0.45, p[1] - (su ? 0.5 : 1.05), 0.08, 0, 7); g.fill(); }
  });
  (L._or || []).forEach(function (oc?: any) {
    var s = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false }).split(':'), hr = +s[0] % 12, mi = +s[1];
    var ah = (hr + mi / 60) / 12 * 6.2832 - 1.5708, am = mi / 60 * 6.2832 - 1.5708;
    g.strokeStyle = '#2b1d14'; g.lineCap = 'round'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(oc[0], oc[1]); g.lineTo(oc[0] + Math.cos(ah) * oc[2] * 0.5, oc[1] + Math.sin(ah) * oc[2] * 0.5); g.stroke();
    g.lineWidth = 0.045; g.beginPath(); g.moveTo(oc[0], oc[1]); g.lineTo(oc[0] + Math.cos(am) * oc[2] * 0.78, oc[1] + Math.sin(am) * oc[2] * 0.78); g.stroke(); g.lineCap = 'butt';
  });
  var stM = statoMacchina(o);
  (L._led || []).forEach(function (ld?: any) {
    var acceso, col;
    if (stM === 'ok') { acceso = Math.sin(t * 6 + ld[2] * 1.7) > -0.3; col = ld[2] % 9 === 0 ? '#f0b04f' : '#5dff9a'; }
    else if (stM === 'ferma') { acceso = ld[2] % 5 === 0; col = '#ff5a68'; }
    else { acceso = Math.sin(t * 2.2 + (ld[2] % 3)) > 0; col = '#f0b04f'; }
    g.fillStyle = acceso ? col : '#3a3f47'; g.fillRect(ld[0] - 0.05, ld[1] - 0.05, 0.1, 0.1);
  });
  if (L._caffe && scrive) { for (var k = 0; k < 3; k++) { var u = (t * 0.6 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI) * 0.5; g.strokeStyle = '#ffffff'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(L._caffe[0] + (k - 1) * 0.15, L._caffe[1] - u * 1.1); g.quadraticCurveTo(L._caffe[0] + (k - 1) * 0.15 + Math.sin(t * 3 + k) * 0.2, L._caffe[1] - u * 1.1 - 0.25, L._caffe[0] + (k - 1) * 0.15, L._caffe[1] - u * 1.1 - 0.5); g.stroke(); } g.globalAlpha = 1; }
  if (o.match) Object.keys(o.match).forEach(function (nm?: any) { var p: any = doveSta(L, nm, o); if (!p || o.via && o.via[nm]) return; g.beginPath(); g.arc(p[0], p[1] - 0.35, 1.25 + 0.09 * Math.sin(t * 5), 0, 7); g.strokeStyle = '#f4c25b'; g.lineWidth = 2.5 * px; g.stroke(); });
  var tags: any[] = [], scritto: any = {};
  // La persona scelta con il nome già scritto non riceve il cartellino: il suo nome si colora più giù. I colleghi
  // lo tengono, attaccato al loro anello: la loro scritta può stare lontana (ricollaudo del 9/12).
  // I nomi li scrive lo strato fermo: con una sede appena arrivata l'elenco può non esserci ancora.
  (L._nomi || []).forEach(function (n?: any) { scritto[n[4]] = 1; });
  if (o.sel && L.p[o.sel]) {
    var s: any = doveSta(L, o.sel, o);
    var gr = g.createRadialGradient(s[0], s[1] - 0.4, 2, s[0], s[1] - 0.4, 16); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,8,6,0.28)'); g.fillStyle = gr; g.fillRect(-1, -1, L.w + 2, L.h + 2);
    (o.colleghi || []).forEach(function (cn?: any, i?: any) {
      var d: any = doveSta(L, cn, o); if (!d) return;
      var mx = (s[0] + d[0]) / 2, my = Math.min(s[1], d[1]) - 5 - i * 1.6; if (my < 1) my = Math.max(s[1], d[1]) + 4 + i * 1.6;
      g.beginPath(); g.moveTo(s[0], s[1] - 0.4); g.quadraticCurveTo(mx, my, d[0], d[1] - 0.4); g.strokeStyle = 'rgba(233,160,132,0.95)'; g.lineWidth = 2.2 * px; g.setLineDash([7 * px, 6 * px]); g.lineDashOffset = -t * 22 * px; g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(d[0], d[1] - 0.35, 1.1, 0, 7); g.strokeStyle = '#e9a084'; g.lineWidth = 2 * px; g.stroke(); tags.push([cn, d[0], d[1] - 1.6, 0]);
    });
    g.beginPath(); g.arc(s[0], s[1] - 0.35, 1.3 + 0.1 * Math.sin(t * 4), 0, 7); g.strokeStyle = '#ffb48f'; g.lineWidth = 3 * px; g.stroke(); if (!scritto[o.sel]) tags.push([o.sel, s[0], s[1] - 1.75, 1]);
  }
  (o.walkers || []).forEach(function (w?: any) {
    var tot = lungh(w.pts), dur = tot / w.v, el = t - w.t0, d, sosta = 0.9;
    if (w.resta && el >= dur) return;
    if (el < dur) d = el * w.v; else if (el < dur + sosta) d = tot; else d = Math.max(0, tot - (el - dur - sosta) * w.v);
    var q = puntoA(w.pts, d), muove = el < dur || el > dur + sosta; disegnaInPiedi(g, w.nm, q.x, q.y + 0.2, t, muove, el < dur ? q.dx : -q.dx);
    if (w.foglio && el < dur) { g.fillStyle = '#e8d3a8'; g.fillRect(q.x + 0.3, q.y - 0.95, 0.45, 0.55); g.fillStyle = '#c8553d'; g.fillRect(q.x + 0.3, q.y - 0.95, 0.45, 0.08); }
    g.beginPath(); g.moveTo(w.pts[0].x, w.pts[0].y); for (var i = 1; i < w.pts.length; i++) g.lineTo(w.pts[i].x, w.pts[i].y); g.strokeStyle = 'rgba(244,194,91,0.35)'; g.lineWidth = 1.5 * px; g.setLineDash([3 * px, 4 * px]); g.stroke(); g.setLineDash([]);
    tags.push([w.nm, q.x, q.y - 1.95, 2]);
  });
  if (o.hover && o.hover !== o.sel && L.p[o.hover] && !(o.via && o.via[o.hover])) { var hv: any = doveSta(L, o.hover, o), hc = statoDi(o.hover, o); tags.push([o.hover + ' · ' + (alPosto(L, o, o.hover) ? DOVE_POSTO[o.posto[o.hover]] : DOVE_ST[hc]), hv[0], hv[1] - 1.75, 0]); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var cw = g.canvas.width / dpr, presi: any[] = [];
  L._cartellini = []; L._scelto = null;
  // La persona scelta tiene il suo nome al suo posto, colorato e sopra l'anello e i fili: si legge pulito.
  (L._nomi || []).forEach(function (n?: any) {
    if (n[4] !== o.sel) return;
    g.font = '600 12px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#b35e44'; rr(g, n[0], n[1], n[2], 19, 9); g.fill(); g.fillStyle = '#fff'; g.fillText(n[5], n[0] + n[2] / 2, n[1] + 10);
    L._scelto = n[4];
    presi.push([n[0], n[1], n[2]]); // i cartellini qui sotto lo scansano invece di coprirlo
  });
  // I compiti in viaggio (Nicola, 9/12/2026): sopra chi ha un tuo compito, un fumetto coi puntini e i minuti da quando
  // l'hai dato; un «!» rosso se l'ultimo è andato in errore. Solo dati veri: arrivano dalla coda dei compiti.
  L._fumetti = [];
  Object.keys(o.lavori || {}).forEach(function (nm?: any) {
    var lv = o.lavori[nm]; if (!L.p[nm] || (o.via && o.via[nm])) return;
    var d: any = doveSta(L, nm, o); if (!d) return;
    var X = cam.ox + d[0] * cam.k, Y = cam.oy + (d[1] - 1.7) * cam.k - 26, err = lv.s === 'errore';
    var min = Math.max(0, Math.round(((o.adesso || Date.now()) - lv.da) / 60000)), testo = err ? '!' : min < 1 ? 'ora' : min < 60 ? min + '′' : Math.floor(min / 60) + 'h';
    g.font = '700 11px Inter, sans-serif'; var tw = err ? 21 : Math.max(34, g.measureText(testo).width + 34);
    var bx = Math.round(X - tw / 2), by = Math.round(Y);
    g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, bx + 1, by + 2, tw, 21, 11); g.fill();
    g.fillStyle = err ? '#ef6b7d' : lv.s === 'attesa' ? '#fff3dc' : '#e6fbf7'; rr(g, bx, by, tw, 21, 11); g.fill();
    g.beginPath(); g.arc(X - 3, by + 25, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(X - 6, by + 30, 1.6, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (err) { g.fillStyle = '#fff'; g.fillText('!', bx + tw / 2, by + 11); }
    else {
      for (var i = 0; i < 3; i++) { var a = o.fermo ? 0.75 : 0.3 + 0.7 * ((Math.sin(t * 6 - i * 0.9) + 1) / 2); g.fillStyle = lv.s === 'attesa' ? 'rgba(176,118,32,' + a + ')' : 'rgba(31,138,124,' + a + ')'; g.beginPath(); g.arc(bx + 9 + i * 6, by + 10.5, 2.1, 0, 7); g.fill(); }
      g.fillStyle = '#3a2f26'; g.textAlign = 'left'; g.fillText(testo, bx + 27, by + 11.5);
    }
    L._fumetti.push([bx, by, tw, 21, nm]);
    presi.push([bx, by, tw]);
  });
  // La posta sulla scrivania di Nicola: le risposte arrivate e non ancora aperte. Si tocca per leggerle.
  L._posta = null;
  if (o.posta && L.n) {
    var PX = cam.ox + (L.n[0] + L.n[2] / 2) * cam.k, PY = cam.oy + (L.n[1] - 0.6) * cam.k - 40, sal = o.fermo ? 0 : Math.sin(t * 3) * 1.5;
    var ex = Math.round(PX - 14), ey = Math.round(PY + sal);
    g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, ex + 1, ey + 3, 28, 19, 3); g.fill();
    g.fillStyle = '#fbf3e4'; rr(g, ex, ey, 28, 19, 3); g.fill();
    g.strokeStyle = '#b35e44'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ex + 2, ey + 2); g.lineTo(ex + 14, ey + 11); g.lineTo(ex + 26, ey + 2); g.stroke();
    var conto = o.posta > 9 ? '9+' : String(o.posta);
    g.fillStyle = '#ef6b7d'; g.beginPath(); g.arc(ex + 27, ey + 1, 8, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '800 10px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(conto, ex + 27, ey + 1.5);
    L._posta = [ex - 4, ey - 9, 41, 32];
    presi.push([ex - 4, ey - 9, 41]);
  }
  tags.forEach(function (tg?: any) {
    g.font = '600 12px Inter, sans-serif'; var tw = g.measureText(tg[0]).width + 16, X = cam.ox + tg[1] * cam.k - tw / 2, Y = cam.oy + tg[2] * cam.k - 22;
    X = Math.max(4, Math.min(cw - tw - 4, X)); if (Y < 4) Y = cam.oy + (tg[2] + 2.6) * cam.k;
    for (var i = 0; i < presi.length; i++) { var b = presi[i]; if (X < b[0] + b[2] && X + tw > b[0] && Y < b[1] + 22 && Y + 22 > b[1]) { Y = b[1] - 24; i = -1; } }
    presi.push([X, Y, tw]); L._cartellini.push([X, Y, tw, 22, tg[0]]);
    g.fillStyle = tg[3] === 1 ? '#b35e44' : tg[3] === 2 ? '#f4c25b' : 'rgba(255,250,242,0.96)'; rr(g, X, Y, tw, 22, 11); g.fill();
    g.fillStyle = tg[3] === 1 ? '#fff' : '#1a1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tg[0], X + tw / 2, Y + 11.5);
  });
}
