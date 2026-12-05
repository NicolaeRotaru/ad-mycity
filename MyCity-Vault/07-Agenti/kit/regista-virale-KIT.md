---
tipo: kit-mestiere
ruolo: regista-virale
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti) · sessioni video del 2-4/12/2026 · ricerca del 4/12
stato: v1 2026-12-04 12:30 · nessun reel pubblicato ha ancora numeri: le soglie sul ritmo sono ipotesi da correggere coi primi dati
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-VIDEO]] · skill `video-virali` · CONTESTO_BUSINESS.md §2 e §4
---

# 🧰 KIT MESTIERE — regista-virale (la forma che fa restare, e poi fa scrivere al negozio)

> Il regista decide cosa si vede nel primo secondo, quanto dura ogni inquadratura, dove cade la svolta e come il video
> torna all'inizio. Questo kit contiene i segnali che Instagram dichiara davvero, i formati che funzionano per una
> bottega, il metodo per copiare lo scheletro di un video virale, la scheda del formato e il test dei ganci. Una regola
> non si piega: **un video serve solo se porta un messaggio o un ordine a un negozio vero**. Le view da sole non pagano.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse della forma virale SA davvero)

## A. Cosa misura la piattaforma, e cosa no
- **Dichiarato da Instagram:** il gancio nei primi 3 secondi e la «View Rate» negli Insights (la quota che resta dopo 3 s).
  I segnali principali per chi non ti segue sono il tempo di visione, i «mi piace» e gli **invii in privato** per persona raggiunta.
- **Dal 30/4/2026** chi pubblica soprattutto contenuti non propri o non trasformati non viene più consigliato a chi non lo segue.
  Vale anche per foto e caroselli. Quindi **la forma si copia, il contenuto mai**.
- **Dal 31/8/2026** i profili con persone generate dall'AI senza l'etichetta «profilo generato con AI» hanno portata limitata.
- **Non dichiarato da nessuno:** il ritmo dei tagli. Le cifre tipo «il 65-71% se ne va in 3 secondi» vengono da blog senza studio.
  Il nostro «un taglio ogni 2-3 s» è un'ipotesi di lavoro, scritta come tale in `controlla-reel.mjs`.

## B. Cosa fa girare un video di bottega (casi veri, non teorie)
- Le due amiche di 88 e 89 anni del forno di Altamura: milioni di visualizzazioni, gente che arriva da lontano.
- Pan Pan Bakery in Texas: la titolare di 21 anni che si presenta in camera, oltre 16 milioni di visualizzazioni, code fuori.
- Una panetteria del Manitoba: la pasta al cioccolato tagliata in camera, oltre 35 milioni di visualizzazioni.
- **Il filo comune:** persona vera, gesto del mestiere, dietro le quinte, telefono in mano. Nessuno dei tre è «perfetto».
- **Il pubblico e l'AI:** l'83% ha già visto un video che sospettava fosse AI; il 36% dice che un video AI abbassa la stima
  del marchio (Animoto 2026); l'86% vuole che l'AI sia dichiarata (Meltwater/YouGov, aprile 2026).
- **Per il negoziante conta l'ordine, non la visione.** Nessuna fonte lega le view alle vendite in modo causale: lo misuriamo noi.

## C. I formati che usiamo, e a chi servono
| Formato | Quando | Gancio tipico | Chiusura |
|---|---|---|---|
| Dietro le quinte del mestiere | ogni negozio vero | il gesto già in corso al fotogramma 0 | «passa a prenderlo» o «scrivi al negozio» |
| Il titolare in camera | fiducia, primo video di un negozio | il volto e una frase sola | il nome del negozio e come ordinare |
| Due persone a confronto | MyCity verso i cittadini | la stessa scena vista da due lati | «mandalo a lui / a lei» (invio in privato) |
| Prima e dopo | SDG verso i titolari (foto e video) | il «dopo» per primo, poi il «prima» | «la tua vetrina così» |
| I suoni del mestiere | stagioni, feste | il suono più riconoscibile, subito | il prodotto in mano |
| POV del cliente | comodità concreta | «tu, alle 19, senza pane» | la consegna o il ritiro |

Ai titolari si parla di incassi e clienti, **mai di AI** (regola di SDG). Ai cittadini si parla di comodità concreta,
mai di colpa («salva il centro»).

## D. I tipi di gancio (per il test se ne scelgono tre di tipo diverso)
1. **Risultato subito** — il pane che si apre, il piatto finito. Funziona quasi sempre, è la base del test.
2. **Domanda** — una scritta che fa una domanda a cui il video risponde. Rischio: la domanda che il video non mantiene.
3. **Controcorrente** — «Non comprare il pane al supermercato alle 19». Rischio: suona come colpa.
4. **Numero e ora** — «Alle 4:30 qui è già acceso il forno». Concreto, locale, vero.
5. **Volto** — il titolare guarda in camera al fotogramma 0. Serve consenso scritto.
6. **Mistero** — un dettaglio stretto che non si capisce, svelato al secondo 2. Rischio: oltre 2 s il pollice va.

## E. Il metodo per copiare lo scheletro di un video virale
1. Tre video di riferimento dello stesso formato (file su Drive o Telegram: TikTok e Instagram da qui non si aprono).
2. Per ognuno, lo scheletro misurato: `node creativi/studio-social/controlla-reel.mjs <file> --json` dà tagli, prima
   inquadratura, inquadratura mediana, volume. Il testo sullo schermo e il ruolo di ogni inquadratura si annotano a occhio
   (o con il modello di visione più forte, scambiando l'ordine se si confrontano due video).
3. La scheda del formato in `consegne/social/formati/<nome>.json` (vedi Tool 1).
4. Il nostro contenuto sullo stampo: riprese nostre, voce nostra, suoni nostri.
5. Il confronto fianco a fianco: lo stesso programma sul nostro file e sui tre riferimenti. Se il nostro è più lento, si taglia.
6. Il verdetto a 14 giorni con i numeri (Tool 3).

## F. La scaletta che serve al tecnico e al montatore
Ogni riga ha: secondo d'inizio e di fine, cosa si vede, da dove viene (ripresa vera, foto, clip AI), il suono, la scritta
(3-6 parole), e il ruolo (gancio, svolta, prova, chiusura, giro). Senza i secondi il montatore inventa; senza la fonte
il tecnico genera cose che si potevano girare col telefono.

## G. Prima di consegnare: il controllo di sistema
- Il negozio nominato è `confermato` in `registro-realta.json`? Oggi l'unico nominabile è Pane Quotidiano.
- Prezzi, consegna e soglie letti da `registro-fatti.json`, mai a memoria.
- Persone riconoscibili solo con consenso scritto; le foto AI portano «Foto creata con l'AI» e l'etichetta della piattaforma.
- Sui clienti di SDG solo materiale vero («mai immagini inventate: solo tagli veri»).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del formato (`consegne/social/formati/<nome>.json`)
```json
{
  "nome": "dietro-le-quinte-forno",
  "riferimenti": ["drive:…/rif-1.mp4", "drive:…/rif-2.mp4", "drive:…/rif-3.mp4"],
  "scheletro_misurato": { "durata": 14.2, "prima_inquadratura": 1.1, "inquadratura_mediana": 1.8, "tagli": 7 },
  "inquadrature": [
    { "da": 0.0, "a": 1.2, "cosa": "mani nell'impasto, già in movimento", "fonte": "ripresa vera", "suono": "impasto", "scritta": "Alle 4:30, qui", "ruolo": "gancio" },
    { "da": 1.2, "a": 3.0, "cosa": "forno che si apre", "fonte": "ripresa vera", "suono": "sportello", "scritta": "", "ruolo": "svolta" }
  ],
  "chiusura": "il pane in mano + «scrivi a Pane Quotidiano»",
  "giro": "l'ultimo fotogramma richiama le mani del primo",
  "misura_14_giorni": ["messaggi WhatsApp al negozio", "ordini", "View Rate", "invii in privato"]
}
```

## TOOL 2 — Le tre riprese col telefono (quando manca il materiale vero)
Si chiedono al negozio prima di spendere un centesimo in clip AI: ① le mani che lavorano, 10 secondi, da vicino;
② il prodotto finito tenuto in mano davanti alla vetrina, 5 secondi; ③ il titolare che dice una frase sola guardando
il telefono, 5 secondi (con consenso scritto). Telefono in verticale, luce dalla vetrina, niente zoom.

## TOOL 3 — Il test dei ganci e il verdetto a 14 giorni
- Stesso video, tre ganci di tipo diverso (sezione D), pubblicati in giorni e ore confrontabili.
- Si misura: View Rate, invii in privato, salvataggi; poi messaggi WhatsApp e ordini al negozio entro 14 giorni.
- Vince il gancio che porta più messaggi al negozio, non quello con più view. Il perdente si archivia con la lezione.
- L'esito va nel quaderno: `node cervello/chiusura-loop.mjs registra regista-virale "<contesto>" "<scorecard>" "<atteso>" "<reale>" "#video"`.

## TOOL 4 — La domanda-ghigliottina, scritta
«Se lo vedo muto, alle 7 di sera, scorrendo, al secondo 2 sono ancora qui e so cosa fare?» Se la risposta è «forse»,
il gancio si rifà. Se è «sì ma non so cosa fare», la chiusura si rifà.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Il forno di Altamura.** Due amiche di 88 e 89 anni, il telefono, il gesto del pane. → oro perché il protagonista è vero e il gesto si capisce in un secondo: lo mandi a tua nonna.
- **Pan Pan Bakery.** La titolare di 21 anni si presenta in camera, oltre 16 milioni di visualizzazioni e code fuori. → oro perché il volto vero crea fiducia, e la fiducia porta gente al banco.
- **«Due piacentini, un sabato» (nostro, 19/12).** Lui e lei, la stessa mattina vista da due lati, chiusura «Mandalo a lui». → oro perché la chiusura chiede proprio l'invio in privato che Instagram premia. Va solo rifatto con un gancio più veloce.

## ❌ SPAZZATURA
- **«5 suoni della Vigilia», versione del 4/12.** Prima inquadratura ferma 4,3 s su una saracinesca chiusa con la scritta «Alza il volume». → spazzatura perché al secondo 2 non è successo niente: il pollice è già andato.
- **Il reel che apre col logo e «Ciao a tutti!».** → spazzatura perché il primo fotogramma è la copertina, e un logo non fa venire voglia di restare.
- **Il video «per le view» senza negozio.** Bello, nessun nome, nessun modo di ordinare. → spazzatura perché anche se gira non sposta un euro verso un negozio vero.

## 🏆 Pattern vincenti
Il gesto già in corso al fotogramma 0 · la persona vera · una scritta di 3-6 parole · una sola azione alla fine · il giro che torna all'inizio · il numero a 14 giorni.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| Tre video virali di riferimento per formato (file, non link) | lo scheletro misurato | sezione E, Tool 1 |
| Le tre riprese col telefono e la frase del titolare | il protagonista vero | Tool 2 |
| `registro-realta.json` e `registro-fatti.json` | chi si può nominare e cosa si promette | sezione G |
| I numeri dei reel pubblicati (View Rate, invii, salvataggi) | il verdetto sui ganci | Tool 3 |
| I messaggi e gli ordini arrivati al negozio | il metro vero | Tool 3, quaderno |

Finché non ci sono numeri pubblicati, le soglie restano ipotesi: si scrivono così e si correggono al primo dato.

---
*Manutenzione: ogni reel pubblicato entra nella galleria col perché, ogni test dei ganci chiuso cambia la sezione D.
Gli esiti vanno in `memoria-squadra/regista-virale.md`.*
