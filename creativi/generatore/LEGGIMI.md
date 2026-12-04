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
Con una scheda vera costerebbe circa 1 dollaro e 79 minuti di noleggio. È una stima: i tempi veri si misurano alla prima prova.

## Cosa cambia per te

Prima un reel con le clip generate si faceva a mano, un pezzo alla volta.
Si sceglieva la clip a occhio e i difetti si vedevano solo alla fine. Adesso la scelta fra le varianti la fa il giudice.
Il reel non esce se la forma è sbagliata, e la scheda non si accende senza un tetto di spesa scritto.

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
- **Il programma che lancia la scheda** sta nel lavoro di un'altra sessione (quella di vast.ai) e non è ancora collegato a questo.

## Come lavora, in sette passi

1. **La scaletta.** Si scrive un piano: cinque scene, cosa si vede, quanto dura ciascuna, quale scritta compare.
   Il programma lo controlla prima di spendere un centesimo.
   Ferma per esempio una prima scena di 3 secondi: è troppo lenta per tenere chi scorre.
   Ferma anche una frase come «senza persone»: al modello fa comparire proprio le persone.
2. **Tre tentativi per scena.** Per ogni scena generata la scheda fa tre clip diverse, veloci ed economiche.
3. **Il giudice.** Un programma guarda le tre clip e dà un voto. Toglie punti se qualcosa compare dal nulla, se il muro si sposta a camera ferma, se spunta un volto dove non deve esserci.
   Sono i difetti che Nicola ha visto il 4 dicembre.
4. **Il passaggio pieno.** Sulla scena più importante (la scena «eroe») si rifà la clip vincente con il modello lento, quello che rende di più.
5. **L'ingrandimento.** Le clip vincenti si portano alla risoluzione piena.
6. **Il montaggio.** Le clip generate e le riprese vere del negozio vanno in fila, con le scritte dove Instagram non le copre, il suono vero e il volume giusto.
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

Uscite: 0 tutto bene, 1 il piano o il reel non passano, 2 uso sbagliato o un pezzo che non parte.

| Pezzo | File | Cosa fa |
|---|---|---|
| Regia | `lib/piano.mjs` | controllo del piano: gancio ≤ 2,5 s, 9-30 s, niente negazioni né obiettivi fotografici nei prompt, una scena un'azione, camera dal menu, consenso per le persone |
| Grafi | `lib/comfy.mjs` | grafi ComfyUI per Wan 2.2 da immagine a clip (veloce a 4 passi, pieno a 20) e per l'immagine chiave; `controllaGrafo` |
| Modelli | `lib/modelli.mjs` | cosa scaricare, licenze, peso |
| Lavoro | `lib/lavoro.mjs` | dal piano a `lavoro.json`: semi fissi (sha256 di piano/scena/variante), varianti, passaggi pieni solo sulle scene eroe |
| Conto | `lib/conto.mjs` | preventivo e tetto: senza tetto non si prepara niente |
| Scheda | `scheda/avvia.sh`, `scheda/esegui.py` | sulla scheda: scarica, genera, giudica, passaggio pieno, ingrandisce (SeedVR2, altrimenti ffmpeg) e scrive `esito.json` |
| Giudice | `giudice/giudice.py` | voto 0-100 con flusso ottico (OpenCV): comparsa, ingressi dai bordi, sfondo mosso, volti, fermo, sfarfallio, sfocato |
| Montaggio | `lib/montaggio.mjs` | 1080×1920 a 30 fps, colore e grana uguali per tutti, scritte nella zona sicura (14% alto, 30% basso), suono della ripresa (`"suono": "ripresa"`), musica sotto la voce, −14 LUFS in due passate; poi `controlla-reel.mjs` |
| Prova | `prova/comfy_finto.py` | ComfyUI finto: controlla i grafi come quello vero e sbaglia apposta le clip veloci col seme divisibile per 3 |

Prove: `node --test creativi/generatore/test/generatore.test.mjs` (la prova finta da cima a fondo dura qualche minuto).

La cartella `lavori/` (i lavori preparati) non va nel deposito.
