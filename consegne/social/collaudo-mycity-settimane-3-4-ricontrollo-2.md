---
tipo: collaudo
data: 2026-12-04 11:21
da: 2026-12-17
a: 2026-12-30
marchi: [mycity]
esito: via libera
note: Grave n. 1 corretto, l'insegna del reel del 29/12 è vuota in 299 fotogrammi su 299 delle scene 5-7. Bloccanti 0, gravi 0, minori aperti 12 (11 di stanotte più 1 nuovo).
---

# Secondo ricontrollo dei social di MyCity, 17-30 dicembre

Questo referto serve a dire se il reel del 29 dicembre, corretto stamattina, può andare in coda con gli altri.

**Esito: via libera.** Il difetto grave del reel del 29 dicembre è corretto.
Non è nato nessun difetto grave o bloccante nuovo.

## In parole semplici

Nel finale del reel del 29 dicembre si vedeva un'insegna appesa con una scritta inventata dall'AI, «Rouable Reiáin f/2».
Restava a schermo circa 10 secondi, dalla scena 5 alla fine.

Stamattina il pannello dell'insegna è stato ridipinto del suo colore, fotogramma per fotogramma.
Adesso è un'insegna vuota.

Ho guardato il reel nuovo a grandezza piena, 6 fotogrammi ogni secondo, dalla scena 5 alla fine: nessuna lettera.
Poi un programma ha misurato quelle tre scene fotogramma per fotogramma, 299 su 299: zero tracce di scritte.

Per esempio, a 28,8 secondi la voce dice «E la vetrina resta accesa».
Stanotte, mezzo schermo più su, si leggeva «Rouable Reiáin f/2». Adesso c'è un pannello marrone vuoto.

La pezza non sembra una macchia.
Il suo colore cambia fra un fotogramma e l'altro quanto il muro lì accanto, che nessuno ha toccato: niente tremolio.

Il resto del reel è uguale a stanotte: 29,146 secondi, stessa voce, stesso volume, nessun volto.
Detto in breve: il reel del 29 dicembre adesso può andare in coda, come gli altri 55 pezzi su 56.

## Cosa cambia per Nicola

- I pezzi di MyCity dal 17 al 30 dicembre possono andare in coda tutti, 56 su 56. Restano 12 difetti minori, che non fermano niente.
- Il noleggio di una scheda grafica su vast.ai, un sito che affitta computer a ore, per rifare la vetrina non serve più. Era la strada a pagamento del referto di stanotte, fino a circa 1,5 $.
- Il noleggio resta utile solo per rifare tre immagini con difetti minori: la targhetta «50mm» del 29, le figurine del 25, il cartellino «85mm» del 23.
- Il controllo automatico dei pezzi premium era rosso solo per il collaudo. Con questo referto è verde: l'ho rifatto girare dopo averlo scritto.

## Cosa deve fare

- Niente di urgente: il reel del 29 dicembre non aspetta più una tua firma di spesa.
- Quando vuoi: decidere se fare il noleggio per i minori. È una spesa vera, quindi serve la tua firma.
- La pubblicazione resta una tua firma, come sempre.

## Cosa non ho verificato

- Il reel di prima non esiste più, è stato sovrascritto. «Uguale a prima» l'ho quindi provato sui numeri: durata, volume, testo e durate della voce, date dei file di partenza. Non l'ho confrontato pezzetto per pezzetto.
- Non ho riascoltato la voce. Le parti audio non sono state rifatte e i numeri coincidono con quelli di stanotte.
- Non l'ho guardato su un telefono vero, solo i fotogrammi sullo schermo, a grandezza piena e ingranditi 3 volte.
- Gli altri pezzi, 55 su 56, non li ho riguardati: dopo il ricontrollo di stanotte non è cambiato nessun loro file.

---

## Dettagli tecnici

### Come ho controllato

- **Pezzo:** `creativi/studio-social/output/mycity/2026-12-29/mc-2026-12-29-virale/reel.mp4`, 1080×1920, 30 fotogrammi al secondo, 874 fotogrammi. Ho estratto tutti i fotogrammi con ffmpeg (`-vsync 0 -q:v 2`).
- **Tagli di scena**, misurati dalla differenza fra fotogrammi: 4,30 · 7,50 · 10,60 · 15,15 · 18,65 · 21,90 · 24,60 s. Ogni passaggio è uno scorrimento verticale di circa 5 fotogrammi. Le scene 5, 6 e 7 vanno da 18,65 s alla fine, e ognuna riparte dall'inizio della clip `mc1229v-g`.
- **A occhio:** 64 fotogrammi, uno ogni 5 (6 al secondo), da 18,50 a 29,00 s. Ritaglio 320×260 punti attorno all'insegna, alla grandezza vera. In più i fotogrammi dei passaggi (558-563, 655-660, 736-741) e i fotogrammi 566 e 870 ingranditi 3 volte.
- **Col programma, sul reel:** 299 fotogrammi delle scene 5-7, tolti solo quelli dei passaggi. Zona dentro il pannello in tutti i fotogrammi: x 305-425, y 705-795. Misure:
  - energia dei bordi (Laplaciano medio): 0,47 di media, massimo 0,70;
  - punti più scuri di 30 livelli rispetto alla mediana della zona: 0 in ogni fotogramma;
  - salto del colore medio del pannello fra un fotogramma e il successivo: massimo 2,06 livelli su 255, medio 0,46. Il muro intatto sotto l'insegna (x 560-640, y 880-960) salta al massimo di 1,54, medio 0,41. Sono valori dello stesso ordine: non c'è tremolio.
- **Col programma, sulla clip:** i 101 fotogrammi di `video-ai/mc1229v-g/` contro l'originale in `video-ai-scartate/mc1229v-g-con-insegna-inventata/`, dentro il riquadro di `vast/cancella-insegna.py`:
  - energia dei bordi: originale con le lettere 7,2-7,8; corretta 2,3-2,6;
  - punti scuri: 0 in tutti i 101 fotogrammi;
  - fuori dalla pezza (8 punti di margine) la differenza media è 0,19 livelli, il 99,9% dei punti sotto 4, massimo 12-20. È il rumore del nuovo salvataggio JPEG (qualità 94): il resto dell'immagine non è cambiato.
- **Prima scena e copertina:** 17 fotogrammi da 0 a 4,27 s e `copertina.jpg` (1080×1920). Usano la clip `mc1229v-a`, l'uomo di spalle davanti alla saracinesca. L'insegna non c'è.
- **Volti:** il passante delle scene 5-7 è una sagoma scura nella nebbia, senza lineamenti, a x≈100-250, y≈1250-1420. La clip è identica all'originale fuori dalla pezza, quindi vale il controllo dei volti del referto di stanotte: nessun volto riconoscibile.
- **Audio e durata:**
  - `reel.mp4` dura 29,146 s, `reel-senza-musica.mp4` 29,133 s, come stanotte. Il flusso video dei due file è identico (md5 `dbe64a73b295afd4f421f723d9af5bd8`).
  - Volume misurato con `ebur128`: −14,3 LUFS con musica, −14,7 LUFS senza, come stanotte.
  - `voce-usata.json` è identico a `voce-usata-precedente.json`. Durate e testi coincidono con `voci/mc-2026-12-29-virale/durate.json`: 8 scene, da 3,814 a 3,971 s. Il file di stanotte ha in più solo i campi `modello` e `metodo`.
  - Clip `mc1229v-a`, `mc1229v-b`, `mc1229v-d`, foto `mc1229v-c` e `mc1229v-e`, le 8 voci e `rendi.mjs` hanno tutti una data precedente al ricontrollo di stanotte (2026-12-04 01:14).
- **File cambiati dopo il ricontrollo di stanotte**, in `output/mycity`, `video-ai`, `foto-ai`, `voci` e `consegne/social/mycity`: solo i file del reel del 29 (`reel.mp4`, `reel-senza-musica.mp4`, `copertina.jpg`, `testi.md`, `voce-usata.json`) e la clip `video-ai/mc1229v-g/` (101 fotogrammi e `clip.mp4`). `testi.md` dice le stesse cose di prima.
- **Controllo automatico:** `node controlla-premium.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json --da 2026-12-17 --a 2026-12-30`.
  - Prima di questo referto: 56 pezzi di mycity, 54 con foto realistica o video, «ROSSO: 1 problemi», solo `[collaudo]`, perché il referto più recente diceva «da correggere».
  - Dopo, rifatto girare alle 11:21 con questo file presente: «VERDE: lo standard Premium c'è.», uscita 0.

### Il grave del ricontrollo di stanotte

| N. | Pezzo | Era | Adesso |
|---|---|---|---|
| 1 | `mc-2026-12-29-virale`, scene 5-7 | Insegna «Rouable / Reiáin f/2» nitida, leggibile per circa 10 s, anche sul fotogramma che fa ripartire il video | **corretto**. Pannello vuoto, del suo colore, in tutti i fotogrammi. Corretto con la strada gratis, senza noleggio. |

### Osservazioni (non contano come difetti)

- **Il bordo del pannello.** Il filetto scuro interno si vede in alto e a sinistra, ma in basso e a destra è quasi sparito sotto la pezza. Si nota solo ingrandendo 3 volte. Sul telefono il pannello è largo circa 170 punti su 1080 e sembra un'insegna vuota.
- **Un trattino.** Nei primi fotogrammi di ogni scena (18,83 s, 22,00 s, 24,67 s) c'è un trattino scuro di circa 10 punti, in alto a sinistra dentro il pannello. Non è una lettera e non forma niente: sembra un graffio.
- **Una targhetta nella prima scena.** Sulla copertina e nella scena 0, a sinistra della saracinesca, c'è una targhetta con segni sfocati, larga circa 80 punti su 1080. Non si legge e non forma parole. La clip `mc1229v-a` è la stessa del ricontrollo di stanotte.
- **Un'insegna vuota** è un po' insolita, ma è credibile, e il prompt chiedeva «no readable sign». Se il direttore creativo la vuole diversa, la strada è rifare la clip col noleggio.

### Difetti aperti, minori (non fermano)

Gli 11 minori del ricontrollo di stanotte restano aperti, minori. Descrizione e correzione per ognuno sono in `consegne/social/collaudo-mycity-settimane-3-4-ricontrollo.md`, tabella «Difetti trovati in questo ricontrollo».

| N. | Pezzo | In breve | Stato |
|---|---|---|---|
| 2 | `mc-2026-12-29-virale`, scena 4 | targhetta «50Ωlnm» sfocata sulla vetrina, foto `mc1229v-e` (si vede ancora a 15,1-18,6 s) | aperto, minore |
| 3 | `mc-2026-12-23-virale`, scena 2 | cartellino «85mm» sulla porta, clip `mc1223v-b` | aperto, minore |
| 4 | `mc-2026-12-23-virale`, scena 6 | sagoma col cappuccio rosso al bordo destro, clip `mc1223v-f` | aperto, minore |
| 5 | `mc-2026-12-25-virale`, scene 0 e 7, copertina | due figurine sul tavolo, `mc1225v-e` | aperto, minore |
| 6 | i 4 reel con la voce, `testi.md` | riga «Etichetta AI»: «lascia «voce AI» nel testo», ma nella didascalia non c'è (vale anche per il 29, ricontrollato) | aperto, minore |
| 7 | `mc-2026-12-24-feed` | l'indirizzo del sito sotto la firma quasi sparisce | aperto, minore |
| 8 | `mc-2026-12-21-feed`, `mc-2026-12-30-feed` | «10% solo su quello che vendi», senza «tramite MyCity» | aperto, minore |
| 9 | 22, 26, 28 feed e `mc-2026-12-30-storia-3` | schermate col negozio «Chiuso ora» | aperto, minore |
| 10 | archivio `foto-ai/` | `mc1218-c`, `mc1225v-f`, `mc1220-c` con volti, non usate o coperte | aperto, minore |
| 11 | storie del 20, 23 e 30 | il calendario chiede una foto, il pezzo mostra un disegno o una schermata | aperto, minore |
| 12 | prompt del calendario | ci sono ancora obiettivo e diaframma («35mm f/2», «50mm f/1.8») | aperto, minore |

E uno nuovo, minore:

| N. | Pezzo | Dove | Cosa non va | Gravità | Come si corregge |
|---|---|---|---|---|---|
| 13 | Archivio delle foto | `creativi/studio-social/foto-ai/mc1229v-g.jpg` (3/12, 20:27 UTC) | La foto ferma della vetrina ha ancora l'insegna «Rouable Reiáin f/2»: il referto di stanotte la citava già dentro il grave n. 1. Oggi non esce in nessun pezzo, perché nel reel la clip vince sulla foto, e il calendario la usa solo nelle scene 5-7 di questo reel. Ma se la clip venisse tolta, il motore tornerebbe alla foto e la scritta riapparirebbe per 10 secondi. È lo stesso rischio del minore n. 10. | minore | Passare la foto con lo stesso programma, adattato alle coordinate della foto, oppure archiviarla in `foto-ai-scartate/` col motivo nel LEGGIMI. |

### Niente di toccato

Ho solo letto, misurato e scritto questo file.
I fotogrammi estratti stanno nella cartella di lavoro temporanea della sessione, fuori dal progetto.
