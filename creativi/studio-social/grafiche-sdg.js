// Grafiche di SDG Agenzia, disegnate a codice (HTML+SVG) nei colori del marchio: notte, lime, viola, corallo.
// Ogni funzione riceve il tempo t della scena e restituisce l'HTML di un pannello 1080×1920.
// Il soggetto sta fra y=250 e y=1150. Niente loghi di Google o di altri: schede e mappe sono generiche.
(function () {
  const C = { ink: '#0b0b0d', ink2: '#131317', ink3: '#1c1c22', paper: '#f3f0ea', muted: '#9a978f', lime: '#d2ff3a', violet: '#8b6cff', coral: '#ff5a3c', line: 'rgba(243,240,234,.12)' };
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const back = (x) => { x = Math.max(0, Math.min(1, x)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const fondo = (t, accento = C.violet) => `
    <div style="position:absolute;inset:0;background:${C.ink}"></div>
    <div style="position:absolute;inset:0;background-image:linear-gradient(${C.line} 2px,transparent 2px),linear-gradient(90deg,${C.line} 2px,transparent 2px);background-size:90px 90px;opacity:.35;transform:translateY(${(t * 12) % 90}px)"></div>
    <div style="position:absolute;width:1500px;height:1500px;left:${-500 + Math.sin(t * 0.6) * 60}px;top:${-180 + Math.cos(t * 0.5) * 40}px;background:radial-gradient(closest-side,${accento} 0%,transparent 100%);opacity:.42"></div>
    <div style="position:absolute;width:1300px;height:1300px;right:${-520 + Math.cos(t * 0.7) * 50}px;top:${300 + Math.sin(t * 0.4) * 50}px;background:radial-gradient(closest-side,${C.lime} 0%,transparent 100%);opacity:.16"></div>`;
  const telefono = (inner, x = 250, y = 250, s = 1, rot = 0) => `
    <div style="position:absolute;left:${x}px;top:${y}px;width:580px;height:1000px;transform:scale(${s}) rotate(${rot}deg);transform-origin:50% 0;border-radius:78px;background:#000;padding:18px;box-shadow:0 40px 120px rgba(0,0,0,.6),0 0 0 3px #2a2a33 inset">
      <div style="position:relative;width:100%;height:100%;border-radius:62px;overflow:hidden;background:#15151a">
        <div style="position:absolute;top:18px;left:50%;transform:translateX(-50%);width:150px;height:40px;border-radius:20px;background:#000;z-index:5"></div>
        ${inner}
      </div></div>`;
  const stelle = (pieno, size = 40, col = C.lime) => Array.from({ length: 5 }, (_, i) => {
    const f = Math.max(0, Math.min(1, pieno - i));
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="margin-right:4px"><defs><linearGradient id="g${i}${size}${Math.round(pieno * 10)}"><stop offset="${f}" stop-color="${col}"/><stop offset="${f}" stop-color="#3a3a44"/></linearGradient></defs><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="url(#g${i}${size}${Math.round(pieno * 10)})"/></svg>`;
  }).join('');
  const etichettaEsempio = `<div style="position:absolute;top:84px;right:34px;font:600 22px 'JetBrains Mono';color:${C.ink};background:${C.lime};padding:6px 14px;border-radius:8px;letter-spacing:2px">ESEMPIO</div>`;

  const SCENE = {
    scheda(t) { // la scheda di un'attività su una mappa, generica
      const p = ease(t / 1.4), pieno = 1.2 + p * 3.5, aperto = t > 1.6;
      const mappa = `<svg width="544" height="420" style="position:absolute;top:0;left:0" viewBox="0 0 544 420"><rect width="544" height="420" fill="#20202a"/>
        <path d="M-10 120 C150 90 300 170 560 110 M-10 260 C120 300 360 220 560 300 M180 -10 C200 150 160 280 210 430 M380 -10 C360 120 420 300 390 430" stroke="#33333f" stroke-width="22" fill="none"/>
        <circle cx="272" cy="${200 - Math.abs(Math.sin(t * 3)) * 16}" r="22" fill="${C.coral}"/><circle cx="272" cy="200" r="${60 + Math.sin(t * 3) * 6}" fill="${C.coral}" opacity=".18"/></svg>`;
      const scheda = `<div style="position:absolute;top:380px;left:0;right:0;bottom:0;background:#15151a;border-radius:40px 40px 0 0;padding:44px 38px;transform:translateY(${(1 - p) * 400}px)">
        <div style="font:800 46px 'Bricolage Grotesque';color:${C.paper}">La tua attività</div>
        <div style="display:flex;align-items:center;margin-top:16px">${stelle(pieno, 38)}</div>
        <div style="margin-top:22px;font:600 30px Inter;color:${aperto ? C.lime : C.coral}">${aperto ? '● Aperto adesso' : '● Orari non indicati'}</div>
        <div style="display:flex;gap:14px;margin-top:30px">${['Chiama', 'Indicazioni', 'Sito'].map((b) => `<div style="flex:1;text-align:center;padding:18px 0;border-radius:999px;background:${C.ink3};font:600 26px Inter;color:${C.paper}">${b}</div>`).join('')}</div>
        <div style="display:flex;gap:12px;margin-top:30px">${[0, 1, 2].map((i) => `<div style="flex:1;height:150px;border-radius:20px;background:linear-gradient(135deg,${[C.violet, C.coral, C.lime][i]}55,#22222a)"></div>`).join('')}</div></div>`;
      return fondo(t) + telefono(mappa + scheda + etichettaEsempio, 250, 230 + (1 - ease(t / 0.8)) * 120);
    },
    ricerca(t) { // qualcuno cerca «vicino a me»
      const q = 'bar vicino a me', n = Math.floor(Math.min(1, t / 1.4) * q.length);
      const righe = ['Concorrente A', 'Concorrente B', 'La tua attività'];
      const lista = righe.map((r, i) => {
        const vis = ease((t - 1.6 - i * 0.25) / 0.4), tua = i === 2;
        return `<div style="opacity:${vis};transform:translateY(${(1 - vis) * 40}px);margin-top:22px;padding:26px 28px;border-radius:26px;background:${tua ? 'rgba(255,90,60,.12)' : C.ink3};border:2px solid ${tua ? C.coral : 'transparent'}">
          <div style="font:800 36px 'Bricolage Grotesque';color:${C.paper}">${r}</div><div style="display:flex;margin-top:8px">${stelle(tua ? 2 : 4.5 - i * 0.3, 28, tua ? C.coral : C.lime)}</div>
          <div style="font:500 24px Inter;color:${C.muted};margin-top:8px">${tua ? 'Poche foto · orari mancanti' : 'Foto · orari · risposte'}</div></div>`;
      }).join('');
      const inner = `<div style="position:absolute;inset:0;padding:110px 30px 0">
        <div style="display:flex;align-items:center;gap:16px;padding:24px 28px;border-radius:999px;background:${C.ink3};font:500 32px Inter;color:${C.paper}">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${C.muted}" stroke-width="2.5"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
          <span>${q.slice(0, n)}<span style="opacity:${Math.sin(t * 8) > 0 ? 1 : 0};color:${C.lime}">|</span></span></div>${lista}</div>`;
      return fondo(t, C.coral) + telefono(inner + etichettaEsempio, 250, 240);
    },
    chat(t) { // la parola DIAGNOSI in DM
      const b1 = ease((t - 0.3) / 0.5), b2 = ease((t - 1.3) / 0.5), typing = t > 0.9 && t < 1.4;
      const inner = `<div style="position:absolute;inset:0;padding:120px 34px 0;display:flex;flex-direction:column">
        <div style="display:flex;align-items:center;gap:18px;padding-bottom:26px;border-bottom:2px solid ${C.line}"><div style="width:74px;height:74px;border-radius:50%;background:${C.lime};display:flex;align-items:center;justify-content:center;font:800 30px 'Bricolage Grotesque';color:${C.ink}">SDG</div><div style="font:700 32px Inter;color:${C.paper}">SDG Agenzia</div></div>
        <div style="align-self:flex-end;margin-top:60px;opacity:${b1};transform:scale(${0.7 + 0.3 * back(b1)});transform-origin:100% 50%;background:${C.violet};color:#fff;font:800 54px 'Bricolage Grotesque';padding:26px 40px;border-radius:44px 44px 10px 44px;letter-spacing:2px">DIAGNOSI</div>
        <div style="align-self:flex-start;margin-top:34px;opacity:${typing ? 1 : 0};background:${C.ink3};padding:26px 34px;border-radius:44px;font:800 40px Inter;color:${C.muted}">${'•'.repeat(1 + (Math.floor(t * 6) % 3))}</div>
        <div style="align-self:flex-start;margin-top:-80px;opacity:${b2};transform:translateY(${(1 - b2) * 30}px);background:${C.ink3};color:${C.paper};font:500 34px Inter;line-height:1.35;padding:28px 34px;border-radius:44px 44px 44px 10px;max-width:440px">Ciao! Mandaci il nome della tua attività: ti diciamo cosa le manca online.</div></div>`;
      return fondo(t) + telefono(inner, 250, 240);
    },
    calendario(t, voce) { // gli orari da sistemare, nel mese del pezzo
      // Il mese è quello del giorno di pubblicazione (voce.giorno); voce.calendario = {mese:'AAAA-MM', segna:[14], etichetta}
      // lo cambia per un pezzo solo (il 28/1 parla di San Valentino). Senza giorno resta il dicembre 2026 di prima.
      // Collaudo del 3/12/2026 (G21): il calendario era fisso su «Dicembre, orari delle feste» anche a gennaio.
      const cal = (voce && voce.calendario) || {};
      const rif = cal.mese || (voce && voce.giorno ? voce.giorno.slice(0, 7) : '2026-12');
      const anno = +rif.slice(0, 4), mese = +rif.slice(5, 7) - 1;
      const NOMI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
      const FESTE = { 0: [1, 6], 3: [25], 4: [1], 5: [2], 7: [15], 10: [1], 11: [8, 24, 25, 26, 31] }; // a dicembre anche vigilia e San Silvestro
      const rossi = cal.segna || FESTE[mese] || [];
      const etichetta = cal.etichetta || (mese === 11 ? 'ORARI DELLE FESTE' : `ORARI DI ${NOMI[mese].toUpperCase()}`);
      const primo = (new Date(anno, mese, 1).getDay() + 6) % 7, ultimo = new Date(anno, mese + 1, 0).getDate();
      const giorni = Array.from({ length: Math.ceil((primo + ultimo) / 7) * 7 }, (_, i) => i - primo + 1);
      const celle = giorni.map((g, i) => {
        const vis = g >= 1 && g <= ultimo, r = rossi.includes(g), on = r && t > 0.6 + rossi.indexOf(g) * 0.25;
        return `<div style="height:96px;border-radius:20px;display:flex;align-items:center;justify-content:center;font:700 38px 'Bricolage Grotesque';
          color:${vis ? (on ? C.ink : C.paper) : 'transparent'};background:${on ? C.coral : (vis ? C.ink3 : 'transparent')};transform:scale(${on ? 1 + 0.08 * Math.sin(t * 6) : 1})">${vis ? g : ''}</div>`;
      }).join('');
      return fondo(t, C.coral) + `<div style="position:absolute;left:110px;right:110px;top:300px;padding:44px;border-radius:52px;background:rgba(19,19,23,.92);border:2px solid ${C.line}">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font:800 64px 'Bricolage Grotesque';color:${C.paper}">${NOMI[mese]}</div><div style="font:500 26px 'JetBrains Mono';color:${C.lime}">${etichetta}</div></div>
        <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:12px;margin-top:34px">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d) => `<div style="text-align:center;font:600 24px Inter;color:${C.muted}">${d}</div>`).join('')}${celle}</div></div>`;
    },
    foto(t) { // inquadratura: dal mosso al nitido
      const p = ease((t - 0.4) / 1.2), blur = (1 - p) * 26;
      return fondo(t) + `<div style="position:absolute;left:150px;top:300px;width:780px;height:860px;border-radius:40px;overflow:hidden;background:linear-gradient(160deg,#2b1d3f,#191920)">
        <div style="position:absolute;inset:0;filter:blur(${blur}px)">
          <div style="position:absolute;left:120px;top:420px;width:540px;height:300px;border-radius:30px;background:#3a2a22"></div>
          <div style="position:absolute;left:210px;top:260px;width:220px;height:240px;border-radius:50% 50% 40% 40%;background:${C.coral}"></div>
          <div style="position:absolute;left:420px;top:300px;width:180px;height:200px;border-radius:24px;background:${C.lime}"></div>
          <div style="position:absolute;left:140px;top:120px;width:300px;height:300px;border-radius:50%;background:#ffd98a;opacity:.35;filter:blur(40px)"></div></div>
        ${[[40, 40, 0], [660, 40, 90], [40, 740, 270], [660, 740, 180]].map(([x, y, r]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:80px;height:80px;border-left:8px solid ${C.paper};border-top:8px solid ${C.paper};transform:rotate(${r}deg);opacity:.9"></div>`).join('')}
        <div style="position:absolute;left:50%;top:50%;width:110px;height:110px;margin:-55px;border-radius:50%;border:6px solid ${p > 0.95 ? C.lime : C.paper};transform:scale(${1.4 - p * 0.4})"></div>
        <div style="position:absolute;left:30px;bottom:26px;font:600 24px 'JetBrains Mono';color:${C.paper};opacity:.8">${p > 0.95 ? 'A FUOCO' : 'MOSSA'}</div></div>`;
    },
    recensioni(t) {
      const cards = [
        ['Cliente 1', 5, 'Tutto bene, torno di sicuro.'],
        ['Cliente 2', 3, 'Buono, ma ho aspettato tanto.'],
        ['Cliente 3', 5, 'Gentilissimi!'],
      ];
      const html = cards.map(([n, s, tx], i) => {
        const v = ease((t - 0.2 - i * 0.35) / 0.5), risp = i === 1 && t > 1.8;
        return `<div style="opacity:${v};transform:translateX(${(1 - v) * 120}px);margin-top:26px;padding:34px 38px;border-radius:34px;background:${C.ink2};border:2px solid ${C.line}">
          <div style="display:flex;justify-content:space-between;align-items:center"><div style="font:700 32px Inter;color:${C.paper}">${n}</div><div style="display:flex">${stelle(s, 30)}</div></div>
          <div style="font:500 32px Inter;color:${C.muted};margin-top:12px">${tx}</div>
          ${risp ? `<div style="margin-top:20px;padding:20px 26px;border-left:6px solid ${C.lime};background:rgba(210,255,58,.07);font:600 28px Inter;color:${C.paper}">Grazie, hai ragione: abbiamo sistemato i tempi.</div>` : ''}</div>`;
      }).join('');
      return fondo(t) + `<div style="position:absolute;left:110px;right:110px;top:260px">${html}</div>` + `<div style="position:absolute;top:1080px;right:120px">${etichettaEsempio.replace('position:absolute;top:84px;right:34px;', '')}</div>`;
    },
    crescita(t) {
      const p = ease(t / 1.6);
      const bars = [0.25, 0.32, 0.3, 0.45, 0.52, 0.68, 0.9].map((h, i) => `<div style="flex:1;height:${h * 560 * ease((t - i * 0.12) / 0.8)}px;border-radius:18px 18px 6px 6px;background:${i === 6 ? C.lime : C.ink3};border:2px solid ${i === 6 ? C.lime : C.line}"></div>`).join('');
      return fondo(t, C.lime) + `<div style="position:absolute;left:130px;right:130px;top:380px;height:640px;display:flex;align-items:flex-end;gap:22px">${bars}</div>
        <svg style="position:absolute;left:130px;top:330px" width="820" height="700" viewBox="0 0 820 700"><path d="M20 560 C 200 520, 300 470, 420 400 S 640 220, 790 90" fill="none" stroke="${C.coral}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1200" stroke-dashoffset="${1200 * (1 - p)}"/></svg>
        <div style="position:absolute;left:130px;top:1060px;font:600 24px 'JetBrains Mono';color:${C.muted}">ANDAMENTO DI ESEMPIO · NESSUN DATO REALE</div>`;
    },
    orologio(t) {
      const a = t * 220, b = t * 18;
      return fondo(t, C.coral) + `<svg style="position:absolute;left:190px;top:280px" width="700" height="700" viewBox="0 0 700 700">
        <circle cx="350" cy="350" r="320" fill="${C.ink2}" stroke="${C.line}" stroke-width="4"/>
        ${Array.from({ length: 60 }, (_, i) => { const r = (i * 6 * Math.PI) / 180, l = i % 5 ? 14 : 34; return `<line x1="${350 + Math.sin(r) * (290 - l)}" y1="${350 - Math.cos(r) * (290 - l)}" x2="${350 + Math.sin(r) * 290}" y2="${350 - Math.cos(r) * 290}" stroke="${i % 5 ? C.muted : C.paper}" stroke-width="${i % 5 ? 3 : 8}"/>`; }).join('')}
        <line x1="350" y1="350" x2="350" y2="170" stroke="${C.paper}" stroke-width="18" stroke-linecap="round" transform="rotate(${b} 350 350)"/>
        <line x1="350" y1="350" x2="350" y2="90" stroke="${C.lime}" stroke-width="10" stroke-linecap="round" transform="rotate(${a} 350 350)"/><circle cx="350" cy="350" r="18" fill="${C.lime}"/></svg>`;
    },
    prezzi(t) {
      // il listino vive nel registro dei fatti (sdg.abbonamenti): Nicola, 2/12/2026. Primo mese a metà.
      const piani = [['Base', '100', '50'], ['Business', '200', '100'], ['Premium', '300', '150']];
      const html = piani.map(([n, p, m], i) => {
        const v = back((t - 0.2 - i * 0.25) / 0.6), top = i === 2;
        return `<div style="opacity:${Math.min(1, v)};transform:translateY(${(1 - v) * 80}px);margin-top:26px;padding:34px 40px;border-radius:36px;background:${top ? C.lime : C.ink2};border:2px solid ${top ? C.lime : C.line};display:flex;justify-content:space-between;align-items:center">
          <div><div style="font:800 50px 'Bricolage Grotesque';color:${top ? C.ink : C.paper}">${n}</div><div style="font:600 26px Inter;color:${top ? C.ink : C.muted};margin-top:4px">primo mese ${m} €</div></div>
          <div style="font:800 76px 'Bricolage Grotesque';color:${top ? C.ink : C.paper};letter-spacing:-2px">${p} €<span style="font:600 26px Inter">/mese</span></div></div>`;
      }).join('');
      return fondo(t) + `<div style="position:absolute;left:100px;right:100px;top:300px">${html}</div>`;
    },
    lista(t) {
      const voci = ['Scheda Google', 'Orari delle feste', 'Foto aggiornate', 'Risposte alle recensioni', 'Profili social'];
      const html = voci.map((v, i) => {
        const k = ease((t - 0.2 - i * 0.28) / 0.4), ok = t > 0.6 + i * 0.28;
        return `<div style="opacity:${k};transform:translateX(${(1 - k) * -60}px);display:flex;align-items:center;gap:26px;margin-top:26px;padding:28px 34px;border-radius:30px;background:${C.ink2};border:2px solid ${C.line}">
          <div style="width:62px;height:62px;border-radius:18px;background:${ok ? C.lime : 'transparent'};border:4px solid ${ok ? C.lime : C.muted};display:flex;align-items:center;justify-content:center;font:800 40px Inter;color:${C.ink}">${ok ? '✓' : ''}</div>
          <div style="font:700 40px Inter;color:${C.paper}">${v}</div></div>`;
      }).join('');
      return fondo(t) + `<div style="position:absolute;left:110px;right:110px;top:280px">${html}</div>`;
    },
    griglia(t) {
      const celle = Array.from({ length: 9 }, (_, i) => {
        const p = ease((t - 0.8 - i * 0.08) / 0.4), col = [C.violet, C.coral, C.lime][i % 3];
        return `<div style="aspect-ratio:4/5;border-radius:16px;background:${p > 0.5 ? `linear-gradient(150deg,${col},#1c1c22 85%)` : '#24242c'};transform:scale(${0.92 + 0.08 * p});border:2px solid ${C.line}"></div>`;
      }).join('');
      const inner = `<div style="position:absolute;inset:0;padding:110px 26px 0"><div style="display:flex;align-items:center;gap:22px"><div style="width:120px;height:120px;border-radius:50%;background:conic-gradient(${C.lime},${C.violet},${C.coral},${C.lime});padding:6px"><div style="width:100%;height:100%;border-radius:50%;background:#15151a"></div></div>
        <div style="flex:1">${[0, 1].map(() => `<div style="height:20px;border-radius:10px;background:#2a2a33;margin:12px 0"></div>`).join('')}</div></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:40px">${celle}</div></div>`;
      return fondo(t, C.violet) + telefono(inner + etichettaEsempio, 250, 240);
    },
    notifiche(t) {
      const voci = [['Nuovo messaggio', 'Vorrei prenotare per sabato'], ['Nuova recensione', '★★★★★'], ['Nuova richiesta', 'Siete aperti il 26?']];
      const html = voci.map(([a, b], i) => {
        const v = back((t - 0.3 - i * 0.45) / 0.5);
        return `<div style="opacity:${Math.min(1, Math.max(0, v))};transform:translateY(${(1 - v) * -60}px);margin-top:18px;padding:24px 26px;border-radius:28px;background:rgba(40,40,48,.92);display:flex;gap:18px;align-items:center">
          <div style="width:64px;height:64px;border-radius:18px;background:${[C.violet, C.lime, C.coral][i]}"></div><div><div style="font:700 28px Inter;color:${C.paper}">${a}</div><div style="font:500 26px Inter;color:${C.muted}">${b}</div></div></div>`;
      }).join('');
      return fondo(t) + telefono(`<div style="position:absolute;inset:0;background:linear-gradient(170deg,#2b2142,#15151a)"><div style="text-align:center;margin-top:120px;font:300 120px Inter;color:${C.paper}">9:41</div><div style="padding:30px 24px">${html}</div></div>` + etichettaEsempio, 250, 240);
    },
    neon(t) { // atmosfera da locale la sera: forme al neon, nessun luogo vero
      const f = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.3);
      return fondo(t, C.violet) + `<svg style="position:absolute;left:0;top:200px" width="1080" height="1000" viewBox="0 0 1080 1000">
        <defs><filter id="glow"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        <g filter="url(#glow)" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M300 620 h480 l-60 -260 h-360 z" stroke="${C.lime}" stroke-width="12" opacity="${f}"/>
          <path d="M420 360 c0 -120 240 -120 240 0" stroke="${C.coral}" stroke-width="12" opacity="${f}"/>
          <circle cx="540" cy="200" r="70" stroke="${C.violet}" stroke-width="12"/>
          <path d="M240 760 h600" stroke="${C.paper}" stroke-width="8" opacity=".5"/></g></svg>`;
    },
  };
  const REGOLE = [
    [/search|\bcerca|vicino a me|near me|query/i, 'ricerca'],
    [/\bdm\b|direct message|chat|messag|diagnos|whatsapp|inbox|scrivi/i, 'chat'],
    [/google|maps|scheda|listing|profile card|business card/i, 'scheda'],
    [/calend|holiday|festiv|feste|orari|opening hours/i, 'calendario'],
    [/camera|photo|foto|lens|picture|shoot|scatt|blurry|sfocat/i, 'foto'],
    [/review|recension|stars|stelle|rating/i, 'recensioni'],
    [/price|prezz|abbonament|plan|euro|€|premium|business|base/i, 'prezzi'],
    [/grid|feed|profil|instagram|social/i, 'griglia'],
    [/notif|lock screen|ring/i, 'notifiche'],
    [/clock|orolog|tempo|time|hour|watch|ore\b/i, 'orologio'],
    [/checklist|list|elenco|cose da/i, 'lista'],
    [/chart|graph|grow|cresc|numer/i, 'crescita'],
    [/bar\b|counter|neon|night|sera|locale|desk|laptop|table|tavol|shop|vetrin|window/i, 'neon'],
  ];
  function scegli(testo, descrizione, ripiego = 'neon') {
    for (const fonte of [testo, descrizione]) for (const [re, id] of REGOLE) if (re.test(fonte || '')) return id;
    return ripiego;
  }
  window.GRAFICHE_SDG = { SCENE, scegli, C };
})();
