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
      // Chi è spento da un filtro o da una ricerca non fa luce: prima, con «Vedi solo: al lavoro», brillavano
      // ancora tutti gli svegli e i due al lavoro non si distinguevano (Nicola, 9/12/2026).
      var c = statoDi(nm, o); if (!presente(c) && c !== 'A') return; if ((o.match && !o.match[nm]) || (o.filtro && o.filtro !== c)) return; var p = L.p[nm], cx = p[2] + p[4] / 2, cy = p[5] === -1 ? p[3] - 0.9 : p[3] + 0.1;
      pool(cx, cy, 2.6, c === 'A' ? 'rgba(255,200,110,0.3)' : c === 'L' ? 'rgba(110,240,222,0.5)' : 'rgba(140,165,255,0.42)');
    });
    var xr: any = stanzaTipo(L, 'x'); if (xr) pool(xr[2] + xr[4] / 2, xr[3] + xr[5] / 2 + 1, xr[4] * 0.55, stM === 'ok' ? 'rgba(90,220,140,0.16)' : stM === 'ferma' ? 'rgba(255,80,90,0.2)' : 'rgba(240,176,79,0.14)');
    if (L.lobby) { var lb = L.lobby; pool(lb[0] + lb[2] / 2, lb[1] + 5.0, 4.0, 'rgba(255,205,150,0.16)'); pool(lb[0] + lb[2] / 2, L.h - 0.5, 1.4, 'rgba(60,230,120,0.5)'); }
    if (L._caffe) pool(L._caffe[0], L._caffe[1] + 0.6, 1.6, 'rgba(255,90,100,0.18)');
    (L._lamp || []).forEach(function (l?: any) { pool(l[0], l[1], 1.5, 'rgba(255,215,140,0.26)'); });
    var zz: any = stanzaTipo(L, 'z'); if (zz) { pool(zz[2] + zz[4] / 2 + 1.2, zz[3] + 2.6, 5.0, 'rgba(110,140,255,0.16)'); pool(zz[2] + zz[4] / 2, zz[3] + zz[5] - 4, 4.5, 'rgba(255,200,140,0.1)'); }
    g.globalCompositeOperation = 'source-over';
  }
  // IL VELO: con una voce scelta in «Il punto», tutto il resto della pianta si scurisce e attorno a chi è di quella
  // voce resta un cerchio di luce. Prima gli altri erano solo più trasparenti, e di notte non si distinguevano
  // (Nicola, 9/12/2026 alle 23:55). Il velo si fa a parte e si buca: due cerchi vicini restano accesi tutti e due.
  if (o.filtro) {
    var vc = L._velo || (L._velo = document.createElement('canvas')); vc.width = W; vc.height = H;
    var vg = vc.getContext('2d'), rW = Math.max(2.2, 26 * px);
    vg.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.ox, dpr * cam.oy);
    vg.fillStyle = notte ? 'rgba(6,5,12,0.55)' : 'rgba(18,13,9,0.62)'; vg.fillRect(-1, -1, L.w + 2, L.h + 5);
    vg.globalCompositeOperation = 'destination-out';
    Object.keys(L.p).forEach(function (nm?: any) {
      if (statoDi(nm, o) !== o.filtro || (o.via && o.via[nm]) || (o.match && !o.match[nm])) return;
      var d: any = doveSta(L, nm, o); if (!d) return;
      var cy = d[1] - 0.35, gr = vg.createRadialGradient(d[0], cy, rW * 0.55, d[0], cy, rW); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      vg.fillStyle = gr; vg.fillRect(d[0] - rW, cy - rW, rW * 2, rW * 2);
    });
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(vc, 0, 0);
    // E una luce morbida nel colore della voce, sopra ognuno di loro: risaltano anche di notte, quando i vicini spenti
    // non fanno più luce (la prova misura il risalto: almeno una volta e mezzo quello senza voce).
    g.setTransform(dpr * cam.k, 0, 0, dpr * cam.k, dpr * cam.ox, dpr * cam.oy); g.globalCompositeOperation = 'lighter';
    Object.keys(L.p).forEach(function (nm?: any) {
      if (statoDi(nm, o) !== o.filtro || (o.via && o.via[nm]) || (o.match && !o.match[nm])) return;
      var d: any = doveSta(L, nm, o); if (!d) return;
      var cy = d[1] - 0.35, rl = rW * 0.62, gr = g.createRadialGradient(d[0], cy, 0, d[0], cy, rl); gr.addColorStop(0, trasparente(COL[o.filtro] || COL.L, 0.42)); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(d[0] - rl, cy - rl, rl * 2, rl * 2);
    });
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
    L._targhe.push([X, Y, bw, bh, lab]); // il segnalino, i fumetti e la busta le scansano (strato vivo); il nome serve alle prove
    g.fillStyle = 'rgba(28,22,18,0.88)'; rr(g, X, Y, bw, bh, 6); g.fill();
    g.fillStyle = lum; g.beginPath(); g.arc(X + 10, Y + bh / 2, 3.2, 0, 7); g.fill();
    g.fillStyle = '#fff6ea'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(lab, X + 17, Y + bh / 2 + 0.5);
    if (cnt) { g.fillStyle = 'rgba(255,246,234,0.6)'; g.fillText(cnt, X + bw - cw, Y + bh / 2 + 0.5); }
  };
  L._targhe = [];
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
/** Fino a tanti segnati insieme, il segnalino porta il nome scritto (8, Fibonacci). Oltre, il nome si legge passandoci sopra. */
export const SEGNA_NOMI = 8;
/** Oltre tanti segnati insieme (21, Fibonacci: per esempio i 101 svegli) niente goccia: restano l'anello e la luce, e i nomi degli uffici si leggono. */
export const SEGNA_GOCCE = 21;
// La scritta sulla pillola: scura sui colori chiari, chiara sul grigio scuro dei «mai usati».
const TESTO_SEGNO: any = { L: '#06231f', M: '#fff6ea' };
function trasparente(hex?: any, a?: any): any { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
// Il segnalino, in punti dello schermo: un anello che respira attorno alla persona e, sopra, la goccia (o la
// pillola col nome, che indica la persona con un filo), nel colore del suo stato. Torna dove sta ognuno
// ([x, y, largo, alto, nome, x persona, y persona]): il tocco e il passaggio del mouse guardano lì (Pianta.tsx),
// e la prova sullo schermo pure (c2-schermo).
function segnalini(g?: any, L?: any, o?: any, cam?: any, t?: any, lav?: any, pillola?: any, presi?: any, dpr?: any, lettera?: any): any {
  var cw = g.canvas.width / dpr, ch = g.canvas.height / dpr, colpi: any[] = [], TINTA = COL[lettera] || COL.L, SCRITTA = TESTO_SEGNO[lettera] || '#1a1410', scrive = lettera === 'L';
  lav.forEach(function (nm?: any) {
    var d: any = doveSta(L, nm, o); if (!d) return;
    var X = cam.ox + d[0] * cam.k, Yc = cam.oy + (d[1] - 0.35) * cam.k;
    if (X < -40 || X > cw + 40 || Yc < -40 || Yc > ch + 60) return;
    var resp = (Math.sin(t * 1.887 + (hh(nm) % 13)) + 1) / 2, rA = Math.max(13, cam.k * 1.3), Yt = Yc - rA - 2 - 2 * resp;
    g.fillStyle = trasparente(TINTA, 0.16); g.beginPath(); g.arc(X, Yc, rA, 0, 7); g.fill();
    g.globalAlpha = 0.55 + 0.45 * resp; g.strokeStyle = TINTA; g.lineWidth = 2; g.beginPath(); g.arc(X, Yc, rA + 2 * resp, 0, 7); g.stroke(); g.globalAlpha = 1;
    g.save(); g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 5; g.shadowOffsetY = 1;
    if (pillola[nm]) {
      g.font = '600 12px Inter, sans-serif';
      var nn = nm; while (g.measureText(nn).width > 155 && nn.length > 3) nn = nn.slice(0, -2) + '…';
      var w = g.measureText(nn).width + 34, h = 21, x0 = Math.max(4, Math.min(cw - w - 4, X - w / 2)), y0 = Yt - 5 - h, giu = false, b: any;
      // Non copre i nomi degli uffici né gli altri cartellini: se sopra la testa tocca qualcosa, scende sotto la
      // persona; se anche lì tocca, sale finché trova posto. In cima alla pianta, scende sotto.
      var ost = presi.concat(L._targhe || []), urta = function (y?: any) { for (var i = 0; i < ost.length; i++) { var q = ost[i]; if (x0 < q[0] + q[2] + 2 && x0 + w + 2 > q[0] && y < q[1] + (q[3] || 22) && y + h > q[1]) return q; } return null; };
      if (urta(y0)) { var yg = Yc + rA + 5; if (!urta(yg) && yg + h < ch - 2) { y0 = yg; giu = true; } else while ((b = urta(y0))) y0 = b[1] - h - 3; }
      if (y0 < 2 && !giu) { giu = true; y0 = Yc + rA + 5; }
      var pb = giu ? y0 : y0 + h, px = Math.max(x0 + 11, Math.min(x0 + w - 11, X));
      g.strokeStyle = TINTA; g.lineWidth = 2; g.beginPath(); g.moveTo(px, pb); g.lineTo(X, giu ? Yc + rA + 1 : Yt); g.stroke();
      g.fillStyle = TINTA; rr(g, x0, y0, w, h, h / 2); g.fill();
      g.beginPath(); g.moveTo(px - 5, pb); g.lineTo(px + 5, pb); g.lineTo(px, pb + (giu ? -5 : 5)); g.closePath(); g.fill();
      g.shadowColor = 'transparent';
      // Chi lavora ha tre puntini che scrivono; gli altri stati un puntino fermo.
      if (scrive) for (var k = 0; k < 3; k++) { g.fillStyle = trasparente(SCRITTA, 0.35 + 0.65 * ((Math.sin(t * 5.66 - k) + 1) / 2)); g.beginPath(); g.arc(x0 + 10 + k * 4.5, y0 + h / 2, 1.6, 0, 7); g.fill(); }
      else { g.fillStyle = SCRITTA; g.beginPath(); g.arc(x0 + 14.5, y0 + h / 2, 3, 0, 7); g.fill(); }
      g.fillStyle = SCRITTA; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(nn, x0 + 26, y0 + h / 2 + 0.5);
      presi.push([x0, y0, w]); colpi.push([x0, y0, w, h, nm, X, Yc]);
    } else if (lav.length <= SEGNA_GOCCE) {
      var cy = Yt - 13;
      g.fillStyle = TINTA; g.beginPath(); g.moveTo(X, Yt); g.bezierCurveTo(X - 3, Yt - 3, X - 8, Yt - 8, X - 8, cy); g.arc(X, cy, 8, Math.PI, 0); g.bezierCurveTo(X + 8, Yt - 8, X + 3, Yt - 3, X, Yt); g.closePath(); g.fill();
      g.shadowColor = 'transparent'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(X, cy, 3, 0, 7); g.fill();
      presi.push([X - 9, Yt - 22, 18]); colpi.push([X - 9, Yt - 22, 18, 23, nm, X, Yc]);
    }
    g.restore();
  });
  return colpi;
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
    // I fili: i colleghi a cui chi è scelto ha chiesto lavoro DAVVERO negli ultimi 30 giorni (Nicola, 11/12/2026: «vorrei
    // che quelle linee collegano i senior che quel senior ha chiesto di lavorare»). Prima erano la rubrica fissa del
    // mansionario, e animati sembravano lavoro in corso: ora vengono dal cartellino e stanno fermi, perché raccontano
    // lavoro già chiesto, non lavoro che scorre adesso.
    (o.colleghi || []).forEach(function (cn?: any, i?: any) {
      var d: any = doveSta(L, cn, o); if (!d || cn === o.sel) return;
      var mx = (s[0] + d[0]) / 2, my = Math.min(s[1], d[1]) - 5 - i * 1.6; if (my < 1) my = Math.max(s[1], d[1]) + 4 + i * 1.6;
      g.beginPath(); g.moveTo(s[0], s[1] - 0.4); g.quadraticCurveTo(mx, my, d[0], d[1] - 0.4); g.strokeStyle = 'rgba(233,160,132,0.95)'; g.lineWidth = 2.2 * px; g.setLineDash([7 * px, 6 * px]); g.stroke(); g.setLineDash([]);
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
  // IL SEGNALINO DI CHI LAVORA (Nicola, 9/12/2026: «non riesco a capire chi sta lavorando in questo momento,
  // mettigli un segnalino per identificarlo»). Da lontano una persona è di 5 punti e i tre puntini del suo
  // schermo non si vedono; di notte, poi, brillano anche i 101 svegli. Chi è «al lavoro» porta sopra la testa
  // una goccia color acqua con un anello che respira, della stessa misura in punti dello schermo a qualunque
  // ingrandimento. Il nome lo porta scritto quando lavorano in pochi (fino a SEGNA_NOMI) o quando è acceso
  // «Vedi solo: al lavoro»; con più gente basta passarci sopra. Il nome non sparisce sotto il mouse: è il
  // cartellino del passaggio a farsi da parte, altrimenti il segnalino lampeggerebbe.
  // Chi cammina ha già il suo cartellino giallo; chi è spento da un filtro o da una ricerca non lo porta.
  // Misure di Fibonacci (8, 13, 21 punti), respiro di 30 × 111 ms (skill `armonia`).
  // Con una voce scelta in «Il punto» (Nicola, 9/12/2026 alle 23:55: «quelli che hanno consegnato faccio ancora
  // fatica a distinguerli … si deve distinguere molto meglio il soggetto») il segnalino passa a chi è di quella
  // voce, nel suo colore: verde chi ha consegnato, rosso chi ha un errore, blu chi è sveglio, e così via.
  var segno = o.filtro || 'L';
  var lav = Object.keys(L.p).filter(function (nm?: any) { return statoDi(nm, o) === segno && !(o.via && o.via[nm]) && !(o.match && !o.match[nm]); });
  var conNome = o.filtro === 'L' || lav.length <= SEGNA_NOMI, pillola: any = {};
  lav.forEach(function (nm?: any) { if (conNome && !scritto[nm] && nm !== o.sel) pillola[nm] = 1; });
  if (o.hover && o.hover !== o.sel && L.p[o.hover] && !(o.via && o.via[o.hover]) && !pillola[o.hover]) { var hv: any = doveSta(L, o.hover, o), hc = statoDi(o.hover, o); tags.push([o.hover + ' · ' + (alPosto(L, o, o.hover) ? DOVE_POSTO[o.posto[o.hover]] : DOVE_ST[hc]), hv[0], hv[1] - 1.75, 0]); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var cw = g.canvas.width / dpr, presi: any[] = [];
  // Con una voce scelta, in alto a destra c'è il tasto «Vedi solo: … ✕» (Ufficio.tsx): nomi, cartellini e fumetti non ci
  // finiscono sotto. Il suo spazio è quello vero, misurato da Pianta.tsx; il riquadro fisso resta solo se la misura manca.
  var tf: any = o.filtro ? (o.tastoFiltro ? [o.tastoFiltro[0] - 4, o.tastoFiltro[1] - 4, o.tastoFiltro[2] + 8, o.tastoFiltro[3] + 8] : [cw - 293, 8, 285, 48]) : null;
  if (tf) presi.push(tf);
  L._cartellini = []; L._scelto = null;
  // La persona scelta tiene il suo nome al suo posto, colorato e sopra l'anello e i fili: si legge pulito.
  (L._nomi || []).forEach(function (n?: any) {
    if (n[4] !== o.sel) return;
    g.font = '600 12px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#b35e44'; rr(g, n[0], n[1], n[2], 19, 9); g.fill(); g.fillStyle = '#fff'; g.fillText(n[5], n[0] + n[2] / 2, n[1] + 10);
    L._scelto = n[4];
    presi.push([n[0], n[1], n[2]]); // i cartellini qui sotto lo scansano invece di coprirlo
  });
  // I segnalini, sotto ai cartellini: un cartellino (passaggio, colleghi, chi cammina) li scansa.
  L._segnalini = segnalini(g, L, o, cam, t, lav, pillola, presi, dpr, segno);
  // I compiti in viaggio (Nicola, 9/12/2026): sopra chi ha un tuo compito, un fumetto coi puntini e i minuti da quando
  // l'hai dato; un «!» rosso se l'ultimo è andato in errore. Solo dati veri: arrivano dalla coda dei compiti.
  L._fumetti = [];
  Object.keys(o.lavori || {}).forEach(function (nm?: any) {
    var lv = o.lavori[nm]; if (!L.p[nm] || (o.via && o.via[nm])) return;
    var d: any = doveSta(L, nm, o); if (!d) return;
    var X = cam.ox + d[0] * cam.k, Y = cam.oy + (d[1] - 1.7) * cam.k - 26, err = lv.s === 'errore';
    var min = Math.max(0, Math.round(((o.adesso || Date.now()) - lv.da) / 60000)), testo = err ? '!' : min < 1 ? 'ora' : min < 60 ? min + '′' : Math.floor(min / 60) + 'h';
    g.font = '700 11px Inter, sans-serif'; var tw = err ? 21 : Math.max(34, g.measureText(testo).width + 34);
    // Il posto del fumetto: accanto al segnalino di chi lavora, se la persona lo porta (nella stessa riga del suo
    // nome); se no sopra la testa; se lì copre il nome di un ufficio o della persona scelta, di fianco alla persona
    // (destra, poi sinistra), poi sotto. Se non c'è posto libero da nessuna parte, resta accanto alla persona nel primo
    // posto che non copre il nome di una stanza né il tasto «Vedi solo»: prima saliva sopra quello che toccava, e sul
    // telefono, con una voce scelta, finiva in cima alla pianta sopra i nomi (terzo collaudo del 10/12).
    var Yc = cam.oy + (d[1] - 0.35) * cam.k, rA = Math.max(13, cam.k * 1.3), chv = g.canvas.height / dpr;
    var ost = presi.concat(L._targhe || []);
    var urta = function (x?: any, y?: any) {
      if (x < 2 || x + tw > cw - 2 || y < 2 || y + 21 > chv - 2) return true;
      for (var j = 0; j < ost.length; j++) { var q = ost[j]; if (x < q[0] + q[2] + 2 && x + tw + 2 > q[0] && y < q[1] + (q[3] || 22) + 2 && y + 23 > q[1]) return true; }
      return false;
    };
    var posti: any[] = [], sg = (L._segnalini || []).find(function (e?: any) { return e[4] === nm; });
    if (sg) posti.push([Math.round(sg[0] + sg[2] + 5), Math.round(sg[1] + (sg[3] - 21) / 2)], [Math.round(sg[0] - 5 - tw), Math.round(sg[1] + (sg[3] - 21) / 2)]);
    posti.push([Math.round(X - tw / 2), Math.round(Y)], [Math.round(X + rA + 7), Math.round(Yc - 10)], [Math.round(X - rA - 7 - tw), Math.round(Yc - 10)]);
    // Sotto la persona: nella prima fila, sul telefono, sopra c'è l'etichetta della stanza e ai lati il bordo o i
    // vicini; prima il fumetto si fermava in cima, sopra l'etichetta (collaudo del 10/12).
    posti.push([Math.round(X - tw / 2), Math.round(Yc + rA * 0.6 + 6)], [Math.round(X + rA + 7), Math.round(Yc + rA * 0.6 + 6)], [Math.round(X - rA - 7 - tw), Math.round(Yc + rA * 0.6 + 6)]);
    var bx = posti[0][0], by = posti[0][1], trovato = false;
    var accanto = false;
    // Chi sta fuori dallo schermo tiene il fumetto con sé, fuori anche lui, tutto oltre il bordo che ha passato: dentro
    // la pianta non ne resta niente, né sopra un'altra persona né sopra il nome di una stanza. Conta il corpo intero alla
    // scala di adesso: seduta, la persona va da 1,1 caselle sopra il suo centro a 1,03 sotto, e 0,53 per lato. Sul
    // telefono senza ingrandire è larga pochi punti, e chi sta 4 punti oltre il bordo non si vede già più; ingrandita col
    // pizzico è larga 35 punti, e chi ha il centro oltre il bordo ne mostra ancora metà, che tiene il suo fumetto.
    // Sul telefono è fuori un senior su tre (70 su 202 a 375 punti) e, con un ufficio aperto, chiunque sia nelle altre
    // stanze. Prima il fumetto veniva tirato dentro e si posava sul bordo, in un'altra stanza (quinto collaudo del 10/12);
    // poi restava dentro per chi era appena oltre il bordo, perché contava il cerchio attorno (sesto collaudo del 10/12);
    // poi, contando il centro, spariva a chi col pizzico restava tagliato a metà dal bordo (settimo collaudo dell'11/12).
    var mezzo = 0.55 * cam.k;
    var fx = X + mezzo < 0 ? -1 : X - mezzo > cw ? 1 : 0, fy = Yc + 1.05 * cam.k < 0 ? -1 : Yc - 1.1 * cam.k > chv ? 1 : 0;
    if (fx || fy) {
      var nat = posti[posti.length - (fy > 0 ? 3 : 6)];
      bx = fx < 0 ? Math.min(nat[0], -tw - 2) : fx > 0 ? Math.max(nat[0], cw + 2) : nat[0];
      by = fy < 0 ? Math.min(nat[1], -23) : fy > 0 ? Math.max(nat[1], chv + 2) : nat[1];
      trovato = true;
    }
    for (var pi = 0; pi < posti.length && !trovato; pi++) if (!urta(posti[pi][0], posti[pi][1])) { bx = posti[pi][0]; by = posti[pi][1]; trovato = true; accanto = !!sg && pi < 2; }
    if (!trovato) {
      // Nessuno dei posti vicini è libero. In ordine:
      // 1) il posto più vicino libero da TUTTO (nomi, segnalini, fumetti dei vicini, nomi di stanze, tasto «Vedi solo»),
      //    cercato a passi di 4 px sotto la persona e sopra la testa, e a ogni passo anche un po' di lato;
      // 2) uno dei posti vicini che non copre il nome di una stanza, il tasto né un altro fumetto (un nome di persona sì);
      // 3) la stessa ricerca a passi del punto 1, con la regola del punto 2.
      // Mai sopra il fumetto di un vicino: due fumetti uno sull'altro nascondono il «!» rosso e il tocco apre la persona
      // sbagliata. Col punto 2 messo prima del punto 1, le coppie di vicini coi fumetti sovrapposti erano passate da 0 a
      // 17 su 70 (quarto collaudo del 10/12). Nella prima fila del telefono, con una voce scelta, il punto 1 porta il
      // fumetto sotto la persona, fuori dal tasto (terzo collaudo del 10/12).
      var duri = (L._targhe || []).concat(tf ? [tf] : [], L._fumetti);
      var copreDuro = function (x?: any, y?: any) {
        if (x < 2 || x + tw > cw - 2 || y < 2 || y + 21 > chv - 2) return true;
        for (var j = 0; j < duri.length; j++) { var q = duri[j]; if (x < q[0] + q[2] + 2 && x + tw + 2 > q[0] && y < q[1] + (q[3] || 22) + 2 && y + 23 > q[1]) return true; }
        return false;
      };
      var su = posti[posti.length - 6], giu = posti[posti.length - 3], lati = [0, 24, -24, 48, -48];
      var cerca = function (va?: any) {
        for (var d = 4; d <= 160; d += 4) for (var k = 0; k < 2; k++) {
          var base = k ? su : giu, yy = k ? base[1] - d : base[1] + d;
          if (yy < 2 || yy > chv - 23) continue;
          for (var li = 0; li < lati.length; li++) { var xx = Math.max(2, Math.min(cw - 2 - tw, base[0] + lati[li])); if (va(xx, yy)) return [xx, yy]; }
        }
        return null;
      };
      var posto: any = cerca(function (x?: any, y?: any) { return !urta(x, y); });
      if (!posto) for (var pj = 0; pj < posti.length && !posto; pj++) if (!copreDuro(posti[pj][0], posti[pj][1])) { posto = posti[pj]; accanto = !!sg && pj < 2; }
      if (!posto) posto = cerca(function (x?: any, y?: any) { return !copreDuro(x, y); });
      if (posto) { bx = posto[0]; by = posto[1]; } else { bx = Math.max(2, Math.min(cw - 2 - tw, giu[0])); by = Math.max(2, Math.min(chv - 23, giu[1])); }
    }
    g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, bx + 1, by + 2, tw, 21, 11); g.fill();
    g.fillStyle = err ? '#ef6b7d' : lv.s === 'attesa' ? '#fff3dc' : '#e6fbf7'; rr(g, bx, by, tw, 21, 11); g.fill();
    // La coda del fumetto: due puntini dal bordo più vicino verso la testa, sopra o di fianco. Accanto al segnalino
    // non serve: è già attaccato al nome della persona.
    var hx = X, hy = Yc - rA * 0.4, di = hy > by && hy < by + 21, ax = di ? (hx > bx + tw ? bx + tw : bx) : Math.max(bx + 9, Math.min(bx + tw - 9, hx)), ay = di ? by + 10.5 : hy < by ? by : by + 21;
    if (!accanto) { g.beginPath(); g.arc(ax + (hx - ax) * 0.25, ay + (hy - ay) * 0.25, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(ax + (hx - ax) * 0.5, ay + (hy - ay) * 0.5, 1.6, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (err) { g.fillStyle = '#fff'; g.fillText('!', bx + tw / 2, by + 11); }
    else {
      for (var i = 0; i < 3; i++) { var a = o.fermo ? 0.75 : 0.3 + 0.7 * ((Math.sin(t * 6 - i * 0.9) + 1) / 2); g.fillStyle = lv.s === 'attesa' ? 'rgba(176,118,32,' + a + ')' : 'rgba(31,138,124,' + a + ')'; g.beginPath(); g.arc(bx + 9 + i * 6, by + 10.5, 2.1, 0, 7); g.fill(); }
      g.fillStyle = '#3a2f26'; g.textAlign = 'left'; g.fillText(testo, bx + 27, by + 11.5);
    }
    // Dopo il nome, dove sta la persona sullo schermo: le prove guardano che il fumetto resti con lei.
    L._fumetti.push([bx, by, tw, 21, nm, Math.round(X), Math.round(Yc)]);
    presi.push([bx, by, tw]);
  });
  // La posta sulla scrivania di Nicola: le risposte arrivate e non ancora aperte. Si tocca per leggerle.
  L._posta = null;
  if (o.posta && L.n) {
    var PX = cam.ox + (L.n[0] + L.n[2] / 2) * cam.k, PY = cam.oy + (L.n[1] - 0.6) * cam.k - 40, sal = o.fermo ? 0 : Math.sin(t * 3) * 1.5;
    var ex = Math.round(PX - 14), ey = Math.round(PY + sal);
    // Non copre il nome dell'ufficio («Nicola») né un fumetto, e non esce dalla pianta. Prima scivolava a destra di
    // etichetta in etichetta e finiva fuori dalla tela su quasi ogni schermo (collaudo del 10/12): adesso prova pochi
    // posti vicini — dov'è, sopra e sotto il nome che tocca, ai suoi lati — e prende il primo libero. Se la scrivania di
    // Nicola è fuori dalla vista (pianta trascinata), la busta resta con lei, fuori dalla vista.
    var chP = g.canvas.height / dpr, ostP = presi.concat(L._targhe || []);
    var dentroP = function (x?: any, y?: any) { return x - 4 >= 2 && x + 37 <= cw - 2 && y - 9 >= 2 && y + 23 <= chP - 2; };
    var tocca = function (x?: any, y?: any) { for (var k = 0; k < ostP.length; k++) { var q = ostP[k]; if (x - 4 < q[0] + q[2] + 2 && x + 37 > q[0] && y - 9 < q[1] + (q[3] || 22) + 2 && y + 23 > q[1]) return q; } return null; };
    if (dentroP(ex, ey)) {
      var q0: any = tocca(ex, ey);
      if (q0) {
        var qh = q0[3] || 22, provePosta = [[ex, Math.round(q0[1] - 25)], [ex, Math.round(q0[1] + qh + 11)], [Math.round(q0[0] - 39), ey], [Math.round(q0[0] + q0[2] + 6), ey], [Math.round(q0[0] - 39), Math.round(q0[1] - 25)], [Math.round(q0[0] + q0[2] + 6), Math.round(q0[1] - 25)]];
        for (var pp = 0; pp < provePosta.length; pp++) if (dentroP(provePosta[pp][0], provePosta[pp][1]) && !tocca(provePosta[pp][0], provePosta[pp][1])) { ex = provePosta[pp][0]; ey = provePosta[pp][1]; break; }
      }
    }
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
