---
tipo: kit-mestiere
ruolo: statistico
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/tasso-chiusura.mjs · cervello/esperimenti-regole.mjs · 90-Memoria-AI/esperimenti-crescita.json
---

# 🧰 KIT MESTIERE — statistico (con tre ordini non si fa una tendenza)

> MyCity lavora con numeri piccoli: pochi negozi, pochi ordini, pochi contatti alla settimana. Coi numeri piccoli il
> caso fa rumore forte, e il rumore sembra una notizia. Questo kit contiene gli intervalli che funzionano anche con pochi
> casi, il conto di quanti casi servono per un test, le regole sulla durata, il disegno dei sondaggi, le trappole del
> ragionamento e il verdetto in tre colori. Una regola non si piega: **nessun numero esce senza la sua incertezza**. Un
> «+50%» senza «su quanti» è il modo più veloce per far lavorare la squadra su un fantasma.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Le proporzioni piccole: l'intervallo di Wilson e la regola del tre
Una proporzione è «quanti su quanti»: 4 iscritti su 31 contattati. Con pochi casi la formula di scuola sbaglia, e dà
intervalli che scendono sotto zero. Si usa l'intervallo di Wilson (TOOL 2), che regge anche con 5 o 10 casi.
- 4 su 31 (12,9%): l'intervallo al 95% va da circa 5% a 29%. Il numero «vero» può essere il doppio o la metà.
- **Regola del tre:** se su *n* casi gli eventi sono zero, il limite alto al 95% è circa 3/*n*. Zero reclami su 30
  ordini vuol dire «fino al 10%», non «zero per sempre».

## B. I conteggi: ordini al giorno, iscrizioni alla settimana
Le cose che si contano nel tempo seguono di solito la legge di Poisson: la loro variabilità cresce con la media. Con una
media di 4 al giorno, un giorno da 1 o da 8 capita senza nessun motivo. Per confrontare due periodi:
- si usano periodi della stessa lunghezza e dello stesso tipo (settimana intera contro settimana intera);
- si tiene conto delle feste e dei giorni speciali: dicembre, il 4 luglio di Sant'Antonino, i giorni in cui Pane
  Quotidiano è chiuso;
- un cambio da 2 a 3 non è un +50%: è un numero che sta dentro il caso.

## C. Quanti casi servono per un test A/B
Un test A/B confronta due versioni (A e B) mostrate a gruppi diversi. Regola pratica (80% di probabilità di vedere
l'effetto, errore del 5%): casi per gruppo ≈ 16 · p · (1 − p) / d², dove *p* è il tasso di partenza e *d* la differenza
che si vuole vedere.
| Tasso di partenza | Differenza da vedere | Casi per gruppo, circa |
|---|---|---|
| 10% | +10 punti (da 10% a 20%) | 150-200 |
| 10% | +5 punti | 580 |
| 30% | +10 punti | 340 |
| 50% | +10 punti | 400 |
Con i volumi di oggi molti test non si chiudono in tempi utili. La risposta onesta allora è: «non testabile adesso;
decidi col giudizio, scrivi cosa ti aspetti e misura dopo». È meglio di un test che dura sei mesi.

## D. Durata e sbirciate
- La durata si decide prima, in settimane intere, così ogni giorno della settimana pesa uguale.
- Chi guarda il risultato ogni giorno e si ferma quando «vince» trova vincitori falsi molto più spesso del 5% promesso.
- Se serve guardare prima, si usano regole di stop scritte in anticipo (test sequenziali): si scrivono nella scheda del TOOL 1.
- Un test fermato prima per motivi esterni (una festa, un guasto) si dichiara «interrotto», non «perso».

## E. I sondaggi
- Il margine d'errore di una percentuale è circa 1/√n: con 100 risposte è ±10 punti, con 400 è ±5.
- Il margine vale solo se chi risponde somiglia a chi non risponde. Venti negozianti che hanno risposto per amicizia non
  sono «i negozianti di Piacenza»: è un campione di comodo, e si scrive.
- Domande neutre: «Quanto usa WhatsApp col negozio?» e non «Non trova comodo ordinare su WhatsApp?».
- Una domanda, un'idea; le scale sempre uguali; le domande delicate in fondo.
- Il sondaggio mandato a persone vere è 🔴: si prepara il testo, si accoda, lo firma Nicola.

## F. Le trappole del ragionamento
| Trappola | Come si riconosce | Cosa si fa |
|---|---|---|
| regressione verso la media | si interviene sui peggiori e «migliorano» | si confronta con peggiori non toccati |
| confronti multipli | venti numeri guardati, uno «significativo» | soglia più severa (Bonferroni: 0,05 diviso il numero dei confronti) |
| paradosso di Simpson | il totale dice una cosa, ogni gruppo il contrario | si guarda gruppo per gruppo |
| sopravvivenza | si studiano solo i negozi rimasti | si contano anche quelli usciti |
| correlazione e causa | due numeri salgono insieme | si cerca un gruppo di controllo |
| stagione | dicembre contro novembre | si confronta lo stesso tipo di periodo |

## G. Il verdetto in tre colori
- ✅ **effetto**: l'intervallo non comprende lo zero e il campione era quello previsto.
- ❌ **nessun effetto**: il campione bastava a vedere la differenza minima, e non c'era.
- ⚪ **non si sa**: il campione è troppo piccolo. È il verdetto che `cervello/tasso-chiusura.mjs` dà sotto 5 casi. Non è
  una bocciatura, ed è vietato leggerlo come ❌.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del test, scritta prima (`consegne/statistica/AAAA-MM-GG-<test>.md`)
Ipotesi in una frase · metrica esatta (come la definisce @bi-lead) · tasso di partenza · differenza minima che conta ·
casi per gruppo (sezione C) · durata in settimane · regola di stop · chi lancia il test e con quale colore. La scheda si
scrive prima del via. Chi possiede l'esperimento lo registra in `MyCity-Vault/90-Memoria-AI/esperimenti-crescita.json`.

## TOOL 2 — I calcoli in una riga di node
```js
// intervallo di Wilson al 95% per k successi su n casi
const wilson=(k,n,z=1.96)=>{const p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-m,c+m];};
// casi per gruppo per vedere una differenza d partendo da p
const casi=(p,d)=>Math.ceil(16*p*(1-p)/(d*d));
```
Si incolla in `node -e` e si scrive nella consegna il comando usato, così chiunque può rifare il conto.

## TOOL 3 — Il verdetto per chi decide (cinque righe)
1. Il numero, con su quanti casi.
2. L'intervallo.
3. Il verdetto: ✅, ❌ o ⚪.
4. Cosa vuol dire per la decisione.
5. Cosa servirebbe per saperne di più: quanti casi o quanti giorni.

## TOOL 4 — Il controllo del sondaggio, prima che parta
Chi riceve e perché proprio loro · quante risposte servono per il margine voluto · ogni domanda è neutra · nessuna
domanda chiede due cose · le scale sono uguali · il testo passa da @legale-privacy se raccoglie dati personali · la
spedizione è accodata come 🔴.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Zero reclami su 30 consegne (esempio): il tasso vero può arrivare al 10%, regola del tre» → nessuno
  festeggia lo zero, e si sa quante consegne servono per stringere la stima.
- ✅ GOLD: la scheda di un test scritta prima, con «durata 3 settimane intere, stop solo per guasto» → il risultato vale
  qualunque cosa esca, perché nessuno ha potuto scegliere quando fermarsi.
- ✅ GOLD: «⚪ dopo 2 settimane: per decidere ne servono altre 6, oppure si decide col giudizio e si misura dopo» → la
  decisione torna a Nicola con due strade chiare e il loro costo.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «il nuovo testo converte il 33% contro il 20%» senza dire che erano 1 su 3 e 1 su 5 → due persone
  hanno deciso il «vincitore», e il numero sembra solido solo perché ha la percentuale.
- ❌ SPAZZATURA: un test fermato il terzo giorno «perché B stava vincendo» → sbirciare e fermarsi quando conviene
  produce vincitori falsi, e la regola che ne nasce dura finché non smette di funzionare.
- ❌ SPAZZATURA: «non funziona» detto dopo 8 casi → un campione così piccolo non può bocciare niente: era ⚪, e un'idea
  buona è stata buttata.

## 🏆 Pattern vincenti
- «Su quanti» sempre accanto alla percentuale, nella stessa frase.
- La scheda del test scritta prima vale più del calcolo fatto dopo.
- Il ⚪ detto chiaro risparmia più lavoro di qualunque ✅.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| dati di esito con la data della lettura | @analista (database in sola lettura) | sezioni A e B |
| la definizione esatta di ogni numero | @bi-lead | TOOL 1, metrica |
| i test sul sito e gli esperimenti di ricavo | @cro, @growth-monetizzazione | TOOL 1 e TOOL 3 |
| la previsione come linea di base | @demand-forecasting | sezione B |
| il registro degli esperimenti | `esperimenti-crescita.json` | TOOL 1 |

Senza dati di esito il verdetto è ⚪ per definizione: si consegna lo stesso, con quanti casi servono.

---
*Manutenzione: ogni verdetto ribaltato dalla realtà entra in galleria col perché; ogni regola nuova sulla durata o sui
campioni entra nelle sezioni C e D. Gli esiti vanno in `memoria-squadra/statistico.md`.*
