---
data: 2026-12-11 17:05
autore: AD, con gestione-obiezioni e negoziatore
compito: Nicola dall'Ufficio, 11/12/2026 16:58 — «riesci a farlo tu?»
---

# Le tre cose che toccano a Nicola: cosa posso fare io e cosa no

## In parole semplici
Nicola ha chiesto se le tre cose rimaste a lui le posso fare io.
La risposta è no, per tutte e tre: ognuna parla a una persona vera o promette qualcosa a nome di MyCity.
Ma posso ridurle a un minuto ciascuna. Qui sotto c'è il lavoro fatto per arrivarci.
Esempio: Frolla Couture aspetta l'approvazione dal 3 dicembre. Ho controllato che il tuo clic su «Approva» passa senza partita IVA né IBAN.

## Cosa cambia per te
Invece di tre lavori hai tre sì da dare: un clic, un copia-incolla, una risposta in chat.

## Cosa devi fare
- Approvare Frolla Couture: un clic nella pagina admin, strada esatta qui sotto.
- Incollare agli agenti il testo pronto della carta 340.
- Dire sì o no alle due risposte raccomandate della carta 341.

## Cosa non ho verificato
- Non ho premuto «Approva»: la macchina legge il database e basta.
- Non so se la visita a Frolla Couture del 5/12 alle 10 c'è stata.
- Le frasi dei fogli 06 e 07 non sono state rilette dal legale né dal commercialista.

## 1. Approvare Frolla Couture

**Perché non posso farlo io.** Approvare scrive nel database del sito vero. E manda al negozio l'avviso «Il tuo negozio è stato approvato». È una scrittura in produzione e un messaggio a un negozio vero: tocca a te.

**Cosa ho controllato io, così il tuo clic funziona al primo colpo.**
- Database letto l'11/12 alle 17:00: la richiesta è ancora «in attesa». È partita il 3/12 alle 12:50, ora di Piacenza: 8 giorni.
- Prodotti online del negozio: 0.
- Nel codice del sito l'approvazione di un negozio non chiede né partita IVA né IBAN. L'unico blocco è l'età: se la data di nascita dice meno di 18 anni, il sito rifiuta. Qui la data di nascita è vuota, e una data vuota non blocca.
- La card 320 chiedeva proprio questo («non so se servono partita IVA e IBAN»): la risposta è no.

**La strada, un minuto.** Pannello del sito → Admin → Utenti → filtro «In attesa» → «Esamina» sulla riga di Frolla Couture → «Approva».

## 2. Il ripasso degli agenti dal 15 al 17 dicembre

**Perché non posso farlo io.** Il messaggio va nel vostro canale con gli agenti. Da questa sessione non ho nessun canale verso di loro. E scrivere a persone vere a nome tuo è rosso.

**Cosa ho fatto io.** Il testo è già pronto e completo nella carta 340: lo copi così com'è. Allega la pagina delle obiezioni, il foglio 04. Allega anche le frasi del Natale, il foglio 02. Se approvi prima Frolla Couture, la frase «se è già approvata» diventa vera.

## 3. Le due domande sulla partita IVA (carta 341)

**Perché non posso farlo io.** Sono due promesse fatte a nome di MyCity ai negozianti. Una tocca la legge, l'altra i soldi futuri. Le decidi tu.

**Cosa ho fatto io.** Due senior hanno scritto una risposta raccomandata per ciascuna. Tu dici sì o no.
- Domanda 1, «siete in regola senza partita IVA?»: foglio `06-frase-partita-iva.md` (gestione-obiezioni).
- Domanda 2, «il mese gratis conta da oggi o dalla partita IVA?»: foglio `07-mese-gratis.md` (negoziatore).

**Le due raccomandazioni in breve.**
- Domanda 1. L'agente non dice mai «siamo in regola»: può dirlo solo un commercialista. Dice: «Oggi a lei MyCity non chiede un euro e non trattiene niente: i soldi dei suoi ordini le arrivano interi. Prima di chiederle qualsiasi pagamento apriremo la partita IVA. E lei lo saprà per scritto almeno 30 giorni prima.»
- Domanda 2. Il mese gratis conta da oggi. Esempio: abbonamento il 15/12/2026, mese gratis fino al 14/1/2027. Dopo non paga finché non riceve l'avviso scritto, 30 giorni prima.
- Le due risposte hanno un pezzo nuovo in comune: l'avviso scritto 30 giorni prima di chiedere soldi. Trenta giorni sono già il preavviso della disdetta. Se dici sì, cambia un fatto: oggi il registro dice che il 10% riparte il giorno della partita IVA. Lo registro solo dopo il tuo sì.

## Dettagli tecnici
- Database (SELECT, sola lettura) 2026-12-11 17:00: `profiles` id `f84ba26a` role seller, `approval_status = pending`, `approval_requested_at` 2026-12-03 11:50 UTC, `legal_birth_date` vuota, prodotti 0. Gli altri tre alimentari (`88469da0`, `3fbd9e3c`, `bdc183ed`) e il doppione `31bb7d25`: `approval_status` vuoto, prodotti 0.
- Codice del sito (mycity a 4234c20): `app/api/admin/users/[id]/moderate/route.ts:81-85` (approva = scrive `approval_status`, `is_approved`, `approved_at`), `:52` (avviso al negozio), `:292-297` (unico blocco: minore età); `lib/maggiore-eta.ts:110` (data vuota = «mancante», non «minorenne»); `app/admin/users/page.tsx:998` («Esamina») e `:1509` («Approva», nessuna condizione per i negozi).
- Carte citate, nessuna nuova: #320 (approvazione), #340 e #341 (nella PR ad-mycity#1367, ancora da unire), #330 (commercialista).
