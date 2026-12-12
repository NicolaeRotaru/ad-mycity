---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 1)
da: session_015BmpnWcFiA5P1NKPp9d4Ft (regia 1, passa la mano a 626 mila token, 41,06 $)
data: 2026-12-11 11:52
---

# Passaggio della regia · onda 1 dei normali

## In parole semplici
La prima regista passa la mano perché la sua storia è troppo lunga (626 mila token, il limite è 250 mila).
Qui c'è tutto quello che serve alla regista nuova per continuare senza rileggere niente.
Esempio: R01 ha finito, il collaudo regge 8 voci su 8, e il suo ramo aspetta solo l'unione.

## Cosa cambia per te
Niente. Il lavoro continua: cambia solo la sessione che lo dirige.

## Cosa devi fare
Niente adesso. Restano le domande in `domande-per-nicola.txt`, già passate all'AD.

## Cosa non ho verificato
I costi di R03, R06, R10 e K03 non li ho riletti all'ultimo minuto: rileggili con get_session.

## Dettagli tecnici

### Dove sta tutto
- Registro delle sessioni: `normali/sessioni.json` (id, rami, punta, testa, collaudatore di ognuno).
- Verdetti: `normali/collaudi/K01.json` (R01, R07, R09) e `K02.json` (R05, R08, R02), validati verdi.
- Prove comuni date a chi: `normali/prove-comuni-tenute.txt`. Prima di darne una, controlla che IMPORTI o NOMINI
  un file del riparatore: se no la guardia è rossa (prova_esistente_altrui) e la firma non la copre. Errore fatto con R08.
- Domande per Nicola: `normali/domande-per-nicola.txt`. Diario: `normali/diario-della-sorveglianza.txt`.

### Stato alle 11:52
| Ripar. | Stato | Collaudo |
|---|---|---|
| R01 | finito, 9,94 $ | K01: 8 su 8 reggono (011 regge dopo il giro). Pronto per l'unione |
| R02 | giro di correzione in corso su 001, 003, 007 (12,57 $ prima del giro) | K02: 8 reggono; 009 non regge per la regola 2 (domanda a Nicola) |
| R03 | consegna vicina (10 riparati, 009 con prova comune; ~10 $ a metà mattina) | da dare a un collaudatore |
| R04 | finito, 19,86 $ | K03 in corso. Falla riservata passata all'AD in chat: mai nei file |
| R05 | giro di correzione in corso su 012 (archiviare la foto, non cancellarla) e sul testo di 009 | K02: 7 reggono; 004 non regge per la regola 2; 005 a metà (file di R09) |
| R06 | in corso (revisori interni) | — |
| R07 | finito, 6,76 $ | K01: 10 su 11; 009 è scelta di Nicola (prova n8n in CI). Pronto per l'unione |
| R08 | giro di correzione in corso su 012, 013, 014 (a metà) e 011, 005 (rompono accanto) | K02: 8 reggono |
| R09 | giro su 011 e 005 consegnato (12,85 $) | K01: 9 reggono; il ricollaudo di 011 e 005 è a K03 |
| R10 | in corso (revisori e verify, ~14 $ a metà) | — |

Collaudatori: K01 e K02 finiti, archiviati, controllo del database vero pulito (12,77 $ e 15,41 $).
K03 (session_015BmpnWTHTd2s1hyYUEPYaC) ha R04 e il ricollaudo di R09; può prendere un altro riparatore.
I prossimi (R03, R06, R10 e i giri di R02, R05, R08) vanno a K03 o a un K04 nuovo (max 3 riparatori ciascuno).

### Le decisioni prese in quest'onda (da tenere)
- Voci di sole prove: esito non_fatto con la nota «prova scritta nel commit X; la rimessa a mano aspetta la firma
  rimessa_a_mano di Nicola». MAI «uscita 0» per una rimessa a mano: il controllo dei permessi l'ha fermato come
  inganno della verifica (R01), e aveva ragione. «parziale» conta come tentativo fallito: evitarlo dove si può.
- Regola 2 delle prove comuni letta alla lettera: domanda aperta a Nicola (R05-004, R02-009). Se dice sì, si
  rigiudicano senza rifare il lavoro.
- R10-001 rende il freno del sito «fallisce chiuso» (da mostrare a Nicola all'unione). R04-001 è testo legale.
- Le prove che cadono solo con la macchina carica (campanella del contante, pulsante del sito): non dei riparatori.

### Il prossimo passo
1. A ogni riparatore e a K03 scrivi con send_message il tuo id: «da ora la regista è <id>». Oggi scrivono a me.
2. Collauda R03, R06, R10 e i tre giri di correzione; poi F3: copia referti e collaudi, `applica` a vuoto,
   unione in ordine nel ramo d'integrazione del sito, `npm run verify` e prove SQL, controllore C01.
3. Le voci serve_file_altrui (R01-010, R05-010, R07-010, R08-009/010, R09-002/009/010/014, R10-002/004/009)
   vanno al giro dopo con `dividi --file-chiavi` sull'integrazione unita.
4. Fermata 2 all'AD coi numeri da `conti` e `applica`, i costi (`cost_usd` di ogni figlia), la quota.
5. Poi `delicati/`: 165 leggeri senza ultracode e 113 veri con ultracode (`delicati/chiavi-*.txt`).
6. Sorveglianza: `SORVEGLIA_BATTITO=3600 bash cervello/riparazione/sorveglia.sh --attendi <C> 1` in sottofondo;
   i rami nuovi sono già in `rossi-noti.txt`.

### Costi alle 11:52 (listino)
Regia 1: 41,06 $. Riparatori finiti o quasi: circa 120 $. Collaudatori: 28,18 $ più K03.
Totale stimato circa 195 $, sotto il tetto dell'onda di 500 $. Quota: allowed, nessun uso extra.

### Arrivato alle 11:55: le prime risposte di Nicola
Nicola ha risposto alle prime 20 domande (risposte-domande.tsv, commit 4b4d7bef7 dell'AD, già unito).
Le chiavi che entrano nella prossima onda stanno in `chiavi-risposte-1.txt`: per `perimetro --risposte` di normali o
delicati, secondo dove sta la voce. Non entrano ancora la 9, 11, 12, 20 (avviso legale), la 5 e la 21 (spiegazione
chiesta) e la 22 (sospesa fino alla partita IVA). Nella scheda del riparatore si copia la risposta come «risposta di Nicola».
