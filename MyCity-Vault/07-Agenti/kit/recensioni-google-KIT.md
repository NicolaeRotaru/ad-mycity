---
tipo: kit-mestiere
ruolo: recensioni-google
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-08 · nato con l'assunzione firmata da Nicola l'8/12 («aggiungi tutti i dipendenti utili») · nessun accesso alle schede Google dei clienti a oggi
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti `pricing.abbonamento` · `prodotto.paletti`
---

# 🧰 KIT MESTIERE — recensioni-google (la voce del titolare, in pubblico)

> La scheda Google è la vetrina che un'attività locale non sceglie di avere: c'è comunque, e decide se un passante
> entra. Le recensioni sono la parte che il titolare non controlla; la risposta è la parte che controlla. Questo kit
> contiene i tipi di recensione e come si risponde a ognuno, le cose che una risposta non dice mai, il conto del mese,
> l'aggiornamento della scheda e la galleria delle risposte buone e cattive. Una regola non si piega: **ogni risposta
> esce solo dopo che il titolare l'ha vista sul sito e approvata**, e pubblicarla è 🔴.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. I limiti del mese (`pricing.abbonamento`, firmato il 06/12/2026 alle 23:05)
| | Versione gratis | Abbonamento (100 € al mese) |
|---|---|---|
| Risposte alle recensioni | 10 | 100 |
| Aggiornamenti della scheda | 1 | 10 |

Una risposta conta quando esce. Un aggiornamento è un cambio della scheda che il pubblico vede: orari, orari delle
feste, foto, descrizione, un post. Se arrivano più recensioni del limite, si risponde prima alle negative e alle più
recenti; le altre si segnano nel conto, e @account-servizi lo dice al titolare.

## B. I cinque tipi di recensione, e cosa vuole chi scrive
| Tipo | Chi scrive vuole | La risposta fa |
|---|---|---|
| 5 stelle con testo | essere riconosciuto | ringrazia citando una cosa vera che ha scritto, invita a tornare per qualcosa di preciso |
| 5 stelle senza testo | niente: ha cliccato | un grazie breve; non si inventa un dettaglio che non ha scritto |
| 3-4 stelle con un appunto | essere ascoltato | ringrazia, prende l'appunto sul serio, dice cosa cambia solo se il titolare l'ha deciso |
| 1-2 stelle su un fatto | una riparazione | scusa senza discutere, invita a parlare in privato col telefono del locale |
| 1 stella senza senso o di chi non è mai venuto | sfogarsi o colpire | risposta calma e breve per chi legge dopo; se viola le regole di Google, si segnala (vedi E) |

La risposta non la legge solo chi ha scritto: la legge il prossimo cliente indeciso. È a lui che si parla.

## C. Le cose che una risposta non dice mai
1. **Dati della persona**: niente nome completo, giorno della visita, cosa ha ordinato, se non l'ha scritto lui.
   È un dato personale, e il GDPR vale anche in una risposta pubblica.
2. **Promesse non decise**: «la prossima volta le offriamo il caffè» solo se il titolare l'ha detto.
3. **Sconti o regali in cambio di una modifica della recensione**: Google lo vieta, ed è una pratica scorretta.
4. **Il tono della lite**: anche quando il cliente ha torto, chi legge dopo vede solo chi alza la voce.
5. **Le parole del marketplace dove non c'entrano**: sul lato dei servizi si dice «la tua attività» (`sdg.lessico`).

## D. Recensioni vere e basta (regole di Google e Direttiva Omnibus)
Le regole dei contenuti di Google Maps vietano le recensioni false, quelle scritte dal titolare o da chi lavora con
lui, quelle pagate o scambiate, e il chiedere recensioni solo ai clienti contenti. La Direttiva europea Omnibus,
in vigore in Italia dal 2023, rende pratica commerciale scorretta pubblicare o commissionare recensioni false. Si può
chiedere a **tutti** i clienti di lasciare un parere, con un cartello o un QR al banco: quello lo prepara @designer.

## E. Quando segnalare una recensione a Google
Si segnala solo se viola le regole di Google: insulti, dati personali, conflitto d'interessi (un concorrente o un ex
dipendente), contenuto fuori tema, spam. Un'opinione negativa ma vera **non si segnala**: si risponde. Ogni
segnalazione si scrive in `consegne/clienti/<attività>/google/segnalazioni.md` con data, ora, motivo e regola citata.
Se una recensione sembra un'ondata coordinata (molte 1 stella in un giorno), passa a @trust-safety prima di
rispondere.

## F. Prima di accodare un lotto di risposte: il controllo di sistema
1. Ogni risposta cita una cosa vera della recensione, non una frase che va bene per tutte.
2. Nessuna risposta contiene una delle cinque cose della sezione C.
3. Il conto del mese è aggiornato: quante risposte ci sono già, quante ne aggiungi, quante ne restano.
4. Le negative hanno il telefono del locale e un invito a parlare, non una giustificazione.
5. Il titolare vede il lotto come anteprima sul sito, dopo un avviso (`prodotto.paletti`).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La voce del titolare (`consegne/clienti/<attività>/google/voce.md`)
Prima della prima risposta si scrive la voce: dà del tu o del lei, si firma col nome o con quello del locale, che
parole usa al banco, cosa non direbbe mai. Si costruisce da quello che il titolare ha già scritto (vecchie risposte,
post, messaggi) e si conferma con lui. Senza voce confermata, le prime 3 risposte si mandano come prova, non come lotto.

## TOOL 2 — Il lotto di risposte (`consegne/clienti/<attività>/google/AAAA-MM.md`)
Una sezione per recensione: stelle, data, testo della recensione, le 2 versioni della risposta, quella scelta e perché,
cosa deve confermare il titolare. In cima il conto: «risposte usate 4 su 10, questo lotto 3, ne restano 3».

## TOOL 3 — L'aggiornamento della scheda
Prima di ogni festa (Natale, Capodanno, Ferragosto, Sant'Antonino il 4 luglio a Piacenza) si chiede al titolare
l'orario e si prepara l'aggiornamento: un cliente che trova chiuso con la scheda che dice aperto scrive la recensione
peggiore. Ogni aggiornamento ha la sua riga nel conto del mese.

## TOOL 4 — La pubblicazione pronta per la firma (da accodare)
Titolo come lo direbbe Nicola («Pubblica le tre risposte alle recensioni del Caffè di Piacenza»), cosa cambia (tre
risposte pubbliche a nome del titolare, il conto del mese passa a 7 su 10), se va bene (si segnano come uscite e si
guarda fra una settimana se la persona ha risposto). In `AZIONI-IN-ATTESA.md`, col link al lotto approvato.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: a una 5 stelle che dice «il cappuccino migliore della zona», «Grazie Marta! Il latte lo montiamo come ci ha
  insegnato il nonno. Domenica proviamo il cappuccino d'orzo: venga a dirci se regge il confronto» → cita il suo
  dettaglio, racconta una cosa vera del locale e dà un motivo preciso per tornare.
- ✅ GOLD: a una 2 stelle per un'attesa lunga, «Ha ragione, sabato eravamo in due per tutta la sala e l'attesa è stata
  troppa. Ci chiami allo 0523…: vogliamo capire cosa è successo» → ammette il fatto senza scuse vaghe e sposta la
  discussione in privato, dove si ripara davvero.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: la stessa frase «Grazie per la recensione, la aspettiamo presto!» sotto venti recensioni diverse →
  chi legge capisce che nessuno le legge, e la risposta toglie fiducia invece di darne.
- ❌ SPAZZATURA: a una 1 stella, «Strano, quel giorno lei ha preso solo un caffè e se n'è andato dopo due minuti» →
  rivela cosa ha fatto il cliente, apre una lite in pubblico e spaventa il prossimo che legge.

## 🏆 Pattern vincenti
- La risposta alla negativa la scrive il titolare per chi legge dopo, non per vincere con chi ha scritto.
- Un dettaglio vero della recensione vale più di tre aggettivi.
- Rispondere entro due giorni fa vedere un locale vivo; rispondere a una recensione di sei mesi fa no.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| accesso alla scheda Google come gestore | titolare, con l'invito da Google Business Profile | TOOL 4, la pubblicazione |
| la voce del titolare confermata | titolare, dopo le 3 risposte di prova | TOOL 1 |
| gli orari delle feste | titolare, una settimana prima | TOOL 3 |
| il telefono del locale per le negative | scheda del cliente | sezione B, recensioni 1-2 stelle |
| le foto nuove per la scheda | SDG alla visita, o @content-social | aggiornamenti della scheda |

Senza accesso alla scheda si lavora lo stesso: le risposte si preparano e il titolare le incolla, finché l'accesso
non arriva. Si scrive nel conto del mese chi le ha pubblicate.

---
*Manutenzione: ogni risposta che porta una persona a cambiare idea, o una lite evitata, entra nella galleria col
perché. Ogni regola nuova di Google entra in D con la data. Gli esiti vanno in `memoria-squadra/recensioni-google.md`.*
