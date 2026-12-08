---
tipo: coda-azioni
fonte: senior dell'AD
---

# ⏳ AZIONI IN ATTESA — pronte a partire, aspettano il via di Nicola

> 🧹 **Housekeeping 2026-12-04 23:10** — Automatico: **103 aperte · 168 chiuse in archivio**.
>
> *Nota AD 11:15: questo banner era ripetuto 4 volte identiche, residuo di un giro interrotto. Unificato in uno solo.*

> Qui i senior accodano le azioni **🟡/🔴 già PRONTE** (testo esatto, destinatario, importo, canale).
> Le **🟢** non passano di qui: i senior le fanno e basta.
> Nicola dà l'ok → l'azione passa a ✅ FATTO e parte (via i canali del marketplace o a mano).

## Come approvare
Ogni card ha un **numero fisso**, scritto prima del titolo (es. `#41`). Il numero non cambia mai. Una card nuova prende il numero successivo al più alto mai usato, contando anche le card chiuse dell'archivio.
Per dare il via scrivi all'AD: **«ok 41»** (o «ok a tutte le 🟡»). L'AD esegue, segna FATTO qui e lascia la traccia in [[DECISIONI]].
Le card più nuove stanno in alto. Ogni card porta la data di nascita accanto al titolo.

<!-- write-vs-edit-settings-local -->

---

<!-- trigger-esterno-anti-churn -->


<!-- pausa-scaduta-risveglio -->

<!-- radiografia-totale-sito-3-9 -->

<!-- fasce-nuove-della-cassa -->

### 🟡 #326 — Decidi se rendere riservata una voce del registro del sito che si è rivelata una falla · ⏳ accodata 2026-12-04 22:05 · @ad

**In parole semplici.** Il controllo finale della ricerca sul codice nuovo del sito ha trovato una voce del registro del sito scritta in chiaro da tempo. Adesso si sa che è una falla. Le falle si scrivono solo in forma riservata, senza dettagli: questa no, perché quando è nata non lo si sapeva.

**Cosa cambia per te.** Con il sì, la voce prende un titolo generico e i dettagli restano solo in chat. Per esempio, si leggerà «Falla di sicurezza da chiudere: i dettagli restano fuori dal deposito pubblico».

**Cosa devi fare tu.** Dire all'AD «ok 326», oppure no. Se vuoi sapere prima di quale voce si tratta, chiedilo all'AD nella chat della radiografia.

**Cosa non ho verificato.** Se la falla è ancora aperta sul sito vero: la ricerca ha guardato una copia del codice.

Cosa cambia: chi legge il deposito pubblico non trova più scritto come funziona quella falla.
Se va bene: l'AD rende riservata la voce nel registro e copre il suo titolo anche nei file della radiografia.

Dettagli: l'elenco è `consegne/radiografia/2026-12-04-funzione/da-riservare.txt`, una voce sola, trovata da S01. La storia della repo resta com'è: riscriverla è nella carta #274.

---

### 🔴 #325 — Decidi come il sito dice il prezzo ai negozi · ⏳ accodata 2026-12-04 16:05 · @pricing-scientist

**In parole semplici.** Su tutto il sito, e anche nella nuova pagina d'ingresso, la frase del prezzo dice: «Nessun canone finché non incassi con MyCity». Chi la legge capisce che dopo il primo incasso arriva un canone. Ma il 2 dicembre hai deciso che stare su MyCity non costa niente: gli abbonamenti sono i servizi, a parte.
Esempio: la titolare di una merceria arriva dal link della sua associazione e legge «entrare è gratis». Subito sotto legge «nessun canone finché non incassi», e si chiede quanto pagherà dopo.

**Cosa cambia per te.** Con la frase giusta il messaggio delle associazioni e la pagina dicono la stessa cosa. Il negozio non scopre un dubbio sul prezzo proprio quando decide se entrare.

**Cosa devi fare tu.** Scegliere la frase. Propongo: «Entrare su MyCity è gratis, senza canone. Paghi il 10% solo su quello che vendi tramite MyCity.» Poi decidere se cambiarla anche nei Termini del sito, che usano la stessa frase.

**Cosa non ho verificato.** Se nei Termini la frase ha un peso legale diverso. Va chiesto al legale prima di cambiarla lì.

Cosa cambia: la frase del prezzo dice «gratis, senza canone» su tutte le pagine dei negozi, invece di lasciar intendere un canone dopo il primo incasso.
Se va bene: il reparto tecnico cambia la frase in un ramo del sito; i Termini li cambia solo dopo il parere del legale.

Dettagli: la frase viene da `fraseCanone` in `app/seller/earnings/commissione.ts`, nel ramo con l'abbonamento spento. La usano `FRASE_PREZZO_NEGOZI` e `CANONE_NEGOZI`. Compare su home, `/sell`, FAQ, aiuto, area venditori, Termini e `/entra`. Il fatto è `pricing.mycity_gratuita` nel registro. L'ha trovata il collaudo del 4/12 sulla pagina `/entra`.

---

### 🔴 #324 — Fai rileggere a un avvocato le due bozze di contratto per chi porta i negozi · ⏳ accodata 2026-12-04 15:50 · @legale-contrattualista

**In parole semplici.** Sono pronte due bozze. La prima è il contratto per un fornitore che ci segnala dei negozi, per esempio la torrefazione. La seconda è la convenzione con un'associazione. Le ha scritte un agente, non un avvocato: prima di usarle serve una rilettura vera.
Esempio: la torrefazione segnala un bar che prende il Base. Il bar paga 50 € a gennaio e 100 € a febbraio, e a marzo la torrefazione riceve 100 € una volta sola.

**Cosa cambia per te.** Con la rilettura puoi firmare con la torrefazione e con le associazioni senza il rischio che il rapporto diventi un contratto d'agenzia, con contributi e indennità.

**Cosa devi fare tu.** Tre risposte e un avvocato. Le risposte: il compenso di 100 € è più IVA o IVA compresa? Il tetto di 10 negozi pagati per contratto va bene? Il mese gratis per i soci delle associazioni si somma ad altre promozioni? Poi scegli l'avvocato a cui mandare le bozze.

**Cosa non ho verificato.** Gli articoli del codice civile citati e il trattamento fiscale: da qui Normattiva non si apre. Non so se MyCity è una società o una ditta individuale, e cambia ritenuta e IVA.

Cosa cambia: la torrefazione e le associazioni possono firmare un accordo scritto e controllato, invece di una stretta di mano.
Se va bene: con le tue tre risposte aggiorno le bozze, scrivo la lettera di accompagnamento per l'avvocato e segno l'esito nel quaderno legale.

Dettagli: le bozze sono `consegne/strategia/2026-12-04-negozi-tramite-altri/contratti/segnalazione-occasionale.md` e `contratti/convenzione-associazione.md`. In cima a ciascun file ci sono i punti da guardare per primi. Il primo è il tetto contro il rischio agenzia, all'art. 5 della segnalazione. Seguono l'indennità all'art. 9.5, ritenuta e IVA all'art. 4.6, la privacy all'art. 7.3 e la contitolarità all'art. 4.3 della convenzione.

---

### 🔴 #323 — Cerca sei agenti nuovi, dopo aver deciso il compenso · ⏳ accodata 2026-12-04 15:50 · @people-talent

**In parole semplici.** Gli agenti sono l'unico canale che produce già qualcosa. Per arrivare a 10 servono 6 persone nuove. Le cerchiamo fra i rappresentanti di commercio, i negozianti in pensione e gli studenti della Cattolica di Piacenza.
Esempio: un rappresentante che passa già ogni mese in 40 botteghe del centro porta MyCity nello stesso giro, senza fare strada in più.

**Cosa cambia per te.** Con sei agenti in più il canale può raddoppiare. Solo però se i preventivi si fanno accettare al banco (carta #321): oggi ne è stato accettato 1 su 11.

**Cosa devi fare tu.** Prima decidere il compenso, con la carta #317. Poi scrivere «ok 323». Partono tre cose gratuite: la registrazione di MyCity sul portale stage della Cattolica, l'annuncio su Indeed e una telefonata a Confcommercio per sapere se a Piacenza c'è un gruppo di agenti di commercio.

**Cosa non ho verificato.** Il recapito attuale del servizio stage della Cattolica: quello trovato è del 2019. I listini di Subito vengono da recensioni.

Cosa cambia: entro fine gennaio la squadra degli agenti può passare da 4 a 10 persone.
Se va bene: preparo il testo finale dell'annuncio col compenso deciso e la traccia della telefonata di selezione, da dieci minuti.

Dettagli: piano completo in `consegne/strategia/2026-12-04-negozi-tramite-altri/H-agenti-da-4-a-10.md`. Prima di cercarne di nuovi conviene capire cosa fa l'agente che ha fatto 6 preventivi su 11 (file `I-dove-si-fermano-i-preventivi.md`).

---

### 🔴 #322 — Firma un buono di 5 euro sul primo ordine nei negozi nuovi · ⏳ accodata 2026-12-04 15:50 · @growth-monetizzazione

**In parole semplici.** Il rischio più grande del piano è un negozio che entra e non riceve ordini. Lo racconta alla sua associazione, e l'associazione smette di aiutarci. Un buono di 5 € sul primo ordine aiuta i primi clienti a provare.
Esempio: una cliente abituale della gastronomia riceve dal titolare il link «ordina da me». Al primo ordine ha 5 € di sconto, pagati da MyCity. La gastronomia incassa il prezzo pieno.

**Cosa cambia per te.** Il costo massimo è 1.000 €, cioè 200 primi ordini. Si ferma da solo al tetto. Vale solo per il primo ordine di un cliente in un negozio nuovo.

**Cosa devi fare tu.** Scrivere «ok 322», oppure cambiare la cifra o il tetto.

**Cosa non ho verificato.** Che il sito sappia già fare uno sconto pagato da MyCity sul primo ordine, con un tetto. Va controllato prima di prometterlo. La verifica legale dice che uno sconto sul primo ordine si può fare; un buono regalo invece sarebbe un concorso a premi.

Cosa cambia: nel periodo di Natale i primi negozi ricevono i primi ordini, e a gennaio le associazioni vedono negozi che vendono.
Se va bene: il reparto tecnico controlla come attivarlo nel sito; se serve codice, lo fa in un ramo e te lo porta da unire.

Dettagli: proposta 2 della sezione 1 di `consegne/strategia/2026-12-04-negozi-tramite-altri/G-revisione-da-esperti.md`. Il tetto di 1.000 € è una stima dell'esperto, non un calcolo sui dati.

---

### 🔴 #321 — Di' agli agenti di far accettare il preventivo al banco e di ripassare dai dieci aperti · ⏳ accodata 2026-12-04 15:50 · @sales-ops

**In parole semplici.** Gli agenti hanno fatto 11 preventivi a negozi veri in otto giorni. Ne è stato accettato 1, al banco, 27 minuti dopo. Gli altri 10 sono ancora aperti: nessuno li ha accettati dopo che l'agente era uscito. Quattro sono stati scritti di sera o di notte, quando il titolare non c'era.
Esempio: l'agente fa il preventivo con il titolare davanti, e il titolare lo accetta dal suo telefono prima che l'agente esca. Se non ha tempo, si fissa il giorno in cui l'agente ripassa.

**Cosa cambia per te.** I dieci negozi aperti hanno già ascoltato un agente: sono i più vicini al sì. Se ne accettano tre entro il 12 dicembre, i negozi che hanno accettato passano da 1 a 4.

**Cosa devi fare tu.** Scrivere «ok 321». Il messaggio agli agenti lo mandi tu, nel vostro canale. È pronto qui sotto.

**Cosa non ho verificato.** Se il link del preventivo è arrivato davvero ai titolari e se l'hanno aperto: il sito non lo registra. Il conto è piccolo, 11 preventivi: è una tendenza, non una legge.

Cosa cambia: entro sabato 12 dicembre ognuno dei 10 negozi col preventivo aperto riceve una seconda visita, e chi dice no viene segnato.
Se va bene: lunedì 14 dicembre conto quanti preventivi sono stati accettati e per quale agente, e lo scrivo nel quaderno di vendite.

Contenuto (messaggio agli agenti):
> Ciao, una cosa che abbiamo visto nei numeri di questa settimana. L'unico preventivo accettato è stato accettato al banco, con te davanti. Quelli lasciati da accettare dopo sono ancora tutti aperti.
> Da oggi due regole. 1. Il preventivo si fa e si accetta lì, con il titolare e il suo telefono; se non ha tempo, fissi il giorno in cui ripassi. 2. Entro sabato 12 dicembre ripassi dai tuoi preventivi aperti e li fai accettare al banco, oppure mi dici perché no.
> Grazie, il lavoro di questi giorni conta.

Dettagli: analisi in `consegne/strategia/2026-12-04-negozi-tramite-altri/I-dove-si-fermano-i-preventivi.md`. Fonte: tabelle `profiles` e `preventivi_con_codice`, lette il 4/12 verso le 15:35. Preventivi per agente: 6, 2, 2, 1.

---

### 🟡 #320 — Approva il negozio che ha accettato il preventivo, prima della visita di domani alle 10 · ⏳ accodata 2026-12-04 15:50 · @onboarding-negozi

**In parole semplici.** Il 3 dicembre alle 12:50 un negozio ha accettato il preventivo di un agente e ha chiesto l'approvazione. È l'unico negozio vero arrivato dagli agenti fino in fondo. La sua richiesta aspetta da più di un giorno.
Esempio: domani, sabato 5 dicembre alle 10:00, c'è la visita che il titolare ha scelto. Se arriva lì con la pagina già approvata, vede subito che MyCity mantiene quello che dice.

**Cosa cambia per te.** Il negozio diventa visibile e può cominciare a vendere. È il secondo negozio vero sul sito, dopo Pane Quotidiano.

**Cosa devi fare tu.** Aprire la pagina admin degli utenti, controllare i dati e approvarlo. Il nome è nella chat e nella pagina privata.

**Cosa non ho verificato.** Se i dati del negozio sono completi: partita IVA e IBAN risultano vuoti, come per tutti gli altri. Non so se per l'approvazione servono.

Cosa cambia: il negozio che ha accettato il 3 dicembre è online prima della visita di sabato 5 alle 10:00.
Se va bene: dopo la visita il negozio aggiunge i prodotti, e lo seguo fino al primo ordine.

Dettagli: `profiles.approval_status = pending` dal 3/12 12:50, `preventivi_con_codice.visita_il` 5/12 10:00. Approvare un venditore non lo può fare la macchina: il database è in sola lettura.

---

### 🔴 #319 — Decidi chi va ai cinque o sei incontri con chi porta i negozi · ⏳ accodata 2026-12-04 14:53 · @ad

**In parole semplici.** Con la strategia dei portatori nessuno va più nei negozi. Restano cinque o sei incontri fra dicembre e gennaio, con chi i negozi li ha già: Vita in Centro, Confesercenti, la torrefazione col preventivo aperto, poi Unione Commercianti, CNA e Libera Artigiani. Sono incontri da venti minuti, non visite di vendita.
Esempio: il 15 dicembre, venti minuti con il presidente di Vita in Centro. Si ascolta cosa serve ai soci, si mostra la pagina di Pane Quotidiano dal telefono e si chiede una cosa sola: un messaggio ai soci col loro nome, la prima settimana di gennaio.

**Cosa cambia per te.** Se vai tu, preparo per ogni incontro il foglio con le tre domande, le obiezioni e le risposte, e l'allenatore delle visite ti fa provare prima. Se mandi un agente, lo stesso foglio va a lui.

**Cosa devi fare tu.** Dirmi «vado io» oppure il nome dell'agente.

**Cosa non ho verificato.** Che i presidenti accettino l'incontro: le richieste partono solo con la carta #316.

Cosa cambia: cinque o sei incontri da venti minuti fra il 14 dicembre e la fine di gennaio, al posto delle visite in negozio.
Se va bene: per ogni sì preparo il foglio dell'incontro e, se vai tu, una prova con l'allenatore il giorno prima.

Dettagli: il foglio base è la sezione 7 di `consegne/strategia/2026-12-04-negozi-tramite-altri/KIT-PORTATORI.md`; l'allenatore è il senior `allenatore-vendita`.

---

### 🔴 #317 — Decidi cosa diamo a chi porta i negozi · ⏳ accodata 2026-12-04 14:53 · @growth-monetizzazione

**In parole semplici.** Chi porta i negozi deve averci un guadagno, altrimenti non lo fa. La regola è una sola: paghiamo solo quando incassiamo, e una volta sola. La verifica legale ha cambiato la mia prima idea, una percentuale per un anno: un compenso che continua, a chi porta negozi con regolarità, per la legge somiglia a un contratto da agente di commercio, con contributi e indennità.
- Un'azienda che segnala, come una torrefazione o il tecnico della cassa, riceve 100 € una volta sola per ogni attività che prende un abbonamento e paga il secondo mese. Serve un contratto di segnalazione occasionale di una pagina.
- Un'associazione non riceve soldi, così resta neutrale. Ai suoi soci diamo il primo mese di servizi gratis invece che a metà, e a lei un resoconto ogni tre mesi.
- Un negozio che porta un collega riceve un mese di Base gratis per ogni collega che entra e accende la vetrina.
- Un commercialista non riceve soldi: il suo codice glielo vieta. Può consigliarci gratis, e lo sconto va ai suoi clienti.
Esempio: la torrefazione porta un bar che prende il Base. Il bar paga 50 € il primo mese e 100 € il secondo. Dopo il secondo pagamento la torrefazione riceve 100 €. Nel primo anno quel bar porta a MyCity 1.150 €.

**Cosa cambia per te.** I portatori hanno un motivo per parlare di MyCity. Il costo c'è solo quando un negozio paga davvero. Sui negozi entrati gratis non paghiamo nessuno.

**Cosa devi fare tu.** Scrivere «ok 317», oppure cambiare la cifra. Tocca i prezzi, quindi decidi tu. E dirmi tre cose sugli agenti che hai già: li paghi una volta per negozio o con una percentuale che continua? Quanti negozi ha portato ciascuno? MyCity è una società o una ditta individuale? Servono per inquadrarli bene.

**Cosa non ho verificato.** Il parere è di un agente, non di un avvocato, e i siti ufficiali di Garante e Normattiva da qui non si aprivano. Prima di firmare i contratti veri serve un avvocato.

Cosa cambia: ogni portatore sa cosa riceve prima di cominciare. MyCity paga un'azienda solo dopo aver incassato due mesi dal negozio che ha portato.
Se va bene: scrivo il registro dei fatti, le bozze del contratto di segnalazione e della convenzione con le associazioni per l'avvocato, e le righe dell'offerta nei messaggi della carta #316.

Dettagli: sezioni 7 e 8 di `consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md`. Il parere è in `D-verifica-legale.md`, leve da 3a a 3d. Le norme sono gli art. 1742 e 1751 del codice civile, Enasarco, il codice dei commercialisti dal 1/4/2024 e la ritenuta dell'art. 25-bis del DPR 600/73. Oggi il primo mese è a metà prezzo per tutti (`sdg.abbonamenti`).

---

### 🔴 #316 — Fai i primi tre contatti: la torrefazione col preventivo aperto, Vita in Centro e Confesercenti · ⏳ accodata 2026-12-04 14:53 · @relazioni-istituzionali

**In parole semplici.** Sono i primi tre portatori, scelti perché sono i più veloci a dire sì. La torrefazione ha già il preventivo di un agente, non ancora accettato, e porta il caffè a tanti bar. Vita in Centro ha oltre 200 soci, tutti nel centro. Confesercenti ha una presidente nuova che cerca progetti per i negozi di vicinato.
Il primo contatto con le due associazioni è una telefonata all'ufficio, non un'email. La verifica legale lo dice chiaro: un'email a chi non ci conosce è già pubblicità, anche se va a un'associazione. L'email parte dopo, quando ci dicono «mandateci una mail».
Esempio: chiami la segreteria di Vita in Centro, chiedi venti minuti col presidente e poi mandi l'email che ti chiedono, già pronta.

**Cosa cambia per te.** Se dicono sì, la prima settimana di gennaio le associazioni scrivono ai loro soci col loro nome. È proprio quando le luci di Natale si spengono e il bando del Comune chiude.

**Cosa devi fare tu.** Scrivere «ok 316». I numeri delle due associazioni sono quelli pubblici dei loro uffici. La torrefazione si chiama solo dopo che ha accettato il preventivo al banco (carta #321). La chiami tu o l'agente che l'ha visitata.

**Cosa non ho verificato.** I numeri delle associazioni sui loro siti ufficiali, che da qui non si aprono, e il nome del referente della torrefazione. E se l'offerta fra parentesi quadre resta: dipende dalla carta #317.

Cosa cambia: tre portatori sanno di MyCity entro l'11 dicembre, e possono parlarne ai loro soci e clienti a gennaio.
Se va bene: per ogni risposta preparo l'incontro (carta #319) e lo segno nel quaderno di relazioni istituzionali.

Dettagli: i testi sono nelle sezioni 2, 3 e 4 di `consegne/strategia/2026-12-04-negozi-tramite-altri/KIT-PORTATORI.md`. Le schede degli enti sono in `A-moltiplicatori-piacenza.md`. La regola sui contatti è la leva 2 di `D-verifica-legale.md`, cioè l'art. 130 del Codice privacy. Nomi e recapiti completi stanno nella pagina privata di Nicola, non nel repository pubblico.

---

### 🔴 #315 — Chiedi al Comune se il bando dei negozi del centro paga anche sito e social · ⏳ accodata 2026-12-04 14:53 · @relazioni-istituzionali

**In parole semplici.** Il Comune ha aperto un bando da 400.000 € per negozi, botteghe e bar del centro. Rimborsa il 60% delle spese, da 3.000 a 20.000 € per attività, e chiude alle 18 di lunedì 11 gennaio 2027. Le associazioni stanno già telefonando ai negozi per farli aderire all'Hub urbano, che è la condizione per chiederlo.
Otto fonti confermano il bando e citano la «digitalizzazione» fra le spese ammesse. Però il bando paga investimenti: non sappiamo se un canone mensile conta.
Esempio: se rientrano, un negozio che prende il Premium potrebbe metterlo fra le spese del suo progetto, accanto alla vetrina o agli arredi.

**Cosa cambia per te.** Se la risposta è sì, abbiamo il motivo più forte per cui un negozio del centro entra adesso. Se è no, lo sappiamo e non lo diciamo a nessuno. In nessun caso si promette l'esito del bando.

**Cosa devi fare tu.** Scrivere «ok 315». L'email è pronta: la mandi tu, o mi dici di mandarla dall'indirizzo di MyCity.

**Cosa non ho verificato.** Il testo ufficiale del bando: il sito del Comune da questa sessione non risponde. Il recapito dell'ufficio va preso dalla pagina del bando prima di mandare. In alternativa alla mail c'è lo sportello tecnico del Comune, il giovedì in via Beverora.

Cosa cambia: sappiamo se possiamo dire ai negozi del centro che il bando del Comune copre anche i servizi digitali.
Se va bene: con il sì scrivo la frase giusta nei messaggi ai soci. Preparo anche il preventivo della parte digitale per chi fa domanda. Con il no tolgo il bando da tutti i testi.

Dettagli: testo nella sezione 1 di `consegne/strategia/2026-12-04-negozi-tramite-altri/KIT-PORTATORI.md`. Fonti: comune.piacenza.it/it/news/bando-imprese, piacenzasera.it (ottobre 2026), unionecommerciantipc.it. Il recapito dell'ufficio è quello indicato nella pagina del bando. Domande su digital-desk.it/piacenza.

---

### 🔴 #314 — Firma la regola di neutralità per l'anno delle elezioni comunali · ⏳ accodata 2026-12-04 17:00 · @ad

**In parole semplici.** Fra metà aprile e metà giugno 2027 si vota per il Comune. La regola ha quattro righe. Stessi dati a maggioranza e opposizione. Niente eventi o foto col Comune da fine febbraio al voto. Nessun candidato usa il nome di MyCity. Gli accordi si fanno con le associazioni. Esempio: un candidato chiede i numeri dei negozi per un comizio, e li riceve come chiunque altro.

**Cosa cambia per te.** Nessuno può dire che MyCity sta con qualcuno, e il lavoro regge a un cambio di giunta.

**Cosa devi fare tu.** Scrivere «ok 314».

**Cosa non ho verificato.** Il giorno del voto non è fissato: fine febbraio è una data prudente.

Cosa cambia: MyCity resta fuori dalla campagna elettorale.
Se va bene: la regola entra nel registro dei fatti (`istituzioni.neutralita-elezioni-2027`).

Dettagli: sezioni 5 e 10 di `consegne/strategia/2026-12-04-chi-comanda-i-negozi/PIANI-ALTI.md`.

---

### 🟡 #313 — Fai preparare «il conto del commercio», senza pubblicarlo · ⏳ accodata 2026-12-04 17:00 · @bi-lead

**In parole semplici.** È un resoconto ogni tre mesi dei negozi di Piacenza su MyCity: quanti sono, quanti ordini, quanti euro spesi in città, via per via. Solo numeri sommati, e una via solo se ha almeno cinque negozi. Esempio: a maggio dice quanti negozi del centro vendono anche online.

**Cosa cambia per te.** Ai piani alti porti una cosa da dare, uguale per tutti.

**Cosa devi fare tu.** Scrivere «ok 313». Preparo il modello sui dati veri, privato, e faccio controllare il contratto coi negozi. Pubblicarlo è un'altra carta, con almeno dieci negozi vivi.

**Cosa non ho verificato.** Se il contratto coi negozi permette già di usare i numeri sommati.

Cosa cambia: il numero che manca agli enti è pronto.
Se va bene: ti porto una prova privata del primo resoconto.

Dettagli: sezione 7 del documento dei piani alti. Parere sul contratto: @legale-privacy. Dati in sola lettura da `orders` e `profiles`.

---

### 🔴 #311 — Telefona in una settimana alle quattro associazioni e alla Camera, per ascoltarle · ⏳ accodata 2026-12-04 17:00 · @relazioni-istituzionali

**In parole semplici.** Prima di proporre qualcosa, chiediamo cosa devono dimostrare quest'anno. Sono cinque telefonate nella stessa settimana: i direttori di Unione Commercianti, Confesercenti, CNA e Libera Artigiani, e il Punto Impresa Digitale della Camera. Nelle associazioni decide il direttore. Esempio: chiedi venti minuti al direttore e fai le cinque domande, sempre le stesse.

**Cosa cambia per te.** Sapremo cosa vuole ogni ente, e nessuna associazione si sentirà seconda.

**Cosa devi fare tu.** Scrivere «ok 311». Allarga la carta #316: quelle telefonate restano, con le sue condizioni.

**Cosa non ho verificato.** I nomi dei direttori vengono da fonti fino a luglio 2026: possono essere cambiati.

Cosa cambia: entro l'11 dicembre sappiamo cosa deve dimostrare ogni ente.
Se va bene: scrivo le risposte nel quaderno del reparto.

Dettagli: sezioni 4 e 8 del documento dei piani alti; i nomi solo sulla pagina di Nicola. Prima la telefonata, l'email solo se la chiedono.

---

### 🔴 #304 — Decidi come chiudere la falla di privacy trovata dalla radiografia · ⏳ accodata 2026-12-04 17:35 · @ad

**In parole semplici.** La radiografia del 4 dicembre ha trovato una falla che riguarda i dati di una persona. I dettagli non li scrivo qui, perché questo deposito è pubblico. Te li dice l'AD in chat, quando li chiedi.

**Cosa cambia per te.** Se è una violazione di dati personali, la legge dà 72 ore per avvisare il Garante. Le 72 ore partono dalla scoperta, il 4 dicembre verso le 12:50. Scadono quindi domenica 7 dicembre verso le 12:50.

**Cosa devi fare tu.** Prendere tre decisioni, anche in giorni diversi. La prima è rendere privato il deposito della memoria: è già la carta #274, e copre anche i dettagli di otto falle rimasti nella storia di alcuni rami pubblici. La seconda è dare il via a togliere quel dato dai file e dal Pannello, con un lavoro in un ramo che poi firmi. La terza è decidere col senior della privacy se avvisare il Garante, entro domenica 7 dicembre alle 12:50.

**Cosa non ho verificato.** Chi ha già visto quei file: da qui non si vedono le visite al deposito.

Cosa cambia: la falla si chiude e la scadenza di legge non passa in silenzio.
Se va bene: l'AD toglie il dato in un ramo e prepara col senior della privacy la valutazione per il Garante.

Dettagli: i dettagli stanno solo nella chat dell'AD della radiografia (`session_015BmpnW4QoDwhmAxcHqAVrd`), mai nei file. Le sessioni figlie non sono archiviate per non perdere le loro chat.

---

### 🟡 #301 — Dimmi quali flussi di n8n sono accesi e chi vede il foglio Clienti · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** Dal codice non si vede quali flussi di n8n girano davvero. Da questo dipende quanto pesano alcuni difetti: per esempio l'avviso degli errori che sparisce quando si ricarica un flusso.

**Cosa cambia per te.** Con la risposta, i 9 gravi di N8N si mettono in ordine giusto.

**Cosa devi fare tu.** Due risposte: quali flussi sono accesi oggi su n8n, e se il foglio Clienti è condiviso con «chiunque abbia il link». Conviene che non lo sia.

**Cosa non ho verificato.** n8n vero e Google Drive: da qui non si vedono.

Cosa cambia: si riparano prima i flussi accesi.
Se va bene: l'AD mette i difetti dei flussi accesi in `LAVORO-APERTO.md`, in cima.

Dettagli: domande di N01 nel referto `consegne/radiografia/2026-12-04-quattro-repo/referti/N01.json`.

---

### 🔴 #300 — Firma i lavori del sito che toccano il database o archiviano pezzi · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** Le sessioni che hanno letto il codice del sito «da vero senior» hanno proposto 422 semplificazioni. Quasi tutte si possono fare senza di te. Nove cose invece toccano il database vero o archiviano pezzi del sito, e una riaccende il pagamento con carta: quelle dieci le firmi tu.

**Cosa cambia per te.** Per esempio: le prime 71 migrazioni si possono unire in una base sola. Le sessioni hanno provato che il database ricostruito esce identico.

**Cosa devi fare tu.** Dieci risposte, che puoi dare a gruppi:
1. Le migrazioni 124, 126, 412 e 620 (e la 180, la 363 e la 999zb) sono tutte applicate in produzione? Se sì, si tolgono centinaia di righe di ripieghi fra bonifici, carrello e resi.
2. Lo sconto del ritiro in negozio vale sempre zero: lo togliamo o resta pronto?
3. Due funzioni nuove del database. La prima registra in una volta sola tutti gli ordini di un carrello pagato in contanti. La seconda gestisce gli avvisi di Stripe in un viaggio solo. Sono migrazioni: partono solo con la tua firma.
4. Comprimere le prime 71 migrazioni in una base unica, scrivendo una riga nel registro delle migrazioni della produzione prima del rilascio?
5. Storybook non lo costruisce nessuno, pesa il 30% dei pacchetti e porta 8 avvisi di sicurezza: lo archiviamo con le sue 19 storie?
6. Dodici documenti alla radice, cinque in docs, 131 mockup su 149 e 16 MB di foto delle consegne sono storia: li archiviamo fuori dal sito?
7. Il listino degli abbonamenti dell'agenzia vive in quattro posti: lo spostiamo in una casa sola che cambi dal pannello?
8. Dopo la 999zo restano 11 nomi di migrazione: come proseguiamo (per esempio con la data davanti)?
9. Il sito resta solo in italiano? Se sì, i pezzi della traduzione si archiviano.
10. Il pagamento con carta si riaccende solo dopo aver sistemato il suo percorso? Oggi, con la carta, un indirizzo vecchio della rubrica risulta fuori zona. La voce è già aperta nel registro del sito.

**Cosa non ho verificato.** Le sessioni hanno ricostruito il database da zero su una copia: quello in produzione nessuno l'ha aperto.

Cosa cambia: il codice del sito si accorcia di migliaia di righe, e le pulizie del database partono.
Se va bene: l'AD mette i lavori firmati nel piano in `consegne/audit/2026-12-04-qualita-codice-mycity.md` e li fa riparare una richiesta alla volta.

Dettagli: le domande 1-3 vengono da Q01, le 4-8 da Q04, la 9 da Q03b, la 10 da Q02b. I referti sono in `consegne/radiografia/2026-12-04-quattro-repo/referti/`.

---

### 🟡 #299 — Decidi otto cose della macchina che può firmare solo tu · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** Tre sessioni diverse hanno trovato lo stesso buco: lo strumento con cui una sessione scrive ai suoi aiutanti non ha nessuna guardia. Il file che lo aggancia lo puoi cambiare solo tu.

**Cosa cambia per te.** Sono decisioni sulla macchina, non sul sito che vende.

**Cosa devi fare tu.** Rispondere:
1. Lo strumento SendMessage: lo agganciamo a un freno in `.claude/settings.json` o lo dichiariamo esente col motivo?
2. Le richieste di unione che toccano solo la memoria (il briefing del giro) le può unire l'AD senza la tua firma? Il giro dice di sì, il manuale e il programma dicono di no.
3. Quale metro risponde a «come sto?» nella Cabina: il voto della salute o il voto pieno, mai misurato?
4. I 3.032 commit del server rimasti in 57 rami non uniti si archiviano o si recuperano?
5. Le regole del ramo principale su GitHub rendono obbligatorio il cancello delle richieste di unione? Da qui non si vede.
6. Per chiudere una voce basta leggere le colonne del database vero: la fa una sessione col permesso di leggerlo?
7. Una voce ha la prova automatica verde ma il difetto c'è ancora: chi assegna i proprietari, e si alza la prova prima del prossimo giro che chiude da solo?
8. Vuoi un inventario «chi girava dove», prima di riparare i guardiani che giravano solo dal server spento?

**Cosa non ho verificato.** Da qui non vedo né le regole di GitHub né la produzione.

Cosa cambia: la macchina smette di dire verde su controlli che non gira più nessuno.
Se va bene: l'AD apre il lavoro scelto nel cantiere.

Dettagli: la domanda 1 viene da M02, M03 e N01. La 2 viene da M05. Le 3-6 vengono da M01, sulle voci AR-175, AR-982, AR-518, AR-825, AR-346 e AR-801. La 7 viene da M01b, sulla voce AR-351. La 8 viene da M03.

---

### 🟡 #298 — Rispondi alle domande sulle regole vecchie di soldi e calendario · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** In più posti la macchina e il sito dicono ancora regole che hai cambiato. Per esempio, il registro dice ancora che il sito è pronto entro domenica 15 novembre.

**Cosa cambia per te.** Finché non rispondi, i senior lavorano sulla regola vecchia.

**Cosa devi fare tu.** Ci sono dieci domande: va bene anche qualche risposta per volta.
1. Nel registro dei fatti la linea di ricavo dice ancora il canone mensile del venditore di prima. Vale quella o i tre abbonamenti di oggi?
2. Gli euro in più della consegna veloce e della spesa sotto i 10 euro restano a MyCity o vanno al corriere? Due fatti del registro si contraddicono.
3. Il server dell'AD spento per sempre si paga ancora? Il registro conta 20 euro al mese, e cinque carte chiedono ancora di riaccenderlo.
4. Qual è la data nuova del lancio?
5. Il paletto «nessuna app nuova, si lavora su WhatsApp» in CLAUDE.md è cambiato il 1/11: va corretto anche lui?
6. La regola «la macchina si riaccende quando sono risolti tutti i difetti» vale ancora, col server spento per sempre?
7. Il canone vecchio per i negozi è ancora nel codice, spento: lo togliamo?
8. La pagina «chi siamo» non dice cosa succede quando su MyCity compra un cliente che il negozio aveva già: va precisato?
9. L'aiuto del fattorino promette un WhatsApp dalle 7 alle 23 tutti i giorni: c'è qualcuno che risponde?
10. «Contatta il negozio» dalla scheda prodotto resta la chat del sito o va su WhatsApp, come deciso il 31/10?

**Cosa non ho verificato.** Se qualcuna di queste è già nella card «Fai sistemare quattro righe vecchie del registro» del 3/12: in quel caso basta una risposta sola.

Cosa cambia: il registro dei fatti torna a dire una cosa sola, e i senior la seguono.
Se va bene: l'AD registra le risposte col guardiano dei fatti e riscrive i file vivi che citano la regola vecchia.

Dettagli: la domanda 1 viene da M03, le 2-6 da M05, le 7-9 da Q03 (voci Q03-051 e Q03-075), la 10 da G01.

---

### 🔴 #297 — Decidi chi fattura gli abbonamenti di SDG e cosa scrive il suo sito · ⏳ preparata 2026-12-04 16:25, accodata 2026-12-04 17:35 · @ad

**In parole semplici.** Il sito di SDG non può andare online davvero così. Non dice chi è l'azienda, non ha un'email e non ha l'informativa privacy. Sono tre dei sette bloccanti trovati oggi.

**Cosa cambia per te.** Diventano veri il giorno che si accende l'email del modulo. Oggi il sito è solo su un indirizzo di prova, col modulo spento.

**Cosa devi fare tu.** Rispondere a quattro domande:
1. Chi vende gli abbonamenti e fa la fattura: MyCity con la tua partita IVA, o una SDG con una partita IVA sua? Servono nome legale, sede e numero.
2. Il commercialista ha confermato il regime IVA? I 100 euro del Base sono il prezzo finale o più IVA?
3. Le righe delle fasce (visita nel locale ogni mese, referente, risposta in 4 ore) sono confermate? Chi le fa?
4. Le bozze dei tre abbonamenti dicono al titolare «solo canone» e mettono la vetrina su MyCity dentro il canone. Il registro dice che MyCity è una scelta a parte, col 10% sul venduto. La frase viene dal sito: quale testo vuoi?

**Cosa non ho verificato.** Niente di legale: le risposte sono tue e del commercialista.

Cosa cambia: il sito di SDG potrà dire chi vende, a quale prezzo e cosa fa coi dati.
Se va bene: l'AD prepara i testi del sito e delle bozze, e li porta in anteprima prima di accendere l'email.

Dettagli: G01-001, G01-002, G01-003, G01-004, N01-003, G01-025 nei referti G01 e N01; card #269.

---

### 🔴 #296 — Approva i 100 € di pubblicità per i negozianti · ⏳ accodata 2026-12-04 00:10, riscritta 2026-12-04 01:02 · @ads-performance

**In parole semplici.** Hai deciso 100 € di pubblicità per «Piacenza resta accesa», tutti in sponsorizzazioni. La campagna parla solo ai titolari, quindi la pubblicità va solo a chi ha un'attività a Piacenza o entro 10 km.
Esempio: il reel del lancio, lunedì 7 dicembre, va in pubblicità per sette giorni a 3 € al giorno, cioè 21 €. Chi lo guarda trova un pulsante per scriverci ENTRO in privato.

**Cosa cambia per te.** Il lancio arriva a negozianti che non ci conoscono ancora. Contiamo i messaggi ENTRO e i negozi entrati, non i mi piace.

**Cosa devi fare tu.** Leggere il piano e scrivere «ok 296». Prima del 7 dicembre servono i profili aperti (card #285), un account Meta Business e un tuo metodo di pagamento. Ogni sponsorizzazione la fai partire tu da Gestione inserzioni: io ti dico quando e con quali impostazioni.

**Cosa non ho verificato.** Il numero di titolari raggiunti e il prezzo di ogni messaggio: Meta li mostra solo con l'inserzione pronta. E i nomi dei gruppi di titolari su Meta, che cambiano spesso.

Cosa cambia: 100 € in tutto, al massimo 3 € al giorno, solo ai titolari di Piacenza. Una sponsorizzazione si ferma se un messaggio costa più del doppio che nel lancio. Il finale del 28 gennaio si sponsorizza solo se le vetrine accese sono più di una: se no, i suoi 4 € tornano nella riserva.
Se va bene: lunedì 7 dicembre alle 20:30, appena esce il lancio, ti mando le impostazioni della prima sponsorizzazione.

Dettagli: il piano è `consegne/social/campagne/2027-01-piacenza-accesa/PIANO-PUBBLICITA.md`. Il budget è nel registro dei fatti, `social.ritmo`.

---

### 🔴 #294 — Chiedi a Pane Quotidiano il sì per la prima vetrina accesa · ⏳ accodata 2026-12-03 23:20, riscritta 2026-12-04 01:43 · @content-social

**In parole semplici.** Nella campagna c'è una via disegnata: ogni vetrina accesa è un negozio entrato su MyCity. Giovedì 10 dicembre esce il benvenuto a Pane Quotidiano (card #287). La stessa sera la sua vetrina può diventare la prima accesa, col nome sulla tenda. Serve il suo sì, e conviene chiederlo nello stesso messaggio della #287.

**Cosa cambia per te.** Per un negoziante vedere un collega già dentro conta più di qualunque frase. La prima vetrina accesa è la prova che MyCity c'è davvero.

**Cosa devi fare tu.** Mandargli il messaggio già scritto entro mercoledì 9 dicembre. Lo trovi nel documento della campagna, sezione «I messaggi pronti». Poi dimmi cosa ha risposto.
Se non risponde entro mercoledì 9 alle 20:00, propongo che il silenzio valga come no: la storia del 10 dicembre esce senza il suo nome, rifaccio le voci dei reel del 7 e del 28 gennaio, e se poi dice sì rimonto tutto. Se preferisci un'altra regola, dimmelo.

**Cosa non ho verificato.** Che Pane Quotidiano voglia anche ripubblicare la storia: il messaggio glielo chiede, ma è facoltativo.

Cosa cambia: la prima vetrina accesa nella via di MyCity è un negozio vero, già dal 10 dicembre.
Se va bene: segno il sì con data e ora, e si montano i sette pezzi col suo nome, che fino ad allora restano da parte. Se dice no, cambio il file delle vetrine e i testi della via cambiano da soli: la via resta buia e lo dice, finché un altro negozio non entra. Rifaccio intere le voci dei reel del 7 e del 28 gennaio, con lo stesso strumento del resto. Se entra un altro negozio e dice sì, il suo nome va in tutti i testi della via al posto di Pane Quotidiano.

Dettagli: il numero e i nomi stanno in `consegne/social/campagne/2027-01-piacenza-accesa/vetrine.json` (`confermato: false` finché non risponde); poi `bash rimonta-tutto.sh --solo-via`. Con `N = 0` cambiano `mc-2026-12-10-storia-4`, `mc-2027-01-06-feed` (scena 3), `mc-2027-01-07-feed` (voce della scena 3), `mc-2027-01-28-feed` e `mc-2027-01-28-storia-2`; i post della via (`dicembre-via-se-cresce.json`, `gennaio-riserve.json`) non escono.

---

### 🔴 #293 — Ricarica vast.ai di 10 $ per le foto e le clip della campagna · ⏳ accodata 2026-12-03 23:20, riscritta 2026-12-04 01:02 · @ad

**In parole semplici.** Per la campagna servono foto realistiche e clip video da 5 secondi: 102 foto e 41 clip in tutto. Dicembre ne chiede 9 di foto e 5 di clip, gennaio 93 di foto e 36 di clip. Si fanno su vast.ai, come le settimane 3 e 4 di dicembre.
La stima resta al massimo 10 $: le settimane 3 e 4 sono costate circa 4,69 $ per 112 pezzi. Il credito su vast.ai era 5,18 $ il 3 dicembre alle 23:20.
Questa spesa è a parte dai 100 € di pubblicità, che hai detto sono solo per le sponsorizzazioni.

**Cosa cambia per te.** Con la ricarica la campagna esce con le foto realistiche, come chiede lo standard Premium. Per il lancio del 7 dicembre le foto servono entro domenica 6.

**Cosa devi fare tu.** Ricaricare vast.ai di 10 $ e scrivere «ok 293». Le foto e le clip le fa la sessione nuova che rifà i video col metodo nuovo.

**Cosa non ho verificato.** Il costo vero delle clip: la stima di 3-4 minuti a clip non è ancora provata.

Cosa cambia: le foto realistiche e le clip della campagna, per al massimo 10 $.
Se va bene: la sessione nuova parte dalle foto del 7 e dell'8 dicembre, poi fa gennaio.

Dettagli: le foto sono nei campi `foto_ai` dei calendari, le clip in `video_ai`.

---

### 🔴 #292 — Dimmi se la campagna per i negozianti parte il 7 dicembre · ⏳ accodata 2026-12-03 23:20, riscritta 2026-12-04 01:17 · @ad

> **Nota dell'AD, 2026-12-04 14:53.** Nicola oggi ha chiesto di far entrare i negozi tramite altri, senza andare lui nei negozi. Quindi la riga «passare in negozio da chi dice sì» qui sotto non vale più. Chi scrive ENTRO riceve il link per iscriversi da solo, oppure lo richiama un agente. La campagna resta com'è. Strategia: `consegne/strategia/2026-12-04-negozi-tramite-altri/STRATEGIA.md`, carte #315-#319.

**In parole semplici.** «Piacenza resta accesa» ora parla solo ai titolari, come hai deciso alle 00:10: deve convincere i negozi a entrare su MyCity. Parte lunedì 7 dicembre e va fino al 31 gennaio.
La frase è: le luci di Natale si spengono il 6 gennaio, la tua vetrina può restare accesa. Ogni pezzo risponde a una paura del negoziante con un fatto: quanto costa, chi fa il lavoro, chi consegna, di chi sono i clienti. L'invito è sempre lo stesso: scrivere ENTRO in privato.
Esempio: lunedì 7 dicembre alle 20:30, a negozio chiuso, esce il reel del lancio. Si apre con «Il 6 gennaio queste luci si spengono», per chi ha un negozio a Piacenza. Dice che i clienti possono ordinare anche a negozio chiuso, che entrare non costa niente e che pagina e consegne le facciamo noi.
La versione per i cittadini è archiviata. SDG resta com'è: lo rifai tu in una sessione nuova.

**Cosa cambia per te.** Ogni messaggio ENTRO è un titolare che vuole sapere di più. Il tuo lavoro è rispondere coi messaggi pronti e passare in negozio da chi dice sì. A dicembre molti diranno «a gennaio»: la campagna lo prevede.
Il ritmo resta quello che hai deciso. La campagna prende il posto dei pezzi del 7 e dell'8 dicembre, e di una delle tre storie di ogni sera. La via di MyCity esce solo quando si accende una vetrina nuova.

**Cosa devi fare tu.** Leggere il documento della campagna e scrivere «ok 292» entro domenica 6 dicembre, oppure dirmi cosa cambiare. Poi, quando vuoi, tre decisioni.
- L'app da installare e lo scarico dei contatti dei clienti: oggi sul sito non ci sono, e i pezzi non li dicono più. Se li fai costruire, li rimetto.
- L'avviso sul telefono a ogni ordine: su Android funziona, su iPhone non è provato. Oggi i pezzi dicono solo che l'email si legge anche dal telefono. Se lo provi su un iPhone vero e arriva, lo rimetto.
- Il paragone con le piattaforme di consegna, che chiedono dal 15 al 30%: è pubblicità che confronta, e l'ho tolto. Con il tuo ok lo rimetto in cinque pezzi.

**Cosa non ho verificato.** Il collaudo indipendente ha trovato 7 errori gravi e 18 minori. Il ricontrollo ne ha trovati altri 11, nati dalle correzioni. Sono corretti tutti, e un secondo ricontrollo è in corso. Il sito l'ho letto com'era il 3 dicembre alle 22:22. Le voci rifatte non le ho ascoltate. Foto e video non li ho visti: sono quelli della card 293, qui sopra.

Cosa cambia: dal 7 dicembre MyCity ha una campagna di otto settimane che chiede ai negozi di Piacenza di entrare, e ti porta i messaggi di chi è interessato.
Se va bene: la sessione nuova monta i video col metodo nuovo prima del 7.

Dettagli: il documento è `consegne/social/campagne/2027-01-piacenza-accesa/CAMPAGNA.md`. Dicembre: `consegne/social/mycity/calendario-campagna-dicembre-2026.json`, 28 pezzi tutti con `sostituisce`. I 3 post della via: `dicembre-via-se-cresce.json`. Collaudo: `consegne/social/collaudo-campagna-titolari.md`. Interruttore del paragone: `CONFRONTO` nei due generatori. Gennaio: `consegne/social/mycity/calendario-gennaio-2027.json`. L'archivio dei cittadini: `campagne/2027-01-piacenza-accesa/archivio-versione-cittadini/`.

---

### 🔴 #288 — Guarda la prima settimana dei social e dimmi cosa può uscire · ⏳ accodata 2026-12-02 20:10 · @content-social

**Aggiornamento 2026-12-03 00:25:** tre pezzi di SDG del 5 dicembre erano montati coi prezzi vecchi (300, 600 e 900 euro). Sono il carosello «Quanto costa…» e due storie, il quiz e «Il primo mese a metà». Il calendario adesso dice i prezzi nuovi: 100, 200 e 300 euro, e il primo mese 50, 100 e 150. I file già montati invece vanno rifatti prima di uscire. I due pezzi del 15 dicembre non sono ancora montati: nasceranno già coi prezzi nuovi.

**In parole semplici.** La prima settimana dei social di MyCity e di SDG è montata: dal 3 al 9 dicembre, un contenuto nel feed e tre storie al giorno per ogni marchio. Sono 56 pezzi: 14 nel feed e 42 storie. Ogni pezzo ha il suo file con la didascalia per Instagram e Facebook, il testo per TikTok e gli hashtag.
Esempio: giovedì 3 dicembre alle 18:30 MyCity apre col reel «Una città resta accesa a turno».

**Cosa cambia per te.** Niente è uscito. Esce solo quello che approvi, e solo dopo che i profili esistono (card #285).

**Cosa devi fare tu.** Guardare i pezzi e rispondere «ok 288», oppure dirmi la data dei pezzi da cambiare. Per gli adesivi delle storie (sondaggi, quiz, link) nel file di ogni storia c'è scritto quale mettere dall'app.

**Cosa non ho verificato.** La musica non l'ho ascoltata: da qui non sento l'audio, ho misurato solo il volume. Le foto sono fatte con l'AI e portano la scritta «Foto creata con l'AI»: all'uscita va accesa anche l'etichetta della piattaforma. Il collaudo indipendente ha fermato 10 pezzi su 56, e sono stati corretti tutti (`consegne/social/collaudo-settimana-1.md`). Resta una sola scelta tua: cosa include ogni abbonamento di SDG, nel carosello del 5 dicembre. Finché non lo confermi, il testo resta senza quantità.

Cosa cambia: dal 3 dicembre MyCity e SDG pubblicano ogni giorno un reel o un carosello e tre storie, su Instagram, Facebook e TikTok, senza spendere in pubblicità.
Se va bene: preparo la seconda settimana (10-16 dicembre) con le foto realistiche, se la chiave c'è.

Dettagli: file in `creativi/studio-social/output/<marchio>/<giorno>/<id>/` (non nel deposito: sono video pesanti), calendari `consegne/social/mycity|sdg/calendario-30-giorni.json`, strategia `consegne/social/STRATEGIA-SOCIAL.md`.

---

### 🔴 #287 — Chiedi a Pane Quotidiano se possiamo presentarlo sui social · ⏳ accodata 2026-12-02 20:10 · @content-social

**In parole semplici.** Tre contenuti di MyCity nominano Pane Quotidiano, l'unico negozio vero. Sono la presentazione del 10 dicembre e due prodotti della settimana: il kefir di capra il 17 e il pesto bio il 28. Usano solo il nome, l'indirizzo e le pagine del negozio su MyCity, senza prezzi e senza persone. Prima di nominarlo serve il suo sì.

**Cosa cambia per te.** Se dice sì, il video può uscire anche sul suo profilo come post in collaborazione, e lo vedono i suoi clienti.

**Cosa devi fare tu.** Mandargli il messaggio già scritto, a voce o su WhatsApp: `consegne/social/mycity/messaggio-pane-quotidiano.md`. Poi dirmi cosa ha risposto.

**Cosa non ho verificato.** Se Pane Quotidiano ha un profilo Instagram o Facebook suo.

Cosa cambia: il primo negozio di MyCity diventa il volto dei social, e il suo pubblico scopre MyCity.
Se va bene: segno il sì con data e ora; se dice no o non risponde entro il 9 dicembre, cambio i tre pezzi con pezzi senza nome.

**Aggiunta 2026-12-04 12:30 (@regista-virale).** Chiedi anche tre riprese verticali col telefono: mani al lavoro, pane in vetrina, una frase del titolare col suo consenso scritto.

---

### 🔴 #285 — Apri i profili social di MyCity e di SDG · ⏳ accodata 2026-12-02 20:10 · @marketing

**In parole semplici.** Per pubblicare servono sei profili: Instagram, Facebook e TikTok per MyCity, e gli stessi per SDG. Non so se qualcuno esiste già. Per MyCity ho proposto `@mycity.piacenza`.

**Cosa cambia per te.** Con i profili aperti si comincia il 3 dicembre, o il giorno dopo che li apri. I calendari slittano da soli.

**Cosa devi fare tu.** Aprire i profili come «account aziendale» e pubblico, con «Piacenza» nel nome e nella bio. Su Instagram e Facebook collega le pagine a Meta Business Suite, così un solo caricamento esce su tutti e due. Poi dimmi i nomi scelti, così li scrivo nei contenuti e nel sito di SDG.

**Cosa non ho verificato.** Se i nomi sono liberi.

Cosa cambia: MyCity e SDG hanno una casa sui social e possono pubblicare ogni giorno.
Se va bene: aggiorno i nomi nei file, e quando le pagine sono collegate a Meta propongo di farle pubblicare dal flusso che già pubblica per i clienti.

---

### 🔴 #284 — Crea la chiave anti-robot vera di Cloudflare e mettila su Vercel · ⏳ accodata 2026-12-02 21:06 · @ad

**In parole semplici.** Quando entri nel sito, un riquadro di Cloudflare controlla che sei una persona e non un programma. Oggi quel riquadro usa la chiave di prova di Cloudflare. È la scritta «Solo per test» che si vede nella pagina di accesso. Una chiave di prova lascia passare tutti, quindi oggi il controllo non ferma nessun programma.

**Cosa cambia per te.** Con la chiave vera, i programmi che provano mille password vengono fermati all'accesso, alla registrazione e ai contatti. Le persone vere non vedono differenze.

**Cosa devi fare tu.** Primo passo, su Cloudflare: nel menu Turnstile aggiungi un widget. Nome «MyCity», dominio www.mycity-marketplace.com, modalità «Managed». Cloudflare ti dà due chiavi: quella del sito e quella segreta. Secondo passo, su Vercel nel progetto mycity: la chiave del sito va in `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, quella segreta in `TURNSTILE_SECRET_KEY`. Solo Production, e sulla segreta la spunta Sensitive. Terzo passo: rifai la pubblicazione, perché la chiave del sito entra nelle pagine solo con un rilascio nuovo. Le chiavi non vanno mai in chat.

**Cosa non ho verificato.** La scritta «Solo per test» l'ha vista la sessione che ha riparato l'accesso, nella tua foto del login. Io non ho letto i valori su Vercel, quindi non so se anche la chiave segreta oggi è quella di prova.

Cosa cambia: l'accesso, la registrazione e i contatti fermano davvero i programmi automatici, e la pagina di accesso non dice più «Solo per test».
Se va bene: apro la pagina di accesso e controllo che la scritta sia sparita.

Dettagli: le chiavi si leggono in `lib/env.ts` (`turnstileSiteKey`, `turnstileSecretKey`) e `lib/captcha.ts`. Segnalato nella NicolaeRotaru/mycity#406, unita il 2026-12-02 alle 20:57.

---

### 🔴 #283 — Cancella la palestra, il database di prova acceso dal 7 novembre · ⏳ accodata 2026-12-02 16:30 · @ad

**In parole semplici.** La palestra è il database finto che usavamo per provare il sito. Il suo database esiste dal 7/11 e costa circa 0,32 $ al giorno: finora circa 8 $. È fermo a 178 migrazioni su 291, e da questa sessione non si raggiunge. Così com'è non serve a niente.

**Cosa cambia per te.** La spesa si ferma. Per il giro con l'ordine vero la rifarei apposta, al passo col codice di oggi, solo quando la vuoi.

**Cosa devi fare tu.** Scrivi «ok 283» e la cancello io dal pannello del database. Oppure scrivi «tienila» se la vuoi usare a breve.

**Cosa non ho verificato.** Non ho guardato se il progetto Vercel della palestra ha altre spese: di solito un'anteprima non ne ha.

Cosa cambia: smette la spesa di circa 0,32 $ al giorno sulla fattura di Supabase.
Se va bene: tolgo anche la riga «Alla fine, con Nicola: cancellare il ramo del database di prova» dal lavoro aperto.

Dettagli: è il ramo Supabase `palestra` del progetto Mycity, `yilfozxodylguhcjdqvy`. La carta 232, firmata il 7/11, diceva: «la copia del database si cancella appena le prove sono finite». Cancellarlo è irreversibile: i dati finti si perdono, il codice no.

---

### 🔴 #282 — Archivia il negozio di prova «PROVA - Raquel Cafè», che i clienti vedono · ⏳ accodata 2026-12-02 16:30 · @ad

**In parole semplici.** Fra i 3 negozi che vede un cliente c'è «PROVA - Raquel Cafè». È il negozio della prova del 28/11: è approvato, non ha prodotti e dice «Chiuso ora» a ogni ora.

**Cosa cambia per te.** Il cliente vede solo i negozi veri: Pane Quotidiano e SDG Agenzia. Non si cancella niente: il negozio si sospende e si riattiva quando vuoi.

**Cosa devi fare tu.** In Admin → Utenti trovi «PROVA - Raquel Cafè» e premi «Sospendi». Oppure scrivi «ok 282» e lo sospendo io dal pannello di amministrazione.

**Cosa non ho verificato.** Non so se il sito di prova del Raquel Cafè, nato dall'abbonamento di prova, serve ancora a qualcuno per le prove dei siti dei clienti.

Cosa cambia: «PROVA - Raquel Cafè» sparisce dalla vetrina e dalla ricerca dei clienti; i suoi dati restano.
Se va bene: nella vetrina restano solo i negozi veri, finché non arriva il prossimo approvato.

Dettagli: profilo seller approvato il 28/11, 0 prodotti, `store_hours` vuoto, abbonamento Business di prova in `abbonamenti_servizi`. Letto in sola lettura il 2/12 alle 15:10.

---

### 🟡 #281 — Unisci la riparazione del titolare in verifica e scegli tre cose sul percorso del negozio · ⏳ accodata 2026-12-02 16:30 · @ad

**In parole semplici.** Mi hai chiesto di occuparmi di tutto il percorso, dall'agente al cliente che compra. Il percorso si ferma dopo la conferma del titolare: dei 2 che hanno confermato dal link, nessuno ha poi scritto partita IVA, chi firma, orari o prodotti. La parte che dipendeva dal sito l'ho riparata: il titolare in verifica apre «Dati del negozio» e legge cosa manca per essere approvato. Due collaudatori indipendenti l'hanno provata; le due bocciature sono corrette.

**Cosa cambia per te.** Al prossimo accesso il titolare di Te La Do Io legge: «Per approvare il tuo negozio ci manca la partita IVA e i dati di chi firma». Poi scrive tutto in una pagina sola. Il tuo avviso dice «ora si può approvare» solo quando è vero.

**Cosa devi fare tu.** La richiesta del sito è già unita, il 2/12 alle 21:05. Resta da rispondere a tre scelte, bastano le sigle. A1: la vetrina si compila da sola con orari, telefono e posizione che la scheda dell'agente ha già trovato (consiglio sì, in una sessione a parte col suo preventivo). A2: un negozio si vede sul marketplace solo con almeno un prodotto e gli orari (consiglio sì). A4: gli abbonamenti di SDG fuori dalle liste della home per i clienti (consiglio sì).

**Cosa non ho verificato.** Non l'ho visto in un browser vero: le pagine le hanno montate le prove con profili finti. L'ordine vero sul sito non l'ho fatto, per non scrivere un ordine finto nel database.

Cosa cambia: il titolare entrato dal link sa cosa scrivere per essere approvato, e tu sai quando puoi approvarlo.
Se va bene: con A1 parte la sessione della vetrina che si compila da sola; con A2 e A4 due riparazioni piccole sul sito.

Dettagli: richiesta del sito https://github.com/NicolaeRotaru/mycity/pull/408 · referto `consegne/audit/2026-12-02-percorso-intero.md` · storia in DECISIONI 2026-12-02 16:30.

---

### 🔴 #278 — Dai ai siti dei clienti il loro indirizzo nome.vercel.app · ⏳ accodata 2026-11-29 15:55 · @ad

**In parole semplici.** Hai scelto alle 15:10 che ogni cliente abbia un indirizzo tutto suo, per esempio raquel-cafe.vercel.app. Il codice è pronto e collaudato da due collaudatori diversi: tutti e due dicono che regge. Quando il sito di un cliente è pronto, il marketplace aggiunge il suo indirizzo al progetto su Vercel. A quell'indirizzo si vede solo il sito del cliente, e Google lo può mostrare. In più un lavoro automatico ogni 10 minuti raccoglie i siti finiti: prima andavano online solo quando aprivi «Ordini di SDG».

**Cosa cambia per te.** Il titolare vede e manda ai clienti l'indirizzo nuovo. Le attività di prova (il nome comincia con «PROVA») restano all'indirizzo vecchio, nascosto a Google. Oggi l'unico sito pronto è «PROVA - Raquel Cafè», quindi per adesso nessun sito prende l'indirizzo. Il primo indirizzo arriverà con un cliente che ha detto sì.

**Cosa devi fare tu, in quest'ordine.** La richiesta mycity numero 390 è già unita: il codice è online e aspetta la chiave. Primo passo, su Vercel: la tua foto in alto a destra → Account Settings → Tokens → Create. Nome «siti dei clienti», Scope «nicolaerotaru's projects», scadenza 1 anno. Secondo passo: nel progetto mycity apri le variabili d'ambiente (Environment Variables) e aggiungi `SITI_VERCEL_TOKEN`. Ambiente solo Production, con la spunta su Sensitive. La chiave non va mai in chat. Terzo passo: «Migrazioni a mano» con la 999zh. Finché non c'è la chiave non cambia niente: i siti restano all'indirizzo vecchio.

**Cosa non ho verificato.** Non ho mai chiamato Vercel davvero. Due cose si vedranno solo con un cliente vero. La prima: se Vercel accetta un nome .vercel.app scelto da noi. La seconda: se l'indirizzo è aperto a tutti. Se rifiuta, il lavoro automatico diventa rosso e lo scrive: non si rompe niente. La chiave apre tutti i progetti del tuo account Vercel, non uno solo.

Cosa cambia: ogni cliente vero che accetta ha il sito online da solo, al suo indirizzo nome.vercel.app, entro 10 minuti da quando l'AD finisce i testi (appena i lavori automatici sono accesi).
Se va bene: al primo cliente vero controllo che il suo indirizzo risponda, poi si passa al dominio vero per chi lo vuole.

Dettagli: https://github.com/NicolaeRotaru/mycity/pull/390 — `lib/agenzia/sito-finito/dominio.ts`, `indirizzo-vercel.ts`, `portiere.ts`, `app/sito-del-dominio/`, `app/api/cron/siti-dei-clienti/`, migrazione `999zh`. Il lavoro automatico rispetta il fermo `LAVORI_A_ORARIO`: finché è spento, l'indirizzo arriva aprendo «Ordini di SDG», un sito per volta. Storia in DECISIONI 2026-11-29 15:55.

---

### 🟡 #276 — Dimmi il sito del Raquel Cafè e scegli se ripariamo l'analisi che non trova i siti · ⏳ accodata 2026-11-28 13:23 · @ad

**Stato:** ▶️ VIA 2026-11-28 13:24 («Parti con la riparazione gratis nel sito e nei tenant»). La riparazione è nel sito: mycity#382, da unire. Restano a te: l'indirizzo del sito del Raquel (prova finale) e la chiave del browser di Google su Vercel.

**In parole semplici.** Il venditore incolla il link Google di un'attività e la macchina prepara la scheda da portare in negozio. Per la caffetteria di prova, Raquel Cafè in Piazza Duomo 23, la scheda ha scritto «sito: nessuno». Il sito invece c'è. L'analisi ha quattro modi per trovarlo, e qui sono andati a vuoto tutti e quattro. Il quinto modo, le fonti ufficiali di Google e Instagram, è spento perché mancano le chiavi.
Esempio vero: stamattina alle 10:02 e alle 10:04 la scheda del Raquel ha scritto «Instagram: non trovato». Alle 13:05 è successo lo stesso al Movida Cafè, il secondo bar di prova.

**Cosa cambia per te.** Oggi ogni attività che non sta sulla mappa libera esce «senza sito», anche quando il sito c'è. Così la scheda consiglia l'abbonamento sbagliato. E la bozza del sito nasce senza telefono, email e profili veri del locale.

**Cosa devi fare tu.** Tre cose, in ordine di importanza. Prima: scrivi all'AD l'indirizzo del sito del Raquel, e il profilo Instagram se lo conosci. Serve come prova per collaudare la riparazione. Seconda: metti la chiave del browser di Google su Vercel, nel progetto del sito. Il riquadro Google si accende da solo e il venditore vede il bottone del sito. Terza: scrivi «ok 276» se vuoi le riparazioni A e B del referto.

**Cosa non ho verificato.** Il sito vero del Raquel non l'ha trovato nemmeno l'AD: 14 ricerche sul web, e nessuna delle 14 lo mostra. Una guida di viaggio cita il profilo @raquel_cafe23, ma da qui Instagram è chiuso dalla rete. Non so se è il profilo giusto.

Cosa cambia: la scheda del venditore trova il sito e i profili che ci sono, e consiglia l'abbonamento giusto.
Se va bene: l'AD apre due richieste di unione, una nel sito e una in n8n. Le collauda sul sito del Raquel che gli scrivi tu.

Dettagli: referto `consegne/audit/2026-11-28-sito-e-social-non-trovati.md` (ad-mycity#1126). Riparazione A nel sito: `lib/agenti/sito.ts`, campo facoltativo «Sito o Instagram» nella pagina del venditore, passaggio del sito trovato dall'AD a `app/api/agente/aggiungi/route.ts`. Riparazione B: passo «pagine da leggere» nel flusso 14 di n8n. La chiave è `NEXT_PUBLIC_GOOGLE_MAPS_CHIAVE`, limitata al dominio. Instagram con l'API di Meta resta 🔴 a parte.

---

### 🟡 #275 — Guarda quanto del limite settimanale hai usato, prima di far ripartire la campagna dei 200 · ⏳ accodata 2026-11-27 06:21 · @ad

**Stato:** ⏳ in attesa.

**In parole semplici.** La campagna «i 200 risolti» ripara i difetti del sito con più sessioni in parallelo. Ha una regola: non usare più della metà del limite settimanale dell'account. Oggi è ferma, perché aspetta la tua autorizzazione a lavorare sul sito.
Esempio vero: alle 06:21 la scheda del collaudatore K01 mostrava il limite settimanale «in avviso». Da qui la percentuale non si vede. Verso le 02:00 avevi risposto all'AD «meno del 50%», con l'avviso già acceso. Da allora la campagna ha speso ancora, quindi l'AD te la richiede insieme all'autorizzazione.

**Cosa cambia per te.** Se sei sopra la metà, far ripartire adesso l'unione e i collaudi consuma la parte del limite che ti serve per il resto della settimana.

**Cosa devi fare tu.** Leggi la percentuale nello stesso posto indicato dalla carta 243 e scrivila all'AD. Sotto il 50%: la campagna riparte quando autorizzi la regia. Sopra il 50%: aspetta il rinnovo del limite.

**Cosa non ho verificato.** Non so se l'avviso scatta prima o dopo la metà del limite. Non so nemmeno quanto la campagna abbia pesato sul limite. I costi contati dalla regia sono circa 300 $ sui 3.000 del tetto, ma il limite si misura in un altro modo.

Cosa cambia: sai se la campagna dei 200 può ripartire adesso o deve aspettare il rinnovo del limite settimanale.
Se va bene: con la percentuale sotto la metà e la tua autorizzazione, la regia unisce i sette rami verdi e fa collaudare gli ultimi quattro.

Dettagli: scheda di K01 (`session_015BmpnXZw6B1LCCHKMiTyZb`), `rate_limit_info` seven_day `allowed_warning`. Diario: `consegne/riparazioni/2026-11-27-duecento/REGIA.md`, riga delle 06:21. Nata come 267 alle 06:21 sul ramo della campagna; all'unione con main il 267 era già preso, quindi diventa 275. La carta 243 chiedeva la stessa lettura per la settimana fino al 19/11: è superata da questa, e la chiude l'AD.

---

### 🔴 #274 — Decidi se rendere privati i repository della memoria e del sito · ⏳ accodata 2026-11-27 18:40 · @security

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Il collaudo ha scoperto che tre repository su GitHub sono pubblici. Sono la memoria dell'AD, il sito MyCity e i flussi di n8n. Chiunque su internet può leggerli. Dentro la memoria ci sono le tue decisioni, i prezzi, i nomi dei clienti, le schede delle attività e, da oggi, l'analisi interna di SDG coi suoi punti deboli.
Per esempio: l'analisi di SDG dice «pochissimi clienti paganti» e nomina sette concorrenti. Oggi la può leggere anche uno di loro.

**Cosa cambia per te.** Con i repository privati li leggete solo tu e le sessioni dell'AD. Il sito e il Pannello continuano a pubblicarsi su Vercel, che legge anche i repository privati.

**Cosa devi fare tu.** Su GitHub, per ogni repository: Settings → General → Danger Zone → Change visibility → Private. Ti consiglio subito ad-mycity, che ha tutto. Per mycity e N8N controlla prima i minuti dei controlli automatici: sui repository privati il piano gratuito ne dà un numero limitato al mese, e quelli del sito sono tanti.

**Cosa non ho verificato.** Non so da quando sono pubblici, né se qualcuno li ha copiati: chi li ha già scaricati tiene la sua copia. Non ho guardato il tuo piano GitHub né i minuti usati dai controlli automatici.

Cosa cambia: la memoria dell'azienda e le analisi interne smettono di essere leggibili da chiunque.
Se va bene: riguardo se i flussi di lavoro e Vercel funzionano ancora coi repository privati, e te lo scrivo.

- **Colore:** 🔴. Quello che è già stato letto non torna indietro. Si toccano le impostazioni dei tuoi account.
- **Reparto:** security
- **Dettagli tecnici:** visibilità letta il 27/11 alle 18:35: mycity public, ad-mycity public, N8N public, SDG private. Collaudo: `memoria-squadra/security.md`, riga del 27/11. Alternativa più lunga: tenere i JSON del lavoro consegnato in una tabella Supabase con RLS invece che nel codice. La riscrittura della storia dei rami non basta, perché l'analisi è anche in ad-mycity, `consegne/sdg-premium/`.

---

### 🟡 #270 — Dimmi quali profili social ha SDG, o aprili, per far partire il piano di dicembre · ⏳ accodata 2026-11-27 18:20 · @content-social

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Il piano Premium di dicembre per i social di SDG è pronto: 57 pezzi, tutti da approvare. Per pubblicarli servono le pagine. Cercando sul web non ho trovato né un profilo né una scheda Google di SDG.

**Cosa cambia per te.** Con le pagine collegate, i contenuti ti arrivano su Telegram come quelli del Tropico. Esce solo quello che approvi.

**Cosa devi fare tu.** Quattro risposte.
1. Quali pagine esistono già: Instagram, Facebook, LinkedIn, TikTok.
2. Il numero WhatsApp di SDG.
3. Se apriamo la scheda Google. È gratis, e ti serve un indirizzo vero per la verifica.
4. Se lunedì 14/12 mattina fai la «diagnosi dal vivo» per i titolari, e dove.

**Cosa non ho verificato.** I profili li ho cercati solo sul web aperto: se sono privati o nuovi, non li vedo. I tre post «prima e dopo» vogliono il consenso scritto del cliente, oppure un lavoro di SDG stessa.

Cosa cambia: SDG comincia a usare su di sé la stessa tecnologia che vende, col piano Premium.
Se va bene: produco i primi sette contenuti coi colori del sito SDG e li metto nel Calendario da approvare.

- **Colore:** 🟡
- **Reparto:** content-social
- **Dettagli tecnici:** piano in `consegne/sdg-premium/social.json` e `social.md`. Per produrre si usa la skill `contenuti-cliente`, che crea `clienti/sdg.json` nel repo N8N. La pubblicità su Meta (circa 150 € proposti) resta 🔴 a parte.

---

### 🔴 #269 — Metti i contatti veri nel sito SDG prima di pubblicarlo · ⏳ accodata 2026-11-27 18:20 · @ad

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Il sito SDG rifatto per il Premium è pronto: parla alle attività locali di Piacenza, ha i tre abbonamenti a 100, 200 e 300 euro (prezzi del 2/12, nella SDG#3), e non c'è niente di inventato. Ma email e WhatsApp sono vuoti, quindi il modulo dei contatti resta spento.

**Cosa cambia per te.** Con i contatti veri, chi apre il sito può chiedere la diagnosi gratuita e scriverti su WhatsApp.

**Cosa devi fare tu.** Tre cose.
1. Dimmi l'email e il numero WhatsApp di SDG.
2. Dimmi il dominio, se ce l'hai.
3. Dimmi se i prezzi sono con l'IVA o senza.
Per Vercel: la sessione del sito del Caffè di Piacenza ti ha chiesto un token e dice di avere il tuo via a pubblicare. Pubblicare è un tuo via, e va dato dall'ultimo commit del ramo.

**Cosa non ho verificato.** Il modulo non l'ho provato su una posta vera. Nessun controllo coi validatori di Google.

Cosa cambia: il sito SDG può andare online con contatti che funzionano.
Se va bene: metto i dati, rifaccio il collaudo e il sito si pubblica dal ramo, poi la sua pagina compare dentro «Sito web» di SDG su MyCity.

- **Colore:** 🔴 (pubblicazione e dati veri)
- **Reparto:** ad
- **Dettagli tecnici:** repo NicolaeRotaru/SDG, ramo `ccr-3e25a9cc-8rdzdt`, ultimo commit 1fb96b3. Campi in `src/lib/site.ts`: `email`, `whatsapp`, `phone`, `socials`; su Vercel la variabile `NEXT_PUBLIC_SITE_URL`.

---

### 🟡 #267 — Carica su n8n i controlli sui contenuti già usciti o cambiati · ⏳ accodata 2026-11-27 15:21 · @builder-automazioni

**Stato:** ⏳ in attesa di Nicola

**In parole semplici.** Parlo del flusso di n8n che mette nel Calendario i contenuti dell'AD da approvare su Telegram. Oggi, se l'AD ripropone un contenuto già uscito con lo stesso nome di riga, il flusso lo rimette da approvare. Un tocco su Approva lo farebbe uscire due volte.
Per esempio: un post del Tropico pubblicato sabato e riproposto domenica tornerebbe in coda come nuovo.

**Cosa cambia per te.** Col controllo caricato, un contenuto già uscito ferma il flusso con «riga già pubblicata: usa un id nuovo». Un contenuto già approvato e riproposto torna da approvare, come hai deciso oggi verso le 14:50, e la domanda su Telegram te lo dice. Le note di prima restano.

**Aggiunta delle 21:02.** Anche il tasto Approva cambia. Un tasto vecchio non approva più una didascalia cambiata. Rifiuta vale sempre. I tasti Approva dei contenuti già in attesa smettono di valere: per quelli usi «Approva tutti».

**Cosa devi fare tu.** Scrivere «ok 267». Se vuoi, prima guarda le richieste di unione NicolaeRotaru/N8N#34 e NicolaeRotaru/N8N#37.

**Cosa non ho verificato.** Il flusso nuovo non è mai girato sul Calendario vero: le prove usano un foglio finto con il codice vero di n8n. Dopo il caricamento faccio una prova sola, su una riga di prova, e te la mostro.

Cosa cambia: il flusso vivo «AD · Proponi nel Calendario» guarda la riga prima di scriverla, e un contenuto già uscito non può più tornare da approvare.
Se va bene: l'AD prova il flusso su una riga di prova già pubblicata, ti mostra l'errore che ferma tutto, poi ripropone i contenuti del Tropico come al solito.

- **Colore:** 🟡
- **Reparto:** builder-automazioni
- **Dettagli tecnici:** flusso n8n `q940FBnc4sfqdneZ` (resta spento, si avvia a mano). Al via, quattro passi. ① Si leggono foglio e chat dal flusso vivo. ② Si genera il flusso con `node flussi/ad-studio/consegna.mjs proponi --json --foglio … --chat …`, dal main del deposito N8N: contiene il commit `a05bbb7`, unito con la N8N#34. ③ Si aggiorna il flusso su n8n. ④ Si confrontano i 17 nodi con quelli generati. Con la N8N#37 cambia anche «AD · Tasti su Telegram» (`zSRD1vaX2SDyDgBm`, acceso). I due flussi si generano dallo stesso commit e si caricano insieme. Se ne entra uno solo, ogni tasto Approva risponde «non è più uguale».

---

### 🔴 #265 — Apri Google Cloud e DataForSEO per il rapporto dell'imprenditore, e di' se accetti il rischio sulle recensioni · ⏳ accodata 2026-11-26 14:55 · @builder-automazioni

**Stato:** ⏳ in attesa di Nicola (corretta alle 14:58 col parere legale)

**In parole semplici.** Il rapporto sulle attività che si iscrivono userà fonti a pagamento. Alle 14:45 del 26/11 ne hai approvate tre. Il parere legale delle 14:53 ne tiene due. Le sessioni costruiscono i pezzi spenti: si accendono quando ci sono le chiavi.
Per esempio: per La Ragazzetta il riquadro ufficiale di Google mostrerebbe la sua scheda, che il web non ha trovato.

**Cosa cambia per te.** Google resta gratis sotto le sue quote, ma i suoi dati non si salvano: si vedono solo nel riquadro di Google. TripAdvisor resta spento finché non arriva un sì scritto. DataForSEO chiede 50 dollari di ricarica, una volta sola, e il rischio verso Google resta nostro.

**Cosa devi fare tu.** Primo: dire se accetti il rischio di DataForSEO sulle recensioni; il legale consiglia sì, tenendo solo i temi. Secondo: su Google Cloud, nel progetto della chiave PageSpeed, attiva «Places API (New)» e «Places UI Kit», crea una chiave e metti un avviso di spesa a 10 euro. Terzo: apri DataForSEO e fai la ricarica. Le chiavi vanno nelle credenziali di n8n, mai in chat; i nomi esatti li porta la sessione dei flussi. Quarto: fai rileggere il parere a un legale abilitato.

**Cosa non ho verificato.** Il legale ha letto le pagine di TripAdvisor e DataForSEO solo di seconda mano. Il prezzo del riquadro di Google non l'ho controllato.

Cosa cambia: il rapporto di ogni attività nuova mostra la scheda Google in diretta e i temi di tutte le recensioni, invece del solo sito.
Se va bene: l'AD rifà l'analisi di La Ragazzetta e di Ora del Gusto e ti mostra la differenza.

---

### 🟡 #262 — Guarda la radiografia a onde e dimmi due scelte prima della prima radiografia · ⏳ accodata 2026-11-24 21:58 · @ad

**In parole semplici.** La radiografia del sito ora lavora come le onde della riparazione. Prima ricontrolla i difetti aperti, che è il modo più economico di chiuderli, poi cerca quelli nuovi.
Per esempio: il 21/11 il ricontrollo ha guardato 459 voci aperte e ne ha chiuse 117, a circa 1,1 $ l'una.

**Cosa cambia per te.** Nessuna radiografia parte da sola: la prima chiede il tuo «via» sul preventivo. Prima di quel via servono due tue scelte.

**Cosa devi fare.**
- Dire se tenere ultracode sulle sessioni che cercano difetti nei temi a rischio alto: soldi, accessi e dati. Costa circa il doppio per quelle sessioni.
- Dire se vuoi il freno sul numero di agenti anche nella macchina. Va incollato a mano nelle impostazioni, e puoi farlo solo tu.
- Unire la richiesta di unione della radiografia a onde, quando ti va bene.

**Cosa non ho verificato.** Nessuna radiografia vera ha ancora usato queste regole: le hanno provate 63 prove automatiche e due collaudi.

**Cosa cambia:** la radiografia si lancia con le regole delle onde: oggi un ricontrollo costerebbe circa 86 $ per circa 78 difetti chiusi.
**Se va bene:** al tuo «via» parte il primo ricontrollo, e la sua misura vera corregge il preventivo dopo.

- **Colore:** 🟡
- **Reparto:** ad
- **Dettagli tecnici:** `consegne/audit/2026-11-24-radiografia-a-onde/lezioni.md`, ramo `ccr-aa319319-23ibpz`.
- **Ultracode:** si spegne con `prepara --ultracode no`.
- **Il freno:** `cervello/riparazione/freno-subagenti.mjs`, ruolo `cercatore`. Si aggancia in `.claude/settings.json` di ad-mycity, come nel sito.

---

### 🔴 #261 — Accendi il collegamento fra MyCity e n8n, e incolla la chiave per l'analisi del mattino · ⏳ accodata 2026-11-24 03:40 · @builder-automazioni

**In parole semplici.** Hai chiesto due cose, e sono pronte su n8n. La prima: quando un'attività si iscrive su MyCity, entra da sola nella scheda Clienti col lavoro del modulo 12. La seconda: l'analisi del marketplace che fa l'AD ogni giro, senza la radiografia, ora è il flusso n8n «17 · Analisi del marketplace» e ti arriva ogni mattina alle 8:10 su Telegram.
Esempio vero: stanotte ho provato il primo con Pane Quotidiano in modalità prova. Claude ha trovato indirizzo, telefono e orari, e la scheda è arrivata fino a «avrei scritto la riga, attivo = no». Costo 0,39 $.

**Cosa cambia per te.** Le nuove attività di MyCity non vanno più inserite a mano nella scheda Clienti: arrivano con attivo = no, e tu le correggi col modulo 12. Per ognuna ti arriva anche l'analisi del suo business (flusso 18): a che punto è per il primo incasso, cosa le manca, le prossime mosse e cosa chiedere al titolare. Ogni mattina trovi su Telegram i numeri del marketplace, i segnali scattati e cosa propone l'AD.

**Cosa devi fare tu.**
- Unire le richieste del sito in quest'ordine: mycity#309, poi #310, poi #311. Sono quelle della sessione «Servizi SDG». La mia #308 va bene in qualunque momento. Poi «Migrazioni a mano» per la 706, la 707 e la 708. Poi scrivere in Vercel tre variabili: `N8N_NUOVO_CLIENTE_WEBHOOK_URL`, `N8N_NUOVO_CLIENTE_SEGRETO` e `N8N_SCHEDA_CLIENTE_SEGRETO` (24/11 08:50: n8n manda la scheda del cliente al sito, che la mostra al venditore da confermare). Il valore del segreto è nel file che ti ho indicato in chat (n8n non lo rimostra). Se lo perdi, scegline uno nuovo e scrivilo in due posti: la credenziale «MyCity - Segreto nuovo cliente» in n8n e la variabile in Vercel.
- In n8n aprire la credenziale «Supabase MyCity - Marketplace (lettura)», incollare la chiave del database di MyCity e accendere il flusso 17.
- Decidere sull'API di Claude a pagamento. La tua regola dell'1/11 dice «non si paga MAI un'API di IA» (registro dei fatti, ad.uso-e-crediti). La ricerca del modulo 12, e quindi del 16, usa proprio l'API a pagamento, e dal 24/11 alle 03:35 il credito è finito. Senza credito il 16 non scrive schede: avvisa e basta. Il commento di Claude nel 17 e nel 18 l'ho già spento di serie.

**Cosa non ho verificato.** La chiamata vera dal sito a n8n non l'ho fatta: serve il rilascio. Il flusso 17 ha girato una volta dentro n8n alle 03:35, ma senza la chiave: i numeri veri del marketplace non li ha ancora visti. Il saldo del credito di Claude non lo vedo: so solo che alle 03:23 una chiamata è passata e alle 03:35 no.

**Trovato strada facendo.** Il controllo «pronto» del sito risponde 200 ma si dice «degradato»: 11 lavori automatici su 11 fermi, fra cui payout, email e notifiche, da circa 117 giorni. Il flusso 17 ora lo segnala in giallo.

Cosa cambia: ogni attività che si iscrive su MyCity entra nella scheda Clienti con attivo = no, e ogni mattina alle 8:10 arriva il giro dei numeri su Telegram.
Se va bene: dopo il primo giro col database vero si confrontano i suoi numeri con quelli del Pannello, e si decide se salvare il riassunto anche nella card del Pannello.

Dettagli: flussi n8n `xu0RPgoSNsDaP7xn` (16, acceso, MODALITA vero), `C5DH4QtG2YgKqYvK` (18, acceso, chiamato dal 16) ed `E9yH0gDDPe37fA8g` (17, spento). Il 18 usa la stessa chiave del database del 17: finché non la incolli, scrive «non misurato». Sorgenti in NicolaeRotaru/N8N, cartella `flussi/` (`LEGGIMI.md`). Sito: `lib/agenzia/flusso-n8n.ts`, `app/api/seller/apply/route.ts`. Indirizzo del webhook: `https://n8n-shdy.sliplane.app/webhook/mycity-nuovo-cliente`.

---

### 🟡 #260 — Unisci l'onda 5 del sito e rispondi alle sue domande quando hai tempo · ⏳ accodata 2026-11-17 13:15

**In parole semplici.** L'onda 5 ha riparato i difetti del sito con quattro riparatori. Si chiudono 10 difetti nuovi, e altri 10 erano già a posto dall'onda 4. La richiesta di unione è mycity#294, fuori bozza, con tutte le prove verdi.
Esempio vero: un fattorino sospeso non può più confermare un incasso in contanti.

**Cosa cambia per te.** Unendola, il sito prende le riparazioni. Le tre migrazioni nuove (540, 541, 572) restano da applicare sul database solo col tuo «ok migrazioni».

**Cosa devi fare tu.** Unire mycity#294 se ti va bene. Le domande dei riparatori non bloccano l'unione: sono 21, nei referti R30-R33 e nel controllo C05. Le più importanti:
- Quante consegne veloci può avere insieme un fattorino.
- Se il negozio va riaccreditato dopo un rimborso respinto dalla banca.
- Se «Annulla» resta sugli ordini già in viaggio o consegnati.
- Dopo quanti mesi si tolgono i dati di chi fa una segnalazione.
- Se rimettere i campi dell'indirizzo nel profilo o cancellare le colonne.

**Cosa non ho verificato.** Le 14 modifiche scritte dai riparatori e applicate nella richiesta non hanno avuto un collaudo voce per voce: le hanno provate i riparatori, le prove intere e il controllore C05.

Cosa cambia: unendo, 10 difetti del sito si chiudono nel registro e altre 14 correzioni entrano nel codice.
Se va bene: dopo l'unione si segnano le chiusure col programma delle chiusure, e l'onda dopo controlla le 14 correzioni.

Dettagli: quaderno `consegne/riparazioni/2026-11-12-sito-tutto/REGIA-ONDA-5.md`, collaudi K17 e K18, controllo C05. Una falla riservata è stata data a Nicola solo in chat.

---

### 🟡 #259 — Dimmi cosa fare dell'ordine del 13 novembre, fermo nel negozio da venerdì · ⏳ accodata 2026-11-16 01:41 · @operations

**Numero cambiato il 17/11:** nella richiesta del giro del 16/11 (#974) questa carta era la #256. Quel numero era già della carta dell'onda 3, accodata il 15/11 alle 11:35, e la 257 e la 258 sono nate dopo. Il primo numero libero è 259.

Sul sito c'è un ordine nuovo, il secondo in tutto. È entrato venerdì 13/11 alle 14:56 su Pane Quotidiano: 11,95 €, da pagare in contanti alla consegna, fascia «oggi 16:30-18:00». Il negozio l'ha accettato dopo 44 secondi e l'ha segnato pronto 8 secondi dopo. Da allora è fermo lì: nessun fattorino l'ha preso, perché nel sito non c'è nessun fattorino approvato.

Esempio di cosa vuol dire: se è un cliente vero, aspetta da venerdì un pane che non arriva, e nessuno lo ha avvisato. I lavori automatici che manderebbero gli avvisi sono fermi dal 30 luglio. Se invece è la tua prova, va chiusa, così non resta un ordine aperto per sempre.

L'ordine l'ha fatto lo stesso account cliente del primo ordine di giugno, iscritto il 24 maggio. Per questo penso che sia una tua prova, ma non lo so.

Scegli una strada. (a) È una prova: annullala dal pannello dell'amministratore. (b) L'hai consegnato a mano: dimmelo, e ti preparo i passi per segnarlo consegnato e incassato. (c) È un cliente vero: chiamalo oggi, poi approva il tuo account da fattorino (carta #210, 15 minuti) e consegna.

Di quanto fidarsi: l'ordine e i suoi orari li ho letti dal database del sito stanotte alle 01:28. Chi c'è dietro l'account non lo so. Non ho toccato niente.

Cosa cambia: l'unico ordine aperto del sito si chiude, oppure diventa la prima consegna vera.
Se va bene: con la strada (c) è il primo ordine consegnato. Il passo dopo è il primo pagamento con la carta sul conto Stripe del fornaio, carta #182.

---

### 🟡 #258 — Rispondi alla fermata dell'onda 3: due modifiche piccole e un difetto dei pagamenti · ⏳ accodata 2026-11-16 08:50

**In parole semplici.** Il primo pezzo dell'onda 3 è finito: tutti i riparatori e i collaudatori hanno consegnato. Nel sito entrano R26 per intero e 4 voci di R14, con le prove del sito verdi, 10.445 su 10.445. Un ultimo controllore sta ricontrollando il tutto. Restano due scelte tue, più due cose da sapere.
Esempio vero: K11 dice che tre riparazioni vecchie reggono (R04-021, R07-021, R07-022). Restano aperte lo stesso, perché il programma che chiude le voci sceglie sempre il giudizio più severo, anche se è più vecchio.

**Cosa cambia per te.** Con la «a» della domanda 1 si chiudono 5 voci in più per circa 25 $. Con la domanda 2 decidi come chiudere un difetto grave dei pagamenti, che due giri di riparazione non hanno chiuso.

**Cosa devi fare tu.** Rispondi all'AD della chat 5 con due lettere, per esempio «1a, 2a».
- 1, due modifiche piccole alla macchina, costruite insieme in una sessione corta e collaudate da un'altra:
  - a: le faccio tutte e due. La prima: la guardia accetta una tua eccezione firmata quando un messaggio cita il codice dell'onda 2 (è il falso allarme di R27). La seconda: fra due giudizi pieni vince il più recente, e a parità di data il più severo. Entrano R27-013 e R27-017, e si chiudono le tre voci di K11. Circa 25 $ in tutto: 15 $ per le due modifiche e il loro collaudo, il resto per togliere da R27 le 4 riparazioni rotte, sistemare una prova comune e ripassare il controllore. Lo consiglio.
  - b: solo la guardia, quindi solo le 2 voci di R27. Circa 20 $, col lavoro su R27 e il controllore.
  - c: nessuna delle due. Le 5 voci aspettano il resto dell'onda.
- 2, il difetto grave R25-001. In un carrello pagato fra due negozi, il negozio che ha consegnato può restare senza bonifico per qualche secondo:
  - a: subito un avviso agli amministratori, e il controllo nel database nell'onda dopo giovedì. Lo consiglio.
  - b: solo l'avviso agli amministratori.
  - c: solo il controllo nel database, nell'onda dopo giovedì.

Da sapere, senza risposta:
- La modifica 501 al database non si applica: va corretta prima. Oggi segna come chiusa la giornata del fattorino anche con ordini ancora in attesa. La 500 (le foto dei resi in un archivio privato) e le foto già caricate dal 24/5 al 17/8 arrivano con la richiesta di unione del sito, dopo il controllore.
- Il pezzo è costato circa 167 $ su 215 e chiude 7 voci nuove: circa 24 $ a voce, come l'onda 2. Il controllore finale è verde (0 difetti nuovi), e la richiesta di unione del sito è mycity#292, in bozza: la unisci tu quando vuoi il lavoro sul sito. I collaudatori hanno sforato tutti e tre: K11 19 $ su 18, K12 2,6 $ a voce su 1,5, K13 23,15 $ su 18. Prima del resto dell'onda ti porto un piano più economico, coi costi misurati qui.

**Cosa non ho verificato.** I numeri sono della regista: 204 voci chiuse in tutta la campagna, 7 da questa onda. Le stime di 25 $ e 20 $ sono mie, sul costo della correzione di AR-1184 e del controllore C03 (5,21 $).

Cosa cambia: con «1a» si chiudono 5 voci in più del sito; con «2a» il negozio che ha consegnato non resta senza soldi senza che un amministratore lo sappia.
Se va bene: una sessione corta costruisce le due modifiche, una collaudatrice prova a romperle, tu le unisci; la regista chiude le 5 voci e prepara l'avviso.

Dettagli: fermata della regia O3 quattro del 16/11 alle 08:40, in `consegne/riparazioni/2026-11-12-sito-tutto/REGIA-ONDA-3.md`. Guardia: `cervello/riparazione-sessioni.mjs`, riga 1187. Sito: ramo `claude/sito-onda-3` su `cb8effaa`. R27 su `claude/sito-onda-3-k13` (`d418e80`): reggono 013 e 017 (più una già riparata), fuori 005, 016, 018, 019 che «rompono altro».

---

### 🟡 #250 — Rivedi con l'AD le decisioni ancora aperte dell'onda 2 del sito · ⏳ accodata 2026-11-15 07:10

**In parole semplici.** La regista che ha guidato l'onda 2 del sito ha lasciato un resoconto con 18 decisioni per te. Alcune le hai già prese. Le altre aspettano ancora.

**Cosa cambia per te.** Ti faccio due esempi dal resoconto. La decisione 7, la deroga su R17, l'hai firmata il 15/11 verso le 06:05 ed è già applicata. La decisione 8 invece è ancora aperta: le modifiche al database dell'onda 2 si firmano una per una, e quella sugli allergeni non va firmata così.

**Cosa devi fare tu.** Niente di nuovo da solo. Chiedi all'AD «cosa resta dell'onda 2»: lui spunta le decisioni già prese e ti porta solo quelle aperte, una alla volta.

**Cosa non ho verificato.** Non so quali delle altre 17 decisioni siano già chiuse: le tue risposte delle 00:32 del 15/11 (carte 246, 247, 251, 252 e 253: fino al 15/11 erano le 243-247) non le ho confrontate una per una con la lista.

Cosa cambia: le decisioni rimaste aperte dell'onda 2 non si perdono in un file che nessuno rilegge.
Se va bene: l'AD aggiorna la lista e accoda solo quello che serve davvero, prima dell'onda 3.

- **Colore:** 🟡 (decisioni da rivedere, niente parte senza di te)
- **Reparto:** chief-of-staff
- **Dettagli tecnici:** `consegne/riparazioni/2026-11-12-sito-tutto/RESOCONTO-ONDA-2.md`, sezione «Le decisioni che aspettano Nicola». Il numero 250 è il primo libero sopra la #249 del ramo `claude/magical-hamilton-xouwr8`.

---

### 🟡 #248 — Dai il via al giro sulle 6 voci gravi dell'onda 2, per circa 70 $ · ⏳ accodata 2026-11-15 00:58

**In parole semplici.** Hai scelto di riprendere solo le 6 voci gravi (carta 252 «a», che allora era la 244). Ecco il preventivo. Le voci si dividono in tre gruppi: due sui soldi, tre sulla vetrina e sul fattorino, una falla di sicurezza riservata.

**Cosa cambia per te.** I due riparatori lavorano sul codice già riunito, quindi nessun file è di un'altra sessione. Esempio: il bonifico del lunedì e la pagina Guadagni stanno nello stesso file, e li ripara la stessa sessione.
- Soldi: il bonifico del lunedì, con la tua scelta «a» della carta 246, e la pagina Guadagni coi soli contanti. Tetto 20 $.
- Vetrina e fattorino: le foto delle categorie da cambiare dal pannello e le categorie vuote in home e nel piè di pagina. Poi il pulsante di emergenza, con la tua eccezione della carta 253 (allora 245). Tetto 18 $.
- Un collaudatore per tutte e 6. Tetto 20 $.
- La falla riservata va su una strada a parte, con i dettagli solo in chat. Tetto 12 $.

**Cosa devi fare tu.** Scrivi alla regista «ok 248». Ogni sessione nuova chiede il tuo clic su «Create Session»: sono quattro.

**Cosa non ho verificato.** I tetti vengono dal costo misurato del giro di correzione: 22,31 $ per 4 voci sui soldi, 14,23 $ per 2 voci della vetrina. Le sessioni di oggi hanno sforato in media del 20-50%. Il conto vero può arrivare a circa 100 $, e ci sta: prima del tetto di 1.650 $ ne restano circa 150, già tolti i 35 $ del controllore.

Cosa cambia: con il via, le 6 voci gravi possono chiudersi in questa onda; senza, vanno all'onda 3.
Se va bene: la regista divide le voci, apre le quattro sessioni e le sorveglia ogni 30 minuti.

---

### 🟡 #243 — Leggi nell'app quanto del limite settimanale è già usato · ⏳ accodata 2026-11-15 06:23

**In parole semplici.** Tutto il piano per chiudere più difetti si appoggia a un numero: quanto del limite di questa settimana è già speso. Oggi lo stimo da una tua frase del 12/11, che vale solo come tetto.

**Cosa cambia per te.** Esempio: se l'app dice 60%, fino a giovedì 19/11 alle 10:00 restano circa 1.200 $ e il piano può fare di più. Se dice 85%, ne restano circa 450 $ e mi fermo prima.

**Cosa devi fare tu.** Apri l'app di Claude, Impostazioni, Utilizzo. Scrivimi la percentuale del limite settimanale, adesso e di nuovo martedì sera.

**Cosa non ho verificato.** Da qui non vedo la percentuale: vedo solo se il sistema è in allarme. Stanotte alle 05:55 era «consentito», senza spese extra.

Cosa cambia: il tetto fino a giovedì passa dalla stima prudente di 350 $ al numero vero.
Se va bene: ricalcolo il preventivo delle fasi e lo scrivo nel piano.

---

### 🟡 #242 — Decidi se un riparatore può spendere di più per sbloccare la cassa del centro · ⏳ accodata 2026-11-13 07:22

**In parole semplici.** Nella seconda onda ogni riparatore ha un tetto di 35 $ di listino. R13, il riparatore che lavora su cassa, consegne e rimborsi, arriva al tetto dopo il terzo lotto. Restano fuori 22 voci, fra cui il difetto più grave dell'onda: chi abita in via Roma o in via Cavour, in pieno centro, si sente dire «troppo lontano» alla cassa, e l'ordine non parte.

**Cosa cambia per te.** Esempio: senza un sì, quel difetto aspetta la terza onda, cioè qualche ora in più, e un cliente del centro intanto non può ordinare. Con il sì, R13 lo ripara adesso, insieme al grave della posizione del negozio salvata lontano da Piacenza.

**Cosa devi fare tu.** Di' all'AD fin dove può spendere R13. «a»: R13 arriva fino a circa 90 $ e fa tutte le 22 voci (è la sua proposta). «b»: si ferma a 35 $ e tutto passa alla terza onda. «c»: fa solo il lotto del difetto bloccante e della posizione del negozio, per circa 6-10 $ in più. La regista consiglia la «c»: è il difetto che pesa di più, e costa poco.

**Cosa non ho verificato.** I 6-10 $ della «c» sono una stima dai lotti gravi di R14, che costano 5-6 $ l'uno, non una misura di R13. E il tetto della regia di quest'onda, 60 $, è già superato.

Cosa cambia: con la «c» la cassa del centro torna a funzionare in questa onda; con la «b» resta rotta fino alla terza.
Se va bene: la regista dice a R13 il tetto nuovo, e il bloccante entra nel collaudo di quest'onda.

---

### 🟡 #241 — Di' sì ai sei passi per sistemare la radiografia del codice · ⏳ accodata 2026-11-13 05:25

**In parole semplici.** Vuoi portare a 9 su 10 i cinque voti del codice del sito, col metodo della radiografia. Prima la radiografia va sistemata e resa ibrida. I passi sono sei. I primi quattro cambiano la macchina. Il quinto prova la radiografia su una copia vecchia del sito. Il sesto è la radiografia vera.

**Cosa cambia per te.** Esempio: col quinto passo sai quanti difetti già noti trova, quanti falsi segnala, quanto costa e quante ore ci mette. Lo sai prima di spendere per la radiografia vera.

**Cosa devi fare tu.** Scrivi «ok 241» per il sì all'ordine dei sei passi. Poi servono altre due risposte, nella chat «Radiografia del codice · seguito 2». La prima è la data e il permesso per il sesto passo. Il permesso serve perché oggi la macchina chiude meno difetti di quanti ne apre, e allora non cerca difetti nuovi. La seconda è quali difetti minori entrano. Io propongo solo quelli che servono per arrivare al 9.

**Cosa non ho verificato.** Il costo del quinto passo non è ancora stimato. Lo porto prima di partire.

Cosa cambia: la radiografia si sistema in sei passi, e i primi quattro arrivano in una richiesta di unione che firmi tu.
Se va bene: preparo i primi quattro passi, ognuno con la sua prova, e ti porto il preventivo del quinto.

---

### 🟡 #240 — Fai aggiornare le quattro librerie del sito che hanno falle note, prima di domenica · ⏳ accodata 2026-11-13 05:25

**In parole semplici.** Le librerie sono pezzi di codice scritti da altri, che il sito usa. Quattro hanno falle note. Tre di queste falle sono classificate critiche. Due non si possono sfruttare sul nostro sito. La terza si può sfruttare solo in teoria, e farebbe poco danno. L'aggiornamento resta nelle stesse versioni principali, quindi è piccolo.

**Cosa cambia per te.** Esempio: la libreria che manda gli errori del sito a Sentry ha una falla che da noi si sfrutta solo in teoria. Con l'aggiornamento si chiude prima del lancio di domenica 15/11.

**Cosa devi fare tu.** Scrivi «ok 240». Il senior tech prepara l'aggiornamento in un ramo separato del sito. L'unione resta tua.

**Cosa non ho verificato.** Non ho provato l'aggiornamento. Le prove del sito le fa girare il senior tech, sul suo ramo.

Cosa cambia: le quattro librerie del sito passano alle versioni senza le falle note, prima di domenica 15/11.
Se va bene: il senior tech apre la richiesta di unione sul sito con le prove verdi, e tu la unisci.

Per chi esegue: next almeno 15.5.28, @sentry/nextjs almeno 10.75.2, dompurify almeno 3.4.17, sharp almeno 0.35.5. Il perché sta nel referto `consegne/audit/2026-11-13-giudizio-codice-sito.md`, alla voce «Avvisi delle librerie».

---

### 🔴 #234 — Prima di far partire il risolutore, di' dove sta il difetto dei contanti e scegli sugli allergeni · ⏳ accodata 2026-11-07 14:37

> ✅ 2026-11-08 07:55 — La prima domanda ha una risposta: il difetto dei contanti non è una delle falle riservate. La palestra lo ha rifatto davvero sul suo database, due volte, ed è entrato nel registro come grave. Resta a te solo la scelta sugli allergeni.

**In parole semplici.** Il risolutore è la macchina che ripara i difetti in sessioni parallele. Lavora solo sui difetti scritti nel registro. Oggi la palestra ha anticipato cinque difetti, e io li ho fatti verificare a due agenti per voce. Quattro sono nel registro. Il quinto, il registro dei contanti, non c'è.

**Cosa cambia per te.** Esempio: un fattorino consegna in contanti alle 12, versa alle 13, poi consegna di nuovo alle 14. Il registro segna già versati anche i soldi delle 14, che ha ancora in tasca. I pagamenti ai negozi restano giusti. Però il controllo che blocca la cancellazione di un fattorino con contanti da restituire si fida di quel registro. Se il difetto non entra nel registro, il risolutore non lo ripara.

**Cosa devi fare tu.** Due scelte. Uno: dimmi se questo difetto è una delle tre falle riservate che la palestra ti ha raccontato in chat. Se non lo è, lo aggiungo io al registro. Due: gli allergeni. Quattro alimenti di Pane Quotidiano si comprano senza allergeni, e il cliente non vede nessun avviso. Puoi toglierli dalla vendita finché il negozio non li compila. Oppure lasciarli in vendita e sbloccare solo il ritocco della scheda. È una scelta legale, quindi tua.

**Cosa non ho verificato.** Il database vero non l'ho letto. Nessuna prova del sito è stata eseguita: nella copia del sito mancavano le dipendenze.

Cosa cambia: il risolutore parte con tutti i difetti verificati dentro il registro, compreso quello dei contanti, e sa quale strada prendere sugli allergeni.
Se va bene: aggiungo il difetto dei contanti al registro, se serve, e alla tua frase «ripara subito i difetti del lancio» la regista prepara il piano e si ferma a chiederti «via?».

La verifica dei cinque difetti, con causa, correzione e prova per ognuno: `consegne/audit/2026-11-07-verifica-difetti-palestra/referto.md`. Il registro scritto dalla palestra è nella richiesta NicolaeRotaru/ad-mycity#940.

---

### 🔴 #233 — Firma l'accoglienza dei negozi nuovi, provata su Pane Quotidiano · ⏳ accodata 2026-11-07 03:41

**In parole semplici.** L'accoglienza è il lavoro che faccio quando entra un negozio. Lo guardo come un cliente e controllo gli obblighi. Preparo i suoi dati e provo il primo ordine in palestra. Poi lo seguo per 4 settimane. L'ho provata su Pane Quotidiano il 7/11.

**Cosa cambia per te.** Esempio vero: la vetrina di Pane Quotidiano promette pane e miele, ma vende kefir, hummus, pudding e pesto. Chi cerca «pane» trova l'hummus. 4 alimenti su 5 si comprano senza allergeni. Se il fornaio cambia anche solo un prezzo, il sito non salva finché non li scrive. E manca l'IBAN, ma il sito non ha una pagina dove scriverlo. Così il bonifico resterebbe fermo. In palestra il primo ordine in contanti è andato fino in fondo due volte, con i conti giusti.

**Cosa devi fare tu.** Tre scelte. Uno: firmare la procedura, nella versione leggera per i prossimi negozi. Due: dire chi scrive dati della ditta e IBAN di Pane Quotidiano. Tre: lasciarmi preparare l'avviso al fornaio con le correzioni da approvare.

**Cosa non ho verificato.** L'ho provata su un negozio solo, con 5 prodotti. Le norme le ho lette su fonti web, non le ha lette un legale. Hummus e pudding hanno l'etichetta illeggibile: lì ingredienti e allergeni vanno chiesti al negozio.

Cosa cambia: ogni negozio nuovo arriva al primo cliente con vetrina vera, obblighi in ordine e un ordine già provato; per Pane Quotidiano, 14 domande pronte da fargli.
Se va bene: preparo l'avviso a Pane Quotidiano con le correzioni e, alla tua firma, un controllo programmato che lancia l'accoglienza da solo quando entra un negozio.

La procedura: `consegne/accoglienza-negozi/00-come-funziona-l-accoglienza.md`. Il lavoro su Pane Quotidiano: `consegne/accoglienza-negozi/2026-11-07-pane-quotidiano/`.

---

### 🔴 #232 — Firma il piano della palestra, la copia del sito per le prove · ⏳ accodata 2026-11-06 19:17

> ✍️ FIRMATA 2026-11-07 00:55 — Nicola: «fallo per tutti i giorni che ti servono per tutti i controlli e ricontrolli finché non sei sicuro che tutto funzioni». Scelte: progetto Vercel separato, intelligenza artificiale finta, anche la carta in modalità test. La palestra è in costruzione.
>
> 🔨 2026-11-07 01:22 — Il database di prova è pronto. Ha 178 migrazioni su 178 e 76 tabelle protette. Dentro ci sono 16 negozi finti, 240 prodotti, 4 clienti, 2 fattorini e un amministratore. Sono pronti anche l'intelligenza artificiale finta e il ramo del sito per la palestra. **Aspetta Nicola.** Vercel non mi lascia creare il progetto. Gli ho chiesto quattro passi: il progetto, la regola di costruzione e due tipi di chiavi.
>
> 🏋️ 2026-11-07 02:16 — La palestra è accesa. Nicola ha creato il progetto e messo le chiavi. Il database di prova ha gli stessi permessi del sito vero. I controlli di sicurezza sono verdi: il sito della palestra parla solo col database di prova e usa Stripe di prova. Partiti il giro completo del pane e lo smistamento delle 533 prove.
>
> 📋 2026-11-07 12:55 — Primi risultati nel registro: 28 difetti nuovi, fra cui un bloccante sugli indirizzi del centro, e 20 già noti confermati. Il racconto sta nella cartella `consegne/audit/2026-11-07-palestra/`. Gira il lotto del cliente.

> 📋 2026-11-08 01:57 — Il lotto del cliente è nel registro: 44 difetti nuovi, 4 gravi, e 30 già noti confermati, 4 dei quali alzati a gravi. Il primo grave è il buono regalo valido che non si riscatta. Voci aperte 770. Gira il lotto del negozio.

> 📋 2026-11-08 08:35 — Il lotto del negozio è nel registro: 20 difetti nuovi, 1 grave, e 38 già noti confermati. Il grave: chi scrive il prezzo all'italiana, «1.250,00», mette in vendita a 1,25 €. Quattro voci date per riparate tornano aperte. Voci aperte 795. Gira il lotto di amministratore e fattorino.

> 📋 2026-11-12 13:55 — Il lotto di amministratore e fattorino è nel registro: 32 difetti nuovi, 1 grave (il funnel conta meno della metà dei clienti). Voci aperte 828. Entrato con 4 agenti e mezzo milione di token: da adesso vale il conto dei token. Niente più lotti larghi.

**In parole semplici.** La palestra è una copia del sito fatta solo per le prove. Lì si usa il sito come tanti clienti, negozi e fattorini insieme. Il sito vero non si tocca mai. La radiografia ha scritto 533 prove da fare lì.

**Cosa cambia per te.** Esempio: oggi nessuno ha mai fatto un ordine in contanti da capo a fondo, da utente collegato. In palestra si fa con un cliente, un negozio e un fattorino finti. Così escono i difetti che leggendo il codice non si vedono.

**Cosa devi fare tu.** Decidere la domanda aperta sulla palestra, poi firmare o correggere il piano. Senza la tua firma non parte niente, perché il ramo del database costa soldi veri.

**Cosa non ho verificato.** Il prezzo del ramo l'ho letto il 6/11 nella documentazione di Supabase: va ricontrollato il giorno che parte. Il consumo di Vercel sotto carico non l'ho misurato.

Cosa cambia: nasce una copia del sito con dati finti; il database costa circa 0,32 $ al giorno finché esiste, più l'uso di Vercel.
Se va bene: costruisco la palestra e controllo che non possa toccare il sito vero; poi faccio girare le prove a lotti e ti porto i difetti.

Il piano completo, con le variabili per nome, i costi e cosa non si può provare: `consegne/audit/2026-11-06-radiografia-12-sessioni/piano-palestra.md`.

---

### 🟡 #230 — Rispondi alle domande delle dodici sessioni della radiografia · ⏳ accodata 2026-11-06 19:17

**In parole semplici.** Le dodici sessioni hanno lasciato 33 domande per te, tolti i doppioni. Sono raccolte in un file solo, con la sessione che le ha fatte.

**Cosa cambia per te.** Esempio: il 29/10 hai deciso che il sito apre da solo il reclamo per un rimborso in contanti. Oggi non lo fa. Una domanda ti chiede cosa fare finché non è riparato.

**Cosa devi fare tu.** Rispondere quando vuoi, anche una alla volta: «domanda 6: …». Le più urgenti per il lancio sono la 5, la 6, la 21, la 25 e la 31.

**Cosa non ho verificato.** I doppioni li ha uniti un programma, sulle parole. Due domande simili scritte in modo diverso possono essere rimaste separate.

Cosa cambia: ogni risposta chiude un dubbio del referto, e alcune decidono se un difetto è grave o si chiude.
Se va bene: scrivo le risposte nel registro dei fatti e aggiorno i difetti che dipendono da loro.

Fonte: `consegne/audit/2026-11-06-radiografia-12-sessioni/domande-per-nicola.md`.

---

### 🟡 #227 — Scegli se riparare prima del lancio il conto dei soldi da dare al negozio · ⏳ accodata 2026-11-05 14:42

**In parole semplici.** Hai rimandato a dopo il marketplace i 123 difetti delle sei pagine «Approfondisci» del Pannello. Uno solo è bloccante, e conta già dal lancio. La scheda dei soldi al negozio legge «già pagato» i contanti che il fattorino deve ancora portare.

**Cosa cambia per te.** Esempio: un ordine in contanti consegnato domenica 15/11. Lunedì 16/11 la scheda lo darebbe «pagato al negozio», con la scritta «✅ Nessuna anomalia». Se fai il bonifico guardando il Pannello, a Pane Quotidiano manca quel pagamento.

**Cosa devi fare tu.** Scegli una delle due strade.
- «ok 227»: riparo solo questo difetto prima del 15/11, in una richiesta di unione piccola, con la sua prova.
- Oppure lasci tutto com'è, e il bonifico del lunedì lo conti dalla pagina dei guadagni del sito, non dal Pannello.

**Cosa non ho verificato.** Non ho visto la scheda accesa coi dati veri. Il conto è ricostruito applicando il codice all'unico ordine del database, quello di prova annullato a luglio.

Cosa cambia: il conto del bonifico del lunedì a Pane Quotidiano torna giusto dal primo ordine in contanti.
Se va bene: riparo una sola funzione con la sua prova; gli altri 122 difetti restano per dopo il marketplace.

Referto: `consegne/audit/2026-11-05-pannello-pagine-approfondisci.md` · scheda del registro: AR-1035 · codice: `pannello/src/lib/marketplace-db.ts` (riconciliazione dei payout)

---

### 🔴 #226 — Metti le tre chiavi su Vercel e premi il pulsante del database, poi scegli il «fatto» del rimborso · ⏳ accodata 2026-11-05 12:20

**In parole semplici.** La radiografia del 5/11 ha letto tutto il sito. Oggi il sito vero non prende ordini, e la causa sta in tre passi che solo tu puoi fare.

**Cosa cambia per te.** Senza la chiave del database il tasto «Ordina» fallisce sempre. Senza le chiavi della posta il fornaio non sa del nuovo ordine. Il pulsante del database porta i 15 aggiornamenti che mancano. Una copia ferma come la produzione li ha presi tutti. Oggi sul database vero non c'è nessun ordine che li fermerebbe: ho contato 0.

**Cosa devi fare tu.**
- Su Vercel: la chiave di servizio del database, la chiave della posta e il suo mittente.
- Premere il pulsante degli aggiornamenti del database, subito dopo.
- Dirmi quale regola vale per il rimborso in contanti al cliente. Il registro dice che tocchi «fatto» su un avviso. Il codice invece non ha nessun «fatto».
- Portare al commercialista una domanda: la consegna la incassa MyCity, ma per quei soldi non nasce nessun documento.

**Cosa non ho verificato.** La rete di questa sessione blocca il dominio del sito. Le pagine le ha provate una copia locale dello stesso codice.

Cosa cambia: il sito vero torna a prendere ordini, e il fornaio riceve l'email di ogni ordine nuovo.
Se va bene: apro la prima ondata di riparazioni, i soldi dei contanti e gli avvisi, prima del primo lunedì.

Referto: `consegne/audit/2026-11-05-radiografia.md` · memoria: https://github.com/NicolaeRotaru/ad-mycity/pull/927

---

### 🔴 #225 — Unisci il piano per aprire e fai i tuoi primi passi · ⏳ accodata 2026-10-31 09:15

**In parole semplici.** Ho ricontrollato sul codice tutte le 1.213 voci del registro del sito e ho scritto il piano per aprire: 7 ondate su due binari. Le prime due stanno già lavorando, l'ondata 1 qui e l'ondata 2 in una seconda sessione.

**Cosa cambia per te.** Il primo cliente in contanti arriva giovedì 5/11 sera o venerdì 6/11, se le tue pratiche partono lunedì. La carta si accende il giorno in cui Stripe verifica il conto del fornaio. Ogni giorno ti arrivano due richieste di unione del sito, una per binario.

**Cosa devi fare tu.**
- Oggi o domenica: la carta #203. I passi aggiornati sono in chat del 31/10.
- Unire la richiesta della memoria #906.
- Lunedì 2/11 mattina: partita IVA e PEC col commercialista. Lo stesso giorno il fornaio completa il suo conto Stripe.
- I segreti del rilascio su GitHub vanno messi dopo l'unione dell'ondata 1, non prima.

**Cosa non ho verificato.** Il sito pubblicato non si apre dalla rete di questa macchina. Le stime di tempo vengono dai giri del 29-30/10.

Cosa cambia: il sito arriva all'apertura con zero bloccanti e zero gravi raggiungibili, contanti e carta compresi, e i minori si riparano dopo.
Se va bene: lunedì unisci l'ondata 1, premi il pulsante delle migrazioni nuove e metti la chiave di servizio con il fermo dei lavori a orario.

Piano: `consegne/audit/2026-10-31-piano-difetti-sito.md` · memoria: https://github.com/NicolaeRotaru/ad-mycity/pull/906

---

<!-- chiave-anti-robot-prima-di-unire -->

### 🟡 #222 — Scegli a chi deve somigliare il sito per chi compra, e da quale mossa partire · ⏳ accodata 2026-10-30 00:50

> ✏️ **2026-10-30 01:55 — Nota dell AD, unendo la #900 nella #899 come hai chiesto.** Tre cose cambiano rispetto al testo qui sotto, che è dell altra sessione.
> - **Niente richieste di unione per ogni mossa.** Il marchio e gli scaffali vuoti sono già nell ondata 2 (schede 278 e 300). La merce in prima schermata tocca file che le ondate 13-15 hanno già cambiato: parte dopo l ondata 15, come pacchetto di un ondata.
> - **La scelta 3 si ricava dai dati:** negozi da regalo non ce ne sono, quindi a novembre è il fresco di Pane Quotidiano.
> - **Il giorno della cancellazione del negozio di prova** va spento anche «Trending ora», che darebbe le medaglie ai prodotti di Pane Quotidiano senza vendite. Foto e nome del titolare restano 🔴, col suo consenso scritto.

**In parole semplici.** Mi hai chiesto se il sito, visto da chi compra, è al livello di Amazon, eBay, Glovo e Deliveroo. Non ancora. Ho controllato 191 requisiti dei migliori, e 13 su 191 sono al livello. Altri 112 su 191 ci sono ma sotto, 14 mancano e 51 oggi fanno danno. Un esempio: il kefir di capra di Pane Quotidiano costa 2,95 €. Sul telefono la prima schermata della sua scheda mostra solo la foto. Prezzo e pulsante per comprare arrivano dopo aver scorso, mentre su Amazon e su Glovo stanno nella prima schermata.

**Cosa cambia per te.** Il referto propone dieci mosse, da fare una alla volta. Con le tue scelte parto da quelle che non chiedono firme. Sono tre: la merce nella prima schermata, via gli scaffali vuoti e le classifiche finte, il marchio che si legge intero.

**Cosa devi fare tu.** Rispondere a quattro scelte, scritte qui sotto. Per esempio: «Glovo più Etsy, codice sì, fresco, il titolare lo chiedo io». Prima di tutto resta la cancellazione del negozio di prova: è nella sua carta e tocca a te.

**Cosa non ho verificato.** Il sito vero non l'ho aperto in un browser, perché la rete della sessione lo blocca. Le pagine le ho fotografate ricostruendole qui, con le foto dei prodotti sostituite da un riquadro grigio. I siti dei concorrenti non li ho aperti: il confronto viene da ricerche web con le fonti.

**Le quattro scelte.**
1. **A chi somigliare nella prima schermata.** Glovo vuol dire negozi e categorie con le foto, per la spesa veloce. Amazon vuol dire ricerca e prezzi. Etsy vuol dire la bottega col volto di chi la tiene. Il mio consiglio: il gesto di Glovo con l'anima di Etsy.
2. **Il codice al posto della password.** Oggi un cliente nuovo deve registrarsi e uscire dal sito per aprire la posta. Con la mossa 5 riceve un codice di 6 cifre per email e lo scrive nella stessa pagina. Tocca la registrazione, quindi la firma è tua.
3. **Novembre: regali o fresco.** I regali hanno bisogno di almeno un negozio da regalo vero, come un'enoteca o un fiorista. Senza, la pagina Regali resta vuota. Il fresco di Pane Quotidiano c'è già.
4. **Il volto del titolare.** Pane Quotidiano ci darebbe una foto al banco e due righe sue? Servono il suo consenso scritto e qualcuno che vada a raccoglierle.

**Cosa cambia:** con le tue scelte parto dalle tre mosse senza firme, una alla volta, ognuna con la sua richiesta di unione.

**Se va bene:** preparo la prima mossa in un ramo del sito e te la porto da unire. Gli scaffali vuoti entrano nella seconda ondata del sito. Lì c'è già la tua scelta del 26 ottobre sulle categorie vuote.

Contenuto: referto `consegne/design/2026-10-29-esperienza-cliente-vs-migliori.md` (pagella, dieci mosse, prove `file:riga`); per ripartire in una sessione nuova `consegne/design/2026-10-29-come-riprendere.md` (mosse collegate alle schede del registro, prove, strumento delle foto); foto in `consegne/design/2026-10-29-foto-pagine/`, materiale grezzo collaudato in `consegne/design/2026-10-29-esperienza-cliente-raw.json`. Run `wf_b52be27a-121` (38 agenti). Mossa 1 = carta #201. Chiave di servizio ancora assente su Vercel, riletta il 2026-10-30 00:25 (carte #154 e #210): finché manca, la cassa non registra ordini. Richiesta di unione ad-mycity #900.

---

### 🔴 #213 — Comincia dal messaggio delle firme: la tua lista dei lavori è rifatta da capo · ⏳ accodata 2026-10-26 08:50

> ⏰ **2026-10-26 09:05 — Il messaggio è arrivato.** Resta il cambio delle chiavi del database insieme a me: scrivimi «inizio la 203». Poi le visite brevi della tappa 2.

**In parole semplici.** Ho messo in fila tutti i lavori che toccano a te: 133 aperti, raccolti in 50 voci in «Cose da fare per me». Oggi ne servono due: il messaggio delle firme, che ti ho scritto già pronto, e il cambio delle chiavi del database insieme a me.

**Cosa cambia:** le squadre del sito partono appena arriva il messaggio, e la chiave esposta dall'11/10 smette di funzionare. Con le firme oggi, il primo ordine vero è stimato fra il 30/10 e il 1/11.

**Cosa devi fare tu.** Copia il messaggio dal referto, cambia quello che non ti va e mandamelo. Poi scrivimi «inizio la 203».

L'analisi ha trovato anche nove lavori tuoi che non avevano una carta. Stanno nella lista, alle tappe indicate:
- **Tappa 2:**
  - la verifica in due passaggi su Vercel, Supabase, Stripe, Resend, Netsons e Hetzner;
  - l'email di prova alla casella info del sito;
  - la data del prossimo addebito di Supabase e la scadenza della carta;
  - il token di gestione di Supabase diviso in due;
  - gli avvisi di GitHub sulle librerie con falle note.
- **Tappa 3:**
  - le consegne del fresco, cioè corso HACCP, contenitori termici e comunicazione all'ASL;
  - se I Frutti della Terra, La Canteina e Il Pollivendolo sono negozi veri e d'accordo.
- **Tappa 7:**
  - gli accordi sul trattamento dei dati coi fornitori, Supabase per primo;
  - una persona di riserva per consegne ed emergenze.

**Se va bene:** con il tuo messaggio aggiorno il registro dei fatti e faccio partire le squadre. Le quattro carte che l'analisi dà per chiuse del tutto le sistemo io: la #5, la #15, la #186 e la #188.

Contenuto: `consegne/ad/2026-10-26-lavori-di-nicola.md` (testo del messaggio, la fila per tappe, le tabelle con le prove).

---

### 🟡 #212 — Firma il metodo nuovo delle ondate del sito, quello che consuma molti meno gettoni · ⏳ accodata 2026-10-25 15:10

> ⏰ **2026-10-27 15:20 — Hai detto sì al tipo snello.** Lo costruisco appena finisce il giro del sito che sta girando adesso: cambiare il tipo di squadra a metà giro mescolerebbe due misure dei gettoni. Ti arriva in una richiesta di unione sua, col conto prima e dopo.
>
> ⏰ **2026-10-26 09:05 — Il metodo è unito, e l'ondata delle fondamenta parte coi senior tech e qa.**

**In parole semplici.** Un'ondata del sito si mangiava la settimana: ogni agente rilegge tutto a ogni passo, e la prima ne ha accesi più di 600. Il metodo nuovo ne accende al massimo 45, più leggeri. Cambia il manuale dell'AD: serve la tua firma.

**Cosa cambia:**
- Un'ondata: al massimo 45 agenti e due giri di correzione, poi si ferma e ti chiede.
- Il manuale che ogni agente rilegge scende da 75 a 35 KB.
- Un comando misura i gettoni veri, agente per agente.

**Cosa devi fare tu.** Niente, per ora. Il metodo è unito e il sì al tipo snello è arrivato: quando è pronto, ti porto la sua richiesta di unione da firmare.

**Se va bene:** alla prossima ondata uso il metodo nuovo, e ti porto il conto vero accanto a quello dell'ondata 1.

Contenuto: `consegne/audit/2026-10-25-consumo-token.md`.

---

### 🔴 #210 — Il giorno della chiave: i tuoi passi, nell'ordine giusto · ⏳ accodata 2026-10-24 14:20

**In parole semplici.** Il sito oggi non prende ordini perché su Vercel manca la chiave di servizio del database. Quando la metti, partono insieme dieci lavori notturni e si accendono cose che oggi dormono. Per questo i passi vanno in fila, e alcuni solo dopo il mio via.

**Cosa cambia:** dopo questi passi un cliente può ordinare in contanti da Pane Quotidiano, il fornaio salva i prodotti, tu approvi i negozi, e le email partono davvero.

**Cosa devi fare tu, in ordine.**
- **Oggi, da soli:** cambia la password dell'amministratore e le chiavi del database, con le carte #202 e #203. Prima di cambiare la chiave, controlliamo insieme chi usa quella vecchia. *(La #202 è fatta, il 25/10 alle 11:50. Chi usa la chiave vecchia l'ho controllato il 25/10 all'01:25: il sito, il Pannello e il VPS. L'ordine dei passi te l'ho dato in chat.)*
- **Oggi, se vuoi:** accendi la regola «Main» su GitHub, carta #177, in 2 minuti. In Supabase accendi la protezione contro le password già rubate, in 2 minuti.
- **Lunedì:** dimmi com'è messo Stripe, in 10 minuti. Poi verifica il mittente delle email su Resend, carta #195, in 15 minuti.
- **Solo dopo il mio via:** togli l'approvazione al «Panificio Demo», carta #201. Poi copia su Vercel la chiave di servizio nuova e le caselle del titolare, carta #154, e fai un nuovo rilascio.
- **Subito dopo:** un ordine vero di pane da Pane Quotidiano, pagato in contanti e consegnato da te, fino alla rimessa registrata. Nello stesso giro, 5 minuti: carica una foto di copertina entrando come negoziante. La riparazione della carta 167 non è mai stata provata su un database vero.
- **Dopo le riparazioni del rilascio:** i segreti di Vercel su GitHub, carta #161, e le due firme sulle migrazioni.

**Se va bene:** controllo che ogni lavoro notturno parta come deve, e chiudo i difetti che la chiave risolve. Elenco completo con i minuti in `consegne/audit/2026-10-24-piano-riparazione-sito.json`, voce `passi_di_nicola`.

---

### 🔴 #207 — Dopo l'unione, due passi su Supabase: la password dal telefono e i contanti prima della consegna · ⏳ accodata 2026-10-16 12:40

> ✅ **2026-10-18 17:12 — La 163 l'ho lanciata io, con il tuo «sì».** Verificata in sola lettura: il controllo dell'incasso c'è, proprietario e permessi sono quelli di prima. Resta solo il passo dei due modelli email.

**In parole semplici.** Due riparazioni della #206 si completano solo dal pannello di Supabase, che vedi solo tu.

**Cosa cambia:**
- **Due modelli email.** Oggi chi chiede la nuova password dal computer e apre l'email dal telefono non riesce a cambiarla. Con i modelli nuovi ci riesce.
- **Un file da lanciare nel database.** Il controllo della pagina del fattorino entra anche nel database: un ordine in contanti non si chiude come consegnato senza l'incasso confermato.

**Cosa devi fare tu, solo dopo che la #206 è online.** Su Supabase controlla che «Site URL» sia l'indirizzo vero, col «www». Poi in Authentication → Emails → Templates metti il primo collegamento in «Reset Password» e il secondo in «Confirm signup»:

```
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next={{ .RedirectTo }}
```

**Se va bene:** chiudo i due difetti dopo la prova vera, la password chiesta dal computer e cambiata dal telefono.

---

### 🟡 #188 — Dimmi dove vive il comando che ogni giorno mi chiede di controllare i negozi in calo · ⏳ accodata 2026-09-01 11:22

**In parole semplici.** Ogni giorno arriva un compito — "PLAYBOOK anti-churn negozi" — che mi chiede di
cercare negozi con ordini in calo e preparare telefonate di richiamo. L'ho eseguito 23 volte da inizio
luglio: risultato identico ogni volta, perché in tutto il marketplace c'è **un solo negozio vero**
(Pane Quotidiano) e un solo ordine mai pagato. Con un negozio solo non esiste un "calo" da misurare.

**Il problema vero non è il compito, è che non trovo chi lo manda.** Ho cercato in tutto il codice della
macchina (il file che fa girare i turni, le sveglie programmate, l'elenco dei compiti ricorrenti): non
c'è. Arriva da qualche parte fuori da questo repository — una scaletta o un'agenda che nessuna sessione
precedente è riuscita a localizzare. Te l'avevo già chiesto due volte (card #160 il 24/8, poi #187 il
27/8): entrambe sono sparite dalla coda senza una tua risposta, probabilmente in una pulizia automatica.

**Cosa devi fare.** Dimmi tu dove vive questo comando ricorrente (uno strumento esterno? un'agenda che
gestisci tu?), così posso proporti di metterlo in pausa finché non arriva il secondo negozio vero — oggi
mi limito a rifare la stessa verifica e scriverla in memoria, senza produrre nulla di nuovo.

**Se va bene:** o mi dici dove disattivarlo, o confermi di lasciarlo così finché non c'è un secondo
negozio — in entrambi i casi smetto di riproporti la stessa domanda ogni giorno.

- **Colore:** 🟡 (decisione operativa, nessun soldo/dato in gioco)
- **Reparto:** account-negozi / AD

> ✅ **Aggiornamento 2026-09-01 12:00.** Ho cercato in due posti nuovi, non controllati il 24/8.
> Primo: l'elenco delle sveglie programmate da questa sessione (`CronList`) — vuoto, nessuna sveglia
> registrata qui. Secondo: ho cercato la parola «PLAYBOOK» in tutti gli script del server
> (`cervello/vps/*.sh`, `cervello/worker.sh` e i suoi collaboratori) — non compare da nessuna parte.
> Il comando non nasce in questo repository e non nasce in questa sessione. Deve vivere fuori da
> entrambi: un'agenda o una routine che gestisci tu fuori da qui, oppure un pezzo del server che non
> scrive la sua fonte nel codice. Non riesco a guardare oltre da dove sono seduta ora.

---

<!-- cancello-del-sito-e-campo-prova -->

### 🟡 #186 — Decidi se costruire il cancello unico del sito, che oggi non esiste · ⏳ accodata 2026-08-28 21:40

**In parole semplici.** Ho scritto il metodo per chiudere tanti difetti del sito in una volta sola.
Scrivendolo ho trovato tre buchi veri, e non li ho tappati: te li porto perché la decisione costa
lavoro e la firma è tua.

**Il primo buco: sul sito non c'è un comando unico che dica «si consegna».** Sulla macchina c'è, e
un mansionario di casa spiega perché: cinque comandi da ricordare erano cinque occasioni di
dimenticarne uno. Sul sito oggi sono due comandi separati, da lanciare a mano.

**Il secondo buco: le schede dei difetti del sito non hanno il campo della prova.** Ce l'hanno 4
schede su 615, e nessun controllo lo legge. Vuol dire che per un difetto grave su una pagina non
posso dichiarare «questa la verifica un umano», come faccio sulla macchina.

**Per esempio.** Un difetto grave sulla pagina della cassa: le pagine non hanno test che le
importano come modulo. Oggi o riesco a scrivere una prova che gira, oppure quel difetto resta
aperto. Non c'è la terza strada.

**Il terzo buco: dopo l'unione, segnare i difetti come riparati è lavoro a mano.** Vuol dire aprire
un file da ottomila righe e scriverci dentro riga per riga. Se quel passo salta, il lotto successivo
rimette in lista roba già sistemata.

**Cosa cambia per te.** Se dici di sì, i lotti del sito si chiudono con un comando solo. E i
difetti delle pagine si possono chiudere dichiarando chi li ha guardati. Se dici di no, il metodo
funziona lo stesso. Ma resta il debito: due comandi a mano, e nessuna prova dichiarabile sulle
pagine.

**Cosa devi fare.** Rispondi «ok 185» se vuoi che lo costruisca, oppure dimmi di lasciarlo lì. Non
è urgente per il 1° settembre: i lotti si possono fare anche così.

**Se va bene:** costruisco tre cose. Il comando unico del cancello del sito. Il campo della prova
nello schema delle schede, col controllo che lo legge. Il comando che scrive le chiusure dopo
l'unione. Resta tutto in una richiesta di unione, e la firma resta tua.

---

<!-- parte-venditore-strada -->

### 🟡 #180 — Un post pronto per Pane Quotidiano: il pudding vaniglia come merenda, senza promettere la consegna · ⏳ accodata 2026-08-28 12:55

**In parole semplici.** Ho scritto il post del giorno per Pane Quotidiano: il pudding alla vaniglia
bio come merenda pronta di fine pomeriggio, un momento della giornata mai usato finora (finora solo
colazione e pranzo/cena). Testo, versione gruppi Facebook e idea grafica sono pronti in
`consegne/content/2026-08-28-post-del-giorno-merenda-pudding-PQ.md`.

**Cosa cambia per te.** A differenza dei post precedenti, la CTA qui NON promette «ti portiamo a
casa» — dice solo «scopri il catalogo su MyCity» — proprio per il blocco pagamenti spiegato nella
card #179 qui sopra. Puoi pubblicarlo anche prima di risolvere #179, senza rischio che un cliente
trovi un pagamento fallito.

**Cosa devi fare.** Scegli il visual (tipografico, pronto subito, o aspetta una foto reale del
prodotto — serve l'ok del titolare) e dammi il via.

Rispondi «ok 180» per pubblicare (IG feed + storia + pagina FB + gruppi FB, fascia consigliata
16:00–18:00).

**Cosa non ho verificato.** Non ho generato la grafica vera (serve la Content Factory/chiavi AI
attive); il layout è descritto ma non renderizzato.

**Cosa cambia:** un post pronto in più per Pane Quotidiano, con un angolo (merenda) mai usato prima.

**Se va bene:** pubblico secondo la checklist nel file, con UTM `merenda-2808`.

---

<!-- serratura-cancello -->

### 🔴 #177 — Il controllo che protegge il codice avvisa ma non ferma: decidi tu se dargli la serratura · ⏳ accodata 2026-08-26 08:05

> ⏰ **2026-10-26 09:05 — Hai scelto la B.** Adesso tocca a te accendere la regola «Main» su GitHub, prima sul sito e poi sulla macchina, in una seduta di 5-6 minuti. Prima ti porto i costi per rendere privati i repository: sul piano gratuito, in un repository privato la regola non vale.

> 🔁 **2026-10-16 12:40 — Sul sito la regola «Main» si può accendere, dopo la #206.** Il controllo che aspettava adesso esiste ed è verde. Oggi nessuno può scavalcarla, quindi accesa così è la strada C. I passi: referto della #206, «I passi dopo l'unione».

**In parole semplici.** Prima che una mia modifica entri nel codice buono, gira un controllo
automatico. Ricontrolla tutto: le prove, i conti, i guardiani. Quel controllo funziona bene. Legge,
misura, e dice sì o no.

Il problema è che il suo «no» non ferma niente. È come un cartello «lavori in corso» senza
transenna. Ti avvisa, e poi sta a te se passarci sopra.

**Cosa cambia per te.** Sono andato a contare. Dal 4 agosto a oggi sono entrate 141 modifiche nel
codice buono. Dieci sono passate senza il via libera. In nove casi il controllo aveva detto no. Nel
decimo non l'aveva proprio vista.

Dieci su 141 fa il 7%. Cioè circa una ogni due settimane.

Un esempio vero, il più recente. Il 24 agosto è entrata la modifica numero 840. Il controllo era
rosso su quella modifica. Il titolo dice che serviva proprio a rimettere a posto un guardiano che
si lamentava. Quindi probabilmente unirla era la cosa giusta da fare.

Ed è esattamente il punto. Non ti sto dicendo che quelle dieci fossero sbagliate. Ti sto dicendo che
oggi nessuno le distingue. Non resta traccia di quando è stato uno scavalco giusto e quando una
distrazione.

**Cosa devi fare.** Dirmi quale delle tre strade qui sotto vuoi. Nessuna è gratis: ognuna ti costa qualcosa di diverso.

**Strada A — lasciamo com'è, e teniamo il numero d'occhio.** Ho preparato il comando che lo conta.
Oggi sono dieci. Da adesso quel dieci diventa un tetto. Se sale, qualcosa suona. Tu continui a unire
come hai sempre fatto, senza niente che ti freni. *Costo: se un giorno passa una modifica rotta, lo
scopriamo dopo.*

**Strada B — obbligatorio, ma tu puoi scavalcarlo.** Il pulsante si blocca per tutti. A te, che sei
il proprietario, resta il modo di forzare quando serve davvero. *È quella che consiglio: ferma le
distrazioni e non ti toglie l'ultima parola.*

**Strada C — obbligatorio e basta, nessuna deroga.** *Attenzione a un caso che capita davvero. Se un
giorno il codice buono è rosso per conto suo, il pulsante è bloccato per tutti. Bloccato anche per
la correzione che lo rimetterebbe verde. Per uscirne bisogna rientrare qui a mano e togliere
l'obbligo.*

Scrivimi la lettera che scegli e basta: A, B o C.

La B e la C le devi fare tu con le tue mani. È un'impostazione del tuo account su GitHub. Da qui non
ho il permesso di toccarla: ci ho provato, e GitHub mi ha risposto di no. Ed è giusto così.

**Se va bene:** con la B o la C ti scrivo i passaggi esatti. Sono tre clic dentro le impostazioni
del progetto. Con la A non devi fare niente. Il conto parte da solo, e ti avviso solo se quel dieci
sale.

**Cosa non ho verificato.** L'impostazione com'è messa adesso non l'ho potuta leggere. GitHub non me
la fa vedere da qui. Quindi il «non è obbligatorio» lo deduco dal comportamento, non dall'averlo
letto: nove modifiche col controllo rosso sono entrate lo stesso, e se fosse obbligatorio non
avrebbero potuto.

E non sono andato a vedere una per una se quelle dieci fossero giuste o sbagliate. I registri di
quelle giornate GitHub li ha già cancellati. Quella domanda oggi non ha più risposta.

> 🔒 **Aggiornamento AD 2026-09-07 22:35 — ho fatto la mia parte.**
>
> **Perché conta doppio.** Vale anche per il sito. Lì del codice con una prova rossa può ancora andare online, e quello che scegli qui lo chiude alla radice, senza segreti.
>
> **Una cosa che non sapevamo.** Sopra c'è scritto che non la potevo leggere. Ho riprovato da un'altra porta, e si legge. Sul sito una regola esiste già, dal 26 maggio. Non ha mai protetto niente: è spenta, non punta a nessun ramo, e pretende un controllo di nome «Main» che non esiste. **Attento:** accesa così, il pulsante «unisci» resta bloccato per sempre, ad aspettare un controllo che non arriva.
>
> **La A l'ho fatta.** Contavo solo la macchina; del sito non contava nessuno. Misurato oggi: sette lavori su 110 entrati con la prova rossa, il 6,4%, l'ultimo il 20 luglio. Quel sette adesso è un tetto.
>
> **La B e la C sono sei clic.** Un comando ti scrive i passi esatti sui due repo, coi nomi veri dei controlli. Cambia un punto solo: nella B ti aggiungi a chi può scavalcare, nella C lasci vuoto.
>
> **Cosa serve da te.** La lettera, e girare tu l'interruttore: l'ho riprovato oggi, GitHub ha detto no su tutti e due. Consiglio la B.
>
> **Di quanto fidarti.** Che tu riesca davvero a scavalcare si vede solo al primo lavoro dopo averla accesa.
>
> `node cervello/serratura-ramo.mjs --istruzioni`

---

### 🟡 #172 — Centoquarantotto difetti sono chiusi con una prova che non può diventare rossa · ⏳ accodata 2026-08-24 11:45

**In parole semplici.** Il collaudo di ieri ha misurato una cosa che nessuno aveva contato: **148
difetti risultano chiusi, ma la prova che dovrebbe sorvegliarli non può diventare rossa**. Settantotto
non hanno nessun comando da eseguire, settanta hanno solo una parola cercata dentro un file. Se uno
di quei 148 si riapre domani, non se ne accorge nessuno: nella Cabina resta scritto «chiuso».

In più il cancello conta **98 schede riparate la cui prova non è mai stata rotta apposta**. Nessuno ha
mai visto quella prova diventare rossa, quindi nessuno sa se funziona.

**Un esempio di cosa vuol dire.** Il 23 luglio un difetto chiuso a giugno si era riaperto e l'ha
scoperto un collaudatore un mese dopo, per caso: è la scheda AR-142, i permessi della sessione più
larghi del dovuto. La sua prova c'era ed era buona — solo che nessun processo la rilanciava.

**Cosa cambia per te.** Il numero di difetti chiusi che vedi nella Cabina è più ottimista della
realtà: dentro ci sono 148 chiusure che nessuno sta sorvegliando. Non vuol dire che siano tornate —
vuol dire che se tornassero, lo scopriresti tu e non la macchina.

**Cosa devi fare.** Scegliere quanto vale la pena spendere, perché sono lavoro a mano:

- **(a) Tutte e 148**, riaperte e riprovate una per una. È il lavoro più lungo e non entra nei sei
  giorni che restano al 29 agosto.
- **(b) Solo le gravi e le bloccanti**, che sono quelle che se tornano fanno danno vero.
- **(c) Nessuna adesso.** Da oggi però il cantiere non chiude più un difetto grave senza una prova
  a comando. Così il numero smette di crescere mentre pensiamo al resto.

**Se va bene:** la mia raccomandazione è **(c) subito e (b) dopo il 29**. Il tappo prima
dell'asciugatura: la regola nuova è già scritta nel mansionario del cantiere, manca solo la tua parola
per applicarla ai lotti di questi giorni.

**Cosa non ho verificato.** I 148 li ho contati leggendo il cantiere, non li ho riaperti uno per uno:
alcuni potrebbero essere davvero risolti e non avere bisogno di niente. E il conteggio delle 98 mai
rotte apposta viene dal cancello, che lo stampa a ogni consegna — non l'ho ricalcolato a mano.

**Dettagli tecnici.** Fonte: lettura di `cantiere-difetti.json` del 23/8 (578 chiusi con
`verifica.comando`, di cui 561 dentro la suite che il cancello rilancia; 78 senza comando; 70 con
`file+pattern`) e riga `mutazione-mancante` del cancello. Referti del collaudo:
`consegne/audit/2026-08-23-collaudo-tre-freni/`. Regola nuova: `.claude/skills/cantiere/SKILL.md` ⑦ter.

---

<!-- muro-negozi-due-sql-in-ordine -->

### 🔴 #168 — Riaccendi il server che fa lavorare la macchina: tace dal 25 settembre · ⏳ accodata 2026-08-22 20:25 · riscritta 2026-10-16 18:30

**In parole semplici.** Il server è il computer affittato da Hetzner che fa lavorare la macchina da sola. Non prende lavori dal
25 settembre. Il 7 ottobre si è svegliato per 25 secondi, poi più niente. Nelle ultime 24 ore il database della memoria l'ha
chiamato solo la Cabina. In coda aspettano 72 lavori, il più vecchio del 26 settembre.

**Cosa cambia per te.** Finché resta spento non parte niente da solo: né il giro, né i ritmi del giorno, né le sentinelle.
La macchina lavora solo quando apri una sessione. Il 24 settembre avevi firmato questa card dal Pannello, ma il Pannello l'ha
messa «in coda» come se partisse da sola. Non è partito niente: questi passi si fanno solo con le tue mani.

**Cosa devi fare.** In quest'ordine, senza saltare.

- **Prima, la console Hetzner.** Guarda se il server è acceso e se il conto è pagato. Se è spento, leggi lì il motivo prima di riaccenderlo.
- **Poi salva il suo lavoro, prima di toccare i servizi.** Riavviare aggiunge modifiche e rischia di perdere quelle che ha sul disco.
- **Infine aspetta la riparazione del freno sulla spesa, prima di far ripartire il worker.** Dall'11 al 25 settembre quel freno
  ha rifiutato 269 lavori, e alla riaccensione scatterebbe di nuovo. La riparazione arriva in una richiesta di unione.
- **Dimmi cosa hanno stampato i comandi**, e riparto da lì.

**Se va bene.** Recupero io in una richiesta di unione il lavoro salvato. Poi il server riprende i lavori arretrati e la memoria
torna a pubblicarsi da sola.

**Cosa non ho verificato.** Il server non lo vedo da qui: non so se è acceso, se il disco è pieno o se ha ancora le credenziali
del motore AI. Vedo solo che non chiama più il database.

**Dettagli tecnici** (per chi esegue, dal terminale del server):

```bash
ssh root@162.55.51.250
systemctl status mycity-worker mycity-worker-chat --no-pager
systemctl list-timers 'mycity-*' --no-pager
# se una delle sei sveglie risulta disabled o not-found (dalla carta #143, archiviata il 2026-10-29 20:10);
# la seconda riga serve davvero: il copione del ritmo non rimette in piedi il monitoraggio
sudo bash /opt/mycity/ad-mycity/cervello/vps/install-ritmo-timers.sh
sudo systemctl enable --now mycity-monitora.timer
journalctl -u mycity-worker -n 50 --no-pager
df -h ; last reboot | head -5
sudo bash /opt/mycity/ad-mycity/cervello/vps/diagnostica-completa.sh
# salva il lavoro chiuso sul disco, senza forzare:
cd "$(systemctl show -p WorkingDirectory --value mycity-worker)"
git log --oneline origin/main..HEAD | wc -l
git push origin HEAD:refs/heads/memoria/vps-2026-10-16
ls -la .git/MYCITY_RUN_LOCK-* 2>/dev/null   # lucchetto del giro rimasto appeso?
```

Fonti, lette il 15-16/10 in sola lettura dal database della memoria: `worker:ultimo` = 2026-10-07 15:37:09; ultima attività
continua 2026-09-25 12:32:56; ultimo lavoro vero dalla coda 2026-09-09 12:17; 72 lavori in attesa e un giro orfano «in corso»
dal 25/9. Il ramo di salvataggio `memoria/vps-2026-09-03` chiesto il 3/9 non è mai nato. Il lavoro dal 2/9 al 10/9, 377 commit,
è su `origin/fix/ar-046-mutazione-cieca`, mai unito. L'aggiornamento del 10/10, «ha lavorato fino al 28/9», era sbagliato: il
28/9 hanno chiamato solo Vercel e Amazon. Il giro orfano si tratta con `cervello/vps/recupera-lavori-orfani.sh`. Se il motore
AI risponde «auth»: `bash cervello/vps/collega-claude.sh`. Schede: AR-518, AR-978, AR-980, AR-981, AR-982, AR-983. Referto completo:
`consegne/salute/2026-10-16-visita-completa-macchina.md`. Le versioni precedenti di questa card sono nella storia di git.

---

### 🔴 #165 — Scrivi i dati veri del titolare: l'informativa privacy esce col nome «MyCity» e basta · ⏳ accodata 2026-08-22 14:10

**Cosa cambia:** l'informativa privacy, i termini e la pagina dei contatti leggono il nome, la sede,
la partita IVA, il numero camerale, la PEC e il capitale sociale da nove caselle di configurazione.
Nessuna delle nove era dichiarata. Il codice ripiega su un generico «MyCity» e le righe che non ha
le salta, quindi la pagina esce senza errori e sembra a posto.

Un'informativa privacy senza i dati di chi tratta i dati non è un'informativa. È la prima cosa che
un'ispezione guarda.

Adesso le nove caselle sono dichiarate, ma vuote, e la pagina di salute del sito risponde
«degradato» finché restano vuote: almeno la cosa si vede.

**Cosa devi fare:** darmi i valori veri. Servono: denominazione esatta, indirizzo della sede,
partita IVA, numero REA se c'è, PEC, capitale sociale, l'indirizzo email per le questioni di
privacy, e il nome di chi risponde (tu, se resta come hai detto il 20 agosto).

⚠️ **Una cosa importante sui tempi:** questi valori entrano dentro il sito nel momento in cui viene
**ricompilato**, non quando li scrivi. Vanno messi **prima** della prossima pubblicazione,
altrimenti restano vuoti nel sito pubblicato anche se sono scritti nel pannello.

**Se va bene:** li metto fra le variabili del progetto e faccio ripubblicare. Poi controllo
l'informativa e i termini a schermo, e la pagina di salute torna verde.

---

### 🟡 #164 — Guarda cosa dice Supabase sulle copie di sicurezza: sono cinque minuti e chiudono quattro righe vuote · ⏳ accodata 2026-08-22 14:10

**Cosa cambia:** il documento che spiega come si ripristinano i dati ha quattro righe che dicono
«da verificare», e la data del controllo dice «mai fatto». Sono le righe che rispondono alla
domanda più importante del documento: se domani succede qualcosa ai dati, da dove si riparte.

Oggi ho tolto da quel file una contraddizione: in cima diceva «sul piano gratuito il ripristino al
minuto non c'è», e venti righe più sotto lo elencava fra le cose che ci sono. Due righe che si
escludono, nello stesso documento. Adesso ne resta una sola. Ma resta un buco: cosa c'è davvero non
lo sa nessuno.

Nello stesso giro ho scoperto che **la copia notturna del database non partiva più**, e l'ho
riparata: il programma che la fa era di una versione più vecchia del database e si rifiutava di
lavorare. Il primo collaudo vero è stanotte.

**Cosa devi fare:** aprire Supabase, andare su **Settings → Billing** e poi su **Database →
Backups**, e dirmi tre cose: che piano abbiamo, se c'è il ripristino al minuto, quante copie
giornaliere conserva.

**Se va bene:** riempio le quattro righe con la data del controllo, e da lì si vede se conviene
passare al piano a pagamento oppure no.

> 📌 **19/10 18:58:** il piano adesso è il Pro (lettura di Supabase alle 18:50). Restano da guardare in «Database → Backups» le copie giornaliere e il ripristino al minuto.

---

### 🔴 #162 — Un posto dove tenere una copia delle foto dei prodotti · ⏳ accodata 2026-08-22 09:20

**Cosa cambia:** le immagini dei prodotti **non hanno nessuna copia**. Né uno script, né un passo
del lavoro notturno, né un secchio nostro. La documentazione diceva il contrario: «perdita zero,
ripristino immediato». È il tipo di riga più pericoloso in un documento di emergenza. Chi la legge
smette di cercare la copia. Quella riga adesso dice la verità.

Se il progetto Supabase sparisce, spariscono con lui tutte le foto, e con loro ogni scheda del
catalogo: rifarle vuol dire richiamare **ogni** negoziante a rifotografare tutto.

**Cosa devi fare:** dire dove metterle. Serve un secchio di destinazione (un altro fornitore, non
lo stesso) e le sue chiavi. Il comando di copia è già scritto in `docs/backup-restore.md`, sezione
«Storage backup»: oggi è un piano, non una rete.

**Se va bene:** aggancio la copia delle foto al lavoro notturno che già copia il database. Poi la
prova di ripristino mensile, che da oggi gira da sola, comincia a coprire anche le immagini.

---

### 🔴 #161 — Le tre chiavi di Vercel, e poi una parola: così in produzione ci va solo ciò che ha passato i controlli · ⏳ accodata 2026-08-22 09:20 · 🔁 riscritta 2026-10-16 12:40

> 🔓 **2026-10-24 01:30 — Il database è allineato, e il segreto del database su GitHub adesso funziona.** Il passo 2 qui sotto, `"main": false`, non aspetta più la carta #191. Per il passo 1 mancano ancora le tre chiavi di Vercel.

> ⚠️ **2026-10-16 12:40 — Prima unisci la #206.** La guardia che aspettavi è lì dentro. Poi accendi la regola «Main»: è la carta #177.

**Cosa cambia:** oggi ogni unione su `main` fa partire una pubblicazione di produzione entro pochi secondi, **senza aspettare i controlli**. Un test rosso finisce in produzione lo stesso. Il lavoro che dovrebbe pubblicare dopo i controlli è rosso a ogni unione dal 1° settembre, perché gli mancano i segreti.

**Cosa devi fare, in questo ordine** (al contrario il sito smette di aggiornarsi e basta):

1. GitHub → Settings → Secrets → Actions. Servono quattro segreti.
   · `VERCEL_TOKEN`: lo crei su Vercel, in Account Settings → Tokens. È una password: non devo vederla.
   · `VERCEL_ORG_ID` = `team_O5b1EUNnEQWvcXSNlos567lo` e `VERCEL_PROJECT_ID` = `prj_XvKD8R89QzA7qVyOhltfS85SH4k9`, letti da me sul progetto.
   · `SUPABASE_DB_URL`: la riga del «Session pooler» (Supabase → Connect), la stessa della #134. Senza, dopo la #206 il rilascio si ferma con un errore invece di pubblicare codice su un database vecchio.
2. **Solo dopo aver allineato il database (carta #191)**, in `vercel.json`: `"main": true` diventa `"main": false`.

**Se va bene:** l'unica strada per la produzione diventa «controlli verdi → migrazioni applicate → pubblicazione».

**Cosa non ho verificato.** Che i due identificatori bastino per un rilascio vero: li ho letti, non provati. Gli aggiornamenti vecchi, del 28/8 e del 7/9, li trovi nel registro delle decisioni.

---

### 🔴 #154 — Copia su Vercel le nove chiavi di Supabase, Stripe, Resend e Upstash: senza, il sito non registra un ordine · ⏳ accodata 2026-08-22 09:56 · riscritta 2026-10-10 15:50

> ⏸️ **2026-10-24 14:20 — La chiave di servizio, aspetta il mio via.** Oggi alle 13:40 in produzione c'erano 12 variabili, e la chiave di servizio non c'era. Senza, ogni rotta che chiede l'accesso risponde «non disponibile». Ma il giorno che arriva, partono insieme dieci lavori notturni e si svegliano cose che oggi dormono. Prima le preparo io: i passi in ordine sono nella #210.

> ➕ **2026-10-19 08:45 — Dopo la richiesta 259 del sito, la chiave di servizio serve anche al profilo pubblico.** Senza, la pagina del profilo dice «non trovato». Oggi nessuno l'ha acceso, quindi non tocca nessuno.

> ➕ **2026-10-16 12:40 — Dopo la #206 le chiavi di Stripe sono due:** la seconda è `STRIPE_CONNECT_WEBHOOK_SECRET`, per gli avvisi sui conti dei negozi. Passi nella stessa guida.

> ⚠️ **2026-10-12 17:55 — La chiave di Supabase nasce con la #203:** è la nuova `sb_secret_`. Mai ricopiare la vecchia «Legacy», neanche da Render. Qui restano 8 chiavi.

**Cosa cambia:** con la tua firma «Fai la #154» ho messo su Vercel le 8 chiavi che potevo creare
io: l'indirizzo del sito con il «www», quattro chiavi interne, la coppia per le notifiche e il tetto
di spesa per l'AI. Adesso ce ne sono 12 su 21. Le 9 che mancano le rilascia un servizio esterno, e
le vede solo chi entra nel suo pannello. La più importante è la chiave di servizio del database:
senza, Stripe incassa ma l'ordine non nasce. Quando ripartono i lavori automatici partono anche 7
email vecchie, ferme da giugno e agosto, e 3 promemoria di carrelli. Soldi non se ne muovono: non
ci sono ordini fermi né versamenti da fare.

**Se va bene:** copi le 9 chiavi seguendo i passi in `consegne/salute/2026-10-10-chiavi-vercel.md`,
una decina di minuti. Su Stripe l'indirizzo degli avvisi di pagamento deve avere il «www», perché
Stripe non segue i rimandi. Poi mi scrivi «fatto 154»: ripubblico la stessa versione di oggi e
controllo che il sito risponda e che i lavori automatici ripartano. Se vuoi, scrivi anche «annulla
le email vecchie».

> Storia: accodata il 22/8, quando dopo il passaggio da Render il sito scriveva «localhost» come suo
> indirizzo. Il 10/10 alle 09:30 ho letto la lista vera: 4 chiavi su 21. Alle 15:43 ne ho aggiunte 8.

---

### 🟡 #150 — Il server tornerà a parlare con GitHub, e poi guardiamo cosa c'è nei 7.849 cassetti · ⏳ accodata 2026-08-21 20:05

**In parole semplici:** questa carta parla del server, la macchina accesa che lavora quando tu non ci
sei. Ogni minuto controlla se su GitHub è arrivato qualcosa di nuovo e se lo prende. Stasera abbiamo
scoperto che ha smesso di farlo, e ho trovato il perché.

Quando deve aggiornarsi e trova del lavoro a metà, il server lo mette in un cassetto per fare spazio.
Poi dovrebbe riaprirlo. Non l'ha mai riaperto. Ne aveva **7.849**, e se n'è accorto da solo stasera.

**Un esempio di cosa vuol dire.** Alle 19:31 hai lanciato il comando che allinea il server. Ha
provato, ha messo un cassetto da parte, non ce l'ha fatta lo stesso, e ha lasciato lì il cassetto.
Un minuto dopo ha rifatto la stessa cosa. Così dal 18 agosto.

**Cosa cambia per te:** il server è indietro rispetto a GitHub e non riesce a recuperare. Ha quattro
suoi lavori fermi che non ha mai pubblicato. Finché resta così, tutto quello che unisci non gli
arriva — ed è il motivo per cui stasera nessun comando funzionava.

**Cosa c'era rotto, in due pezzi.** Il primo: il server metteva nel cassetto le cose sbagliate.
L'ostacolo vero restava dov'era, e l'aggiornamento falliva comunque. Il secondo è peggiore. Nessuno
riapriva mai quel cassetto. In tutto il programma non esisteva una riga che lo facesse.

**Cosa devi fare.** Prima metti in pausa le sentinelle per due minuti. Girano ogni minuto e usano
git: è quello che ha fatto fallire il tuo commit di stasera.

```
sudo systemctl stop mycity-watch-main.timer mycity-sentinella.timer mycity-sentinella-dati.timer mycity-sentinella-motore.timer
cd /opt/mycity/ad-mycity
git fetch origin main && git checkout origin/main -- cervello/vps/aggiorna-cervello.sh cervello/allineamento-esito.sh
sudo bash cervello/vps/aggiorna-cervello.sh
```

Cerca in fondo la frase **«✓ Commit pendenti pubblicati su GitHub»**. Se compare, il server è tornato
in linea e i suoi quattro lavori sono salvi.

**Poi guardiamo nei cassetti, senza buttare niente:**

```
cd /opt/mycity/ad-mycity
node cervello/stash-dimenticate.mjs --riassunto
```

Ti dice quanti contengono **memoria vera**, cioè lavoro scritto dal server, e quanti solo file che si
riscrivono da soli. I primi non si toccano finché non decidiamo insieme. Con quel numero ti dico io
cosa recuperare.

**Alla fine riaccendi le sentinelle:**

```
sudo systemctl start mycity-watch-main.timer mycity-sentinella.timer mycity-sentinella-dati.timer mycity-sentinella-motore.timer
```

**Cosa non ho verificato:** che sul server funzioni. Da qui non ci arrivo. Ho provato la riparazione
su copie vere costruite apposta: rimettendo il difetto la prova diventa rossa e conta i cassetti che
crescono, uno, due, tre. Con la riparazione restano zero e il server pubblica.

**Se va bene:** il server torna a ricevere quello che unisci e a pubblicare quello che scrive. E da
domani un guardiano suona da solo se i cassetti ricominciano ad accumularsi.

*(La #144 e la #142 nel frattempo si sono chiuse per conto loro: le trovi segnate ✅ più sotto.)*

---

### 🟡 #120 — Avvisa il fornaio: c'è un circuito welfare gratis a cui può iscriversi subito · ⏳ accodata 2026-08-17 14:05

**Cosa cambia:** a Piacenza esiste già un programma chiamato "Piacenza Pay". Lo gestisce
360Welfare, un'azienda nazionale di buoni pasto, insieme alle 4 associazioni di commercianti
della città. Il programma fa arrivare ai negozi i soldi del welfare aziendale dei dipendenti:
buoni pasto, buoni acquisto. Per il negozio aderire è **gratis**. Paga solo una piccola parte
quando un cliente spende davvero. Non c'entra niente con MyCity: Pane Quotidiano potrebbe
iscriversi oggi stesso, senza aspettare che i nostri pagamenti Stripe siano accesi. È un canale
di soldi in più che il fornaio oggi non sta prendendo.

**Testo pronto da inoltrare (WhatsApp o di persona):**
> «Ciao! Volevo segnalarti una cosa che ho trovato. A Piacenza c'è un programma gratuito chiamato
> "Piacenza Pay". Lo gestisce 360Welfare insieme a Confindustria, Confapi, Confesercenti e
> Confcommercio Piacenza. Fa arrivare ai negozi i buoni pasto e i buoni acquisto welfare dei
> dipendenti delle aziende della zona. Per il negozio è gratis iscriversi, non c'è nessun canone.
> Paghi solo una piccola percentuale quando un cliente spende davvero. Basta scrivere a
> piacenzapay@360welfare.it per iscriverti. Non c'entra con MyCity, è un programma separato — ma
> ti porta clienti e soldi in più senza costo, quindi ti conviene comunque farlo. Fammi sapere se
> vuoi che ti aiuti a scrivere la mail.»

**Se va bene:** lo mandi tu al fornaio. Hai il suo numero, 0523388601 — quando preferisci: ora,
oppure quando riprendi il lavoro operativo il 24/8-1/9. Non costa niente a MyCity e non tocca
nessun paletto: è un consiglio a un partner su un servizio esterno.

**Cosa non ho verificato:** due cose. Se Piacenza Pay ha già negozi come panetterie o gastronomie
bio nel suo circuito. E se la percentuale sulla transazione è alta o bassa — l'articolo dice solo
"nessun costo di ingresso", non parla della commissione sulla vendita.

- **Colore:** 🟡. È un messaggio a una persona reale fuori da MyCity (il fornaio), anche se il
  costo e il rischio sono quasi zero.
- **Reparto:** intelligence
- **Origine:** `{origine:playbook-intelligence-17-8, fonte:piacenza24.eu+ilpiacenza.it+360welfare.it, briefing:90-Memoria-AI/Briefing/2026-08-17-intelligence.md}`

---

### 🟡 #119 — Una tua guardia non si sveglia mai prima che io deleghi lavoro a un senior · ⏳ accodata 2026-08-17 13:35

**Cosa cambia:** ho trovato un buco piccolo ma reale nei tuoi controlli automatici. Il file
`.claude/settings.json` dice a una guardia (`pre-scrittura.mjs`) di svegliarsi prima che io usi lo
strumento chiamato "Task". Ma in questa sessione lo strumento che uso per delegare lavoro a un senior
si chiama "Agent", non "Task". La guardia non riconosce il nome e non si sveglia mai: ogni volta che
delego un compito a un senior, quella guardia salta senza che nessuno se ne accorga. Non è grave da
solo — un'altra guardia (`cancello-senior.mjs`) controlla comunque il risultato quando il senior
finisce — ma il controllo PRIMA della delega manca sempre, silenziosamente, da quando esiste questo
file.

**Se va bene:** incolli tu il blocco corretto (non posso scrivere `.claude/settings.json` da sola, è
bloccato apposta). Basta aggiungere `Agent` accanto a `Task` nella riga del matcher. Nel file, cerca
la sezione `"PreToolUse"` e sostituisci questo pezzo:
```
"matcher": "Bash|Task|mcp__.*",
```
con:
```
"matcher": "Bash|Task|Agent|mcp__.*",
```
È l'unica riga da cambiare, dentro il primo gruppo di `PreToolUse` (quello agganciato a
`pre-scrittura.mjs`).

**Cosa non ho verificato:** non ho controllato se altri repository o altre sessioni con questo stesso
file di permessi hanno lo stesso problema — l'ho trovato solo qui, lavorando su un'altra cosa.

- **Colore:** 🟡 — tocca la configurazione dei tuoi controlli di sicurezza interni, non soldi né dati
  di clienti; è comunque un file che io non posso scrivere da sola per regola tua.
- **Reparto:** AD (trovato dal cancello di fine turno, non da un senior)
- **Origine:** `{origine:cancello-stop-turno-17-8, file:.claude/settings.json, sezione:hooks.PreToolUse}`

---

### 🔴 #118 — Manda il comunicato di lancio a un giornale, ma prima dammi due citazioni vere · ⏳ accodata 2026-08-17 13:20

**Cosa cambia:** ho scritto il comunicato per raccontare alla stampa che MyCity sta nascendo e che Pane
Quotidiano, in Via Calzolai, è il primo negozio a bordo. L'ho controllato un'ora fa sul database vero.
Il negozio esiste. Ha 5 prodotti veri in vendita: per esempio l'hummus di ceci a 2,95€ e il pesto
genovese a 5€. Ma oggi un cliente non può ancora pagare. I pagamenti Stripe sono spenti sul suo
profilo, esattamente come il 10 agosto. Per questo il comunicato NON dice "ordina ora": dice che il
progetto sta nascendo e i pagamenti si accendono nelle prossime settimane. È la versione onesta. Se
scrivessi "puoi già comprare" e un giornalista lo verifica, troverebbe un carrello che non si chiude.
In una città piccola, un errore così non si perdona una seconda volta.

**Se va bene:** appena mi dai le due cose che mancano (sotto), lo mando prima a un giornale online
(PiacenzaSera, il più adatto per una prima uscita leggera) per costruire il "già uscito su…". Tengo da
parte l'esclusiva più pesante per Libertà per quando ci sarà la notizia vera e grande: il primo ordine
pagato per davvero.

**Cosa devi fare — due cose, non posso farle io:**
1. **La tua citazione da fondatore.** Ho scritto una proposta di due frasi nel testo del comunicato
   (`consegne/pr-stampa/2026-08-17-comunicato-nasce-mycity-piacenza.md`). Leggila e dimmi se va bene
   così o riscrivila con le tue parole vere: una citazione finta o generica si vede subito.
2. **Una frase vera del titolare di Pane Quotidiano**, con il suo ok esplicito a comparire con nome e
   cognome sul giornale. Il numero del negozio letto oggi dal database è 0523388601. Bastano 2-3 frasi
   raccolte al telefono o passando in negozio — non posso inventarle io, sarebbe la cosa che brucia di
   più la fiducia di un giornalista se se ne accorge.

Ci sono altri 4 dettagli minori in fondo al file del comunicato: una foto vera, un contatto stampa
dedicato, la data precisa di attivazione pagamenti, e quale numero di desertificazione usare (ho
trovato due cifre diverse in due file del vault, -22,6% e -20,4%, non ancora riconciliate). Non
bloccano quanto le prime due, ma vanno chiusi prima dell'invio vero.

**Cosa non ho verificato:** il numero "-22,6% di negozi in 12 anni" viene dalla ricerca che hai
consegnato tu l'11/8. Non sono riuscita ad aprire il PDF originale per vederne la fonte primissima:
quale ente l'ha misurato, in che anno. Se un giornalista chiede "fonte esatta?", oggi non ho la
risposta pronta. Non ho nemmeno un contatto diretto di nessun giornalista di Piacenza. Ho verificato
solo le caselle email ufficiali delle redazioni (via web, il 17/8), non i nomi delle persone.

- **Colore:** 🔴 — è la voce pubblica dell'azienda verso un giornalista, in una città dove tutti si
  conoscono: resta ferma finché non dai le due citazioni e poi il via libera esplicito.
- **Reparto:** pr-stampa
- **Origine:** `{origine:playbook-stampa-settimana-17-8, invocazione:6, gate:invariato-dal-2026-06-24, file:consegne/pr-stampa/2026-08-17-comunicato-nasce-mycity-piacenza.md}`

---

### 🟡 #104 — Correggi 5 righe nelle tue regole di permesso: è il motivo per cui il giro fallisce da quasi due settimane · ⏳ accodata 2026-08-16 07:20 · 🔄 refresh 2026-08-21 14:50

*Nota: rinumerata da #81 alle 11:12 (collideva col vecchio #81 tabellare "Merge PR #714", mai riutilizzabile).*

**Cosa cambia:** il 4 agosto avevo trovato perché i giri restavano bloccati o scadevano. Cinque righe nel file dei miei permessi dicono "Write" invece di "Edit". Il controllo dei permessi riconosce solo "Edit" per chi scrive file. Per questo, ogni volta che il giro prova a scrivere in memoria, consegne, creativi, cervello o Pannello, il permesso non scatta. Te l'avevo segnalato allora. Non potevo correggerlo da sola: è una protezione voluta, contro il rischio che mi allarghi i permessi da sola. Sono passati 12 giorni. Le righe sono ancora "Write". Ho ricontrollato oggi, 16 agosto. Il giro continua a fallire con lo stesso identico errore. L'ultimo fallimento registrato è del 14/8 alle 11:16. Prima ancora, uno ogni due ore circa, per giorni. Il checkup di salute della macchina è fermo per lo stesso motivo, da oltre 26 ore: non riesce più a scrivere il suo referto.

**Se va bene:** il giro torna a scrivere la memoria regolarmente. Il checkup di salute torna a pubblicarsi da solo. Il Pannello smette di mostrare dati vecchi spacciati per dati di oggi.

**Cosa fare.** Apri `.claude/settings.local.json` sul VPS e in queste 5 righe cambia la parola "Write" in "Edit" (lascia tutto il resto uguale):
```
Write(MyCity-Vault/90-Memoria-AI/**)  →  Edit(MyCity-Vault/90-Memoria-AI/**)
Write(consegne/**)                    →  Edit(consegne/**)
Write(creativi/**)                    →  Edit(creativi/**)
Write(cervello/**)                    →  Edit(cervello/**)
Write(pannello/**)                    →  Edit(pannello/**)
```
Il file non è nel repo: è dentro `.gitignore`. Va modificato a mano sul VPS, non con una PR.

**Cosa non ho verificato:** non ho potuto testare il giro dopo la correzione. Serve il VPS, e io scrivo da un ambiente cloud senza quei permessi. Non so nemmeno se qualcos'altro, oltre a queste 5 righe, contribuisce ai fallimenti. Ho verificato solo che questo stesso errore compare in ogni fallimento registrato dal 12/8 in poi.

**Riconferma 21/8 14:50 — ancora aperta, 5 giorni dopo, e si allarga.** La sentinella macchina segnalava "6 cadenze ferme da quasi 14 giorni" (ritmo-mattino, giro, monitora, ritmo-mezzogiorno, ritmo-sera, ritmo-settimana). Ho controllato che non fosse un falso allarme (mi era già capitato con altri sensori): non lo è. `auto-coscienza/esito-cadenze.json` mostra davvero ogni cadenza ferma al 18/8 (l'ultima riga fresca è "giro" delle 08:36 di quel giorno), anche se il file stesso risulta toccato oggi e anche se in queste ore la memoria si sta pubblicando lo stesso (ultimi commit 14:40/14:44/14:48) — segno che il giro "leggero" di oggi gira, ma il passo che scrive il proprio esito in quel file resta bloccato, stessa causa di questa card. Prova in più di oggi: ho provato a lanciare `systemctl list-timers` per controllare i timer del ritmo sul VPS, come chiede questa stessa card, ed è stato respinto dal controllo permessi prima ancora di partire — il buco non blocca più solo le mie scritture in memoria/cervello/pannello, blocca anche i comandi con cui verificherei se i timer sono vivi. Non ho toccato altro: nessuna nuova card, la diagnosi e la cura restano quelle di sopra.

(dettaglio: vedi memoria `project-settings-local-write-vs-edit-blocca-lavori.md`; prova: `MyCity-Vault/90-Memoria-AI/auto-coscienza/motore-errori.json`, `MyCity-Vault/90-Memoria-AI/auto-coscienza/esito-cadenze.json`)

**Riconferma 21/8 15:35 — stesso blocco, e il freno verificabile esiste già.** Ho riprovato io stessa `node cervello/salute.mjs`: respinto subito, "richiede approvazione", nessuna scrittura possibile. Il file `.claude/settings.local.json` ha ancora le stesse 5 righe `Write(...)` alle righe 24-28. Non serve costruire un nuovo controllo: `cervello/permessi-check.mjs` (regola `forma-file-non-applicata`, AR-562) individua già esattamente questo pattern e diventa rosso se lo trova — è il freno che la card chiede, ma può leggerlo solo chi gira SUL VPS (il file è locale, fuori dal repo). **Cosa fare in più, in un solo giro:** dopo aver cambiato le 5 righe, lanciare sul VPS `node cervello/permessi-check.mjs` — se esce pulito (exit 0) la correzione è confermata dal proprio guardiano, non solo "a occhio".

<!-- posthog-off-vps -->

---

### 🟡 #76 — Apri gli occhi delle sessioni cloud su Cabina e marketplace · ⏳ accodata 2026-08-13 00:30

**Cosa cambia:** quando lavoro da una sessione cloud (come stasera), 7 controlli della visita restano pallini bianchi: «non l'ho potuto vedere da qui». Il motivo è doppio. L'ambiente cloud non ha la rete per raggiungere la Cabina e i database. E non ha le chiavi per leggerne i dati. La parte che non richiedeva niente da te l'ho già fatta: l'indirizzo della Cabina ora è scritto nel repo, la variabile non serve più. Restano due cose che può toccare solo il proprietario dell'ambiente, cioè tu. Si fanno dalle impostazioni dell'ambiente su claude.ai/code (rotellina dell'ambiente → rete e variabili):

**1) Rete (allowlist di uscita).** Aggiungi questi tre host: servono alla visita per bussare alla Cabina e ai database. Ho misurato stasera: oggi il proxy risponde «Host not in allowlist».
```
ad-mycity.vercel.app
clmpyfvpvfjgeviworth.supabase.co
xjljcsorpbqwttrejqte.supabase.co
```
Solo con questo, i 2 pallini della Cabina diventano verdi (o rossi veri, se un giorno è giù davvero): l'indirizzo ora lo trova da sola.

**2) Variabili d'ambiente — facoltativo, servono solo per la vista sui DATI.** Due livelli, scegli tu fin dove arrivare:
- **Minimo (rischio basso):** `MARKETPLACE_SUPABASE_URL = https://clmpyfvpvfjgeviworth.supabase.co` e `MARKETPLACE_SUPABASE_KEY = <la chiave “anon/publishable” del progetto Mycity>`. La chiave la trovi su supabase.com → progetto Mycity → Project Settings → API Keys → anon. È la chiave PUBBLICA di sola lettura, la stessa che gira nel browser del sito. Accende il pallino «La macchina vede i dati veri».
- **Completo (fidati di più):** anche `SUPABASE_URL = https://xjljcsorpbqwttrejqte.supabase.co` e `SUPABASE_SERVICE_KEY = <service key del progetto ad-mycity>`. Accende anche coda e battito del worker visti dal cloud. ⚠️ Questa però è una chiave PADRONA: scrive tutto. Darla alle sessioni cloud è una scelta di fiducia, non un dovere. Senza, quei controlli restano pallini dichiarati e li legge comunque il VPS.

**Se va bene:** la prossima visita da una sessione cloud passa da copertura ~63% a ~85-100%. E i pallini spariscono per il motivo giusto: perché ho guardato davvero, non perché ho smesso di dichiararli.

**Serve da te:** i tre host in allowlist (2 minuti). Le variabili solo se vuoi anche la vista sui dati dal cloud.

- **Colore:** 🟡 — impostazioni del TUO ambiente claude.ai. Le tocchi solo tu: io non posso e non devo.
- **Reparto:** devops-sre + security
- **Origine:** `{origine:salute-2026-08-12, controlli:cabina.viva+cabina.cuore+sensori.vista+worker.coda+worker.battito}`

<!-- permessi-push-e-supabase-da-rinominare -->

---

### 🟡 #74 — 5 righe nuove nel foglio dei permessi del server, nessuno le ha ancora dichiarate · ⏳ accodata 2026-08-12 22:35

**Cosa cambia:** il test che sorveglia i permessi è diventato rosso. Nel foglio dei permessi del server sono comparse cinque righe nuove. Tre permettono il push esplicito su main e sui rami. Due aprono gli strumenti Supabase che scrivono, coi nomi nuovi del server. Nessuna delle cinque aveva un perché scritto da nessuna parte. Il guardiano le ha viste comparire e ha bloccato la prova, come deve fare. I nomi esatti stanno qui sotto nella nota tecnica.

**Se va bene:** il perché di ogni riga l'ho già scritto nel registro del debito. Così il test torna verde senza fingere che il problema non esista. La decisione vera resta tua, su due domande. Prima domanda: il push diretto su main va bene così com'è? Il giro sul VPS lo fa già, ed è dichiarato nel manuale. Oppure va ristretto? Seconda domanda: i due strumenti Supabase che scrivono servono davvero alla macchina? O erano pensati solo per letture? Nel secondo caso vanno tolti, o sostituiti con la versione che legge soltanto.

**Serve da te:** una parola per ciascuna delle due domande. Io non posso toccare il foglio dei permessi: è negato in scrittura alla macchina, apposta.

**Nota tecnica:** trovato riparando il vincolo HARD test-cervello di questo giro (5 test rossi su 1096, uno era questo). File: `.claude/settings.local.json` righe `Bash(git push origin main/feature/*/fix/*:*)` + `mcp__supabase-memoria__execute_sql` + `mcp__supabase-marketplace__execute_sql`. Registro debito aggiornato nello stesso lavoro: `cervello/permessi-debito.json`.
- **Colore:** 🟡 — tocca solo la dichiarazione del debito. I permessi veri restano tuoi.
- **Reparto:** security
- **Origine:** `{origine:giro-2026-08-12, guardiano:permessi-di-guardia.test.mjs}`

<!-- avvisi-permessi-nelle-analisi -->

---

### 🟡 #69 — Dimmi quali piani riscrivo, e in che ordine · ⏳ accodata 2026-08-10 16:15

**Cosa cambia:** i tuoi dieci piani non vengono rivisti dal 24-25 giugno, e adesso so anche cosa dicono di sbagliato: **48 frasi smentite dai fatti**, su nove piani su dieci. Ho messo l'avviso in cima a ognuno, così quando lo apri lo vedi subito, ma **il testo non l'ho toccato**: riscrivere un tuo piano è una revisione tua. La più urgente è il **Piano Istituzionale**, che apre dicendo che il Bando Commercio ER è aperto fino al 21 luglio. Quel bando è chiuso dal 23 giugno — due giorni prima che tu scrivessi quel piano. E il **Piano Vendite** lo ha trasformato in una frase da dire al negoziante: «lo Stato rimborsa il 40%, ma chiude il 21 luglio». È l'unica di queste frasi che può uscire di casa e arrivare a un commerciante vero: se qualcuno la usa, promette soldi che non esistono più.
**Se va bene:** dimmi da quale partire e li rifaccio io, uno per volta, portandoti ogni volta la versione nuova da leggere prima che sostituisca la vecchia. Il mio ordine sarebbe: **① Piano Vendite** (15 frasi, ed è quello che parla ai negozianti) · **② Piano Istituzionale** (8, e apre con la frase sbagliata) · **③ Piano Editoriale** (8, tutte sul negozio-faro) · poi gli altri. Se invece preferisci rivederli tu, l'avviso in cima ti dice riga per riga cosa correggere. Se non facciamo niente, l'avviso resta lì: non è un problema tecnico, è che i piani restano vecchi.
**Nota tecnica:** motore `cervello/piani-verita.mjs` (gira a ogni giro, `--scrivi` riscrive gli avvisi). Le cinque famiglie di smentite: bando ER dato per aperto (17 frasi), negozio-faro ancora Garetti/Casa Linda invece di Pane Quotidiano (20), commissione 12% invece del 10% deciso il 20/7 (4), fotografia del 25/06/2026 presentata come «oggi» (4), PI26 dato per aperto (3, tutte dentro il blocco che rigenera l'AD). Ogni regola cita il fatto in `registro-fatti.json` e ne stampa la fonte. Solo il Piano Prodotto è pulito.
- **Colore:** 🟡 (riscrive testo del vault che è tuo: nessun invio a nessuno, ma la firma sul contenuto è tua)
- **Reparto:** AD + relazioni-istituzionali (bando) · vendite (pitch) · content-social (faro)
- **Origine:** `{origine:piani-verita, seguito-di:PR-690}`

<!-- sensori-spenti-senza-motivo -->

---

### 🟡 #66 — Dimmi se questi occhi della macchina li vuoi accesi o no · ⏳ accodata 2026-08-10 12:16 · 🔄 refresh 2026-08-16 23:52

**Cosa cambia:** ci sono strumenti già costruiti che non stanno guardando niente: `mcp_supabase`, `telegram_bot`. Non sono rotti — non sono mai stati accesi, e non risulta che tu abbia deciso di lasciarli spenti: semplicemente nessuno te l'ha chiesto. È già successo: i controlli che dicono se il sito e il Pannello sono in piedi sono rimasti spenti per 163 giri di fila, e nessuna card te l'ha mai detto.

**Se va bene:** mi dici per ognuno «acceso» o «lasciamolo spento». Se dici spento lo scrivo come una tua decisione e non te lo richiedo mai più. Se dici acceso ti dico l'unica riga che serve per farlo partire.

**Nota tecnica:** difetti AR-105 e AR-108. I motivi vivono in `cervello/sensori-motivi.json` e il guardiano `sensori-spenti-check.mjs` resta rosso finché uno spento non dice perché. Questa card non si ripete: se c'è già, non se ne accoda un'altra.
- **Colore:** 🟡 (accende un controllo in sola lettura, non manda niente a nessuno)
- **Reparto:** devops-sre
- **Origine:** `{origine:auto-radiografia, difetti:AR-105+AR-108}`

<!-- cancello-stop-ancora-ferma-al-4-8 -->

---

### 🟡 #42 — Togli alla macchina il permesso di eseguire qualunque programma si scriva da sola · ⏳ accodata 2026-07-29 18:50 · aggiornata 2026-11-25 12:55

**Cosa cambia:** nel foglio dei permessi (`.claude/settings.json`) ci sono due righe col jolly: `node cervello/*.mjs` e `bash cervello/*.sh`. Queste righe non dicono «può lanciare questi programmi». Dicono «può lanciare qualunque programma finisca in quella cartella» — e quella cartella la scrive la macchina stessa. I freni veri (la pausa, la tua firma, il controllo su chi riceve un messaggio) stanno dentro ai singoli programmi. Con il jolly si può arrivare a un programma senza passare dal freno che contiene. Non sto dicendo che sia già successo. Sto dicendo che oggi nessuno lo impedirebbe. **Novità 13/8:** il jolly non è solo un rischio — è anche il motivo per cui `test-cervello.mjs`, `gate-veri.mjs`, `pota-apprendimento.mjs` e altri restano bloccati da un'approvazione che in sessione chat non arriva mai (documentato ~16 volte in [[STATO]] dal 4/8). Applicare questa card li sblocca anche per questo.
**Se va bene:** sostituisci le due righe col jolly con i due blocchi qui sotto. Poi lanci `node cervello/permessi-check.mjs` e quella segnalazione sparisce. Da lì in avanti, se serve un programma nuovo, aggiungi il permesso a mano. Aggiungere una riga si vede. Il jolly no.

**⚠️ Aggiornato il 25/10: l'elenco qui sotto era indietro di 19 programmi** (il 23/8 lo era di 51). Dieci erano entrati nel documento ma non in questa card. Nove non li vedeva lo strumento che rifà l'elenco. Adesso una prova diventa rossa se questa card resta indietro rispetto a chi lancia.

Al posto di `"Bash(node cervello/*.mjs:*)"` — 147 righe:

```json
      "Bash(node cervello/adozione-medicine.mjs:*)",
      "Bash(node cervello/agent-registry-check.mjs:*)",
      "Bash(node cervello/allinea-scan-cantiere.mjs:*)",
      "Bash(node cervello/allocazione-check.mjs:*)",
      "Bash(node cervello/apprendimento-guardiano.mjs:*)",
      "Bash(node cervello/auto-fix.mjs:*)",
      "Bash(node cervello/avviso-telegram.mjs:*)",
      "Bash(node cervello/banco-ai.mjs:*)",
      "Bash(node cervello/battito-esterno.mjs:*)",
      "Bash(node cervello/bilancio-vivo.mjs:*)",
      "Bash(node cervello/bottega/scelta-worker.mjs:*)",
      "Bash(node cervello/bottega/testo-lavoro.mjs:*)",
      "Bash(node cervello/c4-cancelli.mjs:*)",
      "Bash(node cervello/calibrazione.mjs:*)",
      "Bash(node cervello/cancello-lotto.mjs:*)",
      "Bash(node cervello/cantiere-prove.mjs:*)",
      "Bash(node cervello/capacita.mjs:*)",
      "Bash(node cervello/chiudi-sito.mjs:*)",
      "Bash(node cervello/chiusura-loop.mjs:*)",
      "Bash(node cervello/ci-stato.mjs:*)",
      "Bash(node cervello/coerenza-fatti.mjs:*)",
      "Bash(node cervello/coerenza-rischi.mjs:*)",
      "Bash(node cervello/collega-marketplace.mjs:*)",
      "Bash(node cervello/conflitti-memoria.mjs:*)",
      "Bash(node cervello/contesto-lezioni.mjs:*)",
      "Bash(node cervello/conto-motore.mjs:*)",
      "Bash(node cervello/conto-token.mjs:*)",
      "Bash(node cervello/correzione-nicola-gate.mjs:*)",
      "Bash(node cervello/costo-ai.mjs:*)",
      "Bash(node cervello/cristallizza-apprendimento.mjs:*)",
      "Bash(node cervello/cronicita-allarmi.mjs:*)",
      "Bash(node cervello/deferral-agenti.mjs:*)",
      "Bash(node cervello/delta-gate.mjs:*)",
      "Bash(node cervello/due-case.mjs:*)",
      "Bash(node cervello/entrate-senza-cancello.mjs:*)",
      "Bash(node cervello/errore-motore.mjs:*)",
      "Bash(node cervello/esegui-azione.mjs:*)",
      "Bash(node cervello/esito-cadenza.mjs:*)",
      "Bash(node cervello/esito-claim.mjs:*)",
      "Bash(node cervello/esito-scrittura.mjs:*)",
      "Bash(node cervello/esperimenti-check.mjs:*)",
      "Bash(node cervello/firma-check.mjs:*)",
      "Bash(node cervello/freno-costi.mjs:*)",
      "Bash(node cervello/freno-scattato.mjs:*)",
      "Bash(node cervello/freschezza-cadenze.mjs:*)",
      "Bash(node cervello/freschezza-checklist.mjs:*)",
      "Bash(node cervello/freschezza-intelligence.mjs:*)",
      "Bash(node cervello/freschezza-okr.mjs:*)",
      "Bash(node cervello/freschezza-rischi.mjs:*)",
      "Bash(node cervello/freschezza-segnali.mjs:*)",
      "Bash(node cervello/gate-veri.mjs:*)",
      "Bash(node cervello/git-merge.mjs:*)",
      "Bash(node cervello/git-pr.mjs:*)",
      "Bash(node cervello/glossario-kpi-check.mjs:*)",
      "Bash(node cervello/goku.mjs:*)",
      "Bash(node cervello/guardiani-check.mjs:*)",
      "Bash(node cervello/guardiano-capacita.mjs:*)",
      "Bash(node cervello/guardiano-tempo.mjs:*)",
      "Bash(node cervello/housekeeping-azioni.mjs:*)",
      "Bash(node cervello/housekeeping-stato.mjs:*)",
      "Bash(node cervello/intelligence-agenda.mjs:*)",
      "Bash(node cervello/istante-cancello.mjs:*)",
      "Bash(node cervello/keyword-owner-check.mjs:*)",
      "Bash(node cervello/kit-visita-check.mjs:*)",
      "Bash(node cervello/letargo.mjs:*)",
      "Bash(node cervello/lezione-nuova.mjs:*)",
      "Bash(node cervello/macchina-del-tempo.mjs:*)",
      "Bash(node cervello/mappa-macchina.mjs:*)",
      "Bash(node cervello/marketplace.mjs:*)",
      "Bash(node cervello/metabolismo.mjs:*)",
      "Bash(node cervello/midollo-spinale.mjs:*)",
      "Bash(node cervello/no-path-cablati-check.mjs:*)",
      "Bash(node cervello/non-vacuita.mjs:*)",
      "Bash(node cervello/north-star-check.mjs:*)",
      "Bash(node cervello/notifica-approvazioni.mjs:*)",
      "Bash(node cervello/onesta-check.mjs:*)",
      "Bash(node cervello/ora-non-futura.mjs:*)",
      "Bash(node cervello/pacchetti-lotto.mjs:*)",
      "Bash(node cervello/pagella-intelligenza.mjs:*)",
      "Bash(node cervello/pausa-check.mjs:*)",
      "Bash(node cervello/percorsi-git.mjs:*)",
      "Bash(node cervello/peso-contesto.mjs:*)",
      "Bash(node cervello/peso-file-cabina.mjs:*)",
      "Bash(node cervello/piani-data.mjs:*)",
      "Bash(node cervello/piani-verita.mjs:*)",
      "Bash(node cervello/porte-check.mjs:*)",
      "Bash(node cervello/pota-apprendimento.mjs:*)",
      "Bash(node cervello/pota-memoria.mjs:*)",
      "Bash(node cervello/prediagnosi.mjs:*)",
      "Bash(node cervello/prossima-card.mjs:*)",
      "Bash(node cervello/prossimo-ar.mjs:*)",
      "Bash(node cervello/prova-rimessa.mjs:*)",
      "Bash(node cervello/prova-sito.mjs:*)",
      "Bash(node cervello/prova-trigger.mjs:*)",
      "Bash(node cervello/prove-oneste.mjs:*)",
      "Bash(node cervello/quadro.mjs:*)",
      "Bash(node cervello/radiografia-in-corsa.mjs:*)",
      "Bash(node cervello/radiografia-marketplace-digest.mjs:*)",
      "Bash(node cervello/radiografia-sessioni.mjs:*)",
      "Bash(node cervello/registra-cadenza.mjs:*)",
      "Bash(node cervello/registro-scelte-check.mjs:*)",
      "Bash(node cervello/retry-policy.mjs:*)",
      "Bash(node cervello/riconcilia-perimetro.mjs:*)",
      "Bash(node cervello/riparazione-sessioni.mjs:*)",
      "Bash(node cervello/rotte-scriventi-check.mjs:*)",
      "Bash(node cervello/salute.mjs:*)",
      "Bash(node cervello/sblocco-capacita.mjs:*)",
      "Bash(node cervello/scadenzario-check.mjs:*)",
      "Bash(node cervello/scan-segreti.mjs:*)",
      "Bash(node cervello/scheda-cliente.mjs:*)",
      "Bash(node cervello/schede-pacchetto.mjs:*)",
      "Bash(node cervello/scritture-a-rischio.mjs:*)",
      "Bash(node cervello/senior-sola-lettura.mjs:*)",
      "Bash(node cervello/sensore-cassa.mjs:*)",
      "Bash(node cervello/sensori-spenti-check.mjs:*)",
      "Bash(node cervello/sentinella-budget.mjs:*)",
      "Bash(node cervello/sentinella-fonti.mjs:*)",
      "Bash(node cervello/serratura-ramo.mjs:*)",
      "Bash(node cervello/si-capisce.mjs:*)",
      "Bash(node cervello/sicurezza-supabase.mjs:*)",
      "Bash(node cervello/sincronizza-proposte.mjs:*)",
      "Bash(node cervello/sistema-immunitario.mjs:*)",
      "Bash(node cervello/sonda-volano.mjs:*)",
      "Bash(node cervello/spazza-temporanei.mjs:*)",
      "Bash(node cervello/spazzata-fratelli.mjs:*)",
      "Bash(node cervello/stampo-check.mjs:*)",
      "Bash(node cervello/stash-dimenticate.mjs:*)",
      "Bash(node cervello/supervisione-negozi.mjs:*)",
      "Bash(node cervello/sync-worker-plugins.mjs:*)",
      "Bash(node cervello/tasso-chiusura.mjs:*)",
      "Bash(node cervello/tasso-lezioni.mjs:*)",
      "Bash(node cervello/taste-file.mjs:*)",
      "Bash(node cervello/test-cervello.mjs:*)",
      "Bash(node cervello/test-pannello.mjs:*)",
      "Bash(node cervello/test/battito-esterno.test.mjs:*)",
      "Bash(node cervello/test/i-freni-di-spesa-scollegati.test.mjs:*)",
      "Bash(node cervello/test/il-testo-di-bottega-non-porta-l-altro-negozio.test.mjs:*)",
      "Bash(node cervello/test/lotto-a-pacchetti-conto.test.mjs:*)",
      "Bash(node cervello/test/lucchetto-per-corsia.test.mjs:*)",
      "Bash(node cervello/test/pw-driver.mjs:*)",
      "Bash(node cervello/test/quadro.test.mjs:*)",
      "Bash(node cervello/uscite-check.mjs:*)",
      "Bash(node cervello/utilizzo-senior.mjs:*)",
      "Bash(node cervello/valida-contratti.mjs:*)",
      "Bash(node cervello/vault-sanita.mjs:*)",
      "Bash(node cervello/verifica-avversariale.mjs:*)",
      "Bash(node cervello/verifica-sensori.mjs:*)",
```

Al posto di `"Bash(bash cervello/*.sh:*)"` — 18 righe:

```json
      "Bash(bash cervello/giro.sh:*)",
      "Bash(bash cervello/installa-bats.sh:*)",
      "Bash(bash cervello/installa-hooks.sh:*)",
      "Bash(bash cervello/riparazione/sorveglia.sh:*)",
      "Bash(bash cervello/ritmo.sh:*)",
      "Bash(bash cervello/vps/aggiorna-cervello.sh:*)",
      "Bash(bash cervello/vps/collega-claude.sh:*)",
      "Bash(bash cervello/vps/collega-cursor.sh:*)",
      "Bash(bash cervello/vps/diagnostica-completa.sh:*)",
      "Bash(bash cervello/vps/giro-ora.sh:*)",
      "Bash(bash cervello/vps/install-ritmo-timers.sh:*)",
      "Bash(bash cervello/vps/recupera-lavori-orfani.sh:*)",
      "Bash(bash cervello/vps/riconcilia-memoria.sh:*)",
      "Bash(bash cervello/vps/ritmo-ora.sh:*)",
      "Bash(bash cervello/vps/setup.sh:*)",
      "Bash(bash cervello/vps/test-agent.sh:*)",
      "Bash(bash cervello/vps/test-giro-prompt.sh:*)",
      "Bash(bash cervello/vps/watch-main.sh:*)",
```
**Aggiunto il 23/8: nello stesso foglio ci sono altre tre righe**, e con quelle si chiude anche **AR-142**, l'altro bloccante sui permessi. Una gesto sola per tutt'e due. ① Manca il divieto di spingere sul ramo principale: aggiungi al `deny` le righe `"Bash(git push origin main:*)"` e `"Bash(git push --force:*)"`. Ho scelto il divieto **mirato** e non `git push` intero, perché la macchina deve poter spingere sul suo ramo — altrimenti non può più aprirti una richiesta. ② Nell'`allow` c'è `mcp__Supabase__execute_sql`, che **modifica** il database: consiglio di toglierlo, ho controllato e nessuno script della macchina lo usa. ③ Cinque righe usano `Write(...)` dove il programma vuole `Edit(...)`: sono quelle che stampano l'avviso a ogni avvio, e la protezione vera è già lì accanto. Il dettaglio di tutt'e tre sta nel documento.

**Nota tecnica:** difetti AR-206 parte (a) e AR-142. Il documento intero, con il perché, sta in `consegne/sicurezza/2026-07-29-permessi-senza-jolly.md` — ed è GENERATO da `cervello/permessi-elenco.mjs`, non più tenuto a mano. Il lotto 33 ha verificato la parte (b). È la regola `no-jolly-su-cartella-scrivibile` in `cervello/permessi-check.mjs`. Esiste già e funziona: segnala correttamente entrambe le forme. La parte (a) non l'ho fatta io di proposito. `.claude/settings.json` è negato in scrittura alla macchina apposta (regola `no-auto-permessi`). Scavalcare quel confine per chiudere un difetto sul confine sarebbe stato assurdo. Restano fuori due parti, infrastrutturali, per un lotto a sé: il controllo di provenienza su ogni script, e le chiavi tenute fuori dall'ambiente del worker.
- **Colore:** 🟡 (restringe i permessi della macchina: non manda niente a nessuno, ma va provato che il giro continui a girare)
- **Reparto:** security + devops-sre
- **Origine:** `{origine:lotto-33-perimetri, difetto:AR-206}`

<!-- radiografia-comando-rotto -->

---

### 🔴 #24 — Accendi la sveglia intelligence (bandi alle 7 + Telegram) · ⏳ accodata 2026-07-20 12:02

**Playbook:** `consegne/intelligence/PLAYBOOK-ACCENSIONE-2026-07-20.md` (**PR #496 ✅ mergiata 17:44** — codice su main)

1. Importa in n8n il workflow **n.41** (RSS bandi — file aggiornato, non più stub)
2. Aggiungi `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` in n8n
3. Test workflow → se ok **Active** (messaggio alle 7:00 solo se ci sono bandi)
4. Stesso per workflow **n.31** (card Da approvare → Telegram) — sblocca le notifiche pendenti

**Cosa cambia:** intelligence ti avvisa da sola su bandi e scadenze, senza chiedere in chat.
**Se va bene:** domani mattina ricevi il riassunto bandi su Telegram; ogni nuova card 🔴 arriva subito.

- **Colore:** 🔴 (chiavi Telegram + Active n8n)
- **Reparto:** builder-automazioni / intelligence

---

---

### 🟡 #15 — Definisci zona, orario e ordine minimo per la prima consegna · ⏳ accodata 2026-07-18 06:30

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contesto:** Bici presto operativa (settimana 21-25/7). Prima di accettare ordini dal pubblico serve definire: raggio max (es. 3 km dal centro), fasce orarie (es. 12-14 / 18-20), ordine minimo (es. €10).

**Cosa decide Nicola:** 3 parametri (raggio, fascia, minimo). L'AD li imposta poi via `cervello/marketplace.mjs`.

**Cosa cambia:** evita over-promise al primo cliente. Regole chiare = primo ordine evadibile senza imprevisti.

**Se va bene:** parametri impostati → attivi per il lancio.

**Canale:** decisione Nicola → l'AD applica 🟢

---

---

---

---

### 🟡 #13 — Invia la welcome email ai 4 iscritti via Gmail · ⏳ accodata 2026-07-18 06:30

- **▶️ Pausa finita:** rinvio negozi — gate su PQ operativo · classe **business** · riprende con `ripresa.lavoro-operativo`

**Contesto:** **4 clienti iscritti** (correzione Nicola 19/7 — non 23) non hanno mai ricevuto un messaggio da MyCity. Nessuna welcome email. Rischio: si dimenticano di noi.

**Gate:** PQ deve essere pronto ad evadere ordini (conferma da Nicola). Senza PQ operativo, rimandare.

**Cosa fare:** recupera le 4 email da /admin/users del Pannello → invia via Gmail BCC. Testo: `consegne/crm/welcome-email-23.md` (da adattare al numero reale 🟢 prima dell'invio).

**Cosa cambia:** 4 clienti ricevono il primo messaggio → 1-2 risposte/click attesi → 1 primo ordine entro 48h.

**Se va bene:** 1 ordine completato → sblocca tutto il funnel (recensioni, referral, reputazione).

**Canale:** email manuale via Gmail BCC

<!-- ordine-test-pq -->

---

### 🟡 #9 — Aggiungi il burn mensile nel .env VPS per calcolare il runway · ⏳ accodata 2026-07-17 23:35

**Da aggiungere in `cervello/vps/.env` sul VPS (poi riavviare il worker):**

Hai due opzioni — scegli quella che rispecchia la realtà di oggi:

**A) Costi infrastruttura confermati da Nicola (20/7/2026, valore aggiornato 21/7 con dominio incluso)** — Claude 200 + Vercel 30 + Supabase 50 + VPS 20 + dominio ~2 = **302 €/m** (Render in dismissione → marketplace su Vercel):
```
BURN_MENSILE_EUR=302
```

**B) Burn Anno 1 proiettato** (fondatore parzialmente pagato + marketing, da vault):
```
BURN_MENSILE_EUR=3000
```

**Comando completo (una riga nel terminale VPS):**
```bash
echo "BURN_MENSILE_EUR=302" >> /opt/mycity/ad-mycity/cervello/vps/.env && sudo systemctl restart mycity-worker-chat.service
```
_(302 = Claude 200 + Vercel 30 + Supabase 50 + VPS 20 + dominio ~2 — fonte unica: registro-fatti.json, confermato Nicola 20/7, aggiornato 21/7; aggiorna se Vercel sale dopo migrazione marketplace)_

**Cosa cambia:** il sensore smette di essere "sconosciuto" da 128 giri — calcola `runway = cassa / burn`. Oggi cassa=0€ → runway=0 mesi (critico) finché non entra liquidità. Il Pannello mostra il numero reale invece del punto interrogativo.

**Se va bene:** il sensore-cassa produce risultato valido al prossimo giro; la sentinella "runway < 3 mesi" si attiva se serve.

- **Colore:** 🟡 (modifica file .env sul VPS — Nicola lo fa dal terminale)
- **Reparto:** finanza/AD
- **Nota:** se il burn reale è diverso dai due valori sopra, indicalo tu e aggiorno.

<!-- inserisci-tazzina-pq -->

---

### 🟡 #8 — Inserisci tazzina espresso decorata su Pane Quotidiano · ⏳ accodata 2026-07-17 10:10 · aggiornata 2026-07-17 12:52

- **▶️ Pausa finita:** rinvio negozi · classe **business** · riprende con `ripresa.lavoro-operativo`

**Prodotto:** tazzina da espresso bianca con decorazioni colorate (blu/rosso, stile decorativo italiano) — PQ vende la tazzina stessa (oggetto fisico), non il caffè.

**Bloccato su:** Nicola deve dire QUALE tazzina è tra i due candidati trovati e il PREZZO:
- Candidato 1 — Excelsa "Stile Siciliano" (set 6 tazzine ~€31)
- Candidato 2 — Ginori 1735 "Oriente Italiano" (~€55-80 singola)

**Appena Nicola risponde:**
- Foto royalty-free già reperite, foto prodotto su sfondo bianco pronti
- L'AD prepara la riga prodotto e la accoda via `marketplace.mjs aggiorna` per approvazione finale

**Cosa cambia:** primo prodotto non-food a catalogo PQ inserito dall'AD con foto pro trovate online.
**Se va bene:** workflow "AD inserisce prodotto per il negozio" validato, replicabile su tutta la gamma PQ.

- **Colore:** 🟡
- **Reparto:** supervisione-negozi / onboarding-negozi

---

---

---

---

## 🛡️ Supervisione negozi & prodotti — proposte di riempimento

> *Nota AD 14/8 08:41: questo banner era ripetuto 6 volte identiche (13/8 20:21, 21:29, 22:21 · 14/8 01:51, 06:21, 08:22), residuo di più giri consecutivi che non hanno trovato nulla di nuovo da proporre. Stesso pattern già visto e corretto una volta l'11/8. Unificato di nuovo in uno solo, tenuta la versione più recente.*

---

<!-- SUPERVISIONE-NEGOZI:INIZIO -->
## 🛡️ Supervisione negozi & prodotti — proposte di riempimento (aggiornato 2026-09-01 11:53)
Nessuna proposta di riempimento automatico in questo giro. Report: [[consegne/supervisione/2026-09-01-supervisione.md]].

> ⚠️ **Scritture al database: si approva un gruppo alla volta** (niente «ok a tutte»). Ogni gruppo
> è un valore DEDOTTO dalla macchina, non fornito dal negozio; per prezzo/orari/descrizione serve prima
> la conferma del dato dal negozio (restano «da procurare», non li scrive nessun autofill).

---

## Guarda lo spot del Tropico per i lunedì di dicembre, poi fallo approvare al titolare (aggiunta 2026-12-08 01:30, aggiornata 01:46)
- **Reparto:** @ai-video, col direttore creativo e @qa-designer.
- **Colore:** 🔴. Esce sulle pagine del Tropico, a nome del locale, con soldi di pubblicità.
- **Il perché:** Nicola, 8/12 alle 00:2x: «Adesso fanne uno uguale per il tropico latino». Poi: «il contesto dell'ads sui social è per promuovere il lunedì, che di solito siamo chiusi». Il fatto è nel registro, alla voce `clienti.tropico-lunedi-dicembre`.
- **Contenuto:** uno spot verticale di 25 secondi, `tropico-lunedi-2.mp4`. Sta nella scratchpad della sessione, perché le foto sono del cliente e non vanno nel deposito. Si rifà in 2 minuti con `consegne/clienti/tropico-latino/spot-lunedi/regia.json`.
  - **La voce dice:** «Il lunedì il Tropico è chiuso. A dicembre, apriamo. Lunedì quattordici, ventuno e ventotto. Tre sere in più per la cena degli auguri. Alle sei e mezza si accendono i fornelli. I piatti escono fino alle undici. Il pappagallo sul muro giallo è al suo posto. Scrivici su WhatsApp e prenota il tavolo. Ci vediamo lunedì.»
  - **Il cartello finale, giallo:** «Prenota su WhatsApp», 331 217 3684, «Lunedì 14, 21 e 28 dicembre», 18:30–23:00, Via Mazzini 77/A.
  - **Il testo dell'annuncio proposto:** «Voce creata con l'AI. Di solito il lunedì siamo chiusi. A dicembre apriamo anche lunedì 14, 21 e 28, dalle 18:30 alle 23:00. Scrivici su WhatsApp e prenota il tavolo. Via Mazzini 77/A, Piacenza.»
  - **Le impostazioni:** pulsante «Invia messaggio WhatsApp» al 331 217 3684; etichetta «Informazioni sull'AI» di Meta accesa; pubblico Piacenza e dintorni, dai 25 anni in su; dal via fino a lunedì 28 alle 18:00. La spesa la decidete tu e il titolare: con tre serate conviene partire subito, il primo lunedì è il 14.
- **Prima del via servono tre cose:**
  - l'ok del titolare, perché la voce parla a nome del Tropico («apriamo», «scrivici»);
  - gli orari speciali di lunedì 14, 21 e 28 sul profilo Google del Tropico e sul sito: oggi tutti e due dicono «Lunedì chiuso», e chi cerca il locale dopo lo spot troverebbe chiuso;
  - l'etichetta AI con le stesse condizioni del parere di @legale-privacy sugli spot di MyCity (`consegne/legale/2026-12-07-parere-spot-campagna.md`).
- **Due domande del direttore creativo, nessuna blocca:** il lunedì il Tropico prende anche le tavolate, per esempio una cena d'ufficio da dieci? Vuoi una musica latina fatta apposta? Costa circa 0,19 $: oggi c'è quella natalizia, già pagata.
- **La voce:** è registrata col modello di Google precedente a quello degli spot di MyCity, perché all'una di notte la quota gratuita del giorno era finita. Se vuoi la stessa voce degli spot di MyCity, domattina dopo le 9:40 la rifaccio, gratis, e rimonto in 10 minuti.
- **Il collaudo:** la versione 1 era «pronta con riserve» (7,5 su 10; lo spot C ha 9). Corretti nella versione 2: il cartello che scendeva sotto il pulsante di Instagram, le date poco leggibili sulla tortilla, il bordo della foto su «WhatsApp», il cameriere quasi tutto nero, l'apertura troppo scura, un salto di tono su «Alle sei e mezza». Il ricontrollo indipendente della versione 2 (01:44) dice «pronto con riserve»: otto correzioni su dieci reggono, nessuna riserva blocca. Dopo il ricontrollo la scritta «3 sere in più» è salita di 15 px e ora sta sopra il pulsante di Instagram (finisce a 1243 px, il limite è 1250). Il muro del pappagallo resta del suo colore: il ritocco non cambiava niente ed è tolto. Verbali: `consegne/clienti/tropico-latino/spot-lunedi/collaudi/`.
- **Da sentire con le tue orecchie, in cuffia:** i secondi da 10,5 a 13,6, la frase «Alle sei e mezza si accendono i fornelli». Il tono adesso è giusto, ma il colore della voce è un po' più scuro delle frasi vicine, e nessun programma qui sa dire se si sente. La domanda è una: sembra la stessa persona? Se no, domattina dopo le 9:40 la rifaccio col modello degli spot di MyCity.
- **Cosa cambia:** il lunedì di dicembre, di solito perso, diventa una sera in più da vendere, tre volte. Il numero da guardare sono i messaggi su WhatsApp per un tavolo nei tre lunedì.
- **Se va bene:** rispondi «ok Tropico», oppure dimmi la frase o l'immagine che non ti suona. Dopo il sì del titolare, l'annuncio si carica dal Gestore inserzioni di Meta sulla pagina del Tropico, col testo e le impostazioni qui sopra.
- **Risposta di Nicola (2026-12-08 15:32):** «il video è bellissimo e va oltre le mie aspettative, va revisionato». La revisione è rimandata: il limite settimanale era all'1%. Si riprende da questa card.

## Approva la risposta automatica per chi scrive ENTRO su Instagram, poi attivala (aggiunta 2026-12-05 22:38)
- **Reparto:** @content-social.
- **Colore:** 🔴. Scrive a titolari veri, da lunedì 7 dicembre alle 20:30.
- **Contenuto:** il primo messaggio automatico alle parole chiave ENTRO ed ENTRA, e il secondo messaggio col link «Solo MyCity», che prepara l'AD e mandi tu. Testo e perché in consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/RISPOSTA-ENTRO.md.
- **Cosa cambia:** ogni titolare che scrive ENTRO dopo il video riceve subito una risposta gratis e senza abbonamenti, con le stesse promesse del video, e ti manda nome, via e cosa vende.
- **Se va bene:** rispondi «ok risposta ENTRO» e attivala in Meta Business Suite prima di lunedì sera. Poi prova con un messaggio da un altro profilo.

---

## Scegli cosa fare del controllo dei tagli nei reel, poi mettilo nel pacchetto (aggiunta 2026-12-04 18:30, accorpata 23:10)
- **Reparto:** @ai-video, con @qa.
- **Colore:** 🟡. Cambia uno strumento della macchina, senza soldi.
- **Il perché:** il programma che misura i reel regge su durata, formato, audio e volume, ma sui tagli è al terzo collaudo rosso. La scelta passa a te.
- **Contenuto:** «restringi» (consigliata): gancio e ritmo diventano un avviso da guardare a occhio. «semplifica»: si misurano solo su foto e clip a tutto schermo. «continua»: un quarto giro di riparazione. Referto: creativi/studio-social/test/collaudi/collaudo-3-controlla-reel.md. Dopo la scelta il controllo entra nel pacchetto dei reel (card delle 12:30, archiviata).
- **Cosa cambia:** ogni reel esce col controllo della forma.
- **Se va bene:** rispondi «restringi», «semplifica» o «continua».

---

## Guarda il video per far entrare i negozi (aggiunta 2026-12-04 18:12, aggiornata 2026-12-06 22:35)
- **Reparto:** @ai-video.
- **Colore:** 🔴. Esce in pubblico, con 21 € di pubblicità.
- **Contenuto:** il reel del lancio di lunedì 7 dicembre alle 20:30, per i titolari, con le clip vere. Ci sono due versioni, uguali tranne la voce: `lancio-A-clip-vere-5-sulafat.mp4` (la voce femminile che ti era piaciuta, col finale rifatto; la consiglia il giudice) e `lancio-A-clip-vere-5-achird.mp4` (voce maschile, più veloce del 13%, ma il suo «Sei tu» sale e suona come una domanda). Sono le versioni coi due ritocchi del giudice: la notifica dice «adesso» invece di un orario, e alla fine la vetrina accesa scivola verso il centro. Gancio «Tutte... tranne una», un secondo di silenzio, «Quanto costa?» a metà, chiusura «Quella accesa? Sei tu.», niente «in bici». Cartella: consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/ (come sono fatte in MONTAGGIO.md). La vecchia `lancio-A-clip-vere.mp4` non va pubblicata: la sua voce dice male il 10%.
- **Cosa cambia:** dal 7 dicembre i titolari vedono il video, e chi è interessato ti scrive ENTRO in privato.
- **Se va bene:** rispondi «ok sulafat» oppure «ok achird», oppure dimmi la frase che suona ancora finta. Se vuoi Sulafat più veloce, dalle 9 del 7/12 rifaccio la voce con la regia «svelta».
- **Risposta di Nicola (2026-12-06 22:49):** «ok achird», cioè la voce maschile. Ha chiesto anche una nuova analisi profonda e se il video è completo: la card resta aperta finché la versione finale coi ritocchi non è pronta. Pubblicazione e 21 € si confermano su quella.
- **Aggiornato 2026-12-06 23:20:** pronta la versione coi ritocchi della notte, `lancio-A-clip-vere-6-achird.mp4` (27,7 s, verde): dice cos'è MyCity, il cartello ENTRO resta più a lungo, «Sei tu» si sente. Domattina dalle 9 si rifanno con la stessa voce «Sei tu», «Entrare è gratis. Se non vendi, non paghi» e «Ma tu la serranda», poi la versione finale. Restano da chiedere a Nicola: se l'annuncio ha il pulsante «Invia messaggio», e se sul cartello va «Ti risponde Nicola».
- **Aggiornato 2026-12-06 23:42:** pronta la versione con tre correzioni di Nicola: «Arriva il mese vuoto» torna detta, il fascio di luce su «Sei tu» è tolto, le luci all'inizio si spengono una dopo l'altra coi tempi di Fibonacci invece di tremare (`lancio-A-clip-vere-7-achird.mp4`, 29,1 s, verde). Il «dieci per cento» detto meglio arriva domattina dalle 9 con le prese nuove. Il collaudo indipendente ha detto «pronto».
- **Aggiornato 2026-12-06 23:52:** Nicola ha chiesto una voce più fluida («sbalza da un picco all'altro»). Pronta la versione 8 (`lancio-A-clip-vere-8-achird.mp4`, verde): stesso volume per tutte le frasi, niente parole gridate, pause regolari. Domattina dalle 9 la voce si registra tutta di fila con un tono solo, per togliere anche i salti di tono.
- **Aggiornato 2026-12-07 00:15:** versione 9 (`lancio-A-clip-vere-9-achird.mp4`, verde, ricontrollo indipendente «pronto»): come la 8, ma la frase finale «Scrivici una parola sola: ENTRO» si sente sopra la musica come le altre. È la versione della notte; quella finale domattina.
- **Aggiornato 2026-12-07 01:34:** Nicola: «Analizza il video e capisci da solo cosa non va bene». Due agenti che non l'avevano montata, il direttore creativo con quattro titolari simulati e il collaudo tecnico su 875 fotogrammi, dicono che la versione 9 **non è pronta**. Pronta la versione 10 (`lancio-A-clip-vere-10-achird.mp4`, 29,17 s, verde): la via resta accesa fino a «si spengono», la domanda è grande, la serranda sale senza salti, nelle schede ci sono tre negozi diversi, il 10% sta sulla scena col confine «sugli ordini da MyCity», la scritta è «Scrivici la parola “ENTRO”». Quattro scelte di Nicola nella card qui sotto. Collaudo della versione 10 in corso.
- **Aggiornato 2026-12-07 02:33:** la versione 10 non era pronta: 12 difetti nuovi per il collaudo, 0 titolari su 4 che scrivono per il direttore. Le versioni 11 e 12 sistemano tutto quello che si sistema gratis nel montaggio: la serranda la spinge l'uomo fino alla fine, il 10% non copre più le mani, il divano non si ripete, le scritte sfumano invece di saltare (`lancio-A-clip-vere-12-achird.mp4`, 29,17 s, verde). Collaudo della versione 12 in corso. Le quattro scelte restano a Nicola. Le clip nuove (la casa americana nelle consegne) sono spesa.
- **Aggiornato 2026-12-07 03:00:** versione 13 (`lancio-A-clip-vere-13-achird.mp4`, verde): sistemati i tre difetti che il collaudo della 12 aveva trovato nelle correzioni stesse (la pagina di nuovo quasi ferma, «per entrare» che sfumava sopra «Se non vendi», il 10% che restava intero troppo poco). I due divani non possono più ripetere gli stessi secondi: il montaggio si ferma da solo. Ricontrollo mirato in corso.
- **Aggiornato 2026-12-07 03:19:** il ricontrollo indipendente dà la versione 13 **pronta**: nessun difetto grave o medio. La 14 (`lancio-A-clip-vere-14-achird.mp4`) toglie l'ultimo lieve, un fotogramma con due scritte sovrapposte; per il resto è identica alla 13. È la versione della notte. Alle 9 si registra la voce sulla scelta di Nicola, poi montaggio e collaudo. Pubblicazione e 21 € restano da firmare.
- **Aggiornato 2026-12-07 13:07:** il video da pubblicare stasera ora è `lancio-A-clip-vere-15-achird.mp4`, cioè la versione 15, di 27 secondi. È fatta con le correzioni di Nicola delle 12:32: niente scritta «ricostruite», niente «clienti di sempre», «Arriva il mese vuoto» ridetta, foto di alimentari al posto delle icone. Voce nuova, verde al freno: la deroga non serve più. L'uso dell'AI si dichiara alla pubblicazione con l'etichetta «Informazioni sull'AI» di Meta, da verificare con @legale-privacy prima del via. Pubblicazione e 21 € restano 🔴.
- **Aggiornato 2026-12-07 14:16:** il video da pubblicare stasera ora è `lancio-A-clip-vere-17-achird.mp4`, la versione 17, di 27 secondi. La 15 aveva tre difetti gravi nati togliendo le due frasi: lo «0 €» che saltava, la riga della pagina in anticipo, la riga del 10% troppo breve. La 16 li chiude, e il ricontrollo indipendente la dà «pronta con riserve». La 17 fa anche i sei ritocchi minori. Il ricontrollo della 17 è in corso. Pubblicazione e 21 € restano 🔴.
- **Aggiornato 2026-12-07 16:15:** il video da pubblicare stasera è `lancio-A-clip-vere-18-achird.mp4`, la versione 18, di 27 secondi. Il ricontrollo indipendente la dà **pronta**: nessun difetto grave né minore. Prima del via resta il parere di @legale-privacy sull'etichetta «Informazioni sull'AI» di Meta. Pubblicazione e 21 € restano 🔴. Gli altri due spot della campagna, B e C, sono nella card qui sotto.
- **Aggiornato 2026-12-07 17:09:** il parere di @legale-privacy è pronto: si può pubblicare con tre condizioni. Accendi l'etichetta AI di Meta sul post. Metti in cima al testo e alla didascalia la riga «Immagini e voce create con l'AI.». Togli le Storie dai posizionamenti, perché lì il testo non si vede. Serve il tuo sì alla riga nuova. Parere: consegne/legale/2026-12-07-parere-spot-campagna.md.

## Guarda gli spot B e C, gli altri due video per far entrare le botteghe (aggiunta 2026-12-07 16:15)
- **Reparto:** @ai-video, col direttore creativo e @qa-designer.
- **Colore:** 🔴. Escono in pubblico, con soldi di pubblicità.
- **Il perché:** Nicola alle 12:33 ha chiesto altri due spot, diversi dal lancio, da sponsorizzare tutti e tre. Solo botteghe alimentari: panificio, frutta e verdura, caffè, vino.
- **Contenuto:** due spot da circa 25 secondi, con la stessa voce maschile del lancio (Achird). Lo scopo è lo stesso: il titolare ci scrive ENTRO in privato.
  - **Spot B, «a serranda chiusa»** (`lancio-B-clip-vere-7-achird.mp4`, 27,0 s; prima versione 6). Il titolare ha appena chiuso. Una signora ordina da lui dal divano. Lui prepara quando riapre, noi consegniamo nella fascia oraria che ha scelto lei. «Hai venduto a serranda chiusa.» Poi: il 10% solo su quell'ordine, se non vendi non paghi, la pagina con le tue foto, i clienti restano tuoi, la parola ENTRO.
  - **Spot C, «un ordine solo»** (`lancio-C-clip-vere-3-achird.mp4`, 25,8 s). Sabato una cliente fa la spesa su MyCity: pane, frutta, caffè e vino in un ordine solo. La scheda dell'ordine porta scritto «esempio», perché oggi il negozio vero è uno solo. «In quell'ordine puoi esserci anche tu.» Entrare non costa niente; se vendi, su quell'ordine paghi il 10%.
  - Cartella: consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/. Come sono fatti: MONTAGGIO.md. Verbali di collaudo: giudizi-2026-12-07/.
- **Prima del via servono due pareri di @legale-privacy.** Il primo è sul vino nello spot C: la pubblicità che mostra alcolici ha regole sue, per esempio sull'età di chi la vede. Il secondo è sull'etichetta «Informazioni sull'AI» di Meta, che vale per tutti e tre i video.
- **Cosa cambia:** con tre video diversi la pubblicità stanca meno. Lo stesso titolare vede tre storie, non la stessa tre volte. Ogni spot mostra un vantaggio diverso: B la vendita quando sei chiuso, C la spesa di più botteghe in un ordine.
- **Se va bene:** rispondi «ok B», che consiglio di far uscire stasera insieme al lancio. Per C rispondi «ok C» dopo il parere sul vino. Oppure dimmi la frase che non ti suona. La spesa la decidi tu dentro i 100 € della campagna: oggi è assegnata solo quella del lancio, 21 €.
- **Aggiornato 2026-12-07 16:58:** il ricontrollo indipendente dà **pronti** tutti e due: spot B versione 6 e spot C versione 3. Restano solo punti lievi. In B, per mezzo secondo dietro il sacchetto si vedono ancora le assi di legno della casa, che non sembra di Piacenza. In C, sul banco del 10%, una mano è un po' doppia per due decimi di secondo. Le prove intermedie (B-4, B-5, C-4) non vanno pubblicate. Verbale: giudizi-2026-12-07/collaudo-spotB-4-C-3.md.
- **Risposta di Nicola (2026-12-07 23:09-23:10):** «la C è perfetta, invece la A e B rianalizzale» e «sono tutte bellissime e perfette, però a quelle 2 manco poco per essere del tutto pronte e finite». C è approvato com'è. A e B ricevono pochi ritocchi, sul modello della C; la card resta aperta finché arrivano le versioni finite.
- **Aggiornato 2026-12-08 00:10, le versioni finite di A e B.** Nicola aveva detto due difetti: «la A va veloce» e «la B quando cambia la clip il modo in cui parla è strano». Tutti e due sistemati senza spesa, e il ricontrollo indipendente le dà **pronte**.
  - **Spot A versione 20** (`lancio-A-clip-vere-20-achird.mp4`, 29,1 s). È la voce che Nicola ha già sentito, con le pause più larghe, da 0,35 a 0,52 s invece di 0,19-0,34. Le pause restano diverse tra loro, come nella C. Tutta la voce va il 4% più lenta, con lo stesso tono. Tre cambi di clip ora cadono nella pausa e non sulla prima sillaba.
  - **Spot B versione 7** (`lancio-B-clip-vere-7-achird.mp4`, 27,0 s). La voce è registrata tutta in una presa, con le stesse parole. Prima era cucita da tre registrazioni, e il tono saltava proprio ai cambi di clip: ora salta in media 1,6 semitoni, contro 3,8 di prima e 3,0 della C.
  - **Spot C versione 3**: com'era, approvata da Nicola.
  - **Da scegliere, proposte del direttore creativo sulla A, non fatte:** togliere «Mandi le foto: la pagina la scriviamo noi.» (la A scende a circa 26,5 s); mettere la promessa su un'inquadratura sola, senza la scheda dei tre negozi col pulsante «Ordina», che fa credere che ce ne siano già tre.
  - Verbale: `giudizi-2026-12-07/collaudo-A19-B7.md`. Come sono fatti: MONTAGGIO.md, «Spot A versione 20 e spot B versione 7».
- **Aggiornato 2026-12-07 17:09:** i due pareri di @legale-privacy sono pronti. Il vino nello spot C è in regola e può restare, con l'età minima di 25 anni impostata come controllo del pubblico, come già dice il piano. Per B e C valgono le stesse condizioni del lancio sull'etichetta AI: etichetta di Meta accesa, riga «Immagini e voce create con l'AI.» in cima al testo, Storie tolte. Parere: consegne/legale/2026-12-07-parere-spot-campagna.md.

## Scegli come il video dice il 10%, e altre tre cose prima della voce di stamattina (aggiunta 2026-12-07 01:34)
- **Reparto:** @ai-video, col direttore creativo.
- **Colore:** 🔴. Sono parole che escono in pubblico, sul prezzo.
- **Contenuto:** quattro scelte per la versione finale del reel di lancio.
  1. **La frase del 10%.**
     - A, il testo firmato: «Se vendi, il dieci per cento. Anche dei clienti di sempre. E restano tuoi.»
     - B: «Se vendi con MyCity, il dieci per cento. Anche coi clienti di sempre. Al banco, niente. I clienti restano tuoi.» Senza «Quanto costa?».
     Con la A, 4 titolari simulati su 4 si arrabbiano: «se sono miei, perché vi pago?». La B dice il confine. Il fatto è lo stesso, dal registro: il 10% vale su tutti gli ordini fatti con MyCity e copre tutto il servizio, non solo la consegna.
     Se scegli B, un dettaglio in più (aggiunto 2026-12-07 02:00). Il direttore propone «Quello che vendi in negozio resta tutto tuo» al posto di «Al banco, niente». Tutte e due sono vere per quello che il cliente compra di persona. Ma «in negozio» è ambiguo: anche un ordine fatto su MyCity e ritirato in negozio paga il 10%. Per questo consiglio «Al banco, niente».
  2. **Le parole dell'etichetta.** Oggi c'è «Scene e voce ricostruite», piccola, in un angolo. Il direttore propone «Immagini e voce create con l'AI».
  3. **2 secondi girati dal vero a Piacenza**, col telefono: per esempio Piazza Cavalli la sera, o la serranda di Pane Quotidiano. Gratis, ma serve uscire a girarli. 4 titolari su 4 dicono «non sembra Piacenza».
  4. **Il pulsante dell'annuncio.** Si mette «Invia messaggio» e sul cartello «Tocca Invia messaggio qui sotto»? E poi: «Ti risponde Nicola» oppure «Ti rispondiamo noi»?
- **Cosa cambia:** la frase del 10% è il punto in cui un titolare decide se scriverci o scappare. Se Nicola non risponde prima delle 9, stamattina si registrano tutte e due, A e B, e a mezzogiorno arrivano i due video da confrontare.
- **Aggiornato 2026-12-07 09:09 — la voce è ferma, serve una tua frase.** Il freno della voce stima i copioni oltre il tetto di 29,5 s: A 31,5 s, B 33,1 s. La stima è tarata su un'altra voce: la voce di stanotte di Achird, con le stesse frasi della A, dura davvero 27,72 s. Il freno si sblocca solo con una tua frase con i secondi in cifre, per esempio «Deroga voce del reel fino a 32 secondi». Con la velocità vera di Achird la B intera arriverebbe a circa 29,1 s di voce: il video supererebbe i 30 s. Per questo propongo la **B corta**: «Se vendi con MyCity, il dieci per cento. Anche coi clienti di sempre. I clienti restano tuoi.», con «Al banco, niente.» solo scritta sullo schermo (stima 31,6 s, circa 27,8 s veri). «Fino a 32 secondi» copre sia la A sia la B corta. Finché non rispondi resta la versione 14, già pronta e collaudata.
- **Chiusa 2026-12-07 13:07:** ha deciso Nicola alle 12:32. Il 10% senza «clienti di sempre», e niente etichetta nel video. Il copione 15 è verde al freno senza deroga. Restano aperti i punti 3 (2 secondi girati dal vero) e 4 (il pulsante dell'annuncio).
- **Se va bene:** rispondi per esempio «Deroga voce del reel fino a 32 secondi. 10% B corta, etichetta AI, niente riprese, pulsante sì, Nicola». Poi registro la voce, monto, faccio collaudare e ti mando il video, in circa due ore. Pubblicazione e 21 € restano da firmare.
---

## Scegli se rimettere al lavoro gli esperti una volta alla settimana, con una sessione nel cloud (aggiunta 2026-12-04 13:15)
- **Reparto:** l'AD, con @builder-automazioni.
- **Colore:** 🟡. Consuma ogni settimana una parte del piano Max. Gli esperti preparano bozze, e niente esce senza la tua firma.
- **Il perché:** il giro che metteva al lavoro 6 esperti ogni giorno ha fatto 26 briefing a luglio e 1 a novembre. Il server è spento per tua scelta dal 24/11. Gli esperti di marketing sono fermi da 102 giorni.
- **Contenuto:** un'attività programmata nel cloud, ogni lunedì mattina, lancia `cervello/turno-senior.mjs` e mette al lavoro i 6 di turno coi loro mansionari. Il lavoro giallo e rosso finisce in coda come sempre. Prima si toglie dalla rotazione chi oggi non può fare niente, per esempio retail-media con un negozio solo. Preventivo: 6 agenti, 0,5-0,9 milioni di token a settimana. Referto: `consegne/audit/2026-12-04-senior-marketing-codice.md`.
- **Cosa cambia:** ogni lunedì 6 esperti lavorano e ti lasciano bozze pronte da firmare. In circa 4 mesi passano tutti e 128.
- **Se va bene:** rispondi «sì al turno del lunedì», oppure un altro giorno, oppure «3 esperti invece di 6». Creo l'attività e il primo lunedì guardo cosa consegnano.

---

## Scegli se il lavoro che esce verso il mondo lo fa sempre l'esperto del mestiere (aggiunta 2026-12-04 13:15)
- **Reparto:** l'AD.
- **Colore:** 🟡. È una regola nuova per me, e vale solo se la firmi.
- **Il perché:** quando qualcuno chiama un esperto, la scelta è giusta 48 volte su 48. Ma le istruzioni generali di Claude dicono di fare da sé le cose piccole. Così un post o una email corta li scrive l'AD, senza le regole del mestiere.
- **Contenuto:** una riga in `cervello/MANUALE-AD.md`: «post, email, grafiche, testi per i clienti e codice che va sul sito li fa l'esperto del mestiere, anche se piccoli; risposte, letture ed elenchi li fa l'AD». All'inizio è una regola solo scritta: nessun programma la controlla.
- **Cosa cambia:** ogni cosa che esce porta le regole dell'esperto, cioè colori, consensi e nessun numero inventato. Costa di più: ogni chiamata legge il mansionario e il quaderno dell'esperto, da 35 a 100 mila token.
- **Se va bene:** rispondi «sì alla regola» e la scrivo nel manuale con una richiesta di unione.

---

## Scegli i volantini e il borsone da stampare, poi portali in copisteria (aggiunta 2026-12-04 01:10)
- **Reparto:** @designer, con @marketing, @direttore-creativo e @qa-designer.
- **Colore:** 🔴. Si spendono soldi veri per la stampa, e il materiale va in giro per la città.
- **Contenuto:** i file sono in `creativi/stampa-2026-12/pdf-per-tipografia/` e le anteprime in `creativi/stampa-2026-12/anteprime/`. Il riepilogo è in `consegne/marketing/2026-12-03-volantini-borsone/04-consegna.md`.
  - Volantino da banco A6, 300 copie. Bacheca A4 con 5 strisce da strappare, 40 fogli. Passanti A6, 500 copie. Sono le tirature proposte da @marketing: i prezzi li dà la copisteria.
  - Si stampa la serie «oggi», senza consegna né contanti, finché il sito non prende ordini. La serie «a sito aperto» si stampa all’apertura.
  - Borsone: consigliata la versione a un colore, terracotta su tela naturale. Prima servono le misure vere dal fornitore, soprattutto dove cade la piega del lato.
  - Prima della tiratura: stampa una prova al 100% e leggi i QR con due telefoni a 20, 30 e 50 cm.
- **Cosa cambia:** a Piacenza girano i primi materiali di MyCity, con un QR diverso per ogni pezzo. Così sapremo quale porta più visite al sito.
- **Se va bene:** dopo 14 giorni guardo quante visite ha portato ogni pezzo, ogni 100 copie distribuite. Poi ti dico cosa ristampare e cosa togliere.

---

## Scegli cosa fare del controllo sui fogli della visita, bocciato tre volte (aggiunta 2026-12-03 23:25)
- **Reparto:** @vendite, con l'AD.
- **Colore:** 🟡. Non tocca soldi, negozi o clienti.
- **Il perché:** su 33 frasi false scritte in modo nuovo il controllo ne ha prese 2. Al terzo rosso scegli tu.
- **Contenuto:** le tre strade sono in consegne/vendite/2026-12-03-due-scelte-squadra-conquista.md. Consiglio «restringi»: resta da lanciare a mano.
- **Cosa cambia:** con «restringi» il foglio si rilegge a occhio. Con «semplifica» un prezzo sbagliato non entra più.
- **Se va bene:** rispondi «restringi», «semplifica» o «continua».

---

## Fai sistemare quattro righe vecchie del registro e del contesto, che dicono il contrario di oggi (aggiunta 2026-12-03 23:25)
- **Reparto:** l'AD, con @vendite.
- **Colore:** 🟡. Sono righe che i senior leggono prima di proporre qualcosa ai negozi.
- **Contenuto:** le quattro righe sono nello stesso documento. Una dice che senza abbonamento la vetrina non si vede, ma il 1/12 hai detto «Sì, entra e vende».
- **Cosa cambia:** i senior trovano una risposta sola, invece di fermarsi a chiederti.
- **Se va bene:** rispondi «sì righe vecchie». I due file tuoi li tocco solo dopo il tuo sì al testo.

---

## Decidi se nascondere anche fuori dal registro le due falle rese riservate stasera (aggiunta 2026-12-03 22:55)
- **Reparto:** la regia sesta della radiografia completa, per l'AD.
- **Colore:** 🟡. Riscrivere file della memoria è reversibile, ma Nicola ha detto che la storia non si riscrive: si chiede prima.
- **Il perché:** alle 20:42 Nicola ha reso riservate due voci nel registro, solo lì. Oggi sono R343 e R344.
- **Contenuto:** il testo vecchio dei due titoli resta in file vivi che non sono storia. Sono una riga della bacheca delle sessioni del 3/12 20:42 e sette file della cartella consegne/radiografia/2026-12-02-tutto. L'elenco è nel referto consegne/audit/2026-12-03-radiografia.md, in fondo.
- **Cosa cambia:** con un sì riscrivo quei titoli con la forma «Falla di sicurezza R343» e «R344», senza toccare la storia né i rami vecchi. Con un no restano come sono.
- **Se va bene:** la regia controlla con una ricerca che i due titoli vecchi non compaiano più nei file vivi.

---

## Rispondi alle domande che sbloccano 68 difetti, anche poche alla volta (aggiunta 2026-11-29 03:25)
- **Reparto:** l'AD, con @segreteria-ea che ha diviso le schede.
- **Colore:** 🟢. Sono domande: rispondere non cambia niente da solo, ogni risposta la scrivo io nelle schede.
- **Il perché:** il 29/11 Nicola ha chiesto quali difetti a prova umana chiedono solo una sua risposta, senza gesti in altre app. Sono 68 su 341: 11 della macchina e 57 del sito.
- **Contenuto:** le domande numerate e divise per argomento stanno in consegne/ad/2026-11-29-domande-per-nicola.md. Si risponde col numero, per esempio «47: 90 giorni».
- **Cosa cambia:** ogni risposta sblocca un difetto. Con 47 la riga dell'informativa sul registro delle email dice per quanto lo teniamo, e il sito lo cancella dopo quel tempo.
- **Se va bene:** le voci sbloccate entrano nella prossima riparazione, insieme alle altre che riparo io.

---

## Correggi la didascalia di due post del Tropico che chiamano sangria il frozen alla fragola (aggiunta 2026-11-27 22:25)
- **Reparto:** @content-social, con l'AD.
- **Colore:** 🟡. Si cambia il testo di post già pubblicati sulle pagine di un cliente: niente si elimina, ma lo vedono i suoi clienti.
- **Il perché:** alle 21:48 Nicola ha detto che il drink rosso nella caraffa (foto 0307) è un margarita frozen alla fragola, non una sangria. Due post usciti il 26/11 lo mettono accanto alla parola sangria.
- **Contenuto, post 1 · il carosello «Bienvenidos al bancone» (26/11 14:55).** Nei testi si scrive solo «margarita frozen», senza «alla fragola» (Nicola, 27/11 verso le 22:35). Nella didascalia cambia una frase. Prima: «La sangria c'è anche in caraffa, da dividere al tavolo.» Dopo: «Anche il margarita frozen c'è in caraffa, da dividere al tavolo.» L'hashtag `#sangria` diventa `#margarita`. Link: instagram.com/p/DgNQvXNijOb · instagram.com/p/DgNRX1NioZ8 · facebook.com/122109746361543064/posts/122112444549543064 · facebook.com/1677537854385261/posts/1677560664382980
- **Contenuto, post 2 · il reel «Una sera al Tropico» (26/11 14:15).** Nella didascalia, «un margarita, la sangria,» diventa «un margarita classico e uno frozen,». Link: instagram.com/reel/DgNMJdltQtp · instagram.com/reel/DgNNWZtSOqc · facebook.com/reel/2380643796108279 · facebook.com/reel/1534300138526276
- **Come:** su Instagram la didascalia si cambia solo dall'app (tre puntini sul post → Modifica): quattro modifiche, due per account. Su Facebook la cambio io col flusso «AD · Calendario e Meta (a mano)», dopo il tuo via.
- **Cosa cambia:** chi guarda i due post del Tropico non legge più «sangria» accanto alla caraffa del margarita frozen, su nessuna delle quattro pagine.
- **Se va bene:** niente altro da fare: le nuove grafiche passano dal controllo dei nomi prima di uscire.

---

## Dai a Claude il permesso di pubblicare su Vercel (aggiunta 2026-11-27 17:35)
- **Reparto:** @devops-sre, con l'AD.
- **Colore:** 🟡. Il via a pubblicare i due siti l'hai già dato in chat il 27/11 verso le 17:05; manca solo il permesso tecnico.
- **Contenuto:** il collegamento Vercel di Claude è il tuo account, ma l'app collegata legge i progetti e non può crearne (errore 403 su «crea progetto» e su «crea pubblicazione»). Due strade, ne basta una:
  1. **La chiave (consigliata):** su vercel.com/account/tokens crea un token con scadenza 7 giorni. Poi aggiungilo nelle impostazioni dell'ambiente cloud, alla voce «Network secrets», per l'host `api.vercel.com`. Da lì faccio tutto io.
  2. **A mano:** vercel.com/new → importa il repository `SDG` → Deploy; poi Settings → Git → ramo di produzione `ccr-3e25a9cc-8rdzdt`. Per il Caffè: importa `ad-mycity` con cartella principale `consegne/clienti/caffe-di-piacenza/sito`, dopo aver unito la PR della memoria.
- **Cosa cambia:** il sito del Caffè di Piacenza diventa visibile a un indirizzo suo e compare, dal vivo, nella voce «Sito web» del suo pannello MyCity. Il sito SDG va online coi prezzi nuovi.
- **Se va bene:** il titolare del Caffè vede il suo sito in anteprima e conferma orari e menu; poi tolgo la scritta «Anteprima» e lo apro a Google.

---

## Firma quanto promette ogni abbonamento ai social (aggiunta 2026-11-26 19:30)
- **Reparto:** @content-social, con @marketing e @finanza.
- **Colore:** 🔴. Cambia cosa vendiamo ai clienti.
- **Contenuto:** il modello delle tre fasce è in `cervello/modelli/piano-editoriale-fasce.json`. L'esempio del Tropico a dicembre è in `consegne/clienti/tropico-latino/piano-editoriale-2026-12.html`.
  - ⚠️ Dal 2026-12-02 i prezzi sono 100, 200 e 300 euro: queste quantità erano pensate per 300, 600 e 900, quindi vanno riviste prima della firma.
  - Base, 100 €: 8 contenuti con 2 reel dalle foto. Poi 4 storie, 4 post e 4 foto su Google, il sito di una pagina.
  - Business, 200 €: 12 contenuti con 4 reel, di cui 2 girati. Poi 12 storie, 8 post e 8 foto su Google, TikTok e le risposte alle recensioni. In più un messaggio WhatsApp alla lista, una mossa al mese, un creator a trimestre e una spinta pubblicitaria.
  - Premium, 300 €: 20 contenuti con 8 reel, di cui 4 girati. Una storia ogni sera di apertura, 12 post e 15 foto su Google, TikTok e YouTube Shorts. In più 2 WhatsApp, una email, l'evento, 2 creator, campagne su Meta e Google, giornali e aziende vicine.
  - La frase del Premium: «tutti i mestieri di un'agenzia completa». Si dice chiaro che il lavoro ripetitivo lo fa l'intelligenza artificiale. Mai «50 persone».
  - Insieme decidi il tetto dei clienti Premium, io dico 5, e mi dici il costo di scattiDG.
- **Cosa cambia:** dopo il tuo sì aggiorno il preventivo sul sito, la proposta che nasce dalla foto e il registro dei fatti. Lo faccio nello stesso lavoro. Il prossimo cliente vede le quantità nuove.
- **Se va bene:** i clienti che pagano vedono le quantità nuove da subito. Il Tropico gira sul Premium gratis, come prova (Nicola, 26/11 verso le 19:40). A gennaio ci dice cosa spostare fra le fasce, e il modello passa alla 1.1.

---

## Manda a Ora del Gusto il preventivo di SDG e fallo iscrivere su MyCity (aggiunta 2026-11-24 02:20, corretta 03:50)
- **Reparto:** @onboarding-negozi · **Colore:** 🔴 (preventivo a un cliente vero; iscrizione sul sito vero)
- **Contenuto:** preventivo di SDG Agenzia `consegne/preventivi/2026-11-24-ora-del-gusto/preventivo-sdg-ora-del-gusto.pdf` (⚠️ il PDF dice Base 300 · Business 600 · Premium 900 €/mese, i prezzi del 27/11: dal 2026-12-02 sono 100, 200 e 300, quindi va rifatto prima di mandarlo; nessun vincolo con 30 giorni di preavviso). Prima di mandarlo scrivi a mano email e WhatsApp di SDG e il nome del titolare. Iscrizione MyCity: il titolare da mycity-marketplace.com/sell, tipo «Bar o caffetteria».
- **Cosa cambia:** Ora del Gusto diventa il primo cliente degli abbonamenti di SDG. Col Business sono 200 euro al mese, il primo mese 100: i prezzi decisi da Nicola il 2/12. ⚠️ Il PDF dice ancora 300, 600 e 900 euro: prima di mandarlo va rifatto coi prezzi nuovi (la scheda e la proposta di Ora del Gusto sono già rifatte, 2026-12-02).
- **Se va bene:** firmato il preventivo, fissi l'incontro nel locale per foto, scheda Google e primi post.

---

| 179 | 2026-08-28 12:13 | @tech | Merge PR #853 ad-mycity → main | 🔴 | https://github.com/NicolaeRotaru/ad-mycity/pull/853 | github | ✅ fatto: unita da Nicola il 2026-08-28 10:56 (letto su GitHub il 2026-10-10) | Il codice in anteprima va online su Vercel (Pannello) dopo il merge. | Dopo Approva: merge automatico + deploy; VPS si allinea al prossimo watch-main. |

---

> 🗄️ Le card chiuse stanno in [[AZIONI-archivio]]. Adesso sono 168.
> Il file è `MyCity-Vault/90-Memoria-AI/Archivio/AZIONI-archivio.md`.
