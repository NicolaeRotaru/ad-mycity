---
data: 2026-12-11 17:20
chi: office-manager
---

# Primo lavoro trovato: la scadenza del dominio non ha una casa

## In parole semplici
Il dominio è l'indirizzo del sito (mycity-marketplace.com). Se scade, si fermano insieme il sito, le caselle email e l'invio delle email ai clienti. Oggi la data di scadenza non è scritta in nessun posto che io trovi. È un lavoro da ufficio: serve una riga di registro con data e rinnovo automatico. Costa cinque minuti a Nicola e toglie il rischio.

## Il lavoro trovato
Prova, tutta letta oggi nei file:
- `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md` riga 433: «La scadenza del dominio del sito» è la voce 9 di un elenco di lavori ancora da fare.
- `consegne/ad/2026-11-06-controlli-prima-dell-apertura.md` riga 51: «Se il dominio scade, cadono insieme il sito, le caselle e l'invio delle email.»
- `consegne/ad/2026-10-26-lavori-di-nicola.md` riga 474 (N98): l'AD doveva dire dove è stato comprato il dominio e quando scade. A Nicola restavano 5 minuti su Netsons per controllare il rinnovo automatico.
- Nessun fatto «dominio» in `registro-fatti.json` (cercato con grep): la data non ha una casa, quindi nessun calendario può avvisare.
- `CHECKLIST-NICOLA.md` riga 30: Netsons non è leggibile da qui.

Il problema è in due parti. Primo, la data non è registrata. Secondo, non so se il rinnovo automatico è acceso. Da qui non posso saperlo.

Il lavoro: aprire la riga in un registro fornitori d'ufficio con venditore, data di scadenza, rinnovo automatico sì/no, costo e chi paga. Poi passarla a @scadenzario con un avviso 60 giorni prima. Lo stesso registro prenderà gli altri fornitori d'ufficio (Netsons, Resend, Vercel, Hetzner), oggi sparsi in più file.

Le cinque domande di CONTESTO_BUSINESS: non cambia l'abitudine di nessun negoziante e non tocca i paletti. Non aggiunge fatica a negozi o cittadini. Protegge l'incasso: senza dominio il sito non prende ordini. Il «primo incasso in 2-4 settimane» qui non si applica, è una protezione e non una funzione. Per questo la presento come lavoro d'ufficio e non di crescita.

## Cosa ho già fatto
Solo la ricerca e questo file. Non ho creato il registro fornitori: serve prima la data vera, e inventarla è peggio di non averla. Il registro lo apro appena Nicola mi dà i dati (verde, locale).

## Cosa serve da Nicola
Giallo. Titolo: «Controlla su Netsons quando scade il dominio e se il rinnovo è automatico».
Cosa cambia: oggi se il rinnovo manca, sito, caselle ed email si fermano insieme e nessuno lo vede arrivare. Dopo, la data è nel registro e @scadenzario avvisa 60 giorni prima.
Se va bene: mi scrivi in chat tre cose (data di scadenza, rinnovo automatico sì/no, costo annuo). Io apro il registro e passo la data a @scadenzario. Sono cinque minuti, senza accessi da condividere.

## Cosa non ho verificato
- La data di scadenza e il rinnovo automatico: Netsons non si vede da qui, e la consultazione pubblica del dominio dal server è bloccata (403 dal proxy).
- Il nome del venditore: nel vault compare Netsons, ma non ho una conferma che sia anche il registrar. Ipotesi.
- Non ho cercato se @scadenzario ha già una riga sul dominio: nel mio campo non l'ho trovata. Confidenza che non esista: circa 70%.
- Il foglio degli obiettivi è fermo al 1/9 (lo dice la scrivania): «protocollo attivo» va riconfermato. Non esiste ancora una cartella `consegne/amministrazione/`.
