---
tipo: kit-mestiere
ruolo: attribuzione-marketing
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · creativi/stampa-2026-12/lib.mjs · consegne/social/campagne/2027-01-piacenza-accesa/PIANO-PUBBLICITA.md
---

# 🧰 KIT MESTIERE — attribuzione-marketing (ogni euro dice quanti negozi ha portato)

> MyCity spende in volantini, borse, annunci, eventi e tempo di Nicola. Ogni canale, se glielo chiedi, dice di aver
> funzionato. Questo kit serve a rispondere con una tabella sola, la stessa regola per tutti: per ogni canale, quanti
> negozi sono entrati e quanto è costato ognuno. Contiene la regola dei nomi per i link, il registro dei codici, la
> domanda «come ci hai conosciuto?», la tabella del costo per negozio e i limiti dei numeri piccoli. Una regola non si
> piega: **una casella senza fonte resta vuota, e si scrive perché.** Un numero inventato sposta soldi veri nel posto sbagliato.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cosa vuol dire attribuire
- **Primo contatto**: il merito va al canale che ha fatto conoscere MyCity. Premia i volantini e gli eventi.
- **Ultimo contatto**: il merito va all'ultimo clic prima dell'iscrizione. Premia gli annunci e i link diretti.
- Con pochi negozi i modelli complicati non servono: si registrano il primo link tracciato e la risposta del titolare.
- **Attribuire non è dimostrare.** Un negozio arrivato da un volantino poteva arrivare comunque. Per sapere se un canale
  sposta davvero qualcosa serve un confronto con un gruppo di controllo: è la stella polare di MyCity
  (`metriche.stella-polare`), e il disegno della prova è di @statistico.

## B. I parametri dei link e la regola dei nomi
I parametri utm sono etichette aggiunte in fondo all'indirizzo, dopo il «?». Non cambiano la pagina: dicono da dove
arriva chi la apre. Sono cinque: `utm_source` (da dove), `utm_medium` (che tipo di canale), `utm_campaign` (quale
campagna), `utm_content` (quale versione), `utm_term` (la parola cercata, quasi mai usata qui).

**Oggi convivono due regole** (letto il 9/12/2026):
- QR di dicembre (`creativi/stampa-2026-12/lib.mjs`): `utm_source=volantino-banco|volantino-bacheca|volantino-passanti|borsone`, `utm_medium=qr`, nessuna campagna.
- Annunci pianificati (`PIANO-PUBBLICITA.md`): `utm_source=instagram|facebook`, `utm_medium=paid_social`, `utm_campaign=mycity-accesa-2026-12`, poi `mycity-2027-01`.

**Regola proposta, una per tutti** (da far approvare all'AD prima di usarla):
minuscole, trattini, niente spazi né accenti · `utm_source` = il posto preciso (`volantino-banco`, `instagram`,
`assoc-<nome>`, `agente-<nome>`) · `utm_medium` = il tipo (`qr`, `paid_social`, `social`, `email`, `whatsapp`,
`evento`) · `utm_campaign` = campagna e mese (`mycity-accesa-2026-12`) · `utm_content` = la versione (`fronte`, `a`, `b`).
I QR già stampati non si ristampano per questo: si scrivono nel registro così come sono.

## C. I canali di MyCity oggi, e come si contano
| Canale | Come si riconosce chi arriva | Nota |
|---|---|---|
| volantini, borse, locandine | un QR diverso per ogni pezzo | il QR va controllato prima della stampa |
| annunci | link con `paid_social` | i profili non sono ancora collegati al conto pubblicitario (`social.profili-mycity`) |
| social senza pubblicità | il profilo su cui arriva il messaggio «ENTRO» (`social.campagna-mycity`) | cambiare la parola per canale cambia un testo approvato: si propone |
| agenti | il link d'invito di ogni agente (`agenzia.sito-venditore`) | il canale più misurabile che abbiamo |
| associazioni e altri moltiplicatori | un link o un QR per ognuno (`strategia.negozi-tramite-altri`) | i codici si assegnano prima del primo contatto |
| eventi e sponsorizzazioni | un QR per evento | con @eventi-attivazioni e @sponsorizzazioni-locali |
| passaparola | solo la risposta del titolare | si conta come «dichiarato», mai come «tracciato» |

## D. Il costo per negozio
- **Formula**: costo del canale nel periodo, diviso per i negozi entrati attribuiti a quel canale.
- **Il costo** comprende spesa, stampa e consegna dei materiali, con la fonte (fattura o preventivo). Il tempo di
  Nicola non ha un prezzo in euro: si scrive a parte, in ore.
- **«Negozio entrato»** va definito una volta: iscritto, o con il primo prodotto online, o con il primo ordine. La
  definizione la fissa @bi-lead e vale per tutti i canali.
- **La finestra**: sessanta giorni dal primo contatto tracciato, salvo regola diversa scritta.

## E. I numeri piccoli
- Sotto i 10 negozi per canale, niente classifiche: solo conteggi e costi, con la frase «troppo pochi per dire quale è meglio».
- Si somma per mese e per campagna, non per settimana.
- Un salto improvviso si guarda prima come errore di misura, poi come notizia.
- Le domande «è un caso o no?» vanno a @statistico, con i numeri grezzi.

## F. Privacy e limiti
- Le etichette nel link non sono cookie. Ma collegarle a una persona iscritta è un dato personale: come e dove si
  tiene lo decide @legale-privacy.
- Gli strumenti che tracciano chi naviga sul sito chiedono il consenso. Lo chiedono le linee guida del Garante sui cookie
  del 10/6/2021. La scelta del cliente dura 6 mesi (`privacy.consenso-cookie-durata`).
- PostHog è spento al lancio (`prodotto.spente-al-lancio`). Riaccenderlo è una scelta di Nicola, non una correzione tua.
- Mai misurare chi passa davanti a un negozio con notifiche o segnali di prossimità: è nella lista del non costruire
  (`prodotto.non-costruire`).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il registro dei codici (una riga per codice)
| Codice o link | Canale | Materiale o persona | Campagna | Data di uscita | Dove si leggono i numeri | Stato |
|---|---|---|---|---|---|---|
Ogni pezzo nuovo prende il suo codice prima di andare a @designer. Un codice non si riusa mai per un altro pezzo.

## TOOL 2 — Il controllo del QR prima della stampa
1. Leggi l'indirizzo scritto nel brief. 2. Decodifica il QR del PDF (per i pezzi di dicembre:
`node creativi/stampa-2026-12/prova-qr.mjs`; per un QR nuovo si genera con `node creativi/genera-qr.mjs "<indirizzo>" <file.png>`).
3. Confronta carattere per carattere. 4. Segna nel registro il codice e la data.

## TOOL 3 — La domanda «come ci hai conosciuto?»
Testo: «Ultima cosa: come ci hai conosciuto? Un volantino, un'associazione, un collega, i social, altro?». Va nella
prima risposta a chi scrive «ENTRO». Aggiungere un campo all'iscrizione sul sito è un lavoro di prodotto: si propone
a @product-manager, non si fa da soli.

## TOOL 4 — La tabella del costo per negozio (una per mese)
| Canale | Costo e fonte | Contatti (fonte) | Negozi entrati tracciati | Negozi dichiarati | Costo per negozio | Quanto fidarsi |
|---|---|---|---|---|---|---|
L'ultima colonna dice «contato», «dichiarato» o «stimato». Il numero finale di ogni campagna va all'AD per il campo
«risultato» di `MyCity-Vault/90-Memoria-AI/campagne.json`.

## TOOL 5 — La raccomandazione in una riga
«Il prossimo euro va su <canale>, perché costa <x> per negozio contro <y>, su <n> negozi; quanto fidarsi: <…>.»
Se i numeri sono troppo pochi, la raccomandazione è «aspettare altre quattro settimane» e si dice perché.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: il registro che mette accanto le due regole di oggi, volantini senza campagna e annunci con campagna, e le
  traduce in una tabella sola senza ristampare niente → la squadra smette di avere due verità.
- ✅ GOLD (esempio): un'associazione di categoria riceve il suo link prima della newsletter ai soci. Dopo un mese: 2
  iscrizioni tracciate, 3 titolari che rispondono «me l'ha detto l'associazione» → tracciato e dichiarato scritti
  separati, e nessuno dei due buttato.
- ✅ GOLD (esempio): «Annunci: casella vuota. Il conto pubblicitario non è collegato, quindi non so quanti titolari
  hanno visto l'annuncio» → la casella vuota dice cosa manca e chi può collegarlo.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «I volantini hanno portato 12 negozi» senza dire come sono stati contati → se erano risposte del
  titolare, è un numero diverso da 12 letture del QR, e nessuno lo sa.
- ❌ SPAZZATURA: tre volantini diversi stampati con lo stesso QR → impossibile dire quale ha funzionato, per sempre.
- ❌ SPAZZATURA: «gli annunci rendono il 40% in più» senza denominatore, su tre negozi → un negozio in più o in meno
  cambia la frase.

## 🏆 Pattern vincenti
- Il codice nasce col pezzo, non dopo.
- Tracciato e dichiarato insieme battono ciascuno dei due da solo.
- Una casella vuota spiegata vale più di una casella piena inventata.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| dove finiscono i parametri dei link e le iscrizioni | @data-engineer | sezione F, TOOL 4 |
| definizione di «negozio entrato» e cruscotto | @bi-lead | sezione D |
| numeri e costi degli annunci | @ads-performance | TOOL 4 |
| numeri dei profili social | @social-analytics | sezione C |
| prova contro il gruppo di controllo, numeri piccoli | @statistico | sezioni A ed E |
| consenso e dati delle iscrizioni | @legale-privacy | sezione F |
| costi di stampa | @prestampa-tipografia | sezione D |

Senza @data-engineer che dice dove si leggono i parametri, la colonna delle letture resta vuota con la riga «da collegare».

---
*Manutenzione: ogni campagna chiusa lascia nella galleria la sua tabella; ogni codice usato resta nel registro anche
quando il pezzo non esiste più. Gli esiti vanno in `memoria-squadra/attribuzione-marketing.md`.*
