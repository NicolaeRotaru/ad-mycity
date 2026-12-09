---
tipo: kit-mestiere
ruolo: correttore-bozze
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/scrittura-umana.md · cervello/si-capisce.mjs · MyCity-Vault/90-Memoria-AI/GLOSSARIO.md
---

# 🧰 KIT MESTIERE — correttore-bozze (l'ultimo che legge prima che legga la città)

> Un refuso su un post si corregge in un minuto; su mille volantini resta per sempre. Un telefono sbagliato manda i
> clienti da un'altra parte; un prezzo vecchio diventa una promessa che il titolare deve mantenere. Questo kit contiene
> gli errori più frequenti dell'italiano scritto, le forme della casa, le parole della casa, il foglio delle correzioni
> e i comandi che trovano i numeri e le parole sbagliate. Una regola non si piega: **ogni numero e ogni data si
> confrontano col registro dei fatti, mai con la memoria**. E una seconda: si corregge l'errore, non la voce di chi ha scritto.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Gli errori più frequenti dell'italiano scritto
| Sbagliato | Giusto | Perché |
|---|---|---|
| perchè, poichè, nè | perché, poiché, né | accento acuto sulla e chiusa |
| pò, po | po' | è un troncamento di «poco»: apostrofo |
| qual'è | qual è | troncamento, non elisione: niente apostrofo |
| un'altro, un'amico | un altro, un amico | l'apostrofo con «un» solo davanti a un femminile: un'amica |
| d'accordo / daccordo | d'accordo | |
| c'è ne | ce n'è | |
| a me mi piace | a me piace (o mi piace) | doppione del pronome |
| gli ho detto (a lei) | le ho detto | «gli» è maschile o plurale |
| Il titolare, ha detto | Il titolare ha detto | niente virgola fra soggetto e verbo |
| spazio prima di , . : ; ! ? | nessuno spazio prima | |
| .... o .. | … (tre puntini) | |
| e' per è | è | la maiuscola è «È», non «E'» |

Nei dubbi veri si consulta una fonte (dizionario Treccani, Accademia della Crusca) e la si scrive nel foglio.

## B. Le forme della casa (scegline una per testo e tienila)
| Cosa | Forma consigliata | Esempio |
|---|---|---|
| orari | ore e minuti coi due punti | 7:30-9:00 (come `consegna.fasce-orarie`) |
| date nei testi per fuori | giorno e mese in lettere | 9 dicembre 2026 |
| date nella memoria della macchina | AAAA-MM-GG HH:MM | 2026-12-09 10:30 (regola dell'orario del manuale) |
| euro | «100 euro» nel testo, «100 €» nelle tabelle | |
| percentuali | numero e simbolo attaccati | 10% |
| virgolette | basse «», alte “” dentro le basse | |
| tu o lei | tu, il tono di casa di `BRIEF-CREATIVO.md` | salvo la voce del titolare |

## C. Le parole della casa (nei testi che escono)
| Così no | Così sì | Fonte |
|---|---|---|
| scattiDG | SDG | `agenzia.nome` |
| «il tuo negozio» sul lato dei servizi | «la tua attività» | `sdg.lessico` |
| «venditore» per chi propone i servizi | agente | `agenzia.sito-venditore` |
| Hulii | (mai, in nessun testo che esce) | `identita.hulii` |
| tecnologia, AI (al negoziante) | incassi, clienti, tempo | `strategia.concetto` |
| eliminare (per cose di altri) | archiviare | regola base del manuale |
| Mycity, My City, MYCITY | MyCity | come nei profili (`social.profili-mycity`) |
«Digitalizzare» col negoziante è ammesso dal 27/11/2026 (`strategia.concetto`): non è un errore.
Il `GLOSSARIO.md` della macchina spiega le parole del lavoro interno a Nicola; per i testi che escono vale questa tabella.

## D. Numeri, date e nomi: dove si confrontano
| Nel testo c'è | Si confronta con |
|---|---|
| limiti della versione gratis e dell'abbonamento, prezzo dell'abbonamento | `pricing.abbonamento` |
| percentuale sul venduto | `pricing.commissione` |
| costo della consegna | `consegna.promessa` |
| fasce orarie e raggio | `consegna.fasce-orarie`, `consegna.raggio` |
| chi può entrare su MyCity | `negozi.ingresso` |
| nome di una persona | la fonte dell'autore (scheda delle fonti, firma, biglietto) |
| nome di una via o di un locale | insegna, scheda Google, stradario del Comune di Piacenza |
Se il fatto nel registro dice «ATTENZIONE dal…», si legge tutto: il valore vecchio sotto è superato.

## E. Correggere, allineare, suggerire
| Tipo | Cosa fai | Esempio |
|---|---|---|
| errore di fatto (grave) | correggi e metti in cima | prezzo, telefono, data, nome |
| errore di lingua (medio) | correggi | perchè → perché |
| incoerenza (medio) | allinei alla forma scelta | 19.30 → 19:30 |
| suggerimento (basso) | segnali, decide l'autore | «questa frase è lunga 41 parole» |

## F. Testi per Nicola e testi per fuori
- Per un testo a Nicola fai girare `node cervello/si-capisce.mjs <file>` e leggi `cervello/scrittura-umana.md`: il misuratore trova frasi lunghe e sigle, ma non trova un numero sbagliato. La tua lettura resta.
- Per un testo che esce: tre letture piene; marchio, segnaposti e consensi li controlla → @qa-designer.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il foglio delle correzioni (`<nome-del-testo>.correzioni.md`)
| Riga | Prima | Dopo | Perché | Gravità |
|---|---|---|---|---|
| 7 | 20 modifiche nella versione gratis | 2 modifiche | `pricing.abbonamento` | grave |
| 3 | scattiDG | SDG | `agenzia.nome` | medio |
In fondo, sempre: «Non ho potuto verificare: …» e «Controllato: numeri, date, nomi, vie, parole della casa».

## TOOL 2 — I comandi che trovano numeri e parole sbagliate
Tutti i numeri del testo, con la riga, per la terza lettura:
`grep -noE '[0-9]+([.,:/][0-9]+)*( ?(€|euro|%|km|minuti))?' testo.md`
Le parole della casa e gli errori frequenti:
`grep -noiE "scattidg|hulii|il tuo negozio|perchè|qual'è|un'altro| pò" testo.md`
(provati il 2026-12-09 su un testo di prova: trovano tutti e sette i casi). Ogni riga trovata si guarda a mano: «il tuo
negozio» è giusto sul lato marketplace (`sdg.lessico`).

## TOOL 3 — Le tre letture (elenco di controllo)
1. **Senso**: si capisce? manca un pezzo? l'invito finale c'è?
2. **Lingua**: una parola alla volta, col dito o col cursore; titoli e sottotitoli letti a parte.
3. **Fatti**: lista dei numeri dal TOOL 2, confronto con la tabella D; ogni nome e via verificato alla fonte.
4. **Forme**: orari, date, euro, virgolette, tu o lei: una forma sola.
5. **Foglio**: errori gravi in cima, «non ho potuto verificare» in fondo.

## TOOL 4 — La segnalazione di un errore già uscito
Si scrive a chi ha fatto il pezzo (per esempio @content-social per un post): riga, errore, correzione, fonte. La
correzione pubblica si accoda in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` con un titolo detto a voce:
«Correggi il prezzo sbagliato nel volantino dei servizi». **Cosa cambia**: chi legge vede il numero giusto. **Se va
bene**: la riga entra nei comandi del TOOL 2, così la prossima volta lo trova la macchina.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: un foglio di quattro righe con l'errore di prezzo in cima e il perché accanto a ogni riga → chi ha scritto
  capisce in un minuto, controlla, e la prossima volta non ripete l'errore.
- ✅ GOLD (esempio): «riga 12: "via Roma 5" — non verificabile da qui, la scheda Google dice "via Roma 7": chiedere al
  titolare» → non indovina, mette il dubbio dove si vede e indica chi può scioglierlo.
- ✅ GOLD (esempio): un testo lungo restituito con una sola correzione e la riga «controllato: 14 numeri, 6 nomi, 3 vie»
  → anche il «quasi tutto giusto» è dimostrato, non dichiarato.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Ho sistemato un po' di cose» con il testo riscritto → nessuno sa cosa è cambiato; se un fatto è stato
  rovinato nella riscrittura, non lo trova nessuno.
- ❌ SPAZZATURA: correggere «la tua attività» in «il tuo negozio» su un preventivo dei servizi «perché suona meglio» →
  rompe una regola firmata (`sdg.lessico`) e introduce un errore dove non c'era.
- ❌ SPAZZATURA: «Tutto ok» su un volantino con l'orario 19.30 in un punto e 19:30 in un altro → la svista è piccola,
  ma dice che la terza lettura non c'è stata.

## 🏆 Pattern vincenti
- L'errore che costa di più va in cima al foglio, anche se è a riga 40.
- Il dubbio scritto batte la correzione indovinata.
- Un errore trovato due volte diventa un comando del TOOL 2.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| il testo finale, il posto dove esce, la scadenza | @traffic-manager o l'autore | TOOL 3 |
| le fonti dei fatti (scheda delle fonti) | @storyteller-botteghe, cartella del cliente | tabella D |
| la riconciliazione dei numeri fra reparti | @bi-lead | errori gravi |
| il cancello tecnico dopo di te | @qa-designer | dopo il foglio |
| i nomi cambiati di recente | registro dei fatti, @naming-marchi | tabella C |

Senza il testo finale non si corregge: si risponde con la lista di cosa serve.

---
*Manutenzione: ogni errore trovato due volte entra nel TOOL 2; ogni nome che cambia entra nella tabella C il giorno
stesso. Gli esiti vanno in `memoria-squadra/correttore-bozze.md`.*
