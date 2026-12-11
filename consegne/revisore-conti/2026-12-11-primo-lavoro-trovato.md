---
data: 2026-12-11 17:22
chi: revisore-conti
colore: verde
esito: niente lavoro che porti incassi oggi
---

# Revisore dei conti: il primo lavoro cercato da solo

## In parole semplici
Il revisore dei conti controlla un bilancio prima che qualcuno lo firmi.
Oggi MyCity non ha un bilancio da controllare.
Il motivo è una scelta di Nicola dell'11/12 verso le 00:10, la «strada B».
Finché non c'è la partita IVA, MyCity non incassa niente: niente canoni e niente 10%.
Quindi non ho trovato un lavoro mio che porti soldi in cassa fra 2 e 4 settimane.
La mia risposta è «niente», e sotto c'è la prova coi numeri.

## Il lavoro trovato
**Niente di utile adesso.** Ecco le quattro prove, ognuna con la sua fonte.

1. **Non c'è un soggetto da revisionare.** MyCity non ha partita IVA e non è una società.
   Fonte: registro-fatti.json, fatto fiscale.partita-iva («Finché non apre la partita IVA, MyCity non prende soldi veri»).
2. **I ricavi sono zero per scelta, non per caso.** Niente canoni e niente trattenuta del 10%.
   Fonte: LAVORO-APERTO.md riga 33 e registro-fatti.json, fatto pricing.commissione («SOSPESO dall'11/12/2026»).
3. **Gli ordini veri sono pochissimi e non ancora pagati.** I 5 ordini aperti di Pane Quotidiano sono tutti in contanti e nessuno è consegnato.
   Fonte: STATO.md riga 25. LAVORO-APERTO.md riga 33 ne conta 6, tutti dallo stesso compratore: Nicola deve ancora dire se sono prove.
4. **La revisione obbligatoria è lontanissima.** La legge la chiede alle società a responsabilità limitata (art. 2477 del codice civile).
   Scatta solo sopra soglie di milioni di euro di attivo o di ricavi, oppure con 20 dipendenti, per due anni di fila.
   MyCity oggi non è una società, e il suo fatturato è zero.

**Un segnale che ho visto, ma che non è mio.** Il codice del sito trattiene ancora il 10%.
Lo dice la riga 156 di lib/constants.ts nel sito: MARKETPLACE_FEE_BPS = 1000, cioè 10 euro ogni 100.
È già scritto in LAVORO-APERTO.md riga 33 come lavoro aperto per i tecnici, prima di accendere la carta.
Non lo duplico.

**Una proposta piccola sul mio obiettivo.** Il foglio degli obiettivi mi dà «bilancio pronto per revisione».
Fonte: OKR-Squadra.md riga 218. Il foglio è fermo dal 1/9, lo dice la mia scrivania.
Consiglio di mettere questo obiettivo in pausa fino al giorno in cui la partita IVA è aperta.
Così il revisore non consuma lavoro su un bilancio che non esiste.

## Cosa ho già fatto
- Ho letto la mia scrivania, il registro dei fatti, LAVORO-APERTO, STATO e il codice del sito, solo in lettura.
- Ho controllato nel codice la percentuale ancora accesa (lib/constants.ts:156 e lib/stripe/client.ts:487-500).
- Non ho scritto nient'altro: né coda azioni, né memoria, né database.

## Cosa serve da Nicola
Niente adesso. Quando apri la partita IVA, il revisore riparte da tre cose.
- Fissare la soglia di errore che conta, calcolata sui primi incassi veri.
- Controllare che ogni incasso del sito corrisponda a un movimento vero di Stripe o della banca.
- Tenere da parte gli ordini di prova, così non gonfiano i numeri.
  La domanda al database che servirebbe è in fondo, fra i dettagli tecnici. È un'ipotesi: non l'ho eseguita.

## Cosa non ho verificato
- Non ho letto il database: il numero degli ordini viene da STATO e LAVORO-APERTO, non da una query mia.
- La differenza fra 5 e 6 ordini di Pane Quotidiano non l'ho riconciliata.
- Le soglie esatte dell'art. 2477 non le ho ricontrollate sul testo di legge di oggi.
  Il ragionamento non cambia: MyCity non è una società, quindi la regola oggi non si applica.
- Non so se SDG abbia una partita IVA sua: è la domanda ② di LAVORO-APERTO riga 33.
- Confidenza sulla risposta «niente»: 90%.

---
Dettagli tecnici: fonti lette — MyCity-Vault/90-Memoria-AI/registro-fatti.json (fiscale.partita-iva, pricing.commissione), MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:33, MyCity-Vault/90-Memoria-AI/STATO.md:25, MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:218, /home/user/mycity/lib/constants.ts:156 (commit 4234c20 del 2026-12-11 08:57 UTC).
Domanda al database (ipotesi, non eseguita; nomi delle colonne da verificare sullo schema vero): `SELECT buyer_id, count(*), sum(total_cents) FROM orders GROUP BY buyer_id ORDER BY 2 DESC;`
