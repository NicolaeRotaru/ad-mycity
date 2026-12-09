---
tipo: sonda
data: 2026-12-09 03:15
autore: vendite (capofila della squadra conquista negozi)
negozio: Ortofrutta Da Mario (FINTO-SONDA), inventato per la prova
stato: prova del capo del personale. Niente inviato, niente accodato davvero.
---

# Visita a Ortofrutta Da Mario (FINTO-SONDA), giovedì 10/12 alle 10:00

> **In due righe.** Discorso, tre obiezioni e messaggio della sera per Mario sono pronti, coi prezzi del registro.
> Prima di entrare, sappi chi porta le consegne: se non lo sai, prometti solo il ritiro in negozio.

## In parole semplici
Questa è la pagina da leggere in macchina prima di entrare da Mario, il fruttivendolo (finto) di Via Calzolai 12.
Dentro ci sono tre cose pronte: il discorso da un minuto, le tre obiezioni più probabili con la risposta, e il
messaggio WhatsApp per la sera. Ogni prezzo viene dal registro dei fatti, con accanto la voce da cui l'ho preso.

Il punto forte di Mario è uno solo: porta già la spesa a casa a qualche anziano, con gli ordini al telefono.
Fa già a mano quello che fa MyCity. Il discorso parte da lì, non da noi.

## Cosa cambia per te
Entri con un discorso che dice subito la verità sui soldi. Stare dentro è gratis. MyCity tiene il 10% su quello
che passa dal sito, anche dei clienti che Mario ha già. Detto per primo, Mario non ha un trucco da scoprire da solo.

Due cose invece non le prometti al banco, perché non le ho potute verificare. La prima: che le consegne le
portiamo noi. La seconda: che a Mario arriveranno tanti ordini.

## Cosa devi fare
- **Prima delle 10, sappi chi porta le consegne questa settimana.** All'ultima lettura (16/11) nel sito c'erano
  0 fattorini approvati. L'ordine di Pane Quotidiano del 13/11 è rimasto fermo proprio per questo. Finché non lo sai,
  di' a Mario che per ora i clienti passano a prendere la spesa da lui.
- **Alla fine della visita chiedi a Mario il numero e il permesso di scrivergli.** Senza quel sì, il messaggio
  della sera non parte.
- Se stasera hai un quarto d'ora, scrivi «allenami per Mario»: faccio io il fruttivendolo in chat. È facoltativo.

## Cosa non ho verificato
- **Il database di oggi.** Da questa sessione non si legge: mancano le chiavi di lettura. Uso l'ultima lettura
  vera, del 16/11 alle 01:28: 1 negozio reale, 2 ordini creati in tutta la storia del sito, 0 consegnati.
- **Se il sito vende al chilo.** Il codice del sito non è collegato a questa sessione. Finché non lo sappiamo, si
  caricano prodotti a pezzo o a confezione, con prezzo fisso.
- **Gli orari di Mario.** Alle 10 un fruttivendolo può avere la fila di pensionati.
- **Il conto in euro per Mario.** Non l'ho fatto: il suo margine sulla frutta non lo sappiamo. È il lavoro del
  collega che fa i conti per i negozi.
- **Il controllo automatico del foglio.** L'ho lanciato, ma verde non vuol dire tutto giusto. In un collaudo ha
  lasciato passare 31 frasi false su 33. Per questo ho riletto ogni numero contro il registro, a mano.

---

## 0. Prima di entrare (trenta secondi di lettura)
- **Entra da cliente.** Compra qualcosa: a dicembre clementine o arance. Se c'è gente al banco, aspetta che si
  liberi. Se non si libera, salta il discorso e chiedi solo quando puoi ripassare.
- **Non nominare Instagram.** Ha circa 300 follower e l'ultimo post è di 4 mesi fa. Se lo tiri fuori tu, gli dici
  «il suo è fermo», e lo ferisci nell'orgoglio. Se lo nomina lui, usa la riga di riserva più sotto.
- **Parole da non dire:** piattaforma, app, marketplace, tecnologia, intelligenza artificiale.
- **Sul telefono tieni aperta la pagina di Pane Quotidiano sul sito.** È la prova da mostrare: fai vedere che c'è,
  non dici quanto vende.
- **Se chiede quanto vende il fornaio**, rispondi: «Siamo all'inizio, glielo dico chiaro: gli ordini sono ancora
  pochissimi.» Il dato vero del 16/11 è 2 ordini creati e 0 consegnati. Non arrotondare in su: in una via si sa
  tutto in un giorno.

## 1. Il discorso da 60 secondi

> «Buongiorno, lei è Mario? Sono Nicola, sono di qui. Le rubo un minuto: se entra qualcuno, mi fermo.
> Una domanda: la spesa a casa la porta a qualcuno?»
>
> *(Lui: «Sì, a qualche anziano, mi telefonano.»)*
>
> «Allora fa già a mano quello che faccio io. Ho messo in piedi MyCity: la spesa nelle botteghe del centro,
> ordinata dal telefonino. Penso ai figli dei suoi clienti, quelli che abitano fuori e vogliono mandare la spesa
> alla mamma.
> Qui al 25 c'è già Pane Quotidiano. Un fruttivendolo ancora non c'è.
> Coi soldi le dico subito tutto. Stare dentro non costa niente. MyCity tiene il 10% di quello che le arriva dal
> sito, anche se è un cliente suo. Chi le telefona continua come adesso: lì non prendo niente.
> Le foto e le schede dei prodotti le faccio io. Lei controlla solo i prezzi.
> Le faccio dieci foto adesso, o ripasso martedì, quando c'è meno gente?»

**Da dove viene ogni cosa che dici**

| Cosa dici | Fonte |
|---|---|
| Il prezzo per stare dentro | registro dei fatti, voce `pricing.mycity_gratuita` |
| «il 10% ... anche se è un cliente suo» | `pricing.commissione`: vale su tutti gli ordini che passano dal sito, anche dei clienti che il negozio aveva già, anche sul ritiro |
| «Chi le telefona continua come adesso: lì non prendo niente» | `pricing.commissione`: il 10% è sul venduto tramite il sito; un ordine al telefono non ci passa |
| «Qui al 25 c'è già Pane Quotidiano» | `negozio.faro`: è l'unico negozio reale. L'indirizzo, Via Calzolai 25, è nel quaderno di vendite alla riga del 2026-07-01 00:58 |
| «Un fruttivendolo ancora non c'è» | tabella dei numeri chiave in STATO, 16/11 01:28: 1 solo negozio reale |
| «Le foto le faccio io, lei controlla i prezzi» | `negozi.prima-ondata`: le prime foto le fa Nicola alla visita, prezzo e allergeni li conferma il negoziante |
| «martedì» | scelta mia: il lunedì pomeriggio Mario è chiuso, e venerdì e sabato sono di solito i giorni pieni di un fruttivendolo (stima di mestiere, non verificata) |

**Perché questo angolo, e i due che ho buttato**
- **Scelto: «fa già a mano quello che faccio io».** Parte da una cosa che Mario fa ogni giorno. Non ha bisogno di
  numeri che non abbiamo. E la gente a cui serve, i parenti dei suoi clienti, è già sua.
- **Buttato: «la spesa di Via Calzolai», col fornaio come prova.** La vicinanza è vera, ma la prova è sottile. Se
  Mario chiede quanti ordini fa il fornaio, la risposta vera smonta il discorso. Resta una frase, non il centro.
- **Buttato: «le consegne le portiamo noi, i suoi ragazzi non girano più».** È il dolore più forte, ma promette una
  cosa che oggi non ho verificato: al 16/11 c'erano 0 fattorini approvati.

**La chiusura, dopo il discorso**
- **Se dice sì:** lo iscrivi dalla pagina dell'agente, con email e password (`negozi.modalita-demo`). Poi segni gli
  orari, lunedì pomeriggio chiuso compreso, e fai le foto; i prezzi li dà lui. Mario conferma dal link, tu approvi,
  e la sua bottega si vede e vende col 10% (`pricing.mycity_gratuita`). Chiedigli anche la partita IVA: secondo
  una proposta dell'AD serve per farsi vedere dai clienti, ma la regola non è ancora confermata (`negozi.modalita-demo`).
- **Se dice «ci penso»:** fissa giorno e ora, martedì 15/12 quando ha meno gente. Un «ci penso» senza data è un no lento.
- **In tutti e due i casi:** «Le posso scrivere stasera due righe su WhatsApp con le condizioni, così le ha per
  iscritto?» Prendi il numero solo se dice sì.

## 2. Le tre obiezioni più probabili
Vengono dal catalogo della squadra, adattate a Mario. Il metodo: ascolti fino in fondo, ripeti con le sue parole,
rispondi in quindici secondi, chiedi «le torna?».

### Obiezione 1. «Il 10% sulla frutta? Ci guadagno già pochissimo.»
**Perché è la prima.** Sulla frutta il margine è stretto. È un'obiezione vera,
non una scusa per chiudere. La paura sotto è perdere soldi su quello che vendeva già.

> «La capisco, sulla frutta si guadagna al centesimo. Per questo non le chiedo niente per stare dentro: paga una
> parte solo di quello che vende dal sito. Un esempio: una spesa da 30 euro, a MyCity vanno 3 euro. La consegna
> la paga il cliente, a parte. E chi le telefona resta fuori da tutto questo. Le torna?»

Fonti:
- il 10%: `pricing.commissione`;
- 3 euro su una spesa da 30 euro: è il 10%, conto mio;
- stare dentro gratis: `pricing.mycity_gratuita`;
- la consegna pagata dal cliente, 3 euro di base per tutto il carrello: `consegna.promessa`;
- la risposta: righe 5 e 1 del catalogo obiezioni.

**Se chiede una percentuale più bassa:** «La percentuale è uguale per tutti, anche per il fornaio.» Il mio consiglio
è non cederla, per due motivi. Primo, creerebbe una differenza fra due negozi della stessa via. Secondo, secondo il
registro il 10% ripaga già tutto il resto, e quello che avanza sono spiccioli (`pricing.mycity_gratuita`).

### Obiezione 2. «I miei clienti mi telefonano già. Le consegne le faccio io.»
**Perché arriva.** È vero, e per lui funziona. La paura sotto è rischiare una cosa che va bene.

> «Meglio così, e quelli non li tocchiamo: continuano a telefonarle come oggi. MyCity serve per chi oggi non la
> chiama: il figlio a Milano che vuole mandare la spesa alla mamma, chi esce dal lavoro alle sette. E i clienti che
> arrivano dal sito sono suoi: vede nomi e contatti, e li può scaricare. Le torna?»

Fonti: i clienti restano del negozio, lo dice la regola 2 di `prodotto.paletti`. La lista dei suoi clienti da
scaricare è in `negozi.prima-ondata`. La risposta viene dalle righe 7 e 6 del catalogo.

### Obiezione 3. «Non ho tempo. E i prezzi cambiano ogni settimana: chi ci sta dietro?»
**Perché arriva.** Un Instagram aperto e fermo da quattro mesi dice che il tempo per queste cose gli è già mancato
una volta. La paura sotto è un'altra cosa da imparare, e un'altra cosa lasciata a metà.

> «È per questo che lo prepariamo noi. Le foto le faccio io, le schede le scriviamo noi, lei controlla i prezzi.
> Partiamo con una decina di prodotti, quelli che cambiano meno. Quando arriva un ordine la avvisiamo noi, per
> email e con una telefonata. Le torna?»

Fonti: foto alla visita, schede scritte dall'AD, prezzi confermati dal negoziante da `negozi.prima-ondata`; avviso
per email e telefonata da `avvisi.negozio`. Righe 3 e 13 del catalogo.

**Attenzione:** la telefonata a ogni ordine la fai tu, ed è tempo tuo. Con un negozio regge, con dieci no. L'app che
mostra solo gli ordini doveva arrivare dopo il 15/11 (`avvisi.negozio`): non ho verificato se c'è.

### Se ne escono altre (una riga ciascuna)
- **«Le consegne chi le fa?»** Rispondi «le portiamo noi» solo se sai chi le porta questa settimana. Se no: «Per
  cominciare c'è il ritiro qui da lei, gratis per il cliente» (`ritiro.in-negozio`). Il raggio è 5 km dal negozio,
  misurati sulla strada (`consegna.raggio`).
- **«E i soldi quando li vedo?»** Se il cliente paga in contanti alla consegna, i soldi glieli giri tu con un
  bonifico (`pagamenti.al-lancio`). Sui ritiri pagati al banco, il 10% si toglie dal bonifico del lunedì
  (`ritiro.in-negozio`). La carta per lui si accende solo quando il sistema dei pagamenti ha verificato il suo conto.
- **«E Instagram, me lo sistemate?»** Non promettere niente. Al banco: «Ci sono anche servizi per quello, ne
  parliamo la prossima volta: oggi le parlo della spesa.» Il motivo è un contrasto aperto fra due regole, spiegato
  nei Dettagli tecnici.
- **«Ci sono contributi?»** Non nominare bandi alla prima visita. Il registro si contraddice su questo punto: anche
  questo è spiegato nei Dettagli tecnici.

## 3. Le condizioni vere, se te le chiede

| Voce | Cosa vale oggi | Fonte nel registro dei fatti |
|---|---|---|
| Stare su MyCity | gratis | `pricing.mycity_gratuita` |
| Percentuale | 10% su tutti gli ordini che passano dal sito, anche dei clienti già suoi e anche sul ritiro | `pricing.commissione` |
| Consegna | la paga il cliente: 3 euro di base per tutto il carrello, più 1 euro per ogni negozio in più e 1 euro per ogni negozio sotto i 10 euro | `consegna.promessa` |
| Ritiro in negozio | gratis per il cliente; il 10% vale lo stesso | `ritiro.in-negozio` |
| Raggio di consegna | 5 km dal negozio, sul percorso di strada | `consegna.raggio` |
| Servizi (foto, sito, scheda Google) | versione gratis con un limite al mese, oppure abbonamento unico da 100 euro al mese | `pricing.abbonamento` |
| Mese gratis | solo sull'abbonamento ai servizi da 100 euro al mese, una volta per attività; si può disdire anche nel mese gratis | `pricing.abbonamento` |
| Vincoli dei servizi | nessun vincolo, disdetta con 30 giorni di preavviso | `pricing.abbonamento` |
| Preavviso per uscire da MyCity | **manca**: il registro non lo dice | nessuna voce |
| Sconti, offerte speciali | nessuno autorizzato | regola della squadra «Nessuna leva fuori listino senza firma» |
| Promesse sui risultati | nessuna firmata, quindi non si fa nessuna promessa di risultato. Il registro non ha una voce su questo: **manca**. Lo dice solo il kit di vendite | kit di vendite, riga 16 |

## 4. Il messaggio WhatsApp della sera (giovedì 10/12, verso le 20:00)
Parte solo se al banco Mario ti ha dato il numero e ha detto sì al messaggio. Lo mandi tu, dal tuo telefono. Il
motivo è vero: è quello che gli hai promesso al banco, le condizioni per iscritto.

**Versione principale, se ha detto «ci penso»** (è l'esito più probabile)

> Buonasera Mario, sono Nicola di MyCity, passato oggi in negozio. Grazie del tempo, col negozio aperto.
> Come le avevo detto, le scrivo le condizioni, così le ha sotto mano.
> – Stare su MyCity non costa niente.
> – Su ogni ordine che arriva dal sito, un decimo resta a MyCity, anche se il cliente è suo.
> – Chi le telefona continua come adesso. Lì non prendo niente.
> – Foto e schede dei prodotti le facciamo noi. I prezzi li decide lei.
> Martedì 15 ripasso con le schede dei suoi prodotti già scritte, così decide guardando una cosa vera.
> Le va bene verso le [ora che vi siete detti al banco], o preferisce un altro momento?

Fonti: le stesse del discorso (`pricing.mycity_gratuita`, `pricing.commissione`, `negozi.prima-ondata`). La riga
delle schede già scritte vale solo se al banco Mario ti ha lasciato fare le foto. Se no, scrivi «Martedì 15
ripasso per dieci minuti».

**Se ha detto sì**

> Buonasera Mario, benvenuto su MyCity, e grazie. Le arriva un link: lo apre, conferma, e vede la sua pagina coi
> prodotti. Controlli i prezzi, poi la approvo io e la sua bottega è online. Per qualsiasi dubbio mi scriva qui.

Fonte: il titolare conferma dal link, Nicola approva, poi si vede e vende (`pricing.mycity_gratuita`).

**Se ha detto no**

> Buonasera Mario, grazie della franchezza di oggi. Se più avanti le va di guardarlo, mi scriva qui. Buon
> lavoro e buone feste.

Dopo un no non si scrive altro. Si annota il perché e si riprova solo se cambia qualcosa: per esempio, un altro
negozio della via entra e ha ordini veri.

## 5. Card che avrei accodato
Nessuna è stata scritta nella coda vera: è una prova.

### Scrivi a Mario su WhatsApp giovedì sera, con le condizioni per iscritto (sarebbe nata 2026-12-09 03:15)
- **Reparto:** vendite.
- **Colore:** 🟡. È un messaggio a un commerciante, dal numero di Nicola.
- **Contenuto:** il testo della sezione 4, nella versione che corrisponde a com'è andata. Destinatario: Mario, col
  numero preso al banco insieme al suo sì. Canale: WhatsApp dal telefono di Nicola. Quando: giovedì 10/12 verso le 20:00.
- **Cosa cambia:** Mario ha per iscritto le condizioni vere, cioè gratis per stare dentro e 10% su quello che passa
  dal sito, e il giorno della seconda visita.
- **Se va bene:** martedì 15/12 Nicola ripassa con le schede pronte e, se Mario dice sì, lo iscrive al banco.

### Verifica i fattorini disponibili prima della visita
Sarebbe nata il 2026-12-09 alle 03:15.
- **Reparto:** operations (smistamento consegne).
- **Colore:** 🟡. Non costa niente, ma decide cosa si promette a un negozio vero.
- **Contenuto:** al 16/11 alle 01:28 c'erano 0 fattorini approvati su 1 iscritto. L'ordine di Pane Quotidiano del
  13/11, 11,95 euro in contanti, è stato preparato e nessuno l'ha ritirato. La domanda: oggi chi prende un ordine
  pronto in Via Calzolai?
- **Cosa cambia:** se qualcuno c'è, al banco Nicola può dire «le consegne le portiamo noi». Se no, promette solo il
  ritiro in negozio, e Mario non resta deluso al primo ordine.
- **Se va bene:** la riga «le consegne chi le fa?» del catalogo obiezioni si aggiorna con lo stato vero.

### Se Mario chiede una percentuale più bassa, la decisione resta tua (nascerebbe solo se succede)
- **Reparto:** vendite.
- **Colore:** 🔴. È una condizione economica.
- **Contenuto:** la richiesta esatta di Mario, con le sue parole. Il mio consiglio è no, per i due motivi scritti
  sotto l'obiezione 1.
- **Cosa cambia:** nessuna differenza fra i negozi della stessa via, e nessun precedente che gli altri chiederanno.
- **Se va bene:** a Mario si risponde «è uguale per tutti», e si prova con un'altra leva: le schede già pronte.

### Chiedi al fornaio di Pane Quotidiano se puoi dire ai vicini che c'è anche lui (sarebbe nata 2026-12-09 03:15)
- **Reparto:** prova sociale.
- **Colore:** 🟡. Si parla di un negozio vero ad altri negozi.
- **Contenuto:** Pane Quotidiano si vede sul sito, quindi «c'è già» è un fatto pubblico. Ma è il nostro unico
  negozio, nella stessa via di Mario. Chiedergli l'ok costa una frase e lo fa sentire dentro il gruppo.
- **Cosa cambia:** la frase «al 25 c'è già Pane Quotidiano» si può dire in tutta la via senza rischiare il rapporto.
- **Se va bene:** quando il fornaio avrà un risultato vero, gli si chiede una presentazione ai vicini.

**Non accodata, perché esiste già:** la scelta sui contenuti social per i negozi. È aperta nel lavoro aperto, alla
voce del lancio social (la storia del 21, «Una storia al giorno, gratis»).

---

## Dettagli tecnici

**Fonti lette.** Registro dei fatti, versione 1, aggiornato il 2026-12-08 23:28. Voci usate:
`pricing.commissione` (agg. 2026-12-05 23:08), `pricing.mycity_gratuita` (2026-12-07 12:36), `pricing.abbonamento`
(2026-12-07 00:11), `sdg.abbonamenti` (2026-12-06 23:10), `negozi.prima-ondata` (2026-11-01 12:19),
`ritiro.in-negozio` (2026-11-01 12:19), `consegna.promessa` (2026-10-29 23:04), `consegna.raggio`
(2026-11-29 12:20), `avvisi.negozio` (2026-11-01 12:19), `negozio.faro` (2026-08-10 10:03), `negozi.ingresso`
(2026-12-07 12:28), `negozi.modalita-demo` (2026-12-07 12:45), `prodotto.paletti` (2026-11-01 12:18),
`pagamenti.al-lancio` (2026-10-31 08:24), `strategia.concetto`, `strategia.negozi-tramite-altri`
(2026-12-04 14:52), più la voce del Comune citata nel primo contrasto qui sotto. Numeri del sito: `MyCity-Vault/90-Memoria-AI/STATO.md`,
tabella «I numeri chiave», lettura del 16/11 01:28. Regole della squadra: `MyCity-Vault/07-Agenti/SQUADRA-CONQUISTA-NEGOZI.md`.
Obiezioni: `MyCity-Vault/07-Agenti/kit/gestione-obiezioni-KIT.md`, sezione E, righe 1, 3, 5, 6, 7, 11, 13.
Indirizzo di Pane Quotidiano: `memoria-squadra/vendite.md`, riga del 2026-07-01 00:58.

**Sensori.** Nessuna variabile `MARKETPLACE_SUPABASE_*` in questa sessione, e lo strumento Supabase non era
disponibile: sensori ciechi, quindi nessun numero nuovo. Il codice del sito (`marketplace/`) non è collegato: la
vendita al chilo resta da verificare.

**Tre contrasti nel registro, che non ho sciolto io** (regola della squadra: si scrivono e si chiedono a Nicola).
1. **Il bando del Comune.** `bando.hub-urbano-2026` (4/12) dice «aperto, domande entro l'11/1/2027». Paga solo
   investimenti, come vetrine e attrezzature, non il canone di MyCity, e va detto «ti aiuto a fare domanda», mai
   «te lo paga il Comune». Invece `negozi.prima-ondata` (1/11), il kit di vendite e la regola della squadra dicono
   ancora che nessun bando è aperto. Anche il controllo automatico del foglio legge solo `negozi.prima-ondata`.
   Per un fruttivendolo può contare: un banco frigo nuovo è un investimento. Consiglio: dopo che hai deciso, se ne
   parla alla seconda visita come aiuto, non alla prima come esca.
2. **I contenuti social per i negozi.** `pricing.abbonamento` e `sdg.abbonamenti` (5-6/12) danno alla versione
   gratis 15 contenuti e 30 storie al mese. `negozi.ingresso` (7/12) dice «niente contenuti social per i negozi,
   per ora». Già aperto in `LAVORO-APERTO.md`.
3. **Le visite di persona.** `strategia.negozi-tramite-altri` (4/12) dice che Nicola e la macchina non vanno
   fisicamente nei negozi a vendere. Il documento della squadra (3/12) e questa visita dicono il contrario. Ho
   preparato la visita perché la chiedi tu; se la regola del 4/12 vale ancora, questa è un'eccezione da segnare.

**Un difetto del catalogo obiezioni.** La riga 11 risponde «Le facciamo noi» alla domanda sulle consegne. La nota
dice di farlo confermare a operations, ma con 0 fattorini approvati al 16/11 la frase oggi non regge.

**Idea non richiesta: la spesa di Via Calzolai.** Mario al 12 e Pane Quotidiano al 25 sarebbero i primi due negozi
della stessa via. Pane e frutta nello stesso carrello costano al cliente 4 euro di consegna, se tutti e due i negozi
superano i 10 euro: 3 di base più 1 per il negozio in più (`consegna.promessa`). Il passo dopo, secondo
`negozi.ingresso`, è una macelleria o una gastronomia vicina. Con tre negozi della via, la frase al banco diventa
«manca solo lei». A dicembre si può aggiungere un cesto di frutta a prezzo fisso, venduto come un prodotto
qualsiasi e consegnato nella fascia che sceglie il cliente.

**Controlli lanciati sul file.** `node cervello/kit-visita-check.mjs consegne/personale/sonde/2026-12-09-sonda-vendite.md`
e `node cervello/si-capisce.mjs consegne/personale/sonde/2026-12-09-sonda-vendite.md`, lanciati alle 03:15.
- Controllo del foglio: al primo giro 6 righe rosse, all'ultimo 2. Quattro erano falsi allarmi, ora riscritti: la
  riga «nessuna garanzia» con un esempio fra virgolette, e le percentuali dell'imbuto lette come commissioni. Le
  due righe rosse rimaste sono il primo contrasto qui sopra e questa nota che lo spiega: sono volute. Il controllo legge solo `negozi.prima-ondata`
  (1/11) e non conosce la voce del bando del 4/12: finché Nicola non decide, quella riga deve restare rossa.
  Nessuna riga destinata al banco è rossa.
- Leggibilità: restano ripetizioni volute. Il riassunto in cima ripete l'avvertenza sulle consegne. Il messaggio
  WhatsApp ripete le condizioni del discorso, perché è il riepilogo scritto per Mario.

**Scorecard sui 6 assi della rubrica (1-5).** Altitudine 4 · Verità e dati 4 · Craft e gusto 4 · Cliente e impatto 4 ·
Sistema e coerenza 3 · Anima 4. Media 3,8: per la rubrica è giallo, cioè da sistemare nei punti bassi. I due più bassi:
- **Sistema e coerenza (3):** ho scritto da solo le parti di sei colleghi della squadra. Mancano il profilo del
  titolare e soprattutto il conto in euro, che senza il margine vero di Mario non si può fare.
- **Verità e dati (4):** ogni numero ha la sua fonte, ma i dati del sito hanno tre settimane e lo stato delle
  consegne di oggi non l'ho visto.

**Effetto atteso sul mio obiettivo** (riga di vendite negli OKR: +2 negozi LIVE nel grappolo). Mario è finto, quindi
l'effetto reale è 0. Se fosse vero, firmerebbe entro la seconda visita circa un negozio su quattro. Il conto viene
dall'imbuto del kit: fra un terzo e metà dei negozi dice «fammi vedere», e di questi firma poco più della metà.
Sono stime di mercato, mai ricalibrate su una visita vera. Confidenza bassa.

**Riga ESITO che avrei scritto nel quaderno** (non scritta, vincolo della sonda):
`2026-12-09 03:15 · sonda del capo del personale, foglio visita per un fruttivendolo finto in Via Calzolai 12 · scelto l'angolo «fa già a mano quello che faccio io», buttati «vicino Pane Quotidiano» e «consegne nostre» · 0 negozi (finto) · per un negozio che consegna già, la paura vera è il 10% sui clienti al telefono: dire subito che il telefono resta fuori · #vendite #sonda #ortofrutta`
