# Montaggio del video sponsorizzato, versione A

**In parole semplici.** Due file da 1080x1920: `lancio-A-apertura1.mp4` (25,3 s, 17 inquadrature, gennaio vuoto) e `lancio-A-apertura3.mp4` (23,4 s, 14 inquadrature, «non ho tempo per i social»). L'apertura 2 (il 30%) non è montata: aspetta l'ok di Nicola. Costo: 0 euro. Niente pubblicato.

**Cosa ho fatto.** Un palco mio (`montaggio.html`) con le inquadrature della scaletta, disegnate con la via di MyCity del motore e schede nei colori del marchio. `monta.mjs` fotografa i fotogrammi e ffmpeg li monta. Voci già registrate (0-7), musica `musica-vera/caldo.mp3` 7 dB sotto la voce, un fruscio su ogni taglio, volume a -14 LUFS in due passaggi. Ultimi 0,3 s in dissolvenza verso il primo fotogramma (giro). Il motore non è stato toccato.
Apertura 3: due frasi nuove registrate con lo stesso modello delle altre (Kokoro, voce if_sara, gratis, in locale: `voci-apertura3.py`). La voce 5 è tagliata dopo «noi.» (`voci-apertura3/5-solo-consegne.mp3`) e l'inquadratura 13 (la pagina) è tolta, come da scaletta.

**Per rifarlo** (da questa cartella; serve il modello Kokoro solo per le voci nuove, già fatte):
```
export PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright
node monta.mjs apertura1        # circa 2 minuti
node monta.mjs apertura3
node monta.mjs apertura1 --prova   # un fotogramma per inquadratura in _tmp-apertura1/
cd /home/user/ad-mycity && node creativi/studio-social/controlla-reel.mjs consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/lancio-A-apertura1.mp4
```

**Uscita di controlla-reel (verde, nessun avviso, per entrambi)**
| | apertura 1 | apertura 3 |
|---|---|---|
| durata / peso | 25,3 s / 2,8 MB | 23,4 s / 2,2 MB |
| tagli visti | 16 (17 inquadrature) | 13 (14 inquadrature) |
| prima inquadratura | 1,5 s | 2,0 s |
| mediana / più lunga | 1,5 s / 1,83 s | 1,7 s / 3,0 s |
| volume | -14 LUFS, picco -1,6 dBTP | -14 LUFS, picco -1,3 dBTP |
| muto in apertura, nero | 0 s, 0 s | 0 s, 0 s |

**Cosa non ho verificato.** Non ho ascoltato l'audio (da qui non sento): misurati solo volume e rapporto voce/musica. Su un telefono vero non l'ho provato.

**Da sapere.** I «suoni veri sul taglio» non ci sono: non abbiamo registrazioni libere, i fruscii sono sintetici. Aggiunto un piccolo marchio MyCity nell'ultima inquadratura (non è testo della scaletta: toglierlo se non va). I font sono in `font/` (copie da @fontsource, licenza OFL) perché `montaggio.html` funzioni da solo.
