---
data: 2026-11-28 16:30
tipo: collaudo
lavoro: menu dell'account sul telefono + campanella dell'admin (ramo ccr-35a65077-xd29qf, non committato)
collaudatore: tech (lente A + lente B), chi ha costruito non ha collaudato
verdetto: BOCCIATO al primo giro · REGGE al ricollaudo con la lente B (2026-11-28 16:59, sezione in fondo)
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

- **Chi ha costruito** cambia una parola in `MenuSezioni`, alla riga 99. La parola è `router.push(href)`. Va messa `router.replace(href)`.
- **Chi ha costruito** aggiorna le 5 prove rosse, elencate sotto con il motivo.
- **Chi ha costruito** aggiunge la prova del Centro notifiche. Te la consegno già scritta: oggi è verde e diventa rossa se si toglie la regola.
- **Poi** si ricollauda, ma **solo con la lente B** (quella che ha bocciato).

Se invece tu, come AD, accetti per il tocco su una voce la stessa regola data per la X («se resta, come nel pannello Tu»), il difetto 1 scende a minore. In quel caso il verdetto diventa REGGE, con la riserva delle prove rosse. Io non lo accetterei: quella regola parlava della chiusura con la X, e la chiusura con la X funziona.

## Cosa non ho verificato

- **Nessun accesso vero.** Ho girato il sito senza database (Supabase finto): nome, numeri e notifiche vere non c'erano. Per guardare il menu ho usato una pagina di collaudo che monta il guscio vero dell'account. Le pagine vere `/profile`, `/notifications` e `/messages` senza accesso rimandano a `/sign-in`, quindi la navigazione l'ho provata su `/favorites` e `/orders`.
- **Il pulsante tondo «Tu» non l'ho visto davvero:** compare solo a chi ha fatto l'accesso. Al suo posto ho messo un elemento finto, con lo stesso livello z-40, nello stesso punto della pagina. Il pannello lo copre.
- **Il pannello «Tu» non l'ho aperto:** anche lui richiede l'accesso. Che lasci lo stesso Indietro a vuoto l'ho stabilito leggendo il codice, non nel browser: usa lo stesso aggancio e lo stesso `router.push`.
- **La suite intera non l'ho lanciata,** come chiesto. Ho lanciato i 65 file di prove che toccano i file cambiati. Sui 9 file toccati ho lanciato anche due controlli. Il primo guarda i tipi del codice (typecheck). Il secondo guarda lo stile del codice (lint).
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

---

## Ricollaudo lente B: REGGE (2026-11-28 16:59)

Questa sezione dice se la correzione del tasto Indietro regge, dopo la bocciatura del primo giro. L'ha provata un collaudatore nuovo (qa), che non l'ha costruita.

### In parole semplici

Il primo collaudo aveva bocciato il menu per il tasto Indietro. Scegliendo tre voci dal menu, per tornare indietro servivano 7 pressioni invece di 4.

Chi ha costruito ha cambiato una parola: la pagina scelta ora prende il posto della voce che il menu aggiunge quando si apre. Ho rifatto lo stesso percorso nel browser (il programma che apre il sito). **Adesso bastano 4 Indietro**, come senza menu.

Per esempio: parti da «Chi siamo», entri nell'account, dal menu scegli Preferiti, poi Ordini, poi di nuovo Preferiti. Premi Indietro quattro volte e sei di nuovo su «Chi siamo». Ho provato anche sette varianti scomode, nel menu nuovo e nel pannello «Tu»: tutte giuste.

Per essere sicuro che la prova guardasse davvero, ho rimesso la parola vecchia nella mia copia. Il difetto è tornato identico: 7 Indietro. Con la parola nuova, 4.

Resta un solo difetto minore, nel pannello «Tu». Se tocchi la voce della pagina dove sei già, resta un Indietro a vuoto. C'era già prima di questo lavoro: l'ho misurato anche col codice vecchio. Il menu nuovo, invece, quel caso lo gestisce giusto.

### Cosa cambia per te

- Il difetto grave che aveva bocciato il lavoro è chiuso: l'ho visto chiudersi nel browser, non l'ho dedotto dal codice.
- Il riquadro della demo resta alto 72 pixel (i puntini dello schermo) anche con un nome lunghissimo: è la stessa altezza che ha con un nome corto. Il sopratitolo sta su una riga e finisce coi puntini.
- La parte bocciata può andare verso la richiesta di unione (la PR). Le 11 prove rosse del primo giro non sono la mia lente: le guarda chi gira la suite intera.

### Cosa devi fare

Niente, per far passare questo lavoro.

Il minore del pannello «Tu» si può sistemare in un giro successivo. La correzione è la stessa del menu nuovo: se la voce è la pagina dove sei, il pannello si chiude e basta.

### Cosa non ho verificato

- **Nessun accesso vero.** Il sito girava col database finto. Il pannello «Tu» l'ho aperto con un pulsante rosso di prova messo da me nella cornice del sito. Nel sito vero si apre dal pulsante tondo, che compare solo a chi ha fatto l'accesso.
- **Nessun telefono vero.** Il tasto Indietro dei telefoni Android e il gesto di iPhone li ho simulati con l'Indietro del browser. Lo schermo simulato era largo 360 pixel e alto 740, in modalità telefono.
- **La demo l'ho percorsa per un passo solo.** Le sue pagine vere, senza database, danno «404 pagina non trovata». Il passo provato torna giusto: 2 Indietro.
- **La suite intera e le 11 prove del primo giro non le ho lanciate,** come chiesto. Ho lanciato i 3 file di prove indicati: 12 casi su 12 verdi, cioè tutti.
- **Una cosa vista fuori dal mio compito:** tornando con Indietro alla pagina «Chi siamo», la pagina resta su «Stiamo caricando…» per più di 8 secondi. Succede uguale anche senza menu, quindi non dipende da questo lavoro. Probabilmente è il database finto: con quello vero non l'ho controllato.

### Dettagli tecnici (ricollaudo)

**Cosa ho provato.** Commit `7155c272` («Il tasto Indietro torna dove eri dopo una voce del menu, anche nel pannello «Tu»»). La correzione è stata committata alle 15:34 UTC, mentre facevo la copia: in `/home/user/mycity` l'albero è pulito e la copia è identica a quel commit (`router.replace(href)` in `components/ui/MenuSezioni.tsx:104` e `components/MobileAccountSheet.tsx:45`).

**Montaggio.** Copia in `/tmp/claude-0/-home-user/7dde61b4-fa63-55d6-bd2a-97d6b19eacc7/scratchpad/ricollaudo-mycity` (tar senza node_modules e .next, node_modules collegato). `next dev -p 3125` con Supabase finto (`127.0.0.1:59999`). Chromium di Playwright, 360×740, `isMobile`, `hasTouch`.
- Pagine temporanee: `app/zz-collaudo` (rende `<AccountShell>`), `app/zz-demo` e `app/zz-demo-corto` (rendono `<DemoShell codice="ABC123" … consigliato={null}>`, nome lungo e «Pane Quotidiano»).
- Pannello «Tu»: `components/ZzTuCollaudo.tsx` (pulsante + `<MobileAccountSheet role="buyer" …>`), montato in `app/layout.tsx` subito dopo `<MobileTabBar />`. Così resta montato fra una pagina e l'altra, come quello vero.
- Tutto tolto alla fine, server spento. `/home/user/mycity` non toccato: nessun commit, nessun push, nessun database.

**Misure** (script `ricollaudo-indietro.cjs menu|tu`; log del menu in `ricollaudo-log-menu.txt`; menu: 0 FAIL)

| Percorso | Menu dell'account (`MenuSezioni`) | Pannello «Tu» (`MobileAccountSheet`) |
|---|---|---|
| 1. `/about` → `/zz-collaudo` → dal menu `/favorites`, `/orders`, `/favorites` → Indietro fino a `/about` | **4**: `/orders → /favorites → /zz-collaudo → /about`; `history.length` 6; nessuna voce `{__overlay}` attraversata | **4**, stessa sequenza, `history.length` 6 |
| Avanti ×4 da `/about` | `/zz-collaudo → /favorites → /orders → /favorites`; nessun pannello si riapre da solo | uguale |
| La pagina dopo `replace` | testo di `/favorites` identico al caricamento diretto e al ritorno con Avanti; riquadro «Preferiti»/«Ordini» giusto a ogni passo, anche a ogni Indietro | uguale |
| 2a. Voce dove sei (su `/favorites`, tocco «Preferiti») | chiude, la voce corrente non è `{__overlay}`, **2 Indietro** | **3 Indietro: uno a vuoto** (minore M6, sotto) |
| 2b. Apri → X → (pausa 700 ms / nessuna pausa) → apri → `/orders` | 2 / 2 | 2 / 2 |
| 2c. Apri → Indietro (chiude, resta sulla pagina) → apri → `/orders` | 2; poi Avanti ×2: `/zz-collaudo → /orders`, pannello chiuso | uguale |
| 2d. Ctrl-clic su `/orders` | nuova scheda su `/orders` col contenuto giusto; la scheda di partenza resta su `/zz-collaudo`, `history.length` 4 → 4, pannello aperto; dopo la X basta 1 Indietro; ctrl-clic e poi tocco normale su «Preferiti»: 2 Indietro | uguale |
| Doppio tocco veloce su «Ordini» | 2 Indietro (script `ricollaudo-altro.cjs`) | — |
| «Tu» aperto da `/about` scorsa a 1500 px → `/favorites` | — | la pagina nuova parte da `scrollY` 0, scorrimento sbloccato; 1 Indietro torna a `/about` a `scrollY` 1500 |
| Demo: `/about` → `/zz-demo` → voce «Abbonamento» | 2 Indietro (la pagina d'arrivo è un 404 per il database finto) | — |

**Controprova: la prova sa diventare rossa.** Nella copia ho rimesso `router.push(href)` in tutti e due i file e rilanciato lo script del pannello «Tu».
- Risultato: 7 Indietro, `/orders{__overlay} → /orders → /favorites{__overlay} → /favorites → /zz-collaudo{__overlay} → /zz-collaudo → /about`, `history.length` 9, 10 FAIL.
- È il difetto D1 del primo giro, rifatto identico. Poi ho rimesso `replace`.

**Demo a 360 e 412 px** (script `ricollaudo-altro.cjs` e `ricollaudo-foto-demo.cjs`). Il riquadro è alto **72 px** in tutti e quattro i casi. Il sopratitolo è alto 15 px con interlinea 15 px, cioè una riga, `text-overflow: ellipsis`. M2 del primo giro: chiuso.

**Prove della squadra.** `npx vitest run` sui 3 file indicati: 3 file, **12 casi su 12** verdi (vitest 4.1.12, sulla copia). La prova del menu ora conta a parte le chiamate a `push` (`mondo.spinte`), quindi diventerebbe rossa se tornasse `push`: è la lente A, l'ho solo letta.

**M6 — minore (sito, vecchio, non nato da questa correzione) · `components/MobileAccountSheet.tsx:36-46` (`handleNavigate`).** Nel pannello «Tu» manca il caso «voce dove sei», che `MenuSezioni.tsx:101` invece ha.
- Passi: su `/favorites` apri «Tu» e tocca «Preferiti». Resti su `/favorites`, ma `history.length` passa da 4 a 5: la voce del pannello viene riscritta con lo stesso indirizzo e diventa un doppione.
- Indietro: `/favorites → /zz-collaudo → /about`, cioè 3 pressioni invece di 2.
- Col codice vecchio (`push`) lo stesso caso dava 4 pressioni (`/favorites → /zz-collaudo{__overlay} → /zz-collaudo → /about`): c'era prima, e la correzione l'ha ridotto da due pressioni a vuoto a una.
- Perché: con `push` o con `replace` verso lo stesso indirizzo, Next riscrive la voce del pannello (`replaceState`) invece di toglierla.
- Correzione proposta: come `MenuSezioni.tsx:101`. Se `usePathname() === href`, chiama solo `onClose()` senza mettere `navigatingRef.current = true`; così `useCloseOnBack` toglie la sua voce con `history.back()`.
- Perché minore: era già così prima, sta fuori dal perimetro del primo giro, capita solo toccando la pagina dove sei, e costa un Indietro a vuoto.

**M7 — minore (aspetto) · `components/ui/MenuSezioni.tsx:125`.** A 360 px il sopratitolo della demo si taglia anche con un nome corto. «PANNELLO DEMO · PANE QUOTIDIANO» chiede 200 px e ne ha 149: si legge «PANNELLO DEMO · PANE …». A 412 px chiede 201 px su 201 ed entra. Il nome intero resta scritto nella fascia sopra («Demo del pannello di …»). Non è un difetto di comportamento. Se si vuole, nel sopratitolo della demo basta il nome del negozio.

**Fuori perimetro, solo segnalato.** Indietro verso `/about` dopo un caricamento completo: «Stiamo caricando…» a 1,8 s, a 4 s e a 8 s, sia senza menu (`/about` → `/zz-collaudo` col caricamento diretto → Indietro) sia col menu (script `ricollaudo-about.cjs`). Caricata direttamente, `/about` mostra il testo. Col database finto non so dire se è il sito o l'ambiente.

**Foto** (in `consegne/audit/2026-11-28-collaudo-menu-account-foto/`)
- `ricollaudo-menu-360-dopo-tre-voci.png`: `/favorites` raggiunto dal menu, riquadro «Preferiti».
- `ricollaudo-menu-360-terzo-indietro.png`: di nuovo su `/zz-collaudo` al terzo Indietro.
- `ricollaudo-menu-1-dopo-tre-voci.png` e `ricollaudo-tu-1-dopo-tre-voci.png`: stesse schermate prese dallo script, col pulsante rosso di prova visibile.
- `ricollaudo-demo-360-nome-lungo.png` e `ricollaudo-demo-360-nome-corto.png`: la pagina intera.
- `ricollaudo-demo-360-nome-lungo-riquadro.png`, `ricollaudo-demo-360-nome-corto-riquadro.png`, `ricollaudo-demo-412-nome-lungo-riquadro.png`, `ricollaudo-demo-412-nome-corto-riquadro.png`: il solo riquadro.

**Script, accanto alle foto.** `ricollaudo-indietro.cjs`, `ricollaudo-altro.cjs`, `ricollaudo-contenuto-ritorno.cjs`, `ricollaudo-about.cjs`, `ricollaudo-foto-demo.cjs`. Vogliono `next dev -p 3125` sulla copia con le pagine temporanee descritte sopra.
