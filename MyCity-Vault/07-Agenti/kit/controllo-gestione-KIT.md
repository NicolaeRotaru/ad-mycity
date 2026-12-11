---
tipo: kit-mestiere
ruolo: controllo-gestione
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · consegne/finanza/2026-10-29-costi-e-commissioni.md · MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md
---

# 🧰 KIT MESTIERE — controllo-gestione (sapere quanto costa un reel prima che qualcuno lo venda)

> Un servizio può vendere benissimo e perdere soldi a ogni cliente. Lo si scopre solo se ogni costo ha un nome, una
> fonte e un cliente a cui appartiene. Questo kit contiene la differenza fra contribuzione e costo pieno, il metodo dei
> costi a tempo, le voci di un cliente dei servizi, il conto di un ordine del marketplace calcolato dai fatti, le regole
> sui costi fissi e su chi non paga. Una regola non si piega: **un costo senza fonte è una stima, e si scrive «stima»**.
> Un margine costruito su cifre a occhio porta a tagliare il cliente sbagliato.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Contribuzione e costo pieno: due margini, due domande
| Passo | Cosa si toglie | Cosa resta | A quale domanda risponde |
|---|---|---|---|
| ricavo incassato | — | i contanti ricevuti nel mese | quanto è entrato davvero |
| meno costi diretti | visite e ore di SDG, clip, stampa, consumo dell'AI misurato | **margine di contribuzione** | tengo o lascio questo cliente? |
| meno quota di costi fissi | infrastruttura, strumenti, canoni | **margine pieno** | il listino regge nel lungo periodo? |

Per decidere su un cliente si usa la contribuzione: se è positiva, il cliente paga una parte dei fissi che ci
sarebbero comunque. Il costo pieno serve per il prezzo di listino, e lo usa @pricing-scientist.

## B. I costi a tempo (il metodo di Kaplan e Anderson)
Servono due numeri soli. ① Quanto costa un'unità di tempo di una risorsa: costo della risorsa nel mese diviso le ore
che può lavorare davvero (la pratica dice circa l'80-85% di quelle teoriche, per pause e spostamenti). ② Quanto tempo
prende ogni attività: una visita, un montaggio, una risposta a una recensione. Costo dell'attività = ① × ②.
Per SDG la capacità è nel registro: una squadra fa circa 70 visite al mese (`pricing.abbonamento`). Il costo della
squadra non è nei fatti: si chiede a Nicola com'è pagata SDG e si scrive la risposta con la data.

## C. Le voci di un cliente dei servizi, e da dove vengono
Le quantità al mese sono quelle di `pricing.abbonamento` (versione gratis e abbonamento da 100 euro, dieci volte i limiti).
| Voce | Cosa la fa salire | Fonte del costo |
|---|---|---|
| visite di SDG | 1 al mese nella versione gratis, 2 nell'abbonamento | registro delle uscite, ore misurate |
| foto e video | 30 e 10 contro 300 e 100 | ore di SDG; costo per clip da @tecnico-video-ai |
| storie e contenuti | 30 storie e 15 contenuti contro 300 e 150 | consumo dell'AI misurato nel Pannello (`ad.uso-e-crediti`) |
| sito | 5 pagine e 2 modifiche contro 7 e 20 | ore di lavoro, registro delle modifiche del cliente |
| stampa | kit del negozio, QR e vetrofania (`logistica.consegne-e-kit`) | fattura della copisteria |
| strumenti | software e cloud usati per quel cliente | conto per voce di @finops-costi-tech |

## D. Il conto di un ordine del marketplace, calcolato dai fatti
Ricavi di MyCity: il 10% del venduto (`pricing.commissione`) e quello che il cliente paga per la consegna
(`consegna.promessa`). Costo: il compenso del fattorino, 3 euro per il giro più 1 euro per ogni negozio in più
(`logistica.compenso-fattorino`). Costi ancora da misurare: la commissione di incasso della carta (dal sensore Stripe,
quando è collegato) e la quota dei costi fissi.
| Carrello | Consegna pagata | Fattorino | 10% | Resta prima di carta e fissi |
|---|---|---|---|---|
| 1 negozio, 15 euro, fascia | 3 | 3 | 1,50 | 1,50 |
| 1 negozio, 15 euro, veloce | 4 | 3 | 1,50 | 2,50 |
| 1 negozio, 8 euro, fascia | 4 | 3 | 0,80 | 1,80 |
| 2 negozi, 15 e 12 euro, fascia | 4 | 4 | 2,70 | 2,70 |
| ritiro in negozio, 15 euro (`ritiro.in-negozio`) | 0 | 0 | 1,50 | 1,50 |

Al lancio il fattorino è Nicola: il compenso si conta lo stesso, come costo figurativo, per sapere cosa costerà con un
partner delle consegne. **Contrasto da far chiarire:** `pricing.mycity_gratuita` dice che quello che il cliente paga
per la consegna va ai corrieri; `logistica.compenso-fattorino` dice che l'euro della veloce e quello della spesa
piccola restano a MyCity. Finché Nicola non dice quale vale, la tabella mostra tutte e due le letture.

## E. I costi fissi e la regola della soglia
I costi fissi dichiarati sono in `finanza.costi_infrastruttura` (circa 302 euro al mese; confermate solo le cifre di
Nicola, il resto è stima). Alcuni costi non entrano nei conti finché l'utile netto non arriva a circa 5.000 euro al
mese (`finanza.soglia-costi-extra`): amministrazione, assicurazioni, app store. Anche il commercialista resta sospeso: la partita IVA è rinviata (`fiscale.partita-iva`).
Il conto li elenca a parte, sotto «sospesi per regola», così nessuno li dimentica e nessuno li conta due volte.
Attenzione alla spirale della ripartizione: se togli un cliente perché la quota di fissi lo mette in rosso, i fissi
restano e ricadono sugli altri, che a loro volta sembrano in perdita. Si decide sulla contribuzione.

## F. Chi non paga, e perché si conta
- Tropico Latino ha l'abbonamento incluso e serve a misurare quanto vale l'abbonamento (`clienti.tropico-premium`).
- SDG ha l'abbonamento incluso per regola (`sdg.premium-incluso`).
- Il primo mese dell'abbonamento è gratis, una volta per attività (`pricing.abbonamento`).
- La versione gratis non si paga mai: il suo costo, diviso per gli abbonati che ne nascono, è il **costo per abbonato
  acquisito**. È il numero che dice se la versione gratis funziona (`strategia.linee-ricavo`).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda margine del cliente (nella sua cartella `consegne/clienti/<attività>/`)
Intestazione: attività, versione, mese, stato (mese gratis, pagante, incluso). Poi:
| Voce | Quantità | Costo | Fonte | Misura o stima |
|---|---|---|---|---|
In fondo: incassato del mese, contribuzione, margine pieno con la ripartizione A e con la ripartizione B, una frase di giudizio.

## TOOL 2 — Le due ripartizioni dei fissi
Ripartizione A: per ore di SDG del mese (chi ha avuto più visite porta più fissi). Ripartizione B: per consumo dell'AI
misurato nel Pannello. Si calcolano tutte e due; se un cliente passa da verde a rosso cambiando regola, il giudizio è
«dipende dalla regola» e la scelta della regola va a Nicola, con @finanza e @fp-and-a d'accordo.

## TOOL 3 — Il conto dell'ordine
La tabella della sezione D si rifà ogni volta che cambia uno dei tre fatti (`consegna.promessa`,
`logistica.compenso-fattorino`, `pricing.commissione`). Prima di pubblicarla si fa girare `node cervello/coerenza-fatti.mjs`
per essere sicuri che nessun file vivo porti valori vecchi.

## TOOL 4 — La chiusura del mese, in quest'ordine
1. contanti incassati per cliente da @abbonamenti-incassi; 2. fatture dei fornitori da @contabilita; 3. spesa tecnologica
per voce da @finops-costi-tech; 4. consumo dell'AI per negozio dal Pannello; 5. uscite e ore di SDG. Il conto va in
`consegne/finanza/margini/AAAA-MM.md` (la sottocartella la crei tu), con data e ora in testa.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Versione gratis, novembre [esempio]: 6 attività, 6 visite di SDG, 18 ore in tutto [registro]. Ne è nato
  1 abbonato. Costo per abbonato acquisito: 18 ore di SDG più la quota dell'AI.» → misura la versione gratis come un
  investimento, con un numero che si può confrontare mese dopo mese.
- ✅ GOLD: «Il cliente è in rosso con la ripartizione A e in verde con la B: dipende dalla regola, contribuzione
  positiva, raccomando di tenerlo» → non nasconde la scelta della regola e decide sulla cosa giusta.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Ogni reel ci costa 15 euro» senza fonte → è una cifra a occhio; diventa un prezzo, il prezzo
  diventa un listino, e nessuno sa più da dove venga.
- ❌ SPAZZATURA: il conto del mese con dentro PEC, notaio e assicurazioni → sono sospesi per regola
  (`finanza.soglia-costi-extra`): il margine sembra peggiore del vero e porta a decisioni sbagliate.

## 🏆 Pattern vincenti
- La fonte tra parentesi accanto a ogni cifra batte qualunque nota in fondo.
- Due ripartizioni affiancate battono una sola regola presentata come verità.
- Un cliente si giudica al terzo mese, mai nel mese gratis.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| uscite e ore di SDG per cliente | registro delle visite, SDG | sezione B e TOOL 1 |
| come è pagata SDG | Nicola | sezione B, costo dell'unità di tempo |
| costo per clip | @tecnico-video-ai | sezione C |
| spesa tecnologica per voce | @finops-costi-tech | sezione C e TOOL 4 |
| contanti incassati per cliente | @abbonamenti-incassi | TOOL 1, incassato |
| fatture dei fornitori | @contabilita | sezione C, stampa e strumenti |
| commissione di incasso della carta | sensore Stripe, quando collegato | sezione D |

Senza le ore misurate di SDG il conto si consegna lo stesso, con la riga «ore di SDG: stima» ben visibile.

---
*Manutenzione: ogni conto chiuso lascia nel kit il costo standard aggiornato (visita, clip, sito) con la data; ogni
contrasto fra fatti trovato va a Nicola. Gli esiti vanno in `memoria-squadra/controllo-gestione.md`.*
