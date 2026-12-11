# Prova di regia: «Sette, sei, cinque…» (filmato AI di marchio MyCity)

## In parole semplici
Un filmato di 22 secondi, verticale, fatto solo di oggetti: nessuna persona, nessun negozio vero, nessuna insegna. Dentro un negozio buio un numero scende da 7 a 0. A ogni numero una luce sottile sotto la serranda cresce un po'. A zero la serranda sale e non si vede il negozio: si vede la via, con tutte le serrande che salgono insieme.

L'idea in una frase: chi guarda conta alla rovescia convinto di aspettare una sola serranda, e scopre che sale insieme a tutte le altre della via.

## Perché spiazza
- Chi guarda crede di aspettare un solo gesto, quello di un negozio. Allo zero l'inquadratura esce dalla bottega e si apre sulla via: la serranda era una fra tante.
- Il messaggio di MyCity (una città che si tiene su insieme) non è detto da nessuna scritta: lo si capisce da come cambia l'inquadratura. La chiusura scritta, «Teniamo su le saracinesche. Insieme.», arriva dopo che l'hanno già sentito.
- Funziona anche in muto: il numero che scende tiene il pollice fermo. Il suono ha una nota che sale su ogni taglio e un colpo sordo sul taglio.
- Il meccanismo è `conto-alla-rovescia` (menu di `regia-ai`). L'idea è nuova: non riprende il filmato di esempio `esempi/regia-al-contrario.json`.

## Cosa c'è qui
- `piano.json`: 8 scene, 22,4 s, svolta a 19,2 s (86% del filmato), 3 varianti per scena.
- `musica.mp3`: colonna «sospeso» scritta da `suono/colonna-regia.py` sui tagli del piano, nessun diritto da pagare. Dura 26,4 s, 4 s oltre il video: al montaggio si accorcia la coda.

## Quanto costerebbe e quanto durerebbe il lancio vero
| Voce | Stima | Fonte |
|---|---|---|
| Lancio lungo: 24 clip, 8 immagini | 1,94 $ a 0,75 $/ora (1,50 $ di scheda + 0,44 $ di traffico) | `node genera.mjs prepara … --tetto 3 --prezzo-ora 0.75`, preventivo del programma |
| Prova corta obbligatoria prima | da 0,6 a 0,75 $ | `LEGGIMI.md` del generatore, «Il lancio vero», punto 4 |
| Totale con la prova corta | circa 2,7 $ | somma delle due righe sopra |
| Durata del lancio lungo | circa 120 minuti di scheda secondo il preventivo; il generatore dice 2,5-3,5 ore con preparazione e chiusura | preventivo; `LEGGIMI.md` del generatore, «Il lancio vero» |
| Durata della prova corta | circa 39 minuti | `LEGGIMI.md` del generatore, punto 4 |

Controprova: nel registro delle spese il lancio del 7/12 (15 clip, 3 immagini) è costato 0,754 $ in 61 minuti (`registro-spese.jsonl`). Il nostro ha 24 clip e 8 immagini, quindi circa 1,2-1,5 $ e 100-120 minuti: il preventivo di 1,94 $ è prudente.

Per il solo preventivo il prezzo di 0,75 $/ora è quello pagato il 7/12, non un'offerta di oggi.

Il tempo vero per Nicola: prova corta, lancio lungo, controllo dell'occhio su ogni fotogramma e montaggio fanno circa mezza giornata di macchina, con poche decisioni sue.

## Cosa non è stato fatto
Nessuna scheda noleggiata, nessuna clip generata, niente pubblicato, nessun messaggio mandato. Il programma `regia.mjs` e `genera.mjs controlla` dicono solo che la forma del piano è giusta, non che l'idea spiazzi davvero né che il modello giri bene la via con tutte le serrande (è la scena più difficile: se esce male si cambia la scritta, non si rigenera alla cieca).

La chiusura usa la tagline n. 4 del Brand (candidata, non ancora decisa): da confermare.
