# Il generatore di video di MyCity

> **In breve.** Trasforma una scaletta in un reel finito, scegliendo da solo la clip migliore fra tre tentativi.
> Senza scheda è tutto provato; sulla scheda vera manca la prima prova, che costa al massimo 2,50 dollari e aspetta la tua firma.

## In parole semplici

È il programma che trasforma una scaletta in un reel finito, cioè il video verticale breve di Instagram.
Ogni clip è un pezzetto di video di 2-3 secondi.
Non abbiamo costruito un'intelligenza artificiale nuova: nessuno la costruisce in un pomeriggio.
Abbiamo fatto quello che fanno i generatori migliori, come Higgsfield: prendere i modelli aperti più forti e farli lavorare in fila, con un controllo a ogni passo.

Un esempio vero: il piano di prova su Pane Quotidiano dura 12 secondi.
Ha cinque scene: il pane appena sfornato, le mani al lavoro, la verdura, la vetrina e il tagliere.
Le mani e la vetrina sono riprese vere del negozio; le altre tre scene le genera la scheda.
Con una scheda vera costerebbe circa 94 centesimi e 66 minuti di noleggio (con il giudizio delle clip contato e i GB decimali). È una stima: i tempi veri si misurano alla prima prova.

## Cosa cambia per te

Prima un reel con le clip generate si faceva a mano, un pezzo alla volta.
Si sceglieva la clip a occhio e i difetti si vedevano solo alla fine. Adesso la scelta fra le varianti la fa il giudice.
Il reel non esce se la forma è sbagliata, e una scena bocciata dal giudice non entra nel reel.
La scheda non lavora senza un tetto di spesa scritto e senza il prezzo vero all'ora; il programma si ferma da solo quando i minuti pagati dal tetto finiscono, e un guardiano a parte spegne la scheda a quel punto, anche se il programma cade (mai provato su vast.ai: vedi sotto).

Le riprese vere restano al centro: le persone vere del negozio fanno il protagonista, l'intelligenza artificiale fa il contorno.

## Cosa devi fare

Niente, finché non vuoi la prima prova vera.
Per farla servono due cose da te:

- le due riprese del negozio chieste nella card delle riprese: le mani al lavoro e il pane davanti alla vetrina.
  Vanno girate col telefono in verticale.
- la firma sul tetto di spesa della prova su vast.ai (2,50 dollari): accendere la scheda costa soldi veri.

## Cosa non ho verificato

- **La parte sulla scheda vera non è mai stata provata.** Ho provato tutta la catena con un finto programma di generazione, che sbaglia apposta una clip su tre. Il giudice scarta quelle sbagliate e il reel esce verde.
  Ma se i modelli veri si scaricano, se i nodi di ComfyUI hanno gli stessi nomi e quanto tempo ci mettono, lo dice solo la prima prova firmata.
- **I costi sono stime**, non misure.
- **Il giudice non vede tutto**: non vede le scritte inventate, il numero sbagliato di oggetti, la fisica sbagliata ma fluida. La clip vincente va sempre guardata a schermo intero prima del montaggio.
- **Il giudice è stato rifatto dopo il secondo collaudo (4/12), ma è tarato su clip costruite apposta e su 15 pezzi di Wan in bassa risoluzione, non su clip vere di Wan a piena qualità.** Sul mio banco di 77 clip (41 buone, 36 difettose) boccia 2 buone su 41 e lascia passare 0 difettose su 36; il vecchio ne bocciava 20 e ne lasciava passare 14. Le due buone bocciate sono clip con particelle che cadono (sale, neve). Ma le soglie le ho scelte guardando proprio quelle clip: sono numeri ottimisti, il vero esame è la prima prova firmata. Una comparsa piccola o a basso contrasto la boccia dal 2,4% dell'immagine (prima dal 4,6% solo se bianca); con persone nella scena la soglia della comparsa lenta è tripla, perché una persona che entra è roba nuova per davvero.
- **«Quasi immobile» è un compromesso.** Una clip senza nessun cambiamento è ferma; una spinta lenta, una luce che scalda o del vapore non lo sono. Ma una clip DAVVERO ferma con molta grana o molta compressione (rumore da 12 in su, compressione da 45 in su) sembra a questo giudice un vapore leggerissimo e passa: sulle 5 clip ferme-con-tanta-grana che ho provato, 5 passano. Abbassare la soglia le prenderebbe, ma riprenderebbe anche il vapore e la luce. La soglia sta in `FERMO_CAMBIO` (`giudice/giudice.py`).
- **Il giudice a 32 fotogrammi al secondo l'ho provato con un raddoppio finto** (la media fra due fotogrammi vicini), non col RIFE vero.
- **Queste prove non girano da sole** a ogni modifica: si lanciano a mano (il comando è sotto).
- **Lo spegnimento da dentro la scheda è provato in parte.** Prova pagata del 5/12: la macchina 64149531 è sparita da sola 21 minuti dopo il noleggio, col programma ucciso con `kill -9`. L'ha distrutta il ponte (`ponte.py`: 20 minuti di silenzio, poi `DELETE https://console.vast.ai/api/v0/instances/$CONTAINER_ID/` con `Authorization: Bearer $CONTAINER_API_KEY`), quindi la chiave che vast.ai mette sulla scheda distrugge davvero. Il guardiano (`esegui.py --guardiano`) fa la STESSA chiamata, ma lui non è mai stato provato su vast.ai vera: l'ho provato col suo client vero (urllib) contro un vast.ai finto che registra la richiesta. Resta scoperto un solo caso: il programma muore E ponte e guardiano muoiono insieme (stessa chiave, stesso contenitore). L'ultima difesa `kill -TERM 1` (dopo tre distruzioni fallite) è una speranza, non una prova.
- **Il programma che lancia la scheda** è `lancia.mjs` (sezione «Il lancio vero» sotto). Passa dal ponte n8n «AD · Ponte vast.ai», che non ho potuto provare qui: nelle prove c'è un ponte finto. Lo script `avvia.sh` e gli altri della scheda che finiscono sulla scheda sono quelli scritti da `prepara` nella cartella del lavoro: `lancia.mjs` si rifiuta di partire se sono più vecchi di quelli del generatore.
- **Il preventivo conta il giudizio a 10 secondi per clip**, una stima: la prima prova pagata la misura (`esito.json`, `secondi.giudizio`).
- **I byte esatti dei modelli** non li ho potuti chiedere ai server: il catalogo ha i pesi in GiB. Lo scarico controlla che il file sia lungo quanto dichiara il server, non quanto il catalogo.

## Come lavora, in sette passi

1. **La scaletta.** Si scrive un piano: cinque scene, cosa si vede, quanto dura ciascuna, quale scritta compare.
   Il programma lo controlla prima di spendere un centesimo.
   Ferma per esempio una prima scena di 3 secondi: è troppo lenta per tenere chi scorre.
   Ferma anche una frase come «senza persone»: al modello fa comparire proprio le persone.
2. **Tre tentativi per scena.** Per ogni scena generata la scheda fa tre clip diverse, veloci ed economiche.
3. **Il giudice.** Un programma guarda le tre clip e dà un voto. Toglie punti se qualcosa compare dal nulla, di colpo o piano, se il muro si sposta a camera ferma, se un braccio entra dal bordo e resta, se la luce sfarfalla, se spunta un volto dove non deve esserci, se la clip è ferma del tutto.
   Sono i difetti che Nicola ha visto il 4 dicembre. Guarda solo i secondi che vanno davvero nel reel: la coda che si butta non conta, e se la clip è più corta di quanto il reel ne usa il voto è 0. Le misure sono in tempo (un passo ogni 1/16 di secondo), non in fotogrammi: la stessa clip vale lo stesso a 16 e a 32 fotogrammi al secondo.
4. **Il passaggio pieno.** Sulla scena più importante (la scena «eroe») si rifà la clip vincente con il modello lento, quello che rende di più.
5. **L'ingrandimento.** Le clip vincenti delle scene promosse si portano alla risoluzione piena. Una scena bocciata non spende altri minuti di scheda.
6. **Il montaggio.** Le clip generate e le riprese vere del negozio vanno in fila, con le scritte dove Instagram non le copre, il suono vero e il volume giusto.
   Una scena bocciata dal giudice non entra, a meno che qualcuno la guardi a schermo intero e la accetti per nome.
7. **Il controllo della forma.** Il reel finito passa dal controllo che usiamo per tutti i reel. Se è rosso, il reel non è finito.

---

## Dettagli tecnici

Comandi (dalla cartella `creativi/generatore`):

```bash
node genera.mjs controlla esempi/pane-quotidiano.json
```

```bash
node genera.mjs prova-finta esempi/pane-quotidiano.json
```

```bash
node genera.mjs prepara esempi/pane-quotidiano.json --tetto 2.5
```

```bash
node genera.mjs monta esempi/pane-quotidiano.json --uscite lavori/pq-pane-e-verdura/uscite --uscita reel.mp4
```

`monta` legge `esito.json` accanto alle uscite (o `--esito`) e `lavoro.json` accanto all'esito. Una scena da rifare entra solo con `--accetta-da-rifare <scena>`, dopo averla guardata.
Una scena buona che la scheda non ha ingrandito non entra a 720×1280 in silenzio: serve `--accetta-non-ingrandite <scena>`, e il montaggio lo scrive fra gli avvisi.
L'esito deve essere di QUESTO lavoro: la scheda scrive in `esito.json`, per ogni scena, l'`impronta` (la stessa di `lavoro.json`, in `giudizio.scene[id].impronta`) e la finestra `giudicato: {inizio, secondi}`. Se l'impronta manca o è diversa, o se il reel usa dei secondi che il giudice non ha guardato (per esempio dopo aver allungato una scena), `monta` esce 1 e dice di rifare il giro per quella scena. `prepara` in una cartella che ha già l'esito di un lavoro diverso sposta esito, uscite e lavoro vecchio in `archivio-<data>/`: non si cancella niente.
Una scena generata non ha `da`: la clip parte sempre dal suo inizio (il piano lo ferma).

Uscite: 0 tutto bene, 1 il piano o il reel non passano, 2 uso sbagliato o un pezzo che non parte.

Sulla scheda (si accende con `avvia.sh`, che prima di installare qualsiasi cosa accende il guardiano dello spegnimento):

```bash
PREZZO_ORA=0.45 bash scheda/avvia.sh
python3 scheda/esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora 0.45
```

Il prezzo vero all'ora è obbligatorio (finito, fra 0,05 e 10 $): senza, o con un prezzo sbagliato, uscita 2. In `prepara` lo stesso prezzo si passa con `--prezzo-ora`, così preventivo e minuti si contano al prezzo della scheda che si noleggia.

**Lo spegnimento.** Il programma `esegui.py` NON spegne la scheda e quando finisce la scheda resta accesa e costa: chi la lancia (di norma `lancia.mjs`) riporta a casa `uscite/` ed `esito.json` e la DISTRUGGE. Il tetto però non dipende da lui: `avvia.sh` lancia un processo a parte (`esegui.py --guardiano`, scrive `guardiano.json` e `guardiano.log`) che, quando i minuti pagati dal tetto sono finiti, fa la DELETE diretta su vast.ai con la chiave dell'istanza (NON usa il programma `vastai`: senza `-y` chiede «[y/N]», scrive «Aborted.» ed esce 0, e il guardiano si crederebbe riuscito: quarto collaudo, R1). Conta riuscita solo con risposta 200 e `success` vero, oppure 404; altrimenti riprova ogni 20 secondi e, dopo tre tentativi falliti, prova l'ultima difesa (`kill -TERM 1`, mai verificata). **Un solo margine:** `MARGINE_GUARDIANO_S` in `lancia.mjs` (0 = al tetto esatto); lo scrive in `avvia.sh` insieme a `TRAFFICO_VERO` (traffico VERO della scheda scelta: lo stesso conto di `lancia.mjs` e di `esegui.py`, così il guardiano scatta DOPO il programma) e a `NOLEGGIATA_ALLE` (il guardiano conta dal noleggio, non dall'avvio del contenitore). Se `CONTAINER_ID` o `CONTAINER_API_KEY` mancano, `avvia.sh` non parte (uscita 3) e stampa il comando per distruggere a mano: dal tuo computer `vastai destroy instance <ID dell'istanza> -y`, oppure il pulsante nel pannello di vast.ai. Solo chi lo scrive esplicitamente (`SPEGNIMENTO_A_MANO=si`) parte senza guardiano, impegnandosi a distruggere lui (`lancia.mjs` però non va avanti su una scheda così). `esegui.py` non lavora se il guardiano non è vivo. `node genera.mjs prepara` stampa lo stesso avviso.

### Il lancio vero: `lancia.mjs` (🔴 spende soldi veri: serve la firma di Nicola e un tetto in dollari)

`lancia.mjs` noleggia la scheda su vast.ai, ci carica il lavoro, lo segue, riporta a casa le clip e **distrugge** la scheda. Il lancio vero dura 2,5-3,5 ore: **va lanciato staccato dal terminale**, così chiudere la finestra, la chat o la connessione non lo uccide:

```bash
# 1. il lavoro fresco (copia nuova degli script della scheda; lavori/ non sta nel deposito):
cd creativi/generatore
node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 3 --cartella lavori/lancio-accesa
# 2. il preventivo, che non noleggia e non spende (leggere offerte e credito va bene); dice anche se i freni di spesa lo lascerebbero partire:
NODE_USE_ENV_PROXY=1 node lancia.mjs lavori/lancio-accesa --tetto 3 --credito-minimo 19 --max-prezzo 1
# 3. la firma di Nicola nel registro delle spese: il tetto totale, per QUESTO lavoro, con una scadenza (al più 7 giorni) e la SUA
#    frase di oggi, copiata dalla chat (i tre segnaposti fra < > li riempi tu; non copiare una frase vecchia). Vale per un tentativo:
#    la prova corta e poi il lancio lungo. Dopo il lancio lungo, dopo un tentativo fallito o dopo una ricarica ne serve una nuova,
#    con --nuova-sessione. Anche una ricarica fatta fra la prova corta e il lancio lungo, a macchine spente, chiede questa firma:
node lancia.mjs --firma <dollari firmati> --lavoro lancio-accesa --scade "<AAAA-MM-GG HH:MM>" --nota "<la frase di Nicola, con giorno e ora>"
#    (--nuova-sessione fa ripartire da zero la spesa contata, ma la prova corta che sblocca il lancio lungo resta nel conto: per un
#    lavoro nuovo, e obbligatoria dopo ogni ricarica)
# 4. la prova corta (🔴, circa 39 minuti di scheda, da 0,6 a 0,75 $ coi tempi del 5/12): una scena con foto, clip, passaggio pieno,
#    giudizio e SeedVR2, con ComfyUI vero. Se fa tutti i pezzi scrive prova-corta-ok.json, che vale 48 ore:
node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 1 --cartella lavori/lancio-accesa-corta --prova-corta portico
NODE_USE_ENV_PROXY=1 setsid nohup node lancia.mjs lavori/lancio-accesa-corta --tetto 1 --credito-minimo 19 --min-vram 48 --via > prova-corta.log 2>&1 < /dev/null &
# 5. il lancio vero, staccato (solo dopo la firma e la prova corta; il --min-vram giusto lo stampa la prova). setsid + nohup + uscita su file + stdin chiuso:
NODE_USE_ENV_PROXY=1 setsid nohup node lancia.mjs lavori/lancio-accesa --tetto 3 --credito-minimo 19 --max-prezzo 1 --via > lancio-accesa.log 2>&1 < /dev/null &
# 6. guardarlo da fuori (non tocca niente): a che punto è, quanto ha speso, che macchina c'è
node lancia.mjs --stato
tail -f lancio-accesa.log     # il registro è anche in lavori/lancio-accesa/lancia.log
# 7. quanto è stato speso, DAL CREDITO (lancia.mjs lo stampa da solo a fine noleggio; questo comando legge solo il registro):
node lancia.mjs --spese
```

`NODE_USE_ENV_PROXY=1` serve solo nei contenitori cloud. Alla fine guarda che il pannello di vast.ai mostri **zero macchine** e che l'uscita del programma sia 0 (4 vuol dire «una macchina è rimasta accesa»: l'id e il comando per distruggerla a mano stanno nel log e nel file `.lancia.blocco`).

**Cosa lo tiene sicuro.**
- **I freni di spesa** (firmati da Nicola il 5/12 sera, `lib/freni.mjs`; prova `cervello/test/freni-vast.test.mjs`, che gira nella CI; riparati dopo il collaudo indipendente del 5/12). Il 5/12 sei lanci lunghi da 24 clip si sono fermati ognuno su un guasto che il ComfyUI finto non vedeva. E la spesa vera, dal credito, era 2,80 $, mentre le voci lette subito dopo ogni noleggio facevano 2,61 $: 0,18 $ sono arrivati dopo la lettura di chiusura, fra un noleggio e l'altro, più un centesimo di arrotondamenti.
  - **Prima del lancio lungo, la prova corta.** Un lavoro con più di 2 clip o più di 2 immagini parte solo se `prova-corta-ok.json` dice che una prova corta è riuscita da meno di 48 ore. La prova (`genera.mjs prepara … --prova-corta <scena>`) è una scena con ogni passo del lancio lungo: la foto se la scena la genera, la clip, il passaggio pieno se il piano ha una scena eroe, il giudizio e l'ingrandimento con SeedVR2, che `esegui.py` fa anche sotto soglia. Vale solo se li ha fatti tutti, con SeedVR2 e non col ripiego su ffmpeg. Vale per la stessa immagine docker, porta e modo del noleggio, gli stessi commit, gli stessi script della scheda, la stessa risoluzione e lo stesso ingrandimento; ogni file di modello, tipo di nodo e impostazione di nodo (passi, cfg, batch) del lancio lungo deve essere già girato nella prova, con clip non più lunghe. E vale su una scheda dello stesso tipo, con almeno il 95% della sua memoria. Un piano di sole foto vere ha la sua prova corta: senza foto da generare. Il comando stampato sceglie la scena con più fotogrammi; se parte da una foto vera e il piano genera foto altrove, la prova fa anche la foto chiave di un'altra scena, solo la foto, e resta corta (secondo collaudo, D4: il piano misto non partiva mai). Il file lo scrive solo `lancia.mjs`, a prova riuscita sulla scheda vera, e vale solo con la sua riga «riuscita» nel registro. Altrimenti esce 5 e stampa cosa manca e il comando della prova corta, già pronto.
  - **Il registro delle spese** (`registro-spese.jsonl`, append-only). Ogni noleggio scrive una riga prima di chiedere la macchina e una alla chiusura: ora di Piacenza, scheda, motivo, credito prima e dopo, costo dal credito (la stima resta accanto). La spesa della sessione si conta dalla catena delle letture del credito, non sommando le voci: vast.ai addebita a scatti, anche dopo la lettura di chiusura. Prima di ogni lancio serve la firma (`--firma`) per QUESTO lavoro (`--lavoro`; la prova corta preparata con `--prova-corta` è lo stesso lavoro del suo piano: il «-corta» si toglie una volta sola, e un id scritto a mano vale com'è) e non scaduta (`--scade`). Vale per un tentativo: una prova corta, poi un lancio lungo; finito il lancio lungo, riuscito o no, è consumata. E spesa della sessione + `--tetto` + 0,05 $ per gli addebiti che vast.ai fa dopo la chiusura deve stare nella firma. Dopo un tentativo fallito, o un programma ucciso prima della chiusura, serve una firma nuova. Se il credito sale (una ricarica), la spesa non si misura più: `--spese` esce 2 e i lanci si fermano fino a una firma con `--nuova-sessione`. Vale anche a macchine spente, fra la prova corta e il lancio lungo: nel buco fra due noleggi può cadere una spesa che il registro non vede, e la ricarica la coprirebbe (terzo collaudo, R1: 3,35 $ su una firma da 2,50 quando quella ricarica faceva ripartire il conto). La firma copre tutto il tentativo: la prova corta che sblocca il lancio lungo conta anche se sta prima di una sessione nuova (il suo costo dal credito, o il suo tetto se il costo manca). Un lancio in cui vast.ai non dà nessuna macchina non consuma la firma. Se un noleggio spende più del suo tetto e il tentativo passa la firma, il conto lo scrive («OLTRE LA FIRMA») invece di «Restano 0.00», e `--spese` esce 2. Una riga con i soldi scritti come testo («50,30») ferma tutto: va sistemata a mano. I noleggi del 4-5/12 ci sono come righe «ricostruite» dai log e dalle decisioni: 2,61 $ di voci, 2,80 $ dal credito; le loro firme non dicono lavoro né scadenza, quindi non valgono per lanciare.
  - **Un registro per ogni copia della repo.** La spesa dal credito regge anche fra copie diverse: la discesa del credito si vede, e se nello stesso buco arriva una ricarica i lanci si fermano. Non si vede solo quando la ricarica è più piccola della spesa che copre (come D2). Ma il blocco «dopo un fallito serve una firma» e il consumo della firma valgono solo dentro la copia che ha scritto la riga: un tentativo fallito in una sessione cloud non ancora unita non ferma il VPS. Si lancia da una copia sola, e si unisce il registro prima di lanciare da un'altra.
  - **Limiti noti, dichiarati e non riparati** (secondo collaudo del 5/12; le scelte sui soldi sono di Nicola):
    - D2 · una ricarica più piccola del costo del noleggio, fatta mentre la macchina lavora, non si vede: il costo risulta più basso e la firma si può sforare (collaudo: 1,95 $ spesi su una firma da 1,50). Con ricariche da 10 $ si vede sempre.
    - D6 · una firma scritta a mano nel registro salta i controlli di `--firma` (7 giorni, ora di Piacenza, 20 $ al massimo): il registro si fida di chi ci scrive.
    - D7 · senza `--nuova-sessione` ogni firma eredita i 2,80 $ del 4-5/12, quindi per un lancio lungo da 3 $ il flag serve quasi sempre: da decidere con Nicola.
    - D8 · `--spese` legge solo il file, non il credito di adesso: gli addebiti arrivati dopo l'ultima chiusura non ci sono (il lancio invece li conta).
    - D9 · le 48 ore della prova corta si contano dal `quando` di `prova-corta-ok.json`, che si può riscrivere a mano; l'ora della sua riga nel registro non viene riletta.
    - D5 · la firma è legata all'id del lavoro, non al contenuto del piano: un piano copiato con lo stesso id e testi diversi passa con la stessa firma (terzo collaudo, S1 passo A3).
- **Terminale chiuso (SIGHUP), uscita chiusa (EPIPE), Ctrl-C, SIGTERM, eccezione imprevista:** distrugge la macchina prima di uscire (codici 129, 143, 130, 3). Il registro va anche su `lancia.log`.
- **SIGKILL o contenitore morto:** subito dopo il noleggio `.lancia.blocco` contiene l'id della macchina e il comando per distruggerla; il lancio dopo la distrugge per prima (e, se il programma è morto mentre noleggiava, cerca la macchina con la nostra etichetta). Sulla scheda, `ponte.py` la distrugge da solo dopo 20 minuti senza chiamate.
- **Il prezzo è col disco intero:** `dph_base + storage_cost × disco / 720`, non il `dph_total` di vast.ai (che conta 8 GB); in corsa vale il più alto fra questo e quello dell'istanza.
- **La distruzione non si arrende:** riprova per circa 12 minuti con attese crescenti; se resta una macchina l'uscita è 4, anche dopo un Ctrl-C.
- **Il guardiano sulla scheda** chiude al tetto esatto, contando dal noleggio e col traffico vero, dopo che `lancia.mjs` si è già fermato 0,2 $ prima (da 9,6 a oltre 18 minuti prima): mai oltre i dollari firmati. Se il guardiano doveva aver distrutto da più di 2 minuti e la scheda risponde ancora, `lancia.mjs` lo scrive in maiuscolo e distrugge lui; una scheda che dice «spegnimento a mano» (nessun difensore sulla scheda) non si usa: scarica e distrugge.
- **L'avvio sulla scheda non cambia torch e porta a casa i registri** (primo lancio vero, 5/12: ComfyUI non è partito e non si è saputo perché). Ogni `pip install` passa da un file di vincoli che fissa torch, torchvision e torchaudio alla versione dell'immagine (`vincoli-torch.txt`); se torch cambia lo stesso, l'avvio si ferma con un messaggio (uscita 5). Prima di ComfyUI una riga dice python, torch, CUDA e nome della GPU (uscita 7 se la GPU non si vede). Un ComfyUI morto non si aspetta: l'avvio esce subito stampando le ultime 80 righe di `comfy.log`; uno vivo ma lento si aspetta fino a 600 s (`COMFY_ATTESA_S`), con una riga ogni 30. `lancio.sh` copia sempre `comfy.log`, `guardiano.log` e `pip.log` in `out/` (trap su EXIT, il codice d'uscita non cambia) e `lancia.mjs` li scarica. Il 404 della DELETE non conta più come «già sparita»: guardiano e ponte girano dentro il contenitore, quindi si riprova. Prove: `test/avvia.test.mjs` (una scheda finta, con una prova di 130 s).
- **Il compilatore C per triton** (terzo lancio vero, 5/12 02:58: ComfyUI morto in 3 s con «Failed to find C compiler»). L'immagine «runtime» non ha gcc, e triton (lo usa `comfy_kitchen` dentro ComfyUI) compila un pezzetto in C al primo uso. `lancio.sh` installa `gcc libc6-dev` con apt; `avvia.sh`, prima di ComfyUI, fa lo stesso passo di triton e se fallisce esce subito (uscita 8): riporta il compilatore che triton userebbe, le righe d'errore di gcc (stanno sopra una trentina di righe di traceback, la coda da sola non dice il perché) e le ultime 3. Se il contenitore ha solo `libcuda.so.1`, crea `libcuda.so` accanto (vale anche per `esegui.py`); se quella cartella non si scrive, in `$LAVORO/libcuda` con `TRITON_LIBCUDA_PATH`. Prove: `test/avvia.test.mjs` con tre triton finti (compilatore assente, collegamento che fallisce, solo `libcuda.so.1`).
- **La memoria video non basta col modello più grosso × 1,4** (quarto lancio vero, 5/12 07:53). Su una RTX 5090 da 32 GB il modello delle foto (Qwen-Image fp8, 20,4 GB), il suo lettore del testo (7,9 GB caricati) e la LoRA Lightning vanno in `OutOfMemoryError` alla prima immagine. Con torch 2.7 ComfyUI usa il ModelPatcher vecchio, perché DynamicVRAM vuole torch 2.8. La formula di `lancia.mjs` (`MIN_VRAM`) conta solo il modello più grosso. Finché non conta anche il lettore del testo, si lancia con `--min-vram 48`.
- **ComfyUI svuota la scheda fra un modello e l'altro** (quinto lancio vero, 5/12 08:14, RTX 6000 Ada da 49 GB). Le 8 immagini sono riuscite, ma la prima clip è andata in OutOfMemory: c'erano 12,7 GB usati su 48 prenotati. Con torch 2.7 il ModelPatcher vecchio lasciava caricata metà del Wan high noise, e il gestore cudaMallocAsync tiene prenotata tutta la scheda senza riprovare. `avvia.sh` ora avvia ComfyUI con `--disable-smart-memory --disable-cuda-malloc` (si cambiano con `COMFY_OPZIONI`) e `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True`. Costa circa 8-14 minuti in più sul lavoro intero (0,06-0,10 $), perché i modelli si ricaricano a ogni pezzo: `lib/conto.mjs` non li conta ancora. Sulla scheda da 32 GB non è dimostrato che basti: si resta su `--min-vram 48`.
- **RIFE usa `rife49.pth`, non `rife426.pth`** (sesto lancio vero, 5/12 10:38). La memoria ha retto e la clip è stata generata, poi RIFE è caduto: il `rife426.pth` della release ha «teacher», «caltime» e un quinto blocco, che il nodo al commit 26545cc non carica. `rife49.pth` è il file di serie del nodo e ha i blocchi 0-3 e l'encode dell'architettura 4.7. Il ComfyUI finto (`prova/comfy_finto.py`) accetta solo i file che il nodo vero carica.
- **Lo scarico nel giro ha una scadenza** (un minuto per giro, un tentativo per file, un file che non arriva due giri di fila aspetta lo scarico finale) e si ferma se la spesa arriva al limite. Una scheda che il guardiano ha distrutto non finisce fra le `schede-scartate.json`; una che non si accende sì.
- **Ogni chiamata ha un tempo massimo,** lo scarico di emergenza dura al più 3 minuti, un 429 si riprova, e senza notizie nuove dalla scheda per 30 minuti si distrugge.
- **Lo scarico non scrive fuori dalla cartella del lavoro:** nomi con `..`, percorsi assoluti, nomi strani e collegamenti (symlink) si rifiutano.

Le prove (`test/lancia.test.mjs`) girano contro un vast.ai e un ponte finti e non spendono. `test/mutanti-lancia.mjs` rompe il programma apposta, un pezzo alla volta, e dice quali rotture le prove non vedono.


`esegui.py` rifiuta un lavoro senza tetto, con un tetto oltre i 20 $, col preventivo sopra il tetto, o che al prezzo vero non ci sta nei minuti pagati (con un margine del 10%: uscita 2, e dice a che tetto ci starebbe). I minuti li ricava dal tetto e dal prezzo, tolti traffico e i 15 minuti di preparazione e chiusura, e si ferma quando finiscono: anche a metà di un grafo, di uno scarico, di un giudizio, di un ingrandimento. `--solo-controlli` stampa i conti in JSON ed esce.

Uscite: 0 tutte le scene buone e ingrandite; 1 qualche scena da rifare, mancante o non finita, o tempo finito; 2 uso sbagliato, tetto o prezzo; 3 caduto, interrotto (Ctrl-C, SIGTERM) o ComfyUI bloccata. `esito.json` dice sempre la verità: `stato` (`concluso`, `tempo_finito`, `comfy_bloccata`, `interrotta`, `caduta`), `completo`, `incompleto`, `uscita`, `errore`; ogni giro riparte da zero su questi campi. Se un grafo non finisce nel suo tempo (circa tre volte la stima) o tre errori uguali si ripetono di fila, la scheda si ferma (`comfy_bloccata`) invece di provare tutti i grafi.

**Ripartire.** Si può rilanciare: rifà solo quello che manca, ma solo se è lo stesso lavoro. Ogni scena ha un'impronta (`lavoro.json`, `giudizio.scene.<id>.impronta`: sha256, 16 caratteri, di grafi, semi, foto di partenza, secondi, `da`, camera) e ogni grafo la sua. Se l'impronta cambia, le clip vecchie vanno in `uscite/<scena>/archivio/<data>/` (mai cancellate) e si rifanno. `esito.json` porta per ogni scena `impronta` e `giudicato: {inizio, secondi}`, la finestra che il giudice ha guardato davvero: il montaggio rifiuta una scena promossa se l'impronta manca o non coincide. L'immagine chiave su una scheda nuova si ricopia da `uscite/<scena>/chiave.png`; si scaricano solo i modelli dei pezzi che mancano.

**Lo scarico dei modelli** sta dentro l'orologio, riprende da dove era (`.part`, `Range`), controlla la lunghezza sul `.part` PRIMA di metterlo al suo posto e non accetta un file più corto di quello che dichiara il server. I pesi del catalogo sono in GiB (`gib`), i GB decimali del preventivo ne derivano.

| Pezzo | File | Cosa fa |
|---|---|---|
| Regia | `lib/piano.mjs` | controllo del piano: gancio ≤ 2,5 s, 9-30 s, clip generate ≤ 4 s, numeri e sì/no col tipo giusto, niente negazioni né obiettivi fotografici nei prompt, una scena un'azione, camera dal menu, consenso per le persone vere e generate, percorsi relativi, scritte che stanno nel reel, almeno un suono |
| Scritte | `lib/scritte.mjs` | come vanno a capo (18 caratteri, 3 righe, parole fino a 22) e quali caratteri il font ha davvero (legge la tabella `cmap` del font: le emoji si rifiutano prima di disegnarle): la usano il controllo del piano e il montaggio |
| Grafi | `lib/comfy.mjs` | grafi ComfyUI per Wan 2.2 da immagine a clip (veloce a 4 passi, pieno a 20) e per l'immagine chiave; `controllaGrafo` |
| Modelli | `lib/modelli.mjs` | cosa scaricare, licenze, peso |
| Lavoro | `lib/lavoro.mjs` | dal piano a `lavoro.json`: semi fissi (sha256 di piano/scena/variante), varianti, passaggi pieni solo sulle scene eroe |
| Conto | `lib/conto.mjs` | preventivo (scala coi fotogrammi della clip, conta il giudizio) e tetto (numero finito, al massimo 20 $, solo cifre con punto o virgola): senza tetto non si prepara niente; `minutiConcessi`, `controllaMinuti` e `controllaPrezzoOra` sono i conti che rifà la scheda |
| Scheda | `scheda/avvia.sh`, `scheda/esegui.py` | sulla scheda: `avvia.sh` accende il guardiano dello spegnimento e prepara ComfyUI; `esegui.py` controlla tetto, prezzo e minuti, scarica, genera (una variante che fallisce non ferma le altre), giudica, passaggio pieno, ingrandisce le scene buone (SeedVR2, altrimenti ffmpeg), si ferma quando il tempo pagato finisce e scrive `esito.json` (anche dopo una caduta); si può rilanciare |
| Giudice | `giudice/giudice.py` | voto 0-100 con flusso ottico (OpenCV), solo sui secondi che vanno nel reel e con un passo di 1/16 di secondo: comparsa di colpo e piano (contro il fotogramma di 1 e 1,5 s prima, allineato a catena; ciò che si scopre accanto a qualcosa che si muove non conta), ingressi dai bordi (non con persone), sfondo mosso (8 riquadri, conta il terzo), volti, fermo (non cambia niente: né macchie né luce), sfarfallio (luce che sale e scende), sfocato |
| Montaggio | `lib/montaggio.mjs` | prima i cancelli (scene promosse dal giudice, riprese lunghe abbastanza e col suono, file audio presenti), poi 1080×1920 a 30 fps, colore e grana uguali per tutti, scritte nella zona sicura (14% alto, 30% basso) disegnate come sono scritte (anche «%»), suono della ripresa (`"suono": "ripresa"`), musica sotto la voce, −14 LUFS in due passate; poi `controlla-reel.mjs`, verde solo con un referto vero |
| Prova | `prova/comfy_finto.py` | ComfyUI finto: controlla i grafi come quello vero (ingressi, tipi dei collegamenti, valori ammessi) e sbaglia apposta le clip veloci col seme divisibile per 3, a turno di colpo o in dissolvenza; per le prove della scheda `--difetto-ogni`, `--errore-ogni`, `--lento` |

Prove: `node --test "creativi/generatore/test/*.test.mjs"` (su Node 22 serve il glob fra virgolette: la cartella da sola non basta). Dentro ci sono la prova finta da cima a fondo (qualche minuto), `test/scheda.test.mjs` (la scheda e i soldi: guardiano, prezzo, minuti, scarico, ripartenza; circa sei minuti, con un `vastai` finto e il ComfyUI finto), `test/giudice.test.mjs` (clip costruite a 32 fotogrammi al secondo: il giudice, il cancello dell'esito, le scritte e i prompt) e `test/lancia.test.mjs` (il lancio su vast.ai con vast.ai e ponte finti). Nessuna spende. Le prove segnate G1-G19, S1-S13 e N1-N13 vengono dai collaudi indipendenti del 4/12: ognuna diventa rossa se il difetto torna.

La cartella `lavori/` (i lavori preparati) non va nel deposito.
