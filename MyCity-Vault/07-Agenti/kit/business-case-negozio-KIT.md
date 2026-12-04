---
tipo: kit-mestiere
ruolo: business-case-negozio
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-03 · i prezzi NON stanno qui: si leggono ogni volta dal registro dei fatti
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[SQUADRA-CONQUISTA-NEGOZI]] · CONTESTO_BUSINESS.md §5 e §13
---

# 🧰 KIT MESTIERE — business-case-negozio (il conto che il titolare capisce in un minuto)

> Un negoziante decide coi conti della sua cassa, non con le promesse. Questo kit contiene le formule, il foglio a tre
> scenari, le fonti ammesse per i confronti e gli esempi di conti onesti e gonfiati. Una regola lo attraversa tutto:
> **i prezzi di MyCity non si scrivono qui**. Cambiano (tra il 27/11 e il 2/12/2026 il listino è già cambiato), e
> vivono in una casa sola: `MyCity-Vault/90-Memoria-AI/registro-fatti.json`.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le tre voci dell'offerta, e dove leggerle
| Voce | Cosa vuol dire per il negozio | Dove si legge il valore di oggi |
|---|---|---|
| Stare su MyCity | entrare e restare non ha un costo fisso | `pricing.mycity_gratuita` |
| La percentuale sul venduto | una parte di ogni ordine che passa dalla piattaforma, su tutti gli ordini | `pricing.commissione` |
| Gli abbonamenti ai servizi | foto e video, social, sito, scheda Google, in tre livelli | `pricing.abbonamento`, `sdg.abbonamenti` |
Prima di ogni conto si rileggono le tre righe del registro e si scrive nel foglio la data in cui sono state lette.
Se due righe sono in contrasto non si sceglie da soli: nel foglio si scrive il contrasto e si chiede a Nicola. L'unico già
chiuso: `negozi.modalita-demo` (27/11) dice che senza abbonamento la vetrina non si vede; `pricing.mycity_gratuita` (1-3/12)
dice che il negozio entra gratis, si vede e vende («Sì, entra e vende», Nicola, 1/12): il conto usa la seconda.

## B. Le formule che servono davvero
- **Incasso netto per ordine** = scontrino medio × (1 − percentuale MyCity).
- **Margine per ordine** = incasso netto − costo della merce − costi variabili (packaging a carico del negozio).
  Se il titolare dà solo il margine lordo in percentuale: margine ≈ scontrino × margine lordo − percentuale MyCity × scontrino − packaging.
- **Ordini al mese per ripagare un abbonamento** = canone mensile ÷ margine per ordine, arrotondato per eccesso.
- **Ordini nuovi vs ordini spostati** — un ordine via MyCity di un cliente che sarebbe venuto comunque in negozio non è incasso nuovo: per quella parte si paga la percentuale senza un guadagno in più. Nel conto si separa sempre la quota di clienti nuovi (stima prudente) da quella dei clienti già suoi.
Ogni calcolo si rifà con un comando (`node -e "…"`) prima di consegnare: un errore di aritmetica davanti a un commercialista costa la fiducia di tutto il resto.

## C. I tre scenari
| Scenario | Come si costruisce | A cosa serve |
|---|---|---|
| **Prudente** | pochi ordini nuovi, la maggior parte da clienti già suoi, scontrino più basso | dire cosa succede se va male: deve restare sopportabile |
| **Atteso** | ordini tarati sui negozi simili già dentro (dati dell'@analista), oppure dichiarati come stima | la previsione onesta |
| **Buono** | quello che succede se il primo valore del mestiere funziona bene | mostrare il potenziale, mai come promessa |
Finché i negozi dentro sono pochi, lo scenario atteso **è una stima** e lo si scrive in grande.

## D. Il confronto onesto con le alternative
- **Piattaforme di consegna a percentuale** — la ricerca riporta commissioni del 15-30% (`CONTESTO_BUSINESS.md` §2.1). Per usare un numero preciso di un concorrente serve una fonte pubblica con la data; altrimenti si usa la forchetta della ricerca, citandola.
- **Agenzie web** — il costo tipico si prende da preventivi pubblici o dal listino storico di `agenzia.listino`, sempre con la data.
- **Non fare niente** — ha un costo: clienti che comprano altrove, invenduto. Si stima con la stessa prudenza delle altre voci, e si scrive come stima.
- **Il valore che il cliente resta suo** — i contatti dei clienti restano del negozio (`prodotto.paletti`): è un vantaggio vero rispetto alle piattaforme, ma non si traduce in euro inventati.

## E. Gli errori che fanno crollare la fiducia
- Sommare il tempo risparmiato agli euro, come se fosse incasso.
- Presentare il fatturato come guadagno.
- Usare un prezzo letto in un documento vecchio invece che nel registro.
- Uno scenario unico, sempre quello buono.
- Dimenticare che la percentuale vale anche sui clienti che il negozio aveva già (`pricing.commissione`).
- Prometterle un risultato: la garanzia è una leva 🔴 di Nicola, la prepara @negoziatore.

## F. Gli aiuti pubblici per il negozio
Voucher delle Camere di Commercio e crediti d'imposta possono abbassare il costo per il negozio, ma **si citano solo se
aperti oggi**, con la fonte e la scadenza, verificati da @finanza-agevolata. La memoria di @vendite registra già un
bando chiuso promesso per errore (FESR Commercio Emilia-Romagna, chiuso il 23/6/2026): mai più.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il foglio dei conti (una pagina per Nicola; al titolare si lascia solo se la chiede, con i soli numeri del registro e i suoi)
```
NEGOZIO: <nome>       PREZZI LETTI DAL REGISTRO IL: <AAAA-MM-GG HH:MM>
I SUOI NUMERI: scontrino medio <€> · margine lordo <%> (fonte: <detto dal titolare / stima>)
SU OGNI ORDINE VIA MYCITY LE RESTANO: <€> di incasso, circa <€> di margine
STARE SU MYCITY: <costo fisso dal registro> → conviene dal primo ordine se il costo fisso è zero
SE SCEGLIE UN ABBONAMENTO <nome>: servono <N> ordini al mese per ripagarlo
             PRUDENTE        ATTESO          BUONO
ordini/mese  <n>             <n>             <n>
margine/mese <€>             <€>             <€>
L'IPOTESI PIÙ FRAGILE: <quale, e cosa la renderebbe solida>
```

## TOOL 2 — Il controllo prima di consegnare
- [ ] ogni prezzo ha la data del registro accanto
- [ ] ogni numero del negozio dice da dove viene
- [ ] il calcolo è stato rifatto con un comando e torna
- [ ] lo scenario prudente è scritto per primo e resta sopportabile
- [ ] la percentuale è scritta in chiaro, mai nascosta
- [ ] nessuna parola «garantito», «sicuro», «raddoppia»

## TOOL 3 — Il ritorno a 30 e 60 giorni
| Negozio | Scenario atteso | Ordini veri a 30 gg | Ordini veri a 60 gg | Lezione |
|---|---|---|---|---|
Quando il reale sta sotto il prudente, la tabella dei pareggi per mestiere si corregge e si avvisa @pricing-scientist.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- **Gastronomia [ESEMPIO coi prezzi del 3/12/2026].** Scontrino 25 €, margine lordo 55%, detti dal titolare: dopo il 10% restano 22,50 € di incasso e circa 11 € di margine per ordine; stare su MyCity non ha un fisso; per un abbonamento servono canone ÷ 11 € ordini al mese. → oro perché usa i numeri del negozio, dice la percentuale e traduce il pareggio in vassoi.
- **Il prudente scritto per primo.** «Se arrivano solo ordini di clienti che già vengono da lei, MyCity le costa la percentuale e non le porta clienti nuovi: per questo partiamo dalla vetrina gratuita e guardiamo i numeri tra tre settimane.» → oro perché dice il rischio vero prima che lo trovi il titolare.
- **Il confronto con fonte.** «Le piattaforme di consegna trattengono dal 15 al 30% (ricerca sui negozianti, agosto 2026).» → oro perché il numero ha la sua fonte e la sua data.

## ❌ SPAZZATURA
- «Con MyCity +30% di fatturato, investimento recuperato in un mese.» → spazzatura perché è un numero senza fonte e una promessa: viola `ONESTA-RULES.md`.
- «Guadagno stimato: 800 € al mese (ordini + 2 ore al giorno risparmiate).» → spazzatura perché somma tempo ed euro, e nessuno può verificarla.
- «Il canone è quello scritto sul volantino di luglio.» → spazzatura perché il prezzo è vecchio: il registro dice altro, e il titolare si sentirà ingannato alla prima fattura.

## 🏆 Pattern vincenti
I suoi numeri · la percentuale in chiaro · il pareggio in ordini · tre scenari · la data dei prezzi · l'ipotesi fragile dichiarata.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| Scontrino medio e margine detti dal titolare | il conto vero invece di quello tipico | Tool 1 |
| Le righe `pricing.*` del registro | i prezzi di oggi | sezione A, Tool 1 |
| Ordini veri dei negozi già dentro (@analista) | lo scenario atteso tarato | sezione C, Tool 3 |
| Commissioni pubbliche dei concorrenti, con data (@intelligence) | il confronto onesto | sezione D |
| Bandi e crediti d'imposta aperti (@finanza-agevolata) | il costo netto per il negozio | sezione F |

Finché mancano i numeri del negozio, il foglio usa quelli tipici del mestiere e porta in testa «conto indicativo: mancano i suoi numeri».

---
*Manutenzione: a ogni cambio di prezzo nel registro si rifà la tabella dei pareggi per mestiere; a 30 e 60 giorni da
ogni ingresso si compila il Tool 3. Gli esiti vanno in `memoria-squadra/business-case-negozio.md`.*
