---
tipo: consegna
data: 2026-12-04 01:15
autore: AD digitale
squadra: marketing · designer · direttore-creativo · qa-designer
colore: 🟢 file pronti · 🔴 stampa e spesa, decide Nicola
---

# Tre volantini e il borsone della spesa: pronti per la copisteria

## In parole semplici
Il 3/12 hai chiesto tre volantini e la grafica del borsone della spesa. Sono pronti, in file da portare in copisteria.
Il volantino da banco sta in pila sul bancone di un negozio. Quello per le bacheche ha cinque strisce da strappare, ognuna col suo QR. Quello per i passanti si dà in mano per strada.
Il borsone ha il logo sui due lati. Dietro c'è «La tua città in un click», con sotto il QR che porta alla home del sito. Davanti c'è il logo grande con «PIACENZA» sotto: questa è una nostra proposta.
Ogni pezzo ha il suo QR. Tutti portano alla home, ma ognuno porta un'etichetta diversa. Così fra due settimane sapremo quale pezzo porta più visite. Per esempio, con numeri inventati: se 300 volantini da banco portano 15 visite e 500 volantini dei passanti ne portano 2, si ristampa il banco e si lasciano perdere i passanti.

## Cosa cambia per te
Hai i file finiti e controllati due volte. Il primo controllo l'ha fatto il direttore creativo, sull'idea e sulla leggibilità. Il secondo il controllore tecnico, su misure, caratteri, QR e testi.
I volantini non promettono niente che oggi non è vero. Il sito non prende ancora ordini, quindi parlano di «scoprire le attività di Piacenza». La versione con consegna, ritiro e contanti è pronta a parte, da stampare il giorno in cui il sito apre.

## Cosa devi fare
- **Dimmi se ti va «PIACENZA» sotto il logo sul davanti del borsone.** Tu non avevi detto niente sul davanti.
- **Scegli la versione del borsone.** Io consiglio quella a un colore, terracotta su tela naturale. Costa meno e il QR si legge meglio.
- **Chiedi al fornitore del borsone le misure vere**: pannelli, lati, cuciture e dove si piega il lato. Io ho usato 40×40 cm e 20×40 cm.
- **Prima della tiratura, stampa una prova al 100%** e leggi i QR con due telefoni a 20, 30 e 50 cm.
La stampa la decidi tu: è nella card «Scegli i volantini e il borsone da stampare».

## Cosa non ho verificato
- **Nessun QR è stato letto con un telefono vero.** Li ha letti un programma, anche su immagini sfocate a bassa risoluzione: 94 letture su 94 giuste.
- **I colori sono pensati per lo schermo.** La resa sulla carta della copisteria non l'ha vista nessuno: serve la prova.
- **Le misure del borsone sono di default.** Senza la sagoma del fornitore il borsone può cambiare.
- **Le visite dal QR si contano solo per chi accetta i cookie statistici.** Chi li rifiuta non si vede.
- **Se per distribuire volantini in strada serve un avviso al Comune** non l'ho controllato.

---

## Dettagli tecnici
- **Rifare tutto:** `bash creativi/stampa-2026-12/crea.sh` (circa 2 minuti e mezzo). Rigenera HTML, PDF e anteprime e lancia la prova `prova-qr.mjs`. Se la prova è verde copia i PDF in `pdf-per-tipografia/`.
- **File per la copisteria:** `creativi/stampa-2026-12/pdf-per-tipografia/`. Per ogni volantino ci sono due file: `-tipografia-con-segni.pdf` (abbondanza 3 mm e segni di taglio) e `-pulito.pdf`. Il borsone ha un PDF per faccia: `fronte`, `retro`, `lato-sx`, `lato-dx`, nelle versioni `uncolore` e `quadri`.
- **Anteprime:** `creativi/stampa-2026-12/anteprime/`.
- **Indirizzi dei QR:** `https://mycity-marketplace.com/?utm_source=<volantino-banco|volantino-bacheca|volantino-passanti|borsone>&utm_medium=qr`. Correzione H sul borsone, Q sui volantini. Il borsone ha un QR da 120 mm, la bacheca da 58 mm, banco e passanti da 35 mm, le strisce da 30 mm.
- **Ultima prova, 2026-12-04 00:56, codice d'uscita 0:** 18 PDF, 32 QR, 94 letture giuste a 300, 100 e 72 dpi con sfocatura. Distanza minima dal taglio: 4,2 mm sui volantini, 34,9 mm sul borsone. Nessun carattere Type 3, tutti incorporati. Il wordmark è in tracciati. La prova diventa rossa se un URL è sbagliato o se l'abbondanza è di 1 mm: il designer l'ha provato su due copie.
- **Le carte della squadra:** `00-BRIEF-SQUADRA.md`, `01-strategia-e-testi.md` (testi e la tabella testo → fatto), `02-giudizio-direttore-creativo.md`, `03-cancello-tecnico.md`.
- **Dopo il secondo controllo** l'AD ha portato i QR delle strisce da 28 a 30 mm. A 72 dpi sfocato se ne leggevano 5 su 6, ora 6 su 6.
- **Archivio:** i file del primo giro sono nella storia del ramo e in `sorgenti/_archivio-giro1/`. Non è stato cancellato niente.
- **Da decidere più avanti:** se «La tua città in un click» diventa la tagline ufficiale al posto di «La spesa che tiene viva la città.» (`creativi/brand.mjs`). C'è anche una nota: i loghi ufficiali usano `#F4BC53` e `#1C1A18`, che non sono nella palette di `brand.mjs`.
