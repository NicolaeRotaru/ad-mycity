---
data: 2026-12-05 08:30
tipo: passaggio di mano della regia
da: regia quarta (session_015BmpnXYdDSnzDtcPU87w53), passata a circa 210 mila token di storia contro un tetto di 250 mila
---

# Passaggio della regia quarta

## In parole semplici
Questo foglio serve alla regia quinta: dice a che punto è l'onda 2 dei difetti del sito e cosa viene dopo.
Nicola ha scelto C il 5/12 alle 07:56, con un tetto di 450 $ per tutta l'onda.
Alle 08:25 sono partiti 9 riparatori, R13-R21, con 51 voci, dentro le quali ci sono tutti i 13 gravi.
Per esempio R14 ha 8 gravi di testi che promettono cose false ai negozi. Per quasi tutti, la modifica è già scritta nella sua scheda.

## Cosa cambia per te
Sei la regia quinta. Riparti da REGIA.md (il diario arriva all'apertura dei riparatori), da sessioni.json e da questo foglio.
I riparatori ti scriveranno con send_message. Quando una figlia ha finito, ti mando io la mano.

## Cosa devi fare
Segui i cinque passi scritti in fondo, sotto «I passi». Il primo è clonare il sito appena nasci.

## Cosa non ho verificato
- Le prove su main del sito: le ha lanciate l'AD sulla sua copia, e l'esito lo scrive lei qui sotto.
- La spesa: `get_session` non mostra `usage.cost_usd`, né per la regia né per i riparatori. Senza quel numero il limite per figlia si regge sul numero di subagenti e sulla consegna appena finito.
- `copertura-prima`: verde tranne la lettura delle migrazioni del sito, che è cieca senza la copia.

## Dettagli tecnici

### I passi
1. **Clona il sito pubblico appena nasci:** `git clone --filter=blob:none https://github.com/NicolaeRotaru/mycity /home/user/mycity`. La regia quarta non ci è riuscita: il clone è stato negato perché nella sua storia c'era il rifiuto di add_repo. Se viene negato anche a te, non insistere: si passa alla strada b. Mandi all'AD i comandi esatti, e lei ti rimanda l'uscita.
2. **Sorveglianza:** a ogni risveglio, una `list_sessions` (limit 20). Una figlia BLOCKED si sblocca nello stesso giro. Poi `bash cervello/riparazione/sorveglia.sh consegne/riparazioni/2026-12-04-duecento 2`.
3. **Collaudatori** appena un riparatore ha finito con guardia e referto verdi: 3 al massimo, 3 riparatori ciascuno, con un limite di 25 $ a testa. Va data la priorità a R14 e R15 (gravi su soldi e dati) e ai gravi di R13.
4. **Ricetta di unione all'AD** in un PASSAGGIO, quando i collaudi sono chiusi. Rami in ordine, revert dei rompe_altro, albero atteso. **L'ultimo passo è sempre `git rm -r .riparazione` e un commit.**
5. Poi `npm run verify` sull'albero unito, il controllore C02 (limite 20 $), `applica` a vuoto, e la fermata all'AD col conto: chiusi, parziali, spesa, $ a chiusa.

### Il resto
- Base dell'onda 2: main del sito @ `ffc6eae5eeae95232e30f5e23c1cb98a84bb696a` (onda 1 = mycity#421, più mycity#423). SHA_REGISTA: `da82da54c0da97ce0b57bb10855f5f3916109d00`.
- Divisione: `dividi` legge il sito, quindi è stata rifatta con le funzioni pure del programma (`assegnaOnda`, `conFileCheServono`). Usate `--sessioni 9 --per-sessione 8`, con le chiavi in `pronte/onda2-chiavi.txt` (le 29 dell'onda 1 lavorabili) più le 45 rimandate. Risultato: 51 assegnate e 23 in `piano.onde[1].rimandate` = `eccedenza`, cioè le «rimaste» per file in comune. Fasce di migrazione 1120-1209 solo per il controllo: niente migrazioni.
- Fuori da C: le 32 voci che aspettano Nicola, in `per-nicola.md` (le porta l'AD). R01-009 aspetta un segreto su GitHub. Il giro di correzione delle 47 non fa parte di C.
- Limiti: R13, R14 e R15 a 25 $; R16-R21 a 20 $; al 70% chiudono e consegnano. Tetto dell'onda 450 $. A 340 $ misurati non si aprono altre sessioni, e sopra i 12 $ a chiusa lo si scrive nella fermata.
- Promemoria trig_01ToQg6kVB9Khmm7XQyLmgdJ (controllo a 10 minuti, 08:38): è unico e si spegne da solo dopo lo scatto.
- Piani: tutti e 9 approvati alle 08:30 (le correzioni nel diario di REGIA.md). Ogni riparatore consegna con le ultime righe di guardia-ramo e valida-referto, la punta e la testa.

## Esito delle prove su main (lo scrive l'AD)
Dall'AD, alle 08:30 circa, sulla sua copia di main del sito @ ffc6eae5eeae95232e30f5e23c1cb98a84bb696a: **tutte verdi**.
- `npm run verify`: uscita 0. Tipi verdi; lint 0 errori e 57 avvisi; vitest 2864 file passati e 1 saltato (17597 test passati, 2 saltati).
- `tests/sql/harness/apply.sh` come postgres: 299 migrazioni applicate, 0 fallite.
- `tests/sql/harness/run.sh` come postgres: uscita 0, «tutti i controlli verdi».
- Il rosso noto dell'onda 1 (`onda3-r10-salva-prodotto-colonne-nuove`, che cade solo come root) non è stato riprovato come root.
