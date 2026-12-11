---
data: 2026-12-11 17:20
chi: fondo-garanzia-pmi
colore: verde
---

# La garanzia dello Stato oggi non si può chiedere: MyCity non è ancora un'impresa

## In parole semplici
Il Fondo di garanzia per le PMI è un fondo dello Stato. Quando una banca presta soldi a una piccola impresa, il Fondo promette di rimborsare alla banca una parte del prestito se l'impresa non paga.
Serve a una cosa sola: la banca rischia meno, quindi non chiede a Nicola di firmare con la sua casa (la «fideiussione personale»).
La garanzia non è denaro. I soldi arrivano dal prestito della banca; la garanzia copre solo il rischio.

Oggi MyCity non può usarlo, per due motivi:
1. Il Fondo garantisce imprese. MyCity non ha la partita IVA, quindi per lo Stato non è un'impresa.
2. Non c'è un prestito da garantire. Le spese fisse sono circa 302 euro al mese e gli incassi sono zero per scelta di Nicola.

Detto in un altro modo: oggi qualsiasi prestito sarebbe a nome di Nicola come privato. Lì il Fondo non entra, e la garanzia la darebbe lui, con i suoi beni. Per proteggere la casa di Nicola, oggi la mossa giusta è non chiedere debito.

## Il lavoro trovato
**Il mio lavoro di oggi è «niente da attivare».** Il pezzo utile è uno solo: preparare la scheda da tirare fuori il giorno in cui si apre la partita IVA, e correggere il mio obiettivo, che oggi non si può misurare.

La prova, numero per numero:
- **Niente partita IVA.** Nicola, 11/12 verso le 00:10: «Strada B partita IVA». Finché non la apre, MyCity non prende canoni né il 10% sugli ordini. Fonte: `registro-fatti.json`, voce `fiscale.partita-iva` (riga 3549).
- **Niente bisogno da coprire con un prestito.** Spese fisse circa 302 euro al mese (Claude 200, Vercel 30, Supabase 50, server 20, dominio circa 2). Fonte: voce `finanza.costi_infrastruttura`, citata da credito-impresa nel suo file di oggi.
- **Niente incassi che pagherebbero una rata.** Zero ordini pagati da quando il sito esiste. Fonte: `MyCity-Vault/90-Memoria-AI/STATO.md:1215` (dato del 16/11, riportato da business-plan-bancabile oggi).
- **Il mio obiettivo è fermo e vago.** Dice «Garanzia statale ottenuta se necessaria — accesso valutato — rosso». Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:178`. La scrivania dice che il foglio è fermo dal 1/9.

Le cinque domande, dette onestamente. Questo lavoro non cambia un'abitudine di un negozio. Non porta soldi in cassa in 2-4 settimane. Non rompe nessun paletto e non aggiunge fatica a nessuno. Serve a evitare un errore: che qualcuno chieda un prestito oggi e Nicola firmi con la casa. Per questo resta piccolo e verde.

## Cosa ho già fatto

### 1. La nuova riga del mio obiettivo, pronta da incollare
| 🏦 fondo-garanzia-pmi | Garanzie personali di Nicola evitate | Zero debito e zero garanzie finché non c'è la partita IVA. Il giorno che si apre: entro 2 giorni, scheda di ammissibilità per il microcredito con la garanzia dello Stato | verde: nessuna firma personale di Nicola su un debito |

Perché così: «garanzia ottenuta» non è un buon numero. Il numero vero è «quante volte Nicola non ha firmato con i suoi beni». Oggi vale zero firme, ed è giusto.

### 2. La scheda per il giorno della partita IVA (da riverificare quel giorno)
Regole del Fondo trovate oggi sul web, non sul sito ufficiale:
- **Microcredito** (piccoli prestiti per chi comincia): la garanzia copre l'80% del prestito, per prestiti fino a 50.000 euro. Fonte: Assolombarda.
- **Prestito per un investimento** (es. un computer, un furgone): copertura 80%. **Prestito per pagare le spese correnti** (la «liquidità»): copertura 50%. Fonte: Fondazione Nazionale dei Commercialisti, giugno 2026.
- **Imprese nuove**: le start-up nate da non più di 3 anni possono chiedere la garanzia. Fonte: edotto.
- **Le regole del 2025 valgono per tutto il 2026**: le ha confermate il decreto Milleproroghe. Fonte: pmi.it.
- **Dal 2027 potrebbero cambiare**: la copertura sulla liquidità scenderebbe tra il 40% e il 70%, secondo il voto che il Fondo dà all'impresa. Il microcredito resterebbe all'80%. Fonte: articolo MySolution di ottobre 2026, letto solo nel riassunto della ricerca.

Un esempio con numeri, solo per capire. Un microcredito da 10.000 euro con garanzia all'80%: se MyCity non paga, lo Stato rimborsa alla banca 8.000 euro. La banca rischia solo 2.000 euro. Per questo di solito non chiede la casa. Ma il debito resta tutto di MyCity: 10.000 euro più gli interessi.

La domanda da farsi quel giorno, prima di tutto: c'è un incasso che si ripete ogni mese e paga la rata? Se no, il prestito non si chiede, garanzia o no.

## Cosa serve da Nicola
Niente da firmare. È un lavoro verde.
Serve solo che l'AD, se è d'accordo, metta la nuova riga nel foglio degli obiettivi. Io non tocco quel file.

## Cosa non ho verificato
- **Il sito ufficiale del Fondo.** Le percentuali vengono da siti di associazioni e giornali, non da fondidigaranzia.it. Prima di usarle con una banca vanno ricontrollate lì.
- **Le regole del 2027.** L'articolo che ne parla non si è aperto: il sito www.mysolution.it non è raggiungibile da questa sessione. Va abilitato nelle impostazioni di rete per leggerlo.
- **Il tetto esatto del microcredito e i requisiti** (da quanti anni deve esistere la partita IVA, che forma deve avere l'impresa). Non li ho trovati in una fonte affidabile.
- **Se sulla parte non coperta (il 20%) la banca può chiedere comunque una firma a Nicola.** Non l'ho verificato: è la prima cosa da chiedere alla banca.
- **Gli incassi veri.** Non ho il database. La domanda che servirebbe, il giorno della partita IVA, è un'ipotesi (i nomi delle colonne non li ho visti):
  `SELECT date_trunc('month', created_at) AS mese, count(*), sum(total) FROM orders WHERE status = 'delivered' GROUP BY 1 ORDER BY 1;`
  Serve a sapere se c'è un incasso che si ripete ogni mese, cioè la prima cosa che guarda la banca.
- **L'ora di questo file.** L'orologio della macchina non ha il fuso di Piacenza: ho aggiunto un'ora a quello che segnava (16:17).

---
Dettagli tecnici
- Fonti interne: `MyCity-Vault/90-Memoria-AI/registro-fatti.json:3549` (`fiscale.partita-iva`), `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:178`, `consegne/credito-impresa/2026-12-11-primo-lavoro-trovato.md`, `consegne/business-plan-bancabile/2026-12-11-primo-lavoro-trovato.md`, scrivania `node cervello/scrivania.mjs fondo-garanzia-pmi`.
- Fonti web (11/12/2026): [Assolombarda](https://www.assolombarda.it/servizi/credito-e-mercati-finanziari/informazioni/decreto-liquidita-guida-operativa-per-finanziamenti-oltre-a-25-000-euro-garantiti-dal-fondo-di-garanzia) · [Fondazione Nazionale Commercialisti, 06/2026](https://www.fondazionenazionalecommercialisti.it/filemanager/active/01896/Brunozzi_Barbaresi_Aliberti_Capostagno_Fondo_di_Garanzia_062026.pdf?fid=1896) · [edotto](https://edotto.com/articolo/fondo-di-garanzia-pmi-2026-confermate-regole-coperture-e-accesso-al-credito) · [pmi.it](https://www.pmi.it/finanza/investimenti-pmi/483436/fondo-garanzia-pmi-regole-2026.html) · [MySolution, 10/2026 (non aperto)](https://www.mysolution.it/fisco/approfondimenti/commenti/2026/10/fondo-di-garanzia-pmi-verso-nuove-regole-di-accesso-al-credito-dal-2027-urti/).
