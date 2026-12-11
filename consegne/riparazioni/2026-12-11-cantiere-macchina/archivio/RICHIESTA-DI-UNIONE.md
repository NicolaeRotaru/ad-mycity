# Richiesta di unione da aprire (bozza)

Titolo: Ripara 50 difetti della macchina, 31 per intero e 19 a metà, con prova e collaudo per ognuno

Ramo: claude/gallant-babbage-b7k53y-cantiere → main · da aprire come BOZZA

## In parole semplici

Questa richiesta ripara i difetti della macchina che non avevano bisogno di una firma di Nicola. Su 67 voci lavorabili, 57 sono state lavorate in nove corsie, in due giri, dentro una sessione sola. Ogni riparazione ha la sua prova che gira e una mutazione che la fa diventare rossa se il difetto torna.

- **31 riparate** con la prova rossa-poi-verde.
- **19 riparate a metà**: il pezzo che si poteva fare è fatto, il resto è scritto nella nota della scheda.
- **3 bocciate dal secondo collaudo** e rimesse aperte. Non hanno più la prova automatica, così non si richiudono da sole. Sono tre: una firma può passare a una card nuova con lo stesso numero; il controllo dei colori salta le righe con un 🔴; il freno del «timbro cieco» suona anche sulle sfide vere.
- **3 non sono codice** (decisioni di Nicola), **1 resta aperta**.
- **10 non toccate**: 8 aspettano la fine della campagna del sito, perché toccano i suoi file; 2 sono riservate.

Il collaudo l'hanno fatto agenti che non avevano costruito niente, con due lenti diverse. Nel primo giro hanno bocciato sei pezzi, tutti rifatti prima di questa consegna. Nel secondo giro ne hanno bocciati tre: il tetto di spesa non bastava per rifarli, e restano aperti. Riparando sono saltati fuori 47 difetti nuovi (4 gravi): sono registrati aperti nel cantiere, da AR-1448 ad AR-1494, e nessuno si chiude da solo.

## Cosa cambia per te

- Le chiusure non partono adesso. Le applica `auto-fix` dopo l'unione, scheda per scheda.
- **Il Pannello è toccato** (`pannello/src/lib/**`): unire questa richiesta **vuol dire anche pubblicare** il Pannello, perché il deploy parte da `main`.
- Il giro della macchina ha tre controlli in più: la rotazione della memoria, l'identità delle card in coda e la misura del tetto di spesa dell'AI.

## Cosa devi fare

Rileggere e, se va bene, unire. Le decisioni che restano tue sono nel messaggio all'AD. Le principali: i commit del server, la chiave di Stripe, il burn di circa 302 € al mese, le date del debito dello stampo, le regole di divieto sulla copia del marketplace.

## Cosa non ho verificato

- `prove-oneste` è ⚪ in questa sessione cloud, perché il clone è superficiale: è un buco dichiarato, non un verde. Il typecheck e le prove del Pannello sono verdi.
- La rilettura del perimetro (115 file, cinque lenti) è quella dei collaudatori sul diff intero, più le corsie. **Non** è una passata separata lente per lente: il registro dice che il perimetro è stato riguardato dopo l'ultima modifica, non che è stato guardato bene.
- Nel registro delle mutazioni ho aggiornato il `cerca` di 13 voci di altri lotti (AR-072, AR-076, AR-077, AR-208, AR-396, AR-425, AR-532, AR-560, AR-588, AR-651, AR-742, AR-755, AR-959). Il codice che difendevano si era spostato, e una mutazione che non trova più il suo pezzo conta come difesa senza esserlo. Nessuna voce altrui è stata tolta.
- Il collaudo del secondo giro non ha guardato il typecheck e la resa del Pannello, le firme vere in Supabase, un giro intero su n8n.

---

**Dettagli tecnici**

- Cartella del lotto: `consegne/riparazioni/2026-12-11-cantiere-macchina/` (perimetro, regole delle corsie, nove frammenti, referti di collaudo).
- Nel cantiere ho cambiato solo `verifica` e `nota_fix`, mai `stato`, più le 47 schede nuove.
- Tetti: `memoria_fuori_campo` 109275 → 0; `git-letto-senza-tetto` 14 → 13. Nessun tetto alzato. La soglia delle porte di push nel test `perimetro-applicato` scende da 8 a 7.
- Quattro prove rosse dopo i due giri, sistemate senza alzare tetti:
  - un nuovo scrittore crudo della memoria in `consenso-azione.mjs`, ora passa da `scriviJsonAtomico`;
  - un'ora letta nel fuso del server in `stampo-metro.mjs`, ora passa da `msDaTimbro`;
  - il caso AR-128 di `due-porte-due-altezze`, tenuto vivo sulla vecchia prova a parola;
  - `un-punto-cieco…`, che ora inietta il suo `TETTI_FILE`.
- Fuso `origin/main` (e3cf148df). Due conflitti: `mutanti.json` risolto per unione, `LAVORO-APERTO.md` sul timbro più recente.
- Cancello d'uscita: esce 1 su due controlli **già rossi prima del lotto**. Il primo sono le porte gemelle: l'atto di chiudere un difetto ha una porta che nessuno guarda. Il secondo sono i verdetti senza lettore: ai rossi di prima si sono aggiunti gli archivi di dicembre spostati dalla rotazione della memoria e il foglio di lavoro delle corsie. `prove-oneste` è ⚪. Tutto il resto è verde: la suite del cervello, le mutazioni del lotto, il typecheck e le prove del Pannello.
- Debito che resta in `cervello/giro.sh`: 36 righe con l'esito dentro una pipe, l'esenzione è scaduta il 30/11. Non è di questo lotto.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_015BmpnX3KMJ6GQVhaYH8pvz
