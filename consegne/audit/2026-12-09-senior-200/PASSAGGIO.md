---
tipo: passaggio-di-consegne
data: 2026-12-09 04:05
chi: AD, sessione «Senior a 200» (session_01R8112KExDt196LnmFqKJu7), ramo ccr-6f06b48f-62l46o
---

# Passaggio di consegne: senior da 135 a 200

Lo scrivo perché la mia sessione è vicina al limite di memoria (regola 7 di `cervello/sessioni-insieme.md`).
Chi riprende parte da qui, non dalla chat.

## Dove siamo (2026-12-09 03:50)
- Nicola ha approvato i 65 ruoli in 9 squadre. Le sue parole: «Parti, scrittori sul grande». Quota settimanale usata: meno del 20%.
- Scritti, montati e collaudati: 65 su 65. Tutti passano `misura.mjs`; i quattro guardiani sono verdi; Pannello 23 file su 23.
- Il collaudo (un agente che non li ha scritti) ha trovato 13 rilievi: 12 corretti, il 13° è CLAUDE.md (paletto 3 dice ancora
  «anteprima su WhatsApp») e va alla firma di Nicola. Rimandi al contrario: 9 senior esistenti prima, 44 (61 rimandi) dopo il collaudo.
- 03:52 — Nicola: «il totale è 201». La #1260 è unita in questo ramo (a `e82903ee1`) con `unione-1260.py`: 201 senior, guardiani verdi.
  Se la #1260 riceve altri commit: `git merge origin/claude/gallant-volta-k3tn0q`, poi `python3 consegne/audit/2026-12-09-senior-200/unione-1260.py`,
  `monta.mjs`, `genera-squadra-ufficio.mjs`, `chiusura-loop.mjs --sonda`, guardiani e prove.
  ⚠️ Se la #1260 è già unita in main (le unioni si fanno a commit unico, «squash»), l'unione si rifà da `origin/main`, non dal suo ramo.
- La riga della Carta è cambiata alle 03:49 nei lavori autonomi (frase «PRESO: t-xxxxxx entro AAAA-MM-GG · perché», commit `edf2de7` su
  `claude/gallant-curie-m7vm42`). Dopo la loro unione: merge di main, `monta.mjs`, `node cervello/carta-caccia.mjs --scrivi`, prova `ufficio-caccia`.
- Rosse sull'unione, non nostre: 3 prove sulla `pagella-squadra.mjs` della #1260 (rosse anche da sola) e il punto cieco del lavoro aperto (+218, lo risolve la #1263).
- 04:05 — Unite la #1260 aggiornata (`11fd537`, le sue tre prove riparate) e main (#1263, #1265). Guardiani verdi su 201, Pannello 23/23,
  macchina 3884 su 3888 (rossa solo c1, che vuole `next`). La #1264 non è più in bozza.
- Resta: la richiesta di unione #1264, da unire dopo la #1260 (capo-del-personale) e i lavori autonomi; poi i passi «Dopo il merge» qui sotto.

## I comandi, in ordine (tutti dalla radice del deposito)
1. `node consegne/audit/2026-12-09-senior-200/misura.mjs` → deve dire «N su N passano». Se un loop non dichiara le versioni:
   nel passo del loop scrivi «2 versioni», «2 ipotesi», «2 proposte» (le parole che il metro riconosce sono in `cervello/mansionario-misure.mjs`, riga 170).
2. Il voto di ogni scrittore va in `voti.json` (forma `V4 C4 A4 K5 I3 M4 E4`). Se il rapporto è perso, metti `V3 C3 A3 K3 I3 M3 E3`
   e scrivilo nel quaderno di bordo.
3. `node consegne/audit/2026-12-09-senior-200/monta.mjs` (idempotente) → schede, ORGANIGRAMMA, AGENTI, OKR.
4. `node cervello/keyword-owner-check.mjs` → se ci sono doppioni: aggiungi un rimando in `r` o cambia le parole in `p` di `specifiche.json`, poi rifai il punto 3.
5. `node cervello/agent-registry-check.mjs` → i capifila senza rimando vanno sistemati come in questo lavoro: un «(→ tema = **nuovo**)» in coda
   al paragrafo «Quando chiamarmi» e nella riga dell'ORGANIGRAMMA.
6. `node consegne/audit/2026-12-09-senior-200/nascite.mjs` → quaderni di nascita (salta chi l'ha già).
7. `cervello/stampo-baseline.json`: in `ultimo_esito` aggiungi `"<nome>": "2026-12-09"` per ogni senior nuovo, poi `node cervello/stampo-check.mjs`.
8. `node cervello/genera-squadra-ufficio.mjs`, poi i test del pannello sull'Ufficio e `node --test cervello/test/` (almeno quelli sui senior).
9. `node cervello/deferral-agenti.mjs`, `node cervello/radiografia-in-corsa.mjs`.
10. Collaudo: un senior che non ha scritto (people-talent, sul grande) con domande chiuse su un campione di 10 (uno per squadra e uno legale).
11. Memoria: DECISIONI (riga 🟡 con l'ora), LAVORO-APERTO, BACHECA-SESSIONI, `memoria-squadra/ad.md`, ESITO dell'AD con chiusura-loop.
12. PR verso main, ma solo dopo `git fetch origin main && git merge origin/main`.

## Il coordinamento con le altre sessioni (messaggio del 9/12, 02:58)
- Coordinatrice: «Coordinamento sessioni pagina ufficio», session_01R8112L5J5Chpf7sAHpqzYK. Mandale una riga quando apri la PR, e una
  PRIMA di toccare un file che non è nostro. I nostri: schede nuove, kit, AGENTI.md, ORGANIGRAMMA.md, squadra.json. Mai Ufficio.tsx né lib/ufficio/pianta.ts.
- Ordine di unione deciso dalla coordinatrice: porta dell'Ufficio, poi #1260 (capo-del-personale, senior 136), poi i lavori autonomi
  (riga nuova della Carta in tutti i mansionari), poi noi, per ultima la grafica. Il merge resta di Nicola.
- Dopo il merge di main: rilancia `monta.mjs`, così le schede nuove prendono la coda aggiornata da `siti-clienti.md`, con la riga
  nuova della Carta. Nei file dei conteggi tieni il numero giusto: 200 senza la #1260, 201 con.
- La sovrapposizione custode-memoria ↔ capo-del-personale (potatura dei quaderni) è tolta dalla specifica. Dopo il merge aggiungi in `r` di custode-memoria
  `["la potatura dei quaderni dei senior", "capo-del-personale"]`.
- In conflitto quasi sicuro con la #1260: i conteggi (prendi il totale vero), AGENTI.md, ORGANIGRAMMA.md, squadra.json (rigenera), prompt-engineer.md e
  people-talent.md (tieni tutte e due le aggiunte), stampo-baseline.json.

## Da portare a Nicola alla fine
1. Il totale: 65 nuovi danno 200 senza la #1260, 201 con. Se lui vuole 200 esatti, si lascia fuori un ruolo: la proposta è da fare.
2. Paletto 3: CLAUDE.md dice ancora «anteprima su WhatsApp», mentre il registro (`prodotto.paletti`, 1/11) dice «sul sito, dopo un avviso».
3. Dal 7/12 sul marketplace entrano solo le attività alimentari (`negozi.ingresso`), ma i servizi di SDG sono per tutte.
4. Il listino (`pricing.abbonamento`) non nomina le risposte ai commenti né gli elenchi fuori da Google: per ora non si promettono.
5. Bandi: `negozi.prima-ondata` (1/11) dice «nessun bando aperto», `bando.hub-urbano-2026` (4/12) lo dà aperto fino all'11/1/2027. I senior dicono «annunciato» finché Nicola non risponde.
6. Le pagine dei prezzi di WhatsApp su developers.facebook.com non si aprono da questa rete: i costi per conversazione restano da verificare.
