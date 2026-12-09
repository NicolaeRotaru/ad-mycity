---
tipo: kit-mestiere
ruolo: ai-act
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · creativi/studio-social/ · dpo · tecnico-video-ai · qa-designer · diritti-e-liberatorie
---

# 🧰 KIT MESTIERE — ai-act (usiamo l'AI ogni giorno, e chi guarda ha il diritto di saperlo)

> MyCity e SDG fanno con l'AI foto di sfondo, voci, musica e testi, ogni giorno. La legge europea sull'intelligenza
> artificiale (AI Act, Regolamento UE 2024/1689) non lo vieta: chiede di dirlo quando chi guarda potrebbe credere vero
> qualcosa che non lo è, e di non usare l'AI in certi modi. Questo kit contiene il calendario degli obblighi, i ruoli,
> i quattro obblighi di trasparenza, i divieti, la legge italiana, il registro degli usi e l'albero dell'etichetta.
> Una regola non si piega: **nessun contenuto realistico generato esce senza etichetta, e nessuno strumento AI si usa
> senza una riga nel registro.**
>
> Fonti lette il 9/12/2026: pagina della Commissione sulle regole di trasparenza, commenti di studi legali e della
> stampa specializzata sul Digital Omnibus, scheda Normattiva della legge 132/2025. Le date vanno confermate sulla
> Gazzetta ufficiale UE prima di finire in un documento esterno.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Il calendario
| Data | Cosa vale | Stato della verifica |
|---|---|---|
| 1/8/2024 | entrata in vigore del regolamento | certo |
| 2/2/2025 | divieti (art. 5) e alfabetizzazione di chi usa l'AI (art. 4) | certo; l'Omnibus potrebbe aver alleggerito l'art. 4: verifica |
| 2/8/2025 | obblighi per i modelli di uso generale (riguardano i fornitori dei modelli) | certo |
| 2/8/2026 | trasparenza dell'art. 50: bot, contenuti sintetici, deep fake | in vigore secondo tutte le fonti lette |
| 2/12/2026 | marcatura tecnica (par. 2) per i sistemi generativi già sul mercato prima del 2/8/2026 | dai commenti al Digital Omnibus: da verificare in Gazzetta |
| rinviato | gran parte dell'alto rischio (Allegato III) | Omnibus approvato dal Parlamento il 16/6/2026; adozione definitiva da verificare |

## B. I ruoli
- **Fornitore**: chi sviluppa un sistema AI e lo mette sul mercato col suo nome (chi fa i modelli di immagini, voce, testo).
- **Deployer**, cioè utilizzatore: chi usa un sistema AI per la sua attività. MyCity e SDG lo sono quasi sempre.
- Un bot costruito da noi e messo sul sito col nostro nome ci rende fornitori di quel sistema: lettura ragionata, da
  confermare sul caso concreto prima di riaccendere una funzione AI.

## C. I quattro obblighi di trasparenza (art. 50)
| Paragrafo | Chi | Cosa | Per noi |
|---|---|---|---|
| 1 | fornitore | chi interagisce col sistema deve sapere che è un'AI, salvo che sia ovvio | ogni bot nostro lo dice alla prima riga |
| 2 | fornitore | contenuti generati marcati in modo leggibile da una macchina | lo fanno i fornitori; noi non togliamo i segni: verifica se il montaggio in `rendi.mjs` conserva i metadati |
| 3 | utilizzatore | informare chi è sottoposto a riconoscimento delle emozioni o categorizzazione biometrica | non lo facciamo, e non lo faremo |
| 4 | utilizzatore | dichiarare i deep fake; dichiarare i testi pubblicati per informare su temi d'interesse pubblico, salvo revisione umana con responsabilità editoriale | foto, voci e video realistici: etichetta sempre |

- **Deep fake** (art. 3): immagine, audio o video generati o manipolati che somigliano a persone, oggetti, luoghi o fatti esistenti e che sembrerebbero falsamente autentici.
- Per le opere chiaramente artistiche, creative, satiriche o di finzione basta una dichiarazione leggera che non rovina l'opera.
- L'informazione va data in modo chiaro e riconoscibile, al più tardi alla prima interazione o alla prima esposizione (par. 5).

## D. I divieti (art. 5) e come ci riguardano
Tecniche che manipolano aggirando la volontà · sfruttamento di età, disabilità o difficoltà economiche · punteggio
sociale · riconoscimento delle emozioni sul lavoro e a scuola · raccolta indiscriminata di volti da internet ·
categorizzazione biometrica di dati sensibili. Per noi: niente messaggi che spingono gli anziani con la paura, niente
analisi delle emozioni dei commessi dai video di SDG, niente volti presi dal web.

## E. La legge italiana 132/2025
In vigore dal 10/10/2025, è una legge quadro che affianca l'AI Act e delega il Governo a decreti attuativi. Chiede
un'informativa sull'uso dell'AI ai professionisti verso i clienti e ai datori di lavoro verso i lavoratori. Secondo i
commenti introduce anche un reato per chi diffonde senza consenso contenuti generati o alterati con l'AI che causano un
danno: volti e voci di persone vere solo con consenso, che raccoglie @diritti-e-liberatorie.

## F. Le regole delle piattaforme
Meta e TikTok hanno etichette proprie per i contenuti generati realistici, e possono applicarle da sole se trovano i
segni del fornitore. Le loro regole cambiano spesso: si rileggono prima di ogni campagna, con la data.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il registro degli usi dell'AI
Colonne: strumento · fornitore · script o flusso · scopo · chi lo usa · che contenuti produce · realistico sì/no ·
etichetta sì/no e perché · dati personali sì/no (→ @dpo) · data della riga. Le righe già note il 9/12/2026:
| Strumento | Dove | Produce |
|---|---|---|
| AD digitale (Claude) | lavori della macchina, schede prodotto da foto (`negozi.prima-ondata`) | testi |
| modelli di immagini via AI Gateway | `creativi/studio-social/genera-foto.mjs` | foto realistiche di sfondo |
| ElevenLabs v3 | `creativi/studio-social/genera-voce.mjs` | voce narrante |
| Kokoro-82M (licenza Apache 2.0) | `creativi/studio-social/genera-voce-kokoro.py` | voce narrante |
| ElevenLabs Music | `creativi/studio-social/genera-musica.mjs` | musica di sottofondo |
Il registro vive in `consegne/legale/ai-act/registro-usi-ai.md` (da creare al primo uso).

## TOOL 2 — L'albero dell'etichetta
1. Somiglia a una persona, un luogo o un fatto esistente e potrebbe sembrare vero? → etichetta sul contenuto e nella
didascalia. 2. È una voce che potrebbe sembrare di una persona vera? → etichetta, e consenso se imita qualcuno.
3. È chiaramente disegnato o di fantasia? → niente etichetta o una riga leggera. 4. È un testo che informa su un tema
d'interesse pubblico senza revisione umana? → dichiarazione. 5. In ogni caso: etichetta della piattaforma attivata.

## TOOL 3 — Le frasi standard
Immagine: «Immagine creata con l'AI». Voce: «Voce generata con l'AI». Bot: «Sono l'assistente automatico di MyCity.
Per parlare con una persona, scrivi …». Corte, sempre nello stesso posto, mai nascoste in fondo alla didascalia.

## TOOL 4 — Il controllo prima della pubblicazione
Etichetta sul contenuto · frase in didascalia · etichetta della piattaforma · riga di registro · metadati del fornitore
conservati. Il controllo va nella bozza che Nicola firma; la pubblicazione resta sua (`social.ritmo`).

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): una storia con una foto realistica di Piazza Cavalli all'alba e «Immagine creata con l'AI» in
  basso a sinistra, leggibile ma piccola → la piazza è vera, la foto no, e chi guarda lo sa.
- ✅ GOLD (esempio): un reel con illustrazioni a un tratto e voce Kokoro, con «Voce generata con l'AI» in didascalia e
  nessuna etichetta sui disegni → l'etichetta va solo dove serve.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Fatto con l'AI» su tutti i contenuti, compresi i testi e le grafiche → nessuno lo legge più, anche
  quando conta davvero.
- ❌ SPAZZATURA: una voce clonata che somiglia a quella di un fornaio vero, per «farlo parlare» nel reel → deep fake di
  una persona, senza consenso: legge europea e italiana insieme.
- ❌ SPAZZATURA: un video montato che perde i segni del fornitore e esce senza etichetta → manca la prova e manca l'avviso.

## 🏆 Pattern vincenti
- L'etichetta sempre nello stesso posto, così l'occhio la trova.
- Il registro si scrive quando nasce lo script, non dopo.
- Le date si citano con la fonte e il giorno di lettura.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| strumenti e script usati | @tecnico-video-ai, @ai-designer | TOOL 1 |
| contenuti in uscita | @content-social | TOOL 4 |
| funzioni AI da riaccendere | @tech, @prompt-engineer | sezione B, art. 50 par. 1 |
| volti e voci di persone vere | @diritti-e-liberatorie, @dpo | TOOL 2, punto 2 |
| regole delle piattaforme aggiornate | @content-social | sezione F |

Senza la data verificata in Gazzetta il calendario porta «da verificare» accanto alla riga, e nessun documento esterno
la cita come certa.

---
*Manutenzione: ogni strumento nuovo entra nel TOOL 1 il giorno in cui si usa; ogni novità della legge entra nella
sezione A con la fonte e la data. Gli esiti vanno in `memoria-squadra/ai-act.md`.*
