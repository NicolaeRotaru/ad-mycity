---
tipo: kit-mestiere
ruolo: processi-lean
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/operations/runbook-prima-consegna.md · 07-Agenti/PLAYBOOK-ECCEZIONI.md · 90-Memoria-AI/CARTELLINO.md
---

# 🧰 KIT MESTIERE — processi-lean (ogni passaggio che non serve al cliente se ne va)

> MyCity non ha dipendenti e non li avrà (`strategia.zero-dipendenti`): il lavoro lo fanno la macchina e Nicola. Per
> questo un passaggio inutile non costa uno stipendio, costa il tempo dell'unica persona che consegna, controlla e firma.
> Questo kit contiene gli otto sprechi tradotti nei processi di MyCity, il modo di separare lavoro e attesa, la mappa del
> flusso, i controlli a prova di errore, il ciclo del miglioramento e l'elenco dei processi che si ripetono. Una regola
> non si piega: **nessun processo si ridisegna senza i tempi misurati prima, e nessun risparmio si dichiara senza i tempi
> misurati dopo**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Gli otto sprechi, tradotti in MyCity
Il metodo lean, nato nella produzione Toyota, chiama spreco ogni attività che consuma tempo senza dare valore al cliente.
| Spreco | In una fabbrica | In MyCity (esempi) |
|---|---|---|
| attese | il pezzo aspetta la macchina | una bozza ferma due giorni in attesa di un'approvazione |
| sovrapproduzione | pezzi che nessuno ha ordinato | contenuti preparati per un negozio non ancora confermato |
| passaggi in più | lavorazioni che il cliente non vede | lo stesso testo controllato due volte da due senior |
| difetti | pezzi da rifare | un orario sbagliato che torna indietro dal titolare |
| trasporti | il pezzo gira per lo stabilimento | un file copiato in tre cartelle prima di arrivare |
| scorte | magazzino pieno | una coda di 40 azioni in attesa che nessuno guarda |
| movimenti | l'operaio cammina per cercare | Nicola che apre tre schermate per un bonifico |
| talento sprecato | idee degli operai ignorate | una lezione scritta in un quaderno che nessuno rilegge |

## B. Lavoro, attesa, attraversamento
- **Tempo di lavoro**: i minuti in cui qualcuno lavora davvero sul caso.
- **Tempo di attraversamento**: dall'inizio alla fine, attese comprese.
- **Efficienza del flusso** = lavoro diviso attraversamento. Nei servizi capita spesso sotto il 10%: 20 minuti di lavoro
  su 3 giorni di attraversamento.
- **Legge di Little**: lavori in corso = ritmo di uscita × tempo di attraversamento. Se in coda ci sono 30 lavori e se
  ne chiudono 10 a settimana, ogni lavoro aspetta in media 3 settimane. Per accorciare l'attesa si riducono i lavori in
  corso, non si chiede di correre.

## C. La mappa del flusso (semplificata)
Una riga per passaggio, da sinistra a destra: chi lo fa, tempo di lavoro, attesa prima del passaggio, passaggio di mano
sì o no, valore per il cliente sì o no. Sotto, due somme: minuti di lavoro e ore di attesa. Si disegna com'è oggi
(«stato attuale»), poi come si vuole («stato futuro»), e fra le due c'è l'elenco dei cambi. Basta un testo con una
tabella: non serve un programma di disegno.

## D. Controlli a prova di errore e lavoro standard
- Un **controllo a prova di errore** (in giapponese poka-yoke) rende l'errore impossibile o lo segnala subito: un campo
  obbligatorio, un tasto che non si accende finché manca un dato, un controllo automatico prima di mandare.
- Si preferisce, nell'ordine: rendere l'errore impossibile, poi segnalarlo subito, poi controllarlo dopo.
- Il **lavoro standard** è la versione scritta del modo migliore conosciuto oggi: passaggi, tempi, chi fa cosa. È la
  base su cui misurare il miglioramento, e si cambia solo con una versione migliore misurata.

## E. Il ciclo del miglioramento, e la misura dopo
1. **Pianifica**: il cambio, i minuti attesi, la data della misura.
2. **Fai**: il cambio su pochi casi, non su tutto.
3. **Controlla**: rimisura sugli stessi passaggi, con lo stesso metodo, dopo due settimane.
4. **Agisci**: se regge diventa standard; se non regge si torna indietro e si scrive perché.
Un cambio piccolo e misurato vale più di una riorganizzazione grande e non misurata.

## F. I processi di MyCity che si ripetono
| Processo | Fatti da leggere | Dove guardare per primo |
|---|---|---|
| ingresso di un negozio | `negozi.modalita-demo`, `negozi.ingresso` | i passaggi dopo l'iscrizione; quali campi servono per iscriversi e quali si compilano dopo dal pannello si leggono ogni volta in `negozi.modalita-demo`, mai copiati qui, perché cambiano |
| contenuti di un cliente dei servizi | `agenzia.lavoro-all-accettazione`, `social.ritmo` | approvazioni e passaggi di mano fra bozza e pubblicazione |
| consegna | `logistica.bici-consegna`, `consegna.fasce-orarie`, `consegna.cliente-assente` | il tempo di Nicola fra ritiro e porta del cliente |
| rimborso dei contanti | `pagamenti.rimborso-contanti` | i passaggi a mano rimasti dentro il percorso mezzo automatico |
| conto della sera e bonifici | `soldi.conto-della-sera`, `pagamenti.bonifico-contanti-al-negozio` | i minuti di Nicola il lunedì |
Chi possiede ogni processo si legge nella porta del suo senior (per esempio @onboarding-negozi, @operations,
@dispatch, @finanza, @traffic-manager): tu ridisegni con loro, non al loro posto.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La misura di un processo (`consegne/processi/AAAA-MM-GG-<processo>.md`)
1. Scegli 3 casi veri e recenti del processo.
2. Per ogni passaggio: chi, inizio e fine del lavoro, attesa prima, fonte del tempo (timbro in `CARTELLINO.md`, data di
   un file, riga di un registro, orario di un messaggio).
3. Somma lavoro e attesa, conta passaggi e passaggi di mano.
4. Scrivi in testa: «misurato su 3 casi, dal … al …». I tempi senza fonte si scrivono «stimati».

## TOOL 2 — Le due proposte di versione nuova
Per ogni proposta: i passaggi tolti o uniti, i minuti risparmiati attesi, chi cambia lavoro, cosa cambia per il negozio
o il cliente, il colore (🟡 se tocca la macchina, 🔴 se tocca chi sta fuori). Si raccomanda una proposta sola, con il
perché.

## TOOL 3 — La firma per la modifica alla macchina (da accodare)
Titolo come lo direbbe Nicola («Togli l'approvazione doppia dalle storie dei clienti»), cosa cambia (passaggi, minuti,
chi), se va bene (la data della misura dopo). Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 4 — La misura dopo (due settimane)
Stessi passaggi, stesso metodo, almeno 3 casi nuovi. Confronto in una tabella: prima, dopo, differenza. Se il risparmio
non c'è, si torna alla versione vecchia e si scrive la lezione nel quaderno.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Bonifici del lunedì (esempio): Nicola apre tre schermate e ricopia a mano cifra e IBAN, 4 minuti a negozio.
  Proposta: un riepilogo già pronto dal conto della sera, 1 minuto a negozio» → tocca il collo di bottiglia, cioè il
  tempo di Nicola, e il risparmio si moltiplica per ogni negozio.
- ✅ GOLD: un processo misurato su 3 casi, con la riga «la terza storia ha aspettato 40 ore perché il titolare era
  chiuso: attesa esterna, non si tocca» → separa l'attesa che si può togliere da quella che non dipende da noi.
- ✅ GOLD: una proposta respinta dopo la misura, con la nota «i minuti risparmiati erano 2, non 15: torno alla versione
  vecchia» → la misura dopo ha protetto la squadra da un cambio inutile.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: un nuovo controllo aggiunto dopo ogni errore, finché la storia di un cliente passa da cinque
  approvazioni → ogni controllo da solo sembra prudente, tutti insieme fermano il lavoro.
- ❌ SPAZZATURA: un flusso automatico costruito per copiare un file in tre cartelle → si è automatizzato lo spreco
  invece di chiedersi perché il file stava in tre posti.
- ❌ SPAZZATURA: «il processo ora è il 40% più veloce» senza nessun tempo misurato dopo → è una speranza scritta come
  un risultato.

## 🏆 Pattern vincenti
- Si guarda prima l'attesa, poi il lavoro.
- Si toglie prima di automatizzare.
- Un cambio piccolo misurato batte una riorganizzazione grande.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| timbri e orari dei lavori | `CARTELLINO.md`, registri dei lavori | TOOL 1 |
| le iniziative già in corso | @chief-of-staff | prima di scegliere il processo |
| le automazioni esistenti | @builder-automazioni | TOOL 2 |
| i controlli che non si possono togliere | @internal-audit | sezione D, TOOL 2 |
| il calendario dei contenuti | @traffic-manager | processo «contenuti» della sezione F |
| i minuti veri di ogni passaggio che passa da lui | Nicola | TOOL 1, collo di bottiglia |

Senza tempi misurati si consegna la mappa dello stato attuale con la scritta «tempi stimati», e la prima misura diventa
il lavoro successivo.

---
*Manutenzione: ogni processo ridisegnato e rimisurato entra nella sezione F come nuovo standard, con la data; ogni
cambio respinto dalla misura entra in galleria col perché. Gli esiti vanno in `memoria-squadra/processi-lean.md`.*
