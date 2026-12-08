---
data: 2026-12-08 01:45
cosa: ricontrollo tecnico della versione 2 dello spot "Il lunedì il Tropico"
video: /tmp/claude-0/s/797654221231/scratchpad/tropico/spot2/tropico-lunedi-2.mp4
verdetto: pronto con riserve
---

# Ricontrollo dello spot del Tropico, versione 2

**Riassunto.** Pronto con riserve: otto correzioni su dieci reggono, nessuna riserva blocca.
Serve solo un ascolto in cuffia della frase «Alle sei e mezza», e un sì sul colore del pappagallo.

## In parole semplici
Ho ricontrollato le dieci correzioni della versione 2, una per una, con una misura per ciascuna.
Otto correzioni reggono. Il cartello finale adesso sta tutto nella zona libera dello schermo, e le date si leggono bene.
Una correzione non ha fatto niente: il muro del pappagallo ha lo stesso colore di prima.
Una correzione regge sui numeri ma va ascoltata da una persona: la frase «Alle sei e mezza» ora ha il tono giusto, però il timbro è un po' più scuro.

## Cosa cambia per te
Lo spot si può mettere in coda per la firma. Nessuna delle riserve blocca.
La riserva più seria è sulla voce, perché nessun programma qui sa dire se si sente una voce diversa.

## Cosa devi fare
- Ascoltare in cuffia i secondi da 10,5 a 13,6 del video, una volta sola. La domanda è: «la frase "Alle sei e mezza si accendono i fornelli" sembra detta dalla stessa persona delle frasi vicine?». Se sì, la voce è chiusa.
- Decidere se lasciare il muro del pappagallo com'è. Io lo lascerei: era già una preferenza nel collaudo di prima, non un difetto.
- Se si rimonta per qualunque motivo, alzare di 15 px la scritta «3 sere in più» (riserva 2).

## Cosa non ho verificato
- **Non ho ascoltato niente con orecchie umane.** Qui non c'è audio. Per la voce ho solo misure e Gemini. E Gemini non è affidabile sul tono: ha dato 5 su 5 di uniformità anche alla voce della versione 1, dove il salto di +8,2 semitoni era misurato.
- Non ho visto lo spot su un telefono vero con sopra i pulsanti di Instagram. La zona libera l'ho controllata con la regola dei 1250 px.
- Non ho giudicato a orecchio l'equilibrio fra musica e voce.
- Restano fuori dal montaggio, come nel collaudo di prima: la dichiarazione della voce fatta con l'intelligenza artificiale, e l'ok del cliente prima di pubblicare.

---

## Verdetto: pronto con riserve

| # | Correzione | Esito | Prova principale |
|---|---|---|---|
| 1 | Cartello finale | regge | ultima riga scura a 1219 px, limite 1250 |
| 2 | Date con la scheda scura | regge | contrasto del giallo 10,8 a 1; i numeri entrano uno per volta |
| 3 | Mani | regge | il bordo della foto resta da 42 a 60 px sotto «su WhatsApp» |
| 4 | Cameriere | regge, con una riserva lieve | piatto libero e nessun volto; la coda della «p» di «più» sfora di 9 px |
| 5 | Apertura | regge | luce +44% e logo leggibile. La svolta di luce resta forte: 2,9 volte |
| 6 | Scheda piccola | regge | ferma al pixel ai tagli 10,80 e 13,43 s |
| 7 | Pappagallo | **non riuscita** | colore uguale a prima, differenza di 2-3 livelli su 255 |
| 8 | Voce | regge sui numeri, timbro da ascoltare | salto massimo 4,9 semitoni, limite 5 |
| 9 | Audio | regge | −14,5 LUFS, picco vero −1,2 dBTP, nessun click |
| 10 | Programmi | regge | controlla-reel verde; tagli sulla voce 0 su 8 |

## Riserve

### Riserva 1 — la voce: il tono adesso è giusto, il timbro va ascoltato (non è un difetto provato)
- **Quando:** da 10,9 a 13,2 s nel video, la frase «Alle sei e mezza si accendono i fornelli.».
- **Cosa ho misurato.** Il tono è sceso come dichiarato: la mediana passa da 153 a 126 Hz. Il salto rispetto alla frase prima è ora di +4,9 semitoni, contro +8,2 della versione 1. Il limite è 5, quindi passa, ma con un margine di 0,1.
- **Perché il margine è più largo di quanto sembra.** La parte più bassa della frase ora scende sotto i 70 Hz, cioè sotto il minimo che lo strumento misura. Quei pezzi vengono scartati e la mediana esce più alta: i pezzi misurati scendono da 147 a 124. Se misuro da 60 Hz, la mediana è 122 Hz e il salto è di +4,3 semitoni. È coerente con i −4,3 semitoni dichiarati.
- **Cosa resta da sentire: il timbro.** La terza risonanza della voce (in gergo F3, la terza formante: una delle frequenze che danno il "colore" di una persona) scende da 2799 a 2598 Hz. È un calo del 7%, e adesso è la più bassa delle nove frasi: le altre stanno fra 2702 e 2874 Hz. Anche gli acuti calano: la banda da 4 a 12 kHz perde 1,7 dB. In parole povere, la frase potrebbe suonare un po' più scura, come una voce leggermente diversa.
- **Cosa dice Gemini:** pulita, stesso timbro, 5 su 5, niente di metallico né eco. Ha risposto così a tre domande neutre. Ma è lo stesso giudice che non ha sentito il salto della versione 1: vale come indizio, non come prova.
- **Correzione:** l'ascolto in cuffia del punto 1 di «Cosa devi fare». Se la frase sembra un'altra persona, la strada pulita resta quella del collaudo di prima: rifare la presa col modello 3.8, accettandola solo con un salto entro 5 semitoni.

### Riserva 2 — cameriere: la coda della «p» esce di 9 px dalla zona sicura (difetto lieve)
- **Quando:** da 8,1 a 10,80 s.
- **Cosa:** il corpo delle lettere di «in più» finisce a 1236 px. Solo la gamba della «p» scende fino a 1259 px, cioè 9 px oltre il limite di 1250.
- **Perché conta poco:** è una striscia di 30 px di larghezza, e la parola resta leggibile anche se il bordo dell'interfaccia la sfiora. La segnalo perché il requisito era scritto così.
- **Correzione:** nella regia, scena `cameriere`, seconda scritta, `"top": 995` invece di 1010. La coda scende a circa 1244 px. Il piatto resta libero: finisce a 927 px al massimo, e la scritta comincerebbe a circa 1023 px.

### Riserva 3 — pappagallo: la correzione del colore non ha avuto effetto (era una preferenza)
- **Quando:** da 16,03 a 19,10 s.
- **Cosa ho misurato:** ho confrontato lo stesso fotogramma, a 17,5 s, nelle due versioni. Il muro in alto ha la tinta a 17,2° nella prima e 17,9° nella seconda: arancio-marrone scuro in tutte e due. Il cerchio chiaro sta a 31,9° contro 31,7°. La media di tutto il fotogramma passa da (174, 123, 96) a (172, 123, 98). A occhio i due fotogrammi sono identici.
- **Perché:** `caldo` comanda solo un velo arancione leggero, steso sopra la foto (riga 131 di `spot.html`). Con il valore di base il velo copre il 10%; con 0,3 scende al 3%. Ma l'arancio sta nella foto stessa, per la luce calda del locale: togliere il velo non lo rende giallo.
- **Correzione:** la mia raccomandazione è lasciarlo così. Il collaudo di prima lo chiamava già «lieve incoerenza, non la correggerei». Se invece si vuole il giallo, serve una vera correzione di colore nel modello di montaggio (`spot.html`), per esempio spostare la tinta di qualche grado verso il giallo. È una modifica al modello, quindi gialla, da avvisare. In ogni caso questa voce non va contata fra le correzioni fatte.

## Preferenze (non sono difetti, decide chi monta)
- **4,57-4,63 s e 8,07-8,10 s:** la scheda scura compare vuota per due fotogrammi, poi entra il testo. Dura meno di un decimo di secondo.
- **5,3-6,1 s:** il «14» sta da solo a sinistra dentro la scheda larga. Con la scheda si nota di più lo spazio vuoto a destra. Era già segnalato.
- **4,6-8,0 s:** la riga rossa della salsa si vede attraverso la scheda, proprio dietro i numeri. I numeri si leggono comunque: il contrasto è 7 a 1 anche sul punto più luminoso del fondo.
- **8,03-10,80 s:** la metà bassa del cameriere resta scura (il grembiule nero), e il piatto è tagliato ai due lati. È molto meglio della versione 1, e va bene così.
- **0,0-1,0 s:** in alto a sinistra si vede una linea chiara in diagonale. È un tubo del soffitto nella foto, non un difetto di montaggio, e sta sotto la barra in alto di Instagram.
- **Cartello:** con il logo largo 250 px, «EL TROPICO LATINO» si legge anche alla scala del telefono. «Cafeteria Taqueria» invece no, ma è decorazione.
- **0,5 s:** il primo mezzo secondo è più forte del resto: −10 LUFS istantanei contro −14,5 di media. È uguale alla versione 1, è il colpo d'apertura della musica.
- **Picco vero −1,2 dBTP:** è sotto −1 come richiesto, ma solo di 0,2 dB.
- **Rifinitura per la prossima volta:** tutta la voce è stata compressa due volte. La versione 3 è un nuovo MP3 a 44,1 kHz e 85 kbps, ricavato da un MP3 a 48 kHz e 90 kbps. Fuori dal pezzo corretto la differenza misurata è minima. Meglio però lavorare dal file originale e cambiare solo il pezzo.
- `controlla-reel` avvisa che il finale non torna all'inizio (somiglianza 0,34). Per uno spot col cartello non serve.

## Le dieci verifiche, con le prove

**1. Cartello finale: regge.**
- Ho contato, riga per riga, i pixel con R+G+B < 250. Sul fotogramma finale (25,20 s) l'ultima riga scura è a **1219 px**: il margine è di 31 px. Le sette fasce sono: logo 288-448, titolo 532-596 e 629-714, numero 815-884, date 1027-1078, orario 1108-1148, indirizzo 1183-1219.
- Durante l'entrata il punto più basso tocca 1232 px, a 22,60 s: anche lì dentro il limite.
- Tutte le righe sono ferme da 22,77 s. Il cartello resta fermo e completo per 2,46 s, fino alla fine.
- La scritta «WhatsApp» sopra il numero non c'è più.

**2. Date: regge.**
- Contrasto del giallo sul fondo della scheda: 10,8 a 1 sul fondo medio, 7,0 a 1 sul punto più luminoso del fondo. Il bianco di «dicembre» sta a 11,6 a 1. Per un testo grande basta 3 a 1.
- I numeri entrano uno per volta:
  - il «14» non c'è a 5,20 s e c'è a 5,40;
  - il «21» non c'è a 5,90 e c'è a 6,10;
  - il «28» non c'è a 6,90 e c'è a 7,10;
  - «dicembre» non c'è a 7,60 e c'è a 7,90.
- La voce dice «quattordici» a 5,31, «ventuno» a 6,08 e «ventotto» a 7,02 secondi del video.

**3. Mani: regge.**
- Il bordo alto della foto scende da 659 px a 693 px. La prima misura è a 19,10 s, l'ultima a 21,83 s: è l'ultimo fotogramma prima del taglio.
- «su WhatsApp» occupa le righe da 527 a 633 px, comprese le code delle «p».
- La distanza più piccola fra il bordo e la scritta è 42 px, a 20,2 s, appena la scritta è entrata. Alla fine sale a 60 px.

**4. Cameriere: regge, con la riserva 2.**
- Il piatto chiaro occupa le righe da 335 a 895 px a 9,4 s. Il giallo di «3 sere» comincia a 1038 px. Fra i due c'è più di 140 px: il piatto non è coperto.
- Nessun volto né mento. A 8,10 s l'inquadratura mostra la parte più alta della foto, e si vedono solo una mano col guanto che regge un piatto, un braccio e il busto scuro.
- Rispetto alla versione 1 il piatto è più grande e più in alto.

**5. Apertura: regge.**
- Luminosità media del muro: a 1,2 s passa da 26 a 38 (+44%). Si leggono il logo dipinto («EL TROPICO LA…») e il nastro «Cafeteria Taqueria».
- La svolta su «apriamo»: la luminosità sale da 32 a 92 fra 3,30 e 3,90 s, cioè quasi tre volte. Nella versione 1 la salita era 4,7 volte, perché si partiva più al buio. Nei fotogrammi la svolta si vede ancora bene.

**6. Scheda piccola «Lun 14 · 21 · 28»: regge.**
- Le cifre sono alte 45 px (righe 322-367).
- La posizione è identica al pixel da 10,83 a 16,00 s, compresi i fotogrammi dei tagli 10,80 e 13,43 s. Il riquadro del bianco resta a 323-367 per 333-662, quello del giallo a 322-367 per 463-747.
- Sparisce col taglio verso il pappagallo, a 16,03 s.

**7. Pappagallo: correzione non riuscita.** Vedi la riserva 3.

**8. Voce: regge sui numeri.**
- `intonazione.py`: nessuna frase sale, su 9.
- `misura-frasi.py`: le altezze delle nove frasi sono 121, 101, 115, 95, 126, 106, 105, 135 e 158 Hz. I salti fra frasi vicine sono −3,1, +2,3, −3,3, **+4,9**, −3,0, −0,2, +4,4 e +2,7 semitoni. Il massimo è 4,9: entro 5.
- Velocità e pause sono invariate: 5,7 sillabe al secondo, e la pausa più corta dura 0,36 s.
- Ai bordi del pezzo (10,88 e 13,58 s della voce) c'è silenzio, fra −90 e −95 dB. Il salto più grande fra due campioni è 0,0001: nessun click possibile.
- Fuori dal pezzo la voce è uguale a prima, salvo la nuova compressione.
- Il timbro: vedi la riserva 1.

**9. Audio: regge.**
- Volume medio −14,5 LUFS (la versione 1 era −14,2). Picco vero −1,2 dBTP. Variazione di volume 2,8 LU.
- La musica sfuma da −21,5 LUFS istantanei a 24,5 s fino a −30,6 a 25,0 s. L'ultimo campione vale zero.
- Ho cercato i click con un rilevatore di salti bruschi e ho trovato 4 punti:
  - a 0,08 s c'è l'attacco della musica: non ha energia sopra gli 8 kHz, quindi non è un click;
  - a 13,68, 16,52 e 20,75 s cadono le «p» di «piatti», «pappagallo» e «prenota»: sono consonanti, non click.

**10. Programmi: reggono.**
- `controlla-reel`: verde. Formato 1080×1920, durata 25,23 s, prima inquadratura 2,43 s, inquadratura mediana 2,77 s, −14,5 LUFS. C'è un solo avviso, quello del giro (0,34).
- `tagli-sulla-voce.py`: nessun taglio sulla voce, su 8. Tutti i tagli cadono nel silenzio, fra −69 e −95 dB.

**Le correzioni hanno rotto altro? No.** Ho guardato almeno tre fotogrammi per ogni inquadratura:
- muro buio: 0,0 / 0,3 / 1,2 / 2,4 s;
- muro con la luce: 3,3 / 3,63 / 3,9 / 4,4 s;
- date: nove fotogrammi fra 4,6 e 7,9 s;
- cameriere: 8,1 / 9,4 / 10,73 s;
- cucina: 10,83 / 12,0 / 13,33 s;
- passe: 13,43 / 15,0 / 16,0 s;
- pappagallo: 16,07 / 17,5 / 19,0 s;
- mani: 19,1 / 20,0 / 20,83 / 21,83 s;
- cartello: tutti i fotogrammi da 21,87 a 25,20 s.

Testi, orari, numero di telefono e indirizzo sono giusti e coerenti con la regia: lunedì 14, 21 e 28 dicembre, 18:30–23:00, 331 217 3684, Via Mazzini 77/A.

---

## Dettagli tecnici
- Misure e immagini di lavoro: `/tmp/claude-0/s/797654221231/scratchpad/tropico/ric2/` (script `cart.py`, `cartseq.py`, `mani.py`, `scheda.py`, `pitch.py`, `qual.py`, `edges.py`; fogli `apertura.jpg`, `date.jpg`, `centro.jpg`, `cam3.jpg`, `papp2.jpg`, `mani4.jpg`, `logo-tel.png`).
- Cartello: `python3 -I cart.py f/n756.png` (soglia R+G+B < 250, qualunque pixel); sequenza dei fotogrammi da 655 alla fine con `cartseq.py`.
- Voce: `python3 -I intonazione.py voce-tropico1-achird/fin3` e `python3 -I misura-frasi.py voce-tropico1-achird/fin3`, lanciati nella cartella prove-voce. Controprova sul minimo di 70 Hz con `pitch.py` (Praat `to_pitch_ac`, minimo 60 e massimo 400). Formanti e baricentro dello spettro (in gergo, il centroide) con `qual.py` (Praat Burg, massimo 5000 Hz).
- Gemini: `gemini-3.5-flash-lite`, tre domande neutre su artefatti, timbro e uniformità (`ear2.mjs`, `q1.txt`, `q2.txt`) e la domanda di base di `ear.mjs`. Sulla voce intera ha dato: naturalezza 4, calore 4, ritmo 4, uniformità 4, nessuna frase strana. Sui pezzi fin2 e fin3: tutto «pulito», 5 su 5, per tutti e due.
- Loudness: `ffmpeg -i tropico-lunedi-2.mp4 -map 0:a -af ebur128=peak=true -f null -` dà I −14,5 LUFS, LRA 2,8 LU, picco vero −1,2 dBFS.
- Formati della voce: fin2 `intera.mp3` 48 kHz e 90 kbps; fin3 `intera.mp3` 44,1 kHz e 85 kbps. `battute.json` è identico nelle due cartelle.
- Riga di `spot.html` sul colore caldo (riga 131): `background:rgba(255,140,40,${0.10*(s.caldo??1)})`, con `mix-blend-mode:soft-light`.

FATTO: ricontrollo in `/tmp/claude-0/s/797654221231/scratchpad/tropico/spot2/ricontrollo-v2.md`. Verdetto: pronto con riserve. Otto correzioni su dieci reggono, una non ha effetto (il colore del pappagallo), una va ascoltata (il timbro della voce).
KPI: il numero che misuro è quanti difetti sfuggono alla pubblicazione. Oggi è 0 difetti bloccanti, più 1 rischio dichiarato da chiudere con un ascolto.
IMPARATO: una correzione non si conta finché non si misura. «Caldo 0,3» sembrava fatto e non ha cambiato niente. Il tono abbassato regge sui numeri ma sposta il timbro. Non l'ho scritto nel quaderno `memoria-squadra/qa-designer.md`, perché il mandato vietava di scrivere nel deposito: lo salvi chi coordina.
ACCODATO: nessuna azione.
SERVE DA NICOLA: un ascolto in cuffia dei secondi 10,5-13,6, e un sì o un no sul muro del pappagallo così com'è.
