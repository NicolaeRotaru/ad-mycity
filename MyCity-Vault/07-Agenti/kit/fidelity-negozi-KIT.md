---
tipo: kit-mestiere
ruolo: fidelity-negozi
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · loyalty-membership · crm-lifecycle · whatsapp-business · pricing-scientist · legale-privacy
---

# 🧰 KIT MESTIERE — fidelity-negozi (il cliente fedele è del negoziante)

> Una tessera fedeltà riuscita è noiosa: dieci caselle, un premio che il negozio fa già, una frase alla cassa. Quelle
> che falliscono sono furbe: punti, livelli, premi in euro, validità in più negozi. Questo kit contiene perché la
> tessera a timbri funziona, il confine con la moneta, il conto di costo e resa, il richiamo di chi non torna, i premi
> per tipo di negozio e la galleria. Una regola non si piega: **il premio è una cosa del negozio, mai una moneta**.
> Un premio che si somma, si scambia o vale euro è una moneta alternativa, e MyCity non la costruisce in nessuna fase.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Perché la tessera a timbri funziona
- **Più vicino al premio, più spesso si torna.** Kivetz, Urminsky e Zheng (Journal of Marketing Research, 2006) hanno
  studiato una tessera del caffè: i clienti compravano più spesso man mano che si avvicinavano al premio.
- **Partire con un timbro regalato aiuta a finirla.** Nunes e Drèze (Journal of Consumer Research, 2006): una tessera
  da dieci timbri con i primi due già messi è stata completata più spesso di una da otto senza timbri regalati, pur
  chiedendo lo stesso numero di acquisti.
- **Semplice si ricorda.** Una regola che il negoziante dice in una frase è una regola che il cliente ripete a casa.
I due studi sono citati dalla letteratura di marketing; i numeri esatti vanno riletti sugli articoli prima di metterli
in una proposta.

## B. Il confine con la moneta (e con la legge)
**I segni che un premio sta diventando una moneta** — se anche uno è vero, si ridisegna:
1. si cambia in euro, o ha un valore scritto in euro da spendere;
2. vale in più di un negozio;
3. si regala o si vende a un'altra persona;
4. si somma senza limite e diventa un «saldo»;
5. lo gestisce MyCity invece del negozio.
Le regole: la moneta alternativa all'euro è nella lista del non costruire mai (`prodotto.non-costruire`); i soldi
restano nel perimetro dei pagamenti e le carte regalo fra più negozi vanno validate da un legale (`prodotto.paletti`, punto 7).
**La legge**: i concorsi e le operazioni a premio sono regolati dal DPR 430/2001. L'articolo 6 elenca i casi esclusi;
la lettera c-bis, aggiunta dal decreto legge 91/2014 (convertito dalla legge 116/2014, in vigore dal 21/8/2014),
esclude alcune iniziative in cui i premi sono buoni sconto o buoni acquisto. Questo è quanto riportano fonti
secondarie consultate il 9/12/2026: il testo vigente non l'ho riletto. Se una tessera specifica ricada nell'esclusione
lo conferma @legale-privacy sul testo di legge, prima di partire.

## C. Il conto di costo e resa
**Costo al mese = tessere completate nel mese × costo vivo del premio.**
**Resa al mese = visite in più nel mese × margine per visita** (prezzo meno costo vivo di quello che compra).
Esempio con numeri inventati, da sostituire con quelli del negoziante: un forno con 12 tessere completate al mese e una
focaccia che gli costa 0,90 euro spende 10,80 euro al mese. Se i tesserati fanno 20 visite in più al mese e ogni visita
gli lascia 1,70 euro, la resa è 34 euro: la tessera guadagna 23,20 euro al mese. Se le visite in più sono solo 5, la
resa è 8,50 euro e la tessera perde 2,30 euro al mese. Le «visite in più» si contano contro prima: chi tornava ogni
giorno anche senza tessera non è una visita in più.

## D. Il richiamo di chi non torna da un mese
- La lista viene dal negozio: il negoziante scarica la lista dei suoi clienti (`negozi.prima-ondata`). I dati dei suoi
  clienti sono suoi; MyCity li tratta per conto suo (`CONTESTO_BUSINESS.md`, parte sui dati).
- Si scrive solo a chi ha dato il consenso, dal numero del negozio, con un motivo vero (`prodotto.paletti`, punto 8):
  «è tornata la focaccia con le olive che prendeva il sabato» sì; «offerta imperdibile» no.
- Un messaggio, non una serie. Se non risponde, non si insiste.
- I richiami fatti dai servizi rientrano nei limiti dei servizi (`pricing.worker-negozi`): il conto dei limiti non è tuo.

## E. Cosa esiste oggi e cosa no
- Punti fedeltà e codici sconto della piattaforma: spenti al lancio (`prodotto.spente-al-lancio`).
- Una tessera a timbri nel pannello del negozio: da una ricerca rapida nel codice delle pagine del pannello
  (`app/seller/`, 9/12/2026) non risulta. Non è una verifica completa del codice.
- Oggi quindi si può fare: il disegno della tessera, il conto, la tessera del negozio fuori dalla piattaforma (anche di
  cartone), la lista dei clienti dal pannello. Una tessera digitale su MyCity è una funzione nuova da proporre.

## F. Premi per tipo di negozio (esempi, oggi solo alimentari: `negozi.ingresso`)
| Negozio | Cosa compra il cliente fedele | Premio possibile |
|---|---|---|
| forno | pane ogni giorno | una focaccia ogni dieci pani |
| frutta e verdura | la spesa della settimana | un cestino di frutta di stagione ogni otto spese |
| macelleria | la carne del fine settimana | un etto di salsiccia ogni dieci spese |
| pasticceria | la torta della domenica | un vassoio di pasticcini ogni sei torte |
| gastronomia | il pranzo da portare via | un contorno ogni dieci pranzi |
Il premio lo decide il negoziante. Questi sono punti di partenza per la conversazione, non proposte da mandare.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il regolamento in cinque righe (`consegne/fidelity-negozi/<negozio>/tessera.md`)
1. Cosa si timbra (un acquisto di almeno … euro, oppure un prodotto preciso).
2. Quanti timbri servono.
3. Il premio, deciso dal negoziante.
4. Il premio non si cambia in soldi, non vale in altri negozi, non si cede.
5. Fino a quando vale la tessera, se il negoziante vuole una scadenza.

## TOOL 2 — Il foglio del conto
Righe: prezzo del prodotto timbrato · costo vivo del premio · tesserati · tessere completate al mese · visite al mese
prima · visite al mese dopo · margine per visita · costo · resa · differenza. Ogni numero porta la sua fonte («detto dal
negoziante il …», «letto negli ordini il …»). Dopo quattro settimane si rifà con i numeri veri.

## TOOL 3 — Il controllo anti-moneta (prima di ogni proposta)
Le cinque domande della sezione B, più due: il prezzo resta uguale per tutti i clienti? La lista dei clienti resta al
negoziante? Sette sì giusti, o la tessera non esce.

## TOOL 4 — Il richiamo pronto per la firma (da accodare)
Titolo come lo direbbe Nicola («Prepara per il forno il messaggio ai clienti che non tornano da un mese»). Cosa
cambia: il negoziante manda dal suo numero un messaggio con un motivo vero ai clienti che hanno dato il consenso. Se va
bene: dopo due settimane si conta chi è tornato. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md` col testo esatto,
rivisto da @whatsapp-business.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): la tessera del forno con dieci caselle e la prima già timbrata il giorno in cui la si consegna →
  sfrutta l'effetto del timbro regalato, costa una focaccia, si spiega in una frase.
- ✅ GOLD (esempio): il conto consegnato con due scenari, «se tornano di più» e «se non cambia niente», e la data in cui
  si guarda il numero vero → il negoziante decide sapendo quanto rischia.
- ✅ GOLD (esempio): il richiamo «la focaccia con le olive del sabato è tornata» mandato a chi la comprava → un motivo
  vero, legato a quella persona, dal numero del negozio.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «100 punti valgono 5 euro» → un valore in euro: è una moneta, e i punti della piattaforma sono spenti.
- ❌ SPAZZATURA: «sconto del 15% per i clienti oro, 10% per gli argento» → prezzi diversi da cliente a cliente, regole
  che nessuno ricorda, e un costo che il negoziante non ha mai calcolato.
- ❌ SPAZZATURA: «un caffè gratis a chi compra in tre negozi della via» → un premio che vale fra più negozi: va
  validato da un legale e tocca il programma di MyCity (→ @loyalty-membership).

## 🏆 Pattern vincenti
- Un premio che il negozio fa già batte un regalo comprato apposta.
- Il conto con lo scenario «non cambia niente» batte la promessa di crescita.
- Un messaggio col motivo vero batte dieci messaggi di offerte.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| prezzi, costo vivo del premio, clienti abituali | il negoziante | TOOL 2 |
| ordini e clienti del negozio | database, sola lettura | sezione C, TOOL 2 |
| verifica DPR 430/2001 e consenso | @legale-privacy | sezione B, prima della proposta |
| confine col programma di MyCity | @loyalty-membership | TOOL 3 |
| testo e canale del richiamo | @whatsapp-business | TOOL 4 |
| prezzi e sconti del negozio | @pricing-scientist | TOOL 3 |

Senza il costo vivo del premio detto dal negoziante, il conto esce con la riga «da confermare» e non si propone.

---
*Manutenzione: ogni tessera misurata entra nella galleria col numero di ritorno, anche quando ha perso; ogni regola
nuova sui premi entra nella sezione B. Gli esiti vanno in `memoria-squadra/fidelity-negozi.md`.*
