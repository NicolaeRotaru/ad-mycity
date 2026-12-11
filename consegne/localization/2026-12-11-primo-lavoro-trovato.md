---
data: 2026-12-11 17:20
chi: localization
---
# Primo lavoro: niente da tradurre oggi

## In parole semplici
Il sito parla solo italiano, ed è una scelta già fatta e scritta nel codice. Nessuna richiesta di business chiede un'altra lingua. Quindi oggi non traduco niente: sarebbe lavoro per nessuno.

## Il lavoro trovato
Niente. La prova:
- Il rilevamento della lingua è spento di proposito: `RILEVAMENTO_LINGUA_ATTIVO = false` in `/home/user/mycity/i18n.ts:37`. Il commento spiega perché: una lingua scelta che non cambia il testo è peggio di una lingua sola.
- La traduzione è a metà: 28 file su 464 `.tsx` usano `useTranslations/getTranslations` (circa 6%; il commento nel file dice 29 su 347, contato in un altro momento). Fonte: grep in `app/` e `components/`.
- I due file `messages/it.json` e `messages/en.json` hanno entrambi 149 chiavi (conteggio righe con `":`): non c'è disallineamento.
- Formati: date e importi usano quasi sempre `it-IT` (72 `toLocaleString('it-IT'`, 57 `toLocaleDateString('it-IT'`). Gli `en-CA` (17) servono per date ISO e `en-US` in `lib/cassa/quadratura.ts:51` per calcolare il fuso di Piacenza: non sono errori di formato per il cliente.
- Il mio numero («0 errori formato locale») sembra quindi già a 0 sul codice, ma il foglio obiettivi è fermo dal 1/9 e il numero non è misurato da nessun sensore. Ipotesi.

## Cosa ho già fatto
Solo il controllo sopra. Nessun file del sito toccato.

## Cosa serve da Nicola
Niente. Quando arriverà una richiesta vera (una lingua, una città), la prima domanda sarà: quanti clienti stranieri o studenti ci sono davvero? Ipotesi da misurare con una SELECT, non eseguita: ordini con `lingua` o paese diverso da IT, se il campo esiste (non l'ho verificato nello schema).

## Cosa non ho verificato
- Nessun dato dal database (non ho accesso): non so se esistono clienti non italofoni.
- Non ho aperto le pagine vere né letto le 149 chiavi una per una.
- Non ho cercato dati demografici di Piacenza sul web, perché senza richiesta di business non cambierebbero la decisione.
- Il numero del sensore «errori i18n» non esiste: non so da dove lo leggerebbe il foglio obiettivi.
