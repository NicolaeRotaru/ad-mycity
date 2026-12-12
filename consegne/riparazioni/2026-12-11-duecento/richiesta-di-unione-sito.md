# Il sito smette di dire cose false e di perdere avvisi in 162 punti, dai pannelli dei negozi alle schede dei clienti

In breve: 173 difetti del sito su 280 adesso reggono, e non ci sono migrazioni da approvare.
Restano due firme tue sulle prove; il gioco d'azzardo è un lavoro a parte.

## In parole semplici
È la riparazione dei difetti del sito trovati dalla radiografia, fatta in tre onde l'11 e il 12 dicembre.
Su 280 difetti dati ai riparatori, 162 adesso reggono: chiusi, collaudati e ricontrollati da un controllore finale.
Altri 11 erano già a posto prima di cominciare. Fanno 173 su 280, sei su dieci.
Gli altri 107 restano aperti e sono scritti nel registro col motivo.
Un esempio: sulla pagina di un abbonamento SDG non si promettono più recensioni che nessuno può lasciare.

## Cosa cambia per te
Per i negozi:
- il pannello dice la verità, nelle parole e nei numeri: 20 testi sbagliati corretti, 28 schermate che prima mostravano «niente» quando invece c'era un errore;
- l'assistente del catalogo rispetta le regole della categoria, per esempio quella della gastronomia sugli allergeni quando si modifica un prodotto;
- quando una mail ai clienti non parte, gli amministratori lo sanno, una volta sola e non mai.

Per i clienti:
- recensioni, ricerca e schede prodotto mostrano quello che c'è davvero.
- 15 punti del percorso da cliente sono più chiari, per esempio chi ha già lasciato una recensione non rivede il modulo a ogni apertura.

Dietro le quinte, 47 riparazioni sono nella parte del sito che non si vede (le API).
Altre 11 sistemano pezzi che si rompevano coi numeri grandi, per esempio la card «da approvare» che leggeva al massimo 5.000 prodotti.
Altre 10 aggiungono prove che prima non giravano.
Nessuna tocca prezzi o commissioni.

## Cosa devi fare
Unire questa richiesta quando vuoi. Non ci sono migrazioni nuove del database: non serve «ok migrazioni».
Poi restano tre scelte tue, che aspettano la tua firma:
- **Le prove comuni.** Cinque riparazioni hanno adattato una prova usata anche da altri. La prova adattata però non torna rossa togliendo la correzione, e la regola che avevi firmato lo chiede. Senza una tua firma su queste cinque, restano aperte.
- **Le voci fatte solo di prove.** Sono circa dieci voci in cui la riparazione è una prova nuova che controlla il difetto. La regola per chiuderle non è firmata: restano parziali. Se la firmi, rientrano chiuse.
- **Il gioco d'azzardo.** Non è in questa richiesta: è un lavoro a parte, che parte quando avrai deciso la lista dei marchi.

## Cosa non ho verificato
- Il controllore finale ha letto tutti i 467 file cambiati e rifatto girare tutte le prove: verdi. Non ha provato i flussi che incassano su un'anteprima, perché la palestra di prova è spenta.
- Ha trovato 3 voci che non reggevano più dopo l'unione: sono tornate aperte e non sono fra le 162.
- Ha visto un difetto grave **che non nasce da questa campagna**: «Riattiva» può rimettere in servizio uno scooterista sospeso senza patente caricata. Prima di questa campagna lo faceva anche senza polizza. L'ha letto nel codice, non l'ha provato: va riparato a parte.
- Le chiusure nel registro le scrivo solo dopo che hai unito.

---
Dettagli tecnici
- Sito: `NicolaeRotaru/mycity`, ramo `claude/gallant-babbage-b7k53y-duecento` @ `40f118765f44bef9a9036b85529bfef625cf6798`, base `4234c206f52c35f69dc2019a417e34c5bde74b3a` (mycity#434). `.riparazione/` tolta nel commit 40f11876.
- Prove sull'albero unito (CF): `npm run verify` verde: 19.648 prove, 3 saltate. Typecheck e lint senza errori, `tests/sql/harness/apply.sh` 302 migrazioni applicate, `run.sh` 172 file verdi.
- Migrazioni nuove rispetto a main: nessuna (`git diff --diff-filter=A origin/main...HEAD -- supabase/migrations`).
- Voci rosse al CF, riaperte: normali/R11-016, leggeri/R05-005, leggeri/R04-014. Revert già fatti dalle regie: R03-011/012/015, R11-004, R13-007, R13-010 (seconda parte) e le otto voci di C02.
- Difetto grave visto e non nato dalla campagna: `lib/admin/regole-approvazione.ts:270-285`. Minori visti: 5, nel referto CF.
- Prove comuni senza rosso, da firmare: R03-011, R03-012, R03-015, R05-004, R11-004. Voci di sole prove (rimessa_a_mano non firmata): R02-005, R02-007, R05-008, R06-007, R07-006, R07-008, R09-008, R10-006, R11-001 (onda 3).
- G01-001 (gioco d'azzardo) fuori dall'unione, strada A di Nicola alle 08:01.
- Conti per cartella (applica a vuoto con CF): normali 81 si chiudono, 5 già riparate, 102 aperte; leggeri 81, 6, 39. Voci uniche: 162 + 11 + 107 = 280.
- Referti e collaudi: `ad-mycity`, `consegne/riparazioni/2026-12-11-duecento/{normali,leggeri}/`; referto finale `leggeri/controlli/CF.json`.
