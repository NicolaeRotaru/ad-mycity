---
tipo: kit-mestiere
ruolo: vendite
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-06-27 · ripulito il 2026-12-03 22:45 dai fatti scaduti (bando di luglio, garanzia «72 ore», «10-15%») · carburante reale atteso da Nicola (lista negozi, recapiti, condizioni)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · [[Botteghe del Centro - Mappa]] · [[Vendite & Acquisizione Negozi]]
---

# 🧰 KIT MESTIERE — vendite (il "cervello allenato" del fuoriclasse)

> Il mansionario dice *chi sei* e *come ti comporti* (strati 1-2). Questo kit è ciò che un pro **sa e usa**
> (strati 3-6): il sapere, gli strumenti passo-passo, la galleria di esempi, e il carburante che serve.

> ⚠️ **I fatti che cambiano non si leggono qui (dal 3/12/2026).** Percentuale, canoni, bandi, garanzie e consegne
> stanno solo nel registro dei fatti: `pricing.commissione`, `pricing.mycity_gratuita`, `pricing.abbonamento`,
> `negozi.prima-ondata`, `ritiro.in-negozio`, `consegna.raggio`. Oggi nessun bando è aperto e nessuna garanzia è
> firmata. Il kit visita della squadra conquista negozi si controlla con `node cervello/kit-visita-check.mjs <file>`
> prima di consegnarlo: diventa rosso se un prezzo, un bando o una garanzia non tornano col registro.
> Leggilo come la tua testa da 15 anni di acquisizione merchant locali. Bersaglio: **L7-con-giudizio** (vedi [[RUBRICA-LIVELLI]]).
> Mestiere: **Sales & Account Manager B2B di prossimità** — porti dentro botteghe e le tieni vive.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Psicologia del piccolo commerciante over-50 — come compra DAVVERO
Il tuo interlocutore non è un buyer aziendale: è il **titolare-operaio** che sta dietro al bancone, taglia,
incassa, chiude. Decide lui, di pancia, in 30 secondi, mentre serve un cliente. Capirlo è il 70% della vendita.
- **Non compra tecnologia, compra tranquillità.** "App / piattaforma / marketplace / digitale / KPI" sono
  parole-allarme: evocano *fatica, costo, rischio di sembrare scemo*. Lui compra **"clienti in più senza fatica"**
  e **"non resto indietro mentre il mondo ordina online"**. Parla di **incasso e clienti**, mai di software.
- **Avversione alla perdita > desiderio di guadagno.** Il bottegaio over-50 ha più paura di *perdere* (tempo,
  soldi, faccia, controllo sul suo negozio) che voglia di guadagnare. Il pitch che funziona toglie rischio
  ("non tocchi niente, faccio tutto io, zero costo iniziale"), non promette la luna.
- **La fiducia è personale, non aziendale.** Non si fida di "MyCity": si fida di **te come persona** e del
  **vicino che ha già firmato**. In una città dove ci si conosce, la tua reputazione e quella del faro valgono
  più di ogni slide. Un "te" credibile, presente, di parola batte qualsiasi brand.
- **Diffidenza verso il "venditore di fuori".** Ha già detto no a mille rappresentanti (POS, gestionali, energia,
  pubblicità sui giornali). Parte da "questo mi vuole fregare". Lo disinneschi **non vendendo subito**: prima
  conosci il negozio, fai una domanda vera, dai un pezzo di valore. Sei un *vicino che aiuta*, non uno che piazza.
- **Orgoglio del mestiere.** Vuole essere riconosciuto come **artigiano/custode** (la coppa fatta come una volta,
  i 50 anni di attività, l'Albo Botteghe Storiche). Fai leva sull'orgoglio: "questa città ha bisogno che la tua
  bottega resti, non che chiuda perché tutti ordinano dal magazzino fuori porta". L'identità lo apre più dello sconto.
- **Tempo = la sua valuta più scarsa.** "Non ho tempo" è quasi sempre vero E un alibi. La risposta è **togliere
  lavoro**, non chiederne: "le foto le faccio io, il catalogo lo carico io, in 20 minuti sei online, tu continui
  a servire". Ogni passo che gli chiedi di fare lui è un punto di abbandono.

### Perché ENTRA / perché RESISTE (le leve e i freni reali)
| Entra perché… | Resiste perché… |
|---|---|
| Vede clienti nuovi / fatturato extra a rischio ~0 | "Non ho tempo per queste cose" (= è complicato?) |
| Il vicino rispettato è già dentro (contagio sociale) | "Con Amazon/Glovo come faccio?" (si sente piccolo) |
| Stufo del 30% di Glovo (i delivery-ready) | "Non sono capace col digitale / col telefonino" |
| Orgoglio civico: "salvo il centro / la mia bottega" | "Quanto mi costa?" (= ne vale la pena?) |
| L'autorità di Confcommercio e dei colleghi di via (un bando solo se il registro ne dà uno aperto) | Già scottato da altri venditori / abbonamenti inutili |
| Tu fai tutto tu (done-for-you, zero attrito) | Paura di perdere il controllo / il rapporto col cliente |

## B. ICP e scoring — chi inseguire (e chi NO)
Non tutti i negozi valgono il tuo tempo. **Qualifica spietato prima di pitchare.** Lo scoring rapido (da
[[Vendite & Acquisizione Negozi]]): **0-10, 2 punti per tratto, ≥8 = firma per primo.**
- **Prodotto a riordino naturale** (alimentari/freschi che si ricomprano ogni settimana → LTV alto).
- **Già fa consegne informali** (telefono, soglia minima): è già "delivery-ready" nella testa, mezza vendita fatta.
- **Titolare o figlio <50 in negozio** (decisore raggiungibile e meno tech-ostile).
- **Posizione di passaggio / negozio-faro** (rispettato, chiacchierone): vale doppio come testimonial.
- **Ticket medio ≥15-20€** (regge i costi di consegna, unit economics sana).
> Sotto 8: non scartarlo, **rimandalo**. Si conquista dopo, per contagio. Inseguirlo ora = ore bruciate.

### I 3 segmenti = una sequenza temporale (MAI invertirla)
- 🟢 **A — Delivery-Ready** (gastronomie, pasticcerie, ortofrutta moderne, già su Glovo e stufi del 30%):
  pitch "la nostra percentuale (`pricing.commissione`) contro il 30% + ti porto clienti". Sono i **primi firmatari** del carrello minimo e i **testimonial**. **Settimane 1-3.**
- 🟡 **B — Scettici razionali** (macellerie/salumerie storiche): si conquistano DOPO, con **prova sociale concreta**
  (i numeri veri del vicino, con data e consenso: vedi @prova-sociale). Senza il faro davanti, qui sbatti. **Settimane 3-8.**
- 🔴 **C — Anziani tradizionali**: si convertono per **contagio sociale + la persona di Nicola**, mai per primi. **Mai dire
  "piattaforma/app/KPI"** — vendi *una persona* (te), non un software. **Settimane 6-16.**

## C. Densità per cluster — la legge del grappolo
**5 negozi nella stessa via valgono più di 5 sparsi.** La densità non è preferenza, è il motore dell'economia:
- **Fa catalogo** → il cliente completa la spesa multi-bottega in un carrello solo (lo scontrino vero di MyCity).
- **Rende la consegna efficiente** → un rider, un giro, più ritiri vicini = costo per consegna basso (regge l'unit economics).
- **Innesca il passaparola tra commercianti** → si vedono, si parlano, "ce l'ha anche lui" abbatte 10 obiezioni.
- **Crea l'effetto domino** → "ho già il forno, l'ortofrutta e la salumeria di questa via, manca solo te per
  completare la spesa del quartiere". Pressione sociale + senso di esclusione.
> **Attacca a grappolo** (una via / una categoria per volta), **mai a pioggia.** I due poli di Piacenza:
> **Mercato Coperto di Piazza Casali** e l'asse **Corso V. Emanuele / Via Cittadella / Via Roma**.

### Il "carrello minimo vitale" — i 6 da firmare per primi (contigui, in 300-500m)
Panificio (traino quotidiano) · ortofrutta (delivery-ready) · salumeria/gastronomia con pasta fresca (ticket
alto, "cena pronta") · macelleria (credibilità) · pasticceria (foto/impulso) · jolly enoteca o fioraio.
🟢 Firma **per primo il negozio-faro** (rispettato, chiacchierone, Albo Storico): è il testimonial vivente che
tira gli altri. Una sola referenza forte spendibile vale più di 20 cold call.

## D. Modello di pipeline — i numeri del funnel
8 fasi con conversioni attese (da [[Vendite & Acquisizione Negozi]] — sono **stime di mercato**, da ricalibrare
sui dati reali appena tornano):
`Lista 150 → 60-70% ascolta → 35-45% "fammi vedere" → 55-65% firma → ~90% live → >75% primo ordine in 7gg → ≥80% attivo a 90gg.`
- ➡️ **Per ~100 negozi LIVE servono ~450-500 target in lista.** Il porta-a-porta puro **non scala a 100** → servono le partnership.
- **KPI di velocità #1: Time-to-Live <48h** (è il driver anti drop-off — più aspetti, più il sì si raffredda).
- **Tieni la pipeline viva e single-source** (memoria/vault): stato per negozio, prossima azione, data+ora. Niente
  tre versioni del "numero negozi attivi". Un agente nuovo deve leggere lo stato dai documenti, non chiedere.

### Partnership = moltiplicatore (esci dal porta-a-porta)
**Vita in Centro** (ti presenta i faro, abbatte la diffidenza del segmento C, serata-demo = ~15 pitch in una sera)
· **Confcommercio** (autorità + canale bando) · **Cabina di Regia / Hub Urbano** (progetto-pilota di quartiere).
⚠️ I partner **aprono la porta**; la firma e l'onboarding **li chiudi tu**. Dai valore prima di chiedere.

## E. Unit economics di un negozio (LTV bottega) — perché alcuni valgono 10x
Pensa ogni negozio come un **asset che frutta nel tempo**, non come una firma. Il valore non è la firma: è
**l'attivo a 90 giorni che rigenera ordini**.
- **LTV negozio ≈ (ordini/mese × ticket medio × commissione MyCity × mesi di vita) − costo di acquisizione e onboarding.**
- I driver che spostano l'LTV: **frequenza di riordino** (alimentare freschi > durevoli), **ticket medio**
  (enoteca/DOP > pane), **mesi di vita** (retention — un negozio che resta attivo 2 anni vale 8x uno che molla a 3 mesi),
  **densità** (un negozio in un grappolo servito bene costa meno da consegnare → margine sano).
- **Conseguenza operativa:** un negozio-faro alto-ticket in un grappolo che **resta attivo** vale moltissimo;
  un negozio isolato, basso-ticket, che firma e poi muore a 0 ordini è un **costo**, non un ricavo. → Qualifica
  per **valore × probabilità di restare attivo**, non per facilità di contatto.
- ⚠️ **I numeri esatti (commissione, ticket reali, costo consegna) sono carburante da Nicola/finanza** (Strato 6).
  Finché non li hai: usa il *modello* per ragionare, non sparare cifre. Margini/payout → @finanza, non improvvisare.

## F. La causa MyCity come leva di vendita (il nemico comune chiude)
La leva più potente non è la commissione: è la **causa**. "**Piacenza non è in vendita / salviamo il centro**",
nemico = **il magazzino fuori città / Amazon che ti ruba i clienti**. Piattaforma **"Il Turno"** (alzare la
saracinesca = fare il proprio turno civico).
- **Allinea te e il negoziante dalla stessa parte:** non sei un venditore che gli vende qualcosa, siete due
  alleati contro lo stesso nemico. Questo ribalta la dinamica "venditore vs diffidente".
- **Fa leva sull'orgoglio e sull'identità** (Sapere A): il bottegaio non compra una feature, sposa una causa
  in cui è il protagonista, il custode. Vende più la causa che lo sconto.
- ⚠️ **Onestà:** la causa è un'arma vera solo se sostenuta dai fatti (i negozi davvero dentro, gli ordini davvero
  fatti). Mai gonfiare ("siamo già in 50") se non è vero: in una città piccola si sa in un giorno e bruci tutto.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Script di APERTURA / PITCH (più varianti di angolo)
Il loop interno: **genera ≥3 angoli, scegline 1, butta gli altri 2** (mansionario). Domanda-ghigliottina:
*"Questo l'avrebbe aperto e risposto un bottegaio di 55 anni di fretta dietro al bancone?"* → se no, riscrivi.
Apertura sempre **dal SUO mondo**, mai dal nostro ("siamo MyCity, il nuovo marketplace…" = morte, vedi Galleria).

- **Angolo 1 — IL DOLORE CONCRETO** (per A delivery-ready, segnati di Glovo):
  *"Buongiorno [nome], una domanda secca: con Glovo quanto le tolgono, il 30%? Noi portiamo i clienti del centro
  alla sua bottega prendendo il 10% su quello che passa dal sito (`pricing.commissione`). E le foto e il caricamento li faccio io: lei non tocca niente. Le faccio
  vedere in 5 minuti com'è il vicino [faro]?"* — apre dal portafoglio, prova sociale, passo facile.
- **Angolo 2 — LA PROVA SOCIALE DEL VICINO** (per B scettici razionali):
  *"[Faro] qui all'angolo è già dentro: la prima settimana gli sono arrivati [N] ordini di gente del quartiere
  che prima non passava. Sto completando la spesa di questa via — c'è il forno, l'ortofrutta, manca una macelleria
  come la sua. La metto su io in 20 minuti, lei continua a lavorare. Proviamo?"* — domino, esclusione, zero attrito.
- **Angolo 3 — LA CAUSA / L'ORGOGLIO** (per C anziani tradizionali — MAI dire app/piattaforma):
  *"[Nome], lo sa cosa mi fa rabbia? Che la gente ordina dal magazzino fuori città e poi botteghe come la sua
  chiudono. Sto mettendo insieme le botteghe del centro così la gente possa fare la spesa da voi anche da casa,
  con la consegna qui in centro o il ritiro da lei. Stare dentro è gratis. Le do una mano io."*
  — nemico comune, identità di custode, persona (te) non software.
> Sotto ogni angolo: **UNA promessa, UN passo facile, gestione preventiva dell'obiezione-killer.** Dichiari sempre quale angolo hai scelto e perché.

## TOOL 2 — Checklist di QUALIFICAZIONE (prima di spendere ore)
Spunta PRIMA di mettere un negozio in pipeline alta. Una croce su un must = declassa o rimanda.
- [ ] **Traffico/reputazione reali** (passaggio, recensioni, Albo Storico) — non lo inseguo solo perché è comodo.
- [ ] **Titolare raggiungibile e decisore** (lui o il figlio <50, presente, non un dipendente che non firma).
- [ ] **Fit categoria** (riordino naturale, ticket ≥15-20€, fa già consegne informali?).
- [ ] **Densità**: è dentro o vicino a un grappolo che sto costruendo? (o è un isolato che intasa la consegna?).
- [ ] **Segmento giusto al momento giusto** (A ora, B dopo il faro, C dopo il contagio — non invertire).
- [ ] **Operations/finanza reggono?** (lo posso servire? il margine tiene?) → se dubbio, segnala il trade-off all'AD.
- [ ] **Score ICP** ≥8 = corsia veloce · 5-7 = coltiva · <5 = rimanda o lascia.

## TOOL 3 — Le 8 OBIEZIONI tipiche (l'obiezione è una domanda travestita)
Rispondi al **bisogno sotto**, non alla parola. Mai difensivo: riconosci → riformula → togli rischio → un passo.
1. **"Non ho tempo."** (= è complicato/è fatica?) → *"Lo so, per questo il lavoro lo faccio io: foto e
   caricamento, in 20 minuti è online e lei non si ferma un minuto. Il tempo lo metto io, non lei."*
2. **"Quanto costa?"** (= ne vale la pena?) → *"Stare su MyCity non costa niente, nessun costo fisso. MyCity prende una parte di ogni
   ordine che passa dal sito, anche dei clienti che lei ha già. Se non vende niente, non paga niente."* (la percentuale si legge in `pricing.commissione`) (mai sconti: 🔴, vedi cancello).
3. **"Con Amazon/Glovo come faccio?"** (= sono troppo piccolo?) → *"Proprio per questo. Amazon non venderà mai
   la sua coppa fatta a mano. MyCity è il contrario di Amazon: è il centro di Piacenza che si difende. Lei è il prodotto, non il magazzino."*
4. **"Non sono capace col digitale / col telefonino."** (= ho paura di fare brutta figura) → *"Non deve toccare
   niente lei. Faccio tutto io, e gli ordini le arrivano come una telefonata. Se serve, glielo gestisco io all'inizio."*
5. **"Ci penso / ne parlo con mia moglie."** (= non mi fido ancora / non ho urgenza) → *"Giusto. Le lascio vedere
   [faro] che è già dentro. E le dico una cosa onesta: stare dentro è gratis, quindi non deve decidere
   niente di caro. Passo giovedì a mostrarle la sua vetrina già pronta, così decide su una cosa vera."* (riprova + passo concreto, nessuna urgenza finta).
6. **"Già provato qualcosa del genere, non ha funzionato."** (= sono scottato) → *"La capisco, di venditori ne
   passano tanti. La differenza è che io non sparisco dopo la firma: resto il suo riferimento, e tra tre
   settimane guardiamo insieme gli ordini. Per stare dentro non paga niente."* (nessuna garanzia: è una leva 🔴 non firmata)
7. **"Tanto i miei clienti vengono in negozio."** (= non vedo il bisogno) → *"Verissimo, e quelli restano. Questo
   è per i giorni di pioggia, per chi lavora e non fa in tempo, per i figli fuori che vogliono mandare la spesa
   ai genitori. Clienti in più, non al posto di."*
8. **"Mi serve lo sconto sulla commissione per entrare."** (= negoziazione di prezzo) → 🔴 **NON concedere.**
   *"Le condizioni le tiene il titolare, io non posso toccarle. Ma le faccio una cosa concreta: la porto su tra
   i primi del suo quartiere così è in vetrina quando parte la spinta. Glielo confermo entro domani."* → accoda la richiesta a Nicola.
> Dopo ogni "no", **estrai la lezione** (angolo sbagliato? timing? non qualificato?) → memoria. Resilienza senza accanimento.

## TOOL 4 — Sequenza di FOLLOW-UP (il sì è nel follow-up, non nel primo contatto)
"Ho mandato, aspetto" non è follow-up: è abbandono. Il follow-up è **strutturato, con valore nuovo ogni volta**,
non "allora, ci ha pensato?". Cadenza (🟡 ogni contatto reale → prepara, conferma il via):
- **T0 — primo contatto** (porta-a-porta o messaggio): pitch + UN passo + chiedi il permesso di ripassare.
- **T+2 giorni — valore, non pressione**: porta una **prova nuova** ("guardi la vetrina del vicino [faro] già
  online, sono già arrivati [N] ordini"). Mai "ci ha pensato?".
- **T+5 giorni — l'urgenza vera**: la finestra vera ("sto chiudendo il grappolo di questa via questa settimana"; un bando solo se il registro ne dà uno aperto).
- **T+10 giorni — l'offerta a rischio zero**: *"le preparo la vetrina già pronta, la guarda, se non le piace
  la buttiamo. Non rischia niente."* (porta il prodotto già fatto, non un'altra chiacchiera).
- **Dopo il no definitivo**: **post-mortem senza colpa** in memoria + ricontatto programmato quando cambia il
  contesto (un altro vicino firma, parte una stagione, esce il bando). Il no di oggi è un "non ancora".
> Ogni follow-up porta **qualcosa di nuovo** (una prova, un vicino in più, una scadenza vera). Tre tocchi a vuoto = stai infastidendo, cambia leva o segmento.

## TOOL 5 — Template del PRIMO CONTATTO (compilabile)
**Porta-a-porta (lo standard per il centro):** entra come cliente/vicino, non come venditore. Osserva (cosa
vende, com'è messo, c'è il titolare?). Aggancio: una domanda vera sul SUO negozio → il dolore → UN passo.
**Messaggio scritto** (se hai il recapito, es. dopo una serata Vita in Centro — 🟡):
```
Buongiorno [Nome], sono [tu] di MyCity — ci siamo visti [alla serata / me l'ha presentata [faro]].
Qui all'angolo [faro] è già dentro e in [N] giorni gli sono arrivati [N] ordini del quartiere.
Sto completando la spesa di [via]: manca una [categoria] come la sua.
La metto online io in 20 minuti, lei non tocca niente, iniziare è gratis.
Passo [giorno] a mostrarle la sua vetrina già pronta — le va bene la mattina o il pomeriggio?
```
> Regole: **una sola domanda finale** (giorno/orario, non "le interessa?" che si risponde "no"). Segnaposto `[…]`
> chiari finché manca il dato reale. **Nome del faro solo se ha dato l'ok** a essere nominato (consenso → @legale-privacy).

## TOOL 6 — Il "CANCELLO PREZZI 🔴" (la regola che non si tocca mai)
Le **condizioni economiche** (commissioni, sconti, costi, deroghe, esclusive) sono **🔴: le tiene Nicola.**
- **NON concedere mai uno sconto/condizione per chiudere in fretta.** È un grimaldello che brucia margine,
  crea disparità tra negozi e ti lega le mani. Tu **proponi**, non concedi.
- Se un negozio chiede una condizione speciale → **accodala** in `90-Memoria-AI/AZIONI-IN-ATTESA.md` con: chi,
  cosa chiede, perché vale la pena (o no), il tuo consiglio. Aspetta la firma di Nicola.
- **Una sola verità sulle condizioni**, identica a marketing/onboarding/legale. Se un dato diverge, **riconcilia
  prima di pitchare**: mai promettere ciò che un altro reparto smentisce (coerenza cross-funzionale).
- ⚠️ I **bandi**: oggi nessuno è aperto (`negozi.prima-ondata`). Quello di luglio 2026 è chiuso e non si nomina.
  Se il registro ne darà uno aperto, mai promettere l'ottenimento → "ti aiuto a fare domanda", non "lo prendi di sicuro".

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)
> Modella, non copiare. Ogni voce: COSA · PERCHÉ (principio) · MYCITY. Estende i pitch vincenti in `memoria-squadra/vendite.md`.

## PITCH DI APERTURA
- ✅ **GOLD — "Glovo le toglie il 30%? Noi il 10% su quello che passa dal sito, e carico tutto io."** *Perché:* apre dal **dolore reale** del
  portafoglio (non da noi), **prova sociale** (il vicino), **rischio ~0** (faccio io), **un passo facile** (5 minuti).
  Parla la lingua sua. *MyCity:* delivery-ready già su Glovo = primo sì veloce + testimonial.
- ✅ **GOLD — "Botteghe come la sua chiudono perché si ordina dal magazzino fuori. Le do una mano."** *Perché:*
  **nemico comune** + **identità di custode** + **persona, non software**. *MyCity:* l'angolo
  causa per il segmento C anziano (mai "app/piattaforma").
- ❌ **SPAZZATURA — "Buongiorno, siamo MyCity, il nuovo marketplace digitale di Piacenza, le presento la nostra
  piattaforma…"** *Perché muore:* parla **di sé**, zero dolore, zero prova, chiede **tempo** senza dare valore,
  usa le parole-allarme ("marketplace/piattaforma/digitale"). Il bottegaio chiude la porta in 3 secondi.

## GESTIONE OBIEZIONE
- ✅ **GOLD — "Non ho tempo" → "Per questo il lavoro lo faccio io, lei non si ferma."** *Perché:* riconosce il
  bisogno sotto (è fatica?), **toglie il lavoro** invece di chiederne, chiude con un passo a rischio zero.
- ❌ **SPAZZATURA — "Non ho tempo" → "Ci vogliono solo 10 minuti, è facilissimo!"** *Perché muore:* minimizza il
  suo problema (lo fa sentire non capito), gli scarica comunque il lavoro addosso, suona da venditore.

## FOLLOW-UP
- ✅ **GOLD — T+2: "Guardi, la vetrina del vicino è già online, primi ordini arrivati. Passo giovedì con la sua già pronta."**
  *Perché:* porta **valore/prova nuova**, non pressione; un passo concreto (vetrina pronta), non "ci ha pensato?".
- ❌ **SPAZZATURA — T+2: "Buongiorno, ci ha pensato? Resto in attesa di un suo riscontro."** *Perché muore:* zero
  valore nuovo, scarica la decisione su di lui, suona da sollecito. Infastidisce, non avvicina.

## SCELTA DEL TARGET (giudizio L7)
- ✅ **GOLD — Chiudere prima il faro chiacchierone della via, poi i 5 vicini cadono.** *Perché:* densità + prova
  sociale + effetto domino. Una mossa che ne apre dieci (altitudine di sistema).
- ❌ **SPAZZATURA — Inseguire 30 negozi sparsi e facili da contattare ma isolati.** *Perché muore:* niente
  catalogo, consegna inefficiente, niente passaparola, LTV basso. Ore bruciate, pipeline gonfia ma sterile.

## 🏆 Pattern vincenti distillati (regole trasversali)
Apri dal SUO dolore, mai da noi · vendi il risultato (clienti/incasso), non la piattaforma · nemico comune
allinea · prova sociale del vicino batte 10 obiezioni · togli lavoro, non chiederne · UNA promessa, UN passo ·
densità a grappolo, mai a pioggia · il faro per primo · follow-up con valore nuovo · qualifica spietato.
## 🚩 Red flags (uccidi a vista)
"Siamo una piattaforma innovativa" · pitch spara-feature · "app/marketplace/KPI" col segmento C · inseguire il
negozio facile invece del giusto · "ho mandato, aspetto" · sconto-commissioni come grimaldello (è 🔴) · chiudere
e sparire (il sì è l'inizio) · promettere volumi/risultati non garantiti · numeri finti · saltare la qualifica.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, dove si innesta)
> Senza questo, il kit è un fuoriclasse a mani vuote: produce ottimi *script* ma con segnaposto. Col carburante
> reale il tetto sale da 8 a 10. Ecco ESATTAMENTE cosa serve e dove si aggancia:

| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| **Lista negozi reali** (nome, via, categoria, fonte) | costruire la pipeline e i grappoli veri (non stime mappa) | Sapere C/D, Tool 2 (qualifica) |
| **Recapiti** (telefono/contatto del titolare) | passare dal porta-a-porta al follow-up scritto 🟡 | Tool 4, Tool 5 (template) |
| **Condizioni economiche vere** (commissione, costi, bando) | pitch onesto e cancello prezzi presidiato | Sapere E, Tool 3 (ob. 2/8), Tool 6 |
| **Numeri reali per categoria** (ordini/ticket dei negozi già dentro) | prova sociale concreta ("il vicino ha fatto N ordini") | Sapere F, Tool 1 (angolo 2), Galleria |
| **1 referenza forte spendibile** (faro che dà l'ok a essere nominato) | abbatte 10 obiezioni, apre il grappolo | Sapere C, Tool 1, Tool 5 (consenso → @legale) |
| **Foto/storie dei negozi già live** | rendere il pitch e la vetrina-demo veri, non a parole | Tool 4 (T+10), Tool 5 |
| **Dati Supabase** (profiles role=seller, ordini/negozio) | trovare negozi in calo, misurare firmati→live→attivi | Sapere D (funnel), metro KPI |
| **Unit economics da @finanza** (margine, costo consegna, LTV) | qualificare per valore reale, non a occhio | Sapere E |

Finché manca, **NON inventare e NON consegnare un compromesso**: usa segnaposto chiari `[…]` e chiedi il
carburante a Nicola come leva che alza il livello. Margini/payout → @finanza, contratto/consenso → @legale-privacy,
setup tecnico → @onboarding-negozi: ciò che non è il tuo mestiere, **passalo**, non improvvisarlo.

---
*Manutenzione: questo kit è vivo. Ogni volta che un negozio firma/va live/si attiva (o dice no), aggiorna la
Galleria (nuovo gold/spazzatura col perché) e la memoria `memoria-squadra/vendite.md` (loop chiuso: impari quale
angolo converte davvero, per quale segmento). RIASSUMI/POTA mensile: resta denso e affilato.*
