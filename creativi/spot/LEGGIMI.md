---
data: 2026-12-08 00:48
tipo: attrezzo
---

# Il montatore degli spot

**In parole semplici.** Questo programma monta uno spot da sponsorizzare per qualunque cliente. Prende le foto vere, la voce e un file di regia. Le foto si muovono piano, le scritte entrano parola per parola sulla voce, e alla fine c'è il cartello coi colori del marchio. È lo stesso livello degli spot di MyCity «Piacenza resta accesa», che però erano montati da un programma cucito solo su MyCity.

**Cosa cambia per te.** Con la parola «Ciak» una sessione nuova fa uno spot dall'inizio alla fine, con questa ricetta: `.claude/skills/ciak/SKILL.md`. Per esempio: «Ciak Tropico, aperti i lunedì di dicembre».

**Cosa devi fare.** Niente: lo usa la sessione.

**Cosa non ho verificato.** Il programma è provato su uno spot solo, quello del Tropico dell'8/12 (25,2 secondi, controllo dei reel verde, nessun taglio sulla voce). Le clip video (al posto delle foto) sono previste ma non ancora provate.

---

## Dettagli tecnici

- `monta-spot.mjs`: `node monta-spot.mjs <regia.json> --out <spot.mp4> [--prova]`. Con `--prova` scrive solo due fotogrammi per inquadratura in `<spot>-prova/`. Accanto allo spot scrive `<spot>.piano.json`, con i tempi di tagli e scritte per il collaudo.
- `spot.html`: la pagina che disegna ogni fotogramma (Playwright). Foto con lo zoom lento, luce, calore, vignetta, grana, scritte, cartello.
- `tagli-sulla-voce.py <spot.piano.json>`: esce con 1 se un taglio cade sulla voce.

### Lo schema di regia.json
I percorsi sono relativi al file di regia.
```json
{
  "cliente": "/home/user/N8N/flussi/ad-studio/studio-canva/clienti/tropico-latino.json",
  "cartella_font": "/home/user/N8N/officina/font",
  "logo": "logo.png",
  "voce": "cartella con intera.mp3 e battute.json",
  "voce_da": 0,
  "foto": "cartella delle foto",
  "musica": { "file": ".../musica-vera/natalizio.mp3", "da": 4, "sotto_voce_db": 10, "giu": [["Prenota", "fine:Prenota", 0.3]] },
  "dopo_ultima": 2.3,
  "grana": 0.05,
  "scene": [
    { "id": "bancone", "foto": "_MG_0267.jpg",
      "moto": { "z": [1.0, 1.12], "x": [0.45, 0.55], "y": [0.5, 0.45] },
      "luce": [[null, 0.22], ["A dicembre", 1, 0.45]], "neon": true,
      "scritte": [{ "testo": "Il lunedì | di solito | siamo chiusi.", "quando": "Il lunedì", "ev": [1], "top": 300 }] },
    { "id": "mani", "aggancio": "Lunedì 14", "foto": "_MG_0437.jpg", "intera": true, "moto": { "z": [1.0, 1.06], "y": [0.55, 0.5] } },
    { "id": "fine", "aggancio": "Prenota", "cartello": { "righe": [
      { "stile": "titolo", "testo": "Prenota su WhatsApp" },
      { "stile": "bolla", "sopra": "WhatsApp", "testo": "331 217 3684" },
      { "stile": "riga", "testo": "Lunedì 14, 21 e 28 dicembre · 18:30–23:00" },
      { "stile": "piccola", "testo": "Via Mazzini 77/A · Piacenza" } ] } }
  ]
}
```
- **aggancio**: l'inizio di una frase della voce, oppure un «punto» dentro una frase (campo `punti` del copione). Il taglio cade `anticipo` secondi prima (di base −0,12). La prima scena parte da 0.
- **quando** di una scritta: come l'aggancio; `anticipo` di base −0,05, al massimo −0,3. `fine:<frase>` vuol dire la fine di quella frase. `ev`: le parole (contate da 0) nel colore d'accento; `|` va a capo; `insieme: true` le fa entrare tutte insieme; `sotto` e `sottoQuando` aggiungono una riga piccola; `fino` la fa uscire.
- **moto**: `z` ingrandimento (1 = la foto copre lo schermo), `x` e `y` la parte in vista (0 = sinistra/alto, 1 = destra/basso), dall'inizio alla fine dell'inquadratura. `intera: true` mette la foto intera, larga quanto lo schermo, sopra una sua copia sfocata.
- **luce**: punti `[quando, luminosità, durata]`; `neon: true` aggiunge lo sfarfallio di un'insegna che si accende. Altre: `luminosita`, `contrasto`, `saturazione`, `caldo` (0 = niente calore), `vignetta`, `scrim` (quanto scurisce dietro le scritte).
- **cartello**: `fondo` (di base il colore d'accento del marchio), `chiaro` (testo scuro su fondo chiaro), `logo: false`, righe con `stile` `titolo`, `bolla`, `riga` o `piccola`.
- **parole** di una scritta (8/12, Tropico): per ogni parola, contate da 0 senza i `|`, il suo aggancio sulla voce, oppure `null` per il ritmo normale. Così «14 · 21 · 28» entra numero per numero, ognuno sulla parola detta. Le parole non ancora entrate tengono già il loro posto: la riga non salta.
- **fisso** di una scritta: nessuna entrata, la scritta c'è già. Serve alla scheda piccola che resta uguale da un'inquadratura all'altra: si ripete in ogni scena con `fisso: true` e `anticipo: -0.15`.
- **fondo** di una scritta: una pillola dietro le parole (per esempio `rgba(20,20,20,.55)`), al posto dell'ombra.
- **voce_da** sotto zero: taglia il silenzio in testa alla voce. Sullo spot del Tropico −0,2 ha portato il primo taglio da 2,73 a 2,43 secondi, dentro il limite di 2,5.
- **musica.giu** con un numero come inizio: `[0, "apriamo", 0.6]` tiene la musica 8 dB più bassa dall'inizio e la fa salire sulla parola (0,6 = −8 dB; 0,3 = −3 dB).
- **clip** al posto di **foto**: `"clip": "<nome>"`, coi fotogrammi in `<regia.clip>/<nome>/f0001.jpg…`; `clipFps`, `vel`.
