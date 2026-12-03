// Prepara la pagina per guardare e approvare i contenuti montati (un giorno per riga, i due marchi).
// Uso: node galleria.mjs --da 2026-12-03 --a 2026-12-09 [--out output] [--marchi mycity] [--titolo …] [--testo …]
// Scrive <out>/galleria.html e <out>/galleria-file.json (l'elenco dei file da pubblicare accanto alla pagina).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = resolve(arg('out', join(DIR, 'output')));
const DA = arg('da', '2026-12-03'), A = arg('a', '2026-12-09');
const TITOLO = arg('titolo', 'Social, prima settimana'), FILE = arg('file', 'galleria.html');
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const giornoLungo = (g) => { const d = new Date(g + 'T12:00:00'); return d.getDate() + ' ' + MESI[d.getMonth()]; };
const MARCHI = arg('marchi', 'mycity,sdg').split(',');
const CAL = Object.fromEntries(Object.entries({ mycity: '../../consegne/social/mycity/calendario-30-giorni.json', sdg: '../../consegne/social/sdg/calendario-30-giorni.json' }).filter(([m]) => MARCHI.includes(m)));
const TESTO = arg('testo', `Dal ${giornoLungo(DA)} al ${giornoLungo(A)}, MyCity e SDG: per ogni giorno il contenuto del feed, le tre storie e i testi da incollare. Le foto sono fatte con l'AI e lo dicono in un angolo; quando pubblichi accendi anche l'etichetta AI della piattaforma. I reel eroe hanno la voce narrante fatta con l'AI: va detto anche nel testo. Niente è pubblicato: per il via scrivi «ok 288», o la data di cosa cambiare.`);

const voci = [], file = [];
for (const [marchio, rel] of Object.entries(CAL)) {
  for (const v of JSON.parse(readFileSync(join(DIR, rel), 'utf8'))) {
    if (v.giorno < DA || v.giorno > A) continue;
    const cart = join(marchio, v.giorno, v.id);
    if (!existsSync(join(OUT, cart))) continue;
    const media = readdirSync(join(OUT, cart)).filter((f) => /\.(mp4|jpg|png)$/.test(f) && !f.startsWith('prova'));
    media.forEach((m) => file.push(`${cart}/${m}`));
    voci.push({
      marchio, id: v.id, giorno: v.giorno, ora: v.ora, formato: v.formato, titolo: v.titolo, pilastro: v.pilastro,
      dir: cart, media, didascalia: v.didascalia || '', tiktok: v.testo_tiktok || '', hashtag: (v.hashtag || []).join(' '),
      commento: v.primo_commento || '', adesivo: v.storia && v.storia.adesivo !== 'nessuno' ? `${v.storia.adesivo}: «${v.storia.adesivo_testo || ''}»${v.storia.opzioni ? ' · ' + v.storia.opzioni.join(' / ') : ''}` : '',
      storia: v.storia ? v.storia.testo : '', confermare: v.da_confermare || [], link: v.link || '',
      virale: v.formato_virale ? { formato: v.formato_virale, perche: v.perche_virale || '', commento: v.commento || '' } : null,
    });
  }
}
const dati = JSON.stringify(voci).replace(/</g, '\\u003c');
const html = `<title>${TITOLO.replace(/,/g, '')}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
/* VOICE work: a review board, quiet so the content speaks
   IDEA the producer's contact sheet: one row per day, feed piece, three stories, the words beside them
   PICTURE the content itself, played in place
   COLOUR white ground, near-black ink; the brand's own colour only on its tab and day labels
   TYPE Inter throughout, heavy weights for dates
   LAYOUT laptop: date column, media row, text column; phone: date, media scroller, text stacked */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#111112);--ink:light-dark(#141414,#f2f0ec);--muted:light-dark(#5f5b57,#a7a29b);--line:light-dark(#e6e2dc,#2a2a2c);--card:light-dark(#f6f4f1,#1a1a1c);--acc:#C0492C;--acc2:#E8A33D}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
body.sdg{--acc:light-dark(#0b0b0d,#d2ff3a);--acc2:#8b6cff}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
.band{padding-block:clamp(20px,3vw,40px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
header.band{padding-bottom:8px}
h1{font-size:clamp(30px,4.4vw,48px);line-height:1.05;letter-spacing:-.02em;margin:0 0 8px;font-weight:800}
.sub{color:var(--muted);max-width:68ch;margin:0}
.tabs{display:flex;gap:8px;margin-top:20px;flex-wrap:wrap}
.tabs button{font:600 16px Inter;padding:12px 22px;border-radius:999px;border:1.5px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;min-height:44px}
.tabs button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:light-dark(#fff,#111)}
body:not(.sdg) .tabs button[aria-pressed=true]{color:#fff}
.giorno{display:grid;grid-template-columns:120px minmax(0,1fr);gap:24px;padding-block:28px;border-top:1px solid var(--line)}
.data{font-weight:800;font-size:28px;line-height:1.05;letter-spacing:-.02em;color:var(--acc)}
.data small{display:block;font-size:14px;font-weight:600;color:var(--muted);letter-spacing:0;margin-top:6px}
.riga{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px;align-items:start}
.media{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}
.pezzo{flex:none;scroll-snap-align:start;display:flex;flex-direction:column;gap:6px}
.pezzo video,.pezzo img{display:block;border-radius:14px;background:var(--card);border:1px solid var(--line)}
.feed video{width:270px;height:480px;object-fit:cover}
.feed .car{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;width:300px}
.feed .car img{width:300px;height:375px;flex:none;scroll-snap-align:start;object-fit:cover}
.feed img.post{width:300px;height:375px;object-fit:cover}
.storia video{width:150px;height:267px;object-fit:cover}
.etic{font-size:13px;color:var(--muted);font-weight:600}
.testi{font-size:15px;line-height:1.5;max-width:62ch;overflow-wrap:anywhere}
.testi h3{font-size:17px;margin:0 0 4px;letter-spacing:-.01em}
.testi .pil{font-size:13px;color:var(--muted);margin:0 0 10px}
.testi p{margin:0 0 10px;white-space:pre-wrap}
.testi .tag{color:var(--muted)}
.nota{background:light-dark(#fff6e0,#2a2414);border-radius:10px;padding:10px 12px;font-size:14px;margin:10px 0}
.st{border-top:1px dashed var(--line);padding-top:10px;margin-top:10px;font-size:14px}
.st b{font-weight:700}
a{color:inherit}
.scarica{font-size:13px;color:var(--muted)}
@media(max-width:900px){.riga{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.giorno{grid-template-columns:minmax(0,1fr);gap:12px}.feed video{width:216px;height:384px}.feed .car,.feed .car img,.feed img.post{width:240px}.feed .car img,.feed img.post{height:300px}.storia video{width:120px;height:213px}}
</style>
<header class="band">
  <h1>${TITOLO}</h1>
  <p class="sub">${TESTO.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>
  ${MARCHI.length > 1 ? '<div class="tabs" role="group" aria-label="Marchio"><button id="b-mycity" aria-pressed="true">MyCity</button><button id="b-sdg" aria-pressed="false">SDG Agenzia</button></div>' : ''}
</header>
<main id="lista"></main>
<script>
{
const V = ${dati};
const G = ['dom','lun','mar','mer','gio','ven','sab'], M = ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const data = (g) => { const d = new Date(g + 'T12:00:00'); return G[d.getDay()] + ' ' + d.getDate() + ' ' + M[d.getMonth()]; };
const src = (v, f) => esc(v.dir + '/' + f);
function feed(v) {
  if (v.formato === 'reel') return '<div class="pezzo feed"><video controls playsinline preload="none" poster="' + src(v, 'copertina.jpg') + '" src="' + src(v, 'reel.mp4') + '"></video><span class="etic">Reel · ' + esc(v.ora) + '</span><span class="scarica"><a href="' + src(v, 'reel.mp4') + '">con musica</a> · ' + (v.media.includes('reel-senza-musica.mp4') ? '<a href="' + src(v, 'reel-senza-musica.mp4') + '">senza musica</a>' : '') + '</span></div>';
  const imgs = v.media.filter((m) => /^(slide-|post)/.test(m)).sort();
  if (v.formato === 'post' || imgs.length === 1) return '<div class="pezzo feed"><img class="post" loading="lazy" src="' + src(v, imgs[0]) + '" alt="' + esc(v.titolo) + '"><span class="etic">Post · ' + esc(v.ora) + '</span></div>';
  return '<div class="pezzo feed"><div class="car">' + imgs.map((m, i) => '<img loading="lazy" src="' + src(v, m) + '" alt="Slide ' + (i + 1) + '">').join('') + '</div><span class="etic">Carosello · ' + imgs.length + ' slide · ' + esc(v.ora) + ' · scorri</span></div>';
}
const storia = (v) => '<div class="pezzo storia"><video controls playsinline preload="none" muted poster="' + src(v, 'storia.jpg') + '" src="' + src(v, 'storia.mp4') + '"></video><span class="etic">Storia · ' + esc(v.ora) + '</span></div>';
function testi(f, ss) {
  let h = '<div class="testi">';
  if (f) {
    h += '<h3>' + esc(f.titolo) + '</h3><p class="pil">' + esc(f.pilastro) + (f.virale ? ' · reel eroe con voce narrante' : '') + '</p>';
    if (f.virale) h += '<div class="nota" style="background:var(--card)"><b>Perché può girare:</b> ' + esc(f.virale.perche) + (f.virale.commento ? '<br><b>La domanda per i commenti:</b> ' + esc(f.virale.commento) : '') + '</div>';
    if (f.didascalia) h += '<p>' + esc(f.didascalia) + '</p><p class="tag">' + esc(f.hashtag) + '</p>';
    if (f.tiktok) h += '<p><b>TikTok:</b> ' + esc(f.tiktok) + '</p>';
    if (f.commento) h += '<p><b>Primo commento su Facebook:</b> ' + esc(f.commento) + '</p>';
    if (f.confermare.length) h += '<div class="nota"><b>Da confermare prima di pubblicare:</b> ' + f.confermare.map(esc).join(' · ') + '</div>';
  }
  ss.forEach((s) => { h += '<div class="st"><b>Storia delle ' + esc(s.ora) + '.</b> ' + esc(s.storia) + (s.adesivo ? '<br><b>Adesivo da mettere dall\\'app:</b> ' + esc(s.adesivo) : '') + (s.link ? '<br><b>Link:</b> ' + esc(s.link) : '') + '</div>'; });
  return h + '</div>';
}
function mostra(marchio) {
  document.body.classList.toggle('sdg', marchio === 'sdg');
  document.getElementById('b-mycity')?.setAttribute('aria-pressed', marchio === 'mycity');
  document.getElementById('b-sdg')?.setAttribute('aria-pressed', marchio === 'sdg');
  const giorni = [...new Set(V.filter((v) => v.marchio === marchio).map((v) => v.giorno))].sort();
  document.getElementById('lista').innerHTML = giorni.map((g) => {
    const vv = V.filter((v) => v.marchio === marchio && v.giorno === g);
    const f = vv.find((v) => v.formato !== 'storia'), ss = vv.filter((v) => v.formato === 'storia').sort((a, b) => a.ora.localeCompare(b.ora));
    return '<section class="giorno band"><div class="data">' + data(g) + '<small>' + (f ? esc(f.formato) : '') + '</small></div><div class="riga"><div class="media">' + (f ? feed(f) : '') + ss.map(storia).join('') + '</div>' + testi(f, ss) + '</div></section>';
  }).join('');
}
const M1 = ${JSON.stringify(MARCHI)};
if (document.getElementById('b-mycity')) document.getElementById('b-mycity').onclick = () => mostra('mycity');
if (document.getElementById('b-sdg')) document.getElementById('b-sdg').onclick = () => mostra('sdg');
mostra(location.hash === '#sdg' && M1.includes('sdg') ? 'sdg' : M1[0]);
}
</script>
`;
writeFileSync(join(OUT, FILE), html);
writeFileSync(join(OUT, FILE.replace('.html', '-file.json')), JSON.stringify(file, null, 1));
console.log(`galleria: ${voci.length} voci, ${file.length} file`);
