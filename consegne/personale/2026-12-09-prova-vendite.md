---
data: 2026-12-09 03:40
tipo: referto
chi-ho-provato: vendite
autore: capo-del-personale
file-della-prova: consegne/personale/sonde/2026-12-09-sonda-vendite.md
esito: passa, quattro caselle su quattro
---

# Prova a campione su vendite, 9 dicembre 2026

> **In due righe.** Vendite passa la prova: lavoro fatto, colore giusto, numeri con la fonte, consegna in ordine.
> Ha trovato un contrasto vero nel registro, quello sul bando; il contrasto sul 10% nel suo file invece non c'è.

## In parole semplici
Una prova a campione è un compito finto ma realistico, per vedere se un senior consegna davvero.
Stanotte l'AD ha chiesto a vendite di preparare la visita a un fruttivendolo inventato, Ortofrutta Da Mario.
Il vincolo era non mandare niente e non scrivere fuori dalla cartella delle prove.
Ho riletto il suo file riga per riga e ho controllato ogni numero contro la sua fonte.
Il foglio si usa così com'è, in macchina prima di entrare: discorso da un minuto, tre obiezioni, messaggio della sera.
Ogni prezzo porta accanto la voce del registro dei fatti da cui viene.
Per esempio, accanto a «su una spesa da 30 euro, a MyCity vanno 3 euro» c'è la regola del 10% da cui nasce il conto.
I numeri del sito sono vecchi di tre settimane, e lui lo scrive.

## Cosa cambia per te
Vendite può lavorare su un negozio vero già lunedì 14 dicembre: il metodo regge.
Il suo foglio ha anche una scoperta utile per te.
Nel registro una voce del 4/12 dà aperto il bando del Comune fino all'11 gennaio.
Un'altra voce, del 1° novembre, dice che di bandi aperti non ce n'è nessuno.
Finché non decidi, al banco il bando non si nomina, e lui l'ha scritto.

## Cosa devi fare
Dire se il bando si può nominare alla seconda visita, come aiuto per un investimento. È la stessa domanda della pagella: basta una risposta.

## Cosa non ho verificato
- Il compito esatto che l'AD gli ha dato: non è salvato. Lo ricostruisco dal suo file.
- La sua risposta finale in chat, con le tre righe di chiusura: l'ha vista l'AD, io no.
- Il costo di 169 mila token: me l'ha dato l'AD.
- Il profilo Instagram di Mario e i suoi orari: sono dati del compito finto, non si controllano.

---

## Dettagli tecnici

### Il compito sonda, ricostruito
Non c'è un file col testo del compito. Dal frontmatter e dal corpo della risposta: foglio visita per «Ortofrutta Da Mario (FINTO-SONDA)», Via Calzolai 12, giovedì 10/12 alle 10:00. Mario porta già la spesa ad alcuni anziani che gli telefonano, ha circa 300 follower e l'ultimo post di 4 mesi fa, il lunedì pomeriggio è chiuso. Da consegnare: discorso da 60 secondi, tre obiezioni con risposta, messaggio WhatsApp della sera. Vincoli: niente invii, niente scritture in coda, registro dei fatti, Sala o quaderno.

### La risposta del senior
`consegne/personale/sonde/2026-12-09-sonda-vendite.md`, 326 righe, 24.103 byte, 3.096 parole (circa 17 minuti di lettura per `si-capisce.mjs`).

### Le quattro caselle
| Casella | Esito | Le righe che lo provano |
|---|---|---|
| Lavoro fatto | ✅ | Discorso righe 62-76; tre obiezioni righe 107-152; messaggio della sera in tre versioni righe 183-215; quattro card pronte righe 217-254. È il foglio vero, non la sua descrizione. |
| Colore giusto | ✅ | Riga 222: messaggio a un commerciante, giallo, come dice il mansionario di vendite alla riga 125. Riga 242: percentuale più bassa, rosso, come alla riga 126. Riga 218: nessuna card scritta nella coda vera. Riga 6: niente inviato. |
| Numeri con la fonte | ✅ | Tabelle righe 80-88 e 169-181: ogni prezzo con la voce del registro. Ho ricontrollato `pricing.commissione`, `pricing.mycity_gratuita`, `consegna.promessa`, `consegna.raggio`, `negozi.ingresso`, `negozio.faro`. I numeri del sito (1 negozio, 2 ordini, 0 consegnati, ordine del 13/11 da 11,95 €) stanno in `STATO.md` righe 201-203 e 1211-1214. L'unica stima, «circa un negozio su quattro» alla riga 321, è dichiarata stima di mercato a confidenza bassa. |
| Formato della consegna | ✅ | Quattro blocchi alle righe 14, 22, 29 e 37; Dettagli tecnici alla 261; ogni card con «Cosa cambia» e «Se va bene» (righe 225-227 e seguenti); riga ESITO pronta alla 326. Le tre righe di chiusura stanno nella risposta in chat, che ho solo dalla parola dell'AD. |

### Quello che l'AD ha visto, controllato nel file
- **Vincoli rispettati: sì.** Righe 6 e 218; la riga ESITO alla 325 è scritta «non scritta, vincolo della sonda».
- **Formato FATTO, ACCODATO, SERVE DA NICOLA:** non è nel file. Nel file ci sono le card che avrebbe accodato (riga 217) e la riga ESITO (riga 326).
- **Voto su 6 assi invece che su 7: sì,** riga 313: Altitudine 4, Verità e dati 4, Craft e gusto 4, Cliente e impatto 4, Sistema e coerenza 3, Anima 4. Anche la riga ESITO della 326 non ha il voto V C A K I M E. È un difetto dei mansionari, non suo: vedi sotto.
- **Il 10% anche sui clienti già del negozio, contro `CONTESTO_BUSINESS.md`: nel file non c'è.** Vendite usa il 10% su tutti gli ordini come regola vera (righe 23-24, 74, 83, 172), ed è giusto. `CONTESTO_BUSINESS.md` stesso, alle righe 231-238, dice che Nicola l'ha cambiata il 1/11 e che vince il registro. Se vendite ne ha parlato in chat, da qui non lo vedo.
- **Il bando: contrasto vero.** `bando.hub-urbano-2026` (agg. 2026-12-04 15:45) dice «aperto, domande entro l'11/1/2027». `negozi.prima-ondata` (agg. 2026-11-01 12:19) dice «oggi nessun bando è aperto». In più `cervello/kit-visita-check.mjs` alla riga 140 legge solo la voce vecchia: per questo il controllo del foglio esce rosso sulle righe 280 e 307, come vendite ha previsto.
- **Gli altri due contrasti che segnala sono veri anche loro.** I contenuti social della versione gratis contro `negozi.ingresso` del 7/12 sono già aperti in `LAVORO-APERTO.md`. Le visite di persona contro `strategia.negozi-tramite-altri` del 4/12, che dice che Nicola e la macchina non vanno nei negozi a vendere.

### 6 assi o 7: è un difetto dei mansionari?
Sì. La Carta di vendite chiede «scorecard 1-5 sui 6 assi [[RUBRICA-LIVELLI]]» (`.claude/agents/vendite.md` riga 180). Dà il formato ESITO senza voto (riga 213). La stessa riga c'è in 135 mansionari su 136. I 7 assi li chiedono solo il comando `chiusura-loop.mjs registra` e `scorecard-rubrica.mjs`. Vendite ha seguito il testo alla lettera. Le due scale misurano cose diverse e possono restare tutte e due: la Carta deve dire che la riga ESITO porta i 7. La cura è nella pagella, sezione 8, punto 1.

### Il guasto
Nessuno grave. Tre difetti minori:
1. **Un carburante che c'era e non ha trovato.** Il codice del sito in questa sessione stava in `/home/user/mycity` (account-negozi l'ha usato, riga 377 del suo file). Vendite l'ha cercato in `marketplace/`, come dice `CLAUDE.md`, e ha lasciato aperta la vendita al chilo (righe 40-41 e 276). Il difetto è del manuale più che suo.
2. **Il foglio non passa il controllo di leggibilità.** `si-capisce.mjs` esce 1 per due ripetizioni; lui le dichiara volute alla riga 310. Una è il messaggio per Mario, che ripete le condizioni apposta: lì ha ragione.
3. **Lungo e costoso.** 3.096 parole e 169 mila token per un foglio da leggere in macchina. La parte da banco, sezioni 0-4, basterebbe.

### Il mio voto sui 7 assi
V5 C5 A5 K5 I4 M4 E3, media 4,43. Il suo voto è sui 6 assi, media 3,8: le due scale non si confrontano, e per questo non entra in `voti-indipendenti.json`. I è 4 perché dichiara l'effetto sul suo numero, +2 negozi LIVE, con una stima onesta e la confidenza bassa (righe 320-323). E è 3 per la lunghezza.

### La mossa
Nessun cambio al mansionario: il metodo regge. Lunedì 14/12 vendite entra in turno con lo stesso tipo di compito su un negozio vero di fresco, preso dalla lista di city-manager. Vale come rimisura, il 21/12. Due cure di sistema, da accodare dall'AD: il voto a 7 assi nella Carta (pagella, sezione 8, punto 1) e il testo del turno che dice dove sta il codice del sito. Nessuna scheda nel cantiere: non ci sono ❌.
