---
tipo: quaderno-memoria
reparto: dpo
bootstrap: 2026-07-14 02:31
---

# 🧠 Quaderno di dpo
> Cosa ho imparato. Leggi all'inizio, aggiungi un ESITO alla fine di ogni lavoro 🟡/🔴.
> Formato: AAAA-MM-GG · contesto · scorecard 6 assi · atteso→reale · #tag

## Esiti
- 2026-12-11 17:18 · base giuridica e informativa per le 671 attività da OpenStreetMap (Ufficio 11/12 17:10) · V4 C4 A4 K5 I3 M4 E4 (media 4) · atteso un motivo legale scritto e un avviso pronto prima di nuove chiamate → reale bozza completa, card #340 in coda; 671 righe trattate come dati personali; 0 stati su 6 per un'opposizione; sui numeri presi dalla mappa conta da quale elenco vengono · #gdpr #art14 #legittimo-interesse #telemarketing
- 2026-09-06 18:59 · lotto sito, squadra 232: «scarica i miei dati» risolveva ogni sezione con `data ?? []`, quindi una lettura caduta usciva `[]` — identica a «non hai niente» — su un adempimento art. 15/20. Riparato su tutte e 45 le sezioni (non solo le 25 nuove) con un solo meccanismo: sezione caduta = `null` + `letture_fallite` + `export_completo:false` + nome file `-INCOMPLETO`; motivo tecnico nei log, non al cliente. Prova: 8 test, difetto rimesso → uscita 1 con 4 rossi, ripristinato → uscita 0. Lezione: nel codice `?? []` è il posto dove muoiono i diritti — un elenco vuoto e un guasto non possono avere la stessa faccia; e quando ripari una bugia, prova anche il contrario (il vuoto vero deve restare vuoto). #gdpr #diritto-di-accesso #accountability
