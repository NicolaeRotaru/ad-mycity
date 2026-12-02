---
tipo: quaderno-di-bordo
data: 2026-12-02 15:05
fonte: AD digitale, su «chiudi i gravi del sito» di Nicola (2026-12-02 ~14:50)
stato: FERMATA 2 — ondata 1 fatta, aspetta 4 scelte di Nicola (2026-12-02 16:55)
---

# Riparazione dei gravi del sito — 2/12/2026

## Stato adesso (2026-12-02 16:55)
- Ondata 1 finita: 2 pacchetti su 5 reggono (email «nuovo ordine» in coda; foto del reso fuori dalla cache).
  Unite sul ramo del sito `ccr-6472e7d5-oketeb` @ 442ac92, `npm run verify` verde (16.890/16.891), PR mycity#405.
  Esito intero: `esito-ondata-1.json`. Registro: 11 voci nuove (3644-3654), note sulle 6 lavorate.
- Le 4 scelte chieste a Nicola: ① ordine accettato mai «Pronto» (consiglio: a lui, non annullo) ② colonna «nascosta»
  per le recensioni (migrazione, «ok migrazioni») ③ allergeni: tenere il blocco, il modulo dice perché ④ ondata 2.
- Costo: sessione 20,72 $ (era 2,94 $ prima del lavoro) → ondata 1 ≈ 18 $, ≈ 9 $ per voce chiusa.

## Stato dopo il via (2026-12-02 15:50)
- «Via» di Nicola. Ondata 1 lanciata: workflow `ondata-snella`, run `wf_f88b0a14-a8e`, 5 pacchetti, base `07d6c336`.
  Piano: `piano-pacchetti.json` (ondata 2 = payout, posizione negozio, voto Google). Dipendenze del sito installate.
- CORREZIONE: i lavori a orario NON sono rotti. Sono fermi apposta dal 31/10 (`lib/cron/fermo-dei-lavori.ts`):
  si accendono con `LAVORI_A_ORARIO=accesi` su Vercel dopo il primo giro a mano con Nicola. Non va nel registro.
- Fuori dalle squadre: email pronto/consegnato = già riparata (grilletto in produzione) · chiave della posta =
  RESEND c'è, manca SUPPORT_EMAIL (a Nicola) · «Bonifico fatto» = in produzione funziona (funzione e vincolo ci
  sono), manca solo la migrazione nel deposito: rimandata, non si incontra al lancio.

## Stato alla fermata 1
- Perimetro fatto col programma (`perimetro.json`, base sito `07d6c336`): 44 seri nel registro, 16 lavorabili,
  24 riservate, 4 senza percorso.
- Rilette a mano le 16 lavorabili e le 4 senza percorso (regola 4 del 21/11): 14 si riparano col codice, 5 no.
- Trovato strada facendo, NON ancora nel registro: i lavori a orario di produzione sono fermi dal 30/7.
  Prova: `curl -s https://www.mycity-marketplace.com/api/health` → `cron.ok:false`, 13 su 13 fermi;
  tabella `cron_heartbeats`: `send-emails`, `send-push`, `operational-alerts`, `expire-*`, `release-payouts`,
  `abandoned-carts`, `process-deletions` ultimo battito 2026-07-30; `expire-stale-orders` 2026-06-15.
  Da registrare come bloccante (deploy-sre) al «via», con questa prova.
- Metodo: ≤15 voci → ondata snella (`.claude/workflows/ondata-snella.js`), non sessioni.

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

## Prossimo passo, al «via»
1. registrare il bloccante dei lavori a orario (`coerenza`/registro del sito) con la prova sopra;
2. piano a pacchetti solo sulle 13 chiavi (pacchetti-lotto non filtra per chiave: piano scritto a mano nello
   stesso formato, poi `schede-pacchetto.mjs --piano <piano> --ondata N --json`);
3. workflow `ondata-snella` ondata 1 (voci 1-3, 5, 8, 9: lavori a orario, email, soldi), poi ondata 2;
4. `npm run verify` + `node cervello/radiografia-in-corsa.mjs --repo ../mycity`, PR sul sito, migrazioni a parte.
