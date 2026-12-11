---
data: 2026-12-11 22:13
tipo: collaudo
chi: qa, lente B «nasce rotto?», un controllore che non ha costruito
su: ad-mycity a5206bbd3
verdetto: BOCCIATO per un difetto di una riga, già riparato in 78b904b87
---

# Il terzo collaudo dell'ingresso unico

In breve: le schede nuove ora passano i tre guardiani, e per la ragione giusta.
Ha bocciato per una riga sola, che è già riparata.

## In parole semplici
Il secondo collaudo aveva bocciato le nove schede nuove del cantiere. Tre guardiani non le sapevano leggere.
Questo collaudo ha guardato se adesso le leggono. Le leggono, e non per un trucco.
Ha trovato però un difetto nuovo. Riparando un minore avevo cambiato una riga del codice.
La mutazione che protegge quella riga la cercava ancora com'era prima.
Così la difesa non si poteva più rompere apposta, e cinque controlli del cancello diventavano rossi.
Per esempio: se domani qualcuno toglie per sbaglio la regola «Nessuno si sveglia senza limite», la prova direbbe «non ho potuto misurare» invece di diventare rossa.

## Cosa cambia per te
La riga è riparata: la mutazione cerca la riga nuova, e i cinque controlli sono tornati verdi.
È il terzo rosso su questo lavoro. Per la regola, un quarto controllo parte solo se lo dici tu.

## Cosa devi fare
Scegliere: «continua» per un quarto controllo stretto, oppure «unisci così».

## Cosa non ho verificato
Il controllore non ha lanciato le prove del Pannello: nella sua copia mancavano i pacchetti.
Due difetti minori li ha letti nel codice, senza eseguirli.

---

## Dettagli tecnici
- Guardiani verdi su a5206bbd3: `puntatori-scollegati` (46 su tetto 46, stesso elenco di 5912c88), `malattie-mancanti`, `campo-illeggibile-non-e-un-no`, `puntatori-scollegati.test.mjs` (34 su 34).
- Le prove mordono: rimessa la regola vecchia, il caso «la regola si legge dal testo» è rosso. Tolta la riga della risposta vuota, il caso di `sospendi` è rosso.
- Il difetto che ha bocciato, già riparato: la mutazione di AR-1502 (prima AR-1454) cercava `\bnon\b`. La riga nuova è `\b(non|nessuno|nessun)\b`. Rossi per questo: `mutazione-mancante`, `mutazioni-orfane.mjs`, `sorvegliante.mjs`, e tre file di prova del cervello.
- Riparato in 78b904b87: `mutazioni-orfane` exit 0, sorvegliante senza voci gravi, le tre prove verdi, `non-vacuita --difetti AR-1502` rossa come deve.
- Rossi anche su 5912c88, quindi non di questo lotto: l'esenzione scaduta delle porte gemelle per `cervello/round2-applica.mjs`, la prova della card archiviata, `porte-n8n-dell-ufficio` senza pacchetti.
- Minori: le negazioni «nessuna», «mai più» e «niente» non sono riconosciute (AR-1514). Il messaggio del piano rotto propone `git restore` anche per un piano mai salvato (nota su AR-1503). Lo spazio a larghezza zero nella risposta vuota è già AR-1499.
- Suggerimento del controllore: mettere `node cervello/mutazioni-orfane.mjs` nella prova veloce del costruttore. Costa 0,1 secondi.
