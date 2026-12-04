---
tipo: collaudo
data: 2026-12-04 01:24
da: 2026-12-07
a: 2027-01-31
marchi: [mycity]
esito: da correggere
note: Secondo ricontrollo del 4/12 alle 01:24. Chiusi tutti gli 11 difetti delle 01:10, e il freno sul nome dei negozi funziona. Aperti 2. Un grave sul cambio delle vetrine accese: il numero è copiato in due file e 7 pezzi col nome non hanno un passo per rimontarli. Un minore di forma, un pronome senza il suo nome.
---

# Collaudo della campagna «Piacenza resta accesa», versione per i titolari

> **In due righe.** Le undici correzioni tengono, e il nome della prima vetrina viene sempre dalla lista dei negozi che hanno detto sì.
> Resta un grave nel piano B: se Pane Quotidiano dice no, nessuna istruzione dice di rifare i pezzi già montati col suo nome.

## In parole semplici
Ho ricontrollato le correzioni agli 11 difetti del ricontrollo di prima. Non mi sono fidato dell'elenco: ho rifatto girare i due programmi che scrivono i calendari, in quattro casi.
Il primo caso è oggi. Nel secondo Pane Quotidiano dice no, nel terzo dice no ed entra un'altra bottega. Nel quarto le vetrine accese sono due.
I file di oggi tornano identici a quelli salvati, e il controllo automatico è verde in tutti e quattro i casi.
Il nome di un negozio che non ha detto sì ora ferma i programmi: l'ho messo apposta in un testo, e si sono fermati tutti e due.
Gli 11 difetti sono chiusi. Resta però **1 grave**, che al ricontrollo di prima mi era sfuggito, e c'è **1 minore** nuovo.

Il grave è nel piano B, cioè in cosa si fa se Pane Quotidiano dice no.
Esempio: prima del 7 dicembre si montano tutti i video, anche quelli di gennaio, con la vetrina di Pane Quotidiano accesa e il suo nome sulla tenda. Mercoledì 9 dicembre Pane Quotidiano dice no.
La card scrive «cambio un numero nel programma». Ma il numero sta in due programmi, uno per dicembre e uno per gennaio, e nessuna istruzione dice di rimontare i sette pezzi già fatti. Giovedì 10 uscirebbe la storia col suo nome.

## Cosa cambia per te
Le frasi sono giuste in tutti e quattro i casi. Il rischio sta in un passaggio fatto a mano, il giorno in cui arriva la risposta di Pane Quotidiano.
Si chiude con poco: il numero delle vetrine in un posto solo, letto da tutti e due i programmi, e l'elenco scritto dei sette pezzi da rimontare. In alternativa, quei sette pezzi si montano solo dopo la risposta.

## Cosa devi fare
- Far chiudere il grave entro martedì 8 dicembre, prima della risposta di Pane Quotidiano.
- Correggere il minore, un pronome che non si capisce a chi va: è spiegato più sotto.
- La prova dell'avviso su un iPhone vero resta tua: è già scritta nella card della campagna.

## Cosa non ho verificato
- **Il sito pubblicato.** Ho letto la copia del codice ferma al 3 dicembre alle 22:22.
- **Le voci rifatte del 15 e del 19 gennaio.** I testi e le durate tornano coi file, ma non le ho ascoltate.
- **Il nome sulla tenda.** L'ho letto nei campi del calendario. I video non sono ancora montati, quindi non l'ho visto in un'immagine.
- **Gli ordini consegnati finora, cioè 0.** È un dato del database, e non l'ho interrogato.
- **Il controllo della coerenza dei fatti.** Non l'ho rifatto girare, perché scrive un file di stato.

## Secondo ricontrollo
**Cosa è chiuso.**
- Il nome della prima vetrina viene sempre dalla lista, anche nella nota sul consenso. Con un'altra bottega al posto di Pane Quotidiano, il suo nome non compare più in nessun testo pubblico.
- Il post della via del 23 dicembre prende il posto del pezzo vero di quel giorno.
- Il bonifico dice «delle consegne della settimana prima».
- Nessun pezzo promette più l'avviso sul telefono: dicono che l'email si legge anche dal telefono.
- I pezzi dicono che l'ordine va accettato dal sito.
- I «clienti nuovi» non sono più dentro il 10%, e la voce del 15 gennaio dice «il cliente può ordinare».
- Con la via a 0, i post della via di dicembre non si scrivono.
- La storia del 10 dicembre non manda più al benvenuto del calendario base.
- Le storie ripetute sono riscritte, e il 27 gennaio dice «i prezzi li decidi tu».

**Il grave: il piano B si ferma ai testi.**
- Il numero e i nomi delle vetrine sono scritti in tutti e due i programmi. Il documento della campagna dice di cambiarli «in cima al generatore del mese», la card «un numero nel programma».
- Se si cambia solo dicembre, gennaio resta con Pane Quotidiano. Il controllo del nome non può accorgersene, perché per gennaio Pane Quotidiano è ancora nella lista.
- Sette pezzi disegnano la via col suo nome sulla tenda: la storia del 10 dicembre, il reel e una storia del 6 gennaio, il reel e una storia del 7 gennaio, il reel e una storia del 28 gennaio. Il reel del 7 è sponsorizzato.
- I video si montano prima del 7 dicembre, e la risposta arriva il 9: per quei sette pezzi manca il passo «rimontali».
- Il piano B rifà le voci del 7 e del 28 gennaio con lo strumento vecchio. Le altre voci di quei reel le rifà la sessione nuova, con uno strumento diverso. Nello stesso reel ci sarebbero due voci.

**Il minore.** Tre pezzi dicono «lo accetti» senza nominare l'ordine: la storia del 27 dicembre, la didascalia del 9 gennaio, la scena 4 e la didascalia del 24 gennaio. Il 27 dicembre si legge «un cliente può ordinare: tu lo accetti», cioè accetti il cliente.

**Due osservazioni, non difetti.**
- La storia del 22 gennaio dice «Il cliente paga in contanti alla consegna». È vero al lancio. Se prima del 22 si accende la carta, va cambiata.
- Nel caso dell'altra bottega, le note interne per chi pubblica nominano ancora Pane Quotidiano. Non si vedono, ma confondono chi pubblica.

---

## Dettagli tecnici

### 00. Secondo ricontrollo del 2026-12-04 01:24

Commit ricontrollato: `f14a54d6c` («Campagna per i negozianti: corretti gli errori del ricontrollo»), confrontato con `f0219f65b`.

#### 00.1 Come ho ricontrollato
- **Generatori rifatti girare** su copie con l'uscita in una cartella a parte. Con `N = 1` e Pane Quotidiano ridanno i 4 file del deposito identici (`cmp`).
- **Quattro scenari:**
  - `N = 1`, Pane Quotidiano: 753 righe di testo pubblico;
  - `N = 0`: 729 righe, 0 post della via di dicembre, 0 riserve;
  - `N = 1`, `NOMI = ['Bottega Prova']`: «Pane Quotidiano» compare 0 volte nei testi pubblici, «Bottega Prova» 14;
  - `N = 2`: torna «Il 7 dicembre questa via era buia… La via che abbiamo acceso insieme».
- **Prova del freno sul nome:** in una copia ho scritto a mano «Pane Quotidiano» in `UNA` con `NOMI = ['Bottega Prova']`. Tutti e due i generatori si fermano con `AssertionError: nome di un negozio che non è fra le vetrine accese: Pane Quotidiano` (righe 315 e 859).
- **Controllo automatico:** uscita 0 sui 4 file del deposito (28, 3, 120 e 3 voci). Uscita 0 anche sulle uscite di `N = 0`, `Bottega Prova` e `N = 2`.
- **Sostituzioni:**
  - `dicembre-via-se-cresce.json` sostituisce `mc-2026-12-16-feed`, `mc-2026-12-23-virale` e `mc-2026-12-30-feed`, che esistono nel base;
  - le 28 voci di dicembre hanno tutte un `sostituisce` esistente;
  - le 3 riserve di gennaio sostituiscono id esistenti.
- **Voci:** nei 10 reel con voce tornano `durate.json`, i testi del calendario, il numero di mp3 e la durata vera (`ffprobe`). Nessuna voce supera la sua scena. Il 15/1 dura circa 20,2 s, il 19/1 circa 20,1 s.
- **Storie:** nessuna supera 15 parole, nemmeno separando gli apostrofi. Due sono a 15: `mc-2026-12-07-storia-4` e `mc-2027-01-27-storia-3`. Nessuna storia è uguale a un'altra.
- **Fatti nuovi:** `F_ACCETTA` è vero sul codice. L'email dice «Accettalo o rifiutalo appena puoi» (`lib/email/templates.ts`, `newOrderSellerTemplate`). L'ordine non accettato si annulla a fascia passata (`lib/ordini/scadenza-accettazione.ts`). `MINUTI_PER_CONFERMARE_LA_VELOCE = 10`. Che l'email si legga anche dal telefono è vero per chi ha la posta sul telefono, e non promette altro.
- **Documenti:** `si-capisce` è verde su CAMPAGNA.md. Le card #292 e #294 sono coerenti coi calendari.

#### 00.2 Lo stato degli 11 difetti del primo ricontrollo
| Difetto | Stato | Prova |
|---|---|---|
| R1 nome fisso | chiuso | `UNA`, `corpo`, la storia del 10/12, la didascalia del 28/1 e `CONSENSO_PQ` usano `NOMI[0]`. C'è il freno su `NOMI_NOTI - NOMI[:N]`, provato. |
| R2 sostituzione del 23/12 | chiuso | `mc-2026-12-23-virale`, letto dal base. |
| R3 bonifico | chiuso | «col bonifico delle consegne della settimana prima» nella storia del 23/12 e nel TikTok del 22/1. Il 22/1 la storia 1 dice «Il lunedì dopo ti facciamo il bonifico». |
| R4 avviso su iPhone | chiuso | Niente più «avviso sul telefono»; la frase è fra le parole vietate. La prova su iPhone è nella card #292. |
| R5 l'ordine va accettato | chiuso | 15/1 scene 3-4, didascalia, TikTok, storia 3; 24/1; 27/12; 9/1; 17/1. Resta un difetto di forma: S2. |
| R6 clienti nuovi | chiuso | Tolti da didascalia e TikTok del 14/1. |
| R7 «il cliente ordina» | chiuso | La voce del 15/1 dice «può ordinare»; la frase è fra le parole vietate. |
| R8 via di dicembre con `N = 0` | chiuso | Con `N = 0` non si scrive: il file contiene `[]`. |
| R9 calendario base | chiuso per la campagna | La storia del 10/12 ha l'adesivo «Vuoi accendere la tua?». Il benvenuto e «3 € per tutto il carrello» restano in `calendario-30-giorni.json`, che è dell'altra sessione. |
| R10 ripetizioni | chiuso | Le storie 1 del 21/1 e del 22/1 sono riscritte; il 6/1 la storia 1 ha l'adesivo «La tua domanda su MyCity». |
| R11 «li metti tu» | chiuso | «li decidi tu» su slide, didascalia e storia del 27/1. |

#### 00.3 Difetti (2: 1 grave, 1 minore)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| S1 | I pezzi che disegnano la via col nome: `mc-2026-12-10-storia-4`, `mc-2027-01-06-feed`, `mc-2027-01-06-storia-3`, `mc-2027-01-07-feed` (sponsorizzato), `mc-2027-01-07-storia-3`, `mc-2027-01-28-feed`, `mc-2027-01-28-storia-2`. La procedura in CAMPAGNA.md (righe 204 e 216) e la card #294. | grave | `N` e `NOMI` stanno in due copie, `pezzi-dicembre-mycity.py:38-39` e `pezzi-gennaio-titolari.py:39-40`. CAMPAGNA.md:216 dice «cambia `N` e `NOMI` in cima al generatore del mese»; la card #294 dice «cambio un numero nel programma». Con dicembre a 0 e gennaio a 1, i pezzi di gennaio portano ancora `via.nomi = ['Pane Quotidiano']`. Il freno di R1 non scatta, perché nel generatore di gennaio Pane Quotidiano sta ancora in `NOMI[:N]`. I video si montano prima del 7/12 (card #292) e la risposta arriva entro il 9/12 (card #294). La procedura con `N = 0` (CAMPAGNA.md:204) rifà le voci, ma non dice di rimontare i 7 pezzi. In più rilancia `genera-voce-kokoro.py`, mentre CAMPAGNA.md:219 dice che la sessione nuova rifà tutte le voci con `vast-genera.mjs --voce-motore qwen3`: nello stesso reel ci sarebbero due voci. Questo difetto c'era già al primo ricontrollo e mi era sfuggito. | ① `N` e `NOMI` in un file solo, per esempio `via-vetrine.json`, letto da tutti e due i generatori, oppure un `assert` che le due copie siano uguali. ② In CAMPAGNA.md e nella card #294, l'elenco dei 7 pezzi da rimontare con `node rendi.mjs --id …` quando cambia `N`, e lo stesso motore di voce del resto del reel. ③ In alternativa, `rimonta-tutto.sh` lascia fuori quei 7 pezzi finché Pane Quotidiano non ha risposto. Riprova: cambiare `N` solo in un generatore deve fermare l'altro. |
| S2 | `mc-2026-12-27-storia-4`; `mc-2027-01-09-feed` didascalia; `mc-2027-01-24-feed` scena 4 e didascalia | minore | «Un cliente può ordinare la sera: tu lo accetti» si legge «accetti il cliente». Il 9/1 il «lo» segue «una email». Il 24/1 la scena 3 dice «I clienti possono ordinare.» e la 4 «Lo accetti e prepari quando apri.»: l'ordine non è mai nominato. | «…tu accetti l'ordine e prepari quando apri.» Il 9/1: «Tu accetti l'ordine e prepari». Il 24/1, scena 4: «L'ordine lo accetti e prepari quando apri.» Stessa frase nella didascalia. Il 24/1 non ha voce: niente da rifare. |

#### 00.4 Osservazioni, non difetti
- `mc-2027-01-22-storia-1`: «Il cliente paga in contanti alla consegna.» È vero al lancio (`CARTA_ACCESA = false`, `lib/funzioni-al-lancio.ts:103`). Se la carta si accende prima del 22/1, va cambiata.
- Scenario `Bottega Prova`: le note `da_confermare` nominano ancora Pane Quotidiano. Succede in `CONTA` («la prova con la sola Pane Quotidiano») e nella nota del 7/1 («se Pane Quotidiano non dice sì»). Non sono pubbliche.
- Il 12/1 le storie 1 e 3 hanno lo stesso adesivo «Altre domande?». È il richiamo di sempre, non una domanda ripetuta.

### 0. Primo ricontrollo del 2026-12-04 01:10

Commit ricontrollato: `f0219f65b` («Campagna per i negozianti: corretti gli errori del collaudo»), confrontato col commit prima delle correzioni `965c3aeeb`.
Primo giro: 2026-12-04 00:37, esito «da correggere», 7 gravi e 18 minori (sezioni 1-6 qui sotto, lasciate com'erano).

#### 0.0 Il primo ricontrollo, in parole semplici
**Cosa era chiuso.**
- I pezzi non dicono più che c'è un'app che suona, né che i contatti si scaricano.
- Dicono «possono ordinare» e «la tua pagina su MyCity».
- La via del mercoledì esce solo se le vetrine crescono, e il finale del 28 gennaio cambia con le vetrine accese.
- Con la via a 0, i testi di gennaio cambiano da soli. L'ho provato rifacendo girare i programmi su un file a parte.
- Il reel del lancio si apre parlando al titolare e dice cosa ci guadagna.
- Il paragone col 15-30% è tolto da tutti i testi pubblici.
- Le storie di dicembre prendono il posto della terza storia del giorno.
- Gli orari dei giorni di festa sono giusti, e il reel del lancio dura 26,6 secondi, sotto i 30 scritti.

**Cosa è vero sul codice del sito.**
- Quando arriva un ordine, al negozio parte una email.
- L'avviso sul telefono parte ogni 5 minuti, a chi l'ha attivato.
- La pagina clienti mostra nome, spesa, numero di ordini e ultimo ordine.
- I prezzi il negozio li cambia dalla sua pagina prodotti.
- Il ritiro in negozio è acceso e per il cliente non costa niente.

**I difetti che aveva trovato (tutti chiusi al secondo ricontrollo).**
1. **Grave: il nome di Pane Quotidiano è scritto fisso.** Vale anche se la prima vetrina accesa è di un altro negozio.
2. **Il post della via del 23 dicembre** prende il posto di un pezzo che nel calendario base non esiste. Il pezzo vero di quel giorno è un reel delle 18:30: se la via esce, quel giorno i post nel feed sono due.
3. **Il bonifico è detto a metà in tre punti.** «Col bonifico della settimana prima» sembra dire che i soldi arrivano una settimana in ritardo. Va detto «delle consegne della settimana prima».
4. **L'avviso sul telefono non è sicuro su iPhone.** Il sito chiede di aggiungere l'icona in Home, mentre i pezzi dicono «niente da installare».
5. **Nessun pezzo dice che l'ordine va accettato.** Il reel «un ordine passo per passo» salta questo passaggio. Il sito annulla da solo l'ordine che nessuno accetta entro la fascia, e la consegna veloce ha 10 minuti.
6. **Il 14 gennaio i «clienti nuovi» sono dentro il 10%.** È una promessa di risultato, e nel documento della campagna era già stata tolta.
7. **Il 15 gennaio la voce dice «il cliente ordina».** La regola dei programmi vieta solo «ordinano».
8. **Con la via a 0, i tre post della via di dicembre si scrivono lo stesso.** Usano il testo di quando le vetrine sono tante. Non escono, ma gennaio in quel caso non li scrive proprio.
9. **Il calendario base dello stesso profilo** dà ancora il benvenuto a Pane Quotidiano il 10 dicembre. La storia della campagna di quel giorno manda a guardare proprio quel reel.
10. **Due storie di gennaio sono uguali a due di dicembre.** Il 6 gennaio, poi, due storie di fila fanno la stessa domanda.
11. **Il 27 gennaio dice «i prezzi li metti tu».** Il 16 gennaio aveva detto «tu non devi scrivere niente».

#### 0.1 Come ho ricontrollato
- **Generatori rifatti girare** su copie con l'uscita in una cartella a parte: `pezzi-dicembre-mycity.py` e `pezzi-gennaio-titolari.py` con `N = 1` ridanno i 4 file del deposito identici (`cmp`: uguali).
- **Quattro scenari della via:**
  - `N = 1`, Pane Quotidiano: lo stato di oggi;
  - `N = 0`: Pane Quotidiano dice no;
  - `N = 1`, `NOMI = ['Bottega Prova']`: Pane Quotidiano dice no ed entra un altro negozio;
  - `N = 2`.
- **Controllo automatico**, uscita 0 su tutti e quattro i file (il codice d'uscita è letto da solo, senza `tail`):
  - `calendario-campagna-dicembre-2026.json --aggiunta`: 28 voci, 26 giorni, 1 reel con voce;
  - `dicembre-via-se-cresce.json --aggiunta --riserve`: 3 voci;
  - `calendario-gennaio-2027.json --da 2027-01-02 --a 2027-01-31 --campagna mycity-2027-01`: 120 voci, 30 giorni, 9 reel con voce;
  - `gennaio-riserve.json` con `--riserve`: 3 voci.
  - Verdi anche le uscite con `N = 0`.
- **Testi pubblici estratti campo per campo:** scene, slide, storie, didascalie, TikTok, commenti. Sono 752 righe, confrontate con le 750 di prima.
- **Voci:** per i 10 reel con voce, `durate.json`, i testi del calendario, il numero di mp3 e la durata vera di ogni mp3 (con `ffprobe`) tornano tutti. Nessuna voce supera la sua scena. Il reel del 7/12 dura circa 26,6 s.
- **Storie:** nessuna supera 15 parole, nemmeno separando gli apostrofi. Al limite ce ne sono 2: `mc-2026-12-07-storia-4` e `mc-2027-01-27-storia-3`.
- **Documenti:** `si-capisce` è verde su CAMPAGNA.md e PIANO-PUBBLICITA.md. Card #292, #293, #294, #296: i numeri tornano (28 pezzi; 102 foto e 41 clip = 9+93 e 5+36; i pezzi che cambiano con `N = 0`).

#### 0.2 I fatti nuovi, verificati sul codice del sito (copia `aa6954b`, 2026-12-03 22:22)
| Fatto | Esito | Prova |
|---|---|---|
| `F_AVVISO`: niente app da installare, email a ogni ordine, avviso sul telefono se attivato, entro 5 minuti | vero, con un limite su iPhone | `lib/funzioni-al-lancio.ts:125` `APP_INSTALLABILE_ACCESA = false`. Email al negozio: `app/api/orders/cod/route.ts:2137-2157` (`newOrderSellerTemplate`, poi `sendEmail`). Push: `vercel.json:26` `send-push` ogni 5 minuti; attivazione in `app/seller/profile/page.tsx:207`. Su iPhone `components/PushNotificationOptIn.tsx:200-203` dice «Su iPhone le notifiche funzionano dall'app in schermata Home… Aggiungi a Home»: con il manifest spento (`app/layout.tsx:136`) non è provato che funzioni. |
| `F_CLIENTI`: vedi chi ti compra, quanto spende, l'ultimo ordine | vero | `app/seller/customers/page.tsx:157-168` mostra nome, numero di ordini, speso, ultimo ordine; voce «Clienti» in `components/seller/SellerShell.tsx:58`. Niente email, telefono o scarico. |
| `F_PREZZI`: i prezzi li mette il negozio e li cambia quando vuole | vero | `app/seller/products/page.tsx:190-206` (modifica in blocco di prezzo e scorte), `app/seller/products/[id]/edit/page.tsx`. Nessuna riapprovazione sul cambio prezzo. |
| `F_RITIRO`: ritiro in negozio acceso, gratis per il cliente | vero | `lib/ritiro-in-negozio.ts` `RITIRO_IN_NEGOZIO_ATTIVO = true`; `lib/shipping.ts:72` ritiro → 0 €; `app/api/orders/cod/route.ts:542`. |
| `F_POSSONO`: ordini consegnati finora 0 | non verificato | È un dato del database: non l'ho interrogato. |

#### 0.3 Lo stato dei 25 difetti del primo giro
| Difetto | Stato | Nota |
|---|---|---|
| G1 app che suona | chiuso | Resta da provare l'avviso su iPhone: R4. |
| G2 contatti da scaricare | chiuso | |
| G3 risultati raccontati come fatti | in parte | «possono ordinare» c'è ovunque, tranne due punti: `mc-2027-01-14-feed` («i clienti nuovi» dentro il 10%, R6) e `mc-2027-01-15-feed` («il cliente ordina», R7). |
| G4 sito gratis e a pagamento | chiuso | «Sito» resta solo negli abbonamenti e nelle domande del 16 e del 26/1. |
| G5 la via con una vetrina sola | chiuso | Il reel del 7/1 resta sponsorizzato (15 €) con una vetrina accesa: la voce è neutra e vera («Ogni vetrina accesa è un'attività entrata»). Lo lascio, ma va guardato il costo per messaggio dopo due giorni. |
| G6 piano se Pane Quotidiano dice no | chiuso | Con `N = 0` gennaio cambia da solo. Nuovi: R1 e R8. |
| G7 reel del lancio | chiuso | Voce rifatta, durate allineate. |
| M1 ritmo | chiuso | 26 storie con `sostituisce` alla storia-3 delle 20:30. Nuovo: R2 sul 23/12. |
| M2 «3 € per tutto il carrello» nel calendario base | aperto | Non è un file della campagna: R9. |
| M3 il 10% anche sui clienti di prima, a dicembre | chiuso | |
| M4 bonifico del lunedì | in parte | Giusto in `mc-2027-01-22-feed` (didascalia) e `mc-2027-01-25-feed`, ambiguo in tre punti: R3. |
| M5-M11, M13-M18 | chiusi | Sono 13. |
| M12 foto ripetute | chiuso | Le varianti ci sono; la descrizione più usata torna 9 volte su 93, e la stessa descrizione con un seme diverso dà un'altra foto. |

#### 0.4 Difetti nuovi (11: 1 grave, 10 minori)
| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| R1 | `mc-2026-12-10-storia-4`; `mc-2026-12-16-campagna`, `-23-`, `-30-` (slide 1 e didascalia, in `dicembre-via-se-cresce.json`); `mc-2027-01-13-feed`, `-20-`, `-27-` (slide 1 e didascalia, in `gennaio-riserve.json`); `mc-2027-01-28-feed` didascalia. In più la nota del consenso di tutti questi pezzi. | grave | Il nome è scritto a mano, non preso da `NOMI`: `pezzi-dicembre-mycity.py:177` (`UNA`), `:185`, `:213`; `pezzi-gennaio-titolari.py:139` (`UNA`), `:351`, `:595`. Rigenerato con `N = 1`, `NOMI = ['Bottega Prova']`: 14 testi pubblici in 8 pezzi dicono ancora «La prima vetrina accesa è Pane Quotidiano» o «Per ora la vetrina accesa è una: Pane Quotidiano». La nota del consenso parla ancora del titolare di Pane Quotidiano. Il controllo resta verde. Lo scenario è quello della card #294 (Pane Quotidiano dice no, poi entra un altro), e la procedura di CAMPAGNA.md («cambia `N` e `NOMI`… rilancialo») porta dritta qui. Risultato: il nome di un negozio che ha detto no, pubblicato e falso. | Costruire `UNA`, le didascalie e la storia del 10/12 da `NOMI[0]`; nota del consenso col nome vero. Nei due generatori, un `assert`: ogni nome di negozio nei testi pubblici sta in `NOMI`. Riprova: rigenerare con un nome finto e cercare «Pane Quotidiano» nei testi pubblici, che deve dare 0. |
| R2 | `mc-2026-12-23-campagna` (`dicembre-via-se-cresce.json`) | minore | `sostituisce: mc-2026-12-23-feed`, ma nel calendario base quel giorno non c'è un `-feed`: il pezzo del feed è `mc-2026-12-23-virale`, reel delle 18:30. Se la via esce, quel giorno i post nel feed sono due, e `social.ritmo` salta. Il 16 e il 30 sono giusti. | `sostituisce: mc-2026-12-23-virale`. Nel generatore, un controllo che ogni `sostituisce` esista nel calendario base. |
| R3 | `mc-2026-12-23-storia-4`; `mc-2027-01-22-storia-1`; `mc-2027-01-22-feed` `testo_tiktok` | minore | «Ogni lunedì, col bonifico della settimana prima»: si legge come «i soldi arrivano con una settimana di ritardo». Il fatto `pagamenti.bonifico-contanti-al-negozio` dice «per le consegne della settimana prima»; la didascalia del 22/1 e il 25/1 lo dicono giusto. | «Quando arrivano i soldi? Ogni lunedì, col bonifico delle consegne della settimana prima.» (13 parole). Uguale nel TikTok. |
| R4 | `mc-2026-12-08-campagna` slide 7; `mc-2026-12-15-storia-4`; `mc-2027-01-09-feed` didascalia; `mc-2027-01-15-feed` scena 3 e didascalia; `mc-2027-01-19-feed` scena 3 e didascalia | minore | «Un avviso sul telefono se lo attivi»: su Android è vero. Su iPhone il sito chiede di aggiungere l'icona in Home (`PushNotificationOptIn.tsx:200-203`), e i pezzi dicono «niente da installare». Con il manifest spento, che l'avviso arrivi su iPhone non è provato. | Prima del 7/12, provare su un iPhone vero: aggiungi a Home, attiva, fai un ordine di prova. Se arriva, nessun cambio. Se no: «Ti arriva una email, e su Android anche un avviso sul telefono», e si rifanno le voci del 15 e del 19/1. |
| R5 | `mc-2027-01-15-feed` scene 2-5, didascalia, `testo_tiktok`; `mc-2027-01-15-storia-3`; «tu prepari quando apri» in `mc-2026-12-27-storia-4` e `mc-2027-01-24-feed` (didascalia, TikTok), `mc-2027-01-24-storia-3` | minore | Il passo per passo è «arriva, avviso, prepari, consegniamo». Nel sito il negozio deve accettare l'ordine: l'email dice «Accettalo o rifiutalo appena puoi» (`lib/email/templates.ts`, `newOrderSellerTemplate`). L'ordine non accettato si annulla quando la fascia è passata (`lib/ordini/scadenza-accettazione.ts`, cron `expire-stale-orders` ogni 30 minuti). La consegna veloce ha 10 minuti (`MINUTI_PER_CONFERMARE_LA_VELOCE = 10`). Un passaggio di lavoro taciuto, mentre i pezzi dicono che l'avviso può arrivare anche solo per email. | Scena 4, voce: «Tre: lo accetti dal sito, e prepari quello che ha chiesto.» Testo «3. Accetti e prepari.» Didascalia: «3. Lo accetti dal sito, e prepari.» Le altre frasi: «tu lo accetti e prepari quando apri». Va rifatta la voce del 15/1. |
| R6 | `mc-2027-01-14-feed` didascalia e `testo_tiktok` | minore | «Cosa c'è dentro il 10%? … la consegna in bici fino a 5 km e i clienti nuovi.» Con 0 ordini consegnati è una promessa di risultato. Nella risposta pronta di CAMPAGNA.md i «clienti nuovi» erano già stati tolti; qui sono rimasti. | «…sono la tua pagina su MyCity, la cassa e la consegna in bici fino a 5 km.» TikTok: «Cosa c'è nel 10% di MyCity: pagina, cassa e consegna.» |
| R7 | `mc-2027-01-15-feed` scena 2 (voce) e didascalia | minore | «Uno: il cliente ordina dal telefono, anche a negozio chiuso.» La regola `F_POSSONO` dice «mai ordinano», e il filtro dei generatori cerca solo «ordinano»: il singolare passa. Rischio basso, perché descrive un passaggio, ma la regola è dei programmi stessi. | «Uno: il cliente può ordinare dal telefono, anche a negozio chiuso.» Va nella stessa voce rifatta di R5. Aggiungere «cliente ordina» alle parole vietate. |
| R8 | `dicembre-via-se-cresce.json` con `N = 0` | minore | Con `N = 0` i 3 post si scrivono lo stesso. Il testo è quello di «più di una vetrina» («Ogni vetrina accesa è un'attività… I nomi sono sulle tende»), su una via a 0 (`pezzi-dicembre-mycity.py:185`: `if N == 1 … else`). A gennaio, con `N = 0`, le riserve sono 0. Per la regola non escono, ma i due generatori si comportano in modo diverso. | Con `N = 0` non scrivere i post della via di dicembre, come a gennaio. |
| R9 | Calendario base `calendario-30-giorni.json`: `mc-2026-12-10-virale`, `mc-2026-12-10-storia-1` e le righe «3 € per tutto il carrello». Dalla campagna: `mc-2026-12-10-storia-4` con adesivo «Guarda il feed». | minore | Il 10/12 il calendario base dice «Benvenuto su MyCity, Pane Quotidiano» (reel 18:30) e «Oggi diamo il benvenuto a Pane Quotidiano» (storia 8:00). La campagna ha tolto il benvenuto, perché è su MyCity da agosto, e la sua storia di quel giorno manda proprio a quel reel. Restano anche righe senza il +1 €, come «Consegna: 3 € per tutto il carrello.». È il M2 del primo giro, ancora aperto. | Chi tiene il calendario base: 10/12 «La prima vetrina accesa: Pane Quotidiano»; consegna «da 3 €». In alternativa, nella storia della campagna l'adesivo diventa «Altre domande?». |
| R10 | `mc-2027-01-21-storia-1` = `mc-2026-12-22-storia-4`; `mc-2027-01-22-storia-1` = `mc-2026-12-23-storia-4`; `mc-2027-01-06-storia-1` e `-2` | minore | Due storie di gennaio sono identiche, parola per parola, a due di dicembre. Il 6/1 la storia 1 ha l'adesivo «Oggi sei aperto?» e la storia 2 il sondaggio «Oggi il negozio è aperto?»: la stessa domanda due volte di fila. | Riscrivere le due storie di gennaio, per esempio «Bar, ristoranti, artigiani: chi vende qualcosa può entrare. Le catene no.» Il 6/1 la storia 1 prende l'adesivo «Altre domande?». |
| R11 | `mc-2027-01-27-feed` slide 1 e didascalia; `mc-2027-01-27-storia-3` | minore | «I prezzi li metti tu.» Il 16/1 aveva detto «Tu non devi scrivere niente» e «scriviamo noi le schede». Il fatto (`F_PREZZI`) è vero, ma «metti» fa pensare che il negoziante scriva lui. La storia 1 del 27 dice già «chi li decide? Tu.». | «I prezzi li decidi tu, e li cambi quando vuoi.» |

#### 0.5 Cosa regge al ricontrollo
- **Parole vietate:** nessuna, comprese quelle aggiunte dopo il collaudo.
- **Il paragone col 15-30%:** fuori da tutti i testi. Resta solo la domanda neutra «Lavori già con una piattaforma di consegna?».
- **Consegna:** sempre «da 3 €». Dove si parla di distanza, «fino a 5 km».
- **Abbonamenti del 23 e del 26/1:** prezzi giusti, scelta a parte.
- **La via:** a 0 il 7 e il 9/12; ogni vetrina accesa ha la nota CONTA e la nota sul consenso.
- **Gli scenari della via:**
  - con `N = 0` cambiano da soli la storia del 10/12, il 6/1 scena 3, la voce del 7/1, il 28/1 e la sua storia 2, e le riserve di gennaio vanno a 0;
  - con `N = 2` torna «Il 7 dicembre questa via era buia… La via che abbiamo acceso insieme», coerente con dicembre.
- **PIANO-PUBBLICITA.md:** il 28/1 si sponsorizza solo con più di una vetrina, e i 4 € tornano nella riserva. Il totale resta 100 €.
- **L'esempio del bonifico** (`mc-2027-01-22-feed`): consegnato giovedì 14/1, pagato lunedì 18/1. Giusto.

### 1. Primo giro: difetti gravi (7)

| N | Voce | Gravità | Prova | Correzione proposta |
|---|---|---|---|---|
| G1 | `mc-2026-12-08-campagna` slide 7 e `testo_tiktok`; `mc-2026-12-15-storia-4`; `mc-2027-01-09-feed` slide 1, didascalia, tiktok; `mc-2027-01-09-storia-3`; `mc-2027-01-15-feed` scena 3 (voce, testo), didascalia, tiktok; `mc-2027-01-15-storia-3`; `mc-2027-01-19-feed` scene 1-3, didascalia, tiktok; `mc-2027-01-19-storia-1`, `-2`, `-3`. In più CAMPAGNA.md. | grave | Testo: «Un'altra app da imparare? No: una sola, che suona quando arriva un ordine.» Codice: `APP_INSTALLABILE_ACCESA = false` (`lib/funzioni-al-lancio.ts:125`), quindi niente manifest (`app/layout.tsx:136`). La notifica del nuovo ordine parte solo dal cron `app/api/cron/send-push/route.ts`, fino a 5 minuti dopo; `mandaSubitoLaPushDelNuovoOrdine` esiste ma nessuna route la chiama. La notifica va attivata a mano in `app/seller/profile` (`PushNotificationOptIn`). C'è poi l'email «Nuovo ordine» (`lib/email/templates.ts`). Il registro (`lancio.criterio`) elenca «app installabile» fra le funzioni spente. Il 9 gennaio una nota `da_confermare` chiede di «verificare che l'app sia quella pronta prima di dirlo»: la verifica dice di no, ma il testo resta. | Testo: «Niente app da installare. Quando arriva un ordine, ti arriva un avviso sul telefono e una email.» Il reel del 19 va ripensato su un altro angolo, per esempio «Ti avvisiamo noi: sul telefono e per email». Rifare le voci del 15 e del 19 gennaio. In alternativa Nicola fa accendere l'app e la notifica immediata prima del 7 dicembre. |
| G2 | `mc-2026-12-08-campagna` slide 6; `mc-2026-12-14-storia-4`; `mc-2027-01-03-feed` slide 5; `mc-2027-01-18-feed` slide 3, didascalia, tiktok; `mc-2027-01-18-storia-3`; `mc-2027-01-25-feed` slide 5. | grave | Testi: «Tuoi. Vedi chi ti compra, e i contatti li scarichi quando vuoi.», «Li scarichi quando vuoi.», «I contatti dei clienti li scarichi quando vuoi.» Codice: `app/seller/customers/clienti.ts`, `CustomerRow = { userId, fullName, totalSpent, ordersCount, lastOrderAt, lastOrderId, firstOrderAt }`. Niente email, niente telefono. In `app/seller` l'unico CSV è l'import dei prodotti. CAMPAGNA.md stessa chiede a Nicola di verificarlo. Il paletto 2 di `prodotto.paletti` dice «visibili ed esportabili»: è una promessa del prodotto, non ancora una funzione. | Testo: «I clienti restano tuoi: vedi chi ti compra, quanto spende e l'ultimo ordine.» Il 18 gennaio la slide 3 diventa «Ogni ordine porta il nome di chi l'ha fatto. Lo vedi tu, non lo vendiamo a nessuno.» Oppure si costruisce lo scarico prima della pubblicazione. |
| G3 | `mc-2026-12-07-campagna` didascalia; `mc-2027-01-24-feed` scena 3, didascalia, tiktok; `mc-2027-01-24-storia-3`; `mc-2027-01-14-feed` slide 5; `mc-2027-01-18-feed` slide 5. Da ammorbidire anche `mc-2027-01-09-feed` slide 1 e `mc-2027-01-03-feed` slide 4. | grave | «I tuoi clienti ordinano dal telefono, anche la sera», «I clienti ordinano lo stesso.», «Dopo la chiusura i clienti ordinano», «Chi cerca a Piacenza dove ordinare trova anche il tuo negozio.» Gli ordini consegnati finora sono 0: sono frasi su cosa succede, non su cosa si può fare. «Trova anche il tuo negozio» promette un traffico che oggi non c'è. Il 3 gennaio «Ordina dal telefono, a qualunque ora» parla al cliente dentro un pezzo per il titolare. | Passare dal fatto alla possibilità: «I tuoi clienti possono ordinare dal telefono, anche la sera.» · «A negozio chiuso, i clienti possono ordinare lo stesso.» · «Il tuo negozio compare sul sito dove i piacentini possono ordinare.» Il 3 gennaio: «I tuoi clienti possono ordinare dal telefono, a qualunque ora.» |
| G4 | `mc-2027-01-14-feed` slide 2; `mc-2027-01-12-feed` scena 4; `mc-2026-12-19-storia-4`. Contro `mc-2027-01-23-feed` slide 2 e didascalia. | grave | Il 14: «Il sito del negozio, preparato da noi coi tuoi prodotti.», dentro il 10%. Il 23: «Foto e video, social, sito e scheda Google» negli abbonamenti da 100-300 € al mese. Lo stesso titolare legge «sito incluso» e nove giorni dopo «sito a pagamento». Il 12 «Dentro c'è tutto» e il 19 dicembre «con tutto dentro» allargano la promessa. | Il 14: «La tua pagina su MyCity, preparata da noi coi tuoi prodotti.» «Sito» resta solo negli abbonamenti. Il 12 e il 19: «Dentro: la pagina, la cassa, la consegna, i clienti nuovi.» |
| G5 | Il contatore: `mc-2026-12-16-campagna`, `-12-23-`, `-12-30-`; `mc-2027-01-13-feed`, `-20-feed`, `-27-feed`. Il reel `mc-2027-01-07-feed` (sponsorizzato, 15 €). Il finale `mc-2027-01-28-feed` (sponsorizzato, 4 €). | grave | Il generatore ha `N = 1` e `NOMI = ['Pane Quotidiano']`. Se nessun altro entra, sei pezzi di fila mostrano la stessa vetrina, e per un titolare diffidente una via vuota è la prova che non conviene. Il 28 gennaio «La via che abbiamo acceso insieme»: con N = 1 «insieme» vuol dire solo Pane Quotidiano, già su MyCity da agosto. PIANO-PUBBLICITA.md lo sponsorizza perché «mostra i colleghi che sono già entrati». | Il post del mercoledì esce solo se N è cresciuto. Se no, al suo posto una domanda frequente. Il 28 gennaio con N ≤ 1: testo «La prima vetrina è accesa. La seconda può essere la tua.», senza sponsorizzazione. Il 7 gennaio scena 3 con N ≤ 1: voce «Questa è la via di MyCity. La prima vetrina è accesa: la prossima può essere la tua.» |
| G6 | `mc-2027-01-06-feed` scena 3; `mc-2027-01-07-storia-2`; `mc-2027-01-28-storia-2`. | grave | Se Pane Quotidiano non dà il consenso, N scende a 0. Il generatore cambia i reel e i post, ma lascia questi testi: «Restano accese le vetrine di MyCity.», «la via di MyCity, ancora accesa», «Il 7 dicembre la via era buia. Oggi non più.» A via buia direbbero il falso. La card #294 non li elenca. | Una seconda versione per N = 0, scritta in `da_confermare`. Per esempio: «La via di MyCity è ancora buia: la prima vetrina può essere la tua.» Il 28: «Il 7 dicembre la via era buia. La prima vetrina può accenderla un negozio come il tuo.» Aggiungere i tre pezzi alla card #294. |
| G7 | `mc-2026-12-07-campagna`, il reel del lancio (sponsorizzato, 21 €). | grave | Scena 1, testo e voce: «Piacenza ha acceso le luci di Natale.» Nei primi 1,5 secondi non c'è il titolare e non c'è tensione: un negoziante di 55 anni scorre oltre. Le scene 5-7 dicono quanto costa, chi fa il lavoro e di chi sono i clienti. Il guadagno, cioè «i clienti possono ordinare anche a negozio chiuso», c'è solo nella didascalia. | Scena 1: testo «Il 6 gennaio queste luci si spengono.», sotto «Per chi ha un negozio a Piacenza». Scena 4: voce «Questa è la via di MyCity: qui si ordina dal telefono, anche a negozio chiuso.»; testo «Questa è la via di MyCity.»; sotto «Qui si ordina anche a negozio chiuso.» Rifare la voce. |

### 2. Primo giro: difetti minori (18)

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

### 3. Primo giro: cosa reggeva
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

### 4. Primo giro: il programma di controllo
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

### 5. Primo giro: le prove nel codice
Copia in sola lettura del marketplace, commit `aa6954b` del 2026-12-03 22:22.
- `lib/funzioni-al-lancio.ts:125`, cioè `export const APP_INSTALLABILE_ACCESA: boolean = false;`
- `app/layout.tsx:136`, cioè `const MANIFEST = APP_INSTALLABILE_ACCESA ? { manifest: '/manifest.json' } : null;`
- `app/api/cron/send-push/route.ts`: la notifica del nuovo ordine parte solo dal cron, fino a 5 minuti dopo.
- `components/PushNotificationOptIn.tsx`: usato in `app/seller/profile/page.tsx`. La notifica va attivata a mano.
- `app/seller/customers/clienti.ts`: `CustomerRow` senza email e senza telefono. In `app/seller` non c'è nessuno scarico CSV dei clienti.
- `creativi/studio-social/motore.js`, circa riga 381: `const d = dv ? Math.max(1.4, dv + 0.3) : Math.max(1.6, Number(sc.durata) || 2.5);`

### 6. Primo giro: cosa non ho potuto verificare
- Se il sito pubblicato è più avanti della copia `aa6954b`.
- Se la notifica del browser si registra anche senza il manifest.
- I nomi dei gruppi di titolari su Meta e quanto costa un messaggio.
- Il giorno in cui si spengono le luci di Natale e l'inizio dei saldi 2027: vanno confermati col Comune e con la Regione.
- Il regime dell'IVA sul 10%.
- Le foto e le clip generate, e i reel montati.
- Il parere legale sulla pubblicità comparativa.

File collaudati: `consegne/social/mycity/calendario-campagna-dicembre-2026.json`, `consegne/social/mycity/calendario-gennaio-2027.json`, `consegne/social/mycity/gennaio-riserve.json`, `consegne/social/campagne/2027-01-piacenza-accesa/CAMPAGNA.md`, `consegne/social/campagne/2027-01-piacenza-accesa/PIANO-PUBBLICITA.md`, le voci in `creativi/studio-social/voci/mc-2026-12-07-campagna/` e `mc-2027-01-{02,04,07,12,15,19,21,28,31}-feed/`, le card #292, #293, #294 e #296 in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`. Non ho corretto niente.
