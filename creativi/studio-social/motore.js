// Il motore dei contenuti: da una voce del calendario (consegne/social/<marchio>/calendario-30-giorni.json)
// costruisce la pagina e la anima. Lo usa rendi.mjs con Playwright:
//   window.prepara(voce, {formato, indice, schermate, foto})  → { durata, larghezza, altezza }
//   window.render(t)                                         → disegna l'istante t (secondi)
// Formati: 'reel' (1080×1920, scene in sequenza), 'storia' (1080×1920, 6 s), 'slide' (1080×1350, ferma).
(function () {
  const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const easeIO = (x) => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = (x) => { x = Math.max(0, Math.min(1, x)); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const MC = window.ILLUSTRAZIONI_MYCITY, SG = window.GRAFICHE_SDG;
  const MARCHI = {
    mycity: {
      display: 'Fraunces', peso: 800, testo: 'Inter', mono: 'Inter', track: '-0.02em',
      evidenzia: /^(gratis|gratuit\w*|3\s?€|turno|piacenz\w*|piacentin\w*|vicin\w*|botteg\w*|negozi\w*|natale|lucia|2027|tuoi|casa|città)$/i,
      fondi: [
        { bg: '#C0492C', fg: '#FBF7F0', acc: '#F4BC53', liste: '#A03B25' },
        { bg: '#2C2A28', fg: '#FBF7F0', acc: '#E8A33D', liste: '#3b3734' },
        { bg: '#E8A33D', fg: '#2C2A28', acc: '#A03B25', liste: '#d9932e' },
        { bg: '#FBF7F0', fg: '#2C2A28', acc: '#C0492C', liste: '#efe6d8' },
      ],
      scheda: { bg: '#FBF7F0', fg: '#2C2A28', acc: '#C0492C', muto: '#7a6f66' },
      firma: (h = 40, col = '#C0492C', acc = '#E8A33D') => `<span style="font:800 ${h}px Fraunces;letter-spacing:-0.02em;color:${col}"><span style="color:${acc}">My</span>City</span>`,
      piede: 'mycity-marketplace.com',
      motivo: (col) => `<div style="position:absolute;inset:0;background:repeating-linear-gradient(180deg, ${col} 0 6px, transparent 6px 30px);opacity:.10"></div>`,
    },
    sdg: {
      display: 'Bricolage Grotesque', peso: 800, testo: 'Inter', mono: 'JetBrains Mono', track: '-0.035em',
      evidenzia: /^(diagnosi|gratis|gratuit\w*|client\w*|google|recension\w*|orari|metà|tempo|attività|online|foto|dm)$/i,
      fondi: [
        { bg: '#0b0b0d', fg: '#f3f0ea', acc: '#d2ff3a', liste: '#1c1c22' },
        { bg: '#d2ff3a', fg: '#0b0b0d', acc: '#8b6cff', liste: '#c3f02b' },
        { bg: '#8b6cff', fg: '#0b0b0d', acc: '#f3f0ea', liste: '#7d5ef5' },
        { bg: '#131317', fg: '#f3f0ea', acc: '#ff5a3c', liste: '#1c1c22' },
      ],
      scheda: { bg: 'transparent', fg: '#f3f0ea', acc: '#d2ff3a', muto: '#9a978f' },
      firma: (h = 40, col = '#f3f0ea', acc = '#d2ff3a') => `<span style="font:800 ${h}px 'Bricolage Grotesque';letter-spacing:-0.04em;color:${col}">SDG<span style="color:${acc}">.</span></span>`,
      piede: 'SDG Agenzia · Piacenza',
      motivo: (col) => `<div style="position:absolute;inset:0;background-image:linear-gradient(${col} 2px,transparent 2px),linear-gradient(90deg,${col} 2px,transparent 2px);background-size:90px 90px;opacity:.10"></div>`,
    },
  };

  // ——— Testo: parole animabili, evidenziate, adattate allo spazio ———
  function parole(testo, M, acc, opz = {}) {
    let n = 0;
    return String(testo ?? '').split(/(\s+)/).map((w) => {
      if (/^\s+$/.test(w)) return ' ';
      const pulita = w.replace(/[«»"“”.,:;!?()]/g, '');
      const ev = (M.evidenzia.test(pulita) && n < 2) || /^«?[A-ZÀ-Ü]{4,}»?[.,!?]?$/.test(w);
      if (ev) n++;
      const stile = ev ? (opz.marcatore ? `background:${acc};color:${opz.marcatoreTesto};padding:0 .12em;border-radius:.12em;` : `color:${acc};${M === MARCHI.mycity ? 'font-style:italic;' : ''}`) : '';
      return `<span class="parola" style="${stile}">${esc(w)}</span>`;
    }).join('');
  }
  function adatta(el, max, min, maxH, maxW) {
    let lo = min, hi = max, best = min;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      el.style.fontSize = mid + 'px';
      const larg = Math.min(maxW, el.clientWidth || maxW);
      const parolaLarga = [...el.querySelectorAll('.parola')].some((p) => p.offsetWidth > larg + 2);
      if (el.scrollHeight <= maxH && el.scrollWidth <= el.clientWidth + 2 && !parolaLarga) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    el.style.fontSize = best + 'px';
    return best;
  }
  function animaParole(root, tl, inizio, passo, M) {
    root.querySelectorAll('.parola').forEach((p, k) => {
      const x = (tl - inizio - k * passo) / 0.42;
      const e = back(x), o = Math.max(0, Math.min(1, x * 2.2));
      p.style.opacity = o.toFixed(3);
      p.style.transform = M === MARCHI.sdg ? `translateY(${((1 - e) * 60).toFixed(1)}px) skewY(${((1 - ease(x)) * 6).toFixed(2)}deg)` : `translateY(${((1 - e) * 46).toFixed(1)}px)`;
    });
  }

  // ——— Sfondi: illustrazione, grafica SDG, foto AI se esiste, schermata vera nel telefono ———
  function descrizioneFoto(voce, idFoto) {
    const f = (voce.foto_ai || []).find((x) => x.id === idFoto);
    return f ? f.prompt : '';
  }
  function telefonoVero(src, M) {
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;inset:0';
    box.innerHTML = `${M.motivo('#C0492C')}<div style="position:absolute;left:-260px;top:140px;width:980px;height:980px;background:radial-gradient(closest-side,#E8A33D 0%,transparent 100%);opacity:.32"></div>
      <div class="tel" style="position:absolute;left:258px;top:200px;width:564px;height:1060px;border-radius:76px;background:#141210;padding:16px;box-shadow:0 50px 110px rgba(44,42,40,.35)">
        <div style="position:relative;width:100%;height:100%;border-radius:62px;overflow:hidden;background:#fff">
          <div style="position:absolute;left:0;right:0;top:0;height:64px;background:#C0492C;z-index:2"></div>
          <img class="shot" src="${src}" style="position:absolute;left:0;top:64px;width:532px">
          <div style="position:absolute;top:14px;left:50%;transform:translateX(-50%);width:140px;height:38px;border-radius:19px;background:#141210"></div>
          <div class="tocco" style="position:absolute;width:70px;height:70px;border-radius:50%;background:rgba(232,163,61,.45);border:6px solid #E8A33D;opacity:0"></div>
        </div></div>`;
    box.style.background = '#FBF7F0';
    return {
      el: box,
      update(tl) {
        const img = box.querySelector('.shot'), h = img.naturalHeight ? (img.naturalHeight * 532) / img.naturalWidth : 2000;
        const corsa = Math.min(Math.max(0, h - 964), 900);
        img.style.transform = `translateY(${(-corsa * easeIO((tl - 0.6) / 2.6)).toFixed(1)}px)`;
        const tel = box.querySelector('.tel'); tel.style.transform = `translateY(${((1 - ease(tl / 0.6)) * 80).toFixed(1)}px) rotate(${(Math.sin(tl * 0.8) * 0.8).toFixed(2)}deg)`;
        const tc = box.querySelector('.tocco'), k = (tl - 2.4) / 0.6;
        tc.style.left = '240px'; tc.style.top = '560px';
        tc.style.opacity = k > 0 && k < 1 ? (1 - k).toFixed(2) : 0; tc.style.transform = `scale(${0.6 + k * 0.8})`;
      },
    };
  }
  // ——— Movimento vero dentro le foto (cinemagraph): nebbia, neve, vapore, lucine, pioggia, neon ———
  // Si sceglie dalle parole della foto e della scena. Non è un video AI: è un velo animato sopra la foto, gratis.
  function effettiFoto(testo) {
    const t = String(testo || '').toLowerCase(), e = [];
    if (/fog|nebbia|mist|haze/.test(t)) e.push('nebbia');
    if (/snow|neve|christmas|natal|santa lucia|winter night|festive/.test(t)) e.push('neve');
    if (/steam|coffee|caff|espresso|cappuccin|brodo|broth|soup|out of the oven|from the oven|forno|hot |tea\b|tisana/.test(t)) e.push('vapore');
    if (/fairy lights|string lights|lucine|bokeh|garland|twinkl|luminarie|christmas lights/.test(t)) e.push('lucine');
    if (/rain|pioggia|wet cobbl|wet street|drizzle|bagnat/.test(t)) e.push('pioggia');
    if (/neon/.test(t)) e.push('neon');
    return e;
  }
  function veloAnimato(effetti, tl, seme = 7) {
    if (!effetti.length) return '';
    let r = seme; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    let g = '';
    if (effetti.includes('nebbia')) for (let i = 0; i < 5; i++) { const y = 700 + i * 190, dx = ((tl * (22 + i * 9) + i * 380) % 1900) - 700; g += `<ellipse cx="${dx + 450}" cy="${y}" rx="820" ry="170" fill="url(#bianco)" opacity="${(0.32 + 0.1 * Math.sin(tl + i)).toFixed(3)}"/>`; }
    if (effetti.includes('neve')) for (let i = 0; i < 90; i++) { const x0 = rnd() * 1080, sp = 60 + rnd() * 110, z = 2 + rnd() * 5, y = ((rnd() * 1920 + tl * sp) % 1990) - 40, x = x0 + Math.sin(tl * 0.9 + i) * 22; g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z.toFixed(1)}" fill="#fff" opacity="${(0.55 + rnd() * 0.4).toFixed(2)}"/>`; }
    if (effetti.includes('vapore')) for (let i = 0; i < 7; i++) { const ph = (tl * 0.45 + i / 7) % 1, x = 380 + (i % 4) * 110 + Math.sin(tl * 1.3 + i) * 30, y = 1000 - ph * 520; g += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(80 + ph * 140).toFixed(0)}" ry="${(110 + ph * 180).toFixed(0)}" fill="url(#bianco)" opacity="${(0.5 * Math.sin(ph * Math.PI)).toFixed(3)}"/>`; }
    if (effetti.includes('lucine')) for (let i = 0; i < 26; i++) { const x = rnd() * 1080, y = 200 + rnd() * 900, z = 10 + rnd() * 26, o = 0.25 + 0.35 * Math.abs(Math.sin(tl * (1.5 + rnd() * 2) + i)); g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(z * 1.6).toFixed(0)}" fill="url(#oro)" opacity="${o.toFixed(2)}"/>`; }
    if (effetti.includes('pioggia')) for (let i = 0; i < 110; i++) { const x = rnd() * 1180 - 50, sp = 1300 + rnd() * 700, y = ((rnd() * 1920 + tl * sp) % 2000) - 60, l = 28 + rnd() * 40; g += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - l * 0.18).toFixed(0)}" y2="${(y + l).toFixed(0)}" stroke="#fff" stroke-width="2" opacity="${(0.18 + rnd() * 0.2).toFixed(2)}"/>`; }
    let neon = '';
    if (effetti.includes('neon')) { const f = 0.06 * (1 + Math.sin(tl * 23) * Math.sin(tl * 7.1)); neon = `<rect width="1080" height="1920" fill="#8b6cff" opacity="${Math.max(0, f).toFixed(3)}" style="mix-blend-mode:screen"/>`; }
    return `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;pointer-events:none"><defs><radialGradient id="bianco"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="oro"><stop offset="0" stop-color="#FFE7B0" stop-opacity="1"/><stop offset=".45" stop-color="#FFD98A" stop-opacity=".6"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>${g}${neon}</svg>`;
  }

  // Ogni disegno ha nomi interni suoi (sfumature, filtri): due disegni nella stessa pagina con lo stesso nome
  // si rubano le sfumature, e quello nascosto le spegne all'altro (il cielo diventava nero dalla seconda scena).
  let NUMERO_DISEGNO = 0;
  const unici = (html, suf) => html.replace(/\bid="([^"]+)"/g, `id="$1-${suf}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${suf})`);
  function fondoAnimato(voce, idFoto, testoScena, opts, M, marchio, via) {
    const suf = 'd' + (++NUMERO_DISEGNO);
    const box = document.createElement('div');
    box.className = 'fondo';
    // La via accesa (campagna di gennaio 2027): se la scena o la slide ha il campo `via`, si disegna la via coi portici
    // e le sue vetrine. Vince sul disegno, non su una foto vera. È un disegno: niente scritta AI.
    if (marchio === 'mycity' && via && MC.SCENE.viaAccesa && !(idFoto && ((opts.video && opts.video[idFoto]) || (opts.foto && opts.foto[idFoto])))) {
      return { el: box, id: 'viaAccesa', update: (tl) => { box.innerHTML = unici(MC.SCENE.viaAccesa(tl, testoScena, via), suf); } };
    }
    // La grafica che spiega (le pagine vere del sito, l'orologio delle fasce, la chat di DIAGNOSI, i prezzi, il calendario)
    // vince sulla foto: la foto realistica va alle scene d'atmosfera, che sono la maggior parte.
    const spiega = marchio === 'mycity'
      ? (/pane quotidiano|kefir|pesto|hummus|pudding/i.test(testoScena || '') ? 'telefono' : MC.scegli(testoScena, '', null))
      : SG.scegli(testoScena, '', null);
    // SDG parla quasi sempre di Google e di DIAGNOSI: se vincesse ogni grafica, le foto sparirebbero. Restano disegnati
    // solo prezzi, calendario delle feste e ricerca. Nelle storie vince sempre la foto (Nicola: foto nella maggior parte).
    const SPIEGANO = marchio === 'mycity' ? ['telefono', 'orologio', 'mappa'] : ['prezzi', 'calendario', 'ricerca'];
    // l'orologio delle fasce e la mappa servono solo quando si parla davvero di consegne: «Ore 22» in una storia di Santa Lucia no
    const parlaDiConsegne = /fasc|consegn|ordin|ritir|carrell|\bkm\b|raggio/i.test(testoScena || '');
    const pertinente = marchio !== 'mycity' || spiega === 'telefono' || parlaDiConsegne;
    const vinceGrafica = !opts.preferisciFoto && pertinente && SPIEGANO.includes(spiega) && !(marchio === 'mycity' && spiega === 'telefono' && !opts.schermate);
    // 0) un video AI vero (fotogrammi in video-ai/<id>/), se il generatore l'ha fatto: vince sulla foto
    if (idFoto && opts.video && opts.video[idFoto] && !vinceGrafica) {
      const vd = opts.video[idFoto];
      box.innerHTML = `<img src="${vd.dir}/f0001.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
        + (marchio === 'mycity' ? '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(44,42,40,0) 45%,rgba(44,42,40,.35) 100%)"></div>' : '')
        + `<div class="chip-ai" style="position:absolute;top:286px;right:64px;font:600 22px Inter;color:#fff;background:rgba(0,0,0,.38);padding:9px 18px;border-radius:999px">Video creato con l'AI</div>`;
      const img = box.firstChild;
      return { el: box, ai: true, update: (tl) => { const k = Math.max(1, Math.min(vd.n, 1 + Math.floor(tl * 30))); const src = `${vd.dir}/f${String(k).padStart(4, '0')}.jpg`; if (!img.src.endsWith(src)) img.src = src; } };
    }
    // 1) una foto AI vera, se il generatore l'ha fatta
    if (idFoto && opts.foto && opts.foto[idFoto] && !vinceGrafica) {
      const effetti = effettiFoto(descrizioneFoto(voce, idFoto) + ' ' + (testoScena || ''));
      box.innerHTML = `<img src="${opts.foto[idFoto]}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div class="velo" style="position:absolute;inset:0"></div>`
        + (marchio === 'mycity' ? '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(44,42,40,0) 45%,rgba(44,42,40,.35) 100%)"></div>' : '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,11,13,.15) 0%,rgba(11,11,13,0) 30%)"></div>')
        + `<div class="chip-ai" style="position:absolute;top:286px;right:64px;font:600 22px Inter;color:#fff;background:rgba(0,0,0,.38);padding:9px 18px;border-radius:999px;letter-spacing:.02em">Foto creata con l'AI</div>`;
      const img = box.firstChild, velo = box.querySelector('.velo');
      return { el: box, ai: true, update: (tl) => { img.style.transform = `scale(${(1.04 + tl * 0.012).toFixed(4)}) translateY(${(-tl * 4).toFixed(1)}px)`; if (effetti.length) velo.innerHTML = unici(veloAnimato(effetti, tl, (idFoto || 'x').length * 131), suf); } };
    }
    const prompt = descrizioneFoto(voce, idFoto), desc = (testoScena || '') + ' ' + prompt;
    if (marchio === 'mycity') {
      // il negozio vero e i suoi prodotti si mostrano con le pagine vere del sito
      const vero = /pane quotidiano|kefir|pesto|hummus|pudding/i.test(testoScena || '');
      const id = vero ? 'telefono' : MC.scegli(testoScena, prompt);
      if (id === 'telefono' && opts.schermate) {
        const pr = (testoScena || '').match(/kefir|pesto|hummus|pudding/i);
        // l'elenco dei negozi e la home mostrano anche i profili di sistema e di prova: si mostra solo il negozio vero
        const quale = pr ? 'prodotto-' + pr[0].toLowerCase() : 'negozio';
        const src = opts.schermate[quale] || opts.schermate.home;
        if (src) return telefonoVero(src, M);
      }
      const fn = MC.SCENE[id === 'telefono' ? 'borsa' : id] || MC.SCENE.portici;
      return { el: box, id, update: (tl) => { box.innerHTML = unici(fn(tl, testoScena), suf); box.firstChild.style.transform = `scale(${(1.02 + tl * 0.01).toFixed(4)})`; box.firstChild.style.transformOrigin = '50% 40%'; } };
    }
    const id = SG.scegli(testoScena, prompt), fn = SG.SCENE[id] || SG.SCENE.neon;
    return { el: box, id, update: (tl) => { box.innerHTML = unici(fn(tl, voce), suf); } };
  }

  // ——— Le scene del reel ———
  function dividiLista(testo) {
    const v = String(testo || '').split(/(?<!\b\d)\.\s+|\s+·\s+|;\s*|\s+—\s+/).map((s) => s.replace(/\.$/, '').trim()).filter(Boolean);
    return v.length >= 2 && v.length <= 5 ? v : null;
  }
  function trovaNumero(testo) {
    const m = String(testo || '').match(/(\d{1,2}:\d{2}|\d+(?:[.,]\d+)?\s?(?:€|%|km|minuti|min|anni)|\b\d{1,4}\b)/i);
    return m ? m[1] : null;
  }

  function scenaTesto(sc, i, voce, M, marchio, opts, pal, ultima) {
    const el = document.createElement('div');
    el.className = 'scena';
    el.style.background = pal.bg;
    const lista = sc.stile === 'lista' ? dividiLista(sc.testo) : null;
    const numero = sc.stile === 'numero' ? trovaNumero(sc.testo) : null;
    const isCta = sc.stile === 'cta' || ultima;
    let corpo = '';
    if (isCta) return scenaCta(sc, voce, M, marchio);
    if (lista) {
      corpo = `<div class="blocco" style="position:absolute;left:96px;right:96px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:34px">
        ${lista.map((v) => `<div class="voce" style="display:flex;align-items:center;gap:34px"><div style="flex:none;width:96px;height:96px;border-radius:${marchio === 'sdg' ? '26px' : '50%'};background:${pal.acc};display:flex;align-items:center;justify-content:center;font:800 56px Inter;color:${pal.bg}">✓</div>
          <div class="tv" style="font:${M.peso} 78px '${M.display}';letter-spacing:${M.track};line-height:1.05;color:${pal.fg}">${parole(v, M, pal.acc)}</div></div>`).join('')}
        ${sc.sotto ? `<div class="sotto" style="font:700 40px ${M.testo};color:${pal.acc};margin-top:20px;padding-left:130px">${esc(sc.sotto)}</div>` : ''}</div>`;
    } else {
      corpo = `<div class="blocco" style="position:absolute;left:90px;right:90px;top:300px;height:1240px;display:flex;flex-direction:column;justify-content:center">
        ${numero ? `<div class="num" style="font:${M.peso} 330px '${M.display}';letter-spacing:-0.05em;line-height:.9;color:${pal.acc};margin-bottom:30px">${esc(numero)}</div>` : ''}
        <div class="titolo" style="font-family:'${M.display}';font-weight:${M.peso};letter-spacing:${M.track};line-height:1.02;color:${pal.fg}">${parole(sc.testo, M, pal.acc, marchio === 'sdg' && i % 2 ? { marcatore: true, marcatoreTesto: pal.bg } : {})}</div>
        ${sc.sotto ? `<div class="sotto" style="font:700 44px ${M.testo};color:${pal.acc};margin-top:38px;letter-spacing:-0.01em">${esc(sc.sotto)}</div>` : ''}</div>`;
    }
    el.innerHTML = M.motivo(pal.fg) + (marchio === 'mycity' ? `<div class="disco" style="position:absolute;width:900px;height:900px;border-radius:50%;left:420px;top:1180px;background:${pal.acc};opacity:.16"></div><div class="disco2" style="position:absolute;width:420px;height:420px;border-radius:50%;left:-160px;top:120px;border:28px solid ${pal.acc};opacity:.14"></div>` : '') + (marchio === 'sdg' ? `<div style="position:absolute;left:90px;top:300px;font:600 26px 'JetBrains Mono';letter-spacing:.12em;color:${pal.acc}">// ${String(i + 1).padStart(2, '0')}</div>` : '') + corpo;
    return {
      el,
      misura() {
        const t = el.querySelector('.titolo');
        if (t) adatta(t, numero ? 120 : 150, 60, numero ? 520 : 820, 900);
        el.querySelectorAll('.tv').forEach((x) => adatta(x, 84, 48, 260, 760));
      },
      update(tl) {
        animaParole(el, tl, i === 0 ? 0 : 0.12, marchio === 'sdg' ? 0.045 : 0.06, M);
        const d1 = el.querySelector('.disco'), d2 = el.querySelector('.disco2');
        if (d1) d1.style.transform = `translate(${(-tl * 22).toFixed(1)}px, ${(-tl * 14).toFixed(1)}px) scale(${(0.9 + 0.1 * ease(tl / 0.8)).toFixed(3)})`;
        if (d2) d2.style.transform = `translate(${(tl * 16).toFixed(1)}px, ${(tl * 10).toFixed(1)}px)`;
        const n = el.querySelector('.num'); if (n) { const k = back(tl / 0.5); n.style.transform = `scale(${(0.6 + 0.4 * k).toFixed(3)})`; n.style.transformOrigin = '0 50%'; }
        el.querySelectorAll('.voce').forEach((v, k) => { const e = ease((tl - 0.1 - k * 0.22) / 0.4); v.style.opacity = e; v.style.transform = `translateX(${((1 - e) * -80).toFixed(1)}px)`; });
        const s = el.querySelector('.sotto'); if (s) { const e = ease((tl - 0.55) / 0.45); s.style.opacity = e; s.style.transform = `translateY(${((1 - e) * 24).toFixed(1)}px)`; }
      },
    };
  }

  function scenaIllustrata(sc, i, voce, M, marchio, opts) {
    const el = document.createElement('div');
    el.className = 'scena';
    const f = fondoAnimato(voce, sc.foto, sc.testo, opts, M, marchio, sc.via);
    el.appendChild(f.el);
    const box = document.createElement('div');
    if (marchio === 'mycity') {
      const S = M.scheda;
      box.innerHTML = `<div class="carta" style="position:absolute;left:64px;right:64px;bottom:330px;background:${S.bg};border-radius:46px;padding:46px 54px 44px;box-shadow:0 30px 80px rgba(44,42,40,.28)">
        ${i === 0 ? `<div style="font:800 26px Inter;letter-spacing:.2em;color:${S.acc};text-transform:uppercase;margin-bottom:18px">${esc(voce.pilastro || '')}</div>` : ''}
        <div class="titolo" style="font-family:Fraunces;font-weight:800;letter-spacing:-0.02em;line-height:1.04;color:${S.fg}">${parole(sc.testo, M, S.acc)}</div>
        ${sc.sotto ? `<div class="sotto" style="font:600 38px Inter;color:${S.muto};margin-top:20px">${esc(sc.sotto)}</div>` : ''}
        </div><div style="position:absolute;left:64px;top:272px;background:#FBF7F0;border-radius:999px;padding:12px 26px;box-shadow:0 10px 30px rgba(44,42,40,.18);display:flex;align-items:center;gap:12px">${M.firma(32)}<span style="font:700 22px Inter;letter-spacing:.14em;color:#7a6f66">PIACENZA</span></div>`;
    } else {
      const S = M.scheda;
      box.innerHTML = `<div style="position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(180deg,rgba(11,11,13,0) 0%,rgba(11,11,13,.92) 38%,#0b0b0d 70%)"></div>
        <div class="carta" style="position:absolute;left:90px;right:90px;bottom:350px">
        ${i === 0 ? `<div style="font:600 26px 'JetBrains Mono';letter-spacing:.14em;color:${S.acc};text-transform:uppercase;margin-bottom:22px">// ${esc(voce.pilastro || '')}</div>` : ''}
        <div class="titolo" style="font-family:'Bricolage Grotesque';font-weight:800;letter-spacing:-0.035em;line-height:1;color:${S.fg}">${parole(sc.testo, M, S.acc)}</div>
        ${sc.sotto ? `<div class="sotto" style="font:600 38px Inter;color:${S.muto};margin-top:22px">${esc(sc.sotto)}</div>` : ''}</div>`;
    }
    el.appendChild(box);
    return {
      el,
      misura() { adatta(el.querySelector('.titolo'), marchio === 'sdg' ? 120 : 112, 56, marchio === 'sdg' ? 440 : 450, marchio === 'sdg' ? 900 : 860); },
      update(tl) {
        f.update(tl);
        const c = el.querySelector('.carta'), e = ease((tl - (i === 0 ? 0 : 0.05)) / 0.5);
        c.style.transform = `translateY(${((1 - e) * 120).toFixed(1)}px)`; c.style.opacity = Math.min(1, e * 1.6).toFixed(3);
        animaParole(el, tl, i === 0 ? 0 : 0.18, marchio === 'sdg' ? 0.045 : 0.055, M);
        const s = el.querySelector('.sotto'); if (s) { const k = ease((tl - 0.6) / 0.4); s.style.opacity = k; }
      },
    };
  }

  function scenaCta(sc, voce, M, marchio) {
    const el = document.createElement('div');
    el.className = 'scena';
    if (marchio === 'mycity') {
      el.style.background = '#C0492C';
      el.innerHTML = `${M.motivo('#FBF7F0')}
        <div style="position:absolute;left:0;right:0;top:340px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 90px">
          <img class="logo" src="assets/mycity-icona.svg" style="width:200px;height:200px;border-radius:44px;box-shadow:0 24px 60px rgba(0,0,0,.25)">
          <div class="wm" style="margin-top:46px">${M.firma(150, '#FBF7F0', '#F4BC53')}</div>
          <div class="titolo" style="margin-top:40px;font:800 70px Fraunces;letter-spacing:-0.02em;line-height:1.06;color:#FBF7F0">${parole(sc.testo, M, '#F4BC53')}</div>
          ${sc.sotto ? `<div class="pill" style="margin-top:44px;background:#E8A33D;color:#2C2A28;font:800 44px Inter;padding:24px 46px;border-radius:999px">${esc(sc.sotto)}</div>` : ''}
          ${/mycity-marketplace/.test(sc.sotto || '') ? '' : '<div class="dom" style="margin-top:60px;font:700 36px Inter;color:#FBF7F0;opacity:.9">mycity-marketplace.com</div>'}</div>`;
    } else {
      el.style.background = '#0b0b0d';
      const diag = /diagnosi/i.test((sc.testo || '') + (sc.sotto || '') + (voce.cta || ''));
      el.innerHTML = `${M.motivo('#f3f0ea')}<div style="position:absolute;width:1500px;height:1500px;left:-210px;top:0px;background:radial-gradient(closest-side,#8b6cff 0%,transparent 100%);opacity:.45"></div>
        <div style="position:absolute;left:90px;right:90px;top:330px;display:flex;flex-direction:column;align-items:flex-start">
          <div class="wm">${M.firma(190)}</div>
          <div style="font:600 28px 'JetBrains Mono';letter-spacing:.16em;color:#9a978f;margin-top:6px">AGENZIA · PIACENZA</div>
          <div class="titolo" style="margin-top:70px;font-family:'Bricolage Grotesque';font-weight:800;letter-spacing:-0.035em;line-height:1;color:#f3f0ea">${parole(sc.testo, M, '#d2ff3a')}</div>
          ${diag ? `<div class="pill" style="margin-top:60px;display:flex;align-items:center;gap:22px;background:#d2ff3a;color:#0b0b0d;font:800 64px 'Bricolage Grotesque';padding:26px 46px;border-radius:999px;letter-spacing:.02em"><span class="tipo"></span><span style="font:500 30px Inter">in DM</span></div>` : (sc.sotto ? `<div class="pill" style="margin-top:56px;background:#d2ff3a;color:#0b0b0d;font:800 44px Inter;padding:24px 44px;border-radius:999px">${esc(sc.sotto)}</div>` : '')}
          ${diag && sc.sotto ? `<div class="sotto" style="margin-top:34px;font:600 40px Inter;color:#9a978f">${esc(sc.sotto)}</div>` : ''}</div>`;
    }
    return {
      el,
      misura() { adatta(el.querySelector('.titolo'), marchio === 'sdg' ? 110 : 76, 48, marchio === 'sdg' ? 460 : 330, 900); },
      update(tl) {
        const l = el.querySelector('.logo'); if (l) l.style.transform = `scale(${(0.5 + 0.5 * back(tl / 0.5)).toFixed(3)}) rotate(${((1 - ease(tl / 0.6)) * -12).toFixed(2)}deg)`;
        const w = el.querySelector('.wm'), e = ease((tl - 0.1) / 0.5); w.style.opacity = e; w.style.transform = `translateY(${((1 - e) * 40).toFixed(1)}px)`;
        animaParole(el, tl, 0.35, 0.05, M);
        const p = el.querySelector('.pill'); if (p) { const k = back((tl - 0.9) / 0.5); p.style.transform = `scale(${Math.max(0, k).toFixed(3)})`; }
        const tp = el.querySelector('.tipo'); if (tp) { const s = 'DIAGNOSI'; tp.textContent = s.slice(0, Math.max(0, Math.min(s.length, Math.floor((tl - 1.1) * 12)))) || ' '; }
        const d = el.querySelector('.dom'); if (d) d.style.opacity = ease((tl - 1.2) / 0.4) * 0.9;
        const so = el.querySelector('.sotto'); if (so) so.style.opacity = ease((tl - 1.6) / 0.4);
      },
    };
  }

  // ——— La scena parlata: foto a tutto schermo, voce narrante, sottotitoli grandi parola per parola ———
  // È il formato dei reel che girano di più: si capisce anche senza audio, e la parola accesa tiene l'occhio sullo schermo.
  function pezziKaraoke(frase) {
    const parole = String(frase || '').split(/\s+/).filter(Boolean), pezzi = [];
    let cur = [];
    parole.forEach((p, k) => { cur.push(k); if (cur.length === 3 || /[.,!?:;»]$/.test(p)) { pezzi.push(cur); cur = []; } });
    if (cur.length) pezzi.push(cur);
    // ogni parola pesa quanto le sue lettere: la voce ci mette di più sulle parole lunghe
    const pesi = parole.map((p) => Math.max(2, p.replace(/[^\p{L}\p{N}]/gu, '').length + 1));
    const tot = pesi.reduce((a, b) => a + b, 0);
    let acc = 0; const inizio = pesi.map((w) => { const x = acc / tot; acc += w; return x; });
    return { parole, pezzi, inizio };
  }
  function scenaParlata(sc, i, voce, M, marchio, opts, durVoce) {
    const el = document.createElement('div');
    el.className = 'scena';
    const f = fondoAnimato(voce, sc.foto, sc.testo, opts, M, marchio, sc.via);
    el.appendChild(f.el);
    const acc = marchio === 'sdg' ? '#d2ff3a' : '#F4BC53';
    el.insertAdjacentHTML('beforeend', `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.18) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 72%,rgba(0,0,0,.35) 100%)"></div>
      ${marchio === 'mycity' ? `<div style="position:absolute;left:64px;top:272px;background:#FBF7F0;border-radius:999px;padding:12px 26px;display:flex;align-items:center;gap:12px">${M.firma(32)}<span style="font:700 22px Inter;letter-spacing:.14em;color:#7a6f66">PIACENZA</span></div>`
        : `<div style="position:absolute;left:64px;top:280px">${M.firma(46)}</div>`}
      <div class="karaoke" style="position:absolute;left:60px;right:60px;top:1040px;height:470px;display:flex;align-items:center;justify-content:center;text-align:center"></div>`);
    const k = pezziKaraoke(sc.voce || sc.testo);
    const box = el.querySelector('.karaoke');
    let ultimo = -1;
    return {
      el,
      misura() {},
      update(tl) {
        f.update(tl);
        const kf = f.el.firstChild; if (kf && kf.style) kf.style.transform = `scale(${(1.12 - 0.07 * ease(tl / 0.6) + tl * 0.012).toFixed(4)})`;
        const u = Math.max(0, Math.min(0.999, (tl - 0.08) / Math.max(0.5, durVoce)));
        let w = 0; while (w + 1 < k.parole.length && k.inizio[w + 1] <= u) w++;
        const pz = k.pezzi.findIndex((p) => p.includes(w));
        if (pz !== ultimo || true) {
          box.innerHTML = `<div style="font:800 ${marchio === 'sdg' ? 104 : 96}px '${M.display}';letter-spacing:${M.track};line-height:1.06;color:#fff;text-shadow:0 6px 28px rgba(0,0,0,.65),0 2px 6px rgba(0,0,0,.5)">${(k.pezzi[pz] || []).map((j) => {
            const on = j === w, x = on ? back(Math.min(1, (u - k.inizio[j]) * 12)) : 1;
            // lo spazio fra le parole è un margine: la parola accesa si ingrandisce poco e non si mangia lo spazio
            return `<span class="parola" style="display:inline-block;margin:0 .14em;${on ? `color:${acc};transform:translateY(${(-6 * x).toFixed(1)}px) scale(${(1 + 0.04 * x).toFixed(3)})` : ''}">${esc(k.parole[j])}</span>`;
          }).join('')}</div>`;
          ultimo = pz;
        }
      },
    };
  }

  // ——— Il reel ———
  let STATO = null;
  function preparaReel(voce, opts, M, marchio) {
    const stage = document.getElementById('stage');
    stage.style.height = '1920px';
    const scene = voce.scene || [];
    let t0 = 0, paletta = 0;
    const lista = scene.map((sc, i) => {
      const ultima = i === scene.length - 1;
      let s;
      const dv = opts.voce && opts.voce[i] ? opts.voce[i] : 0;
      if (sc.stile === 'cta' || (ultima && !sc.foto)) s = scenaCta(sc, voce, M, marchio);
      else if (dv) s = scenaParlata(sc, i, voce, M, marchio, opts, dv);
      else if (sc.foto || (marchio === 'mycity' && (sc.via || /pane quotidiano|kefir|pesto|hummus|pudding/i.test(sc.testo || '')))) s = scenaIllustrata(sc, i, voce, M, marchio, opts);
      else { const pal = M.fondi[paletta++ % M.fondi.length]; s = scenaTesto(sc, i, voce, M, marchio, opts, pal, false); }
      const d = dv ? Math.max(1.4, dv + 0.3) : Math.max(1.6, Number(sc.durata) || 2.5);
      const r = { ...s, inizio: t0, durata: d };
      t0 += d;
      s.el.style.zIndex = String(100 - i);
      s.el.style.display = 'none';
      stage.appendChild(s.el);
      return r;
    });
    // misura con tutte le scene visibili una alla volta
    lista.forEach((s) => { s.el.style.display = 'block'; s.misura && s.misura(); s.el.style.display = 'none'; });
    STATO = { tipo: 'reel', lista, durata: t0 + 0.25, marchio, M, tr: opts.voce ? 0.22 : 0.38 };
    return { durata: STATO.durata, larghezza: 1080, altezza: 1920, tagli: lista.slice(1).map((s) => s.inizio), inizi: lista.map((s) => s.inizio) };
  }
  let TR = 0.38;
  function renderReel(t) {
    const { lista, marchio } = STATO;
    TR = STATO.tr || 0.38;
    lista.forEach((s, i) => {
      const fine = s.inizio + s.durata, prossima = lista[i + 1];
      const visibile = t >= s.inizio && (t < fine + TR || i === lista.length - 1) ;
      if (!visibile) { s.el.style.display = 'none'; return; }
      s.el.style.display = 'block';
      s.update(t - s.inizio);
      // uscita: MyCity alza la saracinesca (la scena sale), SDG taglia con la barra lime
      if (prossima && t >= fine) {
        const k = easeIO((t - fine) / TR);
        if (marchio === 'mycity') { s.el.style.transform = `translateY(${(-1920 * k).toFixed(1)}px)`; s.el.style.boxShadow = '0 30px 0 #7D8386, 0 60px 60px rgba(0,0,0,.25)'; s.el.style.clipPath = ''; }
        else { s.el.style.transform = ''; s.el.style.clipPath = `inset(0 ${(100 * k).toFixed(2)}% 0 0)`; }
      } else { s.el.style.transform = ''; s.el.style.clipPath = ''; s.el.style.boxShadow = ''; }
    });
    // la barra lime di SDG sul bordo del taglio
    let barra = document.getElementById('barra');
    if (marchio === 'sdg') {
      if (!barra) { barra = document.createElement('div'); barra.id = 'barra'; barra.style.cssText = 'position:absolute;top:0;bottom:0;width:70px;background:#d2ff3a;z-index:999'; document.getElementById('stage').appendChild(barra); }
      const att = lista.find((s, i) => lista[i + 1] && t >= s.inizio + s.durata && t < s.inizio + s.durata + TR);
      if (att) { const k = easeIO((t - att.inizio - att.durata) / TR); barra.style.display = 'block'; barra.style.left = `${(1080 * (1 - k) - 35).toFixed(1)}px`; } else barra.style.display = 'none';
    }
  }

  // ——— La storia (6 secondi) ———
  function preparaStoria(voce, opts, M, marchio) {
    const stage = document.getElementById('stage');
    stage.style.height = '1920px';
    const st = voce.storia || {};
    const n = Number(String(voce.id).match(/storia-(\d)/)?.[1] || 1);
    const ora = Number(String(voce.ora || '12').split(':')[0]);
    const etichette = { sondaggio: 'SONDAGGIO', quiz: 'QUIZ', domanda: 'DOMANDA', 'conto-alla-rovescia': 'CONTO ALLA ROVESCIA', link: 'DAL SITO' };
    // occhiello (5/12/2026): la scritta piccola sopra il titolo, se il calendario la dà. Senza, «STASERA» poteva stare accanto a «Il 6 gennaio».
    const kicker = st.occhiello || etichette[st.adesivo] || (ora < 11 ? (marchio === 'mycity' ? 'BUONGIORNO, PIACENZA' : 'IL CONSIGLIO DEL MATTINO') : ora >= 18 ? 'STASERA' : 'OGGI');
    const adesivo = st.adesivo && st.adesivo !== 'nessuno';
    const el = document.createElement('div');
    el.className = 'scena';
    let f = null;
    // con la via accesa la storia mostra il disegno e non prende in prestito la foto del feed
    const idFotoStoria = st.foto || (st.via ? null : opts.fotoRiserva) || null;
    if (idFotoStoria || (st.via && marchio === 'mycity')) {
      f = fondoAnimato(voce, idFotoStoria, st.testo, { ...opts, preferisciFoto: true }, M, marchio, st.via);
      el.appendChild(f.el);
    }
    const pal = M.fondi[(n - 1) % M.fondi.length];
    if (!f) { el.style.background = pal.bg; el.insertAdjacentHTML('beforeend', M.motivo(pal.fg)); }
    const S = f ? (marchio === 'mycity' ? M.scheda : { bg: 'rgba(11,11,13,.86)', fg: '#f3f0ea', acc: '#d2ff3a', muto: '#9a978f' }) : { bg: 'transparent', fg: pal.fg, acc: pal.acc, muto: pal.fg };
    const top = adesivo ? 300 : (f ? 1000 : 520);
    el.insertAdjacentHTML('beforeend', `<div class="carta" style="position:absolute;left:70px;right:70px;top:${top}px;${f ? `background:${S.bg};border-radius:44px;padding:44px 50px;${marchio === 'sdg' ? 'border:2px solid rgba(243,240,234,.12);' : 'box-shadow:0 30px 80px rgba(44,42,40,.28);'}` : 'padding:0 20px;'}">
      <div style="font:${marchio === 'sdg' ? "600 26px 'JetBrains Mono'" : '800 26px Inter'};letter-spacing:.18em;color:${S.acc};margin-bottom:22px">${esc(kicker)}</div>
      <div class="titolo" style="font-family:'${M.display}';font-weight:${M.peso};letter-spacing:${M.track};line-height:1.04;color:${S.fg}">${parole(st.testo, M, S.acc)}</div>

      <div style="margin-top:28px">${M.firma(32, f ? (marchio === 'mycity' ? '#C0492C' : S.fg) : pal.fg, f ? (marchio === 'mycity' ? '#E8A33D' : '#d2ff3a') : pal.acc)}</div></div>`);
    let finestra = null;
    if (!f && !adesivo) {
      finestra = fondoAnimato(voce, null, st.testo, opts, M, marchio);
      const w = document.createElement('div');
      w.style.cssText = `position:absolute;left:70px;right:70px;top:1010px;height:560px;border-radius:44px;overflow:hidden;${marchio === 'sdg' ? 'border:2px solid rgba(243,240,234,.14)' : 'box-shadow:0 24px 60px rgba(44,42,40,.22)'}`;
      finestra.el.style.cssText = 'position:absolute;left:-70px;top:-420px;width:1080px;height:1920px';
      w.appendChild(finestra.el); el.appendChild(w);
    }
    stage.appendChild(el);
    const tit = el.querySelector('.titolo');
    if (!f && !adesivo) el.querySelector('.carta').style.top = '300px';
    adatta(tit, f ? 92 : 132, 52, adesivo ? 560 : (f ? 360 : 560), 900);
    STATO = { tipo: 'storia', el, f, finestra, M, marchio };
    return { durata: 6, larghezza: 1080, altezza: 1920, tagli: [] };
  }
  function renderStoria(t) {
    const { el, f, finestra, M } = STATO;
    if (f) f.update(t);
    if (finestra) finestra.update(t);
    const c = el.querySelector('.carta'), e = ease(t / 0.55);
    c.style.transform = `translateY(${((1 - e) * 80).toFixed(1)}px)`; c.style.opacity = Math.min(1, e * 1.5);
    animaParole(el, t, 0.1, 0.05, M);
    const s = el.querySelector('.sotto'); if (s) s.style.opacity = ease((t - 0.8) / 0.4) * 0.85;
  }

  // ——— Le slide del carosello e il post (1080×1350, fermi) ———
  function pannello(voce, idFoto, testo, opts, M, marchio, h, t, via) {
    const f = fondoAnimato(voce, idFoto, testo, opts, M, marchio, via);
    f.update(t);
    // col disegno della via accesa si inquadra il portico (comincia a y 730 in viaAccesa), non il centro della scena
    const y0 = Math.max(0, Math.min(1920 - h, via ? 730 - 0.18 * h : 700 - h / 2));
    const wrap = document.createElement('div');
    wrap.style.cssText = `position:absolute;left:0;top:0;width:1080px;height:${h}px;overflow:hidden`;
    f.el.style.cssText = `position:absolute;left:0;top:${-y0}px;width:1080px;height:1920px`;
    wrap.appendChild(f.el);
    if (f.ai) { const c = f.el.querySelector('.chip-ai'); if (c) { c.remove(); c.style.top = '56px'; c.style.right = 'auto'; c.style.left = '60px'; wrap.appendChild(c); } }
    return wrap;
  }
  function preparaSlide(voce, opts, M, marchio) {
    const stage = document.getElementById('stage');
    stage.style.height = '1350px';
    const slides = voce.slide || [];
    const k = opts.indice || 0, n = slides.length, sl = slides[k] || {};
    const el = document.createElement('div');
    el.className = 'scena';
    el.style.height = '1350px';
    const copertina = k === 0, ultima = n > 1 && k === n - 1;
    const pal = ultima ? M.fondi[0] : M.fondi[(k + (marchio === 'sdg' ? 0 : 3)) % M.fondi.length];
    const conFoto = (!!sl.foto || !!sl.via) && !ultima;
    // Il numero grande delle slide interne: conta tutte le slide (con o senza foto), sparisce se il titolo è già
    // numerato («2. …») o se il carosello non è una lista (voce.numeri === false). Collaudo del 3/12/2026, G20.
    const numero = !copertina && !ultima && voce.numeri !== false && !/^\s*\d/.test(sl.titolo || '') ? String(k).padStart(2, '0') : '';
    const titoloMax = copertina ? 124 : 92;
    const pagina = n > 1 ? `<div style="position:absolute;top:56px;right:60px;font:700 28px ${M.mono === 'Inter' ? 'Inter' : "'JetBrains Mono'"};padding:12px 22px;border-radius:999px;background:rgba(0,0,0,.28);color:#fff">${k + 1}/${n}</div>` : '';
    // sulla copertina con la foto il piede sta su una pillola, se no il marchio e «Scorri →» si perdono nella foto (collaudo 3/12, G7)
    const pillola = copertina && conFoto ? `left:50px;right:50px;padding:14px 28px;border-radius:999px;background:${marchio === 'mycity' ? 'rgba(251,247,240,.85)' : 'rgba(11,11,13,.8)'};` : 'left:70px;right:70px;';
    const piede = `<div style="position:absolute;${pillola}bottom:52px;display:flex;justify-content:space-between;align-items:center">${M.firma(40, conFoto ? (marchio === 'mycity' ? '#C0492C' : '#f3f0ea') : pal.fg, conFoto ? (marchio === 'mycity' ? '#E8A33D' : '#d2ff3a') : pal.acc)}
      <div style="font:600 26px Inter;color:${conFoto ? (marchio === 'mycity' ? '#7a6f66' : '#9a978f') : pal.fg};opacity:.85">${copertina && n > 1 ? 'Scorri →' : esc(M.piede)}</div></div>`;
    if (conFoto) {
      const h = copertina ? 1350 : 760;
      el.appendChild(pannello(voce, sl.foto, sl.titolo + ' ' + sl.testo, opts, M, marchio, h, 1.6, sl.via ? { ...sl.via, statico: true } : null));
      const S = marchio === 'mycity' ? M.scheda : { bg: '#0b0b0d', fg: '#f3f0ea', acc: '#d2ff3a', muto: '#9a978f' };
      el.style.background = S.bg === 'transparent' ? '#0b0b0d' : S.bg;
      el.insertAdjacentHTML('beforeend', copertina
        ? `<div class="carta" style="position:absolute;left:60px;right:60px;bottom:150px;background:${marchio === 'mycity' ? '#FBF7F0' : 'rgba(11,11,13,.9)'};border-radius:44px;padding:48px 52px">
            <div class="titolo" style="font-family:'${M.display}';font-weight:${M.peso};letter-spacing:${M.track};line-height:1.02;color:${S.fg}">${parole(sl.titolo, M, S.acc)}</div>
            ${sl.testo ? `<div class="testo" style="font:600 38px Inter;line-height:1.3;color:${S.muto};margin-top:22px">${esc(sl.testo)}</div>` : ''}</div>`
        : `<div style="position:absolute;left:0;right:0;top:760px;bottom:0;background:${marchio === 'mycity' ? '#FBF7F0' : '#0b0b0d'}"></div>
           <div class="carta" style="position:absolute;left:70px;right:70px;top:810px">
            ${numero ? `<div style="font:700 30px ${M.mono === 'Inter' ? 'Inter' : "'JetBrains Mono'"};color:${S.acc};letter-spacing:.08em;margin-bottom:10px">${numero}</div>` : ''}
            <div class="titolo" style="font-family:'${M.display}';font-weight:${M.peso};letter-spacing:${M.track};line-height:1.04;color:${S.fg}">${parole(sl.titolo, M, S.acc)}</div>
            ${sl.testo ? `<div class="testo" style="font:500 38px Inter;line-height:1.32;color:${S.muto};margin-top:18px">${esc(sl.testo)}</div>` : ''}</div>`);
      el.insertAdjacentHTML('beforeend', pagina + piede);
    } else {
      el.style.background = pal.bg;
      el.insertAdjacentHTML('beforeend', M.motivo(pal.fg) + `<div class="carta" style="position:absolute;left:80px;right:80px;top:150px;bottom:190px;display:flex;flex-direction:column;justify-content:center">
        ${numero ? `<div style="font:${M.peso} 150px '${M.display}';color:${pal.acc};line-height:.9;letter-spacing:-0.04em;margin-bottom:30px">${numero}</div>` : ''}
        <div class="titolo" style="font-family:'${M.display}';font-weight:${M.peso};letter-spacing:${M.track};line-height:1.02;color:${pal.fg}">${parole(sl.titolo, M, pal.acc)}</div>
        ${sl.testo ? `<div class="testo" style="font:500 42px Inter;line-height:1.32;color:${pal.fg};opacity:.88;margin-top:30px">${esc(sl.testo)}</div>` : ''}</div>` + pagina + piede);
    }
    stage.appendChild(el);
    const tit = el.querySelector('.titolo'), tx = el.querySelector('.testo');
    const spazio = conFoto ? (copertina ? 330 : 300) : (tx ? 560 : 820);
    adatta(tit, conFoto && !copertina ? 80 : titoloMax, 46, spazio, conFoto && copertina ? 870 : 920);
    if (tx) adatta(tx, 44, 28, conFoto ? (copertina ? 220 : 300) : 420, 920);
    el.querySelectorAll('.parola').forEach((p) => { p.style.opacity = 1; });
    STATO = { tipo: 'slide' };
    return { durata: 0, larghezza: 1080, altezza: 1350, tagli: [] };
  }

  window.prepara = function (voce, opts = {}) {
    document.getElementById('stage').innerHTML = '';
    const marchio = voce.marchio === 'sdg' ? 'sdg' : 'mycity', M = MARCHI[marchio];
    if (opts.formato === 'storia') return preparaStoria(voce, opts, M, marchio);
    if (opts.formato === 'slide') return preparaSlide(voce, opts, M, marchio);
    return preparaReel(voce, opts, M, marchio);
  };
  window.render = function (t) {
    if (!STATO) return;
    if (STATO.tipo === 'reel') renderReel(t);
    else if (STATO.tipo === 'storia') renderStoria(t);
  };
})();
