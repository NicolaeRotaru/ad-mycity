---
data: 2026-12-07 00:03
cosa: collaudo indipendente della versione 8 del reel «Piacenza resta accesa» (file lancio-12-achird.mp4)
---
**In parole semplici.** La versione 8 è davvero più fluida della 7. Non ho trovato parole tagliate, scatti o pompaggi che si sentano. Il «tu» adesso si sente chiaro sopra la musica.
Il difetto che resta da guardare è la frase finale, «Scrivici una parola sola: ENTRO». Adesso è la frase che sta meno sopra la musica, ma si capisce.
**Pronto: sì**, si può mandare a Nicola come versione della notte. Il problema principale adesso è il tono della voce, non il volume.
**Cosa non ho verificato.** Non ho orecchie: ho misurato e ho chiesto due volte a Gemini, con l'ordine dei file invertito. Gemini ha detto «il più fluido è il secondo» tutte e due le volte, quindi su questo punto non vale niente. Gli credo solo dove dice la stessa cosa delle misure.

**1. Più fluida? Sì.** Misure sul video finito (voce+musica), confronto v7 → v8:
- volume di ogni frase intera, pesato come lo sente l'orecchio: le frasi vanno da 3,9 a 2,9 dB di differenza; il salto medio fra due frasi vicine scende da 1,3 a 1,0 dB (frasi lunghe da 1,1 a 0,7 dB);
- la parola più forte sopra la sua frase: in media da +8,4 a +5,6 dB, al massimo da +12,2 a +9,1 dB;
- volume generale del mix (limitatore e normalizzatore in uscita): oscillava di 1,7 dB, ora di 0,6. Gli abbassamenti oltre 3 dB passano da 9 a 2. Nella v7 il guadagno cambiava di +3/−3 dB lungo il video;
- pause vere misurate sull'audio (il respiro conta come pausa): da 0,04–0,56 s a 0,13–0,36 s, con metà della dispersione (0,16 → 0,08);
- variazione di volume nel tempo (LRA, la misura standard): da 3,9 a 2,5 LU.
Attenzione: il salto di 7 dB «−30,3 / −23,4» citato nel montaggio era misurato sulla sola voce, non sul video. Nel video della v7 i salti di volume erano già solo 4 dB.

**2. Regressioni e controlli tecnici**
- Nessun pompaggio udibile della voce: il fruscio delle pause della voce sta fra −55 e −89 dBFS, molto sotto la musica. Nessuno scatto ai confini fra le frasi. Il +6 dB di «tu» cade nel silenzio fra «Sei» e «tu» (24,52 s). Gemini, 2 volte su 2: nessuna parola tagliata.
- «tu»: 17,3 dB sopra la musica (era 12,9).
- «Scrivici», i primi 0,45 s: 9,3 dB sopra la musica (mediana delle frasi 10,6; nella v7 era 11,2). La musica non lo copre, ma risale di circa 10 dB nei 0,29 s prima (finisce a 25,08 s).
- Scritte a tempo (fotogrammi): «La pagina…» a 12,26 s (voce 12,31); «Quanto costa?» a 15,33 s (voce ~15,38); «0 €» a 16,17 s (voce 16,22); «Sei tu.» a 24,37 s (voce 24,42); la nuvoletta ENTRO prima della parola detta (26,42 s).
- Durata 29,17 s, −14,5 LUFS, picco vero −1,7 dBTP: tutti dentro i limiti. Il controllo reel passa, con lo stesso avviso della v7 («il finale non torna all'inizio»).

**3. Difetti, dal più grave**
1. *Medio.* La chiamata finale è la frase che sta meno sopra la musica: +8,4 dB, contro +11,3 dB della frase mediana (nella v7 era +9,1 contro +9,9). La parola «ENTRO» stacca dalla sua frase meno di prima: +4,6 dB, era +6,3. A 26,40 s il limitatore la abbassa di 4,2 dB, il colpo più forte del video. Tre cause: il pareggio dei volumi le toglie 1,8 dB, sotto ENTRO la musica è 1,6 dB più alta che sotto le altre frasi, e il compressore la schiaccia di 6,3 dB, più di ogni altra frase. Correzione: niente pareggio su questa frase, oppure musica −3 dB fra 25,0 e 26,9 s.
2. *Basso.* Il compressore non fa quello che dichiara. Il «ginocchio» 2,8 di ffmpeg (la zona dove il compressore entra piano) vale ±4,5 dB: la compressione parte dalla mediana −0,5 dB, non da +4 dB. Risultato: più di 1 dB tolto sul 37–69% del parlato di ogni frase, fino a 6,3 dB. Gemini, 1 volta su 2: «leggermente più piatta da 0:08 a 0:15» (non confermato). Se Nicola la sente piatta: knee=1, oppure soglia più alta di 4 dB.
3. *Basso.* Le pause vere sono più corte di quelle dichiarate. Quattro pause «dentro un pensiero» durano solo 0,13–0,15 s: a 6,1 s, a 13,7 s, a 15,2 s e a 20,5 s. Il motivo: la coda di «noi» va 0,10–0,15 s oltre il segno di fine frase, e lì il cambio di volume passa sulla coda, al massimo di circa 1 dB, che non si sente. Correzione: mettere i confini sull'audio, non sui segni.
4. *Basso.* Il limitatore in uscita abbassa ancora il finale di 2,6–4,2 dB, a 24,40 s, 25,45 s e 26,40 s: la musica «respira» per circa 0,1 s sotto le parole forti, coperta dalla voce.
**Il tono è il problema principale? Sì.** Fra due frasi vicine il volume ora salta in media di 1 dB, cioè quasi niente. Il tono invece salta in media di 2,7 semitoni e al massimo di 7,5: «Le consegne…» sta a 6,3, «Quanto costa?» a 13,8, poi «Entrare è gratis» scende di 5,6. Gemini, 2 volte su 2: quello che resta viene dall'intonazione, e cita «Quanto costa?» a 0:15 tutte e due le volte.

**Dettagli tecnici.** Script e uscite in /tmp/claude-0/s/797654221231/scratchpad/collaudo-8/ (misura.py … misura8.py, misura.txt, misura2.txt, giudice-gemini*.txt, fot/foglio-v8.png). Rifare: `python3 -I misura.py; python3 -I misura5.py; python3 -I misura7.py`. Lezione da salvare nel quaderno qa-designer, non scritta perché ho lavorato in sola lettura: «misurare la fluidità sul video finito con uno stimatore diverso da quello che ha guidato il ritocco».
