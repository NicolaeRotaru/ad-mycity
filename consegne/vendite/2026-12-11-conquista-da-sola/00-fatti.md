---
tipo: fatti
data: 2026-12-11 17:05
fonte: AD digitale — database del marketplace letto in sola lettura alle 17:02 dell'11/12/2026; codice del sito (repository mycity, commit 4234c20); fatti del giro precedente in consegne/vendite/2026-12-11-conquista-negozi/00-fatti-di-oggi.md (PR #1367, ancora da unire)
---

# I fatti su cui lavora la squadra, per la domanda «senza che nessuno faccia niente»

Questa pagina raccoglie quello che l'AD ha controllato da solo prima di dare il lavoro ai senior. Serve a dire, con le prove, quali passi della conquista la macchina può fare da sola e quali no.

## Il database alle 17:02 (sola lettura)
- Profili venditore: 14. Approvati: 3 (Pane Quotidiano, SDG interno, una prova).
- Le altre 11 attività sono iscritte fra il 27/11 e il 3/12, tutte con 0 prodotti e non approvate.
- Prodotti in tutto il sito: 8, tutti «available» (in vendita). 5 sono di Pane Quotidiano, 3 di SDG.
- I 4 alimentari a un passo: Frolla Couture (f84ba26a, approvazione «pending» dal 3/12), Torrefazione Pelizzeni (88469da0), La forneria (3fbd9e3c), Te La Do Io La Merenda (bdc183ed). Gli ultimi tre hanno il preventivo aperto. Il profilo 31bb7d25 sembra un doppione della torrefazione.
- Rispetto alle 14:35 di oggi non è cambiato niente.

## Il codice del sito (mycity a 4234c20)
- **Il pannello del negozio si apre solo se l'amministratore ha approvato il negozio.** `app/seller/layout.tsx:57-58`: `allowed = (isSeller && isApproved) || isAdmin`.
- **Accettare il preventivo non approva il negozio.** Il titolare apre il link `/preventivo/<codice>`, tocca «Confermo», e il sito lo porta alla pagina dell'abbonamento. La dashboard gli direbbe solo «in attesa di approvazione» (`app/api/preventivo/[codice]/accetta/route.ts:175`). Frolla Couture è proprio in questo punto dal 3/12.
- **Le schede dalle foto esistono.** Il negozio approvato manda le foto da «Manda le foto» (`app/seller/products/dalle-foto/page.tsx`). La macchina scrive le schede (`app/api/agenzia/schede-dalle-foto/route.ts`). Nicola le approva in Admin prima che vadano in vetrina.
- **Nicola vede già i negozi da riempire.** `app/api/admin/prodotti-da-inserire/route.ts`: elenca i negozi col preventivo accettato, l'appuntamento e quanti prodotti sono già in vetrina.
- **Nel sito non esiste un promemoria automatico al negozio iscritto con 0 prodotti.** Fra i lavori a orario (`app/api/cron/`) ci sono carrelli abbandonati, email, notifiche, pagamenti: nessuno scrive al negozio fermo. (Ricerca nel codice dell'AD: è un'assenza trovata con grep, da confermare con uno sviluppatore prima di costruire.)
- **Il canale email verso i negozi è attivo** (Resend, `cervello/azioni.md` riga 14). Scrivere a un negozio vero resta un'azione rossa: parte solo con la firma di Nicola.

## Le regole che decidono la risposta
- Scrivere a negozi o clienti reali è rosso: la macchina prepara, Nicola firma (CLAUDE.md, regola d'oro).
- Prezzo e allergeni li conferma sempre il negoziante (registro: `negozi.prima-ondata`). Per gli alimenti la responsabilità delle informazioni è sua.
- Nicola e la macchina non vanno nei negozi a vendere: si passa da agenti, associazioni, fornitori (registro: `strategia.negozi-tramite-altri`).
- Per ora entrano solo alimentari (registro: `negozi.ingresso`).
- Pane Quotidiano è in attesa concordata fino all'1/1/2027: non si tocca (registro: `negozi.attesa-concordata`).
