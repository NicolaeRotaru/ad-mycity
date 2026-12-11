---
data: 2026-12-11 12:14
reparto: copy
autore: ai-copywriter
tipo: consegna
base-codice: mycity main 4234c20 (sola lettura)
---

> **Controllo dell'AD, 2026-12-11 12:15.** «5 km» è vero: `lib/constants.ts:67` (`RAGGIO_CONSEGNA_KM = 5`). Il cliente sceglie la fascia di consegna al pagamento: `app/checkout/page.tsx:39` (`DeliverySlotPicker`); meglio scrivere «nella fascia che scegli» che «all'ora che scegli». Il testo del prezzo per i negozi esiste: `app/seller/earnings/commissione.ts:128` (`FRASE_PREZZO_NEGOZI`). Più venduti e Piccoli prezzi sono davvero pagine «use client» senza layout (`app/piu-venduti/page.tsx:1`, `app/piccoli-prezzi/page.tsx:1`).

# Titoli e descrizioni delle pagine fisse (11/12/2026 12:14)

## In parole semplici
Quando cerchi MyCity sui motori di ricerca, ogni pagina mostra un titolo e due righe di descrizione. Ho riletto quelle di 21 pagine fisse e ne propongo di nuove: più corte del limite, con «Piacenza», senza promesse che il sito non mantiene.

## Cosa cambia per te
Nulla finché non approvi. Se approvi, chi ha il codice incolla i testi: sui motori le pagine diventano più chiare e diverse una dall'altra. Oggi tre pagine hanno solo il titolo (categorie, novità, promozioni) e due non hanno né titolo né descrizione (più venduti, piccoli prezzi).

## Cosa devi fare
Dare il via alla card gialla in fondo (testo completo). Se non vuoi i testi proposti per Più venduti, Novità, Promozioni, Piccoli prezzi, dimmelo: lì c'è un'ipotesi (vedi sotto).

## Cosa non ho verificato
- Non ho letto il database né aperto il sito dal vivo: i testi «oggi» sono quelli scritti nel codice. Titolo e descrizione di Home, Vicino a te, Come funziona, Vendi si compongono con frasi da `lib/` (consegna, reso, prezzo): le ho lette in parte, quindi per Vendi non uso il testo del prezzo (non ho trovato la frase `FRASE_PREZZO_NEGOZI`).
- IPOTESI: che «Più venduti» ordini davvero per vendite, che «Novità» mostri gli ultimi arrivi e che «Promozioni» mostri prodotti in offerta. Ho scritto i testi in modo prudente ma non ho aperto il codice di quelle pagine fino in fondo.
- «5 km» in Vicino a te viene da `CONFINE_DELLA_ZONA` (`RAGGIO_CONSEGNA_KM`): non ho letto il valore. Se cambia, cambia il testo: meglio comporlo con la costante come fa il codice oggi.
- Nessuna pagina del mio elenco è chiusa ai motori (nessun noindex trovato in layout o page). Non ho controllato robots.ts.
- Non esiste un modello «%s | …» in `app/layout.tsx` (nessuna riga `template`): ogni pagina scrive a mano il suo «· MyCity». Per questo i titoli nuovi sono completi.

## Pagina per pagina
Formato: oggi → proposta. Tra parentesi i caratteri contati con comando.

### Home
- Proposta titolo (52): MyCity Piacenza: negozi della tua città, a casa tua
- Proposta descrizione (135): Compra online dai negozi di Piacenza. Consegna a casa, all'ora che scegli, e paghi alla consegna. Scopri prodotti e negozi vicino a te.

### Chi siamo
- Proposta titolo (48): Chi siamo · MyCity, i negozi di Piacenza online
- Proposta descrizione (122): MyCity porta online i negozi di Piacenza: scegli dai commercianti della tua città e ricevi a casa all'ora che preferisci.

### Come funziona
- Proposta titolo (51): Come funziona MyCity: ordina dai negozi di Piacenza
- Proposta descrizione (140): Scegli dai negozi locali, ordini e paghi alla consegna. Reso entro 14 giorni, esclusi i prodotti freschi, deperibili o fatti su ordinazione.

### FAQ
- Proposta titolo (48): Domande frequenti su ordini e consegne · MyCity
- Proposta descrizione (135): Risposte su ordini, pagamenti, consegne e resi di MyCity a Piacenza, e su come aprire il tuo negozio. Trova subito quello che ti serve.

### Assistenza
- Proposta titolo (49): Centro assistenza MyCity: aiuto per i tuoi ordini
- Proposta descrizione (137): Guide e contatti per ordini e pagamenti, spedizioni, resi e rimborsi su MyCity. Trova la risposta o scrivici: ti aiutiamo noi a Piacenza.

### Categorie
- Proposta titolo (37): Tutte le categorie · MyCity Piacenza
- Proposta descrizione (140): Sfoglia le categorie dei negozi di Piacenza su MyCity e trova quello che cerchi. Consegna a casa, all'ora che scegli, e paghi alla consegna.

### Vicino a te
- Proposta titolo (50): Negozi e prodotti vicino a te a Piacenza · MyCity
- Proposta descrizione (143): Trova negozi e prodotti vicino a te a Piacenza. Consegna fino a 5 km dal negozio, all'ora che scegli. Scopri cosa puoi comprare nella tua zona.

### Novita
- Proposta titolo (40): Novità dai negozi di Piacenza · MyCity
- Proposta descrizione (139): Gli ultimi prodotti arrivati dai negozi di Piacenza su MyCity. Guarda cosa c'è di nuovo, ordina online e ricevi a casa all'ora che scegli.

### Piu venduti
- Proposta titolo (44): I prodotti più venduti a Piacenza · MyCity
- Proposta descrizione (142): I prodotti più acquistati dai negozi di Piacenza su MyCity. Guarda cosa scelgono gli altri, ordina online e ricevi a casa all'ora che scegli.

### Piccoli prezzi
- Proposta titolo (47): Piccoli prezzi dai negozi di Piacenza · MyCity
- Proposta descrizione (129): Prodotti a piccolo prezzo dai negozi di Piacenza su MyCity. Ordina online, ricevi a casa all'ora che scegli e paga alla consegna.

### Promozioni
- Proposta titolo (43): Promozioni dai negozi di Piacenza · MyCity
- Proposta descrizione (139): Le offerte dei negozi di Piacenza su MyCity: prodotti da ordinare online, con consegna a casa all'ora che scegli e pagamento alla consegna.

### Regali
- Proposta titolo (44): Idee regalo dai negozi di Piacenza · MyCity
- Proposta descrizione (123): Una selezione di idee regalo dai negozi di Piacenza. Ordina online, ricevi a casa all'ora che scegli e paghi alla consegna.

### Vendi
- Proposta titolo (47): Vendi su MyCity: apri il tuo negozio a Piacenza
- Proposta descrizione (134): Porta il tuo negozio online su MyCity e vendi ai clienti di Piacenza. Consegna locale e pagamento alla consegna. Scopri come iniziare.

### Fattorini
- Proposta titolo (45): Consegnare con MyCity a Piacenza · Fattorini
- Proposta descrizione (123): Per ora cerchiamo i fattorini di persona, a Piacenza. Se ti interessa consegnare con MyCity, scrivici e ti rispondiamo noi.

### Lavora con noi
- Proposta titolo (33): Lavora con noi · MyCity Piacenza
- Proposta descrizione (133): Porta il tuo negozio su MyCity o scrivici se vuoi dare una mano a costruire il commercio di quartiere a Piacenza. Raccontaci chi sei.

### Spedizioni
- Proposta titolo (42): Spedizioni e consegne a Piacenza · MyCity
- Proposta descrizione (136): Come consegniamo i prodotti dei negozi di Piacenza: modalità di consegna, zona servita e come scegliere l'ora. Leggi prima di ordinare.

### Resi
- Proposta titolo (34): Resi e rimborsi · MyCity Piacenza
- Proposta descrizione (120): Come rendere un prodotto su MyCity. Reso entro 14 giorni, esclusi i prodotti freschi, deperibili o fatti su ordinazione.

### Contatti
- Proposta titolo (47): Contatti · Scrivi al team di MyCity a Piacenza
- Proposta descrizione (124): Hai bisogno di aiuto con un ordine o un account? Scrivi al team di MyCity, o chiedi come vendere i tuoi prodotti a Piacenza.

### Eventi
- Proposta titolo (45): Eventi a Piacenza dei negozi locali · MyCity
- Proposta descrizione (141): Scopri eventi e iniziative dei negozi di Piacenza su MyCity: offerte, novità e appuntamenti della tua città. Guarda cosa c'è in programma.

### Negozio del mese
- Proposta titolo (37): Negozio del mese a Piacenza · MyCity
- Proposta descrizione (140): Scopri il negozio del mese su MyCity: il venditore di Piacenza che la community ha votato. Vota il tuo preferito e sostieni i negozi locali.

Oggi (titolo → descrizione), con il perché della modifica:
- Home: titolo «MyCity Piacenza — Marketplace dei negozi della tua città» (59) ok; descrizione da `DESCRIZIONE_DEL_SITO`, 99 caratteri (con la costante di oggi). Perché: allungata a 135 e con invito a scoprire.
- Chi siamo: «Chi siamo · MyCity» (19); descrizione ok ma senza «Piacenza» (121). Perché: titolo dice di cosa si parla.
- Come funziona: «Come funziona · MyCity» (22). Descrizione già corretta sul reso (usa `FRASE_RESO`); la proposta la lascia uguale.
- FAQ: «Domande frequenti (FAQ) · MyCity» (33); descrizione 108 (corta). Perché: aggiunta «a Piacenza».
- Assistenza: «Centro assistenza · MyCity»; descrizione 65 (troppo corta, senza Piacenza).
- Categorie, Novità, Promozioni: solo titolo, descrizione MANCA (i motori ne inventano una). Più venduti e Piccoli prezzi: né titolo né descrizione (prendono quelli della Home, quindi tre pagine con lo stesso titolo; sono pagine client senza layout: serve un layout.tsx nuovo).
- Vicino a te, Vendi, Contatti, Eventi, Negozio del mese: titoli di oggi: tutti entro 60 (Vicino a te 54, Vendi 60, Contatti 47, Eventi 60, Negozio del mese 54) — «Il migliore di Piacenza» è un superlativo non provato: tolto.
- Regali, Fattorini, Lavora con noi, Spedizioni, Resi: descrizione di oggi sotto 120 caratteri o senza Piacenza; Spedizioni dice «Tempi, costi e modalità» ma non elenco tempi: non li prometto.
- Categoria (modello): oggi «{Nome} a Piacenza — Compra online dai negozi locali · MyCity» (fisso 54 caratteri più il nome: sfora 60 con nomi oltre 6 lettere). Proposta: {Nome} a Piacenza: compra dai negozi locali · MyCity (44 più il nome: sfora 60 con nomi oltre 16 lettere; verificare se il codice li accorcia, non l'ho controllato).

## Dettagli tecnici (file:riga, repo mycity main 4234c20)
- app/layout.tsx:139-142 (titolo e descrizione base), :165-176 (OG), :219 (JSON-LD); nessun `template`.
- app/page.tsx:155 (solo canonical, eredita il layout).
- about/page.tsx:12-18 · come-funziona/page.tsx:8-21 · faq/layout.tsx:3-19 · help/page.tsx:8-14 · categorie/layout.tsx:6 · near/layout.tsx:10-26 · novita/layout.tsx:6 · promozioni/layout.tsx:6 · regali/page.tsx:4-6 · sell/layout.tsx:5-23 · fattorini/page.tsx:14-16 · lavora-con-noi/page.tsx:9-15 · shipping/page.tsx:21-27 · returns/page.tsx:5-11 · contact/layout.tsx:3-19 · events/layout.tsx:3-19 · shop-of-month/layout.tsx:3-19.
- category/[slug]/layout.tsx:78-105 (generateMetadata; noindex solo se categoria vuota o inesistente :82, :104).
- piu-venduti/page.tsx e piccoli-prezzi/page.tsx: nessun metadata, 'use client' (riga 1). Frasi usate: lib/promessa-consegna.ts:63, lib/promesse-pubbliche.ts:349-350, lib/ordini/zona-di-consegna.ts:13-14.
- Conteggio: `${#stringa}` in bash (caratteri, non byte).

## Card gialla
**Titolo:** Metti i nuovi titoli e descrizioni sulle pagine fisse del sito
**Cosa cambia:** su 21 pagine fisse di Piacenza i motori mostreranno titolo e descrizione nuovi (titolo max 60, descrizione 120-155 caratteri); si aggiungono i metadati che mancano a Categorie, Novità, Promozioni, Più venduti, Piccoli prezzi. Testi in questo file. Branch sul repo, nessun deploy.
**Se va bene:** dopo l'approvazione e il deploy decisi da Nicola, si controlla in Search Console dopo 2-4 settimane se le impressioni e i clic crescono.
