---
data: 2026-12-11 17:19
chi: enterprise-risk
---

# Il registro dei rischi è fermo ad agosto e non sa chi consegna se Nicola si ferma

## In parole semplici
Il registro dei rischi è la lista delle cose che possono fermare MyCity, con chi le controlla.
È fermo al 22/8/2026: 111 giorni fa.
Da allora Nicola ha preso tre decisioni che il registro non conosce.
La più seria: oggi consegna solo Nicola, senza polizza infortuni, per una sua scelta del 1/11.
Se domattina Nicola cade in bici, nessun altro può consegnare quel giorno.
Il sostituto, infatti, deve avere la posizione INAIL prima della prima consegna.
Detto in un altro modo: oggi il piano di riserva esiste sulla carta, ma non è pronto a partire.

## Il lavoro trovato (con la prova)
Lavoro: aggiornare il registro dei rischi con le decisioni prese dopo agosto, e preparare la riserva per le consegne.

Le prove:
1. Registro fermo da 111 giorni. Il campo `aggiornato` vale `2026-08-22 12:00`. Fonte: `MyCity-Vault/05-Soldi-Rischi/REGISTRO-RISCHI.json`. Oggi è l'11/12.
2. Una riga contraddice una regola firmata. Il rischio B1 dice «soglia ordini/giorno oltre cui si assume». Ma dal 28/11 MyCity non avrà mai dipendenti. Fonti: REGISTRO-RISCHI.json, rischio B1, campo `mitigazione`; `registro-fatti.json`, fatto `strategia.zero-dipendenti`.
3. Due rischi accettati da Nicola non sono nel registro. Il 1/11 Nicola ha scelto: polizza infortuni e responsabilità civile della bici DOPO il lancio. Fonte: `registro-fatti.json`, fatto `rischi.scelti-al-lancio`. Il registro ha 14 righe (N1-N7, B1-B7) e nessuna parla di polizze.
4. La riserva non è pronta. Se Nicola non può consegnare, consegna un familiare o un fattorino, con posizione INAIL prima della prima consegna. Fonte: `registro-fatti.json`, fatti `consegna.capienza` e `logistica.fattorino-esterno`. Non ho trovato nel vault nessun sostituto con l'INAIL già aperto (ipotesi: va verificato con Nicola).
5. La consegna ha un carico possibile alto. Nicola copre 7 fasce al giorno, tutti i giorni, fino a 5 ordini per fascia. Quindi fino a 35 consegne al giorno, tutte su una persona. Fonte: fatto `consegna.capienza`. È la capienza, non il volume vero: il volume vero non l'ho letto (vedi sotto).

Perché sposta il mio numero: il mio obiettivo è «mappa rischi completata» (OKR-Squadra.md:175). Una mappa con una riga contraddittoria e due rischi mancanti non è completa.

Le cinque domande, con onestà:
- Abitudine che cambia: nessuna per cliente o negozio. È lavoro interno.
- Negozio che incassa il primo mese: sì, indirettamente. Se le consegne si fermano un giorno, il negozio non incassa quel giorno.
- Paletti rotti: nessuno.
- Fatica in più: zero per negozio e cittadino. Per Nicola, una decisione sola.
- In cassa entro 2-4 settimane: no come guadagno. Protegge la cassa che arriva col lancio.
Passa come protezione del lancio, non come crescita.

Non duplico il collega broker: lui oggi prepara il preventivo per la responsabilità civile (`consegne/broker-assicurativo/2026-12-11-primo-lavoro-trovato.md`). Io tengo il quadro e la riserva.

## Cosa ho già fatto (verde)
Ho scritto la modifica proposta al registro. Non l'ho applicata: il registro è di Nicola.

Proposta 1, riga B1 (correggere la contraddizione).
- `mitigazione` oggi: «fase fondatore-rider come validazione temporanea; soglia ordini/giorno oltre cui si assume».
- `mitigazione` proposta: «fase fondatore-rider come validazione temporanea; oltre una soglia di ordini al giorno le consegne passano a un'azienda partner, senza dipendenti (strategia.zero-dipendenti); un sostituto con INAIL già aperto è pronto prima del lancio».
- Decisione: TRATTA. Confidenza 85%: i fatti sono scritti, manca solo il nome del sostituto.

Proposta 2, riga nuova B8.
- `rischio`: «Infortunio di chi consegna, senza polizza infortuni né responsabilità civile della bici».
- `categoria`: business. `gravita`: alta. `owner`: @AD + @rider-fleet + @broker-assicurativo.
- Probabilità: MEDIA. È un benchmark generico delle consegne in bici in città, non un dato MyCity: MyCity ha zero storico sinistri.
- Impatto: ALTO. Si fermano le consegne, e Nicola è anche chi decide tutto.
- Decisione: TOLLERA fino alla prima consegna vera (scelta di Nicola del 1/11). Poi TRASFERISCI.
- `sentinella`: «Prima consegna vera a un cliente reale, oppure più di 5 consegne in un giorno».
- `nota_revisione`: «Scelta firmata, non dimenticanza (rischi.scelti-al-lancio). Si ripropone all'arrivo degli ordini.»

Proposta 3, campo `aggiornato`: la data del giorno in cui Nicola approva.

La prima ora, se Nicola si fa male in consegna:
1. Si avvisa il cliente e il negozio dell'ordine in corso (mani: notifiche già nel sito).
2. Gli ordini delle fasce successive si sospendono dal pannello (capienza a 0).
3. Consegna il sostituto, solo se ha già l'INAIL aperto. Altrimenti gli ordini restano sospesi.
4. Chi paga il danno a terzi: oggi nessuna polizza. Paga MyCity, cioè Nicola.

## Cosa serve da Nicola (giallo)
Titolo: Scegli chi consegna al posto tuo se ti fermi, e aprigli l'INAIL prima del lancio.
Cosa cambia: se ti fermi un giorno, le consegne del negozio continuano invece di bloccarsi. Oggi su 7 fasce al giorno consegni solo tu.
Se va bene: aggiorno il registro dei rischi con le tre proposte sopra, e il collega rider-fleet prepara la checklist di sicurezza per il sostituto.

Seconda cosa, più piccola: approva o correggi le tre modifiche al registro. Le applica l'AD.

## Cosa non ho verificato
- Il volume vero delle consegne: non ho il database. La domanda che servirebbe è un'ipotesi:
  `SELECT date_trunc('day', created_at) AS giorno, count(*) FROM orders WHERE status = 'delivered' GROUP BY 1 ORDER BY 1 DESC LIMIT 30;`
  I nomi della tabella e della colonna non li ho controllati nello schema.
- Se un familiare o un fattorino ha già l'INAIL aperto: non l'ho trovato nel vault, ma potrebbe esistere fuori.
- La data del lancio: in AZIONI-IN-ATTESA c'è la domanda «Qual è la data nuova del lancio?» (riga 564), senza risposta letta da me.
- Nessun premio, nessun costo in euro: senza un preventivo vero del broker non ne scrivo.
- Non ho letto le righe N1-N7 una per una: potrebbero avere altre note superate.
