---
data: 2026-12-11 12:20
reparto: seo
lavoro: t-6e2544
colore: giallo
ramo: claude/vibrant-planck-u1udnz (repo mycity, niente commit: li fa l'AD)
---

# Il sito avvisa Bing da solo quando nasce una pagina

## In parole semplici
Oggi Bing scopre un prodotto nuovo solo quando torna a leggere la mappa del sito.
Può passare qualche giorno.
IndexNow è un modo aperto per dire subito a Bing «questa pagina è nuova».
Adesso il sito lo fa da solo, appena la pagina diventa pubblica.
Esempio: lo staff pubblica una scheda nata dalle foto di un negozio già in vetrina.
Il sito risponde subito allo staff, e un attimo dopo manda a Bing l'indirizzo `/product/<id del prodotto>`.
Google non aderisce a IndexNow: per lui resta la mappa del sito.

## Cosa cambia per te
Finché non metti la chiave su Vercel, non cambia niente: l'avviso resta spento.
Con la chiave, tre momenti mandano l'avviso a Bing.
Primo: lo staff crea un prodotto già in vendita.
Secondo: lo staff pubblica una scheda dalle foto e il negozio è visibile al pubblico.
Terzo: lo staff approva un negozio, e parte la pagina del negozio.
Il negozio di prova non viene mai annunciato.
Se Bing non risponde, nessuno se ne accorge: si scrive una riga nei log e basta.

## Cosa devi fare
Una sola cosa, dopo che il ramo è unito: mettere la chiave su Vercel.
La chiave è una parola inventata da te, da 8 a 128 caratteri tra lettere, cifre e trattino.
Esempio di forma (non usarla): `3f9c2a7e-1b4d-4e8a-9c6f-0d2e5b7a1c90`.
Poi dalla pagina di Bing Webmaster Tools puoi vedere gli avvisi arrivati.

## Cosa non ho verificato
Non ho chiamato davvero il servizio di IndexNow: nelle prove la rete è finta.
Non ho provato il sito acceso: la pagina della chiave l'ho provata solo chiamando la sua funzione.
Il controllo che il «portiere» del sito (il middleware) e il file per i robot non blocchino `/indexnow-key.txt` l'ho fatto leggendo il codice, non aprendo la pagina.
Non so quanto prima Bing indicizzi davvero: senza i dati di Bing Webmaster Tools è una stima.
Il negozio che crea un prodotto da solo dal suo pannello NON manda ancora l'avviso: quella pagina scrive nel database dal browser e non passa dal server.

---

## Dettagli tecnici

**File toccati (repo `/home/user/mycity`)**
- `lib/env.ts` — `indexNowKey: () => readEnv('INDEXNOW_KEY')`.
- `lib/seo/indexnow.ts` (nuovo) — `corpoIndexNow` (pura: stesso host di `env.appUrl()`, senza doppioni, tetto 10.000, `keyLocation = <appUrl>/indexnow-key.txt`), `chiaveIndexNow` (valida solo con `/^[a-zA-Z0-9-]{8,128}$/`), `avvisaIndexNow` (POST JSON a `https://api.indexnow.org/indexnow`, timeout 5 s, mai eccezioni, errori nel `logger`), `negozioDiProva`, `percorsoProdotto`, `percorsoNegozio`. Non invia senza chiave, senza https, o con `VERCEL_ENV` = preview/development.
- `app/indexnow-key.txt/route.ts` (nuovo) — risponde la chiave in `text/plain`, 404 se manca o non è valida.
- `app/api/admin/products/route.ts` — POST: dopo `product.create`, se lo stato voluto è `available`.
- `app/api/admin/schede-dalle-foto/route.ts` — approvazione: solo se `visibileAiClienti === true`.
- `app/api/admin/users/[id]/moderate/route.ts` — `role === 'seller'` e `patch.is_approved === true` (approva o riattiva).
- `tests/unit/seo/indexnow.test.ts` (nuovo) — 10 prove con `fetch` finto.

Tutti gli avvisi passano da `dopoLaRisposta` (`lib/api/dopo-la-risposta.ts`, cioè `after()` di Next in fila).

**Indirizzi veri, verificati nel codice:** `app/product/[id]` e `app/store/[id]`, gli stessi di `app/sitemap.ts`.

**Agganci saltati**
- `app/seller/products/new/page.tsx`: il negozio crea il prodotto dal browser con `supabase.from('products').insert`. Non c'è una rotta server dove agganciarsi.
- `app/api/seller/products/import/route.ts`: l'insert a lotti non restituisce gli id; servirebbe aggiungere `.select('id, status')` e controllare che il negozio sia visibile. Lasciato per non toccare il percorso dell'import.
- `app/api/admin/prodotti-da-inserire`: legge e salva appuntamenti, non crea prodotti.
- `app/api/admin/products` PATCH (cambio di stato a `available`): non agganciato in questo giro.

**Middleware e robots:** il matcher di `middleware.ts` prende `/indexnow-key.txt`, ma non è un percorso protetto né di catalogo: esce subito con la sola CSP. `app/robots.ts` non lo mette tra i `disallow`.
