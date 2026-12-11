---
data: 2026-12-11 17:14
autore: scadenzario
lavoro: t-8f21d4
esito: chiuso, nessuna azione
---

# Caffè di Piacenza: è una prova, il lavoro è chiuso

## In parole semplici
Il lavoro chiedeva di mettere in calendario il primo incasso del Caffè di Piacenza (verso il 27/12) e di correggere il canone da 200 a 100 euro. Nicola ha detto che è un account di prova. Quindi non c'è nessun incasso da ricordare e nessun canone da correggere.

## Cosa cambia per te
Niente. Il calendario scadenze non ha voci del Caffè di Piacenza e resta com'è. Il registro dei fatti già diceva che le attività vere sono solo Pane Quotidiano e SDG Agenzia: la tua risposta lo conferma, quindi non lo tocco. Anche per un cliente vero il 27/12 non ci sarebbe stato nessun incasso, perché dall'11/12 gli incassi degli abbonamenti sono sospesi finché non c'è la partita IVA.

## Cosa devi fare
Niente.

## Cosa non ho verificato
Non ho riletto il database: mi fido della lettura fatta dall'AD l'11/12/2026 alle 17:13 (4 abbonamenti su 4 sono prove). Non ho controllato di nuovo il registro dei fatti. Non so se i 200 euro registrati siano un errore di dato: sono una prova, quindi non conta.

## Dettagli tecnici
- Lezione: prima di proporre una data di incasso o rinnovo letta dal database, guardare clienti.reali nel registro dei fatti. Gli abbonamenti di prova non entrano nel calendario.
- Fonti: registro-fatti.json voci clienti.reali (2026-12-10 13:01) e sdg.pagamento (2026-12-11 00:14).
- Tabella abbonamenti_servizi, 4 abbonamenti, tutti prove:
  - Caffè di Piacenza: attivo, 200 euro, rinnovo vuoto, negozio non approvato, id 1a4063e3-9f52-40af-8392-e29c1140fc50
  - PROVA - Raquel Cafè: attivo, 600 euro, rinnovo vuoto, id 64f5d6f5-fe1e-4669-9635-8e7cc3f9fdf6
  - Ristorante Alla Piazza Koya: annullato, 200 euro, id 580ca729-820b-45ed-bfcd-c4997507d395
  - Osteria del Trentino: annullato, 200 euro, id 844346cd-9262-4db6-a207-19a70f3971a2
- Nessun pagamento con carta collegato a nessuno dei 4.
