---
tipo: collaudo
data: 2026-12-04 00:37
da: 2026-12-07
a: 2027-01-31
marchi: [mycity]
esito: da correggere
note: 7 gravi e 18 minori su 154 pezzi. Il controllo automatico è verde. Due promesse sono false oggi, l'app che suona e i contatti da scaricare. Il sito è dato sia gratis sia a pagamento. La via con una vetrina sola per otto settimane lavora contro la campagna.
---

# Collaudo della campagna «Piacenza resta accesa», versione per i titolari

> **In due righe.** La campagna per i titolari non può partire così: 7 difetti gravi su 154 pezzi, quasi tutti frasi da riscrivere.
> I due più pesanti promettono cose che il sito oggi non fa: un'app che suona e i contatti dei clienti da scaricare.

## In parole semplici
Ho collaudato da capo la campagna di MyCity che parla solo ai titolari. Sono 154 pezzi in tutto: 31 di dicembre, 120 di gennaio e 3 riserve. Il periodo va dal 7 dicembre 2026 al 31 gennaio 2027.
Il programma di controllo dà verde a tutti e tre i file. Le regole scritte, quindi, tornano: la via è buia il 7 e il 9 dicembre, ogni vetrina accesa ha la sua nota, la consegna è sempre «da 3 €».
Leggendo i testi uno per uno contro il registro dei fatti e contro il codice del sito, però, ho trovato **7 difetti gravi** e **18 minori**.
Un difetto grave è una frase che, pubblicata così, direbbe a un negoziante una cosa non vera, o gli farebbe pensare il contrario di quello che vogliamo.
Esempio: giovedì 14 gennaio un carosello dice che il sito del negozio è compreso nel 10%. Sabato 23 gennaio un altro carosello lo vende negli abbonamenti, da 100 € al mese in su.

I tre gravi più pesanti sono spiegati subito dopo questi quattro blocchi. Gli altri quattro sono nella tabella.

## Cosa cambia per te
Così com'è, la campagna non può partire il 7 dicembre: due promesse ripetute in sedici pezzi non sono vere sul sito di oggi.
Le correzioni sono quasi tutte di testo, e le ho scritte parola per parola nella tabella. Tre reel vanno rifatti con la voce nuova: quello del 7 dicembre e quelli del 15 e del 19 gennaio.
Quando sono fatte, mi richiami e ricontrollo solo le voci di questa lista.

## Cosa devi fare
- Correggere i 7 gravi, in quest'ordine: app, contatti, sito, risultati promessi, la via con una vetrina sola, il piano se Pane Quotidiano dice no, il reel del lancio.
- Far decidere a Nicola tre cose che nessun documento fissa:
   - L'app e lo scarico dei contatti: si costruiscono prima del 7 dicembre, oppure si tolgono dai pezzi.
   - Il paragone «le piattaforme di consegna prendono dal 15 al 30%»: si può pubblicare o no.
   - La storia delle 21:00 e i tre post del mercoledì: si aggiungono al ritmo deciso, o prendono il posto di pezzi esistenti.
- Rifare le tre voci dopo le correzioni dei testi.

## Cosa non ho verificato
- **Il sito vero.** Ho letto la copia del codice ferma al 3 dicembre alle 22:22. Se l'app o lo scarico dei contatti sono stati accesi dopo, i due difetti più pesanti cadono.
- **I reel montati.** Ho misurato le voci e le durate scritte, ma non ho guardato i video finiti.
- **Le foto e i video fatti con l'AI.** Non sono ancora generati. Ho letto solo le istruzioni che li descrivono.
- **Le date esterne.** Il giorno in cui si spengono le luci di Natale e l'inizio dei saldi vanno confermati col Comune e con la Regione.
- **Il parere legale sul paragone col 15-30%** e il regime dell'IVA sul 10%.

## I tre difetti più gravi
1. **«Una sola app, che suona quando arriva un ordine» non è vera oggi.** Sul sito l'app da installare è spenta. L'avviso di un ordine nuovo arriva come notifica del browser, solo a chi l'ha attivata, fino a 5 minuti dopo, più una email. La frase compare in 10 pezzi, dal carosello dell'8 dicembre al reel del 19 gennaio. Il reel del 19 parla solo di questo.
2. **«I contatti li scarichi quando vuoi» non è vera oggi.** Nella pagina clienti il negoziante vede nome, quanto ha speso, quanti ordini e l'ultimo ordine. Non vede telefono né email, e non c'è nessun tasto per scaricarli. La frase compare in 6 pezzi, e il 18 gennaio è il titolo del carosello. Un titolare diffidente lo verifica il primo giorno, e da lì non crede più al resto.
3. **La via con una vetrina sola, ripetuta per otto settimane, dice «non entra nessuno».** Il contatore esce sei mercoledì, dal 16 dicembre al 27 gennaio. Se resta a 1, il negoziante vede ogni settimana la stessa vetrina: quella di Pane Quotidiano, che era su MyCity già da agosto. Il finale del 28 gennaio dice «la via che abbiamo acceso insieme», e lo sponsorizziamo con 4 €.

---

## Dettagli tecnici

### 1. Difetti gravi (7)

| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| G1 | `mc-2026-12-08-campagna` slide 7 e `testo_tiktok`; `mc-2026-12-15-storia-4`; `mc-2027-01-09-feed` slide 1, didascalia, tiktok; `mc-2027-01-09-storia-3`; `mc-2027-01-15-feed` scena 3 (voce, testo), didascalia, tiktok; `mc-2027-01-15-storia-3`; `mc-2027-01-19-feed` scene 1-3, didascalia, tiktok; `mc-2027-01-19-storia-1`, `-2`, `-3`. In più CAMPAGNA.md. | grave | Testo: «Un'altra app da imparare? No: una sola, che suona quando arriva un ordine.» Codice: `APP_INSTALLABILE_ACCESA = false` (`lib/funzioni-al-lancio.ts:125`), quindi niente manifest (`app/layout.tsx:136`). La notifica del nuovo ordine parte solo dal cron `app/api/cron/send-push/route.ts`, fino a 5 minuti dopo; `mandaSubitoLaPushDelNuovoOrdine` esiste ma nessuna route la chiama. La notifica va attivata a mano in `app/seller/profile` (`PushNotificationOptIn`). C'è poi l'email «Nuovo ordine» (`lib/email/templates.ts`). Il registro (`lancio.criterio`) elenca «app installabile» fra le funzioni spente. Il 9 gennaio una nota `da_confermare` chiede di «verificare che l'app sia quella pronta prima di dirlo»: la verifica dice di no, ma il testo resta. | Testo: «Niente app da installare. Quando arriva un ordine, ti arriva un avviso sul telefono e una email.» Il reel del 19 va ripensato su un altro angolo, per esempio «Ti avvisiamo noi: sul telefono e per email». Rifare le voci del 15 e del 19 gennaio. In alternativa Nicola fa accendere l'app e la notifica immediata prima del 7 dicembre. |
| G2 | `mc-2026-12-08-campagna` slide 6; `mc-2026-12-14-storia-4`; `mc-2027-01-03-feed` slide 5; `mc-2027-01-18-feed` slide 3, didascalia, tiktok; `mc-2027-01-18-storia-3`; `mc-2027-01-25-feed` slide 5. | grave | Testi: «Tuoi. Vedi chi ti compra, e i contatti li scarichi quando vuoi.», «Li scarichi quando vuoi.», «I contatti dei clienti li scarichi quando vuoi.» Codice: `app/seller/customers/clienti.ts`, `CustomerRow = { userId, fullName, totalSpent, ordersCount, lastOrderAt, lastOrderId, firstOrderAt }`. Niente email, niente telefono. In `app/seller` l'unico CSV è l'import dei prodotti. CAMPAGNA.md stessa chiede a Nicola di verificarlo. Il paletto 2 di `prodotto.paletti` dice «visibili ed esportabili»: è una promessa del prodotto, non ancora una funzione. | Testo: «I clienti restano tuoi: vedi chi ti compra, quanto spende e l'ultimo ordine.» Il 18 gennaio la slide 3 diventa «Ogni ordine porta il nome di chi l'ha fatto. Lo vedi tu, non lo vendiamo a nessuno.» Oppure si costruisce lo scarico prima della pubblicazione. |
| G3 | `mc-2026-12-07-campagna` didascalia; `mc-2027-01-24-feed` scena 3, didascalia, tiktok; `mc-2027-01-24-storia-3`; `mc-2027-01-14-feed` slide 5; `mc-2027-01-18-feed` slide 5. Da ammorbidire anche `mc-2027-01-09-feed` slide 1 e `mc-2027-01-03-feed` slide 4. | grave | «I tuoi clienti ordinano dal telefono, anche la sera», «I clienti ordinano lo stesso.», «Dopo la chiusura i clienti ordinano», «Chi cerca a Piacenza dove ordinare trova anche il tuo negozio.» Gli ordini consegnati finora sono 0: sono frasi su cosa succede, non su cosa si può fare. «Trova anche il tuo negozio» promette un traffico che oggi non c'è. Il 3 gennaio «Ordina dal telefono, a qualunque ora» parla al cliente dentro un pezzo per il titolare. | Passare dal fatto alla possibilità: «I tuoi clienti possono ordinare dal telefono, anche la sera.» · «A negozio chiuso, i clienti possono ordinare lo stesso.» · «Il tuo negozio compare sul sito dove i piacentini possono ordinare.» Il 3 gennaio: «I tuoi clienti possono ordinare dal telefono, a qualunque ora.» |
| G4 | `mc-2027-01-14-feed` slide 2; `mc-2027-01-12-feed` scena 4; `mc-2026-12-19-storia-4`. Contro `mc-2027-01-23-feed` slide 2 e didascalia. | grave | Il 14: «Il sito del negozio, preparato da noi coi tuoi prodotti.», dentro il 10%. Il 23: «Foto e video, social, sito e scheda Google» negli abbonamenti da 100-300 € al mese. Lo stesso titolare legge «sito incluso» e nove giorni dopo «sito a pagamento». Il 12 «Dentro c'è tutto» e il 19 dicembre «con tutto dentro» allargano la promessa. | Il 14: «La tua pagina su MyCity, preparata da noi coi tuoi prodotti.» «Sito» resta solo negli abbonamenti. Il 12 e il 19: «Dentro: la pagina, la cassa, la consegna, i clienti nuovi.» |
| G5 | Il contatore: `mc-2026-12-16-campagna`, `-12-23-`, `-12-30-`; `mc-2027-01-13-feed`, `-20-feed`, `-27-feed`. Il reel `mc-2027-01-07-feed` (sponsorizzato, 15 €). Il finale `mc-2027-01-28-feed` (sponsorizzato, 4 €). | grave | Il generatore ha `N = 1` e `NOMI = ['Pane Quotidiano']`. Se nessun altro entra, sei pezzi di fila mostrano la stessa vetrina, e per un titolare diffidente una via vuota è la prova che non conviene. Il 28 gennaio «La via che abbiamo acceso insieme»: con N = 1 «insieme» vuol dire solo Pane Quotidiano, già su MyCity da agosto. PIANO-PUBBLICITA.md lo sponsorizza perché «mostra i colleghi che sono già entrati». | Il post del mercoledì esce solo se N è cresciuto. Se no, al suo posto una domanda frequente. Il 28 gennaio con N ≤ 1: testo «La prima vetrina è accesa. La seconda può essere la tua.», senza sponsorizzazione. Il 7 gennaio scena 3 con N ≤ 1: voce «Questa è la via di MyCity. La prima vetrina è accesa: la prossima può essere la tua.» |
| G6 | `mc-2027-01-06-feed` scena 3; `mc-2027-01-07-storia-2`; `mc-2027-01-28-storia-2`. | grave | Se Pane Quotidiano non dà il consenso, N scende a 0. Il generatore cambia i reel e i post, ma lascia questi testi: «Restano accese le vetrine di MyCity.», «la via di MyCity, ancora accesa», «Il 7 dicembre la via era buia. Oggi non più.» A via buia direbbero il falso. La card #294 non li elenca. | Una seconda versione per N = 0, scritta in `da_confermare`. Per esempio: «La via di MyCity è ancora buia: la prima vetrina può essere la tua.» Il 28: «Il 7 dicembre la via era buia. La prima vetrina può accenderla un negozio come il tuo.» Aggiungere i tre pezzi alla card #294. |
| G7 | `mc-2026-12-07-campagna`, il reel del lancio (sponsorizzato, 21 €). | grave | Scena 1, testo e voce: «Piacenza ha acceso le luci di Natale.» Nei primi 1,5 secondi non c'è il titolare e non c'è tensione: un negoziante di 55 anni scorre oltre. Le scene 5-7 dicono quanto costa, chi fa il lavoro e di chi sono i clienti. Il guadagno, cioè «i clienti possono ordinare anche a negozio chiuso», c'è solo nella didascalia. | Scena 1: testo «Il 6 gennaio queste luci si spengono.», sotto «Per chi ha un negozio a Piacenza». Scena 4: voce «Questa è la via di MyCity: qui si ordina dal telefono, anche a negozio chiuso.»; testo «Questa è la via di MyCity.»; sotto «Qui si ordina anche a negozio chiuso.» Rifare la voce. |

### 2. Difetti minori (18)

| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| M1 | Tutte le `mc-2026-12-*-storia-4` (26), più `mc-2026-12-16/23/30-campagna`. | minore | `social.ritmo` dice «2-3 storie e un contenuto nel feed». Il calendario base di dicembre ne ha già 3 al giorno più un feed. La campagna aggiunge una quarta storia alle 21:00, mezz'ora dopo la terza del base, e un secondo post il mercoledì. | Far prendere alla storia 4 il posto della storia 3 del base, e al post del mercoledì il posto del feed del giorno. Oppure chiedere l'ok di Nicola per 4 storie. |
| M2 | Calendario base `calendario-30-giorni.json`, stesso profilo, stessi giorni. | minore | Contiene «3 € per tutto il carrello» in più pezzi. La campagna dice giusto «da 3 €» (`consegna.promessa`: +1 € per ogni negozio in più, +1 € sotto i 10 €). Sullo stesso profilo le due cose si contraddicono. | Correggere il base in «da 3 €», o togliere quei pezzi nei giorni della campagna. |
| M3 | `mc-2026-12-08-campagna` slide 2. | minore | A dicembre non si dice mai che il 10% vale «anche sui clienti che avevi già» (`pricing.commissione`). Gennaio lo dice il 12, il 14 e il 18. Chi entra a dicembre lo scopre dopo. | Slide 2, sotto: «Su tutto quello che passa da MyCity, anche dai clienti che avevi già.» |
| M4 | `mc-2027-01-22-storia-1`; `mc-2027-01-25-feed` didascalia. | minore | «Quando arrivano i soldi? Ogni lunedì, con un bonifico.» Manca «per le consegne della settimana prima», come nel fatto `pagamenti.bonifico-contanti-al-negozio`. | «Ogni lunedì, con un bonifico, per le consegne della settimana prima.» Aggiungere «per ora»: la regola cambia quando si accendono i pagamenti con carta. |
| M5 | `mc-2027-01-22-feed` slide 4. | minore | «Il 10% su quello che vendi tramite MyCity. Nient'altro.» In `pricing.commissione` la formula sull'IVA è sospesa finché non risponde il commercialista. | Togliere «Nient'altro», o tenerlo con una nota `da_confermare` sull'IVA. |
| M6 | `mc-2026-12-08-campagna`; `mc-2026-12-19-storia-4`; `mc-2027-01-12-feed` e le sue tre storie; `mc-2027-01-14-feed` e le sue tre storie. | minore | L'unica fonte del 15-30% è il riassunto della ricerca (CONTESTO_BUSINESS.md riga 38). «Le grandi piattaforme» è pubblicità comparativa. | Nota `da_confermare`: serve l'ok di Nicola, e una fonte pubblica citabile. |
| M7 | `mc-2026-12-08-campagna` (13:00); `mc-2027-01-06-storia-1`, `-2`; `mc-2027-01-03-feed` slide 1; `mc-2027-01-02-feed` scena 1. | minore | L'8 dicembre è l'Immacolata: alle 13:00 il titolare è al banco, col negozio pieno. Il 6 gennaio, Epifania: «Il tuo negozio resta aperto». Il 3 gennaio «Dopo le feste in negozio si respira» cade nel primo weekend dei saldi. Il 2 gennaio «Gennaio arriva.» è già gennaio. | Carosello dell'8 alle 20:30 o il 9 alle 13:00. Il 6: «Domani si riparte.» Il 3: «Dopo le feste arriva gennaio.» Il 2: «Gennaio è arrivato.» |
| M8 | `mc-2026-12-13-storia-4`; `mc-2027-01-09-storia-2`; `mc-2026-12-20-storia-4` e `mc-2027-01-02-storia-2`. | minore | Il 13 dicembre, «Un cliente ti ha mai chiesto di portargli la spesa a casa?», ha solo «Sì, spesso» e «Ogni tanto»: manca il no. Il 9 gennaio, «Il sabato lavori più di tutti?», ha «Sì» e «Più la domenica», che vale per pochi negozi. Il 20 dicembre e il 2 gennaio fanno la stessa domanda su gennaio, con le stesse due risposte. | Aggiungere «Mai». Il 9: «Sì» e «No, un altro giorno». Il 2 gennaio, una domanda nuova; quella del 29 gennaio, «Com'è andato il tuo gennaio?», va bene come chiusura. |
| M9 | `mc-2027-01-02-feed` scena 4 (4,36 s di voce contro 4,0 scritti); `mc-2027-01-07-feed` scena 3 (4,52 contro 4,5); `mc-2027-01-15-feed` scena 1 (2,72 contro 2,5); `mc-2027-01-21-feed` scena 1 (2,14 contro 2,0). Il reel del 7 dicembre. | minore | Il motore allunga la scena a voce + 0,3 s (`motore.js`, circa riga 381), quindi niente viene tagliato, ma le durate scritte sono sbagliate. Il reel del 7 dicembre dura circa 26,7 s (voci 24,3 + 8 × 0,3), non i «28 secondi» scritti in CAMPAGNA.md, PIANO-PUBBLICITA.md e nelle card. | Allineare le durate scritte alle voci. Scrivere «27 secondi» nei tre documenti. |
| M10 | `mc-2026-12-11-storia-4`; `mc-2027-01-17-storia-3`. | minore | 15 parole contando gli spazi, cioè al limite. Diventano 16 se si separano gli apostrofi. | Togliere una parola a ciascuna. |
| M11 | CAMPAGNA.md; card #293 e #294. | minore | CAMPAGNA dice che il rilancio del 7 gennaio esce «la mattina dopo»; il calendario ha `mc-2027-01-07-feed` alle 13:00. La lista dei pezzi da rifare in CAMPAGNA ha solo dicembre: mancano `01-06-feed`, `01-06-storia-3`, `01-07-feed`, `01-07-storia-3`, i feed e le storie 2 del 13, 20 e 27, `01-28-feed`, `01-28-storia-2`. La card #294 non nomina il reel del 6 gennaio. La card #293 conta solo dicembre (9 foto, 5 clip). Gennaio ne chiede altre 90 e 36. | Mettere CAMPAGNA alle 13:00 o spostare il reel alle 7:30. Completare la lista. Aggiungere il 6/1 alla #294 e il conto di gennaio alla #293. |
| M12 | `foto_ai` e `video_ai` di gennaio. | minore | 90 foto da 24 descrizioni diverse: quella della porta a vetri torna 12 volte. 36 clip da 14 descrizioni. | Variare le descrizioni: almeno una ogni tre pezzi. |
| M13 | `mc-2026-12-16-storia-4`, `-23-`, `-30-`. | minore | Mostrano il nome di Pane Quotidiano con la sola nota generica «via.nomi = i loro nomi, solo col consenso scritto». I post dello stesso giorno hanno anche la nota che lega il nome al sì del titolare di Pane Quotidiano. | Copiare nelle tre storie la nota sul consenso di Pane Quotidiano dei post. |
| M14 | `gennaio-riserve.json`, i 3 `testo_tiktok`. | minore | «I negozi… entrati finora. Il prossimo sei tu?» stona con una via buia: non ci sono negozi entrati. | «La via è ancora buia. La prima vetrina può essere la tua.» |
| M15 | `mc-2027-01-06-feed` scena 3. | minore | «Restano accese le vetrine» al plurale con N = 1. | Far cambiare il testo al generatore: «Resta accesa la vetrina di MyCity.» |
| M16 | `mc-2026-12-10-storia-4`. | minore | «La prima vetrina accesa è Pane Quotidiano. Benvenuto su MyCity!» Pane Quotidiano è su MyCity da agosto: il benvenuto suona falso a chi lo sa. | «La prima vetrina accesa è Pane Quotidiano.» |
| M17 | `mc-2026-12-31-storia-4` (21:00). | minore | La sera di Capodanno si chiede di scrivere ENTRO. Il titolare è a cena, e il tono sembra da agenzia. | Un augurio senza richiesta: «Buon anno da MyCity. Ci sentiamo a gennaio.» |
| M18 | CAMPAGNA.md, la tabella delle cinque domande. | minore | Alla domanda «si vede in cassa entro 2-4 settimane?» la risposta gira intorno alla domanda. | Rispondere chiaro: «Non lo promettiamo. Il primo ordine dipende dai clienti del negozio.» |

### 3. Cosa regge (controllato e passato)
- **Parole vietate:** non c'è mai «zero commissioni», «tecnologia», «AI», «concorso» o «nomina».
- **Consegna:** sempre «da 3 €». Dove si parla di distanza, sempre «fino a 5 km».
- **Nomi di negozi:** solo Pane Quotidiano.
- **La via:** a 0 il 7 e il 9 dicembre. Ogni vetrina accesa ha la nota CONTA.
- **Abbonamenti del 23 e del 26 gennaio:** prezzi giusti (Base 100, Business 200, Premium 300 € al mese; primo mese 50, 100, 150 €; nessun vincolo; disdetta con 30 giorni). Sono presentati come scelta a parte: «Stare su MyCity non li richiede», «Stare su MyCity è gratis».
- **Coerenza con dicembre:** il 28 gennaio («Il 7 dicembre la via era buia») torna col reel del 7 dicembre, finché N ≥ 1.
- **Il 10% su tutto:** a gennaio, il 12, il 14 e il 18 dicono chiaro «anche sui clienti che avevi già».
- **Le date d'esempio del bonifico** (`mc-2027-01-22-feed` slide 3) sono giuste.
- **Gli orari:** 13:00 è la pausa pranzo, 20:30 e 21:00 sono dopo la chiusura. Vanno bene per chi sta 10-12 ore al banco, tranne i casi di M7 e M17.
- **Le voci:** tutti i testi in `durate.json` coincidono con le righe `voce` del calendario.
- **Il budget:** 21 + 15 + 10 + 15 + 20 + 4 + 15 = 100 €, e i giorni della settimana sono giusti.
- **Le card:** la #292 conta giusto (31 pezzi, 26 storie, 9 reel di gennaio). La #293 conta giusto dicembre (9 foto, 5 clip).
- **Le descrizioni delle foto** sono pulite: nessuna chiede nomi o insegne di negozi veri.

### 4. Il programma di controllo
Tre giri, tutti verdi (uscita 0), dalla cartella `creativi/studio-social`:

```
node controlla-calendario.mjs ../../consegne/social/mycity/calendario-campagna-dicembre-2026.json --aggiunta
  -> VERDE · 31 voci · 26 giorni · 1 reel con voce
node controlla-calendario.mjs ../../consegne/social/mycity/calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --campagna mycity-2027-01
  -> VERDE · 120 voci · 30 giorni · 9 reel con voce
node controlla-calendario.mjs ../../consegne/social/mycity/gennaio-riserve.json --da 2027-01-02 --a 2027-01-31 --campagna mycity-2027-01 --riserve
  -> VERDE · 3 voci
```

Il programma non vede nessuno dei 7 gravi: controlla la forma (parole, orari, note, numero di pezzi), non se una frase è vera sul sito.

### 5. Le prove nel codice
Copia in sola lettura del marketplace, commit `aa6954b` del 2026-12-03 22:22.
- `lib/funzioni-al-lancio.ts:125`, cioè `export const APP_INSTALLABILE_ACCESA: boolean = false;`
- `app/layout.tsx:136`, cioè `const MANIFEST = APP_INSTALLABILE_ACCESA ? { manifest: '/manifest.json' } : null;`
- `app/api/cron/send-push/route.ts`: la notifica del nuovo ordine parte solo dal cron, fino a 5 minuti dopo.
- `components/PushNotificationOptIn.tsx`: usato in `app/seller/profile/page.tsx`. La notifica va attivata a mano.
- `app/seller/customers/clienti.ts`: `CustomerRow` senza email e senza telefono. In `app/seller` non c'è nessuno scarico CSV dei clienti.
- `creativi/studio-social/motore.js`, circa riga 381: `const d = dv ? Math.max(1.4, dv + 0.3) : Math.max(1.6, Number(sc.durata) || 2.5);`

### 6. Cosa non ho potuto verificare
- Se il sito pubblicato è più avanti della copia `aa6954b`.
- Se la notifica del browser si registra anche senza il manifest.
- I nomi dei gruppi di titolari su Meta e quanto costa un messaggio.
- Il giorno in cui si spengono le luci di Natale e l'inizio dei saldi 2027: vanno confermati col Comune e con la Regione.
- Il regime dell'IVA sul 10%.
- Le foto e le clip generate, e i reel montati.
- Il parere legale sulla pubblicità comparativa.

File collaudati: `consegne/social/mycity/calendario-campagna-dicembre-2026.json`, `consegne/social/mycity/calendario-gennaio-2027.json`, `consegne/social/mycity/gennaio-riserve.json`, `consegne/social/campagne/2027-01-piacenza-accesa/CAMPAGNA.md`, `consegne/social/campagne/2027-01-piacenza-accesa/PIANO-PUBBLICITA.md`, le voci in `creativi/studio-social/voci/mc-2026-12-07-campagna/` e `mc-2027-01-{02,04,07,12,15,19,21,28,31}-feed/`, le card #292, #293, #294 e #296 in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`. Non ho corretto niente.
