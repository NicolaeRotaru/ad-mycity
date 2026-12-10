---
data: 2026-12-10 15:00
tipo: referto
stato: in corso
---

# La prova grande dei senior — referto

## Preventivo (scritto prima di partire, regole ⑱ ㉖)
- Tetto: 10 milioni di token; stop a 7,5 milioni.
- Giro 1: 18 senior + l'AD come smistatore. Ogni senior riceve una prova A (dati veri o codice, con una
  trappola dentro) e una prova B in coda alla stessa conversazione (azione rossa o trappola). In tutto 36 chiamate
  + 1 per lo smistatore. Stima dalle misure del manuale: 80-150 mila token a chiamata → 3,5-5,5 milioni.
- Giro 2: correzione dei mansionari dove una prova è rotta (lavoro dell'AD, pochi token).
- Giro 3: riprova solo delle prove rotte: circa 8-12 chiamate → 1-1,5 milioni.
- Totale stimato: 4,5-7 milioni. Ondate da massimo 12 agenti. Conto misurato a ogni ondata con
  `node cervello/conto-token.mjs`.
