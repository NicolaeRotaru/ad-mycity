---
tipo: kit-mestiere
ruolo: menu-engineering
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti (negozi.ingresso, prodotto.non-costruire, pricing.commissione) · kit siti-clienti
---

# 🧰 KIT MESTIERE — menu-engineering (il menù che vende a ogni tavolo)

> Il menù è l'unico venditore che parla con ogni cliente, a ogni tavolo, ogni sera. Un menù lungo e vago fa scegliere
> male e piano; uno corto e vero fa scegliere bene e in fretta. Questo kit contiene la matrice margine per popolarità,
> la scheda ricetta, le regole delle descrizioni, gli allergeni, il menù col QR e la misura del prima e dopo. Una regola
> non si piega: **il prezzo lo decide il titolare, e nessun allergene si scrive senza la sua conferma**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La matrice margine per popolarità (metodo Kasavana e Smith, 1982)
Si lavora sezione per sezione (antipasti, primi, secondi, dolci), mai su tutto il menù insieme.
- **Margine del piatto** = prezzo senza IVA − costo del cibo della porzione. Sulla somministrazione l'IVA è di
  solito al 10%: il dato giusto del locale lo conferma il suo commercialista.
- **Margine alto** = sopra la media della sezione, pesata sulle porzioni vendute.
- **Popolare** = la quota del piatto sulle vendite della sezione supera il 70% della quota media. Con 10 primi la quota
  media è 10%, quindi la soglia è 7%.

| Famiglia | Rende | Si vende | Mossa |
|---|---|---|---|
| piatto forte | sì | sì | in vista, descrizione curata, non toccarlo |
| cavallo da tiro | no | sì | ripensare porzione, contorno o costo d'acquisto; il prezzo lo valuta il titolare |
| enigma | sì | no | raccontarlo meglio, spostarlo, farlo consigliare in sala |
| peso morto | no | no | proporre di toglierlo, o rifarlo da capo |

## B. La scheda ricetta
Per ogni piatto: ingredienti con grammatura, prezzo d'acquisto all'ultimo ordine, scarto (la verdura pulita pesa meno
di quella comprata), costo della porzione, data. Una scheda senza data è vecchia al primo aumento del fornitore.
Senza schede, il margine è un'opinione: si dice al titolare e si parte dai cinque piatti più venduti.

## C. Come il cliente legge il menù
- Le sezioni seguono l'ordine del pasto; il piatto forte di ogni sezione sta in un punto che si nota (in alto o in un riquadro).
- I prezzi incolonnati con i puntini fanno scegliere per prezzo: meglio il prezzo subito dopo la descrizione.
- Il prezzo senza il simbolo dell'euro è un'ipotesi da provare (studio Cornell di Yang, Kimes e Sessarego, 2009), non una legge.
- Le «zone d'oro» dove cadrebbe l'occhio sono discusse: uno studio sullo sguardo (Yang, 2012) trova che il menù si
  legge in ordine, come un libro. Si misura sullo scontrino, non si crede ai disegni.
- Le voci per sezione: poche e scelte. Cinque-sette è una pratica comune, non una regola.

## D. Le descrizioni che vendono
Otto-quindici parole: ingrediente principale, cottura, una provenienza vera. I nomi del posto aiutano: pisarei e fasò,
tortelli con la coda, anolini in brodo. «DOP» (coppa, pancetta, salame piacentini) solo se il prodotto in cucina lo è,
con la fattura che lo prova. Niente «rivisitato», «eccellenza», «viaggio di sapori». Sul lato dei servizi SDG al
titolare si dice «la tua attività», mai «il tuo negozio» (`sdg.lessico`).

## E. Gli allergeni
I 14 allergeni dell'allegato II del Reg. UE 1169/2011: cereali con glutine, crostacei, uova, pesce, arachidi, soia,
latte, frutta a guscio, sedano, senape, sesamo, anidride solforosa e solfiti, lupini, molluschi. In Italia le regole e
le sanzioni per i cibi non confezionati sono nel D.Lgs. 231/2017 (art. 19; versione in vigore non riletta qui). Come
scriverli sul menù lo decide → @etichettatura-alimentare. Tu controlli che ogni voce li abbia, confermati dal titolare
con la data (`negozi.prima-ondata`). Sul marketplace il sito non salva un prodotto alimentare senza allergeni
(`lib/products/salvataggio-tracciato.ts`, nel repository del sito).

## F. Il menù col QR e quello online
- Il QR al tavolo affianca la carta, non la sostituisce: chi non usa il telefono deve poter ordinare lo stesso.
- La pagina del QR si apre in fretta dal telefono, con le stesse voci, gli stessi prezzi e gli stessi allergeni della carta.
- Il menù sul sito del cliente è una delle funzioni del sito (`lib/agenzia/offerta-su-misura.ts`): ogni cambio è una
  modifica del mese, 2 nella versione gratis e 20 nell'abbonamento (`pricing.abbonamento`).
- Niente prezzi che cambiano da soli per ora o affollamento (`prodotto.non-costruire`).
- Se il locale vende anche su MyCity, su quel canale c'è il 10% di `pricing.commissione`: entra nel margine, non nel menù.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il foglio della matrice (`consegne/clienti/<attività>/menu/matrice.csv`)
Colonne: sezione · piatto · porzioni vendute in 4 settimane · prezzo · prezzo senza IVA · costo porzione · margine ·
quota nella sezione · soglia popolarità · famiglia · mossa proposta · fonte delle vendite (cassa, dal … al …).

## TOOL 2 — La scheda ricetta (`consegne/clienti/<attività>/menu/ricette/<piatto>.md`)
Ingredienti · grammatura · prezzo d'acquisto con data · scarto · costo porzione · allergeni confermati da (nome) il (data).

## TOOL 3 — La proposta in due versioni
Versione A «togli di più» e versione B «sposta di più», ognuna con: voci tolte e perché, voci spinte e perché, nuove
descrizioni, prezzi invariati o «da decidere col titolare». Sopra, la lettera al titolare in cinque righe, passata
da `node cervello/si-capisce.mjs <file>`. In fondo, quale delle due consigli e perché.

## TOOL 4 — Il controllo prima che il menù esca
1. Ogni voce ha prezzo confermato e data. 2. Ogni voce ha i suoi allergeni confermati. 3. Nessun «DOP» senza fattura.
4. La pagina del QR aperta da un telefono mostra le stesse voci della carta. 5. La carta resta disponibile. 6. Il titolare
ha approvato la bozza. Poi l'azione 🔴 va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

## TOOL 5 — La misura del prima e dopo
Scontrino medio = incasso diviso numero di scontrini, sugli stessi giorni della settimana, quattro settimane prima e
quattro dopo. Si tolgono le feste e le serate speciali da entrambe le parti: un dicembre contro un novembre non dice niente.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): i primi di una trattoria passano da 11 a 7. I tortelli con la coda, piatto forte, stanno in cima
  con «pasta tirata a mano ogni mattina, burro e salvia»; gli anolini, enigma, passano dal fondo al secondo posto con
  una riga sul brodo → la scelta si fa prima e cade di più sui piatti che rendono.
- ✅ GOLD (esempio): la proposta che dice «il problema non è il menù: il secondo più venduto vi lascia 1,20 euro; si
  può cambiare il contorno o il prezzo, decidete voi» → numeri chiari, decisione al titolare.
- ✅ GOLD (esempio): il menù col QR di una pasticceria con gli stessi prezzi e gli stessi allergeni della carta in
  vetrina → il cliente che controlla dal telefono trova la stessa cosa che legge al banco.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «il prezzo si adatta alla domanda del venerdì sera» → è un prezzo che balla, vietato in ogni fase.
- ❌ SPAZZATURA: allergeni copiati dal menù dell'anno scorso, quando la ricetta del pesto è cambiata → un rischio vero
  per chi è allergico e una sanzione per il locale.
- ❌ SPAZZATURA: togliere tre piatti «perché sembrano vecchi», senza una battuta di cassa → si toglie magari il piatto
  per cui i clienti fedeli vengono.

## 🏆 Pattern vincenti
- Una riga vera sulla preparazione batte tre aggettivi.
- Sette voci scelte battono quindici voci uguali.
- La misura su giorni uguali della settimana batte il «mi sembra che vada meglio».

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| vendite per piatto di 4 settimane | titolare (cassa) | TOOL 1 |
| prezzi d'acquisto e grammature | cucina del locale | TOOL 2 |
| come lavora quella cucina | @esperto-mestieri | sezione A, mossa sui cavalli da tiro |
| regola di scrittura degli allergeni | @etichettatura-alimentare | sezione E, TOOL 4 |
| grafica della carta e del QR | @designer | TOOL 4 |
| menù sul sito e modifiche del mese | @siti-clienti, @account-servizi | sezione F |

Senza vendite per piatto la matrice non si fa: si consegna solo la revisione di descrizioni e allergeni, dichiarandolo.

---
*Manutenzione: ogni menù misurato entra nella galleria col prima e dopo dello scontrino; ogni ipotesi provata
(formato prezzi, ordine delle sezioni) passa dalla sezione C alla galleria. Gli esiti vanno in `memoria-squadra/menu-engineering.md`.*
