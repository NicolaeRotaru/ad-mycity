# Il generatore di video di MyCity

> **In breve.** Trasforma una scaletta in un reel finito, scegliendo da solo la clip migliore fra tre tentativi.
> Senza scheda è tutto provato; sulla scheda vera manca la prima prova, che costa al massimo 2,50 dollari e aspetta la tua firma.

## In parole semplici

È il programma che trasforma una scaletta in un reel finito, cioè il video verticale breve di Instagram.
Ogni clip è un pezzetto di video di 2-3 secondi.
Non abbiamo costruito un'intelligenza artificiale nuova: nessuno la costruisce in un pomeriggio.
Abbiamo fatto quello che fanno i generatori migliori, come Higgsfield: prendere i modelli aperti più forti e farli lavorare in fila, con un controllo a ogni passo.

Un esempio vero: il piano di prova su Pane Quotidiano dura 12 secondi.
Ha cinque scene: il pane appena sfornato, le mani al lavoro, la verdura, la vetrina e il tagliere.
Le mani e la vetrina sono riprese vere del negozio; le altre tre scene le genera la scheda.
Con una scheda vera costerebbe circa 89 centesimi e 64 minuti di noleggio. È una stima: i tempi veri si misurano alla prima prova.

## Cosa cambia per te

Prima un reel con le clip generate si faceva a mano, un pezzo alla volta.
Si sceglieva la clip a occhio e i difetti si vedevano solo alla fine. Adesso la scelta fra le varianti la fa il giudice.
Il reel non esce se la forma è sbagliata, e una scena bocciata dal giudice non entra nel reel.
La scheda non lavora senza un tetto di spesa scritto, e si ferma da sola quando i minuti pagati dal tetto finiscono.

Le riprese vere restano al centro: le persone vere del negozio fanno il protagonista, l'intelligenza artificiale fa il contorno.

## Cosa devi fare

Niente, finché non vuoi la prima prova vera.
Per farla servono due cose da te:

- le due riprese del negozio chieste nella card delle riprese: le mani al lavoro e il pane davanti alla vetrina.
  Vanno girate col telefono in verticale.
- la firma sul tetto di spesa della prova su vast.ai (2,50 dollari): accendere la scheda costa soldi veri.

## Cosa non ho verificato

- **La parte sulla scheda vera non è mai stata provata.** Ho provato tutta la catena con un finto programma di generazione, che sbaglia apposta una clip su tre. Il giudice scarta quelle sbagliate e il reel esce verde.
  Ma se i modelli veri si scaricano, se i nodi di ComfyUI hanno gli stessi nomi e quanto tempo ci mettono, lo dice solo la prima prova firmata.
- **I costi sono stime**, non misure.
- **Il giudice non vede tutto**: non vede le scritte inventate, il numero sbagliato di oggetti, la fisica sbagliata ma fluida. La clip vincente va sempre guardata a schermo intero prima del montaggio.
- **Il giudice è stato rifatto dopo il secondo collaudo (4/12), ma è tarato su clip costruite apposta e su 15 pezzi di Wan in bassa risoluzione, non su clip vere di Wan a piena qualità.** Sul mio banco di 77 clip (41 buone, 36 difettose) boccia 2 buone su 41 e lascia passare 0 difettose su 36; il vecchio ne bocciava 20 e ne lasciava passare 14. Le due buone bocciate sono clip con particelle che cadono (sale, neve). Ma le soglie le ho scelte guardando proprio quelle clip: sono numeri ottimisti, il vero esame è la prima prova firmata. Una comparsa piccola o a basso contrasto la boccia dal 2,4% dell'immagine (prima dal 4,6% solo se bianca); con persone nella scena la soglia della comparsa lenta è tripla, perché una persona che entra è roba nuova per davvero.
- **«Quasi immobile» è un compromesso.** Una clip senza nessun cambiamento è ferma; una spinta lenta, una luce che scalda o del vapore non lo sono. Ma una clip DAVVERO ferma con molta grana o molta compressione (rumore da 12 in su, compressione da 45 in su) sembra a questo giudice un vapore leggerissimo e passa: sulle 5 clip ferme-con-tanta-grana che ho provato, 5 passano. Abbassare la soglia le prenderebbe, ma riprenderebbe anche il vapore e la luce. La soglia sta in `FERMO_CAMBIO` (`giudice/giudice.py`).
- **Il giudice a 32 fotogrammi al secondo l'ho provato con un raddoppio finto** (la media fra due fotogrammi vicini), non col RIFE vero.
- **Queste prove non girano da sole** a ogni modifica: si lanciano a mano (il comando è sotto).
- **Il programma che lancia la scheda** sta nel lavoro di un'altra sessione (quella di vast.ai) e non è ancora collegato a questo.

## Come lavora, in sette passi

1. **La scaletta.** Si scrive un piano: cinque scene, cosa si vede, quanto dura ciascuna, quale scritta compare.
   Il programma lo controlla prima di spendere un centesimo.
   Ferma per esempio una prima scena di 3 secondi: è troppo lenta per tenere chi scorre.
   Ferma anche una frase come «senza persone»: al modello fa comparire proprio le persone.
2. **Tre tentativi per scena.** Per ogni scena generata la scheda fa tre clip diverse, veloci ed economiche.
3. **Il giudice.** Un programma guarda le tre clip e dà un voto. Toglie punti se qualcosa compare dal nulla, di colpo o piano, se il muro si sposta a camera ferma, se un braccio entra dal bordo e resta, se la luce sfarfalla, se spunta un volto dove non deve esserci, se la clip è ferma del tutto.
   Sono i difetti che Nicola ha visto il 4 dicembre. Guarda solo i secondi che vanno davvero nel reel: la coda che si butta non conta, e se la clip è più corta di quanto il reel ne usa il voto è 0. Le misure sono in tempo (un passo ogni 1/16 di secondo), non in fotogrammi: la stessa clip vale lo stesso a 16 e a 32 fotogrammi al secondo.
4. **Il passaggio pieno.** Sulla scena più importante (la scena «eroe») si rifà la clip vincente con il modello lento, quello che rende di più.
5. **L'ingrandimento.** Le clip vincenti delle scene promosse si portano alla risoluzione piena. Una scena bocciata non spende altri minuti di scheda.
6. **Il montaggio.** Le clip generate e le riprese vere del negozio vanno in fila, con le scritte dove Instagram non le copre, il suono vero e il volume giusto.
   Una scena bocciata dal giudice non entra, a meno che qualcuno la guardi a schermo intero e la accetti per nome.
7. **Il controllo della forma.** Il reel finito passa dal controllo che usiamo per tutti i reel. Se è rosso, il reel non è finito.

---

## Dettagli tecnici

Comandi (dalla cartella `creativi/generatore`):

```bash
node genera.mjs controlla esempi/pane-quotidiano.json
```

```bash
node genera.mjs prova-finta esempi/pane-quotidiano.json
```

```bash
node genera.mjs prepara esempi/pane-quotidiano.json --tetto 2.5
```

```bash
node genera.mjs monta esempi/pane-quotidiano.json --uscite lavori/pq-pane-e-verdura/uscite --uscita reel.mp4
```

`monta` legge `esito.json` accanto alle uscite (o `--esito`) e `lavoro.json` accanto all'esito. Una scena da rifare entra solo con `--accetta-da-rifare <scena>`, dopo averla guardata.
Una scena buona che la scheda non ha ingrandito non entra a 720×1280 in silenzio: serve `--accetta-non-ingrandite <scena>`, e il montaggio lo scrive fra gli avvisi.
L'esito deve essere di QUESTO lavoro: la scheda scrive in `esito.json`, per ogni scena, l'`impronta` (la stessa di `lavoro.json`, in `giudizio.scene[id].impronta`) e la finestra `giudicato: {inizio, secondi}`. Se l'impronta manca o è diversa, o se il reel usa dei secondi che il giudice non ha guardato (per esempio dopo aver allungato una scena), `monta` esce 1 e dice di rifare il giro per quella scena. `prepara` in una cartella che ha già l'esito di un lavoro diverso sposta esito, uscite e lavoro vecchio in `archivio-<data>/`: non si cancella niente.
Una scena generata non ha `da`: la clip parte sempre dal suo inizio (il piano lo ferma).

Uscite: 0 tutto bene, 1 il piano o il reel non passano, 2 uso sbagliato o un pezzo che non parte.

Sulla scheda (dopo `bash scheda/avvia.sh`):

```bash
python3 scheda/esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora 0.45
```

`esegui.py` rifiuta un lavoro senza tetto o col preventivo sopra il tetto (uscita 2). I minuti di lavoro li ricava dal tetto e dal prezzo all'ora vero, tolti i 15 minuti di preparazione e chiusura, e si ferma quando finiscono. Esce 1 se una scena è da rifare, mancante o non finita, e lo scrive in `esito.json` (`incompleto`). Si può rilanciare: rifà solo quello che manca.

| Pezzo | File | Cosa fa |
|---|---|---|
| Regia | `lib/piano.mjs` | controllo del piano: gancio ≤ 2,5 s, 9-30 s, clip generate ≤ 4 s, numeri e sì/no col tipo giusto, niente negazioni né obiettivi fotografici nei prompt, una scena un'azione, camera dal menu, consenso per le persone vere e generate, percorsi relativi, scritte che stanno nel reel, almeno un suono |
| Scritte | `lib/scritte.mjs` | come vanno a capo (18 caratteri, 3 righe, parole fino a 22) e quali caratteri il font ha davvero (legge la tabella `cmap` del font: le emoji si rifiutano prima di disegnarle): la usano il controllo del piano e il montaggio |
| Grafi | `lib/comfy.mjs` | grafi ComfyUI per Wan 2.2 da immagine a clip (veloce a 4 passi, pieno a 20) e per l'immagine chiave; `controllaGrafo` |
| Modelli | `lib/modelli.mjs` | cosa scaricare, licenze, peso |
| Lavoro | `lib/lavoro.mjs` | dal piano a `lavoro.json`: semi fissi (sha256 di piano/scena/variante), varianti, passaggi pieni solo sulle scene eroe |
| Conto | `lib/conto.mjs` | preventivo (scala coi fotogrammi della clip) e tetto (numero finito, al massimo 20 $, la virgola vale): senza tetto non si prepara niente; `minutiConcessi` è il conto che fa la scheda |
| Scheda | `scheda/avvia.sh`, `scheda/esegui.py` | sulla scheda: controlla il tetto, scarica, genera (una variante che fallisce non ferma le altre), giudica, passaggio pieno, ingrandisce le scene buone (SeedVR2, altrimenti ffmpeg), si ferma quando il tempo pagato finisce e scrive `esito.json`; si può rilanciare |
| Giudice | `giudice/giudice.py` | voto 0-100 con flusso ottico (OpenCV), solo sui secondi che vanno nel reel e con un passo di 1/16 di secondo: comparsa di colpo e piano (contro il fotogramma di 1 e 1,5 s prima, allineato a catena; ciò che si scopre accanto a qualcosa che si muove non conta), ingressi dai bordi (non con persone), sfondo mosso (8 riquadri, conta il terzo), volti, fermo (non cambia niente: né macchie né luce), sfarfallio (luce che sale e scende), sfocato |
| Montaggio | `lib/montaggio.mjs` | prima i cancelli (scene promosse dal giudice, riprese lunghe abbastanza e col suono, file audio presenti), poi 1080×1920 a 30 fps, colore e grana uguali per tutti, scritte nella zona sicura (14% alto, 30% basso) disegnate come sono scritte (anche «%»), suono della ripresa (`"suono": "ripresa"`), musica sotto la voce, −14 LUFS in due passate; poi `controlla-reel.mjs`, verde solo con un referto vero |
| Prova | `prova/comfy_finto.py` | ComfyUI finto: controlla i grafi come quello vero (ingressi, tipi dei collegamenti, valori ammessi) e sbaglia apposta le clip veloci col seme divisibile per 3, a turno di colpo o in dissolvenza; per le prove della scheda `--difetto-ogni`, `--errore-ogni`, `--lento` |

Prove: `node --test "creativi/generatore/test/*.test.mjs"` (la prova finta da cima a fondo dura qualche minuto; `test/giudice.test.mjs` costruisce clip a 32 fotogrammi al secondo e prova il giudice, il cancello dell'esito, le scritte e i prompt). Le prove segnate G1-G19 e N1-N13 vengono dai due collaudi indipendenti del 4/12: ognuna diventa rossa se il difetto torna.

La cartella `lavori/` (i lavori preparati) non va nel deposito.
