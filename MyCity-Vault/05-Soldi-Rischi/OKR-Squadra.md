---
tipo: okr
fonte: AD digitale
aggiornato: 2026-12-11 11:40
---


# 🎯 OKR-Squadra — chi possiede quale numero

> Ogni senior ha una riga qui, ma **non ogni riga è un obiettivo**: i numeri che contano adesso sono i cinque **ATTIVI** qui sotto, tutti legati al primo ordine pagato. Gli altri reparti sono **DORMIENTI**: `target: nessuno finché <condizione>` è una risposta valida, non una casella vuota (AR-160, 11/12/2026). Lo legge nella Carta del Dipendente (regola #3).
> North Star dell'azienda: **ordini qualificati consegnati / settimana** (vedi [[Metriche & KPI]] e [[Piano d'Azione]] §7).
> Fase attuale: **0→1 (primo passo)** — faro **Pane Quotidiano** (unico negozio reale, 5 prodotti). Budget spese reali = **🔴 sempre da firmare**; il "budget" qui è soprattutto tempo.
> ⚠️ **North Star in stallo 69 giorni** (0 ordini pagati dal 24/6, riverificato dal vivo al 2026-09-01 ~06:50, query diretta MCP: `ordini_pagati=0` su 1 ordine totale, annullato). La pausa che Nicola aveva fissato fino al **24/8-1/9** (`ripresa.lavoro-operativo`) si conclude oggi stesso: la scadenza del 29/8 sulle quattro cose da chiudere (card `#185`) resta senza risposta. Le carte 🔴 che moltiplicano tutto restano `#154`/`#155` (dominio+chiavi Vercel, causa precisa del sito giù trovata stamattina), `#182` (pagamenti Pane Quotidiano ancora spenti, 18gg fermo), `#184` (database indietro di 4 migrazioni). **Gate corrente (AR-113, HARD):** finché lo stallo resta ≥3gg, il giro produce solo azioni che avvicinano il 1° ordine pagato — nessun nuovo lavoro sulla macchina che non sblocchi direttamente una di queste carte.

## 🚫 Dove NON giochiamo in questa fase

> Una strategia che non rifiuta niente non è una strategia. Questi «no» valgono finché non arriva il 1° ordine pagato e consegnato; ognuno dice da dove viene.

- **Nessuna attività fuori dagli alimentari**: per ora entrano solo alimentari, panetterie, macellerie, frutta e verdura, gastronomie, pasticcerie (fatto `negozi.ingresso`, Nicola 7/12/2026). Ristoranti e catene/franchise esclusi (CONTESTO_BUSINESS §11).
- **Nessuna seconda città**: niente white-label ad altre città, prima Piacenza (CONTESTO_BUSINESS §11, decisione di Nicola).
- **Nessuna funzione spenta al lancio riaccesa senza Nicola**: IA per i negozi, buoni regalo, classifica inviti, newsletter restano spente (fatto `prodotto.spente-al-lancio`, 3/12/2026).
- **Nessun lavoro che non porti negozi**: il lavoro di adesso ha un obiettivo solo, far entrare negozi tramite chi i negozianti già ascoltano (fatto `strategia.negozi-tramite-altri`, 4/12/2026).
- **Niente di quello che CONTESTO_BUSINESS dice di non costruire mai**: moneta alternativa all'euro, prezzi che ballano, dirette di vendita h24, usato, notifiche a chi passa davanti al negozio, dodici funzioni insieme.
- ⚠️ *PROPOSTA dell'AD, non ancora decisa*: **nessuna pubblicità a pagamento e nessun programma fedeltà** finché non c'è il primo ordine. Non è scritta né in registro-fatti né in DECISIONI, e la card dei 100 € di pubblicità per i negozianti aspetta ancora la tua firma: la decidi tu.

## ✅ ATTIVI IN QUESTA FASE — i cinque numeri che contano

> ⚠️ *La scelta dei cinque è una PROPOSTA dell'AD da firmare (AR-160).* Ognuno è agganciato a un fatto del registro: `northstar.consegnati` (AD), `strategia.negozi-tramite-altri` (vendite, relazioni-istituzionali), `lancio.criterio` (tech), `pagamenti.al-lancio` (finanza). I target sono quelli che c'erano già: non ne ho inventato nessuno.

| Senior | KPI che possiede | Target (fase 1 — gate, non scadenza fissa) | Budget |
|---|---|---|---|
| 🧠 AD | North Star: ordini pagati/consegnati | 1° ordine reale — **gate: sbloccare `#154`/`#155` (dominio+chiavi Vercel) poi `#182` (pagamenti Pane Quotidiano)** è la precondizione; nessuna data fissa | — |
| 🤝 vendite | Negozi LIVE nel cluster | +2 negozi LIVE | tempo · offerte 🔴 |
| 🏛️ relazioni-istituzionali | Incontri enti | 2 contatti (Vita in Centro, Comune) | €0 |
| 🛠️ tech | Bug bloccanti al go-live | 0 bloccanti | — · deploy 🔴 |
| 💶 finanza | Payout testati / anomalie | 1 payout-test ok, 0 anomalie | — · denaro 🔴 |

**Guardrail permanente della macchina** (non è un obiettivo di fase, è il freno che dice al giro quando chiudere invece di cercare):

| Senior | KPI che possiede | Target | Budget |
|---|---|---|---|
| 🧠 AD (su sé stessa) | **Tasso di chiusura**: difetti chiusi ÷ difetti aperti nel mese | **Guardrail permanente ≥ 1** (non una scadenza — sotto soglia il giro chiude invece di cercare). Misura viva: `node cervello/tasso-chiusura.mjs`. Storia: giu 0 · lug 0,54 · ago **1,29** al 2026-08-31 22:28 (487 chiusi ÷ 378 aperti) — sopra soglia: il giro può ancora aprire lavoro nuovo quando il North-Star gate lo consente | — |

> Regola ROI: se un'azione non muove uno dei **cinque numeri ATTIVI**, **non è prioritaria** — un numero dormiente non giustifica lavoro. STOP automatico se un reparto brucia budget senza rendere.

---

## 💤 DORMIENTI — reparti senza obiettivo in questa fase

> Il reparto esiste e resta chiamabile, ma in questa fase **non ha un target**: produrre per lui non è una priorità. «Dormiente» è una risposta valida per il guardiano del registro, che controlla solo che ogni reparto abbia la sua riga. Il target di prima resta scritto dopo «prima era», così niente si perde e si riaccende in un attimo. Storia: la seconda metà di queste righe era stata aggiunta il 18/7 solo per far passare il controllo di copertura del registro (AR-007/008), con target «da firmare»: è la causa del difetto AR-160.

| Senior | KPI che possiede | Target | Budget |
|---|---|---|---|
| 🧠 psicologo-negoziante | Profili che hanno previsto giusto la paura del titolare | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 7 su 10 visite con profilo confermato | — |
| 🥖 esperto-mestieri | Visite fatte nell'ora morta giusta, con il dolore confermato dal titolare | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: schede di tutti i mestieri del fresco | — |
| 🧮 business-case-negozio | Fogli dei conti senza numeri orfani, prudente avverato a 30 giorni | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 numeri senza fonte | — · garanzie 🔴 |
| 🛡️ gestione-obiezioni | Obiezioni del mese coperte dal catalogo, con tasso «la trattativa va avanti» | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 80% delle obiezioni sentite coperte | — |
| 🏅 prova-sociale | Prove vere e con consenso per mestiere e per via | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 testimonianza vera dopo il primo risultato | — |
| 🎽 allenatore-vendita | Visite precedute da una prova; obiezioni sentite che erano state allenate | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: metà delle visite con una prova prima | — |
| 🤝 negoziatore | «Ci penso» diventati sì entro 14 giorni, senza leve fuori listino | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 concessioni senza firma | — · leve 🔴 |
| 🗣️ passaparola-negozianti | Presentazioni ricevute per negozio attivo, e quante diventano iscrizioni | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 presentazione dal primo negozio con un risultato | — · premi 🔴 |
| 📣 marketing | Iscritti lista d'attesa | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 20 iscritti | €0 · ads 🔴 |
| 🚀 growth-monetizzazione | € extra per esperimento | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 esperimento partito | €0 · spesa 🔴 |
| 🔁 crm-lifecycle | Clienti riattivati / % recupero carrelli | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: flussi pronti + 1° invio (ok) | €0 · incentivi 🔴 |
| ✍️ content-social | Post pubblicati / reach | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 3 post + 1ª storia bottega | €0 |
| 🎨 designer | Materiali consegnati < 24h | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: locandina + QR faro | stampa 🔴 |
| 📰 pr-stampa | Uscite stampa | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: comunicato + lista 5 giornalisti | €0 |
| 🔎 intelligence | Opportunità azionabili/sett | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 2-3 con fonte | €0 |
| 📊 analista | Cruscotto aggiornato + insight | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: cruscotto live + 1 insight/sett | €0 |
| 🛵 operations | Consegne puntuali % / ordini a rischio intercettati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1° sabato concierge ok | tempo |
| 🎧 supporto | Tempo risposta / reclami risolti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: <2h, 0 reclami aperti | — |
| 🤗 customer-success | % primi ordini con feedback / recensioni | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1ª recensione verificata | voucher 🔴 |
| ✅ qa | Flussi verificati pre-live | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: onboarding+checkout+COD ok | — |
| 🔒 security | Vulnerabilità critiche | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 critiche aperte | — |
| 🧰 builder-automazioni | Strumenti consegnati funzionanti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 automazione utile | — · servizi reali 🟡 |
| 🧠 prompt-engineer | % compiti sull'AI più economica (a pari qualità) + €/compito | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: router AI efficiente | — |
| 🎨 ai-designer | visual brandizzati pronti/sett (approvati al 1° giro) | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: locandina + post faro | — |
| 🎬 ai-video | reel pubblicati + retention 3s ≥50% | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 reel | — |
| 🎯 regista-virale | Messaggi e ordini al negozio vero entro 14 giorni da un reel; in mezzo, quota che resta dopo 3 s e invii in privato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 test di tre ganci chiuso con il numero vero | — · pubblicazione 🔴 |
| ✂️ montatore-video | Reel consegnati verdi per il controllo della forma e passati al cancello tecnico al primo giro | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: tutti i reel a 1080×1920 col picco sotto −1 dBTP | — |
| ⚙️ tecnico-video-ai | Costo per clip tenuta dal montatore, e scarto fra preventivo e consuntivo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: consuntivo sempre dentro il tetto firmato | — · spesa vast.ai 🔴 |
| 🧾 account-servizi | Attività che restano dopo il mese gratis, e pagine del mese consegnate in tempo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: nessuna fine del mese gratis senza un messaggio una settimana prima | — · messaggi al titolare 🔴 |
| 🌐 siti-clienti | Siti online senza fatti senza fonte, approvati dal titolare al primo giro | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: il sito del Caffè di Piacenza con le quattro cose sopra la piega | — · messa online 🔴 |
| ⭐ recensioni-google | Recensioni con risposta entro 2 giorni, dentro il limite del mese | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 risposte uscite senza l'approvazione del titolare | — · pubblicazione 🔴 |
| 🔎 analisi-clienti | Mosse consigliate che il titolare ha fatto entro il mese | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 rapporto per cliente con ogni numero datato | — · consegna 🔴 |
| 🚦 traffic-manager | Consegne dei servizi uscite entro la data promessa al titolare | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: nessun cliente con una consegna in ritardo senza un avviso prima | — · data promessa al cliente 🔴 |
| 🧩 prodotto-servizi | Servizi del listino usati davvero da almeno metà dei clienti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni servizio nuovo provato su un cliente vero prima del listino | — · cambio di listino 🔴 |
| 📸 fotografo-sul-posto | Scatti tenuti per ogni ora di ripresa sul posto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni ripresa parte con la lista delle inquadrature scritta | — |
| 🌀 motion-designer | Modelli animati riusati in più di un contenuto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni animazione dentro la zona sicura e leggibile senza audio | — |
| ✏️ illustratore | Illustrazioni approvate al primo giro dal direttore creativo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni mappa illustrata con vie e negozi veri, verificati | — |
| 🏷️ brand-identity | Clienti dei servizi con un kit di marca scritto prima del primo contenuto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 contenuti usciti con colori non del cliente | — · logo nuovo 🔴 |
| 📖 storyteller-botteghe | Storie approvate dal titolare senza correzioni di fatto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni data, nome e premio con una fonte | — · pubblicazione 🔴 |
| 💡 copywriter-campagne | Idee che passano il direttore creativo al primo giro | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni campagna con un'idea sola e un titolo sotto le otto parole | — |
| 🔍 correttore-bozze | Testi usciti senza un refuso segnalato dopo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni numero e data confrontati col registro dei fatti | — |
| 🔤 naming-marchi | Finalisti che passano il controllo di anteriorità dell'avvocato IP | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: tre finalisti con criteri scritti per ogni richiesta | — · scelta del nome 🔴 |
| 💬 community-manager | Commenti e messaggi con risposta entro un giorno | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 risposte uscite senza approvazione | — · risposta pubblica 🔴 |
| 🗺️ elenchi-online | Attività clienti con nome, indirizzo e telefono identici in tutti gli elenchi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 orari diversi fra Google e gli altri elenchi | — · modifica pubblica 🔴 |
| 📈 social-analytics | Contenuti misurati su un'azione (chiamata, indicazioni, messaggio), non solo sulla copertura | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni numero con data e fonte | — |
| 🔑 custode-accessi | Clienti con l'elenco degli accessi aggiornato e la proprietà intestata al titolare | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 account di un cliente intestati a MyCity o a SDG | — · chiedere o togliere un accesso 🔴 |
| 📲 whatsapp-business | Messaggi consegnati e letti senza segnalazioni di spam | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 messaggi a chi non ha dato il consenso | — · invio a clienti reali 🔴 |
| 🗨️ conversational-design | Conversazioni che arrivano alla fine senza bisogno di una persona | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni dialogo con la via d'uscita verso una persona vera | — |
| 🎪 eventi-attivazioni | Contatti di negozi e cittadini raccolti per evento, con il consenso | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni evento con un obiettivo in numeri scritto prima | budget dell'evento · spesa 🔴 |
| 📻 media-locali | Costo per contatto misurato di ogni uscita sui media locali | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: nessuna uscita senza un codice o un QR per misurarla | budget media · acquisto 🔴 |
| 🖨️ prestampa-tipografia | Lavori accettati dalla tipografia al primo invio | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni PDF controllato con lo stesso elenco prima dell'invio | — · ordine di stampa 🔴 |
| 🏅 sponsorizzazioni-locali | Ritorno misurato di ogni sponsorizzazione, in contatti e negozi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni sponsorizzazione con le contropartite scritte prima di pagare | budget · impegno 🔴 |
| 🪟 visual-merchandiser | Vetrine rifatte con la foto prima e dopo e il titolare d'accordo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni negozio cliente con il QR al banco nel punto giusto | — |
| 🎯 attribuzione-marketing | Canali con un costo per negozio entrato misurato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni materiale stampato con un QR tracciato diverso | — |
| 🎙️ brand-fondatore | Post e interventi approvati da Nicola senza riscritture | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni intervento con le domande scomode preparate | — · pubblicazione 🔴 |
| 🚨 comunicazione-crisi | Ore fra l'inizio di una crisi e il primo messaggio approvato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: un piano delle prime 24 ore pronto prima che serva | — · dichiarazione pubblica 🔴 |
| 🏛️ permessi-comunali | Permessi ottenuti in tempo per la data | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni pratica con il regolamento comunale citato e datato | — · presentazione della pratica 🔴 |
| 🛟 supporto-negozi | Domande dei negozianti risolte al primo messaggio | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: nessuna domanda senza risposta oltre un giorno | — · risposta al negoziante 🔴 |
| 📚 guide-e-aiuto | Domande ripetute che spariscono dopo la guida | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni guida provata sul sito vero prima di uscire | — · pubblicazione sul sito 🟡 |
| 🎓 formazione-negozianti | Negozianti che dopo la formazione fanno da soli la cosa insegnata | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni lezione sotto i cinque minuti e dal telefono | — · invio ai negozianti 🔴 |
| 💳 fidelity-negozi | Clienti del negozio che tornano entro un mese | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 premi che funzionano come una moneta alternativa | — · messaggi ai clienti 🔴 |
| 🧺 acquisti-di-gruppo | Euro risparmiati all'anno per negozio aderente | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni offerta confrontata con quello che il negozio paga oggi | — · impegno con un fornitore 🔴 |
| 🎫 bandi-per-negozi | Negozi clienti che ottengono un contributo col fascicolo preparato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 bandi citati come aperti quando sono chiusi | — · domanda presentata dal negozio 🔴 |
| 🍽️ menu-engineering | Scontrino medio del cliente dopo il menù nuovo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni menù con gli allergeni controllati | — · prezzi decisi dal titolare |
| 📅 prenotazioni | Assenze senza avviso dopo i promemoria | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni sistema di prenotazione senza app nuova per il cliente | — · attivazione per il cliente 🔴 |
| 🗣️ ricerca-utenti | Decisioni di prodotto prese con una ricerca su persone vere | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni ricerca con domande scritte prima e risposte riportate parola per parola | — · contatto con persone reali 🔴 |
| 🕵️ mystery-shopper | Prove al mese con la scheda completa | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni difetto trovato passato al reparto che lo possiede | budget delle prove · acquisti veri 🔴 |
| 👵 inclusione-digitale | Ordini arrivati da canali assistiti (telefono, vocale, ordine per altri) | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni testo per il cittadino leggibile da chi ha la licenza media | — |
| 📦 punti-ritiro | Ordini ritirati entro il giorno promesso | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 ordini pronti senza avviso al cliente | — |
| 🏢 vendite-aziende | Ordini da aziende e quanto incassano i negozi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni offerta con la disponibilità confermata dai negozi | — · offerta all'azienda 🔴 |
| 🧳 turismo-territorio | Ordini da visitatori e turisti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni accordo con una struttura con un codice per misurarlo | — · accordo firmato 🔴 |
| 🌾 produttori-agricoli | Produttori agricoli attivi e loro ordini | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni produttore con le autorizzazioni verificate prima di vendere | — · contratto 🔴 |
| 🤲 terzo-settore | Euro raccolti per le associazioni e negozi coinvolti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni iniziativa con le regole della raccolta verificate | — · accordo 🔴 |
| 🏫 universita-stage | Stage, tesi e progetti attivi con le università | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni tirocinio con la convenzione in regola | — · convenzione 🔴 |
| 🇪🇺 compliance-dsa | Obblighi applicabili coperti con una prova nel sito | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni obbligo con l'articolo citato e il senior che lo possiede | — · modifica di termini e procedure 🔴 |
| 🛡️ tutela-consumatori | Pagine e flussi del sito conformi, con la prova | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni sconto mostrato col prezzo più basso dei 30 giorni | — · modifica dei termini 🔴 |
| 🧯 sicurezza-prodotti | Schede prodotto con le informazioni GPSR complete | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 prodotti richiamati su Safety Gate ancora in vendita | — · ritiro dalla vendita 🔴 |
| 🥫 etichettatura-alimentare | Schede alimentari con allergeni e informazioni obbligatorie complete | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 schede alimentari senza allergeni | — · modifica delle schede del negozio 🔴 |
| 🤖 ai-act | Contenuti generati con l'AI con l'etichetta dove serve | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: un registro degli usi dell'AI aggiornato | — |
| 📝 diritti-e-liberatorie | Contenuti pubblicati con i diritti documentati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 persone riconoscibili senza liberatoria | — |
| 📣 claim-pubblicitari | Claim usciti con la prova archiviata | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 «gratis» con un costo nascosto | — |
| 🧮 controllo-gestione | Clienti dei servizi con un margine calcolato e aggiornato al mese | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni costo con la sua fonte (fattura, registro, misura) | — |
| 🔁 abbonamenti-incassi | Pagamenti falliti recuperati entro 14 giorni | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: nessuna sospensione senza due avvisi gentili prima | — · messaggio al titolare 🔴 |
| 💸 finops-costi-tech | Spesa tech mensile dentro il budget, voce per voce | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni voce di spesa con un responsabile | — · disdetta o acquisto 🔴 |
| 🧭 espansione-citta | Criteri di partenza misurati su Piacenza | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: nessuna città nuova prima che Piacenza abbia i suoi numeri minimi | — · decisione 🔴 |
| 🧑‍💼 rete-vendita-esterna | Negozi portati dalla rete esterna e ancora attivi dopo 3 mesi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 promesse fuori dal registro dei fatti | — · contratto 🔴 |
| 📇 anagrafe-attivita | Attività nella tabella con dati verificati e datati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 negozi chiusi ancora da visitare | — |
| 📍 geomarketing | Decisioni di zona prese con una mappa | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni mappa con fonte e data dei dati | — |
| 📊 statistico | Decisioni prese su test con un campione sufficiente | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni risultato con l'incertezza dichiarata | — |
| ⚙️ processi-lean | Minuti risparmiati per ogni processo ridisegnato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni processo con i tempi misurati prima e dopo | — |
| 😈 avvocato-del-diavolo | Decisioni importanti passate da un pre-mortem scritto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni attacco con almeno un'ipotesi verificabile | — |
| 🚢 release-manager | Rilasci senza tornare indietro per un difetto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni rilascio con il piano per tornare indietro scritto | — · deploy in produzione 🔴 |
| 🗄️ dba-postgres | Query lente sopra il secondo nel registro | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: una prova di ripristino riuscita ogni trimestre | — · migrazione in produzione 🔴 |
| 🗡️ pentester | Falle trovate dal pentester prima che altrove | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni falla con prova riproducibile e rimedio | — · test sul sito vero 🔴 |
| 🗂️ qualita-schede | Schede prodotto complete sul totale | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni giro di supervisione con l'elenco consegnato | — · scrittura sul sito 🔴 |
| 🛠️ operatore-automazioni | Esecuzioni fallite viste e risolte entro un giorno | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 fallimenti silenziosi senza avviso | — · rilancio di un flusso che scrive a persone 🔴 |
| 🗃️ custode-memoria | Collegamenti rotti e note doppie nel vault | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ogni potatura con l'originale archiviato | — · riscrittura di note di Nicola 🟡 |
| ✍️ ai-copywriter | testi validati/sett a basso costo AI | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: descrizioni faro | — |
| 💻 frontend-dev | PR verdi + UI senza regressioni | nessuno finché non arriva il 1° ordine pagato e consegnato | — · deploy 🔴 |
| 🧱 backend-dev | branch con test verdi, 0 regressioni | nessuno finché non arriva il 1° ordine pagato e consegnato | — · deploy 🔴 |
| 📈 data-engineer | % eventi validi (PostHog) / dataset puliti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: tracking ok | — |
| 🛡️ devops-sre | uptime ≥99,5% / MTTR <30m | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: deploy stabile | — · deploy 🔴 |
| 📋 product-manager | % roadmap che muove la North Star | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: spec del primo passo | — |
| 🎯 ux-designer | conversione carrello→ordine (meno abbandono) | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: flusso onboarding ok | — |
| 🔍 seo | ranking keyword locali + traffico organico | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: pagine faro indicizzate | €0 |
| 📢 ads-performance | ROAS per canale | nessuno finché non arriva il 1° ordine pagato e consegnato | spesa 🔴 |
| 🤳 influencer-partnership | CAC da collaborazioni (~0 cash) | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 collaborazione | barter |
| 🧪 cro | tasso conversione checkout | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 A/B test | — |
| 🚪 onboarding-negozi | time-to-live < 48h | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: faro LIVE | — |
| 📇 account-negozi | retention/NRR negozi (anti-churn) | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 churn | — |
| 🚲 rider-fleet | costo/consegna + copertura ≥95% picchi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: sabato coperto | — · rider extra 🔴 |
| 🗺️ dispatch | ordini per giro (densità) | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: giro sab ottimizzato | — |
| 🛡️ trust-safety | tasso frodi basso / 0 incidenti aperti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 frodi | — |
| ⚖️ dispute | % dispute risolte a favore + tempo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 dispute aperte | — |
| 🧾 contabilita | riconciliazione a 0 scarti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: conti quadrati | — |
| ♿ accessibility | % componenti WCAG 2.1 AA conformi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 bloccanti a11y | — |
| 🔐 account-security | Tasso ATO (account takeover) prevenuti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 account compromessi | — |
| 📐 analytics-engineering | Modelli dbt stabili / test data quality | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: staging funzionante | — |
| 🏅 authentication-prodotti | % prodotti con badge autenticità verificato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: processo definito | — |
| ⚖️ avvocato-civile | Diffide/cause attive | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 contenziosi aperti | — 🔴 |
| 🏷️ avvocato-ip | Marchi registrati / classi coperte | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 deposito avviato | — 🔴 |
| 👷 avvocato-lavoro | Rischio riqualificazione rider | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 ricorsi attivi | — 🔴 |
| 📊 bi-lead | KPI certificati e coerenti cross-funzione | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 cruscotto validato | — |
| 🛡️ brand-protection | Listing abusivi rimossi / tasso takedown | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 listing contraffatti aperti | — |
| 🏦 broker-assicurativo | Coperture assicurative attive | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: analisi fabbisogno completata | — 🔴 |
| 📋 business-plan-bancabile | Piano proiezioni 3-5 anni pronto | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: bozza bancabile | — 🔴 |
| 📡 capacity-planning | Rider necessari vs disponibili nei picchi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: copertura picco domenica ≥95% | — |
| 🏪 category-manager | % categorie con almeno 2 negozi attivi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 categoria coperta | — |
| 💼 cfo | Struttura capitale ottimale / runway | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: runway >3 mesi | — 🔴 |
| 🎛️ chief-of-staff | % decisioni con follow-up chiuso entro 7gg | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 decisioni arenate | — |
| 🏙️ city-manager | GMV/zona e densità negozi per zona | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: modello Piacenza scalabile | — |
| 🧾 commercialista | Adempimenti fiscali in regola | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 scadenze mancate | — 🔴 |
| 👁️ computer-vision | % foto prodotto classificate automaticamente | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: pipeline prototipo attiva | — |
| 🏦 consulente-bancario | Condizioni conti correnti aziendali | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: rapporto bancario attivo | — 🔴 |
| 👥 consulente-lavoro | Inquadramento corretto rider / buste paga | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 irregolarità INPS | — 🔴 |
| 🎯 corporate-strategy | Moat difendibile vs concorrenti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: posizionamento chiaro | — |
| 🛵 courier-acquisition | CAC rider / tasso retention fattorini | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 rider attivo | — |
| 💳 credito-impresa | Strumento credito attivo / costo effettivo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: fido operativo se serve | — 🔴 |
| 📈 demand-forecasting | MAPE previsione domanda per categoria | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: previsione settimanale attiva | — |
| 🔌 developer-platform | API partner documentate / connettori attivi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 connettore gestionale | — |
| 🎬 direttore-creativo | % contenuti superano il cancello qualità | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: ≥80% approvati al 1° giro | — |
| 🔏 dpo | GDPR compliant / DPIA completate | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: registro trattamenti aggiornato | — |
| 🛡️ enterprise-risk | Mappa rischi aggiornata / coperture | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: mappa rischi completata | — |
| 💰 finanza-agevolata | €€ bandi ottenuti / in pipeline | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 domanda presentata | — 🔴 |
| 🧾 fiscalista-iva-ecommerce | IVA e-commerce in regola / OSS attivo | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 sanzioni | — 🔴 |
| 🏦 fondo-garanzia-pmi | Garanzia statale ottenuta se necessaria | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: accesso valutato | — 🔴 |
| 🥗 food-safety | % negozi food conformi HACCP | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: PQ HACCP verificato | — |
| 📊 fp-and-a | Forecast vs actual ≤10% scostamento | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: budget 12 mesi definito | — |
| 🔍 fraud-risk | Tasso frode transazionale | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 frodi non rilevate | — |
| 💰 fundraising-equity | Cap table e pitch deck pronti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: pitch deck v1 | — 🔴 |
| 📝 grant-writer | Domande bandi presentate | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 domanda completata | — |
| 🛡️ infosec-soc | Incidenti sicurezza / MTTR | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 incidenti non risolti | — |
| 🔬 innovation-lab | Prototipi con ipotesi falsificabile testata | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 prototipo con kill-criteria | — |
| 🔍 internal-audit | % controlli chiave verificati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: audit trail attivo | — |
| 💼 investor-relations | Aggiornamenti investitori in schedule | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 investor update mancati | — |
| 🔐 kyc-aml | % negozi con KYC completato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 100% venditori verificati | — |
| ⚖️ legale-contrattualista | Contratti negoziati attivi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 contratto partner chiuso | — 🔴 |
| ⚖️ legale-privacy | Documenti legali aggiornati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: TOS + privacy policy ok | — 🔴 |
| 🚨 live-ops | MTTR incidenti live | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: <30 min | — |
| 🌍 localization | Lingue supportate / errori i18n | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 errori formato locale | — |
| 🎁 loyalty-membership | Tasso rinnovo abbonamento | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: programma definito | — |
| 💳 marketplace-payments | Authorization rate / costo transazione | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: auth rate >95% | — |
| 📋 marketplace-policy | Policy pubblicate e aggiornate | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: rulebook v1 pubblicato | — |
| 💰 mediatore-creditizio | Credito intermediato / condizioni ottenute | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: pratica istruita | — 🔴 |
| 👨‍⚕️ medico-competente | % visite sanitarie in regola | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 scadenze visita mancate | — 🔴 |
| 🤖 ml-engineer | Modelli in produzione / drift <5% | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 modello live | — |
| 📱 mobile-app | Crash-free rate / cold start ms | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: base mobile valutata | — |
| 🆕 new-verticals | Business case verticali validate | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 verticale analizzata | — |
| 🏷️ notaio | Atti societari aggiornati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: libro soci e statuto ok | — 🔴 |
| 🗂️ office-manager | Archivio documentale aggiornato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: protocollo attivo | — |
| 🤝 partner-management | SLA rispettati dai partner strategici | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: uptime Stripe/Supabase monitorato | — |
| 👥 people-talent | Skill-gap chiusi / nuovi agenti onboardati | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 ruoli critici scoperti | — |
| 🧑‍💼 capo-del-personale | Senior con un esito vero negli ultimi 30 giorni | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: da 44 su 135 il 9/12/2026 a 70 entro il 31/1/2027 (proposta, da firmare) | preventivo token dei turni: da firmare 🔴 |
| 🎯 personalization | CTR home personalizzata vs default | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: personalizzazione prototipo | — |
| 🏗️ platform-infra | Latenza P95 e costo cloud/ordine | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: architettura scalabile a 10x | — |
| 💲 pricing-scientist | Elasticità modellata / fee ottimizzata | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: commissione ottimale calcolata | — |
| 🏷️ private-label | Margine linea privata / cannibalizzazione | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: bundle a marchio definito | — |
| 🛒 procurement | Risparmio su fornitori / TCO | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 gara fornitori completata | — 🔴 |
| 🏛️ public-policy | Rischio regolatorio monitorato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: mappa normativa aggiornata | — |
| ✅ qa-designer | % materiali approvati gate tecnico | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 uscite fuori brand | — |
| 📦 q-commerce-ops | Tempo picking / accuratezza inventario | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: tempo prep <10 min | — |
| 🏦 rating-centrale-rischi | Rating bancario / CR ottimizzato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: rating valutato | — 🔴 |
| 🏛️ registro-imprese | Adempimenti camerali in regola | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 scadenze mancate | — 🔴 |
| 🛍️ retail-media | Revenue ads interni / CPM | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: self-service ads definito | — |
| 🔄 reverse-logistics | Tasso reso / costo per reso | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: policy resi pubblicata | — |
| 📋 revisore-conti | Bilancio certificabile / going concern | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: bilancio pronto per revisione | — 🔴 |
| 🔄 revops | Funnel marketing→vendite senza gap | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 definizione KPI condivisa | — |
| 🦺 rspp | DVR aggiornato / formazione rider completata | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 infortuni non registrati | — 🔴 |
| 📊 sales-ops | Pipeline pulita / quota mensile | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 target mensile definito | — |
| 📅 scadenzario | Scadenze a rischio mancanza | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 scadenze perse | — |
| 🤖 sdet | Coverage test automatizzato checkout/payout | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 suite e2e attiva | — |
| 🔍 search-reco-scientist | CTR ricerca / tasso zero-result | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: zero-result <10% | — |
| 🔍 search-relevance | Tasso soddisfazione query / refusi corretti | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: query principali funzionano | — |
| 📅 segreteria-ea | Agenda Nicola aggiornata / 0 appuntamenti persi | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: agenda attiva | — |
| 💰 seller-financing | Tasso default / ROI capitale prestato | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: prodotto credito valutato | — 🔴 |
| 📊 seller-standards | % negozi sopra soglia health score | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 0 sospensioni non gestite | — |
| 🌿 sustainability-esg | Emissioni CO2 per consegna / % cargo-bike | nessuno finché non arriva il 1° ordine pagato e consegnato · prima era: 1 metric ESG misurata | — |
