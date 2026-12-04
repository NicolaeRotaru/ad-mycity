# Montaggio del video sponsorizzato, versione A (rifatto dopo i due giudici)

**In parole semplici.** Un solo file: `lancio-A-apertura1.mp4`, 25,3 s, 1080x1920, 2,9 MB, 17 inquadrature. L'apertura 3 è messa da parte in `archivio/lancio-A-apertura3.mp4` (non cancellata). L'apertura 2 (il 30%) non è montata. Costo: 0 euro. Niente pubblicato.

**Cosa è cambiato rispetto alla prima versione**
1. Inquadratura 1: «Il 6 gennaio» intera dal fotogramma 0, 110 px; sopra «Hai un negozio a Piacenza?» (66 px) fino alla fine dell'inquadratura 2. Tolta la riga piccola. «queste luci si spengono.» entra a 1,1 s, quando la voce dice «queste luci».
2. Inquadratura 2: su «spengono» le luminarie e le tre vetrine si spengono una dopo l'altra (a 1,7, 1,95 e 2,2 s, ognuna con un «clac») fino al quasi nero.
3. Inquadratura 6: nuova immagine, il negozio visto da fuori con la serranda su e l'interno che si illumina.
4. Inquadratura 7: sotto il titolo «un posto solo, online, per i negozi di Piacenza».
5. Inquadratura 15: «Marta B.», «Luca R.», «Anna T.», sacchetto e «ultimo ordine» al posto dei cuori; «Vedi chi ti compra.» a 64 px.
6. Inquadratura 17: fumetto di chat con la codina e «inviato», «MyCity» bianco a 66 px, nessun nome di profilo. Il taglio sulla scheda «Scrivi ENTRO» è a 24,0 s.
7. Colori: i due blu sono spariti; fondi #2C2A28, testo panna, accento #E8A33D.
8. Giro: niente dissolvenza, taglio netto sul fotogramma 0.

**Ultimo ritocco, scritte piccole.** «un posto solo, online, per i negozi di Piacenza» (inq. 7, due righe), «ultimo ordine» (inq. 15) e «inviato» (inq. 17) sono ora a 52 px; «Vedi chi ti compra.» a 64 px. Guardate a occhio: tutto dentro la zona sicura, niente tagliato.

**Ritocchi del ricontrollo tecnico.** Inq. 6: testo a top 900 (come le altre schede). Inq. 7: «un posto solo, online, per i negozi di Piacenza» (52 px, due righe). Inq. 15: nomi a 54 px. Inq. 17: «My» senape #F4BC53 e «City» bianco.

**Per rifarlo** (da questa cartella)
```
export PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright
node monta.mjs apertura1           # circa 2 minuti
node monta.mjs apertura1 --prova   # un fotogramma per inquadratura in _tmp-apertura1/
cd /home/user/ad-mycity && node creativi/studio-social/controlla-reel.mjs consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/lancio-A-apertura1.mp4
```
Voci già registrate (0-7), musica `musica-vera/caldo.mp3` 7 dB sotto la voce, fruscio su ogni taglio, volume a due passaggi. Il motore non è toccato. (`apertura3` in `monta.mjs` resta per riferimento ma non è stata aggiornata alle correzioni.)

**Uscita di controlla-reel: verde, nessun avviso**
durata 25,3 s · 1080x1920 · tagli visti 17 (1,1 / 1,9 / 2,6 / 3,93 / 5,13 / 6,23 / 7,33 / 9,0 / 10,5 / 12,0 / 13,8 / 15,23 / 16,5 / 18,3 / 20,1 / 21,93 / 24,03) · prima inquadratura 1,1 s · mediana 1,38 s · più lunga 2,1 s · -14 LUFS, picco -1,4 dBTP · muto e nero iniziali 0 s · somiglianza ultimo/primo fotogramma 0,52 (avviso giro non scattato).

**Cosa non ho verificato.** Non ho ascoltato l'audio (misurati solo volume e rapporto voce/musica); i «clac» e i fruscii sono sintetici, non registrazioni vere. Non l'ho visto su un telefono.

**Testo dell'inserzione.** In `SCALETTA.md` la frase ora dice «La tua pagina su MyCity e le consegne le facciamo noi» (solo quella frase cambiata).
