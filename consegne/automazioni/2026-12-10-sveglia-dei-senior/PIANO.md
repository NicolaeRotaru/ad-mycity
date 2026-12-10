---
tipo: quaderno
data: 2026-12-10 17:30
chi: AD (sessione del 10/12, ramo claude/happy-mccarthy-1pc0ak in ad-mycity e N8N)
---

# La sveglia dei senior — il quaderno (stato di adesso)

**Il contratto:** `SPEC.md` in questa cartella. **Scelte di Nicola (10/12 ~17:20):** le consigliate — prepara e non manda,
3 risvegli al giorno + 4 rossi, silenzio 22-7, gruppo di prova di 5 senior vicini alla cassa, tutto spento e in prova.

## Fatto
- Progetto e casi di prova scritti (SPEC.md).

## In corso
- Costruttore A (builder-automazioni): Pannello + generatore del registro.
- Costruttore B (builder-automazioni): flussi 28c, 21 (ramo sveglia), 28 (fonte sveglia).

## Prossimi passi
1. Ricevere A e B, far girare le prove: `node cervello/test-pannello.mjs`, `node cervello/test-cervello.mjs`,
   `node --test /home/user/N8N/flussi/test/*.test.mjs`, `node cervello/sveglie-senior.mjs --check`.
2. Un collaudo, due lenti (spesa/permessi e correttezza), chi ha costruito non collauda.
3. Riparare, radiografia in corsa, PR nei due depositi.
4. Memoria: DECISIONI, BACHECA, LAVORO-APERTO, sentinelle.md, card da firmare per l'accensione.
5. Dopo l'unione (firma di Nicola): rilascio del Pannello, carico del 28c spento e in prova, ricarico del 21 e del 28 da main.

## Preventivo
2 costruttori + 2 collaudatori + 1 giro di riparazione: 1–1,5 milioni di token. Oltre 2 milioni ci si ferma e si chiede.
