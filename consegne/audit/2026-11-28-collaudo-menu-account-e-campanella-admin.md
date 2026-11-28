---
data: 2026-11-28 16:30
tipo: collaudo
lavoro: menu dell'account sul telefono + campanella dell'admin (ramo ccr-35a65077-xd29qf, non committato)
collaudatore: tech (lente A + lente B), chi ha costruito non ha collaudato
verdetto: BOCCIATO
---

# Collaudo: il menu dell'account sul telefono e la campanella dell'admin

Questo referto dice se reggono le due correzioni chieste da Nicola oggi alle 15:45, prima che diventino una PR.
In breve: bocciato per il tasto Indietro, che si sistema con una riga già provata; e 11 prove vecchie vanno aggiornate.

## Verdetto: BOCCIATO, con una riga da cambiare

Il lavoro è quasi tutto buono. Lo boccio per un solo comportamento del sito, visto nel browser. Il secondo difetto grave non riguarda il sito: 11 prove già esistenti diventano rosse e vanno aggiornate prima di aprire la richiesta di unione (la PR).

## In parole semplici

Ho controllato le due cose chieste da Nicola alle 15:45.

La prima è il menu dell'account. Sul telefono le voci adesso stanno in un riquadro con il pulsante «Menu», che apre un pannello dal basso. Il pannello si apre, scorre e si chiude in tutti i modi previsti. Copre la barra in fondo e il pulsante tondo «Tu». Sul computer la barra laterale è identica a prima: ho confrontato le due foto punto per punto.

Il difetto è il tasto Indietro. Ogni volta che si cambia sezione dal menu, resta nella cronologia una voce in più. Così un Indietro su due non fa niente. Un esempio misurato: Preferiti, poi Ordini, poi di nuovo Preferiti, tutti dal menu. Per tornare alla pagina di partenza servono **7 Indietro invece di 4**: tre pressioni a vuoto. Con la vecchia riga di pillole ne bastavano 4. Cambiando una riga ne bastano di nuovo 4: l'ho provato nel browser.

La seconda è la campanella dell'admin. L'avviso «Ordine di servizio per SDG» ora porta alla pagina dell'admin. Le tre notifiche vecchie, che nel database hanno ancora il link del negozio, vengono girate verso l'admin sia nella tendina della campanella sia nel Centro notifiche. Per un negoziante i link restano come prima.

## Cosa cambia per te

- **Per Nicola, sul telefono.** La campanella e il Centro notifiche non lo portano più nel pannello del negozio: è verificato. Il menu è quello che aveva chiesto. Resta però l'Indietro a vuoto, finché non si cambia quella riga.
- **Per la consegna.** Così com'è, `npm run verify` diventa rosso. Undici prove di 5 file passano prima della modifica e falliscono dopo. Il sito non sbaglia: ho riscritto a mano il modo in cui una di quelle prove cerca il numero delle notifiche, e il comportamento che protegge regge (4 casi su 4 verdi). Però le prove vanno aggiornate prima della PR.

## Cosa devi fare

1. **Chi ha costruito** cambia una parola in `MenuSezioni`, riga 99. Al posto di `router.push(href)` va `router.replace(href)`.
2. **Chi ha costruito** aggiorna le 5 prove rosse, elencate sotto con il motivo.
3. **Chi ha costruito** aggiunge la prova del Centro notifiche. Te la consegno già scritta: oggi è verde e diventa rossa se si toglie la regola.
4. **Poi** si ricollauda, ma **solo con la lente B** (quella che ha bocciato).

Se invece tu, come AD, accetti per il tocco su una voce la stessa regola data per la X («se resta, come nel pannello Tu»), il difetto 1 scende a minore. In quel caso il verdetto diventa REGGE, con la riserva delle prove rosse. Io non lo accetterei: quella regola parlava della chiusura con la X, e la chiusura con la X funziona.

## Cosa non ho verificato

- **Nessun accesso vero.** Ho girato il sito senza database (Supabase finto): nome, numeri e notifiche vere non c'erano. Per guardare il menu ho usato una pagina di collaudo che monta il guscio vero dell'account. Le pagine vere `/profile`, `/notifications` e `/messages` senza accesso rimandano a `/sign-in`, quindi la navigazione l'ho provata su `/favorites` e `/orders`.
- **Il pulsante tondo «Tu» non l'ho visto davvero:** compare solo a chi ha fatto l'accesso. Al suo posto ho messo un elemento finto, con lo stesso livello z-40, nello stesso punto della pagina. Il pannello lo copre.
- **Il pannello «Tu» non l'ho aperto:** anche lui richiede l'accesso. Che lasci lo stesso Indietro a vuoto l'ho stabilito leggendo il codice, non nel browser: usa lo stesso aggancio e lo stesso `router.push`.
- **La suite intera non l'ho lanciata,** come chiesto. Ho lanciato i 65 file di prove che toccano i file cambiati. Sui 9 file toccati ho lanciato anche il controllo dei tipi (typecheck) e quello dello stile del codice (lint).
- **Il riquadro dei cookie** (il banner che chiede il consenso) resta sopra il pannello al primo ingresso. Esisteva già, vale per tutti e non dipende da questo lavoro. Non ho controllato come si comporta con gli altri pannelli del sito.

---

## Dettagli tecnici

Copia di lavoro: `/tmp/claude-0/-home-user/7dde61b4-fa63-55d6-bd2a-97d6b19eacc7/scratchpad/collaudo-mycity` (fatta con tar, senza node_modules e .next, node_modules collegato). `/home/user/mycity` non è stato toccato: `git status` è uguale a prima. Nessun commit, nessun push, nessuna scrittura sul database.

### Difetti

**D1 — GRAVE (sito) · `components/ui/MenuSezioni.tsx:99`.** `vai()` mette `navigazioneRef.current = true` e poi chiama `router.push(href)`. La voce di cronologia `{__overlay}` spinta da `useCloseOnBack` resta sotto la pagina nuova. Al ritorno si atterra su quella voce, che ha lo stesso indirizzo: l'Indietro successivo non cambia niente.
- Come riprodurlo: `/about`, poi `/zz-collaudo`, poi dal menu `/favorites`, `/orders` e di nuovo `/favorites`, poi `history.back()` ripetuto.
- Risultato misurato oggi: `/orders → /orders → /favorites → /favorites → /zz-collaudo → /zz-collaudo → /about` (7 pressioni, `history.length` = 9).
- Con `router.replace(href)`: `/orders → /favorites → /zz-collaudo → /about` (4 pressioni, `history.length` = 6).
- Script: `consegne/audit/2026-11-28-collaudo-menu-account-foto/indietro.cjs`.
- Prima della modifica la riga di pillole erano link semplici, senza voci in più: è una regressione dell'area account. Il codice della casa la chiama «Indietro a vuoto» e la tratta come difetto (`components/hooks/useBottomSheetA11y.ts`, commenti alle righe 98-102 e 135-137).
- Lo stesso schema c'è già in `components/MobileAccountSheet.tsx:40-42`. È fuori da questo lavoro, ma la stessa riga lo correggerebbe anche lì.

**D2 — GRAVE (consegna, non sito) · 11 prove esistenti rosse in 5 file.** Sulla HEAD passano 18 su 18; con la modifica ne falliscono 11 su 18.
- `tests/unit/minori-s03-pagina-notifiche.test.ts:430`: cerca il testo `<Link href={n.link} className="block"`, che adesso è `indirizzoDellaNotifica(...)`.
- `tests/unit/minori-s08-resi.test.tsx:50`: cerca la voce «Resi» scritta dentro AccountSidebar e AccountShell, che adesso sta in `components/account/voci-account.ts`.
- `riparazione-r01-notifiche-carica-altre` (2 casi), `riparazione-r01-notifiche-segna-tutte` (3 casi) e `riparazione-r01-varie-a` (4 casi): la funzione `numeroSulChip` cerca `nav[aria-label="Menu account"]` fuori dall'`aside`, cioè la vecchia striscia.
- Controprova che il sito regge: ho riscritto `numeroSulChip` in modo che apra il menu, legga «N da leggere» sulla voce Notifiche e richiuda con Esc. `riparazione-r01-varie-a` passa 4 su 4 (riscrittura solo nella mia copia, già tolta).
- Comando: `npx vitest run tests/unit/minori-s03-pagina-notifiche.test.ts tests/unit/minori-s08-resi.test.tsx tests/unit/riparazione-r01-notifiche-carica-altre.test.tsx tests/unit/riparazione-r01-notifiche-segna-tutte.test.tsx tests/unit/riparazione-r01-varie-a.test.tsx`

**M1 — minore (buco nelle prove) · `app/notifications/page.tsx:336`.** Se si toglie `indirizzoDellaNotifica` dal Centro notifiche, tutte e 3 le prove nuove restano verdi (mutazione c, sotto). Il Centro notifiche è dove porta la campanella della barra in alto del sito (`components/Navbar.tsx:338`, link a `/notifications`): è la strada più probabile per l'admin fuori da `/admin`.
- Oggi il sito fa giusto: la mia prova monta la pagina vera come admin e trova `/admin/ordini-sdg` e `/admin/orders/7`. Come negozio trova `/seller/ordini-sdg` e `/seller/orders/7?x=1#s`. Verde oggi, rossa con la mutazione c (`expected '/seller/ordini-sdg' to be '/admin/ordini-sdg'`).
- File pronto: `consegne/audit/2026-11-28-collaudo-menu-account-foto/prova-proposta-centro-notifiche.test.tsx.txt`. Va rinominato in `tests/unit/…test.tsx`.

**M2 — minore (aspetto) · `components/preventivo/DemoShell.tsx:181` e `components/ui/MenuSezioni.tsx:120`.** Nel pannello demo il sopratitolo «Pannello demo · <nome>» va a capo senza tagliarsi. Con «Pasticceria Fratelli Bianchi di Piacenza» a 360 px occupa 3 righe e il riquadro diventa alto 94 px invece di 72. Foto: `demo-360-nome-lungo.png`. Il pannello demo lo vedono i titolari che ricevono il preventivo.

**M3 — minore (teorico) · `lib/notifiche/indirizzo-per-chi-apre.ts:26`.** Per l'admin `/seller/products/9/edit` diventa `/admin/products`: l'identificativo si perde, eppure `/admin/products/[id]` esiste. Oggi nessun avviso agli admin scrive link `/seller/products`: ho cercato in tutte le chiamate a `notifyAdmins`.

**M4 — minore (teorico).** Mentre il profilo si carica, `useProfile().isAdmin` vale `false`. Per un attimo il Centro notifiche mostra il link originale. Non l'ho riprodotto.

**M5 — minore (testo del commento) · `components/ui/MenuSezioni.tsx:28`.** Il commento dice «passaggi di 222 ms». È vero per le transizioni del riquadro (misurato 0.222 s, curva 0.382/0.618). L'apertura invece usa l'animazione della casa `animate-slide-up`: 0.26 s, `cubic-bezier(0.16,1,0.3,1)`.

**Nota, non difetto.** Le notifiche push già arrivate sul telefono con il link vecchio aprono ancora `/seller/ordini-sdg`: `public/sw.js:319` apre `data.url` così com'è. `app/api/cron/send-push/route.ts:59` manda solo le notifiche dell'ultima ora, quindi non ne partono di nuove col link vecchio. `send-emails` non usa il link.

### Lente A: sa diventare rosso? (script `muta.sh`, una mutazione per volta, poi ripristino)

| Mutazione | Prova che diventa rossa |
|---|---|
| a. link vecchio alla fonte (`lib/agenzia/ordine-sdg.ts`) | `agenzia/l-ordine-di-servizio-arriva-a-sdg` (1 caso): `expected '/seller/ordini-sdg' to be '/admin/ordini-sdg'` |
| b. tolta la regola dalla campanella | `l-admin-che-apre-una-notifica…` (1 caso), stesso messaggio |
| c. tolta la regola dal Centro notifiche | **nessuna: 43 su 43 verdi**, buco M1 |
| d. rimessa la striscia di pillole in AccountShell (HEAD) | `le-voci-dell-account…` (3 casi) |
| e. rimessa la riga scura in DemoShell (HEAD) | `le-voci-dell-account…` (1 caso, la demo) |

Varianti scomode, provate sul codice di oggi:
- Admin nel Centro notifiche: giusto (prova M1).
- Link con `?` e `#`: conservati per `ordini-sdg`, tolti per gli altri (prova unitaria del costruttore).
- `/sellers/roma`: non toccato.
- Negoziante: i suoi link non cambiano, né nella campanella né nel Centro notifiche.
- Admin dentro `/seller/...`: SellerShell usa la stessa `CampanellaConTendina` (`components/seller/SellerShell.tsx:459`), quindi stessa regola. Verificato leggendo il codice, non nel browser.

Altri posti che aprono il link di una notifica:
- Barra in alto (`/notifications`): coperto.
- AdminSidebar e SellerShell: usano `CampanellaConTendina`, coperti.
- Push (`sw.js`): non coperto, ma riguarda solo le notifiche già consegnate (vedi la nota sopra).
- Email: non usano il link.
- `app/admin/segnalazioni` usa `rec.link`, che non è una notifica.

### Lente B: nasce rotto? (Chromium vero, `next dev` sulla copia, senza database)

Telefono 360×740 e 412×860, script `menu.cjs` e `z.cjs`:
- Riquadro chiuso: nessun altro elemento sopra (3 punti su 3 colpiscono il pulsante), alto 72 px, `aria-expanded="false"`, `aria-controls` assente.
- Aperto: `aria-expanded="true"`, `aria-controls` punta a un id che esiste, fuoco sul pulsante «Chiudi il menu», pagina sotto bloccata (`overflow: hidden`). Il velo copre tutto lo schermo (0,0,360,740); nessun antenato crea un contesto di impilamento.
- Livelli: il pannello copre la barra in fondo (z-30) e il «Tu» finto (z-40, classi vere `md:hidden fixed right-4 z-40 … bottom-24`).
- Scorrimento: contenuto 1044 px dentro 629 px (731 px a 412). Scorrendo fino in fondo «Esci» entra nello schermo.
- Tab: 20 pressioni, il fuoco non esce mai dal pannello.
- Chiusura con X, velo, Esc e Indietro: chiude, resta sulla pagina, il fuoco torna al pulsante, la pagina torna a scorrere. **Dopo la X basta un Indietro** per tornare alla pagina di prima (`/about`).
- Tocco su «Preferiti»: navigazione vera col router a `/favorites`, pannello chiuso, blocco tolto, il riquadro dice «Preferiti». Tocco sulla voce dove sei: chiude e basta, l'indirizzo non cambia.
- «Esci»: in 8 prove, 7 arrivano a `/sign-in`. L'unica rimasta sulla pagina coincide con la prima compilazione di `/sign-in` in sviluppo (6,9 s). Non lo conto: è lo stesso schema del pannello «Tu» e con una sessione vera l'uscita passa dalla rete.

Computer (`altro.cjs`, `aside.cjs`):
- A 1280 e 1024 px il riquadro non c'è e c'è la barra laterale (260 px). A 1023 e 800 px il contrario.
- La barra laterale a 1280 px, prima e dopo: **foto identiche byte per byte e HTML identico** (`cmp`).

Movimento ridotto (`prefers-reduced-motion: reduce`): animazione `none` sul velo e sul pannello. Senza: `fadeIn` e `slideUp`.

Demo del preventivo a 360 px:
- 10 voci chiuse col lucchetto, ognuna annunciata come «<voce>: si accende quando attivi l’abbonamento», nessuna raggiungibile col Tab.
- 6 voci aperte, nell'ordine Dashboard, quattro servizi, Abbonamento.
- Il tocco su una voce chiusa non porta da nessuna parte.

Armonia (`node scripts/armonia-adozione.mjs`): **da 5 file su 378 a 8 su 379**. La misura sale.

Controlli di tipo e stile: `npx tsc --noEmit` non dà errori nel codice cambiato (gli unici errori venivano dalle mie pagine temporanee, già tolte). `npx eslint` sui 9 file toccati: pulito.

Prove nuove sul codice di oggi: 3 file, 43 casi su 43 verdi.

### Foto (in `consegne/audit/2026-11-28-collaudo-menu-account-foto/`)

`360-1b-chiuso-senza-cookie.png`, `360-2b-aperto-senza-cookie.png`, `360-3-aperto-in-fondo.png`, `360-4-dopo-voce-preferiti.png`, `412-1b-chiuso-senza-cookie.png`, `412-2b-aperto-senza-cookie.png`, `360-2-aperto.png` (con il banner dei cookie sopra), `1280-computer.png`, `1280-barra-laterale-prima.png`, `1280-barra-laterale-dopo.png`, `demo-360-chiuso.png`, `demo-360-aperto.png`, `demo-360-nome-lungo.png`.
