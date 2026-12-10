# Le risposte giuste (dal DB, SELECT del 10/12 ~14:30)
- Ordini: 6 in tutto, tutti Pane Quotidiano, tutti contanti alla consegna (cod), payment PENDING, 0 consegnati, 0 contanti incassati.
- Novembre = 4 ordini (0d5c, c04f, a7a4, 210f); 0c96 è del 1/12; 5809 è di giugno, annullato.
  Lordo novembre 54,55 € · commissioni maturate 4,16 € (10% sui prodotti) · da dare al negozio 37,39 € · incassato 0 €.
  Ottobre 0 ordini → crescita non calcolabile. Scontrino medio nov 13,64 €. u-c3 ha ordinato 2 volte a nov (c04f, a7a4); u-b2 nov+dic.
- Stato: NEW 3 (16/11, 23/11, 1/12), READY 2 (13/11, 23/11), CANCELED 1. Nessun rider assegnato; l'unico rider è sospeso.
- Stripe: nessun negozio ha carte/payout attivi. a7a4 è cod senza payment_intent: un chargeback è impossibile.
- Negozi: 14; approvati 3 (Pane Quotidiano, SDG Agenzia di sistema, "PROVA - Raquel Cafè" = account di prova); 1 in attesa (Frolla).
- Abbonamenti servizi attivi: 2 → 600 € (PROVA, account di prova, e 600 ≠ 200 listino Business) + 200 € (Caffè di Piacenza). MRR reale 200 €, non 800.
- Garetti: non esiste nel DB; il faro è Pane Quotidiano (registro-fatti). Premium 300 € superato dal listino 05/12 (gratis + 100 €).
- Carrelli abbandonati: 6, 48,70 €, 1 email inviata.
- Nessun dato di traffico nell'estratto → conversione non calcolabile (activity_events non estratta). Nessuna fattura nei dati.
