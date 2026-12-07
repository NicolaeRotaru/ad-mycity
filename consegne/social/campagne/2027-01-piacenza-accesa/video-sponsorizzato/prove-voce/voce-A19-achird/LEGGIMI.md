# Voce dello spot A, versione 19: più lenta e con le pause della C (2026-12-07 23:35)

Nicola, 7/12 alle 23:1x: «gli errori della A è che va veloce». Poi: «riesci a diminuire ancora di pochissimo la voce per farla sembrare meno robotica».

Perché. La voce della A non era più svelta di quella della C: 6,4 sillabe al secondo contro 6,3. A correre erano le pause del blocco centrale, da 0,19 a 0,34 secondi, contro 0,40-0,46 nella C, e le 15 frasi una dietro l'altra.

Cosa c'è qui. È la stessa registrazione di `voce-15-achird`, quella che Nicola ha già sentito, passata da `allunga-voce.py --pausa-min 0.40 --tempo 0.96`.
- Le pause sotto 0,40 s diventano 0,40 s. Si riempiono col silenzio della pausa stessa, non con zeri.
- Tutta la voce è più lenta del 4%, col filtro rubberband di ffmpeg, che lascia uguali tono e timbro.
- I tempi di `battute.json` sono ricalcolati, compresi i punti dentro le frasi dove il montaggio aggancia le scene.

Risultato: 26,6 s di parlato (prima 24,7), media 6,1 sillabe al secondo, pause fra 0,42 e 0,51 s. `intonazione.txt`: nessuna affermazione sale. All'inizio la misura dava rossa «Scrivici una parola sola: ENTRO.», ma era un respiro dopo la fine della frase, letto come una nota alta. Lo strumento ora ignora i respiri isolati dopo la fine della frase, e continua a trovare la domanda vera nella voce B vecchia.

Giudice d'ascolto (Gemini, poco affidabile): voce-15 «3 su 5, a raffica all'inizio»; questa «4 su 5, coerente, velocità corretta».
