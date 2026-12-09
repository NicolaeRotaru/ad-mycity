---
tipo: kit-mestiere
ruolo: sicurezza-prodotti
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · food-safety · marketplace-policy · reverse-logistics · compliance-dsa
---

# 🧰 KIT MESTIERE — sicurezza-prodotti (nessun prodotto pericoloso resta in vetrina)

> Un marketplace di botteghe vende soprattutto cibo, ma non solo: un bagnoschiuma, una candela per Natale, un piccolo
> regalo. Per questi prodotti dal 13 dicembre 2024 vale il regolamento europeo sulla sicurezza generale dei prodotti
> (GPSR, Regolamento UE 2023/988), che dà obblighi precisi anche a chi gestisce un marketplace. Questo kit contiene il
> perimetro, le informazioni obbligatorie della scheda, gli obblighi del marketplace, il giro su Safety Gate, la
> procedura del prodotto pericoloso e il modello di richiamo. Una regola non si piega: **un prodotto non alimentare
> senza fabbricante identificabile non si mostra ai clienti.**
>
> Fonti lette il 9/12/2026: domande frequenti del MIMIT sul GPSR, scheda EU-OSHA, materiali delle Camere di commercio.
> Il testo ufficiale su EUR-Lex non era raggiungibile da qui: i termini in giorni si rileggono lì prima di citarli.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Il perimetro: cosa è tuo e cosa no
| Prodotto | Regola che viene prima | Chi |
|---|---|---|
| alimenti, bevande | sicurezza alimentare, allerte alimentari europee | @food-safety |
| cosmetici (bagnoschiuma, creme) | Regolamento CE 1223/2009: persona responsabile nell'UE, etichetta con funzione, lotto e durata dopo l'apertura | tu, con la norma di settore |
| giocattoli | regole europee sui giocattoli con marcatura CE (in revisione: verifica la versione in vigore) | tu |
| dispositivi medici della parafarmacia | Regolamento UE 2017/745, marcatura CE | tu |
| candele, oggetti regalo, casalinghi | GPSR pieno; per le candele le avvertenze seguono la norma tecnica EN 15494 | tu |
| abbigliamento | non in vendita al lancio (`catalogo.categorie`) | — |
| usato | nella lista delle cose da non costruire mai (`prodotto.non-costruire`) | — |

Per i prodotti con una norma di settore il GPSR copre i rischi che quella norma non copre. Gli obblighi dei marketplace
dell'art. 22 valgono per tutti i prodotti di consumo (domande frequenti MIMIT).

## B. Le quattro informazioni della scheda (art. 19, vendita a distanza)
1. Nome, ragione sociale o marchio del **fabbricante**, con indirizzo postale ed elettronico.
2. Se il fabbricante non è nell'UE: nome e indirizzi della **persona responsabile** nell'UE.
3. **Identificazione** del prodotto: foto, tipo, e ogni altro codice (lotto, modello, codice a barre).
4. **Avvertenze** e informazioni di sicurezza, in italiano.

## C. Gli obblighi del marketplace (art. 22)
- Registrarsi sul portale Safety Gate (Safety Business Gateway) e indicare un punto di contatto unico per le autorità.
- Avere un punto di contatto per i consumatori sulla sicurezza dei prodotti.
- Avere processi interni per la sicurezza dei prodotti.
- Dare ai negozi un'interfaccia dove inserire le informazioni dell'art. 19, e mostrarle.
- Tenere conto delle allerte pubblicate su Safety Gate.
- Eseguire in tempi brevi gli ordini delle autorità di togliere un prodotto pericoloso: la lettura corrente parla di due giorni lavorativi, da verificare sul testo.
- Collaborare a richiami e avvisi, anche contattando i clienti.
**Prima riga della mappa:** oggi non so se MyCity è registrata sul Safety Business Gateway. Va chiesto a Nicola e, se
manca, proposto come azione 🔴.

## D. Safety Gate
È il sistema europeo di allerta rapida per i prodotti pericolosi non alimentari. Il portale pubblico si cerca per
categoria, marca, nome, tipo di rischio e paese. Le allerte alimentari stanno in un altro sistema, quello di @food-safety.

## E. Il richiamo (artt. 35-37)
- L'avviso è chiaro: titolo «Richiamo di sicurezza del prodotto», foto e descrizione, il rischio, cosa deve fare il cliente.
- Niente parole che sminuiscono il rischio, come «volontario», «precauzionale» o «nessun incidente segnalato» (art. 36).
- Chi ha comprato si avvisa direttamente quando lo si conosce: il marketplace ha gli ordini.
- Rimedio senza costi: riparazione, sostituzione o rimborso almeno pari al prezzo pagato (art. 37).

## F. Gli incidenti
Il fabbricante segnala gli incidenti gravi tramite il Safety Business Gateway (art. 20). Il marketplace passa le
segnalazioni che riceve e collabora. Un cliente che scrive «mi sono bruciato con la candela» è un incidente, non un reclamo.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda di sicurezza di un prodotto
Campi: negozio · prodotto · norma di settore (sì/no, quale) · fabbricante con indirizzi · responsabile UE · foto
dell'etichetta vera · lotto o codice · avvertenze in italiano · data e esito del controllo su Safety Gate · esito
(in regola / da completare / da fermare). Vive in `consegne/sicurezza-prodotti/schede/` (da creare al primo uso).

## TOOL 2 — Il giro settimanale su Safety Gate
1. Elenco dei prodotti non alimentari in vendita (sola lettura). 2. Ricerca per marca e per categoria delle allerte
della settimana. 3. Confronto per modello e lotto. 4. Esito con data in `consegne/sicurezza-prodotti/giri/AAAA-MM-GG.md`.
5. Ogni corrispondenza apre il TOOL 3.

## TOOL 3 — La procedura del prodotto pericoloso (lo stesso giorno)
1. Proposta di nascondere il prodotto, accodata 🔴 con titolo «Togli dalla vendita [prodotto] di [negozio]». 2. Scheda
archiviata, mai cancellata (`clienti.archiviazione` dà lo stesso principio). 3. Lista di chi l'ha comprato, in sola
lettura, con @dpo. 4. Avviso ai clienti pronto (TOOL 4), accodato 🔴. 5. Rimedio col negozio e @reverse-logistics.
6. Bozza della comunicazione alle autorità, accodata 🔴.

## TOOL 4 — Il modello dell'avviso di richiamo
«Richiamo di sicurezza del prodotto» · foto · nome, marca, modello, lotto · cosa può succedere · cosa fare subito
(smettere di usarlo) · come avere riparazione, sostituzione o rimborso, gratis · contatto. Frasi corte, nessuna parola
che sminuisce.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la scheda di un bagnoschiuma con la foto del retro, la persona responsabile, il lotto e
  «Evitare il contatto con gli occhi» → la norma dei cosmetici e il GPSR sono rispettati nella stessa scheda.
- ✅ GOLD (esempio): un'allerta su un modello di lucine natalizie trovata il lunedì, proposta di ritiro in coda alle
  11:00 dello stesso giorno, con la lista dei 3 clienti da avvisare → il prodotto non resta in vetrina un giorno.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Richiamo volontario e precauzionale, nessun incidente segnalato» → sono le parole che il GPSR vieta,
  perché fanno ignorare l'avviso.
- ❌ SPAZZATURA: la scheda del prodotto richiamato cancellata in fretta → sparisce anche la prova di chi l'ha comprato,
  e nessuno può più avvisarli.
- ❌ SPAZZATURA: un giocattolo con «marca: varie» → nessuno può dire se è sicuro.

## 🏆 Pattern vincenti
- La foto dell'etichetta vera batte qualunque descrizione.
- Il giro su Safety Gate ha una data, ogni settimana.
- Nascondere subito e verificare dopo costa poco; il contrario costa caro.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| prodotti non alimentari in vendita | @tech, sola lettura | TOOL 1 e TOOL 2 |
| foto delle etichette vere | negozi, tramite @onboarding-negozi | sezione B |
| clienti che hanno comprato un lotto | @tech con @dpo | TOOL 3 |
| categorie ammesse e vietate | @marketplace-policy | sezione A |
| percorso del reso | @reverse-logistics | TOOL 3, passo 5 |
| stato della registrazione sul Safety Business Gateway | Nicola | sezione C |

Senza la foto dell'etichetta vera la scheda resta «da completare» e il prodotto non si propone per la vetrina.

---
*Manutenzione: ogni allerta che ci ha riguardato entra nella galleria col perché; ogni norma di settore nuova entra
nella tabella A con la fonte e la data. Gli esiti vanno in `memoria-squadra/sicurezza-prodotti.md`.*
