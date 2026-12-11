---
tipo: collaudo
lente: A — «sa diventare rosso davvero?»
data: 2026-12-11 20:55
chi: tech (collaudatore, non costruttore)
commit_ad: 2fd8c19
base_ad: db73150
commit_n8n: 2d0b74a
base_n8n: 8b66d35
ramo: claude/adoring-carson-1mads0
verdetto: BOCCIATO
---

# Collaudo lente A dell'ingresso unico: BOCCIATO

## In parole semplici
Questo è il controllo del lavoro sull'ingresso unico, prima che entri nella macchina.
L'ingresso unico è la porta da cui ogni cambiamento (un fatto, n8n, il sito) sveglia i senior che c'entrano.
Il mio compito era provare a romperlo, e dire se le sue prove se ne accorgono.
Quasi tutto regge: ho rotto il codice apposta 47 volte, e in 32 casi su 47 le prove sono diventate rosse.
Due difetti però capitano da soli, senza che nessuno sbagli apposta, e per questo il lavoro è bocciato.

Primo difetto: un flusso n8n rotto sveglia di nuovo operatore-automazioni ogni due ore.
Per esempio, un flusso con la chiave scaduta fallisce a ogni giro, e ogni errore nuovo sembra un problema nuovo.
Misurato su 24 ore: due sveglie su tre della giornata vanno allo stesso flusso rotto.
Un segnale vicino alla cassa, una recensione bassa arrivata alle 14, resta senza sveglia per tutte le 24 ore.

Secondo difetto: due sveglie che finiscono il tempo nello stesso giorno si cancellano a vicenda il giro lasciato a metà.
Le istruzioni dicono di copiare `piano-1.json` nella cartella dei giri in sospeso, e ogni sveglia riparte da 1.
La seconda copia sovrascrive la prima: il primo giro sparisce, e nessun controllo diventa rosso.

## Cosa cambia per te
Finché non si ripara, la sveglia dei senior con n8n acceso spenderebbe due sveglie su tre su un flusso rotto.
E un giro della notizia lasciato a metà potrebbe sparire senza che nessuno se ne accorga.
Oggi non succede niente di male: tutto nasce spento e aspetta la tua firma sulla card 338.

## Cosa devi fare
Niente adesso. Il costruttore ripara i due difetti (le cure sono sotto) e si ricollauda solo con questa lente.
Se vuoi decidere tu: la cura del primo cambia la regola «un errore nuovo sveglia», e diventa «un flusso nuovo rotto sveglia».

## Cosa non ho verificato
- Non ho acceso niente su n8n né sul Pannello vero: i numeri vengono da simulazioni con il codice vero del ramo.
- Non so quanti compiti dell'Ufficio nascono in un giorno: non ho misurato quando una sveglia esce dagli ultimi 120.
- Non so con che precisione i senior scrivono l'ora nelle righe della Sala: se sbagliano di più di 5 minuti, la regola che ferma le PASSO-A scritte durante una sveglia non vale.
- La rotta della sveglia l'ho provata con le sue prove (verdi tutte e 35), non con una chiamata vera.

---

## Dettagli tecnici

### Le prove sul codice com'è (prima delle mutazioni)
| Prove | Esito |
|---|---|
| `node --test cervello/test/giro-della-notizia.test.mjs` | 69 su 70. La rossa è la 33 («il repo vero»): `squadra.tetto-notizia` è cambiato alle 20:33 e il suo giro (n-595fcae116) è ancora in corso. È il freno che lavora, non un difetto del codice: torna verde quando il giro si chiude. |
| `node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-sveglia.test.mts pannello/src/lib/ufficio-caccia.test.mts` | 110 su 110 |
| `node --test flussi/test/*.test.mjs` (N8N) | 571 su 573, 2 saltate |
| `node --test cervello/test/porte-n8n-dell-ufficio.test.mjs` | verdi tutte e 35 |
| `node cervello/sveglie-senior.mjs --check` | allineato: 201 senior, 617 sveglie attive |

### Le mutazioni: 32 rosse su 47
Ogni mutazione è una sostituzione in una copia mia, poi la suite del pezzo, poi `git checkout` del file.

- **notizia.mjs, 14 rosse su 20.** Rosse: regola dalla storia (N2, N3), contributo come obbligatorio (N5), niente
  ricontrollo dei legami (N8), responsabile finto (N9), `--solo-obbligatori` (N10), evento senza padrone (N11),
  esito corto del padrone (N12), evento in sospeso (N13), a capo nel titolo (N14), tetto dei padroni (N15), impronta
  dell'evento (N16, N19), evento già chiuso (N20).
  Verdi: N1 «Senza Limite» o «senza limiti» non provati (il codice li legge giusti), N4 storia muta senza regola
  severa, N6 e N7 legame «card» o «lavoro» su un altro argomento, N17 chiudi con più di 8 obbligatori (il codice è
  giusto: provato a mano, 11 obbligatori chiusi senza firma, uscita 0), N18 seguito con mancati facoltativi.
- **Pannello, 13 rosse su 17.** Verdi: P6 lavoro riaperto durante una sveglia (il `durante` non ricalcolato non lo
  vede nessuna prova), P9 `in_attesa` trattato come finito, P13 firma del sito col giorno UTC (innocua: di notte il
  giallo non passa), P16 `<=` contro `<` sul commit dello stesso istante (innocua).
- **N8N, 5 rosse su 10.** Verdi: X2 «senza sé stesso» (il banco non ha `$workflow`, quindi `io` è sempre vuoto),
  X4 trim di ESCLUDI_FLUSSI, X5 ORE_FALLITI, X7 controllo dello stato 200 (doppia barriera: lo copre il controllo del
  corpo), X8 `workflowId` numerico. Provati a mano sul codice vero: numerico, sé stesso, spazi e ORE_FALLITI escono giusti.

### G1 · grave · la firma per esecuzione batte la regola «stesso problema, una volta in 24 ore»
- Dove: `N8N/flussi/28c-sveglia-senior/codice/prepara-sveglia.js:64`, la firma è `flusso:ultima esecuzione`. La prova
  che lo fissa: `flussi/test/28c-sveglia-senior.test.mjs:208`.
- La variante scomoda: un flusso con la chiave scaduta fallisce a ogni giro, cioè ogni 15 minuti. Ogni giro ha una
  firma nuova, e quindi una chiave nuova: la frena solo `ORE_STESSO_SEGNALE = 2` (`sveglia.ts:49`).
- Il comando: `node --import ./cervello/test/hook-ts.mjs sim-p4.mts per-esecuzione`, con 96 giri da 15 minuti e il
  codice vero di `candidatiSveglia` e `scegliSveglie`, `negozio-fermo` dalle 10 e `recensione-bassa` dalle 14.
  Firma per esecuzione: operatore-automazioni svegliato alle 07:07 e alle 09:07, account-negozi alle 10:07. Poi il
  tetto dei gialli (3 in 24 ore) è pieno: customer-success scartato 32 volte per «tetto delle 24 ore», mai svegliato.
  Firma per flusso (`sim-p4.mts per-flusso`): operatore-automazioni una volta, customer-success alle 14:07.
- Il costo di ogni risveglio in più: la chiave cambia, quindi cambia l'impronta dell'evento e parte un giro della
  notizia nuovo. Sul repo vero, con le parole «n8n|flusso|errore», un giro sveglia 16 senior: 1 padrone, 7 card, 8 kit.
- Stessa famiglia: un `mode: 'retry'`, cioè una ripresa a mano durante la riparazione, conta come errore nuovo
  (`probe-x.mjs`, caso E).
- La mutazione che lo mostra: la X10 (firma = solo l'elenco dei flussi) fa diventare rosse 2 prove. Le prove proteggono
  il difetto, non la regola.
- Cura proposta: la firma è l'elenco dei flussi rotti, senza l'esecuzione. Un flusso nuovo rotto sveglia, lo stesso
  flusso ancora rotto no, per 24 ore. Il numero degli errori resta in `cosa_fare`. Le riprese (`retry`) restano fuori,
  come le prove a mano.

### G2 · grave · il giro in sospeso si riconosce dal nome del file, e il nome si ripete
- Dove: `pannello/src/lib/ufficio/sveglia.ts:783` (istruzione 9: «copia /tmp/piano-N.json in … giri-in-sospeso/»,
  con N che riparte da 1 a ogni sveglia); `cervello/notizia.mjs:1181` (`giriInSospeso` legge per file);
  `cervello/notizia.mjs:1260` (col `--dal-ramo` un piano il cui percorso c'era già sulla base non pesa).
- Il comando: `node probe-n.mjs`, caso S2, su un repo finto con git.
  La sveglia A scade, `piano-1.json` va nella cartella e la richiesta viene unita: `controlla` esce 1 e nomina A.
  La sveglia B scade e copia il suo `piano-1.json` sopra: `controlla --dal-ramo --base main` esce **0**, senza
  nominare né A né B. Dopo l'unione il controllo intero nomina solo B: il giro A è sparito, con le risposte che
  stavano «accanto» (anche `esiti-1.json` si sovrascrive).
- Cura proposta: il file si chiama col numero della notizia (`n-<impronta>.json`) nell'istruzione e nel `--salva`;
  il programma rifiuta di sovrascrivere un piano in sospeso diverso; col `--dal-ramo` il confronto si fa per impronta,
  non per percorso.

### Minori (non bloccano)
- m1 · `cervello/notizia.mjs:299` `regolaDalTesto`: un testo che nega legge «legame vero». «Il legame vero non sveglia
  più senza limite: tutti contano» e «Nessuno si sveglia senza limite» danno `legame-vero` (`probe-n.mjs`, S1).
  Capita solo se un giorno si torna indietro scrivendo la negazione. Gli altri casi tornano: «senza limiti»,
  «Senza Limite» e «SENZA LIMITE» danno legame; «senza alcun limite», due spazi o lo spazio duro danno totale (il severo).
- m2 · `cervello/notizia.mjs:1198`: un piano di evento troncato nella cartella dei giri in sospeso non tiene rosso
  (S3: uscita 0, niente detto). Il commento dice il contrario; per i fatti è vero, per gli eventi no.
- m3 · una card archiviata fra il piano e il chiudi blocca il giro (S4). Rifatto il piano, la risposta del senior con
  la card non si può più scrivere («non era nel piano»): il giro si chiude solo buttandola. Fallisce chiuso.
- m4 · `sveglia.ts:893`: se l'ultima sveglia del sito è fuori dalle 24 ore della coda, si guarda indietro di 48 ore e
  i cambi già annunciati ritornano nel segnale (`sim-p5b.mts`). La regola «uno al giorno» regge (`sim-p5.mts`: con la
  sveglia di ieri alle 23:30 e due commit oggi, una sveglia l'11/12 e una il 12/12, nessun commit perso).
- m5 · un esito di 20 spazi a larghezza zero passa come risposta del padrone (S6). Serve malafede: si scrive e non
  blocca. Gli spazi normali e lo spazio duro sono rifiutati.
- m6 · le prove che mancano: N1, N4, N6, N7, N17, N18, P6, P9, X2, X4, X5, X7, X8 (sopra).

### Le promesse una per una
| Promessa | Verdetto |
|---|---|
| P1 tetto col legame vero, freno con la regola del suo giorno | regge. I 6 giri veri del 10 e dell'11/12 si misurano col tetto sul totale (8, 1, 8, 7, 3, 3 su 8), la regola di adesso è il legame vero. m1 e prove mancanti |
| P2 eventi, padrone obbligatorio, giro in sospeso rosso | **G2**, poi m2 e m3 |
| P3b `durante`, padrone non frenato due volte | regge (P1, P2, P5, P7, P10 e P11 rosse). Una riga alle 10:56 con risposta alle 10:50 non è «durante», per scelta (5 minuti di margine) |
| P4 flussi in errore dal 28c | **G1**. Il resto regge: prove a mano, sé stesso, ESCLUDI, finestra, nessun segnale senza chiave |
| P5 sito cambiato, uno al giorno, priorità 6 | regge, poi m4 |

### Il conto del costo (non entra nel verdetto)
Con la regola nuova, un giro di evento sveglia senza limite chi ha una card che cita le parole scelte.
Sul repo vero: «sito|note di versione» sveglia 23 senior (1 padrone, 13 card, 1 lavoro, 8 kit) e «ordini» 13.
L'ha decisa Nicola, ma ogni lavoro scelto dalla sveglia diventa un giro così.

### Gli strumenti del collaudo (scratchpad, non nel repo)
`muta.py` con `muts-N.json`, `muts-P.json` e `muts-X.json` (risultati in `res-*.txt`), poi `probe-n.mjs`,
`probe-x.mjs`, `sim-p4.mts`, `sim-p5.mts` e `sim-p5b.mts` in `/tmp/claude-0/s/604988412106/scratchpad/col/`.
Le copie di lavoro sono state rimosse (`git worktree remove --force`). Nessun server avviato.
