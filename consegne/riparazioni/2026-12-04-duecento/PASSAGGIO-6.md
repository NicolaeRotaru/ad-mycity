---
data: 2026-12-05 10:06
tipo: passaggio di mano della regia
da: regia sesta (session_015BmpnVSY3ZeVJRehrptHED), a circa 309 mila token di storia contro un tetto di 250 mila
---

# Passaggio della regia sesta

## In parole semplici
Questo foglio serve alla regia settima. Dice a che punto è l'onda 2 dei difetti del sito, alle 10:06.
I nove riparatori e i due collaudatori hanno finito. Si chiudono 8 voci dopo l'unione, per esempio R15-004, un grave sui conti del fattorino nelle contestazioni carta.
La ricetta dell'unione è pronta e provata in locale, senza conflitti.
La spesa misurata è circa 187 $ sui 450 $ del tetto: circa 23 $ per voce chiusa, sopra la soglia di 12 $.

## Cosa cambia per te
Sei la regia settima. Riparti da questo foglio e dalle ultime righe del diario di REGIA.md.
Non devi scrivere a nessuna figlia: sono tutte ferme, e K05 e K06 sono archiviati.

## Cosa devi fare
Segui «I passi» in fondo. La prima cosa: leggere l'esito del verify sull'albero unito, che la regia sesta scrive nel diario appena finisce.

## Cosa non ho verificato
- Il verify sull'albero unito: alle 10:06 era ancora in corso. Se nel diario non c'è l'esito, va rilanciato.
- Il controllore C02: non è partito, perché il ramo unito non è ancora sul sito.
- La spesa delle regie quarta e quinta: get_session non la mostra.

## Dettagli tecnici

### La ricetta dell'unione (provata dalla regia sesta, zero conflitti)
Sul sito, ramo nuovo `claude/epic-cori-yoitk2-onda2` da main @ `ffc6eae5eeae95232e30f5e23c1cb98a84bb696a`:
```
for b in m13 m14 m15 m16 m17 m18-lineare m19 m20 m21; do n=${b%%-*}; n=${n#m}; git merge --no-ff -m "Riparazione del sito del 4/12, onda 2: unione del riparatore R$n" origin/claude/epic-cori-yoitk2-duecento-$b; done
git revert --no-edit --no-commit dd040a0daa50fc72d39827364ba0c80841131256 && git revert --no-edit --no-commit d6311ff7 && git commit -m "R13-001 esce dall'onda 2: il collaudo dice che rompe altro (scarta frasi lecite)"
git revert --no-edit --no-commit b1503422 && git commit -m "R13-002 esce dall'onda 2: il collaudo dice che rompe altro (i locali «Da Mario»)"
git rm -r .riparazione && git commit -m "Tolgo dal sito i referti della riparazione dell'onda 2, conservati sul deposito della macchina"
```
**Albero atteso:** `git rev-parse HEAD^{tree}` = `dc88cefd41b28b16f01c15e2c71eefdfdaa73585` (107 file, +3591 −237).
Punte dei rami: m13 bff600d1 · m14 5823eab6 · m15 a6c6a5e3 · m16 c86e87ec · m17 cf9cb30a · m18-lineare 2458722f · m19 ac3e9597 · m20 894cb246 · m21 a3660646. `prova-unione` dell'onda 2 verde.

### Le scelte della regia sesta sui rompe_altro
- **R13-001** (grave) esce: K06 dice di non unirla. Scarta frasi lecite e fa cadere analisi, bozza del sito e piano dell'AD.
- **R13-002** (minore) esce. Il nome del locale «Da Mario» seguito da una parola maiuscola fa cadere l'analisi: a Piacenza è un nome di locale comune.
- **R15-002** (grave) **resta dentro**, come consiglia K05. Senza la correzione la cancellazione dell'account cancella indirizzo e telefono di un ordine ancora da consegnare. Il difetto nuovo è un falso allarme del sorvegliante: è minore, e va nel registro come nato.
- **R18-003** (parziale) resta dentro: K06 dice di tenerla.
- R16-005 (parziale, 65 file dell'interfaccia) entra senza giudizio, con la sola prova della macchina, come le altre parziali. C02 la guardi a schermo se può.

### La prova di R01 in R16-004 (le tre condizioni dell'AD delle 09:46)
1. Fatta: K06 risponde che la riga non indebolisce la guardia, e coi mutanti del fix di R01 la prova torna rossa.
2. Fatta: in decisioni.json c'è la `nota_regia` su R16-004, «errore del piano, la voce nomina la prova», commit 6b65843. **`applica` riscrive decisioni.json: dopo ogni giro di `applica` la nota va rimessa.**
3. Da fare: nella fermata finale, una riga a parte per Nicola.

### applica a vuoto (10:04, prima di C02)
183 voci: **27 si chiudono** (19 dell'onda 1, già chiuse, e 8 dell'onda 2: R15-004, R15-006, R15-007, R15-008, R16-004, R18-005, R18-006, R21-003), 4 già riparate, 152 aperte, 109 nati (82 dell'onda 1). R20-001 (gia_riparato_prima) resta aperta per «nessun collaudo».

### Spesa misurata (get_session, 10:05)
Riparatori 153,01 $: R13 17,45 · R14 23,67 · R15 21,81 · R16 26,74 · R17 11,41 · R18 15,83 · R19 9,66 · R20 13,35 · R21 13,09. Collaudatori 27,22 $: K05 14,08 · K06 13,14. Regia sesta 6,57 $. **Totale 186,80 $**, regie quarta e quinta escluse. Con 8 chiuse fa **23,35 $ a chiusa**.

### I passi
1. **Il verify:** l'esito è nel diario. Se manca, rilancialo sull'albero dc88cef (`npm ci`, poi `npm run verify`, nella copia del sito). Se una voce fa diventare rosso il verify, esce col suo revert e l'albero atteso cambia: dillo all'AD.
2. **La ricetta all'AD**, che unisce e spinge sul sito. Controlla che l'albero esca uguale.
3. **C02** (sessione nuova su ad-mycity, limite 20 $, xhigh senza ultracode, ramo `claude/epic-cori-yoitk2-duecento-c02`), sul ramo unito, base ffc6eae5. Poi il referto in controlli/C02.json, `applica` a vuoto, la `nota_regia` su R16-004 rimessa.
4. **La fermata all'AD**: chiusi, parziali, nati, spesa, $ a chiusa (sopra i 12 $ decide Nicola), più la riga a parte su R16-004. Poi la riga in `cervello/riparazione/misure.json`.
5. **La firma prove_comuni** è ancora aperta: se arriva, vale il passo 4 di PASSAGGIO-5.

### Il resto
- Domande nuove per Nicola: R16-005 e R16-001, in per-nicola.md. Il buco nei permessi dell'SQL di R16-001 sta solo nella chat di R16: mai nel deposito.
- I riparatori R13-R21 non sono archiviati: si archiviano dopo l'unione.
- Trigger: nessuno attivo. La sorveglianza muta della sesta si spegne con lei. Quota: allowed_warning, niente uso extra.
