---
data: 2026-12-11 12:07
autore: cro
lavoro: t-cbc3e8
---
# Carrelli abbandonati senza email: il motivo non regge più

## In parole semplici
Questa nota decide se mandare un promemoria a chi ha lasciato la spesa a metà nel carrello.
Il lavoro chiedeva di richiamare 5 carrelli lasciati a metà e mai avvisati.
Ho ricontrollato: quattro su cinque non sono clienti veri, e non hanno dato il consenso.
L'unico cliente vero vale 5,00 € ed è fermo da quasi 7 giorni.
Il sito stesso non scrive oltre le 48 ore: oltre quel tempo il promemoria disturba e basta.
Esempio: il cliente 9262fa38 ha lasciato 5,00 € il 4/12 alle 20:14.
Il sito gli avrebbe scritto al massimo fino al 6/12 alle 20:14. Oggi è l'11/12.
Quindi non c'è niente da richiamare. Mi fermo qui, come diceva il mandato.

## Cosa cambia per te
Niente email da approvare, nessun messaggio a clienti.
Il problema vero è un altro: il lavoro automatico dei promemoria è fermo dal 30/7.
Quello è già nella card rossa delle nove chiavi su Vercel, che hai in coda.

## Cosa devi fare
Niente su questo lavoro. Basta la card delle nove chiavi, quando la fai.
Dopo, i nuovi carrelli riceveranno il promemoria da soli, solo con il consenso.

## Cosa non ho verificato
Non ho riletto il database: uso i dati letti dall'AD l'11/12 alle 12:05.
Non ho provato il lavoro automatico dal vivo: ho solo letto il codice.
I 2 id di prova esistono tra gli utenti registrati, con email confermata (controllo dell'AD, 11/12 12:05). Quindi il lavoro automatico li vede e li chiude senza email.
Non ho trovato il file del sensore che ha aperto il lavoro: la regola di conteggio sotto è una proposta.

## Le prove
- Tabella dei carrelli abbandonati: 6 righe, 5 senza email, 38,70 € in tutto (lettura AD, 11/12 12:05).
- Dei 5, solo 1 ha il consenso alle email commerciali: il cliente 9262fa38, 5,00 € (stessa lettura).
- Gli altri 4 valgono 33,70 €: un negoziante, un account interno, un rider di prova, un cliente di prova.
- I 2 di prova hanno id a schema (22222222-…, 33333333-…): non sono persone.
- Il cliente vero si è fermato il 4/12 alle 20:14 ora di Piacenza. Al 11/12 12:05 sono circa 160 ore.
- 160 ore sono più del triplo delle 48 ore che il sito si è dato il 31/10.
- Il lavoro automatico «abandoned-carts» ha girato l'ultima volta il 30/7 alle 07:00 UTC: 134 giorni fa (lettura AD).
- Il codice scrive solo a chi ha il consenso. Senza consenso chiude il carrello senza email.
- Il codice chiude senza email anche ogni carrello fermo da più di 48 ore.
- Quindi, quando i lavori ripartono, nessuno dei 5 riceverà un'email vecchia.

## Come si misura meglio
Il sensore ha contato «5 carrelli senza email». Quel numero mescola clienti, staff e prove.
Un carrello conta come «da richiamare» solo se passa tutte e quattro queste prove:
1. la persona ha ruolo buyer. Negozianti, staff e rider non contano;
2. la persona ha il consenso email commerciali = sì;
3. l'id non è di prova. Gli id a schema, come 22222222-…, non contano;
4. l'ultima attività è tra 4 e 48 ore fa, come nel codice del sito.
Con queste prove, oggi il conto è 0 carrelli, 0,00 €.
Il segnale da guardare è un altro: il lavoro automatico fermo da più di un giorno.
Quello dice «nessuno riceve promemoria», ed è la causa vera.

## Dettagli tecnici
- Consenso letto dai profili: /home/user/mycity/app/api/cron/abandoned-carts/route.ts:139-153.
- Senza consenso, chiusura senza email: route.ts:164-172 (commento 164-166, controllo 167).
- Tetto 48 ore: route.ts:41 (ETA_MASSIMA_PROMEMORIA_ORE = 48), funzione troppoVecchio route.ts:43-47.
- Il tetto viene prima del consenso: route.ts:156-163.
- La chiusura scrive recovery_email_sent_at = last_activity, non «email partita»: route.ts:87-102.
- Ore di silenzio 8-21 di Piacenza per i giri del calendario: route.ts:57-61 e 107-109.
- La lista dei candidati non filtra per ruolo: /home/user/mycity/migrations/215_minori_s04_database.sql:214-236.
- La stessa lista fa JOIN su auth.users (riga 228). I due id di prova ci sono (lettura AD 11/12 12:05): entrano in lista e il tetto delle 48 ore li chiude senza email.
- Causa vera già in coda: card rossa #154 (nove chiavi su Vercel). Non duplicata.
