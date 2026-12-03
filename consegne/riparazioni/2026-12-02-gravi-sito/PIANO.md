---
tipo: quaderno-di-bordo
data: 2026-12-02 15:05
fonte: AD digitale, su «chiudi i gravi del sito» di Nicola (2026-12-02 ~14:50)
stato: 3 ondate fatte; #405 #411 #415 unite e chiuse; 4 rami e 2 migrazioni aspettano Nicola (2026-12-03 03:00)
---

# Riparazione dei gravi del sito — 2/12/2026

## Stato adesso (2026-12-03 03:00)
- 02:59 mycity#415 unita (1a535c1): voce delle foto dei resi chiusa nel registro (`chiusure-415/`), prova verde su main.
  Prima è entrata la #410 con `999zm`: per le recensioni il primo numero libero è `999zn`. Rilascio dopo CI spento:
  Vercel pubblica a ogni unione.

- Ondata 3 (`wf_5a66b57d-5c9`) finita: regge solo foto dei resi (`ab9d099`, chiude la grave «foto dei resi nel secchio
  pubblico» dopo l'unione). Non reggono: recensioni nascoste (`10ea201`, residuo minore: la pagella del negozio conta
  le nascoste → consiglio «unisci») · voto senza Google (`0fd5f3a`, scarta gli alberghi e fa cadere la bozza intera
  → consiglio «lascia», altro modo se si riprende). Esito: `esito-ondata-3.json`. Registro: 2 voci nuove (03:05) +
  note sulle voci aperte. Costo ondata 3 ≈ 21 $ (sessione 69,96 $).
- 02:41 mycity#411 unita (832c321, senza 999zl): chiuse nel registro rimborso dopo bonifico, avviso del debito,
  ordine fermo (`chiusure-411/`); la posizione era già gia_riparato_prima (nota). Foto ricucite su main `15a941d`
  → `73e5542`, copertura registrata, PR mycity#415.
- ATTENZIONE (altra sessione, 02:52): il numero 999zm è già della mycity#410. Se le recensioni si uniscono, la loro
  migrazione va rinumerata al primo libero (`ls migrations | grep 999z` su main, probabile 999zn) + `npm run db:types`.
- Aspettano Nicola: «ok migrazioni» (999zl, poi quella delle recensioni) · rami ondata 2 (email, allergeni) · rami ondata 3 (recensioni,
  voto).

## Stato a 02:00
- Ondata 2 (`wf_7b780cf6-35c`): reggono rimborso dopo bonifico (debito + migrazione `999zl`), accettato mai «Pronto»,
  posizione negozio. Unite sul ramo del sito + tipi rigenerati (`8407fa1`), verify verde, PR mycity#411.
- Non reggono (decide Nicola, regola «due ondate per funzione»): «Nuovo ordine» senza indirizzo (resta «avvisa tu» su
  rifiuto Resend, fix in `lib/email/client.ts`) · allergeni (resta la 363 fuori da «alimentari»: in produzione nessuna).
- Registro: 9 voci con trovato_il 2026-12-03 01:45 (dopo l'unione con main del 3/12: 3660-3668). Esito intero: `esito-ondata-2.json`.
- Ondata 3 lanciata 01:58 (`wf_5a66b57d-5c9`, base `8407fa1`): recensioni nascoste (`999zm`), foto resi in `returns`
  (già in produzione, senza migrazione), voto nel rapporto. Quota: avviso settimanale fino al 9/12 02:00.

## Stato a 00:40
- Nicola ha unito mycity#405 (cbe7964): 2 chiusure scritte nel registro con la prova (`chiusure-405/`).
- Scelte di Nicola (~00:30): ① accettato mai «Pronto» → a lui, niente annullo automatico ② recensioni: casella
  «nascosta» (migrazione dopo «ok migrazioni») ③ allergeni: blocco resta, il modulo dice cosa aggiungere ④ via.
- Letto in produzione: il guardiano degli allergeni vivo è `zz_prodotti_alimentari_dichiarazioni` (195), non la 126.
- Ondata 2 lanciata 00:35: `wf_7b780cf6-35c`, base main `81ae0ca`, 5 pacchetti (rimborso dopo bonifico, «Nuovo
  ordine» senza indirizzo, allergeni, accettato mai «Pronto», posizione negozio). Istruzioni in `args.istruzioni`.
- Ondata 3 (nel piano): recensioni nascoste (`999zm`), foto dei resi nel secchio privato, voto nel rapporto.

## Fermata 2 (2026-12-02 16:55)
- Ondata 1: 2 pacchetti su 5 reggono (email «nuovo ordine» in coda; foto del reso fuori dalla cache), PR mycity#405.
  Esito intero: `esito-ondata-1.json`. Registro: 11 voci con trovato_il 2026-12-02 16:35 (dopo l'unione con main: 3649-3659). Costo ≈ 18 $, ≈ 9 $ per voce chiusa.

## Stato dopo il via (2026-12-02 15:50)
- «Via» di Nicola. Ondata 1 lanciata: workflow `ondata-snella`, run `wf_f88b0a14-a8e`, 5 pacchetti, base `07d6c336`.
  Piano: `piano-pacchetti.json` (ondata 2 = payout, posizione negozio, voto Google). Dipendenze del sito installate.
- CORREZIONE: i lavori a orario NON sono rotti. Sono fermi apposta dal 31/10 (`lib/cron/fermo-dei-lavori.ts`):
  si accendono con `LAVORI_A_ORARIO=accesi` su Vercel dopo il primo giro a mano con Nicola. Non va nel registro.
- Fuori dalle squadre: email pronto/consegnato = già riparata (grilletto in produzione) · chiave della posta =
  RESEND c'è, manca SUPPORT_EMAIL (a Nicola) · «Bonifico fatto» = in produzione funziona (funzione e vincolo ci
  sono), manca solo la migrazione nel deposito: rimandata, non si incontra al lancio.

## Stato alla fermata 1
- Perimetro col programma (`perimetro.json`, base `07d6c336`): 44 seri, 16 lavorabili, 24 riservate, 4 senza percorso.
  Rilette a mano: 14 col codice, 5 no. (La voce «lavori a orario fermi» era un errore mio: fermi apposta, vedi sopra.)

## Le 14 voci da riparare (pacchetti per file, due ondate da 4-5 squadre)
1. NUOVO · lavori a orario fermi dal 30/7 (diagnosi + correzione; se la causa è un'impostazione Vercel → a Nicola)
2. ordine fermo su «accettato/ritirato»: nessun allarme, non scade (cron operational-alerts, expire-stale-orders)
3. email «nuovo ordine» che non parte: nessuno se ne accorge, nessuno la rimanda
4. «manca la chiave della posta»: probabile già riparata (RESEND_API_KEY in produzione dal 6/11) → prova e chiudi
5. email «ordine pronto» e «consegnato»: manca il grilletto (migrazione nuova → 🔴 «ok migrazioni»)
6. foto dei resi pubbliche per sempre (dati)
7. reso per ripensamento accettato anche sul pane
8. rimborso dopo il bonifico del lunedì mai ripreso al negozio (soldi)
9. tasto «Bonifico fatto» in errore: la sua migrazione non è nel deposito (soldi; senza percorso, da cercare)
10. alimento senza allergeni che non si salva dal modulo (trigger 126 contro l'app; senza percorso)
11. recensioni che non si possono segnalare
12. posizione del negozio lontano da Piacenza
13. voto senza «Google» che passa il controllo delle frasi (rapporto dell'agenzia)
14. (riserva) codice sconto pagato dal negozio — FUORI per ora: i codici sono spenti al lancio

## Fuori, con il perché
- A Nicola, non codice: identità legale (servono partita IVA, sede, PEC) · documento fiscale della consegna
  (commercialista) · regola GitHub spenta, rilascio senza CI, migrazioni non applicate (5 passi in
  `.github/workflows/deploy-dopo-ci.yml` del sito: segreti GitHub, interruttore).
- Riservate (24): binario privato, dettagli solo in chat. Qui non li ho: non verificato dove stanno.
- Senza percorso, restano: 7 alimenti su 9 senza allergeni (dati del fornaio, visita) · ordini vecchi con
  dispute_status OPEN (correzione dati → migrazione 🔴).
- Spenti al lancio: buono regalo (riservata), codice sconto.

## Preventivo (misure.json, caso base gravi 15%, onda 1 29%)
- Costo: minimo ~50 $, atteso ~65 $, massimo ~85 $ (tetto) di listino ≈ 1,6% / 2,1% / 2,8% della settimana
  (stima: 30,5 $ per punto, una misura sola).
- Chiuse attese: da 2 (caso base) a 4 (onda 1) su 14 → ~17-20 $ per chiusa, oltre la soglia di 12 $: decide Nicola.
- Agenti: tetto 12 subagenti per ondata (squadre `tech`, collaudo `qa` a due lenti: soldi e dati).
