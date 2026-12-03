// Illustrazioni di MyCity, disegnate a codice (SVG) nei colori del marchio.
// Ogni funzione riceve il tempo t (secondi dall'inizio della scena) e restituisce l'SVG 1080×1920.
// Il soggetto sta fra y=250 e y=1150: sotto c'è il piano su cui si appoggia la scheda del testo.
// Nessuna foto, nessun luogo vero riconoscibile: atmosfere dell'Emilia (mattoni, portici, nebbia).
(function () {
  const C = {
    terra: '#C0492C', terraScuro: '#A03B25', terraChiaro: '#E47A5A', mattone: '#B4563A', ocra: '#D9A066',
    senape: '#E8A33D', senapeChiaro: '#F4BC53', oliva: '#5A7C42', olivaScuro: '#475F35', bordeaux: '#B82A28',
    ink: '#2C2A28', panna: '#FBF7F0', carta: '#F3EADB', crema: '#F7E7CE', luce: '#FFD98A', notte: '#3A2620', notte2: '#4E2F25',
  };
  const rnd = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const svg = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" preserveAspectRatio="xMidYMid slice">
    <defs>
      <filter id="grana" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .17 0 0 0 0 .16 0 0 0 0 .15 0 0 0 .09 0"/></filter>
      <radialGradient id="alone" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.luce}" stop-opacity=".85"/><stop offset="1" stop-color="${C.luce}" stop-opacity="0"/></radialGradient>
      <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D9B8"/><stop offset=".55" stop-color="#FBEBD6"/><stop offset="1" stop-color="${C.panna}"/></linearGradient>
      <linearGradient id="cieloNotte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241614"/><stop offset=".6" stop-color="${C.notte}"/><stop offset="1" stop-color="${C.notte2}"/></linearGradient>
      <linearGradient id="nebbia" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="${bg || 'url(#cielo)'}"/>${inner}
    <rect width="1080" height="1920" filter="url(#grana)" opacity=".9"/></svg>`;

  // ——— Mattoni da costruzione ———
  function facciata(x, y, w, h, col, r, opt = {}) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
    s += `<rect x="${x - 8}" y="${y - 18}" width="${w + 16}" height="22" fill="${C.terraScuro}" opacity=".55"/>`; // cornicione
    const piani = opt.piani || 3, colonne = Math.max(2, Math.round(w / 150));
    const fh = (h - (opt.portico ? 300 : 120)) / piani;
    for (let p = 0; p < piani; p++) for (let c = 0; c < colonne; c++) {
      const fw = w / colonne, wx = x + c * fw + fw * 0.28, wy = y + 40 + p * fh, ww = fw * 0.44, wh = fh * 0.62;
      const accesa = opt.notte ? r() < 0.45 : r() < 0.12;
      s += `<rect x="${wx - 6}" y="${wy - 6}" width="${ww + 12}" height="${wh + 12}" rx="3" fill="${C.carta}" opacity=".55"/>`;
      s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="2" fill="${accesa ? C.luce : (opt.notte ? '#2a1a16' : '#7B4A35')}"/>`;
      if (!accesa || r() < 0.5) { // persiane verdi
        s += `<rect x="${wx - ww * 0.42}" y="${wy}" width="${ww * 0.4}" height="${wh}" fill="${C.olivaScuro}"/><rect x="${wx + ww + ww * 0.02}" y="${wy}" width="${ww * 0.4}" height="${wh}" fill="${C.olivaScuro}"/>`;
        for (let k = 1; k < 6; k++) s += `<line x1="${wx - ww * 0.42}" x2="${wx - ww * 0.02}" y1="${wy + (wh * k) / 6}" y2="${wy + (wh * k) / 6}" stroke="${C.oliva}" stroke-width="3"/><line x1="${wx + ww * 1.02}" x2="${wx + ww * 1.42}" y1="${wy + (wh * k) / 6}" y2="${wy + (wh * k) / 6}" stroke="${C.oliva}" stroke-width="3"/>`;
      }
    }
    if (opt.portico) { // archi del portico al piano terra
      const n = Math.max(2, Math.round(w / 170)), aw = w / n, top = y + h - 260;
      s += `<rect x="${x}" y="${top}" width="${w}" height="260" fill="${opt.notte ? '#1f1411' : '#5E3526'}"/>`;
      for (let i = 0; i < n; i++) {
        const ax = x + i * aw;
        s += `<path d="M${ax} ${top} h${aw} v260 h-${aw * 0.14} v-150 a${aw * 0.36} ${aw * 0.36} 0 0 0 -${aw * 0.72} 0 v150 h-${aw * 0.14} z" fill="${col}"/>`;
        if (opt.luciPortico) s += `<circle cx="${ax + aw / 2}" cy="${top + 140}" r="70" fill="url(#alone)" opacity=".6"/>`;
      }
    }
    return s;
  }
  function selciato(y, notte) {
    let s = `<rect x="0" y="${y}" width="1080" height="${1920 - y}" fill="${notte ? '#2B1C17' : '#D8C3A5'}"/>`;
    const r = rnd(11);
    for (let row = 0; row < 26; row++) for (let i = 0; i < 18; i++) {
      const w = 54 + r() * 20, x = i * 62 - (row % 2) * 30, yy = y + 18 + row * 30;
      s += `<rect x="${x}" y="${yy}" width="${w}" height="22" rx="9" fill="${notte ? '#3A271F' : '#CDB491'}" opacity="${0.5 + r() * 0.5}"/>`;
    }
    return s;
  }
  function lampione(x, y, acceso) {
    return `<rect x="${x - 5}" y="${y}" width="10" height="330" fill="${C.ink}"/><path d="M${x - 26} ${y} h52 l-10 -46 h-32 z" fill="${C.ink}"/>
      <rect x="${x - 16}" y="${y - 40}" width="32" height="36" fill="${acceso ? C.luce : '#E9D8BC'}"/>${acceso ? `<circle cx="${x}" cy="${y - 20}" r="110" fill="url(#alone)"/>` : ''}`;
  }
  function nebbia(t, y, op = 1) {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const dx = ((t * (14 + i * 6) + i * 260) % 1700) - 600;
      s += `<rect x="${dx}" y="${y + i * 70}" width="1300" height="90" rx="45" fill="url(#nebbia)" opacity="${0.55 * op}"/>`;
    }
    return s;
  }
  function pagnotta(x, y, s = 1, col = C.ocra) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="96" ry="18" fill="${C.ink}" opacity=".12"/>
      <path d="M-92 0 C-92 -70 92 -70 92 0 Z" fill="${col}"/><path d="M-80 -6 C-70 -54 70 -54 80 -6" fill="none" stroke="#F0C27E" stroke-width="10" opacity=".55"/>
      <path d="M-40 -48 l22 34 M0 -56 l22 38 M40 -48 l20 32" stroke="#9A5A2A" stroke-width="8" stroke-linecap="round"/></g>`;
  }
  function filone(x, y, rot = 0, s = 1) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-150" y="-26" width="300" height="52" rx="26" fill="#D4924B"/>
      <path d="M-100 -14 l26 26 M-40 -14 l26 26 M20 -14 l26 26 M80 -14 l26 26" stroke="#9A5A2A" stroke-width="7" stroke-linecap="round"/></g>`;
  }
  function barattolo(x, y, w, h, fill, tappo = C.oliva, etichetta = C.panna) {
    return `<g><ellipse cx="${x + w / 2}" cy="${y + h + 6}" rx="${w * 0.55}" ry="10" fill="${C.ink}" opacity=".12"/>
      <rect x="${x}" y="${y + 18}" width="${w}" height="${h - 18}" rx="${w * 0.16}" fill="${fill}"/>
      <rect x="${x + w * 0.08}" y="${y + 26}" width="${w * 0.14}" height="${h * 0.6}" rx="${w * 0.07}" fill="#fff" opacity=".28"/>
      <rect x="${x - 4}" y="${y}" width="${w + 8}" height="28" rx="6" fill="${tappo}"/>
      <rect x="${x + w * 0.14}" y="${y + h * 0.42}" width="${w * 0.72}" height="${h * 0.3}" rx="6" fill="${etichetta}"/>
      <rect x="${x + w * 0.24}" y="${y + h * 0.5}" width="${w * 0.52}" height="8" rx="4" fill="${C.terra}" opacity=".6"/>
      <rect x="${x + w * 0.3}" y="${y + h * 0.58}" width="${w * 0.4}" height="6" rx="3" fill="${C.ink}" opacity=".25"/></g>`;
  }
  function bottiglia(x, y, h, fill) {
    return `<g><ellipse cx="${x + 34}" cy="${y + h + 6}" rx="40" ry="9" fill="${C.ink}" opacity=".12"/>
      <path d="M${x + 20} ${y} h28 v${h * 0.18} c0 18 20 26 20 50 v${h * 0.82 - 50} a10 10 0 0 1 -10 10 h-68 a10 10 0 0 1 -10 -10 v-${h * 0.82 - 50} c0 -24 20 -32 20 -50 z" fill="${fill}" opacity=".95"/>
      <rect x="${x + 16}" y="${y - 12}" width="36" height="18" rx="4" fill="${C.oliva}"/>
      <rect x="${x - 4}" y="${y + h * 0.5}" width="76" height="${h * 0.26}" fill="${C.panna}"/><rect x="${x + 6}" y="${y + h * 0.58}" width="56" height="7" rx="3" fill="${C.oliva}" opacity=".7"/></g>`;
  }
  function tazzina(x, y, t, s = 1) {
    let vap = '';
    for (let i = 0; i < 3; i++) {
      const ph = t * 1.2 + i * 2.1, o = 0.35 + 0.3 * Math.sin(ph);
      vap += `<path d="M${-30 + i * 30} -70 c-26 -40 26 -70 0 -110 c-22 -34 18 -60 4 -90" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${o.toFixed(2)}" transform="translate(0 ${-((t * 18 + i * 20) % 40)})"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${vap}<ellipse cx="0" cy="96" rx="190" ry="38" fill="${C.carta}"/><ellipse cx="0" cy="90" rx="190" ry="34" fill="#fff"/>
      <path d="M-120 -40 h240 c0 110 -40 150 -120 150 s-120 -40 -120 -150 z" fill="#fff"/><path d="M120 -10 c70 0 70 80 0 80" fill="none" stroke="#fff" stroke-width="24"/>
      <ellipse cx="0" cy="-40" rx="120" ry="26" fill="#6B3E23"/><ellipse cx="-20" cy="-44" rx="60" ry="10" fill="#A9693B" opacity=".7"/>
      <path d="M-120 -40 h240" stroke="${C.terra}" stroke-width="0"/><rect x="-118" y="10" width="236" height="16" fill="${C.terra}" opacity=".85"/></g>`;
  }
  function cornetto(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-130 30 C-110 -60 110 -60 130 30 C80 10 40 50 0 40 C-40 50 -80 10 -130 30Z" fill="#D9963F"/>
      <path d="M-60 -24 l20 50 M0 -40 l0 70 M60 -24 l-20 50" stroke="#A8652A" stroke-width="8" stroke-linecap="round"/></g>`;
  }
  function bici(x, y, t, s = 1, carico = true) {
    const a = (t * 360 * 1.4) % 360;
    const ruota = (cx) => `<g transform="translate(${cx} 0)"><circle r="78" fill="none" stroke="${C.ink}" stroke-width="12"/><circle r="10" fill="${C.ink}"/>
      <g transform="rotate(${a})">${[0, 30, 60, 90, 120, 150].map((d) => `<line x1="0" y1="0" x2="${(78 * Math.cos((d * Math.PI) / 180)).toFixed(1)}" y2="${(78 * Math.sin((d * Math.PI) / 180)).toFixed(1)}" stroke="${C.ink}" stroke-width="3"/><line x1="0" y1="0" x2="${(-78 * Math.cos((d * Math.PI) / 180)).toFixed(1)}" y2="${(-78 * Math.sin((d * Math.PI) / 180)).toFixed(1)}" stroke="${C.ink}" stroke-width="3"/>`).join('')}</g></g>`;
    const cesto = carico ? `<g transform="translate(250 -170)"><rect x="-110" y="-20" width="220" height="120" rx="14" fill="#C68B4E"/>
      ${[0, 1, 2, 3].map((i) => `<line x1="-110" x2="110" y1="${i * 28}" y2="${i * 28}" stroke="#9A6534" stroke-width="5"/>`).join('')}
      <rect x="-80" y="-100" width="80" height="110" rx="6" fill="${C.carta}"/><path d="M-80 -100 l40 -16 l40 16" fill="${C.crema}"/>
      ${filone(40, -60, -60, 0.55)}<circle cx="70" cy="-30" r="30" fill="${C.oliva}"/><rect x="-18" y="-60" width="40" height="60" rx="8" fill="${C.senape}"/></g>` : '';
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="130" cy="86" rx="260" ry="16" fill="${C.ink}" opacity=".12"/>${ruota(0)}${ruota(260)}
      <path d="M0 0 L90 -120 L210 -120 L260 0 M90 -120 L130 0 L210 -120 M130 0 L0 0 M76 -150 h50 M210 -120 l-12 -60 h40" fill="none" stroke="${C.terra}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="60" y="-164" width="70" height="18" rx="9" fill="${C.ink}"/>${cesto}</g>`;
  }
  function regalo(x, y, w, col, nastro, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="${w * 0.5 + 8}" rx="${w * 0.62}" ry="14" fill="${C.ink}" opacity=".14"/>
      <rect x="${-w / 2}" y="${-w * 0.3}" width="${w}" height="${w * 0.8}" rx="10" fill="${col}"/><rect x="${-w / 2 - 12}" y="${-w * 0.44}" width="${w + 24}" height="${w * 0.2}" rx="10" fill="${col}" stroke="${C.ink}" stroke-opacity=".08" stroke-width="4"/>
      <rect x="-18" y="${-w * 0.44}" width="36" height="${w * 0.94}" fill="${nastro}"/>
      <path d="M0 ${-w * 0.44} c-70 -90 -150 -20 -60 0 z M0 ${-w * 0.44} c70 -90 150 -20 60 0 z" fill="${nastro}"/></g>`;
  }
  function stelle(t, n, seed, area = [0, 0, 1080, 900]) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = area[0] + r() * area[2], y = area[1] + r() * area[3], ph = r() * 6.28, z = 2 + r() * 4;
      s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z.toFixed(1)}" fill="#FFE9B8" opacity="${(0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + ph))).toFixed(2)}"/>`;
    }
    return s;
  }
  function neve(t, n, seed) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x0 = r() * 1080, sp = 40 + r() * 70, z = 3 + r() * 6, ph = r() * 6.28;
      const y = ((r() * 1920 + t * sp) % 1980) - 30, x = x0 + Math.sin(t * 0.8 + ph) * 26;
      s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z.toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
    }
    return s;
  }
  function festone(t, y0, seed) { // filo di luci che attraversa la strada
    let s = `<path d="M-20 ${y0} Q540 ${y0 + 160} 1100 ${y0}" fill="none" stroke="#1a100d" stroke-width="5"/>`;
    const r = rnd(seed);
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, x = -20 + u * 1120, y = y0 + 160 * 2 * u * (1 - u) * 1 + 6;
      const col = [C.luce, C.senapeChiaro, '#FFB38A', '#FFF1C9'][i % 4], on = 0.55 + 0.45 * Math.abs(Math.sin(t * 2 + r() * 6));
      s += `<circle cx="${x.toFixed(0)}" cy="${(y + 14).toFixed(0)}" r="40" fill="url(#alone)" opacity="${(on * 0.7).toFixed(2)}"/><circle cx="${x.toFixed(0)}" cy="${(y + 14).toFixed(0)}" r="11" fill="${col}" opacity="${on.toFixed(2)}"/>`;
    }
    return s;
  }
  function stradina(t, opt = {}) {
    const r = rnd(opt.seed || 3), notte = !!opt.notte;
    const cols = notte ? ['#5A3328', '#6A3A2B', '#4E2C23'] : [C.mattone, C.ocra, C.terraChiaro, '#C77B4E'];
    let s = '';
    const dx = Math.sin(t * 0.25) * 10; // un filo di parallasse
    s += `<g transform="translate(${-dx * 0.5} 0)">${facciata(-60, 330, 420, 900, cols[0], r, { portico: true, notte, luciPortico: notte, piani: 3 })}
      ${facciata(360, 250, 400, 980, cols[1], r, { portico: true, notte, luciPortico: notte, piani: 4 })}
      ${facciata(760, 360, 400, 870, cols[2 % cols.length], r, { portico: true, notte, luciPortico: notte, piani: 3 })}</g>`;
    s += selciato(1230, notte);
    s += `<g transform="translate(${dx} 0)">${lampione(330, 900, notte || opt.lampioniAccesi)}${lampione(980, 940, notte || opt.lampioniAccesi)}</g>`;
    return s;
  }

  // ——— Le scene ———
  const SCENE = {
    portici(t) {
      return svg(stradina(t, { seed: 5 }) + nebbia(t, 900, 1) + nebbia(t + 40, 1150, 0.7));
    },
    nebbia(t) {
      return svg(stradina(t, { seed: 9, lampioniAccesi: true }) + nebbia(t, 640, 1.3) + nebbia(t + 20, 980, 1.2) + nebbia(t + 60, 1240, 1));
    },
    saracinesca(t) {
      const p = ease(t / 2.2) * 0.62 + 0.08; // si alza
      let s = facciata(0, 160, 1080, 1100, C.mattone, rnd(21), { piani: 1 });
      s += `<rect x="150" y="560" width="780" height="660" fill="#3A2016"/>`;
      s += `<rect x="170" y="580" width="740" height="640" fill="${C.luce}" opacity=".9"/><circle cx="540" cy="900" r="420" fill="url(#alone)"/>`;
      s += `<rect x="170" y="1010" width="740" height="210" fill="#8A5634"/><rect x="170" y="1000" width="740" height="18" fill="#6E4127"/>`;
      s += pagnotta(300, 1000, 0.9) + pagnotta(520, 1000, 1.05, '#C98742') + pagnotta(740, 1000, 0.85);
      s += filone(420, 880, -8, 0.7) + filone(680, 860, 6, 0.6);
      const h = 640 * (1 - p);
      s += `<g><rect x="170" y="580" width="740" height="${h}" fill="#9AA0A3"/>`;
      for (let y = 580; y < 580 + h; y += 26) s += `<rect x="170" y="${y}" width="740" height="4" fill="#7D8386"/><rect x="170" y="${y + 4}" width="740" height="3" fill="#B9BEC0"/>`;
      s += `<rect x="170" y="${580 + h - 16}" width="740" height="20" fill="#6E7477"/><rect x="510" y="${580 + h - 12}" width="60" height="10" rx="4" fill="#4c5153"/></g>`;
      s += `<path d="M120 520 h840 l-50 70 h-740 z" fill="${C.terra}"/>`;
      for (let i = 0; i < 10; i++) s += `<path d="M${170 + i * 74} 590 l37 0 l-6 40 a16 16 0 0 1 -25 0 z" fill="${i % 2 ? C.panna : C.terra}"/>`;
      s += selciato(1250, false) + nebbia(t, 1150, 0.6);
      return svg(s);
    },
    pane(t) {
      let s = `<rect x="0" y="0" width="1080" height="1920" fill="${C.crema}"/>`;
      for (let i = 0; i < 6; i++) s += `<rect x="0" y="${180 + i * 150}" width="1080" height="10" fill="#E6CFAE"/>`;
      s += `<rect x="0" y="1080" width="1080" height="840" fill="#9A6236"/><rect x="0" y="1070" width="1080" height="26" fill="#7C4C29"/>`;
      for (let i = 0; i < 9; i++) s += `<line x1="0" x2="1080" y1="${1120 + i * 70}" y2="${1120 + i * 70}" stroke="#8A5530" stroke-width="4" opacity=".6"/>`;
      s += `<rect x="90" y="560" width="900" height="16" rx="8" fill="#7C4C29"/><rect x="90" y="300" width="900" height="16" rx="8" fill="#7C4C29"/>`;
      s += pagnotta(250, 560, 0.9) + pagnotta(480, 560, 0.75, '#C98742') + pagnotta(700, 560, 0.95) + pagnotta(890, 560, 0.7, '#D8A15C');
      s += filone(330, 270, -4, 0.8) + filone(760, 270, 3, 0.75);
      s += pagnotta(330, 1060, 1.6) + filone(720, 1010, -14, 1.2) + pagnotta(820, 1080, 1.1, '#C98742');
      const r = rnd(4); // farina che vola
      for (let i = 0; i < 40; i++) {
        const x = r() * 1080, y = 700 + r() * 380 - ((t * (20 + r() * 30)) % 300), z = 2 + r() * 4;
        s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z.toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`;
      }
      s += `<circle cx="540" cy="700" r="560" fill="url(#alone)" opacity=".35"/>`;
      return svg(s, C.crema);
    },
    barattoli(t) {
      let s = `<rect width="1080" height="1920" fill="#F1E2C8"/>`;
      for (let x = 0; x < 1080; x += 120) s += `<rect x="${x}" y="0" width="4" height="1920" fill="#E4D0AE"/>`;
      const sh = (y) => `<rect x="60" y="${y}" width="960" height="24" rx="6" fill="#8A5634"/><rect x="60" y="${y + 24}" width="960" height="10" fill="#6E4127" opacity=".6"/>`;
      const bob = (i) => Math.sin(t * 1.4 + i) * 3;
      s += sh(560) + sh(1000);
      s += barattolo(110, 380 + bob(1), 150, 180, '#E8A33D') + barattolo(300, 400 + bob(2), 130, 160, '#C9D27A', C.terra) + bottiglia(480, 330 + bob(3), 230, '#F6F2EA') + barattolo(620, 380 + bob(4), 150, 180, '#E2C9A0', C.ink) + barattolo(810, 360 + bob(5), 150, 200, '#7EA04F', C.terra);
      s += bottiglia(140, 760 + bob(6), 240, '#F6F2EA') + barattolo(300, 820 + bob(7), 160, 180, '#D9963F') + barattolo(500, 840 + bob(8), 140, 160, '#C0492C', C.oliva) + barattolo(680, 800 + bob(9), 170, 200, '#E8A33D', C.ink) + bottiglia(880, 770 + bob(10), 230, '#F6F2EA');
      s += `<rect x="0" y="1230" width="1080" height="690" fill="#9A6236"/><rect x="0" y="1220" width="1080" height="20" fill="#7C4C29"/>`;
      s += `<g transform="translate(540 1180)">${barattolo(-90, -260, 180, 250, '#E8A33D', C.terra)}<path d="M120 -230 l60 -150" stroke="#9A6534" stroke-width="16" stroke-linecap="round"/><ellipse cx="185" cy="-392" rx="26" ry="38" fill="#C68B4E"/></g>`;
      s += `<circle cx="540" cy="760" r="620" fill="url(#alone)" opacity=".3"/>`;
      return svg(s, '#F1E2C8');
    },
    caffe(t) {
      let s = `<rect width="1080" height="1920" fill="#EADCC3"/>`;
      s += `<rect x="0" y="980" width="1080" height="940" fill="#B07A4C"/>`;
      for (let i = 0; i < 12; i++) s += `<line x1="0" x2="1080" y1="${1000 + i * 70}" y2="${1000 + i * 70}" stroke="#9A6538" stroke-width="5" opacity=".5"/>`;
      s += `<rect x="560" y="300" width="380" height="520" rx="20" fill="${C.carta}" transform="rotate(8 750 560)"/>`;
      for (let i = 0; i < 9; i++) s += `<rect x="610" y="${360 + i * 48}" width="${i % 3 === 0 ? 280 : 240}" height="14" rx="7" fill="${C.ink}" opacity=".18" transform="rotate(8 750 560)"/>`;
      s += `<rect x="140" y="330" width="300" height="420" rx="150" fill="${C.luce}" opacity=".35"/>`;
      s += tazzina(420, 980, t, 1.25) + cornetto(830, 1060, 1.1);
      s += `<circle cx="300" cy="600" r="480" fill="url(#alone)" opacity=".35"/>`;
      return svg(s, '#EADCC3');
    },
    bici(t) {
      let s = stradina(t * 0.3, { seed: 13 });
      const x = -420 + ((t * 230) % 1700);
      s += bici(x, 1230, t, 1.15);
      s += nebbia(t, 1120, 0.5);
      return svg(s);
    },
    telefono() { return null; }, // gestito dal motore con le schermate vere
    natale(t) {
      let s = stradina(t, { seed: 17, notte: true });
      s += festone(t, 420, 2) + festone(t + 1, 620, 5) + stelle(t, 40, 9, [0, 0, 1080, 380]);
      s += `<g transform="translate(540 240)"><path d="M0 -70 L20 -20 L72 -20 L30 12 L46 64 L0 32 L-46 64 L-30 12 L-72 -20 L-20 -20 Z" fill="${C.senapeChiaro}"/><circle r="150" fill="url(#alone)" opacity="${(0.6 + 0.3 * Math.sin(t * 2)).toFixed(2)}"/></g>`;
      s += neve(t, 70, 4);
      return svg(s, 'url(#cieloNotte)');
    },
    regalo(t) {
      let s = `<rect width="1080" height="1920" fill="url(#cieloNotte)"/>` + stelle(t, 50, 3, [0, 0, 1080, 1000]);
      s += `<rect x="0" y="1120" width="1080" height="800" fill="#5E3526"/><rect x="0" y="1110" width="1080" height="20" fill="#4A281C"/>`;
      s += `<circle cx="540" cy="780" r="560" fill="url(#alone)" opacity=".4"/>`;
      const b = (i) => Math.sin(t * 1.5 + i) * 6;
      s += regalo(300, 1010 + b(1), 260, C.terra, C.senape) + regalo(640, 960 + b(2), 330, C.oliva, C.panna) + regalo(870, 1050 + b(3), 200, C.senape, C.terra);
      s += `<g transform="translate(540 330)"><path d="M0 -60 L18 -18 L62 -18 L26 10 L40 56 L0 28 L-40 56 L-26 10 L-62 -18 L-18 -18 Z" fill="${C.luce}"/><circle r="120" fill="url(#alone)"/></g>`;
      s += neve(t, 50, 8);
      return svg(s, C.notte);
    },
    tavola(t) {
      let s = `<rect width="1080" height="1920" fill="#F1E5D3"/>`;
      for (let i = 0; i < 14; i++) s += `<rect x="${i * 80}" y="0" width="40" height="1920" fill="${C.terra}" opacity=".08"/>`;
      for (let i = 0; i < 24; i++) s += `<rect x="0" y="${i * 80}" width="1080" height="40" fill="${C.terra}" opacity=".08"/>`;
      s += `<circle cx="540" cy="700" r="330" fill="#fff"/><circle cx="540" cy="700" r="300" fill="${C.carta}"/><circle cx="540" cy="700" r="250" fill="#E9B65E"/>`;
      const r = rnd(7);
      for (let i = 0; i < 26; i++) {
        const a = r() * 6.28, d = r() * 200, x = 540 + Math.cos(a) * d, y = 700 + Math.sin(a) * d + Math.sin(t * 1.2 + i) * 2;
        s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="20" fill="#F7E1A8" stroke="#D49A42" stroke-width="5"/>`;
      }
      for (let i = 0; i < 3; i++) s += `<path d="M${470 + i * 60} 360 c-20 -40 20 -60 0 -100" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${(0.35 + 0.25 * Math.sin(t * 1.4 + i)).toFixed(2)}"/>`;
      s += `<rect x="900" y="420" width="22" height="560" rx="11" fill="#C9C1B6"/><rect x="150" y="460" width="22" height="520" rx="11" fill="#C9C1B6"/>`;
      s += `<g transform="translate(860 1180)"><path d="M-70 -200 h140 l-20 150 a50 50 0 0 1 -100 0 z" fill="#fff" opacity=".8"/><path d="M-62 -150 h124 l-14 100 a48 48 0 0 1 -96 0 z" fill="${C.bordeaux}"/><rect x="-8" y="0" width="16" height="140" fill="#fff" opacity=".8"/><ellipse cx="0" cy="140" rx="70" ry="16" fill="#fff" opacity=".8"/></g>`;
      s += pagnotta(240, 1240, 1.1);
      return svg(s, '#F1E5D3');
    },
    orologio(t, testo) {
      let s = `<rect width="1080" height="1920" fill="${C.panna}"/>`;
      s += `<circle cx="540" cy="680" r="380" fill="${C.terra}"/><circle cx="540" cy="680" r="340" fill="${C.panna}"/>`;
      for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; s += `<line x1="${540 + Math.sin(a) * 290}" y1="${680 - Math.cos(a) * 290}" x2="${540 + Math.sin(a) * 320}" y2="${680 - Math.cos(a) * 320}" stroke="${C.ink}" stroke-width="${i % 3 ? 8 : 16}" stroke-linecap="round"/>`; }
      // l'ora scritta nella scena («Ore 6», «alle 7:30»): lancette ferme lì, così l'orologio non contraddice il testo
      const o = String(testo || '').match(/(?:ore|alle|le|sono le)\s+(\d{1,2})(?:[:.](\d{2}))?/i);
      const hh = o ? Number(o[1]) % 12 : 7, mm = o && o[2] ? Number(o[2]) : (o ? 0 : 30);
      const m = mm * 6, h = hh * 30 + mm * 0.5;
      s += `<line x1="540" y1="680" x2="540" y2="460" stroke="${C.ink}" stroke-width="22" stroke-linecap="round" transform="rotate(${h} 540 680)"/>`;
      s += `<line x1="540" y1="680" x2="540" y2="400" stroke="${C.senape}" stroke-width="14" stroke-linecap="round" transform="rotate(${m} 540 680)"/><circle cx="540" cy="680" r="24" fill="${C.ink}"/>`;
      const fasce = ['7:30', '9:00', '11:00', '13:00', '16:30', '18:00', '19:30'];
      fasce.forEach((f, i) => {
        const x = 90 + (i % 4) * 230, y = 1140 + Math.floor(i / 4) * 120, on = o ? Number(f.split(':')[0]) === (hh || 12) || (i === 0 && hh === 7) : Math.floor(t * 1.2) % 7 === i;
        s += `<rect x="${x}" y="${y}" width="200" height="88" rx="44" fill="${on ? C.senape : '#fff'}" stroke="${C.ink}" stroke-opacity=".12" stroke-width="3"/><text x="${x + 100}" y="${y + 58}" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="42" fill="${C.ink}">${f}</text>`;
      });
      return svg(s, C.panna);
    },
    borsa(t) {
      let s = `<rect width="1080" height="1920" fill="${C.crema}"/>`;
      s += `<rect x="250" y="160" width="580" height="1000" rx="18" fill="${C.olivaScuro}"/><rect x="290" y="200" width="500" height="430" rx="10" fill="${C.oliva}"/><rect x="290" y="670" width="500" height="450" rx="10" fill="${C.oliva}"/>`;
      s += `<circle cx="740" cy="700" r="20" fill="${C.senape}"/><rect x="200" y="1160" width="680" height="40" fill="#8A5634"/>`;
      s += `<rect x="0" y="1200" width="1080" height="720" fill="#C9B08C"/><rect x="300" y="1230" width="480" height="150" rx="16" fill="${C.terra}" opacity=".85"/>`;
      const y = 1180 - ease(t / 1.2) * 0 + Math.sin(t * 2) * 3;
      s += `<g transform="translate(540 ${y})"><path d="M-170 -420 h340 l30 420 h-400 z" fill="#D7B88A"/><path d="M-170 -420 h340 l-14 40 h-312 z" fill="#C7A576"/>
        ${filone(-40, -480, -70, 0.9)}<circle cx="80" cy="-440" r="56" fill="${C.oliva}"/><rect x="-140" y="-500" width="70" height="110" rx="10" fill="${C.senape}"/>
        <path d="M60 -520 c0 -60 30 -110 40 -150" stroke="${C.olivaScuro}" stroke-width="18" stroke-linecap="round"/></g>`;
      return svg(s, C.crema);
    },
    mappa(t) {
      let s = `<rect width="1080" height="1920" fill="#F2E6D2"/>`;
      const r = rnd(31);
      for (let i = 0; i < 14; i++) s += `<path d="M${-50 + r() * 200} ${200 + i * 70} C ${300 + r() * 200} ${150 + i * 70 + r() * 80}, ${600 + r() * 200} ${250 + i * 60}, 1130 ${180 + i * 75}" fill="none" stroke="#fff" stroke-width="${10 + r() * 14}"/>`;
      for (let i = 0; i < 10; i++) s += `<path d="M${100 + i * 100} 120 C ${80 + i * 100 + r() * 60} 500, ${140 + i * 100} 800, ${90 + i * 100 + r() * 50} 1200" fill="none" stroke="#fff" stroke-width="${8 + r() * 10}"/>`;
      s += `<path d="M-40 980 C 300 900, 700 1060, 1120 940" fill="none" stroke="#9CC0C7" stroke-width="60" opacity=".7"/>`;
      const rr = 300 + Math.sin(t * 2) * 10;
      s += `<circle cx="540" cy="640" r="${rr}" fill="${C.terra}" opacity=".12" stroke="${C.terra}" stroke-width="6" stroke-dasharray="20 16"/>`;
      s += `<g transform="translate(540 ${640 - Math.abs(Math.sin(t * 3)) * 26})"><path d="M0 0 c-70 -90 -90 -120 -90 -160 a90 90 0 0 1 180 0 c0 40 -20 70 -90 160z" fill="${C.terra}"/><circle cx="0" cy="-160" r="36" fill="${C.panna}"/></g>`;
      s += `<rect x="0" y="1180" width="1080" height="740" fill="#E6D6BC"/>`;
      return svg(s, '#F2E6D2');
    },
    brindisi(t) {
      let s = `<rect width="1080" height="1920" fill="url(#cieloNotte)"/>` + stelle(t, 60, 12, [0, 0, 1080, 1100]);
      const fuoco = (cx, cy, t0, col) => {
        const k = ((t - t0) % 2.4 + 2.4) % 2.4, rr = ease(k / 1.1) * 190, o = Math.max(0, 1 - k / 1.6);
        let g = '';
        for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; g += `<line x1="${cx + Math.cos(a) * rr * 0.5}" y1="${cy + Math.sin(a) * rr * 0.5}" x2="${cx + Math.cos(a) * rr}" y2="${cy + Math.sin(a) * rr}" stroke="${col}" stroke-width="8" stroke-linecap="round" opacity="${o.toFixed(2)}"/>`; }
        return g;
      };
      s += fuoco(260, 360, 0, C.senapeChiaro) + fuoco(800, 300, 0.8, '#FFB38A') + fuoco(560, 520, 1.6, '#FFF1C9');
      const k = Math.sin(t * 2.2) * 6;
      const calice = (x, rot) => `<g transform="translate(${x} 960) rotate(${rot})"><path d="M-80 -320 h160 c0 150 -30 220 -80 230 c-50 -10 -80 -80 -80 -230z" fill="#fff" opacity=".22" stroke="#fff" stroke-opacity=".7" stroke-width="6"/>
        <path d="M-70 -250 h140 c-6 100 -30 150 -70 158 c-40 -8 -64 -58 -70 -158z" fill="${C.senapeChiaro}" opacity=".9"/><rect x="-6" y="-92" width="12" height="190" fill="#fff" opacity=".7"/><ellipse cx="0" cy="100" rx="70" ry="14" fill="#fff" opacity=".7"/></g>`;
      s += calice(430, 12 + k) + calice(650, -12 - k);
      const r = rnd(5);
      for (let i = 0; i < 18; i++) { const y = 700 - ((t * 80 + r() * 300) % 300); s += `<circle cx="${(470 + r() * 140).toFixed(0)}" cy="${y.toFixed(0)}" r="${(3 + r() * 5).toFixed(1)}" fill="#FFF1C9" opacity=".8"/>`; }
      s += `<rect x="0" y="1180" width="1080" height="740" fill="#3A2620"/>`;
      return svg(s, C.notte);
    },
    mani(t) { return SCENE.pane(t); },
    vetrina(t) { return SCENE.saracinesca(t + 3); },
    cesto(t) {
      let s = `<rect width="1080" height="1920" fill="${C.crema}"/><circle cx="540" cy="760" r="600" fill="url(#alone)" opacity=".4"/>`;
      s += `<rect x="0" y="1150" width="1080" height="770" fill="#9A6236"/>`;
      s += `<g transform="translate(540 1120)"><path d="M-330 -260 h660 l-60 300 h-540 z" fill="#C68B4E"/>${[0, 1, 2, 3, 4].map((i) => `<line x1="-320" x2="320" y1="${-230 + i * 56}" y2="${-230 + i * 56}" stroke="#9A6534" stroke-width="8"/>`).join('')}
        <path d="M-300 -260 c0 -330 600 -330 600 0" fill="none" stroke="#9A6534" stroke-width="26"/>
        ${bottiglia(-260, -560, 300, '#6B2A22')}${barattolo(-110, -440, 150, 190, C.senape, C.terra)}${filone(130, -330, -30, 0.9)}${barattolo(60, -470, 130, 170, '#7EA04F', C.ink)}${regalo(230, -330, 140, C.terra, C.senape, 1)}
        <path d="M-340 -270 h680" stroke="${C.bordeaux}" stroke-width="30"/><path d="M0 -270 c-80 -80 -150 -10 -60 10 z M0 -270 c80 -80 150 -10 60 10 z" fill="${C.bordeaux}" transform="translate(0 ${Math.sin(t * 2) * 3})"/></g>`;
      return svg(s, C.crema);
    },
  };

  // ——— La via accesa (campagna «Piacenza resta accesa», dal 7 dicembre 2026 a gennaio 2027) ———
  // Una via di portici di notte con sei vetrine al piano terra. cfg (dal campo `via` della scena o della slide):
  //   accese  quante vetrine sono accese alla fine (0-6): sono botteghe vere che hanno detto sì, o il disegno simbolico dei reel
  //   da      quante sono già accese all'inizio (le altre si accendono una alla volta)
  //   spegni  il filo delle luci di Natale si spegne nel primo secondo
  //   natale  il filo delle luci di Natale resta acceso (la fase di dicembre, prima del 6 gennaio)
  //   nomi    i nomi sulle tende, solo di chi ha firmato il consenso (nell'ordine in cui si accendono)
  //   statico tutto già fermo alla fine (slide e post)
  const ORDINE_VIA = [2, 4, 0, 5, 1, 3]; // si accende prima il centro, poi i lati
  function viaAccesa(t, testo, cfg = {}) {
    const accese = Math.max(0, Math.min(6, Math.round(Number(cfg.accese) || 0)));
    const da = Math.max(0, Math.min(accese, Math.round(Number(cfg.da) || 0)));
    const ritmo = Number(cfg.ritmo) || 0.38, parte = cfg.spegni ? 1.1 : 0.3;
    const nomi = Array.isArray(cfg.nomi) ? cfg.nomi : [];
    const luce = (k) => { // k = posto nell'ordine di accensione
      if (k >= accese) return 0;
      if (cfg.statico || k < da) return 1;
      return ease((t - parte - (k - da) * ritmo) / 0.32);
    };
    const r = rnd(21);
    const P = 730; // dove comincia il portico: alto abbastanza perché il riquadro del testo non copra le vetrine
    let s = '';
    for (let i = 0; i < 26; i++) { const x = r() * 1080, y = 40 + r() * 330, tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i)); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.2 + r() * 1.8).toFixed(1)}" fill="#FFF1C9" opacity="${(tw * 0.55).toFixed(2)}"/>`; }
    // le facciate: piani alti quasi tutti con le persiane chiuse
    const fac = [[-40, 300, 400, '#5A3328'], [360, 250, 380, '#6A3A2B'], [740, 320, 380, '#4E2C23']];
    for (const [x, y, w, col] of fac) {
      s += `<rect x="${x}" y="${y}" width="${w}" height="${P + 300 - y}" fill="${col}"/><rect x="${x - 8}" y="${y - 18}" width="${w + 16}" height="22" fill="#3a221b"/>`;
      for (let p = 0; p < 3; p++) for (let c = 0; c < 3; c++) {
        const wx = x + 40 + c * (w - 80) / 3 + 18, wy = y + 50 + p * ((P - y - 80) / 3), ww = (w - 80) / 3 - 36, wh = (P - y - 80) / 3 - 46;
        const su = r() < 0.12;
        s += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="${ww.toFixed(0)}" height="${wh.toFixed(0)}" rx="2" fill="${su ? C.luce : '#2a1a16'}" opacity="${su ? 0.8 : 1}"/>`;
        if (!su) s += `<rect x="${(wx - 2).toFixed(0)}" y="${wy.toFixed(0)}" width="${(ww + 4).toFixed(0)}" height="${wh.toFixed(0)}" fill="${C.olivaScuro}" opacity=".85"/><line x1="${(wx + ww / 2).toFixed(0)}" x2="${(wx + ww / 2).toFixed(0)}" y1="${wy.toFixed(0)}" y2="${(wy + wh).toFixed(0)}" stroke="#2a1a16" stroke-width="3"/>`;
      }
    }
    // il portico: sei archi, in fondo a ognuno una vetrina
    s += `<rect x="0" y="${P}" width="1080" height="300" fill="#1b110e"/>`;
    const aw = 180;
    let alone = '', tende = '';
    for (let i = 0; i < 6; i++) {
      const ax = i * aw, k = ORDINE_VIA.indexOf(i), L = luce(k);
      const vx = ax + 30, vy = P + 62, vw = aw - 60, vh = 208;
      s += `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#140d0b"/>`;
      if (L > 0) {
        s += `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="${C.luce}" opacity="${(L * 0.95).toFixed(2)}"/>`;
        s += `<rect x="${vx}" y="${vy + vh * 0.45}" width="${vw}" height="${vh * 0.55}" fill="${C.senape}" opacity="${(L * 0.35).toFixed(2)}"/>`;
        for (let q = 0; q < 3; q++) s += `<line x1="${vx + 10}" x2="${vx + vw - 10}" y1="${vy + 60 + q * 48}" y2="${vy + 60 + q * 48}" stroke="${C.terraScuro}" stroke-width="5" opacity="${(L * 0.55).toFixed(2)}"/>`;
        for (let q = 0; q < 5; q++) s += `<rect x="${vx + 14 + q * 20}" y="${vy + 34 + (q % 3) * 48}" width="12" height="22" rx="3" fill="${[C.terra, C.oliva, C.ocra][q % 3]}" opacity="${(L * 0.7).toFixed(2)}"/>`;
        alone += `<ellipse cx="${ax + aw / 2}" cy="${P + 365}" rx="150" ry="70" fill="url(#alone)" opacity="${(L * 0.55).toFixed(2)}"/>`;
        // la tenda col nome (solo se c'è il consenso)
        const nome = k >= 0 ? nomi[k] : null;
        tende += `<path d="M${vx - 6} ${vy - 4} h${vw + 12} v22 ${Array.from({ length: 6 }, () => `q${(vw + 12) / 12} 14 ${(vw + 12) / 6} 0`).join(' ')} z" transform="translate(${-(vw + 12)} 0) translate(${vw + 12} 0)" fill="${k % 2 ? C.senape : C.terra}" opacity="${L.toFixed(2)}"/>`;
        if (nome) tende += `<text x="${ax + aw / 2}" y="${vy - 30}" text-anchor="middle" font-family="Fraunces, serif" font-weight="700" font-size="24" fill="${C.panna}" opacity="${L.toFixed(2)}">${String(nome).slice(0, 13).replace(/[<&>]/g, '')}</text>`;
      }
      // gli archi davanti
      s += `<path d="M${ax} ${P} h${aw} v300 h-${aw * 0.12} v-170 a${aw * 0.38} ${aw * 0.38} 0 0 0 -${aw * 0.76} 0 v170 h-${aw * 0.12} z" fill="${['#5A3328', '#6A3A2B', '#4E2C23'][Math.min(2, Math.floor((ax + aw / 2) / 370))]}"/>`;
    }
    s += tende;
    // più di sei botteghe accese: il disegno ne ha sei, l'ultima tenda dice quante sono in più (collaudo 3/12, N7)
    if (Math.round(Number(cfg.accese) || 0) > 6) s += `<text x="${ORDINE_VIA[5] * aw + aw / 2}" y="${P + 46}" text-anchor="middle" font-family="Fraunces, serif" font-weight="800" font-size="34" fill="${C.panna}">+${Math.round(Number(cfg.accese)) - 5}</text>`;
    // una via d'esempio (le regole del gioco) lo dice grande: non è un conteggio di botteghe vere (collaudo 3/12, R2)
    if (cfg.esempio) s += `<g><rect x="380" y="${P - 128}" width="320" height="84" rx="42" fill="${C.panna}"/><text x="540" y="${P - 72}" text-anchor="middle" font-family="Fraunces, serif" font-weight="800" font-size="44" letter-spacing="4" fill="${C.terraScuro}">ESEMPIO</text></g>`;
    // il selciato col riflesso delle vetrine
    s += selciato(P + 300, true) + alone;
    // il filo delle luci di Natale: acceso e fermo a dicembre, o che si spegne la notte del 6 gennaio
    if (cfg.natale && !cfg.spegni) s += festone(t, 470, 7);
    if (cfg.spegni) {
      const v = Math.max(0, 1 - ease((t - 0.2) / 0.85)), batt = v > 0 && v < 0.98 ? (Math.sin(t * 40) > 0 ? 1 : 0.35) : 1;
      if (v > 0.01) s += `<g opacity="${(v * batt).toFixed(2)}">${festone(t, 470, 7)}</g>`;
      s += `<path d="M-20 470 Q540 630 1100 470" fill="none" stroke="#1a100d" stroke-width="5"/>`;
    }
    s += nebbia(t, P + 230, 0.55);
    return svg(s, C.notte);
  }
  SCENE.viaAccesa = viaAccesa;

  // Dalla descrizione della foto (o dal testo) alla scena giusta.
  const REGOLE = [
    [/shutter|saracinesc|roller/i, 'saracinesca'],
    [/fireworks|toast\b|champagne|brindisi|capodanno|new year|spumante|cin cin/i, 'brindisi'],
    [/gift|regal|present\b|santa lucia|ribbon|nastro/i, 'regalo'],
    [/hamper|basket|cesto|cesta/i, 'cesto'],
    [/christmas|natal|garland|fairy lights|lucine|snow|neve|vigilia|immacolata|stella cometa/i, 'natale'],
    [/coffee|caff|espresso|cappuccin|croissant|cornett|breakfast|colazion/i, 'caffe'],
    [/bread|\bpane\b|loaves|loaf|baguette|focaccia|flour|farina|bakery|forno|panett|apron|grembiul|banco|counter/i, 'pane'],
    [/broth|brodo|anolini|tortell|pisarei|dinner|pranzo|cena|tavola|plate of/i, 'tavola'],
    [/bicycle|bike|\bbici|rider|cargo|deliver|consegn|fattorin/i, 'bici'],
    [/phone|smartphone|\bapp\b|screen|telefon|\bsito\b|\btap\b|ordin/i, 'telefono'],
    [/clock|orolog|fascia|fasce|\bore \d|alle \d|7:30|timetable|orari/i, 'orologio'],
    [/\bmap\b|mappa|\bkm\b|raggio|quartier|neighbo/i, 'mappa'],
    [/jar|honey|miele|pesto|hummus|kefir|bottle|bottigl|pantry|shelf|scaffal|delicatessen|dispensa|pudding|prodott|latte|frigo|fridge/i, 'barattoli'],
    [/paper bag|\bbag\b|borsa|sacchett|doorstep|porta di casa|spesa/i, 'borsa'],
    [/window|vetrin|display|shop front/i, 'vetrina'],
    [/fog|nebbia|mist|dawn|alba|sunrise|buongiorno|mattin/i, 'nebbia'],
    [/portic|arch|street|strada|cobblestone|alley|vicolo|città|city|piazza|centro|piacenz/i, 'portici'],
  ];
  // prima conta quello che si legge sullo schermo, poi la descrizione della foto
  function scegli(testo, descrizione, ripiego = 'portici') {
    for (const fonte of [testo, descrizione]) for (const [re, id] of REGOLE) if (re.test(fonte || '')) return id;
    return ripiego;
  }
  window.ILLUSTRAZIONI_MYCITY = { SCENE, scegli, C };
})();
