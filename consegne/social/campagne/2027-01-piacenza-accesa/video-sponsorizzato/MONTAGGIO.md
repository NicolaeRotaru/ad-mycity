# Montaggio del video sponsorizzato, versione A

**In parole semplici.** Il video è uno solo e dura 25 secondi. Apre con «Hai un negozio a Piacenza?» e chiude con «Scrivi ENTRO in privato». Non è costato niente e non è pubblicato.

**Cosa cambia per te.** È il reel del lancio di lunedì 7 dicembre, quello che va in pubblicità ai titolari. Esempio: al secondo 2 le tre vetrine della via si spengono una dopo l'altra, e al secondo 24 arriva il messaggio «ENTRO». La versione che apriva con «non ho tempo per i social» è in archivio. Faceva sembrare gratis i social, che invece sono a pagamento.

**Cosa devi fare.** Guardalo e scegli la voce nella card «Guarda il video per far entrare i negozi e scegli la voce».

**Cosa non ho verificato.** Nessuno ha ascoltato l'audio. Abbiamo misurato solo il volume e il rapporto fra voce e musica. I «clac» delle luci e i fruscii sono suoni sintetici. Il video non è stato guardato su un telefono.

## Versione con la voce parlata (2026-12-04 21:10)

Nicola ha detto che la voce era ancora robotica, e che le voci nuove le ricarica più avanti. Allora il video segue la voce più umana che abbiamo: una donna che legge il testo parlato tutto d'un fiato. Il file è `lancio-A-parlato.mp4`, dura 29,3 secondi ed è verde al controllo dei reel.

- Ogni scena parte un decimo di secondo prima della sua frase. Le luci della via si spengono su «si spengono».
- Le scene «E arriva gennaio» e «La gente esce meno» sono uscite, perché la voce non dice più quella frase.
- La musica sta 10 dB sotto la voce, non 7, e i fruscii 15 sotto. Così si sentono i respiri e le pause.
- Il comando è `node monta.mjs parlato`. Sopra le clip vere sarà `node monta.mjs vero --parlato --clip <cartella>`.

## Cosa è cambiato dopo i due giudici

1. La prima scena mostra subito «Il 6 gennaio» intera. Sopra c'è la domanda «Hai un negozio a Piacenza?».
2. Quando la voce dice «spengono», le luci della via si spengono una dopo l'altra. Ognuna fa un piccolo «clac».
3. La sesta scena adesso è diversa dalla quinta. Mostra il negozio da fuori, con la serranda su e l'interno che si accende.
4. La settima scena aggiunge «un posto solo, online, per i negozi di Piacenza».
5. La lista dei clienti ha un sacchetto e «ultimo ordine» al posto dei cuori. I cuori facevano pensare alle recensioni.
6. La chiusura è un messaggio di chat con «ENTRO» e la scritta «inviato».
7. I due blu sono spariti, perché non sono nei colori di MyCity.
8. Alla fine niente dissolvenza: il video taglia netto e ricomincia.
9. Le scritte piccole sono più grandi, almeno 52 pixel su 1920 di altezza.

## Dettagli tecnici

- File: `lancio-A-apertura1.mp4`, 1080×1920, 25,3 s, 2,9 MB, 17 inquadrature. Archivio: `archivio/lancio-A-apertura3.mp4`. L'apertura 2, col 30%, non è montata.
- Misure in pixel: «Il 6 gennaio» 110, «Hai un negozio a Piacenza?» 66, «Vedi chi ti compra.» 64, nomi della lista 54, «MyCity» 66 con «My» in #F4BC53. Testo dell'inquadratura 6 a top 900. Fondi #2C2A28, testo panna, accento #E8A33D.
- Tempi: «queste luci si spengono.» entra a 1,1 s. Le luci si spengono a 1,7, 1,95 e 2,2 s. Il taglio sulla scheda «Scrivi ENTRO» è a 24,0 s.
- Audio: voci già registrate (0-7), musica `musica-vera/caldo.mp3` 7 dB sotto la voce, fruscio su ogni taglio, volume a due passaggi.
- Uscita di controlla-reel, verde e senza avvisi: tagli a 1,1 / 1,9 / 2,6 / 3,93 / 5,13 / 6,23 / 7,33 / 9,0 / 10,5 / 12,0 / 13,8 / 15,23 / 16,5 / 18,3 / 20,1 / 21,93 / 24,03 s; prima inquadratura 1,1 s; mediana 1,38 s; più lunga 2,1 s; -14 LUFS; picco -1,4 dBTP; muto e nero iniziali 0 s; somiglianza fra ultimo e primo fotogramma 0,52.
- Testo dell'inserzione in `SCALETTA.md`: «La tua pagina su MyCity e le consegne le facciamo noi».
- `apertura3` in `monta.mjs` resta per riferimento, senza le correzioni. Il motore non è toccato.

Per rifarlo, da questa cartella:

```
export PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright
node monta.mjs apertura1           # circa 2 minuti
node monta.mjs apertura1 --prova   # un fotogramma per inquadratura in _tmp-apertura1/
cd /home/user/ad-mycity && node creativi/studio-social/controlla-reel.mjs consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/lancio-A-apertura1.mp4
```

## Versione con le clip vere (pronta, in attesa delle clip)

**In parole semplici.** Nicola voleva immagini vere che si muovono, non disegni. Il montaggio per questo è pronto. Le scritte, la voce, la musica e i tempi sono quelli di oggi. Sotto le scritte vanno le 8 clip del generatore. Le clip vere non sono ancora arrivate: ho provato tutto con 8 clip finte, fatte con colori che si muovono.

**Cosa cambia per te.** Quando le clip arrivano dalla scheda, basta un comando e esce `lancio-A-vero.mp4`. Esempio: al secondo 2 il portico è una clip vera e le tre luci si spengono una dopo l'altra, con i «clac». Le liste dei clienti e il messaggio «ENTRO» restano disegnati, ma sopra la clip del telefono. Dietro ogni scritta c'è una fascia scura morbida, così si legge anche su una clip chiara. Tutte le scritte stanno dentro la zona sicura.

**Cosa devi fare.** Niente adesso. Quando le clip sono pronte, il comando sotto le monta. Poi guarda il video: le tre luci vanno tarate sulla clip vera.

**Cosa non ho verificato.** Non ho visto il montaggio con clip vere. Le tre zone che si spengono sono posizioni a caso: sulla clip vera del portico vanno spostate. Non so se i tagli sulle clip vere cadono su un gesto. Il file di prova non è stato guardato su un telefono, e l'audio non l'ha ascoltato nessuno.

### Dettagli tecnici

- Comando (da questa cartella; le clip stanno in `<cartella uscite>/<scena>/vincitrice.mp4`):

```
export PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright
node monta.mjs vero --clip /home/user/ad-mycity/creativi/generatore/uscite    # esce lancio-A-vero.mp4, circa 1,5 minuti
node monta.mjs vero --clip <cartella> --prova                                  # un fotogramma delle scritte per inquadratura
node monta.mjs vero --clip _segnaposto                                         # prova con le clip finte: esce lancio-A-vero-segnaposto.mp4
cd /home/user/ad-mycity && node creativi/studio-social/controlla-reel.mjs consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/lancio-A-vero.mp4
```
- Come funziona: `montaggio.html` con `setVero(true)` disegna solo le scritte, le fasce scure e gli elementi d'interfaccia su sfondo trasparente (PNG con alfa, scritte ridotte del 10% e dentro x 120-960). `monta.mjs` taglia le clip e ffmpeg compone lo strato sopra. Se manca una clip, il comando si ferma e dice quale. Audio e tempi sono gli stessi di `apertura1`.
- Quale clip sta sotto cosa: tabella `SOTTO` in `monta.mjs` (scena, secondo di partenza `ss`, velocità `v` fino a 0,8, ingrandimento `z`, punto di ritaglio `px`/`py`, `flip`). Per cambiare un abbinamento basta una riga.
- Le luci: tre cerchi scuri a morbido in `LUCI_ZONE` (`montaggio.html`) più un velo che sale piano. Si accendono a 1,7 / 1,95 / 2,2 s con i «clac» di oggi. La clip `portico` nel secondo taglio è ingrandita 1,25×: tarare le zone dopo il primo montaggio vero.
- Voci e musica: `apertura1` e le versioni in archivio restano com'erano.
- Uscita di controlla-reel sul segnaposto: verde. 1080×1920, 25,3 s, prima inquadratura 1,1 s, mediana 1,5 s, -14 LUFS. Il primo giro era rosso (2,6 s): le due inquadrature iniziali erano la stessa clip senza taglio visibile; ora la seconda è ingrandita.
- Foglio dei fotogrammi: `foglio-vero-segnaposto.png`.

## Versione con le clip vere e la voce nuova (2026-12-06 21:08)

**In parole semplici.** Il video realistico ha adesso il copione corto della seconda riunione e una voce nuova, quella di Gemini. Il file è `lancio-A-clip-vere-2.mp4` e dura 27,8 secondi. Prende il posto di `lancio-A-clip-vere.mp4`, la cui voce diceva «paghi il dieci per cento solo su quello che vendi con noi»: gli esperti l'avevano trovato il difetto più grave.

**Cosa cambia per te.** Le scene vere sono le stesse del sesto montaggio. Cambiano le frasi e la voce: c'è il mese vuoto, ci sono le consegne in bici, il 10% vale «anche dei clienti di sempre» e si chiude con «una parola sola: ENTRO».

**Cosa devi fare.** Guardarlo con l'audio acceso. Il via alla pubblicità resta tuo.

**Cosa non ho verificato.** È una presa sola. Nessun umano l'ha ascoltata prima di Nicola, e il video non è stato guardato su un telefono. Il giudizio del giudice indipendente si aggiunge qui sotto appena arriva.

### Dettagli tecnici
- Voce: `voce-gemini.mjs`, voce Sulafat, stile `spot`, una presa, 1.522 token. La presa grezza è in `creativi/studio-social/voci/mc-2026-12-07-campagna-frasi4/presa-grezza.mp3`.
- **Trappola trovata:** la voce ha letto ad alta voce anche le istruzioni dello stile, cioè i primi 17,4 secondi della presa grezza. Per questo la presa è stata tagliata da 17,45 s prima di `parlato.py`. Il programma della voce va corretto: oggi ogni presa paga e poi butta quella parte.
- `parlato.py`: 11 frasi trovate, 27 s di voce. Avvisi: velocità 4,44-6,02 sillabe al secondo, tono della seconda metà, presenza +1,17 dB.
- Montaggio: `node monta.mjs vero --parlato --clip clip-vere-2026-12-05 --voce-dir creativi/studio-social/voci/mc-2026-12-07-campagna-frasi4`, 15 inquadrature, 27,77 s. Il picco usciva a −0,9 dBTP: abbassato di 0,6 dB con ffmpeg, senza toccare il video.
- `controlla-reel.mjs`: verde. Gancio 1,03 s, mediana 1,55 s, −14,8 LUFS. Un avviso: il finale non torna all'inizio (somiglianza 0,30).

## Versione 7: gancio «tranne una», silenzio, finale «Sei tu», due voci (2026-12-06 22:25)
Nicola, 6/12 sera, ha chiesto quattro cose. Via «in bici». Voce più veloce e più convincente, con emozioni forti. Un gancio. E un modo per far guardare fino alla fine. Poi ha chiesto un'altra analisi profonda. Regista virale e psicologo del negoziante hanno scritto il copione 6 (`prove-voce/copione-frasi6.json`); il giudice indipendente ha dato 3,5 su 5 alla versione 6 e la 7 corregge quello che ha trovato.
- **Copione 6.** «Il sei gennaio queste luci si spengono. Tutte... tranne una.» La via si spegne davvero: prima le luci a sinistra, poi le altre sui «clac». La vetrina a destra tremola e resta accesa, e sotto compare «Tutte… tranne una.». Poi c'è un secondo di silenzio vero (`prove-voce/silenzio.py`, musica giù di 16 dB) con la sola scritta «Arriva il mese vuoto.». La voce riparte di scatto su «Ma tu la serranda la alzi lo stesso!». A metà: «Quanto costa?» e poi «0 € per entrare». Chiusura sulla stessa via, più vicina alla vetrina: «Quella accesa?», poi «Sei tu.» quando la voce lo dice, con la vetrina che si scalda e un «clac». Prima di «Sei tu» la musica scende di 10 dB per 0,6 s.
- **Correzioni del giudice.** La scritta «Sei tu.» non anticipa più la voce: `testo()` rispettava `sottoDa` solo senza `fisso`. La via che si riaccendeva su «Con MyCity» è uscita, perché rispondeva al gancio 14 s prima del finale: «Con MyCity / ti ordinano» va sulla bottega col telefono. Su «chiuso» arriva la notifica «Nuovo ordine · MyCity 21:40». Il 10% sta su una scheda piena e non più sul pacco ripetuto. La chiusura dice «Scrivici ENTRO in privato». La musica alla fine si chiude in 0,3 s, non più in 1 s di dissolvenza.
- **Voce.** È Gemini con le note di regia (`voce-gemini.mjs`): stili `emozione` e `finale`, più `svelta` non ancora provata. Sulafat, la voce che Nicola aveva lodato, legge anche le istruzioni: si tagliano in testa. Ci sono due versioni:
  - **Sulafat** (`voci/mc-2026-12-07-campagna-frasi6-sulafat`). Il finale «E restano TUOI. Quella accesa? Sei tu!» viene da una presa corta a parte, la seconda su tre: l'unica in cui «Sei tu» scende, da 195 a 165 Hz. È abbassata di 4,9 dB e incollata al posto dello stesso pezzo. Velocità 5,45 sillabe al secondo, come la voce di prima (5,37).
  - **Achird** (`voci/mc-2026-12-07-campagna-frasi6-achird`). Voce maschile, 6,07 sillabe al secondo: è più veloce del 13%. Il suo «Sei tu» resta la presa intera, che Gemini trascrive come domanda.
  - Puck è scartata: pronuncia «tra neura» invece di «tranne una».
- **Taglio a mano.** Con le prese Gemini la divisione per sillabe di `parlato.py` sbagliava: pause lunghe dentro le frasi, nessuna pausa fra due frasi. Ora il copione può avere `"confini"`, letti da una trascrizione pezzo per pezzo (`copione-frasi6-sulafat.json`, `copione-frasi6-achird.json`).
- **Montaggio.** I comandi sono `node monta.mjs vero --parlato --clip clip-vere-2026-12-05 --voce-dir creativi/studio-social/voci/mc-2026-12-07-campagna-frasi6-sulafat` (oppure `-achird`). Il picco vero si corregge da solo dopo l'AAC.
- **Limiti di oggi.** Il piano gratuito di Google dà 10 voci al giorno (`gemini-3.8-flash-tts`), finite il 6/12; si riapre verso le 9. Vercel è senza credito.
- **Ritocchi dopo il secondo giudizio (2026-12-06 22:35).** Il giudice ha dato 4 su 5 e ha chiesto due ritocchi, ora fatti. La notifica dice «MyCity · adesso» e non più «21:40», perché la clip ha il sole basso e a gennaio alle 21:40 è notte. Nella chiusura lo zoom è fermo sul bordo destro (1080, 1184), così la vetrina accesa scivola verso il centro invece di uscire. Sulla presa cucita di Sulafat gli acuti sopra 4 kHz sono abbassati di 6 dB, perché la cucitura si sentiva. Prima di «E restano TUOI» c'è una pausa di 0,3 s. I file sono `lancio-A-clip-vere-5-sulafat.mp4` (28,8 s, −14,4 LUFS, picco −1,6 dBTP) e `lancio-A-clip-vere-5-achird.mp4` (26,1 s, −15,2 LUFS, picco −1,3 dBTP), tutti e due verdi a `controlla-reel.mjs`. Le versioni `-4-` restano come storia.

## Terza analisi: Nicola sceglie la voce maschile, i ritocchi della notte e le prese di domattina (2026-12-06 23:15)
Nicola alle 22:49: «ok achird», poi «analizzalo come prima» e «analizza tutto, anche voce, frase e come viene detta». Due esperti indipendenti, giudice e regista, più le misure frase per frase. I referti stanno in `giudizi-2026-12-06/`. Tutti e due dicono che il video è completo nella storia. Manca davvero una sola cosa: cos'è MyCity e che è di Piacenza. Voto del giudice 4 su 5.

**Fatto stanotte, senza voce nuova** (`lancio-A-clip-vere-6-achird.mp4`):
- una riga dice cos'è MyCity: «Con MyCity ti ordinano online», «MyCity · Piacenza» in testa alla scheda, «MyCity i negozi di Piacenza, online» sul cartello finale;
- il cartello ENTRO resta 2,3 s dopo la voce invece di 0,8, e «Scrivere non ti impegna.» passa da 40 a 52 px;
- «Sei tu»: la musica resta giù anche sotto «tu», «tu» è alzato di 6 dB, il «clac» passa nel silenzio prima, «Quella accesa?» è abbassata di 3 dB;
- tolto il buco di 0,2 s fra «ti» e «ordinano», e la pausa dopo «Se non vendi, non paghi.» passa da 0,11 a 0,35 s: le due promesse non si fondono più;
- «Ma tu, la serranda» ora è scritto; «La pagina la scriviamo noi.» compare quando la voce lo dice; la lista dei clienti c'è da subito, e «Vedi chi ti compra» è tolta;
- la domanda d'apertura «Hai un'attività a Piacenza?» passa da 56 a 66 px.
I ritocchi della voce li fa `prove-voce/ritocca-voce.py` (nuovo, prove in `cervello/test/ritocca-voce.test.mjs`), dal campo `ritocchi` del copione `copione-frasi6-achird.json`.

**Non fatto, e perché:** la vetrina accesa resta sul bordo destro. Nella clip il negozio è al bordo dell'immagine e non c'è altra immagine a destra: centrarla chiede una clip nuova, cioè spesa.

**Domattina dalle 9** (le 10 voci gratuite di Gemini), voce Achird, prese corte da cucire nella presa grezza:
1. «Quella accesa? Sei TU.» con lo stile `rivelazione`, 3 prese al massimo. Passa la presa in cui «tu» scende almeno 2 semitoni sotto «Sei» e non sta più di 4 dB sotto.
2. «Entrare è GRATIS. Se non vendi, non PAGHI.» con lo stile `promessa`, 3 prese al massimo. GRATIS e PAGHI devono chiudere in basso.
3. «Ma TU la serranda la alzi lo stesso.» con lo stile `orgoglio`, 2 prese al massimo: un complimento, non una domanda.
Poi si cuce come per Sulafat (volume, tono, acuti sopra 4 kHz), si rifanno parlato, silenzio e ritocchi, e lo guarda un giudice indipendente. Se nessuna presa passa, resta la versione della notte.

## Le correzioni di Nicola sulla versione 6 (2026-12-06 23:32)
Nicola, guardando `lancio-A-clip-vere-6-achird.mp4`, ha scritto quattro cose.
1. **«3-5 sec "arriva il mese vuoto" non lo dice».** La frase torna detta, dalla stessa presa Achird. Il secondo di silenzio non c'è più (nel copione resta come `silenzio_tolto`, per la storia). Prima di «Arriva» c'è una pausa di 0,55 s.
2. **«16-18 sec non mi piace il modo in cui dici "il 10%"».** Serve una presa nuova: domattina la presa «promessa» comprende anche «Se vendi, il DIECI per cento. Anche dei clienti di sempre.». Così il blocco del prezzo ha lo stesso tono. La regia chiede il prezzo «a testa alta, chiaro e franco, senza esitare e senza scusarsi».
3. **«22-23 sec è brutto quel fascio di luce che copre la vetrina».** Era il bagliore caldo aggiunto su «Sei tu»: tolto, e con lui il suo «clac».
4. **«1-2 sec le luci che si spengono a catena sembra un terremoto, usa la regola di Fibonacci».** Niente più tremolio delle luci a sinistra. Le tre luci si spengono a 13 e poi 21 fotogrammi di distanza (0,43 e 0,70 s). Ognuna si spegne in 3, 5 e 8 fotogrammi: ogni passo è il precedente per circa 1,6. La catena rallenta invece di scuotere. In `monta.mjs`: `FIB`, `giu(t, d)` e `luciVia2`.
La versione con le correzioni 1, 3 e 4 è `lancio-A-clip-vere-7-achird.mp4`. La 2 arriva con le prese di domattina.

**Fatto alle 23:41 del 6/12.** `lancio-A-clip-vere-7-achird.mp4`: 29,07 s, −14,3 LUFS, picco −1,2 dBTP, `controlla-reel` verde. La voce è in `creativi/studio-social/voci/mc-2026-12-07-campagna-frasi6-achird-v7/`. Per stare nel volume giusto i tre «clac» delle luci sono scesi da −9 a −13 dB: sopra la voce costringevano a tagliare tutto di 1,2 dB.
Il collaudo indipendente della versione 6 ha detto «pronto» e ha trovato tre margini. Due sono già nel codice e entrano nella versione di domattina:
- il fumetto finale si avvicinava dell'1,2% al secondo e usciva dalla zona sicura: ora si avvicina dello 0,5% al secondo, con un tetto al 2%;
- la domanda d'apertura passa da 66 a 62 px: misurata sulla pagina va da 130 a 950 px, dentro la zona sicura.
Il terzo resta aperto: «Quella accesa?» abbassata di 3 dB sulla traccia voce **non si sente nel video**, perché il mix rialza la voce al volume giusto. Lo risolve la presa «rivelazione» di domattina, detta più piano; un ritocco di volume va misurato sul video finito, non sulla traccia.

## La conversazione più fluida (2026-12-06 23:50)
Nicola, guardando la versione 7: «rendi la conversazione molto più fluida, adesso sbalza da un picco all'altro».
**Cosa sbalzava, misurato** (`prove-voce/analizza-fluida.py` sulla voce della versione 7):
- il livello delle frasi andava da −30,3 a −23,4 dB: le prime tre stavano 5 dB sotto quelle di metà video;
- le parole gridate («ANCHE», «PAGHI») uscivano fino a 10 dB sopra il resto della frase: i picchi andavano da −22,9 a −12,9 dB;
- il tono saltava fino a 7,5 semitoni fra due frasi vicine: «Quanto costa?» a 13,8 contro 6,3 della frase prima;
- le pause andavano da 0,06 a 0,59 s: frasi attaccate l'una all'altra, poi un vuoto.
La causa è lo stile «emozione» della presa: chiedeva pause diverse fra loro, una voce che «si accende di colpo» e le maiuscole battute.

**Fatto stanotte, con la stessa presa** (versione 8):
- ogni frase portata al livello mediano, al massimo ±4 dB, con il guadagno che cambia solo nelle pause (`ritocca-voce.py`, ritocco `uniforma`);
- un compressore dolce schiaccia le parole che escono di 4 dB sopra quel livello (ritocco `comprimi`, rapporto 2,5);
- pause regolari: 0,2 s fra due frasi dello stesso pensiero, 0,3-0,4 s fra un pensiero e l'altro;
- la musica sotto «Sei tu» risale in 0,35 s invece che in 0,05: prima tornava su di colpo proprio su «Scrivici»;
- tolto il −3 dB su «Quella accesa?»: il pareggio lo fa già, e il mix lo annullava comunque.
Risultato sulla voce: livello delle frasi da −30,0 a −26,2 dB (deviazione da 1,8 a 1,0 dB), picchi tutti fra −23,1 e −19,8 dB, pause da 0,18 a 0,39 s.
**Resta**: i salti di tono. «Quanto costa?» sale ancora di 7,5 semitoni. Abbassarlo dopo, a macchina, fa la voce metallica: va registrato meglio.

**Domattina dalle 9, piano nuovo.** Le prese corte da cucire (rivelazione, promessa, orgoglio) sono annullate: tre stili cuciti insieme farebbero altri salti. Al loro posto, fino a 4 prese **intere** di Achird con lo stile nuovo `conversazione`: un discorso solo, stessa energia dall'inizio alla fine, l'accento fatto rallentando e non gridando, «Quanto costa?» a voce bassa, il prezzo franco, «Sei tu» che scende. Testo `prove-voce/testo-conversazione.txt` (senza maiuscole battute, tranne ENTRO), copione `prove-voce/copione-conversazione8.json` con la regola per scegliere la presa: salto di tono fra frasi vicine ≤ 4 semitoni, livello con deviazione ≤ 1,2 dB, voce ≤ 27,8 s. Se nessuna presa passa, resta la versione 8.

**Fatto alle 23:52 del 6/12.** `lancio-A-clip-vere-8-achird.mp4`: 29,17 s, −14,5 LUFS, `controlla-reel` verde. Voce in `creativi/studio-social/voci/mc-2026-12-07-campagna-frasi6-achird-v8/`. Misurato **dentro il video finito** (voce più musica): le frasi stavano fra −15,7 e −11,6 dB, ora fra −15,0 e −12,5 (escursione da 4,2 a 2,5 dB); il salto più grande fra due frasi vicine passa da 3,3 a 2,1 dB.

**Collaudo della versione 8 (2026-12-07 00:06)**: «Pronto: sì», più fluida della 7 anche nel video finito (parola più forte sopra la sua frase da +8,4 a +5,6 dB in media; variazione di volume LRA da 3,9 a 2,5 LU), nessun pompaggio, nessuna parola tagliata, «tu» 17,3 dB sopra la musica, scritte a tempo. Referto in `giudizi-2026-12-06/collaudo-8-fluida.md`. Ha trovato:
1. *medio* — la chiamata finale «Scrivici una parola sola: ENTRO» era la frase meno sopra la musica (+8,4 contro +11,3 dB). **Corretto**: sotto la chiamata la musica resta 3 dB giù (`monta.mjs`, terza discesa in `SILENZIO`);
2. *basso* — il compressore toccava anche il parlato normale: il ginocchio 2,8 di ffmpeg vale ±4,5 dB. **Corretto**: ginocchio 1 in `ritocca-voce.py`, con una prova che diventa rossa se la frase al livello mediano scende di 0,5 dB o più;
3. *basso* — quattro pause «dentro un pensiero» sono di 0,13-0,15 s veri, perché la coda di «noi» va oltre il segno di fine frase. Domattina i confini della presa nuova vanno messi sull'audio, non sui segni della trascrizione;
4. *basso* — il limitatore in uscita abbassa il finale di 2,6-4,2 dB su tre parole forti: va rimisurato sulla versione 9.
Il problema principale resta il tono (salto medio 2,7 semitoni, massimo 7,5 su «Quanto costa?»): lo risolve la presa intera di domattina.

**Versione 9 (2026-12-07 00:15)**: `lancio-A-clip-vere-9-achird.mp4`, 29,17 s, −14,7 LUFS, picco vero −1,0 dBTP, `controlla-reel` verde. Voce in `creativi/studio-social/voci/mc-2026-12-07-campagna-frasi6-achird-v9/`. Ricontrollo indipendente: «Pronto: sì».
- **La chiamata finale ora sta sopra la musica come le altre frasi**: +11,1 dB contro +11,0 della frase mediana (nella 8 era 2,9 dB sotto). «Scrivici» 13,7 dB sopra la musica, «ENTRO» 11,4 (erano 10,9 e 8,7). Dopo «tu» la musica risale senza gradini.
- **Il ginocchio a 1 ha cambiato poco**: il parlato schiacciato di più di 1 dB passa dal 52 al 44%. Il motivo vero è il rilevatore del compressore: reagisce in 5 ms, legge 4-5 dB sopra la media e comincia a comprimere 4-8 dB prima della soglia. **Domattina da provare**, misurando quanto parlato resta schiacciato: soglia a +8 dB invece di +4, oppure attacco a 20-30 ms.
- **Il picco vero stava a 0,03 dB dal limite**, per colpa del «clac» della prima luce. Ho provato a rimisurare e riabbassare l'audio in giro: **non va**, perché la codifica AAC sposta il picco a caso. Abbassando di 0,4 dB il picco è salito da −1,0 a −0,7 dBTP; al secondo giro il video è finito a −15,8 LUFS, fuori misura. Quel file è stato scartato. Adesso `monta.mjs` abbassa una volta sola verso −1,5, rimisura e si ferma se il picco resta sopra −1. La cura vera è a monte: il clac passa da −13 a −15 dB (`CLAC_DB`), e vale dal montaggio di domattina.
- Restano uguali: «ENTRO» stacca dalla sua frase di +4,4 dB (+6,3 nella 7), e il limitatore in uscita abbassa di 2,3-4,1 dB tre parole forti del finale.

## Versione 10: l'analisi della versione 9 e il rimontaggio (2026-12-07 01:33)

**In parole semplici.** Nicola ha chiesto: «Analizza il video e capisci da solo cosa non va bene». Sulla versione 9 hanno lavorato due agenti che non l'avevano montata. Il direttore creativo l'ha fatta guardare a quattro titolari simulati. Il collaudo tecnico ha guardato tutti gli 875 fotogrammi. Insieme hanno trovato 25 difetti: alcuni li hanno trovati tutti e due, molti si sistemano nel montaggio, gratis. La versione 10 li sistema, tranne quelli che decide Nicola.

**Cosa cambia per te.** Il video nuovo è `lancio-A-clip-vere-10-achird.mp4`: 29,17 s, −14,2 LUFS, picco vero −1,7 dBTP (nella 9 era −1,0), `controlla-reel` verde. La voce è quella della notte (Achird, versione 9). Stamattina si registra la presa intera.

**Cosa devi fare.** Rispondere alle quattro domande della notte, meglio prima delle 9:
1. la frase del 10%, A o B;
2. le parole dell'etichetta, con o senza «AI»;
3. i 2 secondi girati dal vero a Piacenza;
4. il pulsante «Invia messaggio».

**Cosa non ho verificato.** Il video non l'ho visto su un telefono, né dentro la cornice di Meta. La variante B l'ho provata solo con tempi finti: la voce vera si registra dopo le 9. Il collaudo indipendente della versione 10 è in corso mentre scrivo.

**Cosa è cambiato, e perché** (in grassetto il difetto della versione 9):
- **Il gancio: la via accesa durava meno di mezzo secondo, poi 3 s di quasi nero.** Adesso tutte le luci restano accese finché la voce dice «si spengono», a 1,47 s. Poi parte la stessa catena di Fibonacci, tutta in via2: sinistra, 13 fotogrammi dopo l'alta, 21 dopo la destra. La vetrina tremola a 3,13 s. Il velo nero è più leggero: 0,45, prima 0,6.
- **«Hai un'attività a Piacenza?» era la scritta più piccola, e «Il 6 gennaio» spariva a 0,77 s.** Adesso la domanda è la più grande, su due righe (100 px). La data è piccola (58 px) e resta fino al mese vuoto. «queste luci / si spengono.» entra quando la voce dice «queste».
- **Giorno e notte a caso.** Il portico innevato del mese vuoto ha il colore «sera», un crepuscolo freddo: più scuro, meno colore, blu nelle ombre (`sera` in `monta.mjs`). Anche la serranda ne ha un po' (0,4).
- **La serranda saltava in su al taglio di 7,10 s, e l'uomo alzava le mani nel vuoto.** Adesso è un'inquadratura sola, con la clip «serranda»: era già pagata e mai usata, e sale piano per tutti i 3,5 s. L'inquadratura «negozio» è uscita. La scritta va su tre righe, «Ma tu, / la serranda / la alzi lo stesso.», e l'ultima entra su «la alzi». Non resta più un «la» da solo.
- **Si vedeva solo pane, e due titolari di merceria si fermavano a 8 s.** Le due schede adesso mostrano tre negozi disegnati: merceria (gomitolo), forno (pagnotta), fiorista (fiori). La scheda di via4 è 40 px più giù, così le righe stanno tutte dentro.
- **«anche a negozio chiuso» mostrava lo stesso uomo alla serranda, di giorno.** Adesso c'è la sera di chi ordina dal divano, con lo schermo sfocato e la notifica «Nuovo ordine». La scritta sta in alto e continua «Con MyCity / ti ordinano online».
- **La vetrina accesa sotto la scheda della pagina anticipava il finale.** Adesso è sfocata (`sfuma: 16`) e più scura (velo 0,5).
- **Le consegne coprivano le mani, e si vedeva lui che lavora, nessuna consegna.** Adesso c'è la clip «sacchetto», col sacchetto passato di mano alla porta, già pagata e mai usata. La scritta sta in alto.
- **La stessa bottega tre volte.** Lo 0 € e «Se non vendi, non paghi» stanno in un'inquadratura sola: «Quanto costa?», poi «0 €», poi in alto «0 € per entrare.» e sotto «Se non vendi, non paghi.». Adesso la bottega compare due volte.
- **Il 10% era una diapositiva grigia.** Adesso c'è un velo al 50% sulle mani che incartano, e la scritta «Se vendi, / il 10%.» ha la grandezza di «Se non vendi, non paghi». Sotto c'è il confine: «sugli ordini da MyCity» (è vero: registro-fatti, `pricing.commissione`).
- **La lista dei nomi stava sotto «10% anche sui clienti di sempre».** Diceva «ogni tuo cliente = 10% a noi». Adesso la frase compare intera e col punto, senza lista. I nomi arrivano solo con «I clienti / restano tuoi.» (in evidenza TUOI). Sul telefono c'è un avvicinamento lento: prima era un fermo immagine di 2 s.
- **«Scrivici ENTRO» senza audio si leggeva «entro quando?».** Adesso: «Scrivici la parola / “ENTRO”». Il fumetto è più piccolo, «inviato» è tolto, e dopo «ENTRO» il fumetto pulsa piano ogni 1,2 s.
- **Scatti.** Tutte le clip vanno a velocità 0,9375 (30/32): ogni fotogramma della clip è uno del video, nessuno si ripete.
- **Il bordo della fascia scura si vedeva come una riga.** Adesso sfuma in 280 px con una curva dolce.
- **L'etichetta al centro per 29 s.** Adesso è piccola (27 px), in basso a destra, con un'ombra scura stretta. Le parole restano «Scene e voce ricostruite» finché Nicola non sceglie.
- **Clip impastate.** Il 10% scende a ingrandimento 1,15 (era 1,5). Gli avvicinamenti su via2 e via5 sono dimezzati.

**La variante B della frase del 10%** (`prove-voce/copione-conversazione8-B.json`, `testo-conversazione-B.txt`): «Se vendi con MyCity, il dieci per cento. Anche coi clienti di sempre. Al banco, niente. I clienti restano TUOI.» «Quanto costa?» esce, per stare nei tempi. La proposta del direttore era «ci paghi la consegna» e «in negozio, niente». **Non si usa:** il registro dice che il 10% copre tutto il servizio, non solo la consegna, e che vale anche sul ritiro in negozio. «Al banco, niente» invece è vero: quello che il cliente compra di persona, fuori da MyCity, non paga niente. Il montaggio segue già da solo le frasi di B: la scritta diventa «10% anche coi / clienti di sempre.» e sotto «Al banco, niente.». Con tempi finti B arriva a 28 s di voce e a 30,3 s di video: **è a rischio di sforare**. Se la presa vera supera i 27,8 s ci sono due strade: accorciare la coda del cartello (`CODA_CARTELLO`, minimo 1,8 s) oppure restare sulla A.

### Dettagli tecnici
- `montaggio.html`: `testo()` accetta `|` per andare a capo e `poi: [k, t]`, cioè le parole dalla k in avanti entrano al tempo t. Nuove: `banda()` con sfumatura smoothstep di 280 px, `domandaV`/`dataV`, `IC`/`icona3`/`NEGOZI` (i disegni), `SHV.zeroNonVendi`/`zeroSolo`, il fumetto che pulsa. Tempi nuovi passati da `monta.mjs`: `queste`, `alzi`, `nonvendi`, `banco`.
- `monta.mjs`:
  - `SOTTO.serrandaSola` e `SOTTO.lunaSera` prendono il posto di serranda1 e luna nella versione parlata. `negozio` e `nonvendi` hanno durata 0;
  - `luciVia2` ha quattro tappe: `[spegni, +13 fotogrammi, +21, max(tranne − 0,3, …)]`, e il modo `spegni` di `luciPortico` è cambiato di conseguenza;
  - nuove le funzioni `sera(k)` (eq e colorbalance) e `sfuma` (gblur);
  - `CLIENTI` e `RESTANO` seguono la variante del copione.
- Le copie della versione 9 di `monta.mjs` e `montaggio.html` stanno nella cronologia git (commit `ab0033b75`).

## Versione 11: le correzioni dopo il giudizio e il collaudo della versione 10 (2026-12-07 02:00)

**In parole semplici.** La versione 10 l'hanno guardata di nuovo due agenti che non l'avevano montata. Il direttore creativo l'ha data **gialla**: nessuno dei quattro titolari simulati scriverebbe ENTRO, soprattutto per la frase del 10% e per l'aria finta. Il collaudo tecnico l'ha data **non pronta**: 12 difetti nuovi, nati proprio dalle correzioni della notte. La versione 11 sistema tutti quelli che si sistemano nel montaggio, gratis. Restano quelli che decide Nicola e quelli che chiedono clip nuove (spesa).

**Cosa cambia per te.** Il video nuovo è `lancio-A-clip-vere-11-achird.mp4`: 29,17 s, −14,2 LUFS, picco vero −1,7 dBTP, `controlla-reel` verde (resta solo l'avviso noto sul giro). La voce è ancora quella della notte. I quattro referti stanno in `giudizi-2026-12-07/`.

**Cosa devi fare.** Le stesse quattro risposte di prima (la frase del 10%, l'etichetta, i 2 secondi girati dal vero, il pulsante). In più, se scegli B: «Al banco, niente» oppure «Quello che vendi in negozio resta tutto tuo» (vedi sotto).

**Cosa non ho verificato.** Non l'ho visto su un telefono, né dentro la cornice di Meta. La variante B è provata solo con tempi finti. Il ricollaudo della versione 11 è in corso mentre scrivo.

**Cosa è cambiato, e perché** (in grassetto il difetto della versione 10):
- **La serranda saliva da sola e compariva una terza mano sul vetro.** Guardata fotogramma per fotogramma, la clip «serranda» mostra l'uomo che spinge la sbarra solo nel primo secondo e un decimo. Dopo la lascia e la serranda sale da sola, poi riscende. Adesso si usa solo quel tratto, rallentato a 0,6 coi fotogrammi fusi: le mani restano sulla sbarra per tutta l'inquadratura. Il colore «sera» sale a 0,7, perché dopo il mese vuoto l'alba piena era un salto.
- **La scritta del 10% copriva le mani che legano il pacco.** Adesso sta in alto. Il banco resta anche per «Anche dei clienti di sempre», così il divano non torna sotto il prezzo. Sotto resta il confine «Solo sugli ordini da MyCity.» fino a «E restano tuoi» (prima restava 0,8 s). Poi la scritta diventa «10% anche / sui clienti di sempre.», intera e ferma.
- **La via dietro la scheda di via4 ripeteva 2 fotogrammi, ed era sempre l'interno del forno.** Adesso va a 0,9375 ed è sfocata dietro la scheda.
- **La vetrina sotto «Mandi le foto» era quasi nera e ferma 1,2 s: una diapositiva.** Adesso è meno sfocata (8, era 16), con un avvicinamento lento.
- **Nelle consegne si vedeva la casa americana.** Adesso l'inquadratura è più stretta sulle mani e più scura. La casa non sparisce del tutto: per toglierla serve una clip nuova (spesa).
- **Lo «0 €» spariva di colpo.** Adesso sfuma in un quarto di secondo prima di «0 € per entrare.». La bottega dietro è un po' sfocata, così non sembra la stessa scena di prima.
- **«anche a negozio chiuso» restava intera solo 1,07 s.** Adesso la scritta compare tutta insieme, e l'inquadratura può durare fino a 1,6 s.
- **Il cartello finale era arancio piatto, fermo 4,3 s: «un cartello dei cantieri».** Adesso l'arancio è all'84% sopra la via buia con la vetrina accesa, che si muove piano dietro.
- **L'etichetta in basso a destra copriva la vetrina accesa.** Adesso sta in basso a sinistra. Le parole restano «Scene e voce ricostruite» finché Nicola non sceglie.
- **Le parole entravano troppo piano: la frase era intera dopo che la voce l'aveva già detta.** Adesso entrano con 0,045 s fra una parola e l'altra (prima 0,07), e ognuna ci mette 0,22 s (prima 0,28).
- **Clip troppo corte.** Se un'inquadratura chiede più clip di quella che c'è, la velocità scende quanto basta coi fotogrammi fusi, invece di fermare l'ultimo fotogramma. Sotto 0,92 di velocità i fotogrammi si fondono sempre: nessuno si ripete.

**La frase di B sul negozio.** Il direttore propone «Quello che vendi in negozio resta tutto tuo» al posto di «Al banco, niente». Tutte e due dicono una cosa vera: quello che il cliente compra di persona, fuori da MyCity, non paga niente. Ma «in negozio» è ambiguo: anche un ordine fatto su MyCity e **ritirato in negozio** paga il 10% (registro-fatti, `pricing.commissione`). «Al banco» lo dice meglio. Decide Nicola.

**Cosa resta, e di chi è.**
- Di Nicola: la frase del 10%, le parole dell'etichetta, i 2 secondi girati dal vero, il pulsante. Il direttore dice che la leva più forte contro l'aria finta sono i 2 secondi dal vero.
- Spesa (rosso): la casa americana nelle consegne e il divano che torna due volte si tolgono solo con clip nuove.

### Dettagli tecnici
- `monta.mjs`:
  - `serrandaSola` passa a `ss 0, v 0.6, sera 0.7`; `via4` a `v 0.9375, sfuma 10`; `pagina` a `sfuma 8, spingi 0.05`; `consegne` a `z 1.2, py 0.6, sera 0.35`; `zero` aggiunge `sfuma 5`;
  - nuova `chatVetrina` (portico, `luci 'vetrina'`), messa al posto di `chat` nella versione parlata;
  - nuovo tempo `clientiDieci`, e `banco` ora si misura da `dieci`; l'aggancio di `clienti` è `RESTANO`; `LUNA_MAX` passa a 1,6;
  - `durClip` sta fuori da `if (VERO)`, e serve alla velocità automatica; i fotogrammi fusi (`framerate`) partono sotto 0,92 (prima 0,75).
- `montaggio.html`: `testo()` con 0,045 s e 0,22 s; `SHV.dieci` in due tempi; `zeroNonVendi` con lo 0 € che sfuma; `luna` fissa; `SH.chat(tl, sopra)` con l'arancio all'84%; l'etichetta a sinistra.
- Le copie della versione 10 di `monta.mjs` e `montaggio.html` stanno nella cronologia git.

## Versione 12: le correzioni dopo il collaudo della versione 11 (2026-12-07 02:33)

**In parole semplici.** Il collaudo della versione 11 ha detto **non pronta, ma il grave è risolto**: l'uomo spinge la serranda fino all'ultimo fotogramma. Ha trovato un difetto medio nuovo e quattro lievi, tutti gratuiti. La versione 12 li sistema, e toglie anche il divano ripetuto.

**Cosa cambia per te.** Il video è `lancio-A-clip-vere-12-achird.mp4`: 29,17 s, −14,2 LUFS, `controlla-reel` verde (resta l'avviso noto sul giro). Voce e testo sono quelli della 11.

**Cosa devi fare.** Niente di nuovo: restano le quattro scelte della card.

**Cosa non ho verificato.** Non l'ho visto su un telefono. Il ricollaudo della versione 12 è in corso mentre scrivo.

**Cosa è cambiato, e perché** (in grassetto il difetto della versione 11):
- **La serranda reggeva per 2 fotogrammi: con la voce nuova delle 9 l'uomo avrebbe lasciato la sbarra.** Adesso il limite è scritto nel codice: la clip «serranda» ha `fino: 1.08`, cioè l'ultimo istante in cui la mano spinge. Se l'inquadratura si allunga, la velocità scende da sola (oggi 0,589). Sotto 0,5 il montaggio avvisa di ricontrollare i fotogrammi fusi uno per uno.
- **Lo stesso divano due volte, con gli stessi secondi di clip.** Il divano coi nomi adesso parte da 1,6 s della clip, dove finisce il primo, ed è più stretto (1,3 invece di 1,15). La zona sfocata è ingrandita con lui. Ho controllato a 1,6, 2,2, 2,8 e 3,45 s: il telefono resta dentro.
- **«ti ordinano online» intera solo 0,63 s.** Adesso entra 0,05 s prima e in 0,2 s, invece di 0,35.
- **«Quanto costa?» diventava «0 € per entrare.» in un fotogramma, con due «0 €» insieme.** Adesso «Quanto costa?» sfuma in 0,15 s, lo 0 € grande e «per entrare» in 0,2 s. «0 € per entrare.» arriva fra 0,12 e 0,32 s.
- **La scritta del 10% cambiava in un fotogramma.** Adesso la prima frase sfuma via in 0,1 s e la seconda entra fra 0,08 e 0,2 s: mai due frasi leggibili una sopra l'altra. Il confine «Solo sugli ordini da MyCity.» non si muove: la seconda frase, più piccola, scende di 18 px apposta (misurato sulle prove: prima il confine saltava di 18 px).
- **Dietro la pagina si riconosceva di nuovo la vetrina accesa del finale.** Adesso il terzo destro dello sfondo è più scuro.
- **La skill diceva etichetta di 34 px, il montaggio ne usa 27.** Allineata la skill a quello che si fa dalla versione 10.

**Cosa resta, e di chi è.** La mano sinistra che si fonde con la sbarra per 0,3 s e la casa americana nelle consegne sono difetti delle clip: si accettano, oppure servono clip nuove (spesa). L'etichetta passa ancora sul festone di lucine nel primo secondo e mezzo.

### Dettagli tecnici
- `monta.mjs`: nuova proprietà `fino` (l'ultimo istante buono della clip), usata dalla velocità automatica insieme alla durata della clip; avviso sotto velocità 0,5. `clienti` a `ss 1.6, z 1.3, sfoca [300, 690, 590, 840], vicino [0.03, 596, 1107]`.
- `montaggio.html`: `testo()` accetta `sottoIn` (la durata della dissolvenza della seconda riga); `zeroNonVendi(t, domanda)` con le tre dissolvenze; `SHV.dieci` con `DIECI_DY = 18` e le due frasi ritagliate sopra 540 px, il confine sotto disegnato a parte; `pagina` con la sfumatura scura a destra.

## Versione 13: le correzioni dopo il collaudo della versione 12 (2026-12-07 03:00)

**In parole semplici.** Il collaudo della 12 l'ha data **non pronta, ma senza gravi**: 6 correzioni vere su 6, ma tre con un effetto collaterale. La 13 sistema i tre difetti nuovi e le due fragilità segnalate.

**Cosa cambia per te.** Il video è `lancio-A-clip-vere-13-achird.mp4`: 29,17 s, −14,2 LUFS, `controlla-reel` verde. Voce e testo sono quelli della notte.

**Cosa non ho verificato.** Non l'ho visto su un telefono. Il ricontrollo mirato della 13 è in corso mentre scrivo.

**Cosa è cambiato, e perché** (in grassetto il difetto della versione 12):
- **Scurire lo sfondo della pagina l'aveva fatta tornare quasi ferma (1,07 s di fermo).** Adesso l'avvicinamento lento è più forte (0,09, era 0,05) e la sfumatura scura più leggera (al massimo 0,45, era 0,75). Misurato: zero fermi a −45 dB.
- **«per entrare» diventava grigia di colpo e sfumava sopra «Se non vendi».** Era disegnata sotto la fascia scura della riga nuova. Adesso sta sopra la fascia, e la transizione parte 0,15 s prima della voce: quando entra «Se», lo 0 € grande e «per entrare» sono già spariti.
- **La dissolvenza del 10% toglieva 0,17 s alla seconda frase.** Adesso dura 0,1 s e parte 0,05 s prima.
- **Il limite della serranda era a 1,08 s, ma a 1,094 s la mano è già mossa.** Adesso è 1,06 s (velocità 0,578).
- **I due divani reggevano sui numeri, non sul codice.** Adesso le due inquadrature hanno lo stesso `tratto: 'divano'`, e se usano gli stessi secondi di clip il montaggio si ferma con un errore. Provato: con il secondo divano spostato a 1,0 s il montaggio si ferma («clienti e luna usano gli stessi secondi della clip “telefono” (1,00-1,51 s)») e il video non nasce.

**L'etichetta resta dov'è, e perché.** Il collaudo chiede di toglierla dalle lucine, dalla mano col telefono e dal pacco. Ma deve stare su ogni fotogramma e dentro la zona che Meta lascia libera: sotto i 1250 px dall'alto non si può scendere. In tutte le 13 inquadrature quella striscia passa sopra qualcosa, e spostarla da una scena all'altra la farebbe saltare. A 27 px con l'ombra scura si legge ovunque (lo conferma il collaudo). Se Nicola sceglie le parole nuove, si rivede anche il posto.

### Dettagli tecnici
- `monta.mjs`: `serrandaSola.fino` 1,06; `pagina.spingi` 0,09; `tratto: 'divano'` su `lunaSera` e `clienti`, con il controllo `usati` nel ciclo delle inquadrature, che stampa anche il tratto di clip usato.
- `montaggio.html`: `zero` chiama `zeroNonVendi` 0,15 s prima di `nonvendi`, e «Se non vendi» entra a `t − 0,15`; `SHV.dieci` con dissolvenza di 0,06 s + 0,06 s che parte a `clientiDieci − 0,05`; la sfumatura della pagina a 0,38-0,45.

## Versione 14: il ricontrollo della versione 13 e l'ultimo fotogramma (2026-12-07 03:19)

**In parole semplici.** Il ricontrollo indipendente della 13 l'ha data **pronta**: nessun difetto grave o medio. Restava un lieve di un solo fotogramma, a 17,50 s: «Quanto costa?» e «0 € per entrare.» si vedevano insieme. La 14 lo toglie. Il confronto fotogramma per fotogramma con la 13 dice che cambiano solo i fotogrammi 526-529 (sotto 40 dB); tutti gli altri restano sopra 49,6 dB, cioè solo rumore di compressione. L'audio è identico.

**Cosa cambia per te.** Il video della notte è `lancio-A-clip-vere-14-achird.mp4`: 29,17 s, −14,2 LUFS, `controlla-reel` verde.

**Cosa non ho verificato.** I fotogrammi 523-530 della 14 li ho guardati io, che li ho montati: il ricontrollo indipendente è sulla 13, ed è stato lui a chiedere di guardare solo questo tratto. Non l'ho visto su un telefono.

**Cosa è cambiato.**
- «0 € per entrare.» comincia a comparire a 0,15 s, quando «Quanto costa?» è già sparita (prima a 0,1 s: un fotogramma le mostrava tutte e due).
- Il blocco sui secondi ripetuti ora vale per ogni clip, non solo per i divani, con un margine di 0,06 s (due fotogrammi della clip). Chi riusa una clip apposta lo scrive in tutte e due le inquadrature: `riuso: '<motivo>'`. Oggi lo dichiarano la via (via1, via2, via5, cartello) e la bottega (via4 e zero). Provato in due casi: un divano a 0,04 s dall'altro e la bottega senza `riuso`. Tutti e due fermano il montaggio con l'errore, e il video non nasce.
- Il ricontrollo avverte: a −40 dB, una soglia più severa, la pagina ha ancora 1,1 s quasi fermi. Se si scurisce ancora lo sfondo, il fermo torna.

## Versione 15: le correzioni di Nicola sulla versione 14 (2026-12-07 13:06)

**In parole semplici.** Nicola ha chiesto cinque cose. Primo: togliere la scritta «Scene e voce ricostruite». Secondo: ridire «Arriva il mese vuoto» con un'altra intonazione. Terzo: mettere immagini vere al posto delle icone dei negozi. Quarto: non dire più «anche dei clienti di sempre» dopo il 10%. Quinto: guardare bene le frasi dette male. La versione 15 fa tutte e cinque. La voce è nuova e intera, letta di fila: un ascolto severo le dà 5 su 5, la voce vecchia ne prendeva 1 o 2 su quattro frasi.

**Cosa cambia per te.** Il video è `lancio-A-clip-vere-15-achird.mp4`: 27,0 s (era 29,2), −14,5 LUFS, `controlla-reel` verde. Il collaudo indipendente è in `giudizi-2026-12-07/collaudo-15.md`.

**Cosa devi fare.** Niente sul montaggio. Se vuoi foto vere di frutta e verdura, caffè e vino, devi aprire alla sessione l'archivio di foto libere: `commons.wikimedia.org` e `upload.wikimedia.org`.

**Cosa non ho verificato.** Le foto delle schede sono ritagli piccoli delle nostre scene (128 px allargati a 456 px): si capisce che è cibo, ma non sono nitide come una foto vera. La voce l'ha giudicata un modello di Google, non un ascoltatore umano.

**Le frasi dette male nella versione 14** (ascolto severo, `prove-voce/voce-15-achird/ascolto-voce-vecchia-v14.md`):
- «Sei tu» mangiato in 0,32 s (1 su 5) → ora 0,45 s di voce, con una pausa prima e una dopo, e il tono che scende (5 su 5).
- «Anche dei clienti di sempre» (1 su 5: «la clausola scritta in piccolo letta in fretta») → tolta dalla voce e dallo schermo.
- «Quanto costa?» (2 su 5: «domanda finta da televendita») → tolta.
- «ANCHE» urlato (2 su 5) → detto normale.
- «E restano TUOI» (2 su 5: «troppo recitata») → «I clienti restano tuoi.», calma.
- «Arriva il mese vuoto» con la «voce da funerale» (3 su 5) → detta come una constatazione fra colleghi, a tono medio (4,5 su 5 sulla presa grezza, 5 su 5 sulla voce finita).

**Cosa è cambiato nei file.**
- Voce: copione `prove-voce/copione-conversazione15.json`, stile `conversazione15` in `voce-gemini.mjs` (una riga di regia per ogni frase criticata), freno della durata verde (29,23 s stimati). Due prese intere. Ha vinto la prima (`prove-voce/voce-15-achird/`). Ho segnato i confini delle 16 frasi in `copione-conversazione15-P1.json`, con pause più larghe di quelle del copione 8: senza le due frasi tolte c'è aria. Le misure: livello con deviazione 0,8 dB, pause da 0,19 a 0,48 s. Il tono di «Tutte...» misura alto (14 semitoni contro 2-8), ma all'ascolto «non è affatto alta né stonata».
- `montaggio.html`: la scritta `etichetta` non si disegna più. Al posto delle icone ci sono le foto `foto-prodotti/<chiave>.jpg`: Forno, Alimentari, Pasticceria, tutte ritagliate da `immagini-vere-2026-12-05/bottega.png`. Per cambiare negozio basta cambiare il file e una riga, `FOTO_PRODOTTI`. Lo schermo dei clienti mostra «10% anche… clienti di sempre» solo se la voce lo dice.
- `monta.mjs`: `CLIENTI` vale `null` se la voce non dice né «Anche dei» né «Anche coi», e allora `clientiDieci` è `null`. Il cartello finale prende la clip da 0,00 a 3,43 s a velocità 0,78: prima finiva la clip e restava un fermo immagine sotto il cartello.
- Le icone disegnate restano nel codice (`IC`, `icona3`), archiviate e non usate.
- La dichiarazione dell'AI si sposta alla pubblicazione: l'etichetta «Informazioni sull'AI» di Meta. È da verificare con @legale-privacy prima della firma (AI Act, art. 50).

## Versione 16: le correzioni del collaudo della versione 15 (2026-12-07 13:53)

Il collaudo indipendente della 15 (`giudizi-2026-12-07/collaudo-15.md`) ha detto «non pronto»: tre difetti gravi nati togliendo le due frasi, tutti in punti che nella 14 erano a posto. La 16 li corregge senza registrare niente. Il file è `lancio-A-clip-vere-16-achird.mp4`: 27,0 s, −14,4 LUFS, controllo della forma verde. Il ricontrollo indipendente è in `giudizi-2026-12-07/collaudo-16.md`.

- **Lo «0 €» che saltava** (15,63 s). Senza «Quanto costa?» lo zero veniva disegnato 200 pixel più in alto, e la fascia scura in alto si accendeva di colpo. Ora lo zero resta dov'era e sfuma, e la fascia entra sfumando insieme a «0 € per entrare.».
- **«La pagina la scriviamo noi.» in anticipo** (0,52 s prima della voce). Il copione 15 non segnava dove comincia «la pagina». Adesso il punto c'è, a 11,11 s, misurato sull'onda e aggiunto con `ritocca-voce.py`; l'audio è identico byte per byte. La scritta parte 0,25 s prima ed entra in 0,2 s.
- **«Solo sugli ordini da MyCity.» troppo breve** (0,8 s). Ora entra 0,3 s prima di «il dieci», in 0,15 s. La voce non la dice, quindi entrare prima non anticipa niente.
- **I quattro minori.** «ti ordinano online» entra 0,15 s prima. Il taglio sulla pagina cade 0,04 s prima di «Mandi», così «anche a negozio chiuso.» resta 1,2 s. La voce ha una dissolvenza di 10 millesimi all'attacco, contro il «tic» che si sentiva a ogni giro. Le foto delle schede sono ritagliate dalla clip della bottega a piena risoluzione (1080×1920), non più dalla foto a 720. «Pasticceria» diventa «Panificio», perché i panini non sembravano brioche. Le foto di prima sono in `foto-prodotti/archivio-v15/`.

## Spot B e C: i due fratelli dello spot A (2026-12-07 13:53)

Nicola, 12:33: «creare altri 2 video uguali, con l'obiettivo di essere dei spot… un po' diversi… solo alimentari: panificio, frutta e verdura, caffè, vino». Stesse clip già pagate, stessi colori, stessa chiusura ENTRO; storie diverse. Si montano con:

`node monta.mjs vero --parlato --spot B --clip clip-vere-2026-12-05 --voce-dir prove-voce/voce-spotB-achird --out lancio-B-clip-vere-1-achird.mp4` (e `--spot C` con `voce-spotC-achird`).

- **Spot B, «Hai venduto a serranda chiusa».** La serranda che scende la sera. La signora che ordina dal divano, con «Nuovo ordine». La mattina la serranda sale e il negoziante incarta. Il sacchetto alla porta «all'ora che ha scelto lei». La via buia con la vetrina accesa, come «Sei tu» dello spot A. Poi il 10% con «di commissione», «Se non vendi, non paghi.» sul portico vuoto, la pagina con le foto, i clienti, il cartello ENTRO. Voce in `prove-voce/voce-spotB-achird/`, giudizio d'ascolto 5 su 5.
- **Spot C, «la spesa da più botteghe».** Una cliente fa la spesa sul telefono. «Il pane, la frutta, il caffè, il vino.» una parola per volta sul banco del pane. La scheda «Il suo ordine» con Forno, Frutta e verdura, Torrefazione, Enoteca e «Un ordine solo, una consegna». Poi chi prepara e chi porta, «la tua bottega» sulla porta della bottega, «Entrare non costa niente. Se non vendi, non paghi.», il 10% «su quell'ordine», i clienti, il cartello. Voce in `prove-voce/voce-spotC-achird/`, giudizio d'ascolto 4,5 su 5.
- **Il primo secondo** di tutti e due dice «Hai una bottega a Piacenza?», come lo spot A dice «Hai un'attività a Piacenza?».
- **Onestà.** Nessun nome di negozio, nessun prezzo, nessun tempo di consegna. Nello spot C l'ordine da più botteghe è una possibilità («può»): oggi la bottega vera è una sola. Il vino a domicilio vuole il controllo dell'età: va chiesto al legale prima di pubblicare C.
- **I punti dentro le frasi** (dove cambia una scritta) sono nei copioni `copione-spotB2-P1.json` e `copione-spotC4-P1.json`, campo `punti`; `parlato.py` e `ritocca-voce.py` rifanno la stessa voce byte per byte.

## Versione 17: i sei ritocchi del ricontrollo della 16 (2026-12-07 14:16)

Il ricontrollo della 16 (`giudizi-2026-12-07/collaudo-16.md`) dice «pronto con riserve»: i tre gravi della 15 sono chiusi, nessun grave nuovo, sei minori. La 17 li fa tutti, senza registrare niente. Il file è `lancio-A-clip-vere-17-achird.mp4`: 27,0 s, −14,4 LUFS, verde.

- **«Tutte…» non salta più.** Prima era centrata da sola e scattava di 226 pixel a sinistra quando arrivava «tranne una.». Ora sta già nella sua posizione finale, e «tranne una.» sfuma accanto in 0,15 s. Per farlo, `testo()` accetta `sottoHtml`, cioè una riga sotto con dentro una parte che sfuma.
- **«la alzi lo stesso.» resta più a lungo.** Entra tutta insieme in 0,15 s invece che una parola alla volta, e resta intera più di 1 s. `poi` accetta un terzo numero, la durata: con quella, le parole entrano insieme.
- **«ti ordinano online»** parte 0,27 s prima della voce ed entra in 0,1 s.
- **«Se non vendi, non paghi.»** entra 0,05 s prima, e il taglio sul 10% cade 0,03 s prima di «Se vendi» invece di 0,1 s.
- **Il «tic» all'attacco della voce** ha una dissolvenza di 20 ms invece di 10. La voce comincia a parlare a 24 ms, quindi la parola non si tocca.
- **Le foto Forno e Alimentari** sono ritagliate più a destra, senza lo stipite blu della porta. Quelle della 16 sono in `foto-prodotti/archivio-v16/`.

## Spot B versione 3, spot C versione 2, spot A versione 18 (2026-12-07 15:09)

**In parole semplici.** Il direttore creativo (`giudizi-2026-12-07/giudizio-spot-B-C.md`) ha dato lo spot B «pronto con riserve» e lo spot C «non pronto». Il collaudo tecnico (`collaudo-spotB-2.md`, `collaudo-spotC-1.md`) ha aggiunto un difetto grave di onestà su C e una promessa di troppo su B. Le nuove versioni li correggono tutti, con zero euro: niente clip nuove, solo frasi rifatte col piano gratuito di Google e montaggio. Ricontrollo indipendente in corso: `collaudo-18.md`, `collaudo-spotB-3.md`, `collaudo-spotC-2.md`.

**Le frasi, che sono la cosa che Nicola ha chiesto di curare di più.**
- Spot B. Prima diceva «Quando riapri, lo prepari tu.», ora dice «Lo prepari tu, quando riapri.». La frase vecchia finiva salendo, come una domanda: Praat misura +6,8 semitoni negli ultimi 60 ms. Anche con una regia nuova, due prese su tre salivano ancora, perché un «tu» in fondo alla frase tende a salire. Girata, la frase scende e fa coppia con quella dopo: «Lo prepari tu… Glielo portiamo noi…».
- Spot B. Prima diceva «all'ora che ha scelto lei», ora dice «nella fascia che ha scelto lei». La cliente sceglie una fascia di consegna, lunga da un'ora e mezza a tre ore e mezza, non un'ora precisa (registro, `consegna.fasce-orarie`).
- Spot C. «In quell'ordine puoi esserci anche tu.» prende il posto di «Nel suo ordine può esserci anche la tua bottega.». Prima diceva «Se vendi, il dieci per cento su quell'ordine.», ora dice «Se vendi, su quell'ordine paghi il dieci per cento.»: la frase vecchia non aveva il verbo, e a orecchio si poteva capire «se vendi il dieci per cento».
- Le frasi nuove sono **innestate** nelle prese di stamattina, che avevano preso 5 e 4,5 su 5 all'ascolto. Si cambia solo la frase, e la voce resta quella. All'ascolto non si sente nessuna cucitura, e il volume delle frasi resta entro 0,9 dB.
- È nata **`prove-voce/intonazione.py`**: una prova che diventa rossa quando una frase col punto finisce salendo come una domanda. Sulla voce B vecchia è rossa; sulle nuove B e C e sullo spot A è verde. Sull'intonazione il giudice a parole di Google non serve: ha chiamato «domanda» anche una presa che scendeva di 8 semitoni.

**Le immagini.**
- Spot B. Sotto «Hai venduto a serranda chiusa.» non c'è più la vetrina accesa, che diceva il contrario ed è il finale dello spot A. Ora c'è la serranda tirata giù, con sopra la notifica «Nuovo ordine». Nessuna clip ha la serranda chiusa del tutto: questa è la fine della clip che scende, quasi ferma. La porta col sacchetto è stretta 1,5 volte e più scura, così la casa americana si vede meno.
- Spot C. Prima, nell'apertura, si vedeva un telefono con tre negozi col pulsante «Ordina». Ora la domanda «Hai una bottega a Piacenza?» è la scritta più grande, e sotto c'è la scheda «Il suo ordine» con l'etichetta **«esempio»**, ancora vuota. La scheda si riempie riga per riga sulle parole pane, frutta, caffè, vino. Su «anche tu» si aggiunge la riga «La tua bottega». Il collaudo tecnico aveva fermato l'elenco di negozi, perché fa credere a un MyCity già pieno, mentre oggi la bottega vera è una sola.
- Spot C. Il 10% ha un'inquadratura diversa del banco, e «I clienti restano tuoi» va sulla serranda che sale: prima banco e sacchetto tornavano identici. Sotto «Entrare non costa niente» la musica scende di 3 dB.
- In tutti e tre la musica sfuma in 0,5 s e finisce 0,1 s prima dell'ultimo fotogramma. Nello spot B si spezzava a −34 dB, perché il video si chiudeva prima della fine della dissolvenza.
- Spot A, versione 18. «Se non vendi, non paghi.» entra tutta insieme, così resta intera più a lungo. Era l'ultimo minore del ricontrollo della 17.

**I file.** `lancio-A-clip-vere-18-achird.mp4` (27,0 s, −14,4 LUFS), `lancio-B-clip-vere-3-achird.mp4` (25,1 s, −14,3 LUFS), `lancio-C-clip-vere-2-achird.mp4` (25,8 s, −14,2 LUFS): tutti verdi a `controlla-reel`. Le voci sono `prove-voce/voce-spotB5-achird/` e `voce-spotC5-achird/`, ognuna col suo LEGGIMI. Le prove di montaggio superate stanno nella scratchpad, in `archivio-render/`.

`node monta.mjs vero --parlato --spot B --clip clip-vere-2026-12-05 --voce-dir prove-voce/voce-spotB5-achird --out lancio-B-clip-vere-3-achird.mp4` (e `--spot C` con `voce-spotC5-achird`).

## Spot B versione 6, spot C versione 3: le riserve del ricontrollo (2026-12-07 16:57)

**In parole semplici.** Il ricontrollo indipendente delle 15:50 ha dato lo spot A versione 18 «pronto», e gli spot B versione 3 e C versione 2 «pronti con riserve» (`collaudo-18.md`, `collaudo-spotB-3.md`, `collaudo-spotC-2.md`). Le versioni nuove sistemano sei delle riserve, solo col montaggio e a zero euro. Restano solo cose lievi, scritte sotto. Il ricontrollo finale (`collaudo-spotB-4-C-3.md`, sezioni in fondo) dà **pronti** lo spot B versione 6 e lo spot C versione 3.

**Cosa cambia.**
- Spot B. «Lo prepari tu,» c'è intera dal primo fotogramma del banco. Prima entrava in 0,12 s e restava intera solo 0,67 s, cioè 0,22 s a parola contro un minimo di 0,25.
- Spot B. «nella fascia che ha scelto lei.» arriva 0,27 s prima della voce ed entra in 0,1 s. Così si legge per intero mentre la voce la dice.
- Spot B e C. Il sacchetto alla porta va alla velocità normale della clip, 0,9375, e la finestra sta tutta a destra, più in basso. Le mani passano sotto la scritta, con almeno 58 pixel di margine. Nello spot C il sacchetto resta intero fino al taglio. Nello spot B, dagli 8,43 s, scivola dietro lo stipite della porta, che fa parte della clip: all'ultimo fotogramma se ne vedono circa due terzi. La finestra è già tutta a destra, quindi di più non si può fare. Una prova di mezz'ora prima fermava la clip a 1,7 s. Il motore allora la rallentava a 0,68 e fondeva i fotogrammi, col rischio di mani doppie, quindi è stata scartata. A 0,9375 la clip, che va a 32 fotogrammi al secondo, dà esattamente un fotogramma vero per ogni fotogramma dello spot.
- Spot C. L'etichetta «esempio» della scheda dell'ordine è più grande: lettere bianche da 42 px su fondo terracotta, al posto delle lettere terracotta da 32 px con il bordo.
- Spot C. La pillola «Un ordine solo, una consegna» entra 0,1 s prima e in 0,15 s, così resta intera abbastanza per leggerla.
- Spot B e C. L'audio adesso è lungo esattamente come il video: prima finiva 33 millesimi prima.
- Spot B, versioni 5 e 6. Il ricontrollo di B-4 e C-3 (`collaudo-spotB-4-C-3.md`) ha dato C «pronto» e B «pronto con riserve». La riserva media: spostando la finestra a destra erano tornate la buca delle lettere e le assi azzurre della casa americana, circa il 40% del quadro da 7,40 a 9,00 s. La versione 5 ci metteva sopra un'ombra che segue il sacchetto, cioè il filtro `vignette` di ffmpeg con angolo 1,1. La casa spariva, ma l'inquadratura diventava la più buia dello spot: 24 su 255, mentre le altre stanno a 40. La versione 6 usa un'ombra più leggera (angolo 0,8) e una «sera» più leggera (0,45). In più, in `montaggio.html` c'è una sfumatura scura sul lato sinistro, che entra quando il sacchetto è già passato a destra. Misure su questa inquadratura, in luce media su 255: assi 37 (B-4 60), sacchetto 59 (B-4 56), quadro intero 46 (B-4 57, B-5 37). In `monta.mjs` l'ombra è l'opzione `ombra: [t0, x0, t1, x1, forza]`, che si può usare anche su altre inquadrature.
- Spot C resta alla versione 3. La prova con l'ombra (C-4) era più buia e non migliore: lì il sacchetto dura 1,4 s e la casa si vede poco.

**Cosa resta, lieve.**
- Spot B: le assi azzurre si vedono ancora fra 7,40 e 7,85 s, prima che entri la sfumatura; da 8,00 s hanno il 29-49% della luce di B-4. Al taglio d'entrata del sacchetto la luce scende di 2,6 volte (in B-4 di 1,9).
- Spot C, da 17,47 a 17,70 s: una mano un po' doppia sul banco del 10%, perché la clip lì va a 0,74. È la stessa della versione 2.
- Spot B: nella serranda rallentata le lamelle sono un po' morbide nei fotogrammi fusi, ma la mano è una sola.

**I file.** Quelli da pubblicare sono `lancio-B-clip-vere-6-achird.mp4` (25,1 s, −14,3 LUFS) e `lancio-C-clip-vere-3-achird.mp4` (25,8 s, −14,2 LUFS), tutti e due verdi a `controlla-reel`. Audio e video sono lunghi uguali: 25,100 e 25,767 s. Le prove B-4, B-5 e C-4 restano nella cartella e nel deposito, da non pubblicare. Le versioni di prima restano nel deposito, nei commit di prima. La prova scartata del sacchetto sta nella scratchpad, in `archivio-render/`.

`node monta.mjs vero --parlato --spot B --clip clip-vere-2026-12-05 --voce-dir prove-voce/voce-spotB5-achird --out lancio-B-clip-vere-6-achird.mp4` (e `--spot C` con `voce-spotC5-achird`, `--out lancio-C-clip-vere-3-achird.mp4`).

## Spot A versione 20 e spot B versione 7: le due cose che mancavano secondo Nicola (2026-12-08 00:10)

**In parole semplici.** Il 7/12 alle 23:09 Nicola ha scritto: «la C è perfetta, invece la A e B rianalizzale». Poi: «sono tutte bellissime e perfette, però a quelle 2 manco poco». Poi ha detto i due difetti: «gli errori della A è che va veloce e la B quando cambia la clip il modo in cui parla è strano». Infine: «riesci a diminuire ancora di pochissimo la voce per farla sembrare meno robotica», letto come «più lenta». La C resta com'è. A e B ricevono solo questi ritocchi, a zero euro: una presa sola del piano gratuito di Google e il montaggio. Rianalisi del direttore creativo: `giudizi-2026-12-07/rianalisi-A-B-sul-modello-C.md`. Collaudo: `giudizi-2026-12-07/collaudo-A19-B7.md`. Verdetto del ricontrollo indipendente: tutti e due **pronti**. Restano due punti lievi, già noti: le lamelle della serranda un po' morbide nei fotogrammi fusi della A, e «Se non vendi, non paghi.» a 0,27 s a parola, il minimo.

**Spot A, «va veloce».**
- La voce della A non era più svelta della C: 6,4 sillabe al secondo contro 6,3. A correre erano le pause del blocco centrale, da 0,19 a 0,34 s contro 0,40-0,46 nella C, e 15 frasi una dietro l'altra.
- La voce è la stessa registrazione che Nicola ha già sentito (`voce-15-achird`), passata da `prove-voce/allunga-voce.py`. Le pause si allungano in proporzione, da 0,35 a 0,52 s, e restano diverse tra loro. Tutta la voce va il 4% più lenta, col filtro rubberband di ffmpeg, che lascia uguali tono e timbro. Il collaudo non trova segni del filtro.
- La versione 19 aveva tutte le pause corte portate a 0,40 s: otto di fila lunghe uguali, «un metronomo». Per questo c'è la 20.
- Tre tagli (la serranda, la pagina, il banco del 10%) partono 0,12 s prima della frase, nella pausa, come nella C. Prima il fruscio del taglio cadeva sulla prima sillaba.
- La serranda ora dura di più, quindi la clip va a 0,44 invece di 0,52. Il collaudo non trova mani doppie: i bordi sono morbidi solo ingrandendo.
- Video: 29,1 s.

**Spot B, «quando cambia la clip il modo in cui parla è strano».**
- La voce B5 era cucita da tre registrazioni in quattro frasi di fila. Le due frasi innestate stavano 5-6 semitoni sotto le frasi intorno, e il salto cadeva proprio sui cambi di clip.
- La B-7 ha una voce registrata tutta in una presa sola, con le stesse parole (`prove-voce/voce-spotB6-achird/`, regia `spotB6`). Ai cambi di clip il tono salta in media 1,6 semitoni: nella B-6 erano 3,8, nella C sono 3,0.
- La frase del prezzo è rallentata da sola: da 8,5 a 7,4 sillabe al secondo.
- Tutti e 10 i tagli cadono nel silenzio, anche quello a metà di «Lo prepari tu, | quando riapri».
- Video: 27,0 s.

**Attrezzi nuovi.** `prove-voce/allunga-voce.py` allunga una voce finita senza cambiarne il tono: pause, una frase sola o tutta la voce, e ricalcola i tempi su cui il montaggio aggancia le scene. `prove-voce/misura-frasi.py` dà frase per frase pausa, sillabe al secondo, altezza e volume. `prove-voce/intonazione.py` ora ignora un respiro dopo la fine della frase, se è almeno 8 dB sotto la voce: lo leggeva come una nota alta.

**Restano a Nicola, proposti dal direttore creativo e non fatti.**
- Togliere dalla A «Mandi le foto: la pagina la scriviamo noi.»: la frase con la sua pausa dura 2,66 s, quindi la A scenderebbe a circa 26,5 s.
- Mettere la promessa della A su un'inquadratura sola, il divano con «Nuovo ordine», senza la scheda dei tre negozi col pulsante «Ordina». Quella scheda fa credere che ce ne siano già tre; nella C lo stesso problema è stato tolto con la scheda «esempio».

**I file.** `lancio-A-clip-vere-20-achird.mp4` (29,1 s, −14,4 LUFS) e `lancio-B-clip-vere-7-achird.mp4` (27,0 s, −14,2 LUFS), verdi a `controlla-reel`. La C da pubblicare resta `lancio-C-clip-vere-3-achird.mp4`.

`node monta.mjs vero --parlato --clip clip-vere-2026-12-05 --voce-dir prove-voce/voce-A20-achird --out lancio-A-clip-vere-20-achird.mp4` · `node monta.mjs vero --parlato --spot B --clip clip-vere-2026-12-05 --voce-dir prove-voce/voce-spotB6-achird --out lancio-B-clip-vere-7-achird.mp4`
