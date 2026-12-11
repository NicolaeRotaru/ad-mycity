---
data: 2026-12-11 17:21
chi: credito-impresa
---

# Il credito per MyCity oggi: nessun finanziamento da chiedere, e perché

## In parole semplici
Il mio mestiere è scegliere il prestito giusto per un bisogno di soldi: un fido (un conto che può andare in rosso fino a un tetto), un mutuo, un leasing, l'anticipo delle fatture.
Oggi MyCity non ha un bisogno di soldi che un prestito debba coprire.
E anche se l'avesse, oggi non potrebbe chiederlo come impresa, perché non ha la partita IVA.
Quindi il mio lavoro di oggi è «niente da chiedere alla banca». La cosa utile è sistemare il mio obiettivo, che oggi è scritto male.

Lo ripeto in altro modo: un prestito adesso servirebbe solo a pagare spese correnti con un debito, e lo firmerebbe Nicola come privato. È la cosa da non fare.

## Il lavoro trovato
**Correggere il mio obiettivo nel foglio degli obiettivi**, da «fido operativo se serve» a una regola che dica quando il credito ha senso.

La prova, numero per numero:
- **Il bisogno è piccolo.** Le spese fisse di MyCity sono circa 302 euro al mese: Claude 200, Vercel 30, Supabase 50, server 20, dominio circa 2. Fonte: registro dei fatti, voce `finanza.costi_infrastruttura` (riga 941). Sono costi che si ripetono ogni mese, non un investimento.
- **Gli incassi sono a zero per scelta.** Dall'11/12/2026 verso le 00:10 Nicola ha scelto la «strada B»: niente partita IVA, quindi niente abbonamenti da 100 euro e niente 10% sugli ordini. Fonte: voce `fiscale.partita-iva` e voce `pricing.commissione` del registro dei fatti.
- **Senza partita IVA non esiste credito d'impresa.** Fido, mutuo, leasing e anticipo fatture si danno a un'impresa. Senza partita IVA l'unica strada è un prestito personale a nome di Nicola: lui garantisce tutto con i suoi beni. È esattamente la «garanzia personale sproporzionata» che il mio mestiere vieta.
- **L'obiettivo è fermo e senza misura.** La riga del foglio dice «fido operativo se serve», con lo stato «— rosso». Fonte: `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:170`. La scrivania dice che il foglio è fermo dal 1/9.

Un esempio per capire perché un fido oggi sarebbe sbagliato. Un fido da 3.000 euro coprirebbe le spese per 10 mesi (3.000 diviso 302, circa 10). Ma senza incassi, dopo 10 mesi il debito resta tutto da rendere, più gli interessi. Il prestito non ha creato niente: ha solo spostato in avanti il problema.

## Le cinque domande
Il lavoro non è una funzione del sito, ma lo passo lo stesso:
1. Abitudine che cambia: la squadra smette di considerare il fido come obiettivo da raggiungere.
2. Negozio che incassa il primo mese: nessuno direttamente. Però evita che MyCity si indebiti prima del primo incasso vero.
3. Paletti rotti: nessuno.
4. Fatica in più: nessuna, né per i negozi né per i clienti.
5. Si vede in cassa in 2-4 settimane: no, si vede come spesa evitata. Per questo è un lavoro piccolo, da una riga.

## Cosa ho già fatto
- Ho controllato i numeri veri: spese fisse, scelta della strada B, stato del mio obiettivo.
- Ho scritto la nuova riga dell'obiettivo, pronta da incollare:

  | credito-impresa | Debito sostenibile / costo effettivo | Zero debito finché non c'è la partita IVA e un incasso che si ripete ogni mese. Dopo: un prestito solo con un bisogno scritto (importo, scopo, durata) e una rata che gli incassi coprono almeno 1,25 volte | verde: zero debito, nessuna garanzia personale |

  Il «1,25 volte» è la regola prudente delle banche: per ogni euro di rata devono entrare almeno 1,25 euro dagli incassi. Gli addetti lo chiamano DSCR.

- Ho preparato cosa guardare il giorno in cui la partita IVA si apre. La prima strada da valutare per un'impresa nuova è il **microcredito con la garanzia dello Stato** del Fondo di garanzia per le PMI (lo Stato copre gran parte del prestito, così la banca non chiede la casa di Nicola come garanzia). Tetti, tassi e regole aggiornate non li ho verificati: li deve confermare `fondo-garanzia-pmi` in quel momento.

## Cosa serve da Nicola
Niente da firmare. È un lavoro verde.
Serve solo che l'AD, se è d'accordo, metta la nuova riga nel foglio degli obiettivi. Io non tocco quel file.

Una cosa da tenere a mente, non da decidere oggi. I contanti che Nicola incassa dai clienti e gira ai negozi ogni lunedì sono soldi dei negozi. Non sono cassa di MyCity e non vanno mai usati per pagare le spese, nemmeno per pochi giorni. Fonte: voce `pagamenti.bonifico-contanti-al-negozio`.

## Cosa non ho verificato
- **I conti veri di MyCity.** Non ho visto il conto in banca né gli estratti: i 302 euro al mese vengono dal registro, e la voce stessa dice che Vercel potrebbe costare di più ora che ospita due progetti.
- **Quanti contanti passano per le mani di Nicola ogni settimana.** Non ho il database. La domanda che servirebbe è questa, ed è un'ipotesi perché non ho visto i nomi veri delle colonne: `SELECT date_trunc('week', created_at) AS settimana, count(*), sum(total) FROM orders WHERE payment_method = 'cash' AND status = 'delivered' GROUP BY 1 ORDER BY 1;`
  Serve a sapere quanto rischia Nicola quando deve rimborsare un cliente prima di riprendersi i soldi dal negozio (voce `pagamenti.rimborso-contanti`).
- **Le regole aggiornate del microcredito e del Fondo di garanzia.** Non ho fatto ricerche sul web: tetti e condizioni vanno ricontrollati il giorno in cui servono.
- **Due voci del registro dei fatti non dicono la stessa cosa.** `finanza.soglia-costi-extra` (riga 1012) dice ancora che la partita IVA si apre a 5.000 euro di fatturato. `fiscale.partita-iva` dice che con la strada B quella soglia non arriva mai. La segnalo all'AD: non è il mio campo correggerla.

---
Dettagli tecnici
- Fonti lette: `MyCity-Vault/90-Memoria-AI/registro-fatti.json` (voci `finanza.costi_infrastruttura`, `fiscale.partita-iva`, `pricing.commissione`, `finanza.soglia-costi-extra`, `pagamenti.*`), `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:170`, scrivania `node cervello/scrivania.mjs credito-impresa` (11/12 17:15).
- Il codice del sito in `/home/user/mycity` non ha risposto alla ricerca sullo schema degli ordini: per questo la SELECT è un'ipotesi.
- Scorecard su 6 assi (1-5): giudizio 4, candore 4, rigore 3, cassa sana 4, altitudine 3, fonti 3. I due più bassi: rigore (niente verifica web delle regole del microcredito) e fonti (niente database, niente conto in banca).
