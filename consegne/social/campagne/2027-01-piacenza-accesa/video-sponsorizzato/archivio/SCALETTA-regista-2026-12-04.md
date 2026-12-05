---
data: 2026-12-04 12:00
tipo: scaletta-video-sponsorizzato
marchio: mycity
campagna: piacenza-resta-accesa
stato: da_approvare
colore: verde la scaletta, rosso la messa in onda e i 21 euro
---

# Il video da sponsorizzare per far entrare i negozi

## In parole semplici
Ti propongo un solo video da 25 secondi, che parla a chi ha un negozio e finisce col messaggio «ENTRO» in privato. Ne esiste già un copione (il lancio del 7 dicembre), ma ha due difetti: parte con 3 secondi fermi su una foto che non abbiamo, e cambia immagine ogni 3-5 secondi, troppo piano per chi scorre. Qui lo riscrivo in 17 inquadrature da circa 1,5 secondi, che si montano oggi con sole schede di testo e disegni, senza spendere. In più ci sono tre aperture diverse da mettere a confronto (gennaio vuoto, le piattaforme che prendono tanto, «non ho tempo per i social») e un secondo video, con te in camera, da girare con il telefono.

## Cosa cambia per Nicola
- Il lancio di lunedì 7 alle 20:30 può uscire senza foto né clip a pagamento. Costo: 0 euro.
- I 21 euro di pubblicità (3 euro al giorno per 7 giorni) non bastano per un test statistico di tre aperture: danno un'indicazione, non una prova. Lo dico meglio più sotto.
- La versione con la tua faccia (Versione B) costa 15 minuti del tuo tempo e nessun euro. È probabilmente quella che convince di più, ma serve il tuo sì.

## Cosa deve fare
1. Dimmi se la Versione A va bene per lunedì («ok A»).
2. Scegli se girare la Versione B questo fine settimana (sabato 5 o domenica 6, verso le 16:30, luce del tramonto): sì o no.
3. Controlla la frase sulle piattaforme («fino al 30%») prima della messa in onda: dice il numero dei costi di consegna di altre app, e va letto da chi cura il lato legale.

## Cosa non ho verificato
- Non ho montato né misurato niente: il controllo automatico (`creativi/studio-social/controlla-reel.mjs`) l'ho letto, non fatto girare su un video. Le soglie che deve passare sono: prima inquadratura entro 2,5 s, inquadratura mediana al massimo 3 s, nessuna oltre 8 s, durata tra 9 e 30 s.
- Se il rilevatore dei tagli riconosca come taglio una scritta che cambia su sfondo uguale: il commento nel codice dice di no (una scritta che cambia arriva a 0,37, la soglia è 0,5). Per questo ogni inquadratura cambia anche sfondo o disegno, non solo il testo.
- Se le voci registrate si possano rifare gratis: sono fatte col modello Kokoro in locale, quindi presumo di sì, ma non l'ho provato. Le frasi nuove sotto sono marcate NUOVA.
- Se i disegni della «via di MyCity» (`illustrazioni-mycity.js`) escano bene in verticale con luci che si spengono: il codice ha l'opzione `spegni`, ma non l'ho resa.
- Il testo parlato dei titolari che ho scritto per la Versione B è una bozza: i fatti che nomina (consegna, 10%) vengono da `registro-fatti.json`, ma come vuoi presentarti tu lo decidi tu.
- Quanti titolari raggiunge la pubblicità e a che costo per messaggio: lo dice Meta solo con l'inserzione pronta.

---

## Le regole che ho rispettato (per chi monta)
- Nessun negozio nominato né riconoscibile (Pane Quotidiano solo dopo il suo sì).
- Mai: «AI», «intelligenza artificiale», «zero commissioni», concorsi, «scarica», «suona», «ordinano».
- Numeri da `registro-fatti.json`: gratis entrare, 10% sui prodotti venduti tramite MyCity (`pricing.commissione`, `pricing.mycity_gratuita`). Non si promette un incasso né un tempo: il piano stesso dice «non lo promettiamo» sul primo ordine, e di ordini consegnati oggi ce ne sono 0.
- Niente bicicletta nei disegni: la consegna in bici è dichiarata non operativa. Si usa il pacco o il sacchetto di carta.
- Zona sicura Meta: testi tra il 14% e il 65% dell'altezza (libero in alto 14%, in basso 35%).
- Formato 9:16, sottotitoli sempre accesi (molti guardano senza audio): ogni frase detta è anche scritta.

---

## Versione A: si monta oggi, senza spesa (25,3 secondi, 17 inquadrature)

Voci: cartella `creativi/studio-social/voci/mc-2026-12-07-campagna/`, i file 0-7 già registrati, durate in `durate.json`. Si mettono nell'ordine, un file per scena parlata, con 0,1 s di pausa tra uno e l'altro. Nessuna frase cambia. Il solo punto che cambia rispetto al copione del calendario è la prima immagine: la foto del portico è sostituita dal disegno della via con le luci di Natale (la frase «queste luci» regge ancora).

Il numero accanto al file è il numero del nome (0.mp3 ecc.).

| # | Secondi | Cosa si vede (sfondo che cambia ogni volta) | Scritta a schermo | Voce |
|---|---|---|---|---|
| 1 | 0,0-1,5 | Disegno della via di MyCity, di sera, luci di Natale accese, caldo. Subito in movimento (le luci ondeggiano dal primo fotogramma). | «Il 6 gennaio» (grande) | file 0: «Il sei gennaio queste luci si spengono.» (2,56 s, parte a 0,0) |
| 2 | 1,5-2,6 | Stesso disegno, luci SPENTE (opzione `spegni`), tinta che scurisce di colpo: è il primo cambio vero. | «queste luci si spengono.» In piccolo: «Per chi ha un negozio a Piacenza» | segue il file 0 |
| 3 | 2,6-3,9 | Scheda crema con icona calendario che sfoglia a gennaio. | «E arriva gennaio.» | file 1: «E arriva gennaio. La gente esce meno.» (2,46 s, parte a 2,6) |
| 4 | 3,9-5,1 | Scheda blu notte, icona strada con pochi passanti. | «La gente esce meno.» | segue il file 1 |
| 5 | 5,1-6,2 | Scheda scura con icona serranda chiusa. | «La serranda» | file 2: «Ma la serranda la alzi lo stesso.» (2,04 s, parte a 5,2) |
| 6 | 6,2-7,3 | Stessa icona, la serranda sale e dentro c'è luce calda (sfondo caldo). | «la alzi lo stesso.» | segue il file 2 |
| 7 | 7,3-9,0 | Disegno della via di MyCity, tutta buia (`accese: 0`). | «Questa è la via di MyCity.» | file 3: «La via di MyCity: qui i clienti possono ordinare anche a negozio chiuso.» (4,55 s, parte a 7,4). Si taglia dopo «via di MyCity» solo se serve a stare nei tempi: non serve. |
| 8 | 9,0-10,5 | Una vetrina della via si accende (`accese: 1`). Zoom piano verso di lei. | «Qui si ordina» | segue il file 3 |
| 9 | 10,5-12,0 | Scheda con icona luna e orologio (le 22:00) e una vetrina accesa. | «anche a negozio chiuso.» | segue il file 3 (finisce a 11,95) |
| 10 | 12,0-13,8 | Scheda gialla, grande: «0 €». | «Entrare non costa niente.» | file 4: «Entrare non costa niente. Paghi il dieci per cento su quello che vendi con noi.» (4,31 s, parte a 12,1) |
| 11 | 13,8-15,2 | Scheda crema, numero grande «10%». | «10%» | segue il file 4 |
| 12 | 15,2-16,5 | Scheda scura con icona sacchetto che esce dalla vetrina. | «solo su quello che vendi con MyCity.» | segue il file 4 (finisce a 16,4) |
| 13 | 16,5-18,3 | Disegno della pagina del negozio che si compone da sola (vetrina, prodotti, orari). | «La pagina la prepariamo noi.» | file 5: «La pagina la prepariamo noi. Le consegne le facciamo noi.» (3,45 s, parte a 16,6) |
| 14 | 18,3-20,1 | Scheda blu con icona pacco di carta che parte dalla vetrina. | «Le consegne le facciamo noi.» | segue il file 5 |
| 15 | 20,1-21,9 | Scheda crema con la lista di tre nomi segnaposto («Marta», «Luca», «Anna») e un cuore. | «I clienti restano tuoi.» In piccolo: «Vedi chi ti compra.» | file 6: «E i clienti restano tuoi.» (1,72 s, parte a 20,2) |
| 16 | 21,9-23,6 | Disegno della via: la tua vetrina accesa, le altre buie (`accese: 1`), luci di Natale accese. | «La tua vetrina può restare accesa.» | file 7: «La tua vetrina può restare accesa. Scrivici ENTRO.» (3,11 s, parte a 22,0) |
| 17 | 23,6-25,3 | Fumetto di una chat con dentro «ENTRO». Ultimo fotogramma = lo stesso disegno del n. 1 (luci accese): il video riparte senza stacco. | «Scrivi ENTRO in privato.» | segue il file 7 |

Conti: 17 inquadrature in 25,3 s, mediana 1,5 s, la più lunga 1,8 s, la prima 1,5 s. Se il controllo boccia il ritmo per tagli non visti, si allunga di 0,3 s e si cambia lo sfondo, non si toglie il cambio.

Suono: nessuna musica di altri. Se si vuole un fondo, uno dei brani liberi già usati dallo studio, a volume basso: la voce e i sottotitoli reggono da soli.

Pezzo che non c'è e va comunque chiesto: nessuno. Tutto in A esiste già o si disegna dal motore (`motore.js`, `illustrazioni-mycity.js`) senza costi.

---

## Tre aperture da mettere a confronto (primi 2 secondi, più un ponte)

Le tre versioni cambiano solo il blocco iniziale (da 0 a 7,3 s nella A, qui sostituito). Dall'inquadratura 7 («Questa è la via di MyCity») il video è identico. Ognuna parla di una paura diversa del titolare.

**Apertura 1, gennaio vuoto** (è la A, quella già scritta, con le luci che si spengono).
- 0-2 s: «Il 6 gennaio queste luci si spengono.» Voce file 0. Perché: l'immagine è vera in qualunque via di Piacenza e il titolare ci vede il suo gennaio.
- Controllo: nessuna promessa, solo un fatto di calendario. Passa.

**Apertura 2, quanto prendono le piattaforme.** NUOVA.
- 0-2,1 s: scheda scura con «30%» enorme. Voce: «Le app di consegna prendono fino al trenta per cento.» A schermo: «Fino al 30%».
- 2,1-4,4 s: scheda calda con «10%». Voce: «Qui, solo su quello che vendi.» A schermo: «Qui il 10%, solo sul venduto.»
- 4,4-7,3 s: inquadrature 5-6 della A (serranda che sale), senza voce nuova.
- Controllo: «fino al 30%» viene dalla ricerca sul negoziante in `CONTESTO_BUSINESS.md` (commissioni delivery 15-30%), non da un fatto firmato in `registro-fatti.json`, e la campagna dice di non confrontarsi con le piattaforme se non con la voce `CONFRONTO`. Quindi: nessun marchio nominato, e va fatta rileggere da chi cura la parte legale prima dell'uso. Mai «zero commissioni»: qui si dice 10%, detto chiaro.

**Apertura 3, «non ho tempo per i social».** NUOVA.
- 0-2 s: scheda crema con le virgolette: «Non ho tempo per i social.» Voce (nostra, una frase di titolare in tono normale): «Non ho tempo per i social.»
- 2-4,2 s: scheda blu: «Infatti non serve.» Voce: «Infatti non serve: la pagina la prepariamo noi.» A schermo: «Non serve: la pagina la prepariamo noi.»
- 4,2-7,3 s: inquadrature 5-6 della A.
- Nel corpo, per non ripetere, si toglie solo la prima metà dell'inquadratura 13: «La pagina la prepariamo noi» (e il file 5 si taglia dopo «noi.» a 1,6 s circa, tenendo «Le consegne le facciamo noi.»).
- Controllo: «la pagina la prepariamo noi» è già nel copione e nei paletti. Non dico «non devi fare niente»: i clienti e l'approvazione dell'anteprima restano al titolare, e non l'ho verificato.

Per tutte e tre: la prima inquadratura cambia entro 1,5 s e dice già il tema scritto, perché senza audio ci sono 0 secondi per spiegarsi.

**Come si legge il confronto, con onestà.** Con 3 euro al giorno, tre aperture a 1 euro l'una stanno sotto il minimo di 2 euro al giorno del piano. Le metto tutte e tre come creatività dentro una sola inserzione e lascio che Meta le distribuisca; dopo 2 giorni guardo quale porta più messaggi ENTRO. Con pochi messaggi sarà un'indicazione, non una certezza. Se dopo due giorni c'è un'apertura con meno di 1 messaggio mentre un'altra ne ha 2 o più, si spegne la prima.

---

## Versione B: con le riprese vere (da proporre a Nicola)

La mia raccomandazione: sì, va girata, ed è con ogni probabilità il formato più forte per convincere un negoziante. Sono d'accordo con te per tre motivi. Primo: il negoziante diffida di chi gli vende servizi digitali (la ricerca sul negoziante lo dice: agenzie, commissioni delivery, piattaforme che affittano il cliente), e una persona vera che dice «le consegne le faccio io» pesa più di una scheda. Secondo: i video di bottega che esplodono hanno una persona vera col telefono, e i nostri reel delle settimane 3 e 4 invece sembravano pubblicità. Terzo: costa 15 minuti e nessun euro, mentre le clip generate costano circa 0,9 dollari a reel (stima) e il pubblico ormai sospetta degli video artificiali. Un limite: è un'ipotesi su un campione che non abbiamo ancora, e il test dei due video a confronto la verificherà.

**Chi.** Tu, Nicola, in camera. Non serve nessun altro e non serve consenso di terzi. Il fornaio di Pane Quotidiano solo dopo il suo sì scritto, e si aggiunge dopo, non ora.

**Dove e quando.** Sotto un portico del centro di Piacenza con le luci di Natale accese, sabato 5 o domenica 6 dicembre verso le 16:30 (luce che cala, luci che si vedono). Senza vetrine riconoscibili di negozi: si riprende il portico, non un'insegna.

**Quanto girato.** 15 minuti col telefono in verticale, 3 riprese da rifare 2-3 volte ciascuna:
1. Tu a mezzo busto, 12-15 secondi, che dici il testo di sotto in un colpo solo (anche con piccoli errori: si tengono). Telefono appoggiato o tenuto da qualcuno, all'altezza degli occhi, luce davanti.
2. 10 secondi di mani: un sacchetto di carta che passa da una mano all'altra su un banco o un davanzale (senza logo), e una serranda (qualsiasi, non di un negozio nostro) che si alza, vista da dietro.
3. 8 secondi del portico con le luci, in movimento lento (per aprire e chiudere).

**Cosa si dice (bozza, 24-26 secondi, in parlato, da rendere tuo):**
- «Hai un negozio a Piacenza? Il 6 gennaio le luci di Natale si spengono, e la gente esce meno.»
- «Su MyCity entrare non costa niente. Paghi il dieci per cento solo su quello che vendi con noi.»
- «La pagina la prepariamo noi. Le consegne, al lancio, le faccio io. E i clienti restano tuoi.»
- «Se ti interessa, scrivimi ENTRO in privato.»
Controllo: nessun «zero commissioni», nessuna promessa di incasso, «al lancio le faccio io» viene da `consegna.promessa` («Al lancio il fattorino è Nicola»). Se tu non vuoi dirlo così, si toglie «io» e si lascia «le facciamo noi».

**Scaletta B (per il montatore, 25 secondi, tagli ogni 1,5-2,5 s).**
| # | Secondi | Cosa si vede | Scritta | Voce |
|---|---|---|---|---|
| 1 | 0,0-2,0 | Tu già in camera, a metà frase (il primo fotogramma ha il volto che parla) | «Hai un negozio a Piacenza?» | tua |
| 2 | 2,0-4,0 | Portico con luci (ripresa 3), stacco netto | «Il 6 gennaio le luci si spengono.» | tua |
| 3 | 4,0-6,0 | Tu, taglio a stringere (zoom 115%) | «La gente esce meno.» | tua |
| 4 | 6,0-8,0 | Serranda che sale (ripresa 2) | «E tu la alzi lo stesso.» | tua |
| 5 | 8,0-10,0 | Tu, zoom 100% | «Entrare non costa niente.» | tua |
| 6 | 10,0-12,0 | Scheda gialla «10%» | «10% solo su quello che vendi con MyCity.» | tua |
| 7 | 12,0-14,0 | Mani con sacchetto (ripresa 2) | «Le consegne, al lancio, le faccio io.» | tua |
| 8 | 14,0-16,0 | Disegno della pagina del negozio che si compone | «La pagina la prepariamo noi.» | tua |
| 9 | 16,0-18,0 | Tu, zoom 115% | «I clienti restano tuoi.» | tua |
| 10 | 18,0-20,0 | Disegno della via con la tua vetrina accesa | «La tua vetrina può restare accesa.» | tua |
| 11 | 20,0-22,5 | Tu | «Scrivimi ENTRO in privato.» | tua |
| 12 | 22,5-24,5 | Portico con luci, come all'inizio (chiude il giro) | «ENTRO» grande | nessuna |

Il montaggio e i sottotitoli (frase per frase, parole in evidenza) sono compito del montatore. La voce vera di una persona vale più di una sintetica: è l'unica cosa che l'analisi del 3/12 chiamava non robotica.

Un passaggio da firmare: la tua faccia pubblica in una pubblicità è un atto tuo, non lo faccio partire io. Va nella coda delle azioni solo se dici sì.

---

## Il testo dell'inserzione (valido per A e B)

**Testo principale** (le prime due righe sono quelle che si leggono prima del «altro»):
> Hai un negozio a Piacenza? Il 6 gennaio le luci di Natale si spengono e la gente esce meno.
> Su MyCity entrare non costa niente: paghi il 10% solo su quello che vendi con noi. La tua pagina su MyCity e le consegne le facciamo noi, e i clienti restano tuoi.
> Scrivi ENTRO in privato e ti racconto come funziona.

**Titolo** (33 caratteri): La tua vetrina può restare accesa

**Descrizione sotto il titolo** (se Meta la mostra): Piacenza, per chi ha un negozio

**Pulsante:** Invia messaggio. Messaggio già scritto che parte dal pulsante: ENTRO

**Posizionamenti:** reel e storie di Instagram, reel e storie di Facebook (la safe zone è già rispettata); feed anche, ma il video è fatto per il verticale.

**Controllo dei paletti:** nessuna percentuale nascosta (il 10% c'è, con «solo su quello che vendi»), nessun «gratis» da solo, i clienti restano suoi, nessuna app nuova (si risponde in chat), nessuna promessa di incasso né di tempo. Niente parole vietate. Se qualcuno risponde chiedendo i prezzi dei piani con abbonamento, la risposta è quella già scritta in `CAMPAGNA.md` (messaggio di risposta a ENTRO).

---

## Cosa decide la prima settimana
- Misuro: messaggi ENTRO, costo per messaggio, e per ogni apertura la quota di chi resta oltre 3 secondi.
- Se a mercoledì 16 dicembre i messaggi ENTRO sono meno di 5, come dice la campagna, si cambia il pezzo e il pubblico.
- Il formato che vince diventa stampo per i video di gennaio; l'esito va nel quaderno `memoria-squadra/regista-virale.md`.

## Passaggi di mano
- Montatore-video: monta la Versione A con gli sfondi cambiati come indicato (non solo il testo).
- Content-social: inserisce il testo dell'inserzione; la frase sul 30% la fa leggere a legale-privacy.
- Tecnico-video-ai: solo se Nicola autorizza, per eventuali clip (non servono per A).
- Ads-performance: i 21 euro li fai partire tu, Nicola, dopo il tuo via. Nessun euro è partito.
