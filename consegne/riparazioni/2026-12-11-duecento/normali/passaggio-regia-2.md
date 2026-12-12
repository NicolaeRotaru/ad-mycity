---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 1)
da: session_015BmpnWhEMyvKqnzMuUKM6y (regia secondo, passa la mano a 272 mila token, 4,54 $)
data: 2026-12-11 12:14
---

# Passaggio della regia · secondo · onda 1 dei normali

## In parole semplici
La seconda regista passa la mano: la sua storia ha superato 250 mila token, la soglia del manuale.
Qui c'è lo stato di ogni sessione e i passi in ordine, così la regista nuova non rilegge niente.
Esempio: R06 ha finito alle 12:05 e il collaudatore K04 lo sta giudicando.

## Cosa cambia per te
Niente. Il lavoro continua, cambia solo chi lo dirige.

## Cosa devi fare
Niente adesso. Le tre firme e le falle riservate sono già davanti all'AD.

## Cosa non ho verificato
Non ho letto i costi di R08, R10 e K04: rileggili con get_session quando consegnano.
Questa sessione è partita da circa 120 mila token prima di lavorare (istruzioni e manuale): a 250 mila restano
circa 130 mila token di lavoro per regia. Lo dico all'AD come misura, non come proposta firmata.

## Dettagli tecnici

### Dove sta tutto
Registro: `normali/sessioni.json` (id, rami, punta, testa, costi, giri). Diario: `normali/diario-della-sorveglianza.txt`.
Verdetti nella cartella: `collaudi/K01.json`, `K02.json`, `K03.json` (validati verdi). Domande: `normali/domande-per-nicola.txt`.
Sito: clone in `/home/user/mycity` (se manca: add_repo con push, poi clone `--depth 1` e fetch dei rami `-mNN`).

### Stato alle 12:14
| Ripar. | Stato | Collaudo |
|---|---|---|
| R01 | finito, 9,94 $ | K01: 8 su 8. Pronto per l'unione |
| R02 | giro chiuso 12:05, 15,25 $ (punta ae5d667) | ricollaudo di 001, 003, 007 dato a K02 secondo; 009 aspetta la firma |
| R03 | giro dato 12:11 su 001, 004, 009; 002 da togliere col revert dei suoi tre commit (falla riservata) · 23,34 $ | K03: 7 reggono; 006 e 012 aspettano la firma. Il ricollaudo va a K03 |
| R04 | giro dato 12:11 su 007 · 20,36 $ | K03: 9 reggono; 003 domanda a Nicola; 009 aspetta la firma. Ricollaudo a K03 |
| R05 | giro chiuso, 17,24 $ (punta 241966a) | K02 secondo ricollauda 012 e 009; 004 aspetta la firma |
| R06 | finito 12:05, 25,25 $ (punta 6a2821e) | K04 in corso |
| R07 | finito, 6,76 $ | K01: 10 su 11; 009 aspetta la scelta n8n. Pronto per l'unione |
| R08 | giro in corso su 012, 013, 014, 011, 005 | poi a K02 secondo |
| R09 | finito, 12,85 $ | K01 9 reggono; K03: 011 regge, 005 parziale al secondo collaudo, resta aperta. Pronto |
| R10 | in corso | poi a K04 |

Collaudatori: K01 e K02 archiviati. K03 (session_015BmpnWTHTd2s1hyYUEPYaC) ha finito il suo verdetto (20,70 $): non
archiviarlo, deve ricollaudare i giri di R03 e R04. K02 secondo (session_015BmpnY6x9oG1BBuff8yEjY) ricollauda R05,
R02, poi R08, e riscrive `collaudi/K02.json` sul ramo `-k02`. K04 (session_015BmpnXUqFXD3peSBQarFZY) ha R06, poi R10.
Regia 1 archiviata (47,11 $). Tutte le figlie sanno che la regista è session_015BmpnWhEMyvKqnzMuUKM6y: scrivi a
ognuna il tuo id appena parti.

### Le decisioni prese da me (da tenere)
- Le voci con una prova comune che riceve solo un dato finto (R04-009, R03-012, R03-006) cadono con la nota «non_morde,
  aspetta la firma». Sono nella stessa firma di R05-004 e R02-009, ora su cinque voci (detto all'AD).
- R03-002 tolta dall'onda: la correzione apriva una falla riservata sui permessi. In un'onda senza ultracode non si
  ripara. I dettagli sono solo nella chat dell'AD.
- Chiavi delle risposte di Nicola: 16, non 17 (la 22 è sospesa fino alla partita IVA).
- I giri di R02, R03, R04, R05, R08 non svegliano la sorveglianza, perché «finita RNN» è già in `rossi-noti.txt`. Arrivano
  per messaggio: le figlie mandano punta e testa.

### Il prossimo passo
1. Scrivi il tuo id a R03, R04, R08, R10, K02 secondo, K03, K04.
2. Alle consegne: guardia-ramo e valida-referto, poi il ricollaudo (R03 e R04 a K03, R08 a K02 secondo, R10 a K04).
3. F3: copia referti e collaudi, `applica` a vuoto, unione in ordine nel ramo d'integrazione del sito, `npm run verify`
   e prove SQL, controllore C01.
4. Le serve_file_altrui al giro dopo con `dividi --file-chiavi` sull'integrazione unita.
5. Fermata 2 all'AD: numeri da `conti` e `applica`, costi di ogni figlia, quota. Poi `delicati/`.
6. Sorveglianza: `SORVEGLIA_BATTITO=3600 bash cervello/riparazione/sorveglia.sh --attendi <C> 1` in sottofondo.

### Costi alle 12:14 (listino)
Regie 51,65 $ (47,11 + 4,54). Riparatori letti 130,99 $ (manca il conto finale di R08 e R10). Collaudatori 52,79 $
(K01 12,77, K02 15,41, K03 20,70, K02 secondo 3,91 a metà). Totale letto circa 235 $, sotto il tetto dell'onda di
500 $. Quota allowed, nessun uso extra.
