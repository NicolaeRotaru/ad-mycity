# Montaggio del video sponsorizzato, versione A

**In parole semplici.** Il video è uno solo e dura 25 secondi. Apre con «Hai un negozio a Piacenza?» e chiude con «Scrivi ENTRO in privato». Non è costato niente e non è pubblicato.

**Cosa cambia per te.** È il reel del lancio di lunedì 7 dicembre, quello che va in pubblicità ai titolari. Esempio: al secondo 2 le tre vetrine della via si spengono una dopo l'altra, e al secondo 24 arriva il messaggio «ENTRO». La versione che apriva con «non ho tempo per i social» è in archivio. Faceva sembrare gratis i social, che invece sono a pagamento.

**Cosa devi fare.** Guardalo e scegli la voce nella card «Guarda il video per far entrare i negozi e scegli la voce».

**Cosa non ho verificato.** Nessuno ha ascoltato l'audio. Abbiamo misurato solo il volume e il rapporto fra voce e musica. I «clac» delle luci e i fruscii sono suoni sintetici. Il video non è stato guardato su un telefono.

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
