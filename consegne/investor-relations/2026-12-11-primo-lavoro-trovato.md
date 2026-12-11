---
data: 2026-12-11 17:20
chi: investor-relations
---

# Primo lavoro trovato: oggi nel mio campo non c'è lavoro che porti cassa

## In parole semplici

Parlo dei soci finanziatori, cioè di chi mette soldi in MyCity in cambio di una quota. Il mio mestiere è tenere informati i soci che hanno messo soldi in MyCity.
Oggi questi soci non risultano: nel vault non c'è nessun round chiuso.
Quindi non c'è nessun aggiornamento da mandare e nessuno da saltare.
La mia risposta onesta è «niente»: nessun lavoro mio fa entrare soldi in 2-4 settimane.
Ho trovato però un buco piccolo: un documento per investitori rischia di essere perso.

## Il lavoro trovato (con la prova)

**1. Il mio numero misura una cosa che oggi non esiste.**
- Il mio obiettivo dice «0 investor update mancati» (`MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md:187`).
- Il collega che prepara la raccolta ha come obiettivo «pitch deck v1», ancora senza risultato (stesso file, riga 182).
- Ho cercato nel vault «investitori», «business angel» (chi investe soldi suoi in una piccola impresa), «aumento di capitale», «cap table». Ho trovato solo note di studio e di bandi, nessun socio finanziatore.
- La scrivania lo conferma: il foglio degli obiettivi è fermo dal 1° settembre.
- Conclusione: 0 investitori registrati, quindi 0 aggiornamenti dovuti. Il numero è sempre «verde» senza che io faccia niente. È un numero finto, non una buona notizia.

**2. Un documento per investitori rischia di sparire.**
- Il controllo delle sessioni del 27/11 chiede a Nicola di salvare «il PDF per gli investitori e la mail» da una chat di ricerca.
- Il motivo: stanno in una cartella che sparisce quando la sessione si chiude (report del 27/11, riga 42).
- Nello stesso report resta aperta la domanda «Quanto si chiede agli investitori?» (stesso report, più sotto).
- Ho cercato un file con «investitor» nel nome su tutto il disco: nessun risultato. In `consegne/` nessun documento per investitori. Quindi, da qui, il PDF non risulta salvato.

**Le cinque domande di CONTESTO_BUSINESS.** Nessuno dei due lavori cambia un'abitudine del cittadino o del negoziante. Nessuno fa incassare un negozio il primo mese. Non passano la quinta domanda (cassa in 2-4 settimane). Per questo non propongo di costruire niente.

## Cosa ho già fatto

- Ho letto la scrivania, il mio obiettivo, lo stato, il lavoro aperto e il report del 27/11.
- Ho verificato che nella cartella di lavoro dell'AD non c'è nessun materiale per investitori salvato.
- Non ho scritto niente fuori da questo file.

## Cosa serve da Nicola

Niente di urgente. Due cose quando vuoi, entrambe verdi (piccole e reversibili).

- **Salva il PDF per gli investitori dalla chat di ricerca del 27/11.**
  Cosa cambia: se la sessione è già chiusa, il PDF forse è già perso; se è ancora aperta, basta copiarlo in `consegne/fundraising-equity/`.
  Se va bene: il giorno in cui si apre un round, il materiale c'è già e non si rifà da zero.
- **Proposta per l'AD, non per te:** cambiare il mio obiettivo in «modello di aggiornamento soci pronto prima del primo round». Oggi il numero «0 update mancati» non misura niente.

## Cosa non ho verificato

- Non so se MyCity abbia soci finanziatori fuori dal vault, per esempio familiari o accordi a voce. Se esistono, il mio lavoro cambia subito: serve il primo aggiornamento.
- Non ho aperto la chat del 27/11: non so se il PDF sia già stato salvato altrove, per esempio sul Drive di Nicola.
- Non ho guardato il database: i soci finanziatori non stanno lì, quindi nessuna SELECT serve.

---

Dettagli tecnici. Report del 27/11: `MyCity-Vault/90-Memoria-AI/Report/2026-11-27-controllo-sessioni.md:42` e `:65`. Ricerche fatte con `grep -rln -i "investitor|cap table|business angel|pre-seed|aumento di capitale"` su `MyCity-Vault/` e `consegne/`, e `find / -iname "*investitor*"` (zero file).
Scrivania: `node cervello/scrivania.mjs investor-relations` alle 17:12 circa.
