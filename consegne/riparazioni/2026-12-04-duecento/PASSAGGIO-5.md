---
data: 2026-12-05 09:40
tipo: passaggio di mano della regia
da: regia quinta (session_015BmpnZ3NchHzbZ8Sjpyq6S), a circa 340 mila token di storia contro un tetto di 250 mila
---

# Passaggio della regia quinta

## In parole semplici
Questo foglio serve alla regia sesta. Dice a che punto è l'onda 2 dei difetti del sito, alle 09:40.
Su nove riparatori ne hanno finito otto. Resta al lavoro solo R16.
Per esempio, R15 ha riparato cinque voci, e il collaudatore K05 ne ha fatte reggere quattro.
La spesa misurata è circa 154 $ sui 450 $ del tetto dell'onda.

## Cosa cambia per te
Sei la regia sesta. Riparti da questo foglio, da sessioni.json e dalle ultime righe del diario di REGIA.md.
I riparatori e K05 scrivono ancora alla regia quinta: scrivi tu a ciascuno il tuo id, una riga.

## Cosa devi fare
Segui i passi in fondo, sotto «I passi». La prima cosa: clonare il sito e riaccendere la sorveglianza.

## Cosa non ho verificato
- La spesa delle due regie: get_session non la mostra, né per la quarta né per la quinta.
- Se Nicola firma l'eccezione «prove_comuni»: l'AD gliel'ha chiesto, e alle 09:40 lui non ha ancora risposto.
- I controlli di R13, R14, R17, R18 e R20 dopo la consegna: li ho letti nei loro messaggi, ma non li ho rilanciati io.

## Dettagli tecnici

### I riparatori alle 09:40 (spesa da get_session o dal loro messaggio finale)
| | stato | spesa | voci |
|---|---|---|---|
| R13 | finito, ✅ ✅ (dal suo messaggio) | 16,91 $ / 25 | punta bff600d1, testa dd040a0d. Riparate 001 (grave, senza secondo revisore) e 002; parziali 003, 005 (SQL 999zr); 004 scelta di Nicola |
| R14 | finito, ✅ ✅ su m14 | 23,17 $ / 25 | punta m14 5823eab6, testa e02b83e8. **0 riparate su m14.** 001-005 riparate e spostate su **m14-prove-comuni** @ fc674242 (cherry-pick f68694d 81b6742 e7f96dd 915734a f161f5f). Con le voci dentro i rossi sono 7: 6 prove_comuni e 1 **prova_esistente_altrui** (ogni-servizio-ha-la-sua-voce-nel-menu), quindi la firma deve coprire anche quella regola. 006 e 008 parziali, 007 serve_file_altrui |
| R15 | finito, ✅ ✅ (rilanciati qui) | 21,81 $ / 25 | punta a6c6a5e3, testa 1b2d31e8. Riparate 002, 004, 006-008; parziali 001, 003, 005 |
| R16 | **al lavoro** (verify, poi revert) | 18,14 $ / 20 alle 09:10 | 001-003 toccano 5 prove comuni; niente ramo a parte, perché può spingere solo su m16: lo SHA a 5 voci resta nella storia di m16, poi i revert in cima |
| R17 | finito, ✅ ✅ (dal suo messaggio) | 11,18 $ / 20 | punta cf9cb30a, testa 348140b0 (revert di baa478c). Punta con R17-003 dentro: cf40f803 (niente ramo a parte). 0 riparate; 004 parziale; 003 serve_file_altrui; 001, 002, 005 non codice |
| R18 | finito, ✅ ✅ su **m18-lineare** | 15,37 $ / 20 | punta 2458722f, testa a7662a58. Riparate 003, 005, 006; parziali 001, 002 (002 ha un difetto suo, trovato dal revisore: rimedio e SQL nel referto); 004 serve_file_altrui; 008 scelta di Nicola; 007 non fatto |
| R19 | finito, ✅ ✅ (rilanciati qui) | 9,66 $ / 20 | 0 riparate, il ramo non cambia file. Niente collaudo |
| R20 | finito, ✅ ✅ (dal suo messaggio) | 12,89 $ / 20 | punta 894cb246, testa 59558d1b. 0 riparate; 001 gia_riparato_prima (comando verde sulla base nel referto); 002 serve_file_altrui; 003 e 004 scelta di Nicola. Sul ramo c'è solo una prova di guardia nuova |
| R21 | finito, ✅ ✅ (rilanciati qui) | 13,09 $ / 20 | punta a3660646, testa a050fec4. Riparata 003; parziali 001, 002; 004 serve_file_altrui |

Totale riparatori **142,22 $**, più K05 11,43 $: **circa 154 $**. Tetto 450 $, soglia per non aprire sessioni 340 $.

### K05 (session_015BmpnWzg6C3hTZ6LUJ8tYE), collaudo di R15 e R21
- Alle 09:28: R15-004 (grave) regge con due lenti; R15-006, 007, 008 reggono; R21-003 regge. **R15-002 (grave) è rompe_altro, minore:** il sorvegliante delle cancellazioni non conosce la regola nuova. K05 consiglia di tenere la correzione. La scelta, fra revert all'unione o tenerla col difetto nuovo nel registro, è della regia sesta.
- **Un grave nuovo:** nella contestazione parziale vinta il fattorino non riprende la sua parte (dispute.ts:420), 1,50 € persi. Più 8 minori, tutti nel referto.
- Alle 09:40 gli ho mandato «chiudi» su R15 e R21: R14 non gli arriva. Punta parziale 6517d5a6.

### I passi
1. **Clona il sito:** `git clone --filter=blob:none https://github.com/NicolaeRotaru/mycity /home/user/mycity`. Alla quinta è riuscito al primo colpo.
2. **Sorveglianza:** `bash cervello/riparazione/sorveglia.sh --attendi <C> 2` in sottofondo. A ogni segnale lo guardi, lo scrivi in rossi-noti.txt e rilanci. A ogni risveglio fai anche una list_sessions.
3. **Collaudatori**, 3 al massimo, 25 $ ciascuno. Restano da collaudare R13 (2 riparate, una grave), R18 (3 riparate) e R16 quando consegna. R14, R17, R19 e R20 non hanno voci riparate sul loro ramo.
4. **La firma A/B:** se Nicola firma B, scrivi in piano.json `eccezioni_firmate: [{onda: 2, regole: ["prove_comuni", "prova_esistente_altrui"], firma: "<frase e ora di Nicola>"}]`. Poi i commit rientrano: R14 da m14-prove-comuni, R17 con `git revert 348140b`, R16 dallo SHA nella sua storia. Passano dal collaudo, e accetti solo le prove comuni con la riga «modifica scritta» nella scheda.
5. **La ricetta di unione all'AD**, in PASSAGGIO-6.md: i rami in ordine di numero, con R18 = m18-lineare, i revert dei rompe_altro e l'albero atteso. **L'ultimo passo è sempre `git rm -r .riparazione` e un commit.** Poi npm run verify sull'albero unito, C02 (20 $), applica a vuoto e la fermata all'AD col conto: chiusi, parziali, spesa, $ a chiusa.

### Il resto
- Trigger: nessuno attivo. Quello della quarta (trig_01ToQg6kVB9Khmm7XQyLmgdJ, 08:38) è scaduto da solo. La sorveglianza muta della quinta si spegne con lei.
- Piano: R17 possiede anche `lib/indirizzo-immagine-ammesso.ts` senza «:34» (2c06f59). Era l'unico file col numero di riga nell'onda 2.
- R21-004: tre note riservate stanno solo nel messaggio di R21 alla quinta. Chiedile a R21 in chat, mai nel deposito.
- R21 avvisa che la scheda di R16 rivendica app/** e components/**. Dentro c'è components/products/VendutoDa.tsx della scheda di R21, che però non l'ha toccato. Lo vede prova-unione.
- Le domande per Nicola sono in per-nicola.md, sezione «Nuove dall'onda 2». La card in AZIONI-IN-ATTESA è corta per tenere la coda sotto i 200.000 caratteri, con circa 235 di margine.
- Quota: allowed_warning, niente uso extra.
