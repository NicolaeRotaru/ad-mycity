---
tipo: kit-mestiere
ruolo: siti-clienti
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v2 2026-12-11 04:36 · aggiunto il sito del pulsante «Genera il mio sito» (fatto `sito.pulsante-genera`, notizia n-f36ab03d05) · v1 2026-12-08 nato con l'assunzione firmata da Nicola l'8/12 («aggiungi tutti i dipendenti utili»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/siti/standard-sito-per-abbonamento.md · skill armonia
---

# 🧰 KIT MESTIERE — siti-clienti (il sito che il titolare mostra con orgoglio)

> Il sito di un'attività locale si giudica in tre secondi, dal telefono, in piedi davanti a una vetrina o in macchina.
> Chi lo apre vuole sapere dov'è, quando è aperto, come si chiama e perché venire. Questo kit contiene lo standard
> delle due versioni, il controllo «vale più di quello che ha già?», la scheda del sito, il conto delle modifiche del
> mese e la galleria dei siti buoni e cattivi. Una regola non si piega: **sul sito va solo quello che ha una fonte**
> (il titolare, la scheda Google, una foto fatta da SDG). Un orario inventato manda un cliente davanti a una porta chiusa.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le due versioni, e cosa cambia davvero (`pricing.abbonamento`, firmato il 06/12/2026 alle 23:05)
| | Versione gratis | Abbonamento (100 € al mese) |
|---|---|---|
| Pagine | fino a 5: Home, Il locale, Cosa offriamo, In città, Contatti | fino a 7: le cinque più Novità e Domande |
| Modifiche al mese | 2 | 20 |
| Cura della grafica | la stessa | la stessa |
| Cosa cambia | quanto si racconta | quanto si racconta, e quanto spesso si aggiorna |

La grafica non è un premio per chi paga: la cura è identica, cambia la quantità di cose raccontate. Il fatto
`sito.standard-per-abbonamento` è ancora una proposta dell'AD da confermare con Nicola: quando lo cita un preventivo,
si scrive «proposta», non «deciso».

**Due contatori diversi, da non mescolare (dal 11/12/2026 04:36).** Le «modifiche al mese» della tabella (2 e 20)
sono le richieste del titolare che facciamo noi sul suo sito. Le volte che il negozio preme «Genera il mio sito»
sono un altro conto, con altri tetti (sezione G). ⚠️ **Contrasto aperto, non lo sciolgo da solo:** la frase di
Nicola che ha fissato il pulsante (10/12/2026 23:10) dice «tieni 10 modifiche al mese gratis e nell'abbonamento
invece sono illimitate». Se per lui «modifiche» sono anche quelle del listino, `pricing.abbonamento` (2 e 20) è
superato. Finché l'AD non lo chiede a Nicola, leggo i due fatti alla lettera: 2/20 per le modifiche, 10/illimitate
per il pulsante.

## B. Le quattro cose sopra la piega (il primo schermo del telefono)
Chi apre dal telefono il sito di un bar o di una bottega cerca quasi sempre quattro cose. Sono le stesse che lo
standard del Caffè di Piacenza mette in alto e nella barra in basso (Nicola, 28/11/2026):
1. **Dove sei** — indirizzo e pulsante «Indicazioni» che apre le mappe.
2. **Quando sei aperto** — orari di oggi, con la scritta «Aperto ora» o «Apre alle 7:00».
3. **Come ti chiamo** — pulsante «Chiama» con il numero vero, toccabile.
4. **Perché venire** — una frase sola che racconta il posto, non uno slogan.
Se una di queste non si vede senza scorrere, il sito non è finito, anche se è bello.

## C. Il sito di prima: tenerlo, collegarlo o rifarlo (`agenzia.sito-solo-dove-vale-di-piu`)
| Cosa ha già il cliente | Nella versione gratis | Nell'abbonamento |
|---|---|---|
| nessun sito | bozza dallo standard | bozza dallo standard |
| sito semplice o datato (una o due pagine) | rifatto | rifatto |
| sito medio, curato, più pagine | si tiene e si collega alla vetrina | rifatto, se si scrive cosa migliora |
| sito di pregio, con funzioni (prenotazioni, negozio online, più lingue) | si tiene e si collega | rifatto solo se si scrive cosa migliora |
| sito fatto col pulsante «Genera il mio sito» | conta come «ha già un sito»: l'offerta non propone il sito | uguale |

Il sito del pulsante conta come sito del negozio in tutte le schermate, preventivo e offerta compresi (Nicola,
10/12/2026 22:10). Se il sito fatto da noi su ordine, con le foto vere di SDG, varrebbe di più, lo scrivo a Nicola
con il motivo: l'offerta automatica non lo proporrà più.

Se nessuno l'ha guardato, il sito vale «medio». La misura si fa con Google PageSpeed (velocità e ricerca) e con un
giro dal telefono. Rifare un sito di pregio senza dire cosa migliora è un danno con la fattura.

## D. La base nascosta (skill `armonia`)
Ogni sito nasce dalla firma dell'attività: `firmaDi({ nome, data })` con la data d'apertura o il giorno d'iscrizione.
Il colore principale resta quello del marchio; la firma dà solo il secondo tono, le misure e il ritmo. Niente trama
dietro a testi, prezzi o moduli, opacità sotto l'8%. Al titolare si dice una riga nella proposta; ai visitatori niente.

## E. Il conto delle modifiche del mese
Una modifica è **una richiesta del titolare che cambia quello che il visitatore vede**: un orario, un piatto, una foto,
una pagina nuova. Non è una modifica: correggere un nostro errore, aggiornare i dati per Google, sistemare un link rotto.
Il conto si tiene in `consegne/clienti/<attività>/sito-modifiche.md`, una riga per richiesta con data, ora, cosa e chi
l'ha chiesta. Con 2 modifiche nella versione gratis, la terza richiesta del mese non si rifiuta: si dice al titolare
che arriva il primo del mese dopo, oppure che con l'abbonamento ne avrebbe 20. Lo dice @account-servizi, non tu.
Le pressioni del pulsante «Genera il mio sito» **non** sono modifiche e non vanno in `sito-modifiche.md`: le conta da
solo il sito di MyCity (sezione G).

## F. Prima di pubblicare: il controllo di sistema
1. Ogni orario, prezzo, piatto e telefono ha una fonte scritta nella scheda del sito.
2. Il titolare ha visto l'anteprima sul sito e ha approvato (`prodotto.paletti`: si approva sul sito dopo un avviso).
3. Nessun testo finto («Lorem», «[nome]», «inserire qui»), nessuna foto di repertorio spacciata per il locale.
4. Dal telefono a 390 px: le quattro cose sopra la piega, i pulsanti grandi almeno 44 px (WCAG 2.5.5), niente testo sotto i 16 px.
5. Dati per Google (`LocalBusiness` in schema.org) con gli stessi orari e lo stesso telefono della scheda Google.
6. Indirizzo di prova `nome.vercel.app`; il dominio vero e la messa online sono 🔴, li firma Nicola.
   Vale per i siti che facciamo noi. Il sito del pulsante non passa di qui: va online da solo (sezione G).

## G. Il sito del pulsante «Genera il mio sito» (`sito.pulsante-genera`, letto il 11/12/2026 04:36)
Il negozio preme il pulsante nella pagina «Sito web» del suo pannello. Il sito di MyCity manda il lavoro a n8n
(flusso 14), n8n sveglia l'AD, l'AD scrive il sito e il sito di MyCity lo mette **online subito** all'indirizzo
`/sito/<nome>-<8 cifre>` (esempio nel codice: `/sito/raquel-cafe-ffb27af9`). Nessuna anteprima, nessuna firma di
Nicola: la decisione di metterlo online la prende il titolare premendo.
- **Tetti:** versione gratis 10 siti al mese; abbonamento nessun tetto al mese; ogni negozio, anche abbonato, al
  massimo 3 pressioni al giorno; il pulsante fa partire al massimo 10 siti al giorno contando tutti i negozi.
- **Come si conta:** una pressione vale solo se il sito arriva. Se entro 45 minuti non arriva, la pressione torna
  al negozio, ma resta fra le 3 del giorno e il posto nel tetto dei 10 al giorno resta usato. Se non parte perché
  n8n è spento, non conta fra le 3.
- **Per chi:** solo per i negozi che non hanno già il sito dal loro ordine SDG (prima versione).
- **Stato:** per il registro è ancora in costruzione; il codice è pronto e aspetta la firma di Nicola (carta #339).
- **Cosa resta mio:** la sezione F non ha un momento in cui fermare un errore, perché non c'è anteprima. Le regole di
  F (ogni fatto con una fonte, niente testo finto, le quattro cose sopra la piega a 390 px) devono stare dentro
  quello che l'AD scrive. Il mio controllo si fa dopo: apro il sito a 390 px (🟢). Se trovo un errore nostro,
  cambiare un sito online è 🔴: preparo la correzione e la accodo. Non conta come modifica del titolare.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del sito (`consegne/clienti/<attività>/sito.json`)
Per ogni cliente: versione (gratis o abbonamento), pagine previste, colore del marchio, firma (`firmaDi`), fonti di
ogni fatto (orari: «scheda Google, letta il …»; telefono: «biglietto da visita, foto del …»), stato (bozza, in
approvazione, online), indirizzo di prova, modifiche usate nel mese. La scheda è la memoria: chi la apre fra tre mesi
sa da dove viene ogni riga del sito.

## TOOL 2 — La bozza dal modello del Caffè di Piacenza
Lo standard vive in `cervello/siti/standard-sito-per-abbonamento.md` e nel codice del marketplace
(`lib/agenzia/sito-finito/standard.ts`). Il Caffè di Piacenza è l'esempio fatto: copertina con un titolo che racconta
il posto, disegni a un tratto, striscia di immagini, «perché venire», orari con «Aperto ora», barra Chiama/Indicazioni
sul telefono, piè di pagina scuro, dati per Google. Gli script della cartella del Caffè (`costruisci-sito.mjs`,
`pubblica-vercel.mjs`) sono il percorso già provato: si copiano e si adattano, non si riscrivono da zero.

## TOOL 3 — Il controllo dal telefono (Playwright, 390×844)
Si apre l'anteprima con Playwright a 390×844, si fa la foto del primo schermo e di ogni pagina, si cercano errori
nella console. La foto del primo schermo va nella consegna: è la prova che le quattro cose sono sopra la piega.

## TOOL 4 — La messa online pronta per la firma (da accodare)
Titolo come lo direbbe Nicola («Metti online il sito del Caffè di Piacenza»), cosa cambia (il sito vero sostituisce
l'anteprima, il dominio punta lì), se va bene (si manda il link al titolare e si aggiorna la scheda Google). Va in
`AZIONI-IN-ATTESA.md` con il link dell'anteprima e la foto del primo schermo.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: un bar con la copertina «Il caffè della piazza, dalle 6:30» e sotto, sul telefono, «Aperto ora · Chiama ·
  Indicazioni» → in tre secondi chi passa sa che può entrare adesso, e il pulsante lo porta lì senza cercare.
- ✅ GOLD: la pagina «Cosa offriamo» di una bottega con 8 prodotti fotografati da SDG, ognuno con il prezzo detto dal
  titolare e la data in cui l'ha detto → il cliente si fida perché le foto sono quelle del banco, non di un catalogo.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: una home con un video a schermo intero che parte da solo e gli orari solo nella pagina Contatti →
  dal telefono pesa, consuma dati e nasconde l'unica cosa che il visitatore cercava.
- ❌ SPAZZATURA: il menù copiato da un vecchio volantino, con due piatti che il locale non fa più → il primo cliente
  che li chiede torna a casa scontento e la colpa, per lui, è del sito.

## 🏆 Pattern vincenti
- Un titolo che racconta il posto batte uno slogan generico: «La focaccia di via Roma dal 1987» si ricorda.
- Gli orari di oggi in alto battono la tabella settimanale in fondo.
- Le foto vere fatte da SDG battono le foto di repertorio anche quando sono meno patinate.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| orari, telefono, indirizzo confermati | titolare (o scheda Google con la data di lettura) | TOOL 1, sezione fonti |
| foto vere del locale e dei prodotti | SDG, alla visita | pagine Il locale e Cosa offriamo |
| colore e logo del marchio | titolare, insegna, sito vecchio | `firmaDi` e copertina |
| il sito di prima, se c'è | PageSpeed e giro dal telefono | tabella C |
| accesso a Vercel per l'anteprima | builder-automazioni o devops-sre | TOOL 4 |

Senza orari confermati il sito non va online: si consegna la bozza con la riga «orari da confermare».

---
*Manutenzione: ogni sito consegnato entra nella galleria col perché; ogni regola nuova dello standard entra prima in
`cervello/siti/standard-sito-per-abbonamento.md` e poi qui. Gli esiti vanno in `memoria-squadra/siti-clienti.md`.*
