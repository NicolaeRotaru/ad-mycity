---
tipo: analisi
data: 2026-12-11 10:30
chi: AD, su richiesta di Nicola dell'11/12 mattina («risolvi 200 difetti, ma prima fai una bella analisi»)
argomento: come chiudere 200 difetti nel modo migliore, prima di aprire una sola sessione
---

# 200 difetti: dove si possono chiudere, quanti ne usciranno davvero, e cosa cambia il risultato

**In due righe:** i 200 si possono fare solo sul sito, e oggi il sito ha il mucchio di difetti più facile mai visto.
L'atteso con le sole voci pronte è circa 175 chiusi; per arrivare a 200 servono due tue firme già in coda dal 5/12.

## In parole semplici
Prima di riparare ho contato i difetti aperti nelle due case, il sito e la macchina, e ho guardato la storia di ognuno.
Sulla macchina i 200 non ci sono: dei 605 aperti, 520 si chiudono solo con una tua prova a mano. Ne restano 67.
Sul sito i difetti aperti sono 781. Di questi, 491 un riparatore li può lavorare da solo.
La notizia buona: 424 di quei 491 non li ha mai toccati nessuna campagna, quasi tutti minori.
Il 4/12 era il contrario: 75 voci su 183 erano già fallite prima, e ha chiuso un difetto ogni 25 $ circa.
Con voci mai toccate le campagne passate hanno chiuso fra il 44% e il 60% (12/11, 17/11, 28/11).

## Cosa cambia per te
- Il numero da guardare è «chiusi», non «dati ai riparatori». Il 4/12 ne sono stati dati 183 e chiusi 27.
- Per chiuderne circa 200 bisogna lavorarli quasi tutti: 491 voci, in tre blocchi.
- Il costo atteso è circa 1.400 $ di listino per circa 175-200 chiusi: fra circa 1.000 e circa 2.400 $.
- Lavorando nascono difetti nuovi, quasi tutti vecchi visti per strada. Il contatore del sito scenderà meno di 200.

## Cosa devi fare
Quattro risposte, prima del via (capitolo 5): la casa, le due firme, il metodo, il tetto di spesa con la percentuale che vedi nell'app.
Quando vuoi, la lista delle 138 voci che aspettano una tua risposta: `per-nicola.md`, nella stessa cartella.

## Cosa non ho verificato
- I tassi di chiusura sono misure di campagne passate, non prove su queste voci. La prima tappa li confermerà o li smentirà.
- Il filtro dei delicati legge parole come «prezzo» o «telefono»: probabilmente segna delicate più voci del vero.
- Quanto vale un punto del tuo limite settimanale: la sola misura dice 30 $, un'altra lettura dice circa 200 $.
- La mia sessione non mostra ancora il suo costo: il contatore si aggiorna a fine turno.

---

## 1. Le due case, in numeri

| | Aperti | Lavorabili da soli | Fuori, e perché |
|---|---|---|---|
| **Sito** | 781 (4 bloccanti, 98 gravi, 679 minori) | **491** (57 gravi, 434 minori) | 131 falle riservate (binario a parte), 63 con una domanda per te, 75 già tentate, 21 senza un file da toccare |
| **Macchina** | 605 (15 bloccanti, 146 gravi) | **67** (3 bloccanti, 38 gravi) | 520 si chiudono solo con una tua prova a mano, 18 sospese |

I 4 bloccanti del sito sono tutti fuori: aspettano gesti tuoi su GitHub e Vercel, o il binario delle falle riservate.
Per questo la proposta è il sito. Sulla macchina 67 voci stanno nel cantiere, in una sessione con corsie, quando vuoi.

## 2. La storia dei 491 voci del sito

| Gruppo | Voci | Di cui gravi | Cosa vuol dire |
|---|---|---|---|
| Mai toccate da nessuna campagna | 424 | 20 | il mucchio facile: quasi tutti minori |
| Un tentativo fallito (a metà, o bocciato dal collaudo) | 46 | 31 | 11 di queste hanno già metà correzione su un ramo del 4/12 |
| Ferme sul file di un'altra sessione | 12 | 6 | 10 hanno già la correzione scritta nella nota |
| Toccate ma mai lavorate davvero | 7 | 0 | «non fatto» o «senza referto» |
| Altro | 2 | 0 | «già riparata prima», da confermare con una riga |

Fra i 434 minori, **156 non toccano soldi, dati o permessi**: sono i più veloci e i più sicuri.
Gli altri 278 minori parlano di prezzi, account, telefoni, rimborsi o stanno nelle aree pagamenti, privacy, database e accessi.
Per la regola del 21/11 vanno in una tappa a parte, perché lì il collaudo usa due lenti.

## 3. Quanti ne chiuderemo: il preventivo per gruppo

I tassi vengono dalle campagne passate, scritte in `misure.json` (regola 2 del 5/12).

| Gruppo | Voci | Tasso basso · atteso · alto | Chiusi attesi |
|---|---|---|---|
| Minori normali | 156 | 0,28 · 0,44 · 0,60 | 44 · 69 · 94 |
| Minori delicati | 278 | 0,25 · 0,35 · 0,50 | 70 · 97 · 139 |
| Gravi mai toccati | 20 | 0,15 · 0,25 · 0,35 | 3 · 5 · 7 |
| Gravi già tentati o col file di un altro | 37 | 0,10 · 0,17 · 0,25 | 4 · 6 · 9 |
| **Tutto** | **491** | | **121 · 177 · 249** |

Da dove vengono i tassi: 0,44 è l'onda 1 del 12/11, quasi tutta di minori. 0,60 è l'onda 8 del 17/11.
0,25 sui gravi è il 4/12 sulle voci mai tentate. 0,17 è il 4/12 sulle voci con un tentativo fallito (1 su 6).

**Le due firme spostano il risultato.** Il 4/12, su 102 voci mai tentate, 33 si sono fermate per due ragioni fisse.
Diciotto si sono fermate su una prova comune, cioè una prova che usa file di più sessioni e non è di nessuno. Quindici su una migrazione vietata.
Con «sì prove comuni» e «sì migrazioni», se ne regge la metà come stimato il 5/12, l'atteso sale verso 200-210.

## 4. Quanto costa, e con quale metodo

| Metodo | Misurato | Costo per chiuso |
|---|---|---|
| Una sessione sola con corsie (28/11) | 801 $ per 136 chiusi | circa 6 $ |
| Sessioni separate, senza ultracode, regia corta (12/11, 17/11) | onde 1, 7, 8 | 4-8 $ |
| Sessioni separate, tutto il 26/11 | 1.000 $ per 97 | circa 10 $ |
| Sessioni separate del 4/12 (già tentate, migrazioni vietate) | 668 $ per 31 | 20-25 $ |

Per circa 175-200 chiusi: circa 1.000-1.600 $ con la sessione unica, circa 1.400-2.400 $ con le sessioni separate.
Sopra i 12 $ a chiuso decidi tu (regola 1 del 21/11): lo misuro a ogni tappa, e la tappa dopo parte solo sotto quella soglia.

**I difetti nuovi.** Lavorando, i riparatori vedono difetti che c'erano già e li scrivono nel registro.
Il 26/11 ne sono nati 13 ogni 100 voci date. Il 17/11 circa 35 ogni 100. Il 4/12 circa 63 ogni 100.
Su 491 voci vuol dire fra circa 65 e circa 300 voci nuove nel registro. Il contatore scende di 200 meno quel numero.
Li conto a ogni tappa, accanto ai chiusi, così vedi il numero vero.

## 5. La proposta, in tre tappe

**Tappa 1 · i 156 minori normali.** Una sessione con corsie da 16 voci, senza ultracode, collaudo indipendente su tutti.
È la prova della sessione unica che hai in coda dal 5/12, con il cancello scritto prima: sotto 12 $ a chiuso si continua così, sopra 15 $ si torna alle sessioni separate.
Atteso: circa 70 chiusi per circa 400-550 $.

**Tappa 2 · i 278 minori delicati.** Stesso metodo, con due lenti nel collaudo sui soldi, i dati e i permessi.
Atteso: circa 100 chiusi.

**Tappa 3 · i 57 gravi.** Una tappa a parte, con ultracode, prima le 21 voci che hanno già la correzione scritta o a metà.
Atteso: circa 10 chiusi. Qui si spende di più per voce: lo dico prima di partire.

Ogni tappa finisce con le prove su tutto il sito unito, un controllore in una sessione nuova e una richiesta di unione per il sito.
Le unioni le firmi tu. Le migrazioni nuove, se le firmi, si applicano solo con il tuo «ok migrazioni».

**Le quattro risposte che servono prima del via:**
1. **La casa:** il sito. Rispondi «sito» o dimmi se vuoi anche le 67 della macchina.
2. **Le due firme:** «sì prove comuni» e «sì migrazioni». Senza, si parte lo stesso, con un atteso più basso.
3. **Il metodo:** «sì sessione unica» per la prova, oppure «sessioni separate».
4. **Il tetto:** quanti dollari al massimo, e la percentuale del limite settimanale che vedi adesso nell'app.

---

## Dettagli tecnici
- Perimetro: `node cervello/riparazione-sessioni.mjs perimetro --casa sito --profilo tutto --cartella consegne/riparazioni/2026-12-11-duecento --base b6076acf61f2b816340453eb39b114ee0cae7e11` (main del sito al 2026-12-10 02:20, mycity#433).
- Storia delle voci: `node consegne/riparazioni/2026-12-11-duecento/classifica.mjs <cartella>/perimetro.json MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json` (scrive `classi.json`). Conta come fallito «parziale», e «riparato» con collaudo parziale, «rompe_altro» o «non_regge»; non conta «non_fatto», «senza_referto», i rimandi, «serve_file_altrui» (regola 1 del 5/12).
- Delicati: `node consegne/riparazioni/2026-12-11-duecento/delicati.mjs <cartella>` (stessa espressione di `2026-11-27-duecento/filtro-delicati.mjs`), scrive `chiavi-normali.txt` con le 156 chiavi della tappa 1.
- Lista per Nicola: `node consegne/riparazioni/2026-12-11-duecento/lista-per-nicola.mjs <cartella>` → `per-nicola.md` (63 domande, 75 già tentate).
- Divisione di prova (non scritta in cartella): `dividi --per-sessione 16` dà 12 sessioni e 192 voci nell'onda 1, 299 alle onde dopo. Le fasce di migrazione che dà il programma (1000-1119) non sono nomi validi sul sito, che è a 999zs: per questo le migrazioni restano vietate senza la scelta 2 del 5/12.
- Tassi e costi: `cervello/riparazione/misure.json` (righe onda 1, onda 8, 26/11, 4/12 onda 1 e 2, 28/11; `casi_misurati_5_12`).
- Macchina: `perimetro --casa macchina --profilo tutto` → 67 lavorabili, 520 «umani», 18 sospese.
- Nessuna campagna di riparazione è aperta adesso (`list_sessions` delle 10:15: le sessioni del 4/12 sono archiviate).
