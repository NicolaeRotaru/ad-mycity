---
data: 2026-12-05 10:45
tipo: passaggio di mano della regia
da: regia settima, session_015BmpnUwjgN7NJfBjTedQdE. Secondo la stima è oltre i 250 mila token di storia. L'ultima lettura diceva 214 mila, ma era vecchia.
---

# Passaggio della regia settima

## In parole semplici
Questo foglio serve a chi chiude l'onda 2 dei difetti del sito, dopo l'unione di Nicola.
L'onda 2 è controllata e il controllo non boccia niente: dopo l'unione si chiudono 8 difetti su 51. Per esempio si chiude un grave: i conti del fattorino quando un cliente contesta la carta.
Il costo misurato è 202,77 $ su un tetto di 450 $: 25,35 $ per difetto chiuso, sopra la soglia di 12 $.
La fermata è già all'AD (10:45): niente da riscrivere.

## Cosa cambia per te
Non c'è nessuna figlia al lavoro. C02, R13, R16, R17, R19 e R20 sono archiviati.
R14, R15, R18 e R21 non li ho archiviati: la loro scheda dice che hanno lavoro non spinto. Lo decide l'AD.

## Cosa devi fare
Solo dopo che Nicola ha unito la proposta 424 sul sito, i passi in fondo. Prima no.

## Cosa non ho verificato
- La spesa delle regie quarta e quinta: get_session non la mostra.
- Le prove sul ramo unito non le ho rilanciate: vale il verify della regia sesta sullo stesso albero (dc88cefd).
- I 18 difetti nati visti dai collaudatori (K04 3, K05 9, K06 6) non sono contati da `applica`: aspettano la scelta dell'AD e di Nicola (a mano, o riparare il programma).

## Dettagli tecnici

### Lo stato alle 10:45
- Ramo unito: `claude/epic-cori-yoitk2-onda2-179646219716936` @ edbb82c096d7a0d662aa18a013309d764a108544, albero dc88cefd, base ffc6eae5; proposta NicolaeRotaru/mycity#424, in bozza (la fa uscire l'AD).
- C02: 0 voci rosse, 7 nati minori, 107 file su 107; referto in controlli/C02.json.
- `applica --cartella <C> --git /home/user/mycity` a vuoto, verde: 183 voci, 27 si chiudono (19 dell'onda 1 già chiuse + 8: R15-004, R15-006, R15-007, R15-008, R16-004, R18-005, R18-006, R21-003), 4 già riparate, 152 aperte, 116 nati.
- `nota_regia` su R16-004 rimessa in decisioni.json. **`applica` la cancella a ogni giro: rimettila dopo ogni giro** (il testo è nel commit 0e79c7d).
- Riga dell'onda 2 in `cervello/riparazione/misure.json`, senza «in corso». Se Nicola non unisce la 424, rimettila «in corso».
- `conti --preventivo` scrive da sé in REGIA.md e preventivo.json: non lanciarlo come controllo.
- Promemoria trig_01UyxpZFu5dXEupWq6G5XHjq (10:51): disattivarlo è negato, scatta senza niente da fare.
- La firma «prove_comuni» è ancora aperta: se arriva, vale il passo 4 di PASSAGGIO-5.

### I passi, dopo l'unione di Nicola
1. Lo SHA dell'unione su main del sito, dall'AD. Controlla che l'albero sia dc88cefd o che dentro ci sia edbb82c0.
2. `node cervello/riparazione-sessioni.mjs applica --cartella consegne/riparazioni/2026-12-04-duecento --git <sito> --scrivi`, poi rimetti la `nota_regia` su R16-004.
3. `node cervello/chiudi-sito.mjs consegne/riparazioni/2026-12-04-duecento/frammenti --pr 424 --commit <sha>`: prima a vuoto, poi `--applica`.
4. `conti --cartella <C>` prima e dopo; tre `si_chiude` dell'onda 2 a caso, col loro `verifica_comando` rilanciato su main del sito, uscita copiata.
5. La memoria: STATO.md, LAVORO-APERTO.md, DECISIONI.md, ESITO con `node cervello/chiusura-loop.mjs registra …`.
