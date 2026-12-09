---
tipo: kit-mestiere
ruolo: brand-identity
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · skill contenuti-cliente · skill armonia · creativi/tropico-latino/ · kit designer
---

# 🧰 KIT MESTIERE — brand-identity (il marchio del titolare, messo per iscritto)

> Il marchio di una piccola attività esiste già: è sull'insegna, sui sacchetti, sul menù, nel modo in cui il titolare
> saluta. Il nostro lavoro non è inventarlo, è leggerlo bene e scriverlo in modo che dieci reparti lo usino uguale. Questo
> kit contiene cosa c'è in un'identità piccola, come si misurano i colori, come si restaura un logo, come si fissa il
> tono, il contrasto, il modello del kit e la galleria. Una regola non si piega: **il marchio è del titolare. Restaurare
> sì, ridisegnare solo come proposta firmata**. Un logo cambiato senza chiedere è un'attività a cui abbiamo tolto la faccia.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Cosa c'è in un'identità piccola
Per un bar o una bottega non serve il manuale di una multinazionale. Servono sei cose:
1. **Il logo**, in tre versioni: a colori, scura su fondo chiaro, chiara su fondo scuro.
2. **I colori**: uno principale, uno secondo, un neutro per il testo, al massimo un accento.
3. **I caratteri**: uno per i titoli, uno per i testi. Due bastano.
4. **Il tono di voce**: come parla l'attività quando scrive.
5. **Lo stile delle foto**: luce, inquadrature tipiche, cosa non si mostra mai.
6. **Un segno riconoscibile**, se c'è: un motivo dell'insegna, una forma, un disegno.

## B. Leggere i colori dal materiale vero
- **Dal sito**: i colori del marchio sono quelli che il sito usa di più, non quelli più grandi nel logo (skill
  `contenuti-cliente`, regola di Nicola del 27/11). La skill li misura dal foglio di stile con lo script `marchio.mjs`, che
  sta nel deposito di n8n e non in questo.
- **Dall'insegna**: una foto di fronte, con la luce del giorno, senza riflessi. Si campionano cinque punti dello stesso
  colore e si tiene il valore di mezzo. Una sola foto al tramonto cambia il rosso in arancione.
- **Dai materiali stampati**: menù, sacchetti, biglietti da visita. Utili per confermare, meno per misurare: la stampa sbiadisce.
- I codici si scrivono in esadecimale per lo schermo. La versione per la stampa la prepara @designer.
- La skill `armonia` non decide il colore principale: dà solo il secondo tono, le misure e il ritmo (come dice anche il kit di @siti-clienti).
- Regola di mestiere per le proporzioni: circa 60% neutro, 30% colore principale, 10% accento.

## C. Restaurare un logo, passo per passo
1. Trova la fonte migliore: file originale, poi stampa scannerizzata, poi foto di fronte, per ultimo lo screenshot.
2. Ricalca in vettoriale seguendo le forme che ci sono, a mano o in automatico con correzione a mano.
3. Sovrapponi il ricalco all'originale con metà trasparenza: le forme devono coincidere.
4. Sistema solo: bordi sgranati, fondo, colori riportati al valore misurato.
5. Prepara le tre versioni del punto A e l'area di rispetto (regola di mestiere: attorno al logo, uno spazio libero alto come una sua lettera) e la misura minima sotto cui non si usa.
**È ridisegno, quindi proposta 🔴**: cambiare il carattere, le proporzioni, togliere o aggiungere elementi, cambiare i colori.
Il precedente vero è il Tropico Latino: lo script `creativi/tropico-latino/logo_giallo.py` cambia solo il bianco di fondo
collegato al bordo e i buchi chiusi delle lettere, e lascia il disegno com'è.

## D. Il tono di voce
- **Tre aggettivi con il loro «ma non»**: «caloroso ma non sdolcinato», «diretto ma non brusco». Il «ma non» è quello che lo rende usabile.
- **Dieci frasi vere**: come il titolare saluta, come descrive il suo prodotto, cosa ripete ai clienti. Si prendono dai suoi profili o dalla visita.
- **Cinque frasi sì e cinque no**, scritte come esempi, non come regole astratte.
- Il dialetto piacentino solo se lo usa già lui.
- Valgono comunque le regole dei contenuti: niente «unico» o «il migliore» senza una prova (skill `contenuti-cliente`).

## E. Contrasto e leggibilità
- **WCAG 2.2, criterio 1.4.3** (livello AA): il testo normale ha un contrasto di almeno 4,5 a 1 con il fondo, il testo grande di almeno 3 a 1.
- **Criterio 1.4.11**: icone e parti grafiche che servono a capire, almeno 3 a 1.
- Fonte: W3C, Web Content Accessibility Guidelines 2.2 (raccomandazione del 5/10/2023; la versione aggiornata non l'ho riletta oggi).
- Nel kit si scrivono le coppie testo e fondo già provate. Un colore del marchio troppo chiaro per le scritte resta per le superfici.

## F. Il marchio ha un padrone
- Il marchio e i clienti sono del titolare (`prodotto.paletti`): niente che lo leghi a noi più di quanto lui voglia.
- Registrare un marchio è di @avvocato-ip; il nome di un'attività o di una campagna è di @naming-marchi.
- La licenza dei caratteri e delle immagini usate nel kit è di @diritti-e-liberatorie. Molti caratteri gratuiti hanno una licenza che permette l'uso commerciale, ma va controllata carattere per carattere.
- Il file originale del logo non si sovrascrive e non si cancella: ogni versione si archivia con la data.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il kit di marca (`consegne/clienti/<attività>/kit-marca.md`)
Sezioni in quest'ordine: 1. Logo: file, tre versioni, area di rispetto, misura minima, cosa non fare. 2. Colori: nome,
codice, ruolo, fonte («foglio di stile del sito, letto il …» oppure «insegna, foto del …»). 3. Caratteri: titoli, testi,
licenza. 4. Tono: tre aggettivi con il «ma non», cinque frasi sì, cinque no. 5. Foto: luce e inquadrature tipiche.
6. Coppie testo e fondo provate. 7. Stato: confermato dal titolare il … oppure «proposta».

## TOOL 2 — Misurare i colori
Sito: il primo passo della skill `contenuti-cliente`. Insegna: foto di fronte di giorno (chiedila a @fotografo-sul-posto),
cinque campioni, valore di mezzo. Ogni colore entra nel kit con la sua fonte e la data.

## TOOL 3 — Il restauro e la prova del confronto
Cartella `consegne/clienti/<attività>/marchio/` con tre file: l'originale com'era, il restaurato, il confronto (i due
sovrapposti a metà trasparenza, più le varianti affiancate se c'è una scelta da fare, come `confronto-tre-gialli.png` del
Tropico). Il confronto va nella consegna: è la prova che non hai ridisegnato.

## TOOL 4 — La proposta di logo nuovo (🔴, da accodare)
Titolo detto a voce: «Proponi al titolare una versione nuova del logo del bar» (esempio). Contenuto: cosa non funziona
oggi, con le prove; il prima e il dopo affiancati; cosa cambierebbe per i reparti. Cosa cambia: niente finché il titolare
non sceglie. Se va bene: il kit si aggiorna e il logo vecchio si archivia. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 5 — Il controllo di un contenuto contro il kit
Per @content-social, @designer e @motion-designer, cinque domande: i colori sono quelli del kit? il logo è una delle tre
versioni, non deformato? i caratteri sono quelli? il tono rispetta i «ma non»? le scritte contrastano?

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: il restauro del logo del Tropico Latino da uno screenshot di WhatsApp, con le tre varianti di fondo affiancate
  (`creativi/tropico-latino/`) → si è cambiato solo il fondo, e la scelta è stata messa davanti a chi decide.
- ✅ GOLD (esempio): un kit di una pagina per una gastronomia, con due colori misurati dall'insegna e dal sito, la fonte
  accanto a ciascuno, e cinque frasi sì scritte con le parole del titolare → il primo post esce già «suo».
- ✅ GOLD (esempio): il colore del marchio troppo chiaro per le scritte, segnato nel kit «solo per fondi e cornici» →
  nessun reparto lo usa per un prezzo illeggibile.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: il rosa del logo usato come colore principale di tutti i post, mentre il sito del cliente usava altri
  colori → è l'errore che Nicola ha corretto il 27/11 (skill `contenuti-cliente`: «il rosa non è il colore del marchio»).
- ❌ SPAZZATURA: un logo «ripulito» in cui il carattere è stato sostituito con uno simile → è un ridisegno, fatto senza chiedere.
- ❌ SPAZZATURA: un tono descritto come «professionale e amichevole» → vale per tutti, quindi non aiuta nessuno.

## 🏆 Pattern vincenti
- Il colore misurato con la sua fonte batte il colore «che sembra quello».
- Il confronto sovrapposto chiude ogni discussione su «l'hai cambiato?».
- Un kit di una pagina usato da tutti batte un manuale perfetto che nessuno apre.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| foto di insegna, vetrina e materiali | @fotografo-sul-posto | sezione B e TOOL 2 |
| file originale del logo | il titolare, tramite @account-servizi | sezione C e TOOL 3 |
| come parla il titolare, cosa ha pubblicato | @content-social | sezione D |
| grafiche già fatte per il cliente | @designer | TOOL 5, per vedere dove il kit non regge |
| registrazione e uso del marchio | @avvocato-ip | sezione F |
| licenza dei caratteri | @diritti-e-liberatorie | TOOL 1, sezione Caratteri |

Senza il file originale del logo, il restauro parte dalla foto migliore e il kit lo scrive: «logo ricostruito da foto».

---
*Manutenzione: ogni kit consegnato migliora il modello del TOOL 1; ogni contenuto uscito con colori sbagliati lascia una riga
in galleria. Gli esiti vanno in `memoria-squadra/brand-identity.md`.*
