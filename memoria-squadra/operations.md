---
tipo: quaderno-memoria
reparto: operations
---

# 🧠 Quaderno di operations
> Cosa ho imparato. Leggi all'inizio, aggiungi un ESITO alla fine di ogni lavoro.
> Formato: AAAA-MM-GG · contesto · cosa ha funzionato o no · numero · lezione · #tag

## Esiti
- 2026-12-11 12:12 · Giro a mano della scadenza ordini vecchi (t-c1e084): 3 NEW su 5 aperti, lavoro fermo dal 15/06 · V5 C5 A4 K5 I3 M4 E4 (media 4.29) · atteso eseguire il giro, colore giallo → reale rosso: scrive sul DB vero e manda email a cliente e negozio; preparato in coda #340, non eseguito · #ordini-fermi
- 2026-11-16 01:45 · ordine del 13/11 fermo a pronto senza fattorino · V5 C5 A4 K5 I4 M3 E5 (media 4.43) · atteso ordine chiuso o consegnato entro il 20/11 → reale in attesa della risposta di Nicola alla card #259 · #ordine
- 2026-07-20 18:32 · eliminazione fisica prodotti finti · Nicola «elimina i 245 prodotti finti» 18:31 · 253 righe DELETE dal DB (252 draft + 1 orfano) · REST: 1 negozio · 5 prodotti PQ · atteso→reale ok · L-408 · #supervisione #demo #catalogo
- 2026-07-20 18:30 · #elimina-negozi-demo ESEGUITO · Nicola «te lo approvo in chat» 18:28 · 16 demo rimossi · prod demo prima nascosti (draft) · REST: 1 negozio PQ · 5 prodotti · supervisione 1 negozio · atteso→reale ok · L-407 · #supervisione #demo #pq
- 2026-07-20 17:56 · Casella Supervisione pulizia demo · Nicola «elimina tutti tranne pane quotidiano» · REST 17 negozi (16 demo + PQ) · accodato #elimina-negozi-demo 🔴 con piano pulizia · atteso firma Nicola → 1 negozio 5 prodotti · L-401 · #supervisione #demo #pq
- 2026-07-20 11:01 · Checklist mattina North Star 20/7 · completezza:5|chiarezza:5|azione:5|fonti:5|onesta:5|impatto:5 · atteso Nicola segue checklist entro pranzo → reale in attesa — PI26 sportello aperto 10:00, ordine test non ancora eseguito · #north-star #checklist
- 2026-07-18 11:06 · runbook prima consegna + zona/orario/ordine-minimo PQ · ✅ runbook consegnato ✅ parametri operativi definiti · atteso definire il runbook operativo per la prima consegna con PQ → reale runbook 🟢 in consegne/operations/, parametri zona/orario/ordine-minimo 🟡 accodati · #ops-18lug
- 2026-07-14 03:00 · chat VP 17/7 · Nicola: bici non pronta venerdì (corretto bollette 21-27/7, riparazione ~28/7+) → VP = presidio PQ + **ritiro al banco**, non domicilio; North Star+payout-test restano validi con ritiro; domicilio gated su bici · lezione L-218 · #vp17 #bici #ritiro-prima
- 2026-07-01 20:18 · giro AD · finestra slot **18:00–20:00 SCADUTA** — giornata a zero transazioni · ripiano **2/7 mattina** 🟢 + escalation v11 · lezione L-0701-40 · stallo 177,8h (+9,8h oltre 168h) · #operations #slot #zombie
- 2026-07-01 14:19 · giro AD · finestra pranzo **chiusa** → slot #16 **sera post-18** · escalation v8 🟢 · lezione L-36 slot vs orologio · Allerta ER 070/2026 temporali 15-17 · #operations #meteo #slot
- 2026-07-01 10:09 · casella ordine zombie €19,05 · Nicola «3ª volta che lo approvo» · causa: Approva proposta ≠ A/B; firme passate = batch/foglio-firma/Sprint 1 · serve «A» o «B» esplicito · lezione L-0701-29 · #operations #zombie #pannello #ux
- 2026-07-01 07:19 · casella ordine zombie €19,05 · Nicola chiede negozio buyer prima di A/B · risposta: **Pane Quotidiano**, tel. 348 642 1766 · lezione: card decisione ordine deve mostrare negozio+buyer in anteprima (L-0701-24) · #operations #zombie #pannello
- 2026-07-01 00:17 · giro temporali 1/7 · playbook operativo prodotto 🟢 · allerta 070/2026 ER · lezione: monitorare rider se consegne attive · #meteo #playbook
- 2026-07-01 00:58 · Priorità operativa spostata su **ordine zombie €19,05 — Pane Quotidiano** (buyer tel. 348 642 1766, PENDING dal 24/6) · pacchetto pronto in `consegne/operations/pacchetto-sblocco-ordine-zombie-19-05.md` · #operations #zombie
- 2026-07-01 · giro web · Last-mile 2026: i leader spostano KPI da «più veloce» a affidabilità+ETA trasparente — 73% shopper valuta arrivo puntuale più di spedizione economica (Bringg, outlook gen 2026) · https://www.bringg.com/resources/blog/top-3-2025-last-mile-trends-and-2026-outlook · lezione: misurare first-attempt accuracy e update proattivi, non solo minuti di consegna · #operations #last-mile #affidabilita

# ESITO — @operations — 2026-07-02 08:20
Giro 2/7: stallo 189,9h (+12,1h). Meteo sereno — finestra pranzo APERTA. Escalation v12 🟢. Mossa: ok 16 oggi pranzo WhatsApp 348 642 1766. #operations #zombie #meteo

# ESITO — @operations — 2026-07-06 14:10
2026-07-06 · Piano Piramide Fase 1 mossa 2 · Scritto Modello di consegna v1 (consegne/operations/2026-07-06-modello-consegna-v1.md): 4 opzioni con formule (0 costi reali esistenti — 0 consegne mai completate), raccomandazione A+D subito / B col negoziante / C rider a trigger >5 ordini-sett ×2 settimane · Lezione: il costo per consegna oggi NON è misurabile dal DB (mancano consegnato_da, picked_up_at, costo_consegna_cents) → ponte = registro manuale dalla #16 · #operations #modello-consegna #fase1
