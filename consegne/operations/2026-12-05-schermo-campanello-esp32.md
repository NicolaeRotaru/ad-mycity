---
tipo: proposta-costruzione
data: 2026-12-05 23:55
reparto: operations, con builder-automazioni
colore: 🔴 l'acquisto della scheda · 🟡 il codice del sito, in un ramo
---

# Lo schermo-campanello: fa solo quello che serve, per 10-20 euro

> **In due righe.** Al posto del tablet, una schedina con uno schermo a colori da 2,8 pollici, che costa 10-20 euro e consuma meno di 1 watt. Fa una cosa sola: suona e mostra gli ordini nuovi del negozio.

## In parole semplici

Il tablet usato fa mille cose, e ne serve una.
La versione minima è una scheda elettronica grande come un biglietto da visita, con lo schermo già montato.
La chiamano «Cheap Yellow Display», cioè «lo schermo giallo economico»: è una scheda diffusa e documentata.
Non ha browser, app, account o aggiornamenti: solo un piccolo programma scritto da noi.
Ogni 20 secondi chiede al sito se ci sono ordini nuovi per quel negozio. Se ce ne sono, suona e li mostra.

## Cosa cambia per te

- **Costa meno.** Circa 10 euro su AliExpress, con 2-3 settimane di attesa. Circa 20 euro su Amazon, in pochi giorni. In più servono un altoparlante da circa 2 euro e un caricatore USB, che il negozio di solito ha già.
- **Consuma poco.** Meno di 1 watt: acceso giorno e notte fa circa 3 euro di corrente l'anno.
- **Avvisa prima.** Il tablet aspetta la notifica del sito, che oggi parte ogni 5 minuti. La schedina chiede ogni 20 secondi. Conta, perché un ordine «Adesso» va confermato entro 10 minuti, altrimenti slitta alla fascia dopo.

Per esempio: sabato alle 10:12 un cliente ordina due pagnotte «Adesso». Entro 20 secondi la schedina suona e scrive: «Adesso · 2 articoli · 7,50 € · conferma entro le 10:22».

## Cosa devi fare

Tre scelte, poi parto. Sono nella carta 328.
- **Dove comprarla.** AliExpress a circa 10 euro e 3 settimane, oppure Amazon a circa 20 euro e pochi giorni. Consiglio Amazon: si prova prima.
- **Cosa mostra.** Consiglio niente nomi e niente indirizzi, solo ora, articoli, totale e scadenza. Se la schedina si perde, non escono dati dei clienti.
- **Il tasto «Conferma» sulla schedina.** Consiglio di no, per ora: si conferma dal telefono come oggi. Il tasto si aggiunge dopo, se serve.

## Cosa non ho verificato

- **Il consumo.** È una stima dai dati del chip, non l'ho misurato: nessuno ha pubblicato misure su questa scheda.
- **I prezzi di oggi.** Vengono da guide e annunci in dollari o di Amazon Germania, non da Amazon Italia.
- **Che il programma giri.** Non esiste ancora: si scrive dopo le tue scelte, e si prova solo con la scheda in mano.

---

## Cosa va costruito

1. **Una porta sul sito.** Risponde alla schedina con i soli ordini nuovi di quel negozio, senza nomi né indirizzi. La protegge una chiave segreta diversa per ogni negozio, scritta dentro la schedina. Si fa in un ramo del sito e la firmi tu prima che vada online.
2. **Il programma della schedina.** Circa 200 righe. Si carica una volta dal computer, con una pagina web che fa tutto da Chrome. Al primo avvio la schedina chiede il Wi-Fi del negozio dal telefono.
3. **Il collaudo.** Lo fa chi non l'ha costruito, con la scheda vera e un ordine di prova.

## Le prove che la danno per finita

| Cosa succede | Cosa deve fare la schedina |
|---|---|
| Nessun ordine nuovo | Scrive «Nessun ordine nuovo» e non suona |
| Arriva un ordine «Adesso» alle 10:12 | Entro 20 secondi suona e mostra ora, articoli, totale e «conferma entro le 10:22» |
| Nessuno tocca lo schermo dopo il suono | Suona di nuovo ogni 30 secondi, finché qualcuno tocca lo schermo |
| Il negozio conferma dal telefono | Al giro dopo l'ordine sparisce dallo schermo |
| Cade il Wi-Fi o il sito non risponde | Diventa rossa e scrive da quanti minuti è senza collegamento, così nessuno pensa «niente ordini» |
| La chiave è sbagliata | Scrive «Chiave non valida» e non riceve nessun dato |
| Qualunque risposta del sito | Non contiene mai nome, telefono o indirizzo del cliente: lo controlla una prova automatica |

## Dettagli tecnici

- **La scheda scelta (2026-12-06 00:20).** Nicola ha trovato su Amazon la Freenove ESP32 Display CYD 2,8" TN, con schermo ST7789 e presa USB-C, a 17,95 €. È il modello FNK0103. Freenove dice che l'altoparlante non è incluso: consiglia 8 Ω e 1 W, con presa PH1.25. Il piedino dell'altoparlante va letto nella tabella di Freenove: può non essere il 26 della scheda generica.

- Scheda: ESP32-2432S028R, schermo 2,8" 240×320 con tocco resistivo, uscita per altoparlante e LED a colori. Due revisioni di schermo, ILI9341 e ST7789: il programma le deve gestire entrambe.
- Porta del sito: una rotta `GET` nuova sotto `app/api/`, letta con la chiave del server e filtrata per negozio. La chiave della schedina può essere una firma del codice del negozio (HMAC), così il database non cambia. Serve un segreto nuovo nelle variabili di Vercel, che metti tu.
- Programma: Arduino con WiFiManager per il Wi-Fi e una richiesta HTTPS ogni 20 secondi. Si carica con ESP Web Tools da una pagina in Chrome.
- Oggi: la notifica parte da `/api/cron/send-push`, programmato ogni 5 minuti in `vercel.json`. La regola dei 10 minuti per gli ordini «Adesso» sta in `lib/ordini/veloce-non-confermata.ts`.
- Le cinque domande di `CONTESTO_BUSINESS.md`. ① Abitudine: il negoziante vede l'ordine senza prendere il telefono. ② Il negozio: Pane Quotidiano, che non perde gli ordini «Adesso». ③ Paletti: nessuna app da imparare, la si attacca alla presa. ④ Fatica: nessuna in più. ⑤ Cassa: ogni ordine «Adesso» confermato in tempo resta nella sua fascia.
- Corrente: 5 V per 100-150 mA fa 0,5-0,75 W. A 30 centesimi al kWh, 1 W acceso tutto l'anno fa circa 2,6 euro.

Fonti:
- [Maker Advisor, prezzo su Amazon.de](https://makeradvisor.com/tools/cyd-cheap-yellow-display-esp32-2432s028r/)
- [atomic14, specifiche e prezzo tipico](https://www.atomic14.com/esp32/boards/esp32-2432s028r/)
- [witnessmenow, la comunità della scheda](https://github.com/witnessmenow/ESP32-Cheap-Yellow-Display)
- [eBay, annuncio della scheda](https://www.ebay.com/itm/820214550356)
- [JLCPCB, consumi dell'ESP32](https://jlcpcb.com/blog/esp32-power-consumption-explained)
- [Espressif, consumi in Wi-Fi](https://docs.espressif.com/projects/esp-idf/en/v5.4/esp32/api-guides/low-power-mode/low-power-mode-wifi.html)
