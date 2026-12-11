## In parole semplici

Ogni modifica al database del sito è un file nella cartella delle migrazioni. Il sito li applica in fila, nell'ordine alfabetico dei nomi. Oggi i nomi vanno da 001 a 999, poi 999a, 999b… fino a 999zt, scritto stamattina. Dopo 999zz la regola si fermava: restavano solo sei nomi liberi, da 999zu a 999zz.

Con questa modifica il sito accetta anche i nomi dopo 999zz: 999zza, 999zzb… 999zzz, poi 999zzza, e così via senza fine. La regola è una sola: tre cifre, poi una fila di «z», poi una lettera. Restano sempre in ordine: 999zza viene dopo 999zz e prima di 999zzb, esattamente come le mette in fila il programma che le applica.

Un esempio vero. Domani una sessione della campagna deve cambiare una regola del database e scrive il file «999zza_la_regola_nuova.sql». Prima la prova d'integrità del sito lo fermava come «nome fuori convenzione». Adesso passa, e il controllo notturno lo conta fra le migrazioni da applicare.

I nomi con due lettere dopo la fila di «z» (999zab) restano vietati: finirebbero in mezzo a nomi già usati, fra 999za e 999zb.

## Cosa cambia per te

- Le campagne di riparazione potranno scrivere migrazioni nuove (lo avevi firmato l'11/12 alle 10:40, «sì migrazioni»).
- Il controllo notturno che confronta i file con il database vede anche i nomi nuovi. Prima un file 999zza per lui non esisteva: non l'avrebbe mai segnalato come «non applicato», e avrebbe risposto «nessuna migrazione manca».
- La guardia che ferma le migrazioni che cancellano colonne o tabelle senza il segno di sicurezza ora guarda anche i nomi con la lettera. Prima guardava solo i nomi a sole cifre, quindi nessuna migrazione dopo la 999 passava dal suo controllo. Oggi nessuna di quelle già scritte viola la regola.
- «Migrazioni a mano (produzione)» accetta come ultima 999zza e i nomi dopo. È il numero che la CI ti chiede di scrivere quando arriva la prima migrazione nuova: prima il conto si fermava lì, con «In ultima va il numero… tre cifre».
- Nessuna migrazione nuova, niente cambia nel database: tocca solo le regole sui nomi e le prove.

## Cosa devi fare

Unire questa richiesta **prima** di quella della macchina (la macchina comincerà a dare nomi come 999zza alle sessioni, e il sito deve già accettarli).

## Come si vede che funziona

Ho rimesso apposta la regola vecchia, quella che si fermava a 999zz, e cinque prove sono diventate rosse:
- due nella prova d'integrità (`migrations-integrity.test.ts`). La prima controlla che 999zza, 999zzz e 999zzza passino e stiano in fila come li mette `sort`. La seconda guarda il controllo notturno: deve vedere ogni nome accettato dalla regola.
- una nel controllo notturno (`check-migration-drift.mjs`): su una cartella finta con 999zza non applicata, deve dire «manca» invece di «tutto applicato».
- una nella guardia delle migrazioni che tolgono colonne o tabelle: deve guardare anche 999zt e 999zza.
- una nel conto di «Migrazioni a mano»: con ultima 999zza deve andare avanti.

## Cosa non ho verificato

- Non ho applicato nessuna migrazione a un database, né vero né di prova: le prove usano cartelle finte e un database finto.
- Non ho lanciato i lavori su GitHub: ho lanciato in locale lo stesso controllo della CI (`npm run verify`: tipi, lint e 18.683 prove verdi), ma prima della correzione del conto a mano; dopo, solo le prove di quel conto.
- Quattro prove cercano «l'ultima versione» di una funzione del database guardando solo i nomi a sole cifre: non vedono 999b…999zt e non vedranno i nomi nuovi. Non le ho cambiate, perché cambierebbero cosa controllano: le segnalo all'AD come lavoro a parte.

---

## Dettagli tecnici

- La regola dei nomi passa da `^\d{3}(?:z?[a-z])?_` a `^\d{3}(?:z*[a-z])?_`: tre cifre, poi una fila di «z» e una lettera. `999zab_`, `999aa_`, `9999_` e le maiuscole restano rifiutati, perché finirebbero in mezzo a nomi già dati.
- `scripts/check-migration-drift.mjs`: `NAME_RE` con la fila di z, ed esportata; `la-deriva-distingue…` la importa invece di tenerne una copia.
- `tests/unit/migrations-integrity.test.ts`: la regola nuova, la prova dell'ordine fatto da `sort` con `LC_ALL=C` (come `tests/sql/harness/apply.sh`) su 999zy…999zzzzz, e la prova che la deriva vede ogni nome che la convenzione accetta.
- `la-deriva-distingue…`: lo script vero su una cartella finta con 999zz (applicata), 999zza, 999zzz, 999zzza: esce 2 ed elenca le tre mancanti.
- `scripts/conta-migrazioni-mancanti.sh` (il conto di «Migrazioni a mano»): la casella `ultima` passa da un `case` con una «z» sola a `[[ "$ULTIMA" =~ ^[0-9]{3}(z*[a-z])?$ ]]`. Prova nuova in `le-migrazioni-a-mano…`: con ultima 999zz, 999zza, 999zzz e 999zzza il conto va avanti; 999zab, 999zzA, 999aa e 999zz1 si fermano prima del database. L'aveva trovato il collaudo.
- Stessa regola in `riparazione-onda2-r11-005…`, `il-rilascio-non-riallinea…`, `le-migrazioni-a-mano…`, `riparazione-r30…`, `onda3-r05-008…` (alcune si fermavano ancora a `[a-z]?`, una lettera sola).
- `minori-s03-migrazioni-distruttive.test.ts`: il filtro accetta i nomi con la lettera e confronta il numero con `parseInt`; prova nuova con 999zt e 999zza che tolgono qualcosa.
- Le prove ancora a sole cifre, non toccate: `al-lancio-nessun-euro…`, `al-lancio-niente-regali…`, `il-carrello-conta-il-primo-ordine…`, `il-giro-dei-bonifici…` (filtro `/^\d+_.*\.sql$/`).
- Richiesta di unione gemella sulla macchina: NicolaeRotaru/ad-mycity, ramo `claude/gallant-babbage-b7k53y-migrazioni` (difetto AR-1194).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_015BmpnWfxxs7TXaJoTM6AdX
