---
tipo: scheda-acquisto
data: 2026-12-05 23:50
reparto: operations
colore: 🔴 (si spendono soldi veri: decide Nicola)
---

# Lo schermo per vedere gli ordini in negozio, sotto i 50 euro

> **In due righe.** Lo schermo giusto è un tablet Samsung usato, il Galaxy Tab A da 8 pollici del 2019. Costa meno di 50 euro solo comprato in zona, senza spedizione.

## In parole semplici

Nicola vuole uno schermo sul banco del negozio che mostri gli ordini appena arrivano, e che costi meno di 50 euro.
La scelta è un tablet Samsung usato: il Galaxy Tab A da 8 pollici del 2019.
Usato costa circa 48-64 euro spedizione esclusa, quindi sotto i 50 ci si sta solo comprandolo in zona, senza spedizione, o trattando.
Nuovo, nessun tablet con Google Play scende sotto i 50 euro: il più economico affidabile trovato parte da circa 90 euro.

## Cosa cambia per te

Il negoziante vede l'ordine sul banco, e il telefono resta suo.
Per esempio: sabato alle 10:12 un cliente ordina due pagnotte. Il tablet accanto alla cassa suona e mostra l'ordine, e il fornaio non deve prendere in mano il telefono.
Il tablet resta sempre acceso e attaccato alla corrente, con la pagina degli ordini aperta.
Quando arriva un ordine, il sito manda l'avviso e il tablet suona.
Lo stesso tablet servirà anche per l'app del negozio che suona, quando la costruiremo: gira su Android.

## Cosa devi fare

Scegliere se comprarlo, e per quale negozio.
Se dici sì, cerchi l'annuncio su Subito.it a Piacenza o su eBay e controlli le sei cose della lista qui sotto prima di pagare.

## Cosa non ho verificato

- **I prezzi di oggi.** eBay e Subito non si aprono da questa sessione. I prezzi vengono da ricerche web senza data precisa: sono indicativi.
- **Che il tablet suoni davvero con il nostro sito.** Non ho un tablet da provare qui. Lo si prova il primo giorno con un ordine di prova.
- **Quanto in fretta arriva l'avviso.** Lo decide il sito, non il tablet. Oggi l'avviso parte con un giro ogni 5 minuti, e la pagina si ricarica da sola ogni 90 secondi.

---

## Perché proprio questo

Il sito avvisa il negozio in due modi. Manda una notifica che Chrome sa ricevere, e tiene aperta una pagina degli ordini che si aggiorna da sola.
Quindi lo schermo deve avere Chrome aggiornato. Vuol dire Android 10 o più nuovo, con Google Play.
Da agosto 2025 Chrome non si aggiorna più sotto Android 10.

Il Galaxy Tab A da 8 pollici del 2019 è uscito con Android 9 ed è stato aggiornato fino ad Android 11.
È il modello Samsung più vecchio, e quindi più economico, che passa questa soglia.

## Le alternative guardate, e perché no

| Schermo | Prezzo trovato | Perché no |
|---|---|---|
| Galaxy Tab A7 Lite ricondizionato, con 12 mesi di garanzia (Back Market) | da circa 114 euro | Fuori budget. È il piano B se l'usato delude. |
| Galaxy Tab A9, nuovo | circa 90-100 euro | Fuori budget. |
| Amazon Fire 7, nuovo | 79,99 euro di listino, circa 60 euro in offerta | Non ha Google Play: Chrome e l'app futura non sono garantiti. Ci sono anche voci che Amazon smetta di vendere i Fire. |
| Tablet senza marca da 10 pollici | le offerte viste superano i 100 euro | Spesso senza Google Play, e durano poco. |

## Le sei cose da controllare prima di pagare

1. **Il modello.** Lo trovi in Impostazioni, alla voce Info sul tablet. Deve dire SM-T290, la versione solo Wi-Fi, oppure SM-T295, quella con la SIM.
2. **La versione di Android.** In Impostazioni, Info sul tablet, Informazioni software: deve dire Android 11.
3. **L'account Google tolto.** Il venditore deve averlo scollegato e aver fatto il ripristino. Altrimenti al primo avvio il tablet chiede il suo account e resta bloccato.
4. **La batteria.** Starà sempre attaccata alla corrente, quindi conta poco. Basta che si accenda e tenga la carica qualche ora.
5. **Lo schermo.** Niente crepe, il tocco funziona in tutti gli angoli.
6. **Il caricatore.** Se manca, va comprato a parte e il conto supera i 50 euro.

---

## Dettagli tecnici

- Come arriva l'ordine al negozio, letto nel codice del sito (sola lettura): la pagina `app/seller/orders/page.tsx` si ricarica ogni 90 secondi; la notifica è una web push (`components/PushNotificationOptIn.tsx`, PushManager con chiave VAPID), mandata da `/api/cron/send-push`, programmato `*/5 * * * *` in `vercel.json`.
- L'app Android che suona è una decisione del 1/11/2026 (DECISIONI, «avviso al negozio»): non è ancora costruita. Se userà le notifiche di Google, su un Fire senza Google Play non arriverebbero.
- Chrome 139 (agosto 2025) ha alzato il minimo ad Android 10 (API 29).
- Prezzo usato del Galaxy Tab A 8.0 2019 su eBay.it: istantanea di ricerca con 47,69 e 63,58 euro più spedizione, e un annuncio usato a 84,49 euro. Sono da ricontrollare sulla pagina viva.
- Il secondo candidato, Galaxy Tab A 10.1 del 2019 (SM-T510, Android 11, schermo più grande), non l'ho prezzato: le ricerche non hanno dato cifre.

Fonti:
- [eBay.it, Galaxy Tab A 2019 SM-T290](https://www.ebay.it/p/20034750826)
- [eBay.it, annuncio SM-T290 usato](https://www.ebay.it/itm/356100589662)
- [Back Market, Galaxy Tab A7 Lite ricondizionato](https://www.backmarket.it/it-it/l/galaxy-tab-a7-lite/84c207ae-b8a0-472e-a67d-af2cd58d78ad)
- [Prezzotop, Galaxy Tab A9 8.7](https://www.prezzotop.com/prodotto/samsung-galaxy-tab-a9-8-7-4gb-64gb-wifi-gray/)
- [Everyeye, prezzo di lancio Fire 7 2022](https://tech.everyeye.it/notizie/amazon-fire-7-2022-ufficiale-tablet-7-disponibile-italia-partire-79-99-euro-587900.html)
- [MisterGadget, Fire 7 in offerta a circa 60 euro](https://www.mistergadget.tech/111684/recensione-tablet-amazon-fire-7-2022-il-migliore-al-suo-prezzo-ma/)
- [Wikipedia, Amazon Fire (voci sullo stop delle vendite)](https://en.wikipedia.org/wiki/Amazon_Fire)
- [9to5Google, Chrome lascia Android 8 e 9](https://9to5google.com/2025/06/26/google-chrome-android-versions-no-longer-supported-2025/)
- [Aranzulla, tablet economici dicembre 2026](https://www.aranzulla.it/migliori-tablet-low-cost-guida-allacquisto-1306625.html)
