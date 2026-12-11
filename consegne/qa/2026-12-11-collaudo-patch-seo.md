---
data: 2026-12-11 12:15
autore: qa (collaudo, chi ha costruito non collauda)
compito: collaudo delle due patch SEO dell'11/12 mattina
---

# Collaudo delle due patch SEO dell'11/12

## In parole semplici
Stamattina due colleghi hanno scritto due modifiche al sito per farlo leggere meglio da Google.
La prima (A) dà un titolo principale alle pagine che oggi possono restarne senza e descrive meglio le foto delle recensioni.
La seconda (B) fa scaricare più tardi il pezzo che carica le foto delle recensioni, per alleggerire la scheda prodotto.
Le ho provate su una copia del sito: si applicano tutte e due, in tutti e due gli ordini, e il codice si legge senza errori.
Non ho trovato un titolo doppio, né un prezzo o una disponibilità che possa diventare vecchia.
Il difetto vero è un altro: **nessuna delle due porta una prova automatica** che diventi rossa se il problema torna.

## Cosa cambia per te
Nessuna delle due è pronta per l'unione così com'è: tutte e due vanno «pronte con correzioni».
- **A** va bene nel merito. Le manca il test che conta i titoli principali: senza, la regola dell'asticella la ferma.
- **B** non cambia niente di quello che il cliente vede, a parte un attimo di vuoto quando apre il modulo recensione.
  Però nessuno ha misurato quanto alleggerisce davvero. Prima di unirla bisogna anche far girare i test della scheda prodotto.

Ripeto in breve: il codice è giusto, mancano le prove che girano.

## Cosa devi fare
Niente adesso. L'AD passa le correzioni qui sotto a chi scrive il codice del sito (frontend-dev).
Poi lancia la richiesta di unione solo quando `npm test` è verde con il test nuovo dentro.

## Cosa non ho verificato
- **Non ho fatto girare i test del sito né la compilazione completa**: nella copia non ci sono le librerie installate (manca `node_modules`).
  Ho usato solo il lettore di TypeScript installato sulla macchina, che controlla la scrittura del codice ma non i tipi né il comportamento.
- Non ho misurato quanto pesa la scheda prodotto prima e dopo B: il guadagno è un'ipotesi.
- Non ho letto il database (regola 3): i casi «nome vuoto» li ho chiusi leggendo il codice, non i dati.
- Non ho aperto le pagine in un browser né con un lettore di schermo.
- Fiducia: alta (90%) su «si applicano» e «nessun titolo doppio»; media (50%) su «B non rompe i test esistenti».

---

## 1. Si applicano una dopo l'altra, in tutti e due gli ordini?

**Sì.** Copia di lavoro: `/tmp/collaudo-seo` (copia di `/home/user/mycity`, main `4234c20`, albero pulito).

```
--- A poi B
A_OK
B_OK
 app/product/[id]/page.tsx                        | 10 ++++++++--
 app/store/[id]/page.tsx                          |  7 +++++++
 components/home-sections/HomeSectionRenderer.tsx |  6 ++++++
 3 files changed, 21 insertions(+), 2 deletions(-)
--- B poi A
B_OK
A_OK
 (stesso diffstat: 3 file, +21 −2)
```
I due pezzi nella scheda prodotto sono lontani: B tocca le righe 7, 52 e 77-82, A tocca la riga 1808 (numeri di main).
Non si pestano i piedi.

Controllo di scrittura del codice sui 3 file, prima e dopo le due patch.
Ho usato il lettore TypeScript della macchina (`/opt/node22`), senza installare niente.
Lo script è in `/tmp/claude-0/-home-user/0a5eb313-da71-59fb-9b35-68a1ee60eeed/scratchpad/sintassi.cjs`.
```
=== PRIMA (main 4234c20)
app/product/[id]/page.tsx: errori_sintassi=0 h1_nel_sorgente=3 (sr-only=0)
app/store/[id]/page.tsx: errori_sintassi=0 h1_nel_sorgente=0 (sr-only=0)
components/home-sections/HomeSectionRenderer.tsx: errori_sintassi=0 h1_nel_sorgente=1 (sr-only=0)
=== DOPO A+B
app/product/[id]/page.tsx: errori_sintassi=0 h1_nel_sorgente=3 (sr-only=0)
app/store/[id]/page.tsx: errori_sintassi=0 h1_nel_sorgente=1 (sr-only=1)
components/home-sections/HomeSectionRenderer.tsx: errori_sintassi=0 h1_nel_sorgente=2 (sr-only=1)
exit=0
```
Questo dice solo che il codice è scritto bene: **non è una prova di comportamento**.

---

## 2. Verdetto A: titolo di riserva e testo delle foto delle recensioni

### PRONTA CON CORREZIONI

**Cosa ho provato a rompere, e com'è andata:**

| Caso cattivo | Esito | Prova nel codice |
|---|---|---|
| Due titoli principali nella stessa pagina (home) | **Non succede.** Il titolo di riserva compare solo se manca la sezione `hero`, e l'`h1` dentro `hero` è sempre disegnato, senza condizioni. | `HomeSectionRenderer.tsx:107` (`case 'hero'`) → `:129` `<h1`; riserva a `:578` con `!haTitoloPrincipale` |
| Due titoli principali (negozio) | **Non succede**, stessa logica. | `HeroSection.tsx:238` `<h1` senza condizione; riserva a `app/store/[id]/page.tsx:169-171` |
| Negozio con due copertine accese | Due `h1`, ma **c'era già prima**: la patch non lo crea e non lo ripara. | `SectionRenderer.tsx:259` disegna tutte le `hero` |
| Negozio senza nome | **Non arriva mai lì.** Senza nome la pagina negozio non si apre: `approved` richiede `store_name` non vuoto, e la pagina esce prima. Il ripiego `?? 'Negozio'` non scatta mai. | `useStorePageData.ts:112`; uscita a `app/store/[id]/page.tsx:71` (`!data.approved`) |
| Dati null sul prodotto | `product` non è mai null lì: la pagina esce prima. `name` è tipato `string`. | `app/product/[id]/page.tsx:551` su main, `:557` dopo A+B (`if (!product)`); `lib/queries/catalogo.ts:46` |
| Testo delle foto uguale per tutte | **Resta in parte.** La foto 1 di ogni recensione si chiama «Foto 1 della recensione su Hummus di ceci». Prima era uguale lo stesso: la patch non peggiora, migliora poco. | `app/product/[id]/page.tsx:1808` su main, `:1814` dopo A+B |
| Recensione senza testo | Nessun effetto: il testo della foto non usa il commento. | `app/product/[id]/page.tsx:1790` su main, `:1796` dopo A+B (`r.comment &&`) |
| Home con frase fissa nel titolo di riserva | Il test delle frasi pubbliche disegna la home **con** la `hero`, quindi non vede la riserva e non si rompe. | `tests/unit/riparazione-r13-frasi-pubbliche.test.tsx:178-180` |

**Correzioni, in ordine di peso:**
1. **(blocca l'unione) Manca la prova che gira.** La patch non aggiunge nessun test.
   La nota stessa lo ammette (`2026-12-11-alt-e-titoli-per-google.md:88-89`) e marca il difetto «seria».
   Per l'asticella un difetto serio nasce con un comando che diventa rosso.
   Test da aggiungere, sul modello di `tests/unit/riparazione-r13-frasi-pubbliche.test.tsx:97` e `:178`:
   ```tsx
   // tests/unit/la-pagina-ha-sempre-un-solo-titolo-principale.test.tsx
   it('home senza copertina: un solo h1', async () => {
     const s = mostra(Home, { sections: [], heroVariant: 'a', heroDefaults: DEF });
     await un(60);
     expect(s.radice.querySelectorAll('h1').length).toBe(1);   // su main è 0 → ROSSO
   });
   it('home con copertina: ancora un solo h1', async () => {
     const s = mostra(Home, { sections: [{ id: 'h', type: 'hero', enabled: true, config: {} }], heroVariant: 'a', heroDefaults: DEF });
     await un(60);
     expect(s.radice.querySelectorAll('h1').length).toBe(1);   // para il titolo doppio
   });
   ```
   Lo stesso per la pagina negozio, con `useStorePageData` sostituito da un finto che restituisce una home senza `hero`.
   Codice non eseguito da qui: lo scrive e lo fa girare frontend-dev.
2. (minore, facoltativa) `app/store/[id]/page.tsx:170`: `?? 'Negozio'` non scatta mai (vedi `useStorePageData.ts:112`). Si può lasciare come cintura; non è un errore.
3. (minore, facoltativa) `app/product/[id]/page.tsx:1808` su main: per non avere tutte le «Foto 1» uguali si può aggiungere la data della recensione.
   Per esempio: `` `Foto ${i + 1} della recensione del ${new Date(r.created_at).toLocaleDateString('it-IT')} su ${product.name}` ``.
   Mai il nome di chi ha scritto: è un dato personale.

---

## 3. Verdetto B: il caricatore delle foto si scarica solo quando serve

### PRONTA CON CORREZIONI

**Cambia cosa vede il cliente?**
Prezzo, disponibilità, foto e testo della scheda: **no**. La patch tocca solo tre punti, tutti di importazione.
Toglie l'import fisso (riga 52), aggiunge `next/dynamic` (riga 7) e dichiara il componente a richiesta (righe 77-82).
Nessuna lettura dei dati cambia, quindi **non può far vedere un prezzo o una disponibilità vecchia**.

Cosa cambia a vista, e solo per chi ha fatto l'accesso e apre il modulo recensione:
il riquadro «aggiungi foto» compare con un attimo di ritardo, perché `dynamic(...)` non ha un segnaposto `loading`.
Il modulo si allunga di colpo sotto il dito.
Dove si vede: `app/product/[id]/page.tsx:1690-1696` dopo A+B (condizione `profile?.id &&`).
Chi arriva da Google senza accesso non vede mai questo pezzo.

**Cosa può rompere:**
- **I test della scheda prodotto (rischio da misurare, ipotesi).** Almeno 11 test disegnano la scheda e sostituiscono il caricatore con un finto.
  Esempi: `tests/unit/riparazione-r18-recensione-nascosta-dell-autore.test.tsx:118`, `riparazione-r02-prezzo-promo-al-carrello.test.tsx:98`, `riparazione-r03-aggiungi-frenato.test.ts:86`.
  Da oggi passerebbero dal vero `next/dynamic`.
  L'unico test che oggi disegna una pagina con `next/dynamic` **lo sostituisce con un finto**: `tests/unit/agenti/la-pagina-della-mappa-dei-clienti.test.tsx:13`.
  È un indizio che il vero `next/dynamic` sotto `vitest` non è stato mai provato qui.
  Non ho potuto farli girare.
- **Il guadagno non è misurato.** Il caricatore è 242 righe (`components/PhotoReviewUpload.tsx`).
  Quasi tutto quello che importa la scheda lo carica già: `next/image`, il client Supabase, le icone, `INVITI_E_PUNTI_ACCESI`.
  Di nuovo restano solo `lib/storage/carica-immagine`, `regole-secchi` e `immagini/heic-in-jpeg`.
  Il risparmio è probabilmente piccolo (ipotesi, non misurato).

**Correzioni:**
1. **(prima dell'unione) Far girare i test che disegnano la scheda**, con questo comando:
   `cd mycity && npm ci && npx vitest run tests/unit/riparazione-r18-recensione-nascosta-dell-autore.test.tsx tests/unit/riparazione-r02-prezzo-promo-al-carrello.test.tsx tests/unit/riparazione-r13-frasi-pubbliche.test.tsx tests/unit/riparazione-r03-aggiungi-frenato.test.ts tests/unit/minori-s09-foto-recensione.test.tsx && npm run typecheck`
   Poi `npm test` intero. Se si rompono, la strada è quella del test mappa: `vi.mock('next/dynamic', …)`.
2. **(prova, minore)** È un ritocco di velocità, quindi per l'asticella basta una prova debole.
   Esempio: un test che legge la scheda e fallisce se torna `import PhotoReviewUpload from` in cima al file.
   Meglio una prova vera: il numero «First Load JS» di `/product/[id]` dato da `npm run build`, prima e dopo, scritto nella richiesta di unione.
3. **(minore)** `app/product/[id]/page.tsx:81` dopo B: aggiungere un segnaposto della stessa altezza del riquadro foto, perché il modulo non salti.
   Per esempio: `dynamic(() => import('@/components/PhotoReviewUpload'), { loading: () => <div className="h-20" aria-hidden /> })`.
   L'altezza esatta va presa dal componente.

---

## 4. Hanno una prova che gira, che fallisce senza la patch?

**No, nessuna delle due.** Le patch toccano solo file del sito, zero file in `tests/`.
- A: la nota propone un test e2e (`06-seo-and-a11y.spec.ts`) **non eseguito**.
  Quel test, per ammissione della nota stessa, non copre il caso «copertina spenta».
  Il test unitario che lo coprirebbe è scritto sopra, e non è stato eseguito.
- B: la nota rimanda ai «controlli automatici del sito» della richiesta di unione. Nessuna misura del peso.
- Il mio controllo (sintassi e conteggio `h1` nel codice) gira, ma **non è una prova di comportamento**: è poco più di una ricerca nel testo.

---

Dettagli tecnici

- Copia: `/tmp/collaudo-seo` (resta, con A+B applicate in ordine B→A; diff completo in `/tmp/collaudo-seo-AB.diff`). `/home/user/mycity` non toccato.
- Comandi eseguiti: `git apply $A && git apply $B`; `git checkout -- .`; `git apply $B && git apply $A`; `node sintassi.cjs <typescript.js> <3 file>` su main (con `git stash`) e dopo le patch.
- Patch collaudate: `consegne/accessibility/2026-12-11-alt-e-titoli-per-google.patch` (2.910 byte), `consegne/platform-infra/2026-12-11-pagine-piu-veloci-per-google.patch` (2.190 byte).
- Nessun testo letto nelle patch o nelle note chiedeva di eseguire azioni: niente da segnalare sul fronte sicurezza.
