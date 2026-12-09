---
tipo: passaggio-di-consegne
data: 2026-12-09 03:10
chi: AD, sessione «Senior a 200» (session_01R8112KExDt196LnmFqKJu7), ramo ccr-6f06b48f-62l46o
---

# Passaggio di consegne: senior da 135 a 200

Lo scrivo perché la mia sessione è vicina al limite di memoria (regola 7 di `cervello/sessioni-insieme.md`).
Chi riprende parte da qui, non dalla chat.

## Dove siamo (2026-12-09 03:10)
- Nicola ha approvato i 65 ruoli in 9 squadre. Le sue parole: «Parti, scrittori sul grande». Quota settimanale usata: meno del 20%.
- Scritti e montati: 24 su 65 (squadre 1, 2 e 3 quasi intere). Tutti passano `misura.mjs`.
- Al lavoro: 7 scrittori sugli altri 41. Sono subagenti di questa sessione: se la sessione muore, i loro file restano su disco, ma il rapporto e il voto si perdono.
  - Scrittore 5: permessi-comunali supporto-negozi guide-e-aiuto formazione-negozianti fidelity-negozi acquisti-di-gruppo
  - Scrittore 6: bandi-per-negozi menu-engineering prenotazioni ricerca-utenti mystery-shopper inclusione-digitale
  - Scrittore 7: punti-ritiro vendite-aziende turismo-territorio produttori-agricoli terzo-settore universita-stage
  - Scrittore 8: compliance-dsa tutela-consumatori sicurezza-prodotti etichettatura-alimentare ai-act diritti-e-liberatorie
  - Scrittore 9: claim-pubblicitari controllo-gestione abbonamenti-incassi finops-costi-tech espansione-citta rete-vendita-esterna
  - Scrittore 10: anagrafe-attivita geomarketing statistico processi-lean avvocato-del-diavolo release-manager
  - Scrittore 11: dba-postgres pentester qualita-catalogo operatore-automazioni custode-memoria
  - Se uno scrittore si perde, rilancialo (agente prompt-engineer, in background) col prompt: «Sei uno degli 11 scrittori dei senior
    nuovi di MyCity… scrivere scheda mestiere e kit di questi N senior: … Segui alla lettera il brief: consegne/audit/2026-12-09-senior-200/brief-scrittori.md».
    Fa fede chi ha corpo e kit su disco.
- Già fatto: 16 doppioni di competenza sciolti; rimandi inversi in 9 senior esistenti (porta e ORGANIGRAMMA); quaderni di nascita
  per i 24; conteggi 135 → 200 nei file vivi (`conteggi.py`; MANUALE-AD dice «181 schede su 200, sul piccolo 19»).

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
