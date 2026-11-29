---
tipo: biblioteca
scaffale: programmazione-codice-pulito
data: 2026-11-28 14:25
senior: tech
---
# Scaffale: scrivere codice pulito, rivederlo e togliere quello che non serve

**In due righe:** il codice che non serve costa ogni giorno, e una revisione funziona solo se la modifica è piccola. Il primo controllo da aggiungere al sito è knip.

## Il punto adesso
- **Fatto:** lo scaffale raccoglie le regole di Beck, Fowler, refactoring.guru, Google e knip, con una lista di controllo per le PR del sito.
- **In corso:** niente.
- **Tocca a te:** decidere se far partire knip.

## In parole semplici
Ho studiato quattro cose. Le regole del design semplice di Kent Beck. Gli «odori del codice» di Martin Fowler e di refactoring.guru. La guida di Google alla revisione del codice. E knip, il programma che trova il codice morto.
La cosa più utile per MyCity sta in due frasi. **Il codice che non serve costa ogni giorno, anche se nessuno lo usa. E una revisione funziona solo se la modifica è abbastanza piccola da essere capita tutta.**
Sul sito oggi le modifiche sono grandi: delle ultime 30 entrate in produzione, metà supera le 662 righe cambiate e 12 superano le 1.000. Google considera ragionevoli 100 righe e quasi sempre troppe 1.000.
E nessun programma controlla i file, le funzioni esportate e le librerie che nessuno usa più: ESLint guarda solo dentro il singolo file.
Si parte da knip, che per due settimane resta un semplice rapporto e poi diventa un freno sulle cose nuove.

## Gli esperti e perché proprio loro
| Chi | Di cosa è esperto | Perché è autorevole | Cosa ho letto | Gratis o a pagamento |
|---|---|---|---|---|
| Kent Beck | design semplice, prove, piccoli passi | ha inventato Extreme Programming e il Test Driven Development; le quattro regole sono sue | le regole nella pagina di Fowler (letta). Il libro «Tidy First?» solo nei risultati di ricerca | pagina gratis, libro a pagamento |
| Martin Fowler | refactoring, odori del codice, debito tecnico | autore di «Refactoring» (1999, seconda edizione 2018), il catalogo di riferimento del mestiere | «Beck Design Rules», «Code Smell», «Yagni» (lette); «Opportunistic Refactoring», «Workflows of Refactoring», «Is High Quality Software Worth the Cost?» (solo ricerca) | gratis |
| refactoring.guru | catalogo illustrato di odori e rimedi | il catalogo più usato per imparare odori e rimedi, con esempi anche in TypeScript | la pagina «Dispensables» (letta) | gratis; corso e libro a pagamento |
| Google, eng-practices | revisione del codice in una grande azienda | è la guida interna di Google, resa pubblica | «The Standard of Code Review», «What to look for», «Small CLs», «Speed», «Handling pushback» (lette) | gratis |
| knip (Lars Kappert) | codice morto in JavaScript e TypeScript | guarda insieme file, export e librerie, e ha un plugin per Next.js | «Why use Knip?», «Production Mode», «Resolve reported issues», «Issue Types» (lette) | gratis, licenza libera |
| Bacchelli e Bird (Microsoft) | cosa succede davvero in una revisione | studio del 2013 su sviluppatori Microsoft: osservazioni, interviste, centinaia di commenti classificati a mano | solo ricerca | gratis |
| SmartBear su Cisco | quanto codice si rivede bene in una volta | 2.500 revisioni su 3,2 milioni di righe; ma è chi vende lo strumento di revisione | solo ricerca | gratis |
| GitClear | cosa fanno gli assistenti AI al codice | 211 milioni di righe cambiate dal 2020 al 2024; vende analisi del codice | solo ricerca | gratis |

## Le idee, riscritte con parole nostre

### 1. Cosa vuol dire «semplice»
**Le quattro regole, in quest'ordine.** Il codice è semplice quando passa le prove e dice cosa vuole fare. Inoltre non ripete la stessa logica e ha il minor numero di pezzi possibile. Prima di tutto viene che funzioni. L'ultima regola dice che tutto quello che non serve alle prime tre va tolto. Beck aggiunge che queste regole «si possono valutare adesso», mentre la qualità vera si vede solo dopo anni.
Da chi: Beck, spiegato da Fowler. *Opinione* di due esperti con trent'anni di mestiere.
Per MyCity: la quarta regola è quella che una macchina dimentica. Esempio vero: `formatDate` è scritta tre volte, in `lib/format.ts:62`, `lib/notifiche-aspetto.ts:38` e `components/ProductQA.tsx:37`. Se domani cambia il formato della data, la macchina ne corregge una e le altre due restano vecchie.

**Una cosa si dice una volta sola.** Beck lo diceva «once and only once». Per Fowler togliere i doppioni è uno dei modi più forti per far emergere un buon design, e avverte dei doppioni nascosti. Quando chiarezza e niente-doppioni litigano (succede quasi solo nelle prove), vince chi legge.
Da chi: Beck e Fowler. *Opinione.*
Per MyCity: il sito questa l'ha già pagata. C'erano due componenti `ErrorState`, uno con la proprietà `retry` e uno con `onRetry`. Importare quello sbagliato compilava, e il pulsante «Riprova» spariva senza nessun errore. Oggi lo ferma una regola in `.eslintrc.json` (la #7).

**Non costruire oggi quello che forse servirà domani (Yagni, «non ti servirà»).** Una funzione costruita in anticipo costa quattro volte. Costa farla. Costa il ritardo su quello che nel frattempo non hai fatto. Costa il peso che aggiunge a ogni modifica successiva, che Fowler chiama «costo di trasporto». E costa ripararla, se era fatta male. Fowler cita Kohavi e colleghi: a Microsoft, anche con analisi accurate, solo un terzo delle funzioni migliorava il numero per cui era nata. Una precisazione importante: Yagni regge solo se il codice è facile da cambiare, quindi rifattorizzare non va contro Yagni.
Da chi: Fowler. Il dato del terzo è *misurato* da Kohavi a Microsoft. Il resto è *opinione*.
Per MyCity: è la stessa regola di `CONTESTO_BUSINESS.md`, dove «dodici funzioni insieme» sta nella lista delle cose da non fare mai. Nel codice vuol dire niente parametri, opzioni o astrazioni «per quando consegneremo in tutta la provincia».

**Attenti all'iper-ingegneria.** Google chiede al revisore di essere «particolarmente vigile» sul codice più generico del necessario. Si risolve il problema di adesso. Quello futuro si risolve quando arriva e se ne vede la forma vera.
Da chi: Google. *Opinione* (pratica interna).

### 2. Gli odori: segnali, non sentenze
**Un odore è un indizio che si vede subito, non una condanna.** Per Fowler un odore si nota in un attimo: un metodo lungo è l'esempio classico. Ma sotto non sempre c'è un problema: «some long methods are just fine», certi metodi lunghi vanno benissimo. Bisogna guardare più a fondo.
Da chi: Fowler, che ha preso il termine da Beck. *Opinione.*
Per MyCity: sul sito 70 file su 1.046 superano le 500 righe. Il più grande scritto a mano è `lib/stripe/payout.ts`, che paga i negozi: 2.732 righe. Poi viene `app/api/orders/cod/route.ts`, gli ordini in contanti: 2.156 righe. Terzo è `app/checkout/page.tsx`, la cassa: 1.906 righe. È un odore, non una colpa: va annusato quando si tocca quel file, non riscritto per principio.

**Le cose che si possono togliere.** refactoring.guru le chiama «dispensables», le cose di cui si può fare a meno. Sono sei. I commenti che spiegano cosa fa il codice invece del perché. Il codice doppio. Le classi che non si guadagnano il posto. I contenitori di soli dati. Il codice morto: variabili, parametri e funzioni che nessuno usa più. La generalità speculativa: pezzi aggiunti «per il futuro» e mai usati. Il rimedio quasi sempre è cancellare o incorporare.
Da chi: refactoring.guru, sul catalogo di Fowler. *Opinione.*
Per MyCity: ESLint vede solo le variabili non usate dentro un file (`no-unused-vars`, a errore). Una funzione esportata che nessuno importa più resta lì per sempre, e nessuno lo sa.

**Un odore alla volta.** Fowler racconta di capi squadra che scelgono «l'odore della settimana» e lo fanno cercare a tutti. *Opinione.*
Per MyCity: la radiografia del sito può cercare un odore per giro, invece di tutti insieme.

### 3. Quando rifattorizzare
**Due cappelli.** Mentre aggiungi una funzione non rifattorizzi, e mentre rifattorizzi non cambi il comportamento. Beck in «Tidy First?» dice lo stesso: le modifiche alla struttura vanno separate da quelle al comportamento, e le prime si annullano facilmente.
Da chi: Fowler e Beck. *Opinione*, vista solo nei risultati di ricerca.
Per MyCity: una PR che sposta codice e insieme cambia come si calcola un rimborso non la rivede bene nessuno. Google aggiunge che anche la riformattazione va in una modifica a parte.

**Prima rendi facile la modifica, poi fai la modifica facile.** È una frase di Beck. Fowler la chiama «rifattorizzazione preparatoria» e dice che spesso, così, fa prima che senza.
Da chi: Beck e Fowler. *Opinione*, solo ricerca.
Per MyCity: se domani serve un nuovo modo di pagare i negozi in `payout.ts`, prima si estrae il pezzo da toccare con le sue prove, poi si aggiunge la novità.

**Lascia il codice un po' meglio di come l'hai trovato, ma sappi quando fermarti.** Fowler chiama così la rifattorizzazione «opportunistica» e avverte che serve giudizio per smettere. Beck dà un metro: più di un'ora di riordino prima di una modifica vuol dire che hai perso di vista il minimo.
Da chi: Fowler e Beck. *Opinione*, solo ricerca.

**La qualità interna fa andare più veloci, non più lenti.** Per Fowler il codice sporco sembra più veloce all'inizio, ma il vantaggio si inverte in settimane, non in mesi.
Da chi: Fowler. *Opinione*: lui stesso la chiama un'ipotesi senza prova oggettiva. Solo ricerca.

### 4. La revisione del codice
**La regola d'oro di Google.** Si approva una modifica quando migliora di sicuro la salute del codice, anche se non è perfetta. Non esiste codice perfetto, esiste codice migliore. Ma non si accetta mai una modifica che la peggiora.
Da chi: Google. *Opinione* (pratica interna).
Per MyCity: il collaudo non cerca la perfezione. Risponde a una domanda sola: dopo questa PR il sito è più sano o meno sano?

**Prima il design, poi ogni riga.** L'ordine di Google è design, funzionamento (casi limite, concorrenza), complessità, prove, nomi, commenti, stile, documentazione. Ogni riga scritta a mano va letta. Va guardato il file intero, non solo le righe cambiate: quattro righe nuove possono stare in una funzione di 50 che ormai va spezzata. Sulle prove la domanda è una: «falliranno davvero quando il codice è rotto?».
Da chi: Google. *Opinione.*
Per MyCity: è la lezione delle scorciatoie 5 e 34 in `cervello/scorciatoie-note.md`. Una prova che non diventa rossa non prova niente.

**Pulisci adesso, non dopo.** Google lo dice per esperienza: se la pulizia non si fa subito, quasi sempre non si fa più. «Lo sistemo dopo» è il modo più comune in cui il codice degenera. Se proprio non si può subito, si apre un lavoro tracciato.
Da chi: Google. *Opinione.*
Per MyCity: per la macchina «dopo» è ancora peggio, perché la sessione dopo non ricorda niente. Un «lo sistemo dopo» senza una riga in `LAVORO-APERTO.md` è una promessa persa.

**Modifiche piccole.** Una modifica fa una cosa sola, insieme alle sue prove. Circa 100 righe vanno bene, 1.000 quasi sempre sono troppe. 200 righe in un file possono andare, 200 sparse su 50 file no. Il revisore può rifiutare una modifica solo perché è troppo grande. Cancellare un file intero conta quasi come una riga.
Da chi: Google. *Opinione.* Il dato misurato viene da SmartBear su 2.500 revisioni in Cisco: oltre 200-400 righe per volta, e oltre circa 500 righe l'ora, i difetti trovati calano molto. *Misurato*, ma da chi vende lo strumento, e non ho trovato una replica indipendente.
Per MyCity: la mediana delle ultime 30 entrate in produzione è 662 righe; 12 su 30 superano le 1.000 e solo 5 su 30 stanno entro le 100. Il conto comprende prove, migrazioni e file generati, quindi esagera un po'. Resta comunque lontano dal metro.

**La revisione serve soprattutto a capire.** Per Bacchelli e Bird si fa revisione soprattutto per trovare difetti. Ma i commenti sui difetti sono meno di quanto ci si aspetta. Il lavoro vero di chi rivede è capire il contesto della modifica.
Da chi: Bacchelli e Bird, Microsoft Research. *Misurato* su persone vere nel 2013; può non valere fuori da Microsoft. Solo ricerca.
Per MyCity: il collaudatore deve ricevere il perché della modifica scritto, non indovinarlo. Una PR senza il perché costa il doppio a chi la rivede.

### 5. Il codice morto
**Meno è meglio, e lo deve trovare un programma.** Per knip togliere file, export e librerie inutili porta tre vantaggi. Il codice si mantiene meglio. Si costruisce prima. Ed è più sicuro, perché meno librerie vuol dire meno punti deboli. Il codice morto confonde chi legge, che non sa se è usato o no.
Da chi: knip. *Opinione* del produttore, ragionevole.
Per MyCity: quel lettore che non sa se una funzione è usata è proprio la macchina, a ogni sessione nuova.

**Nasconderlo non è risolverlo.** knip dice di usare le esclusioni solo come ultima scelta. Si lavora dall'alto: prima i file inutili, poi gli import rotti, poi gli export, poi le librerie, perché togliere un file fa sparire anche i suoi export. Gli import costruiti con una variabile knip non li capisce, e lì segnala falsi allarmi.
Da chi: documentazione ufficiale di knip.
Per MyCity: le pagine e le rotte di Next le riconosce da solo col suo plugin. Script, Storybook e file caricati in modo insolito andranno dichiarati nella configurazione.

**Il codice usato solo dalle prove.** Con `--production` knip guarda solo quello che va davvero online. Una funzione usata solo da un test risulta inutile, e spesso si possono cancellare tutte e due.
Da chi: documentazione di knip.

**Perché conta di più quando scrive una macchina.** GitClear ha misurato 211 milioni di righe cambiate dal 2020 al 2024. Con la diffusione degli assistenti AI le righe copiate sono salite dall'8,3% al 12,3%, e quelle spostate, il segno del riordino, sono scese. Nel 2024, per la prima volta, le copiate hanno superato le spostate.
Da chi: GitClear. *Misurato*, ma è una correlazione e non una causa, e viene da chi vende analisi del codice. Solo ricerca.
Per MyCity: il sito lo scrive solo la macchina, e Nicola non legge il codice. Se la macchina copia invece di riusare, nessuno se ne accorge. Serve un programma che lo veda.

## Cosa cambia per MyCity
Nessuna proposta qui porta incassi da sola: proteggono la cassa, perché un guasto nel pagamento è un ordine perso. Per questo vengono prima quelle sul percorso dei soldi.
Le cinque domande valgono uguali per tutte. Non cambiano abitudini a negozianti e cittadini e non aggiungono fatica a nessuno dei due. Non rompono paletti e servono a ogni negozio allo stesso modo. L'effetto in 2-4 settimane è «meno guasti», non «più incassi».

- Proposta 1: 🟡 **La lista di controllo qui sotto diventa obbligatoria sulle PR che toccano i soldi.** Vuol dire pagamenti, ordini, rimborsi e pagamenti ai negozi. Il collaudatore risponde sì o no e allega le risposte alla PR. Cinque domande: zero fatica fuori, e protegge il percorso dove un errore è un incasso perso.
- Proposta 2: 🟡 **knip nella CI: due settimane solo come rapporto, poi freno sulle cose nuove.** Nel primo giro si leggono i risultati e si tolgono i falsi allarmi con la configurazione. I morti veri si cancellano: restano nella storia di git, quindi si recuperano. Poi la CI diventa rossa solo se una PR aggiunge un file, un export o una libreria inutile. Cinque domande: lavoro interno, il sito diventa più piccolo e più facile da riparare.
- Proposta 3: 🟡 **Un tetto di 400 righe di logica scritta a mano per PR, prove escluse.** Sopra, si divide il lavoro in due PR. Migrazioni e file generati non contano. 400 è un punto di partenza, a metà fra le 662 di oggi e le 100 di Google, e deve scendere. Cinque domande: zero effetti fuori, la revisione torna a poter leggere ogni riga.
- Proposta 4: 🟡 **Riordino e cambi di comportamento in PR separate.** Una PR sposta, rinomina o riformatta. Un'altra cambia cosa fa il sito. Cinque domande: zero effetti fuori, e ogni PR si annulla da sola senza trascinarsi dietro l'altra.
- Proposta 5: 🟢 **Prima di scrivere un aiutante, cercarlo in `lib/`.** È una regola per il quaderno e non costa niente. Primo caso da guardare: le tre `formatDate`, da confrontare prima di unirle, perché potrebbero dare formati diversi apposta.
- Proposta 6: 🟡 **jscpd, un rilevatore di copia-incolla, solo come rapporto su `lib/` e `app/api/`.** Serve a vedere i doppioni prima che si separino come i due `ErrorState`. Cinque domande: interno.
- Proposta 7: 🟡 **I tre `catch {}` vuoti.** Quello della condivisione in `app/lists/[id]/page.tsx:289` è quasi certamente giusto (l'utente chiude la finestra di condivisione), ma va scritto il perché. Gli altri due, `app/profile/addresses/page.tsx:92` e `lib/analytics/posthog.tsx:403`, vanno letti: un errore inghiottito non lo vede nessuno. Cinque domande: piccolo e reversibile.
- Proposta 8: 🟢 **I file grandi non si riscrivono per principio.** `payout.ts` e la rotta degli ordini in contanti si toccano solo quando serve una modifica lì. Prima si riordina il pezzo da toccare e si scrivono le prove, poi si cambia. Riscrivere il percorso dei soldi senza motivo è il rischio più alto per il guadagno più basso.
- Proposta 9: 🟡 **Un tetto che scende sulle esenzioni del lint: oggi 77 `eslint-disable` e 2 `@ts-ignore`/`@ts-expect-error`.** Si può solo abbassare. Attenzione alle scorciatoie 9 e 11: si contano le esenzioni vere e il tetto non deve poter risalire con un comando.

## La lista di controllo della revisione del codice per MyCity
Si risponde sì o no. Un «no» su una domanda in grassetto ferma la PR.

**Prima di leggere il codice**
- **La PR fa una cosa sola? La descrizione dice perché?**
- Sta sotto le 400 righe di logica scritta a mano (prove, migrazioni e file generati esclusi)?
- Il riordino sta in una PR e i cambi di comportamento in un'altra?
- **Serve adesso a un negozio o a un cliente reale?** Se no, è una funzione costruita in anticipo.

**Design**
- Ogni pezzo sta nel posto unico che gli spetta? Esempio: l'indirizzo del sito si prende da `env.appUrl()`. La chiave di servizio si prende da `getAdminSupabase()`.
- Ho letto tutto il file, e non solo le righe cambiate?
- Ho escluso un modo con meno righe o meno pezzi che fa la stessa cosa?
- Ogni parametro, opzione e astrazione nuova ha già oggi chi la usa?

**Funziona**
- **Ogni scrittura su Supabase legge `{ error }`?** Supabase non lancia: mette l'errore lì.
- **Se la stessa richiesta arriva due volte (Stripe che riprova, doppio clic), il risultato resta uguale?**
- Ho provato i casi limite: lista vuota, valore nullo, importo zero, negozio chiuso?
- Se scrivo un tipo nuovo di riga in una tabella esistente, ho cercato tutti i lettori, anche quelli che contano le righe chiuse? (scorciatoia 36)

**Prove**
- **C'è una prova nella stessa PR?**
- **Se rompo il codice sotto esame, la prova diventa rossa?** Si rompe il codice, non la prova (scorciatoie 5 e 34).
- La risposta attesa è calcolata in un altro modo, non con la funzione che controllo?
- La prova rigioca l'uscita vera, non una forma scritta a mano? (scorciatoia 38)

**Leggibilità**
- I nomi dicono cosa fa la cosa, senza doverla aprire?
- I commenti spiegano il perché e non il cosa?
- Ho cercato in `lib/` se l'aiutante esisteva già?

**Cosa resta**
- Ho tolto quello che questa PR ha reso inutile: vecchie funzioni, import, librerie?
- **Nessun `catch` vuoto né errore inghiottito senza un commento che dice perché?**
- Ogni «lo sistemo dopo» ha la sua riga in `LAVORO-APERTO.md`?
- Documentazione e regole ESLint che parlano di questo codice sono ancora vere?

## Controlli che può fare un programma
Solo proposte: non ho installato niente. Il tempo che ciascuno aggiunge alla CI non l'ho misurato, perché sul sito non ci sono le librerie installate e la regola era non installarne.

| Strumento | Cosa trova | Quanto costa metterlo | Oggi sul sito |
|---|---|---|---|
| knip | file mai importati, export che nessuno usa, librerie in `package.json` mai usate, librerie usate ma non dichiarate, import che non si risolvono; con `--production` il codice usato solo dalle prove | una libreria di sviluppo, un `knip.json` piccolo (il plugin di Next trova da solo pagine e rotte), un passo nella CI; il primo giro porta falsi allarmi da sistemare (script, Storybook, import dinamici): stimo mezza giornata di macchina | niente |
| jscpd | blocchi copiati e incollati, di base da 50 «token» in su (un token è una parola del codice). Con `--threshold` e `--exitCode 1` ferma la CI sopra una percentuale di doppioni | una libreria di sviluppo e un passo nella CI; resta un rapporto finché non si conosce il livello di partenza | niente |
| ESLint, regole già presenti | variabili non usate, `any` esplicito, le regole nate dai guasti (chiave di servizio, scritture non lette nei webhook di Stripe, `ErrorState` doppio) | già pagato | attivo, a errore |
| ESLint `no-empty` | blocchi vuoti, compresi i `catch {}` | una riga in `.eslintrc.json` e tre casi da sistemare | la configurazione non estende `eslint:recommended`, dove credo stia la regola (da verificare) |
| ESLint `max-lines` e `complexity` | file troppo lunghi, funzioni con troppi rami | una riga; solo come avviso, perché oggi 70 file supererebbero le 500 righe | niente |
| `@typescript-eslint/no-floating-promises` | operazioni avviate senza `await` né gestione, dove l'errore si perde | il lint deve leggere i tipi e diventa più lento: da misurare | niente |
| Un tetto sulle esenzioni | conta `eslint-disable` e `@ts-ignore`, e fallisce se salgono | un piccolo script nel cancello, scritto attento alle scorciatoie 9 e 11 | 77 e 2, nessun tetto |

Si parte da knip perché copre un buco che oggi nessuno guarda. Il codice morto è proprio ciò che una macchina senza memoria non riconosce da sola.

## Regole proposte per il quaderno del senior
Testo pronto per `MyCity-Vault/07-Agenti/kit/tech-KIT.md`. Non l'ho incollato: lo decide Nicola.

```
CODICE PULITO — da rileggere prima di ogni PR sul sito
1. Semplice vuol dire, in quest'ordine: passa le prove, dice cosa fa, non ripete logica,
   ha meno pezzi possibile. Quello che non serve alle prime tre si toglie. (Beck)
2. Prima di scrivere un aiutante, cercalo in lib/ per nome e per comportamento.
   Una cosa si scrive una volta sola.
3. Niente codice «per il futuro»: parametri, opzioni e astrazioni che oggi nessuno usa.
   Il futuro si costruisce quando arriva e se ne vede la forma. (Fowler, Google)
4. Un odore è un indizio, non una condanna: un file lungo si annusa quando lo tocchi,
   non si riscrive per principio. Mai riscrivere il percorso dei soldi senza una modifica che lo chiede.
5. Due cappelli: una PR riordina, un'altra cambia il comportamento. Mai insieme.
   La riformattazione va da sola.
6. Prima rendi facile la modifica, poi fai la modifica facile. Più di un'ora di riordino
   vuol dire che hai perso il minimo.
7. Una PR fa una cosa sola: sotto le 400 righe di logica a mano. Sopra, si spezza.
8. Ogni PR toglie quello che ha reso inutile. «Lo sistemo dopo» vale solo con la riga in LAVORO-APERTO.md.
9. I commenti dicono il perché, mai il cosa. Se serve spiegare il cosa, il codice va semplificato.
10. Mai un catch vuoto senza il perché scritto. Supabase non lancia: leggi sempre { error }.
11. Il collaudo approva se dopo la PR il sito è più sano di prima, anche se non è perfetto.
    Non approva mai se è meno sano. (Google)
```

## Cosa non fa per noi
- **I design pattern di refactoring.guru come attrezzi di tutti i giorni.** Fabbriche, strategie, osservatori: in un sito Next di questa misura sono quasi sempre iper-ingegneria. Si usano solo quando la stessa forma è già comparsa due o tre volte.
- **Limiti rigidi di righe per funzione.** Fowler stesso dice che certi metodi lunghi vanno benissimo. Un limite meccanico spezza il codice in pezzetti che nessuno capisce. Per questo `max-lines` va solo come avviso.
- **I tempi di Google pensati per le persone.** Un giorno lavorativo per rispondere, sessioni di revisione di 60-90 minuti: servono contro la stanchezza umana. Da noi rivede un agente. Si tiene lo spirito, cioè la modifica piccola, non i minuti.
- **Le discussioni di stile.** Google dà poco peso allo stile e lo affida a una guida. Da noi lo stile lo decide il lint, e nessun agente perde tempo su spazi e virgole.
- **«Pulire» tutto il sito in una volta.** Google vieta di mescolare la riformattazione con altro, e una PR da migliaia di righe non la rivede davvero nessuno. Si pulisce un pezzo alla volta, quando lo si tocca.
- **Il revisore umano diverso dall'autore.** Non abbiamo persone e non le avremo. Il sostituto c'è già: chi costruisce non collauda.

## Da comprare
- **Martin Fowler, «Refactoring», seconda edizione (2018).** Gli esempi sono in JavaScript, la lingua del sito. Online si trovano i nomi delle mosse; il libro spiega quando farle e come farle senza rompere niente.
- **Kent Beck, «Tidy First?» (2023).** È corto. Insegna i piccoli riordini e soprattutto quando non farli, che è il rischio vero di una macchina che può riordinare all'infinito. L'ho visto solo nei risultati di ricerca.

## Cosa non ho verificato
- **WebFetch non apriva martinfowler.com e refactoring.guru** (il nome del sito non risolveva). Con curl sì: ho letto tre pagine di Fowler e una di refactoring.guru. Le altre idee di Fowler le ho viste solo negli estratti della ricerca, e lì le ho segnate così.
- **Non ho fatto girare knip né jscpd sul sito.** In `/home/user/mycity` non ci sono le librerie installate e la regola era non installare niente. Quanti file ed export morti ci siano davvero, non lo so.
- **Le tre `formatDate` non le ho confrontate.** Forse hanno formati diversi per una ragione.
- **La dimensione delle PR** l'ho misurata alle 14:20 sulle ultime 30 entrate in `main` (fino al commit `228d1ca`), su una copia del repo con la storia troncata. Il conto include prove, migrazioni e file generati, perciò è un po' gonfiato. La più grande, 29.726 righe, è quasi certamente un file generato.
- **Che `no-empty` stia in `eslint:recommended`** lo ricordo dalla documentazione di ESLint, ma oggi non l'ho riletto.
- SmartBear e GitClear vendono strumenti: i loro numeri vanno presi con cautela. Lo studio di Bacchelli e Bird è del 2013, su persone di Microsoft, non su agenti AI.
- I dettagli di jscpd (`--min-tokens` a 50, `--threshold`, `--exitCode`) vengono da estratti di ricerca, in parte da una copia riscritta in Rust: vanno riletti sul README originale prima di montarlo.
- Il libro «Tidy First?» e le parti a pagamento di refactoring.guru non li ho letti.

## Fonti
Letta: pagina aperta e letta. Ricerca: vista solo negli estratti dei risultati di ricerca.
- Fonte 1: Google, «The Standard of Code Review»: https://raw.githubusercontent.com/google/eng-practices/master/review/reviewer/standard.md. Letta
- Fonte 2: Google, «What to look for in a code review»: https://raw.githubusercontent.com/google/eng-practices/master/review/reviewer/looking-for.md. Letta
- Fonte 3: Google, «Small CLs»: https://raw.githubusercontent.com/google/eng-practices/master/review/developer/small-cls.md. Letta
- Fonte 4: Google, «Speed of Code Reviews»: https://raw.githubusercontent.com/google/eng-practices/master/review/reviewer/speed.md. Letta in parte
- Fonte 5: Google, «How to handle pushback», parte «Cleaning It Up Later»: https://raw.githubusercontent.com/google/eng-practices/master/review/reviewer/pushback.md. Letta in parte
- Fonte 6: knip, «Why use Knip?»: https://raw.githubusercontent.com/webpro-nl/knip/main/packages/docs/src/content/docs/explanations/why-use-knip.md. Letta
- Fonte 7: knip, «Production Mode»: https://raw.githubusercontent.com/webpro-nl/knip/main/packages/docs/src/content/docs/features/production-mode.md. Letta
- Fonte 8: knip, guida «Resolve reported issues»: https://raw.githubusercontent.com/webpro-nl/knip/main/packages/docs/src/content/docs/guides/handling-issues.mdx. Letta in parte
- Fonte 9: knip, «Issue Types»: https://raw.githubusercontent.com/webpro-nl/knip/main/packages/docs/src/content/docs/reference/issue-types.md. Letta
- Fonte 10: Martin Fowler, «Beck Design Rules»: https://martinfowler.com/bliki/BeckDesignRules.html. Letta
- Fonte 11: Martin Fowler, «Code Smell»: https://martinfowler.com/bliki/CodeSmell.html. Letta
- Fonte 12: Martin Fowler, «Yagni» (con il dato di Kohavi): https://martinfowler.com/bliki/Yagni.html. Letta
- Fonte 13: refactoring.guru, «Dispensables»: https://refactoring.guru/refactoring/smells/dispensables. Letta
- Fonte 14: Martin Fowler, «Opportunistic Refactoring», «Workflows of Refactoring», «An example of preparatory refactoring»: https://martinfowler.com/bliki/OpportunisticRefactoring.html · https://martinfowler.com/articles/workflowsOfRefactoring/ · https://martinfowler.com/articles/preparatory-refactoring-example.html. Ricerca
- Fonte 15: Martin Fowler, «Is High Quality Software Worth the Cost?» e «Design Stamina Hypothesis»: https://martinfowler.com/articles/is-quality-worth-cost.html · https://martinfowler.com/bliki/DesignStaminaHypothesis.html. Ricerca
- Fonte 16: Bacchelli e Bird, «Expectations, Outcomes, and Challenges of Modern Code Review», ICSE 2013: https://microsoft.com/en-us/research/?p=164195. Ricerca
- Fonte 17: SmartBear, studio su Cisco: https://smartbear.com/learn/code-review/best-practices-for-peer-code-review/. Ricerca
- Fonte 18: GitClear, «AI Copilot Code Quality» 2025: https://www.gitclear.com/ai_assistant_code_quality_2025_research · https://www.devclass.com/ai-ml/2025/02/20/ai-is-eroding-code-quality-states-new-in-depth-report/1626250. Ricerca
- Fonte 19: Kent Beck, «Tidy First?», O'Reilly 2023: https://www.oreilly.com/library/view/tidy-first/9781098151232/. Ricerca
- Fonte 20: jscpd, README: https://unpkg.com/jscpd@4.2.0/README.md. Ricerca

Misure sul sito: fatte in sola lettura il 28/11/2026 alle 14:20 su `/home/user/mycity`, commit `228d1ca`. Contano i file .ts e .tsx in `app/`, `components/` e `lib/`. Sono esclusi i file generati come `lib/database.types.ts`.
