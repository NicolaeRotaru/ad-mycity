---
data: 2026-12-11 12:30
reparto: seo
lavoro: t-2553a7
colore: verde (codice in un ramo, non in produzione)
pr: https://github.com/NicolaeRotaru/mycity/pull/443
---

# La home dice a Google che il sito si chiama MyCity

## In parole semplici
Google sceglie il nome da scrivere sopra il risultato leggendo un'etichetta sulla home, chiamata WebSite. La home di MyCity non ce l'aveva. Il nome era anche scritto a mano in due modi: «MyCity Piacenza» nei dati del negozio online, «MyCity» nell'anteprima dei link.

Adesso la home porta l'etichetta: nome «MyCity», nome alternativo «MyCity Piacenza». Il nome ha una casa sola nel codice, e la home, il layout e l'anteprima dei link leggono da lì.

Per esempio: quando qualcuno cerca «mycity piacenza», sopra il risultato Google scrive in piccolo il nome del sito, accanto all'icona. Dopo l'unione lì dovrebbe comparire «MyCity», letto dall'etichetta e non indovinato da Google.

## Cosa cambia per te
- Dopo l'unione della PR 443, Google ha un segnale chiaro per scrivere «MyCity» sopra il risultato.
- I titoli delle pagine restano «MyCity Piacenza — Marketplace dei negozi della tua città».
- Chi usa il sito non vede niente di diverso.

## Cosa devi fare
- Guardare e, se ti va bene, unire la PR 443 del sito.
- Dopo il rilascio: passare la home nel Rich Results Test di Google, poi chiedere la reindicizzazione della home in Search Console.

## Cosa non ho verificato
- I test vitest non sono partiti in questa sessione: mancano i pacchetti e il registro npm non risponde. Li fa girare la CI della PR.
- La stessa prova, rifatta con node sul codice vero: 6 controlli su 6 verdi con la correzione, rossa senza (exit 1).
- L'HTML vero della home: la rete della sessione blocca mycity-phi.vercel.app (403 dal proxy).
- Il nome mostrato da Google: si vede solo in Search Console e nei risultati veri, dopo qualche settimana.

## Il controllo dell'AD sul lavoro del senior
La prima versione del senior passava l'indirizzo come `datiStrutturatiDelNegozioOnline(APP_URL)`. Una prova già esistente cerca `url: APP_URL` nello schema del layout: sarebbe diventata rossa. Il senior non l'aveva lanciata, perché vitest non parte. L'AD ha cambiato la firma in `({ url: APP_URL })`. La vecchia prova resta valida senza toccarla, e la nuova prova è stata aggiornata.

Controllato anche la prova e2e «home has Organization JSON-LD»: legge il primo ld+json della pagina. Lo script del layout sta prima di `{children}`, quindi il primo resta l'OnlineStore.

## Una scelta da fare prima di unire
Un'altra sessione ha aperto la PR ad-mycity#1357, con la proposta opposta: «MyCity Piacenza» come nome unico in tutte le pagine (nome del sito, titoli, manifest). I file non si scontrano, le due scelte sì. Il nome lo decide Nicola. Se sceglie «MyCity Piacenza», nella PR del sito 443 basta scambiare le due costanti in `lib/seo/nome-del-sito.ts` e aggiornare la prova.

## Dettagli tecnici
- Nuovo `lib/seo/nome-del-sito.ts`: `NOME_DEL_SITO`, `NOME_DEL_SITO_ESTESO`, `datiStrutturatiDelSito({ url? })`, `datiStrutturatiDelNegozioOnline({ url? })`; senza url usano `indirizzoPubblico().url` di `lib/env.ts`.
- `app/page.tsx`: script ld+json col WebSite, solo sulla home. `app/layout.tsx`: `orgSchema` dalla funzione, `openGraph.siteName = NOME_DEL_SITO`.
- Prova: `tests/unit/google-legge-un-nome-solo-per-il-sito.test.ts`. Niente SearchAction: Google l'ha tolta dai risultati nel 2024.
- Segnalato dal senior: senza `NEXT_PUBLIC_APP_URL` la produzione si presenta come `https://mycity-marketplace.com`. Dalla memoria, il sito vero gira su `www.mycity-marketplace.com`: il dominio è giusto, resta da vedere su Vercel se la variabile c'è e se usa il www. Non verificato da qui.
