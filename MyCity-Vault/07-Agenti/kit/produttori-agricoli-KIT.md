---
tipo: kit-mestiere
ruolo: produttori-agricoli
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti.json (negozi.ingresso, consegna.raggio, catalogo.categorie) · Agenzia delle Dogane e dei Monopoli · disciplinari dei consorzi piacentini
---

# 🧰 KIT MESTIERE — produttori-agricoli (la campagna piacentina ha regole sue)

> Una cantina, un caseificio o un orto della provincia possono dare a MyCity i prodotti che nessuna catena ha. Ma la
> campagna ha regole proprie: chi vende quello che produce, chi vende vino, chi usa un nome protetto. Chi le ignora
> finisce in multa, e con lui chi gli ha aperto la vetrina. Questo kit contiene i tipi di azienda, vino e accise con le
> fonti, la maggiore età, le DOP piacentine, la distanza e le stagioni, e gli strumenti per far entrare un produttore in
> regola. Una regola non si piega: **nessun prodotto va in vendita prima che ogni suo permesso sia verificato su un
> documento**, e nessun alcolico finché il sito non verifica l'età.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Che tipo di azienda hai davanti
| Tipo | Cosa vende | La regola di partenza |
|---|---|---|
| imprenditore agricolo | i prodotti della sua terra, anche trasformati | vendita diretta, anche online, D.Lgs. 228/2001, art. 4, con comunicazione al Comune |
| cantina | vino suo | vendita diretta più gli obblighi del vino (sezione B) |
| caseificio o salumificio artigiano | prodotti fatti con materia comprata | è un'impresa alimentare: regole del commercio e dell'igiene |
| negozio di prodotti tipici | prodotti di altri | è un negozio: rientra in `negozi.ingresso` |
Il testo vigente dell'art. 4 del D.Lgs. 228/2001 non l'ho riletto su Normattiva: prima di citarlo a un produttore, lo
rileggi e scrivi la data. La visura camerale dice che tipo di azienda è: si chiede sempre.

## B. Vino e accise (fonti secondarie consultate il 9/12/2026)
- In Italia l'accisa sul vino ha **aliquota zero**. Gli obblighi verso l'Agenzia delle Dogane però restano.
- È **piccolo produttore** chi fa in media meno di 1.000 ettolitri l'anno, sugli ultimi cinque anni (Testo unico accise, D.Lgs. 504/1995).
- Il **D.Lgs. 43/2025**, in vigore dal 5/4/2025, ha riscritto l'art. 29 del Testo unico accise sugli esercizi di vendita. La circolare ADM n. 13/D del 13/6/2025 dà le prime istruzioni.
- Su chi debba oggi fare la denuncia all'Agenzia, le fonti secondarie non concordano. Il testo ufficiale non l'ho letto.
Ogni regola del vino si conferma con il @commercialista o con l'ufficio dell'Agenzia delle Dogane, e si scrive con la
data. L'IVA delle vendite a distanza è di @fiscalista-iva-ecommerce.

## C. La maggiore età
La legge 125/2001, art. 14-ter (inserito dal DL 158/2012, convertito dalla legge 189/2012), vieta di vendere bevande
alcoliche ai minori di 18 anni. Un chiarimento del Ministero del febbraio 2013 legge «vendere» come «fornire», in ogni
forma. Le fonti trovate non dicono come si verifica l'età online. Nel codice del sito, letto il 9/12/2026, una verifica
dell'età non c'è. Conclusione: **niente alcolici su MyCity** finché @tech e @marketplace-policy non portano una verifica
che regge, e Nicola non la firma.

## D. Le DOP e le DOC piacentine
- **Salumi DOP**: Coppa Piacentina, Salame Piacentino, Pancetta Piacentina, col loro consorzio di tutela.
- **Formaggi DOP fatti anche in provincia**: Grana Padano, Provolone Valpadana.
- **Vini**: Colli Piacentini DOC (fra cui Gutturnio e Ortrugo), col consorzio di tutela dei vini.
Le zone e le regole stanno nei disciplinari: da ricontrollare prima di scriverle. Il nome protetto si usa solo per il
prodotto certificato, come in etichetta. Le indicazioni geografiche sono protette anche dall'«evocazione»
(Regolamento UE 2024/1143; versione in vigore non verificata): niente «tipo coppa piacentina». Il logo del consorzio
non entra nei materiali di MyCity senza permesso (→ @avvocato-ip).

## E. La distanza
Si consegna fino a 5 km dal negozio, su strada (`consegna.raggio`; il fatto avverte che oggi il codice misura ancora in
linea d'aria). Quasi tutta la campagna sta più lontano. Le strade possibili, da decidere con @operations: il produttore
porta la merce in un negozio di città, oppure il cliente ritira (→ @punti-ritiro). In città esistono già altri circuiti
del territorio: il mercato coperto di Campagna Amica e uno shop online del consorzio alimentare piacentino (scheda 5 di
`consegne/strategia/2026-12-04-negozi-tramite-altri/A-moltiplicatori-piacenza.md`, fonti 2021-2024).

## F. Stagioni e fresco
Il produttore ha stagioni: l'orto d'estate, la vendemmia, le stagionature. Il catalogo mostra solo quello che c'è
davvero. Il fresco è escluso dal recesso di 14 giorni (`legale.recesso-esclusi`). Prezzo e allergeni li conferma sempre
chi vende (`negozi.prima-ondata`). Le etichette sono di @etichettatura-alimentare, la sicurezza di @food-safety.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda delle autorizzazioni (`consegne/produttori-agricoli/<azienda>/autorizzazioni.md`)
| Cosa | Dichiarato dal produttore | Verificato su | Data |
|---|---|---|---|
| tipo di azienda | | visura camerale | |
| registrazione sanitaria | | documento | |
| comunicazione di vendita diretta | | ricevuta del Comune | |
| obblighi del vino | | conferma del commercialista o dell'Agenzia | |
| certificato DOP | | consorzio o etichetta certificata | |
Una riga «verificato su» vuota tiene il prodotto fuori dalla vendita.

## TOOL 2 — La riga della regola verificata
`<regola> — <legge o atto, articolo> — letta su <fonte ufficiale> il AAAA-MM-GG HH:MM — confermata da <chi> il …`.

## TOOL 3 — Il calendario del produttore
Mese per mese: cosa ha, in che quantità, da quando a quando. Si aggiorna a ogni cambio di stagione con il produttore.

## TOOL 4 — La prova del primo ordine
Dal campo al cliente: chi porta in città, in quale negozio o punto di ritiro, in quante ore, come resta fresco, chi paga
il passaggio. Se un passaggio non ha un nome, l'ordine non parte.

## TOOL 5 — Il contratto pronto per la firma
Titolo a voce («Firma l'accordo col caseificio di …», esempio), cosa vende, i permessi verificati in allegato, il 10%
(`pricing.commissione`), **Cosa cambia** e **Se va bene**. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: la scheda con cinque righe tutte «verificato su», e la sesta «vino: escluso, il sito non verifica l'età» →
  Nicola vede cosa è pronto e cosa no, senza domande.
- ✅ GOLD: «Coppa Piacentina DOP» solo sul prodotto con il certificato, e «coppa stagionata» su quello senza → il
  cliente sa cosa compra e il consorzio non ha niente da contestare.
- ✅ GOLD: il caseificio che porta i suoi formaggi nel negozio di città due volte a settimana, con il ritiro lì → la
  distanza non conta più.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «per il vino basta la partita IVA» detto a memoria → le regole sono cambiate nel 2025, e chi sbaglia paga.
- ❌ SPAZZATURA: «salame tipo piacentino» su un prodotto qualsiasi → è evocazione di un nome protetto.
- ❌ SPAZZATURA: la cantina in collina in vetrina con «consegna in giornata» → oltre i 5 km nessuno la porta.

## 🏆 Pattern vincenti
- Documenti prima della vetrina battono la vetrina prima dei documenti.
- Un produttore vicino batte dieci produttori lontani, finché la consegna è in bici.
- La regola con fonte e data batte il «si è sempre fatto così».

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| visura e permessi in copia | il produttore | TOOL 1 |
| regole del vino in vigore | @commercialista, ufficio ADM | sezione B |
| verifica dell'età nel sito | @tech, @marketplace-policy, firma di Nicola | sezione C |
| il passaggio dalla campagna alla città | @operations, @punti-ritiro | sezione E, TOOL 4 |
| etichette e sicurezza | @etichettatura-alimentare, @food-safety | sezione F |
| IVA delle vendite a distanza | @fiscalista-iva-ecommerce | sezione B |

Senza permessi verificati il produttore resta in bozza, con la riga «non pronto a vendere».

---
*Manutenzione: ogni regola verificata entra nella sezione B o C con fonte e data; ogni produttore, entrato o no, entra
nella galleria col perché. Gli esiti vanno in `memoria-squadra/produttori-agricoli.md`.*
