---
data: 2026-12-04 18:30
oggetto: terzo collaudo indipendente di creativi/studio-social/controlla-reel.mjs (terza versione)
collaudatore: qa (non ha costruito il pezzo)
verdetto: NON REGGE per gancio e ritmo · regge per durata, risoluzione, audio, nero, file rotti
---

# Terzo collaudo del controllo della forma dei reel

**Verdetto: NON REGGE** sulla parte che conta di più, il conteggio dei tagli.

Dei 9 difetti del secondo collaudo, 5 sono chiusi del tutto, compresa la perdita delle dissolvenze fra foto che si muovono. Il riquadro sulla prima foto è chiuso solo a metà: non passa più sulla foto ferma. Gli altri 3 restano, ma ora sono dichiarati.
Il riquadro passa ancora appena la camera trema di 2-3 pixel. E la correzione ha aperto due buchi nuovi, che perdono tutti i tagli in due formati che MyCity usa.

## In parole semplici

Il programma guarda un reel e decide se la prima inquadratura cambia in tempo (entro 2,5 s) e se i tagli sono abbastanza fitti.
Per farlo deve riconoscere i tagli veri e ignorare quelli finti.

Ho trovato quattro modi realistici di farlo sbagliare. Due bocciano reel buoni, due promuovono reel lenti.

**Boccia reel buoni.** Sei schede colorate, rossa, blu, verde e le altre, ognuna con la sua frase. In basso c'è lo stesso logo «MyCity». Il programma non vede nessuno dei 5 cambi e scrive «la prima inquadratura dura 12 secondi».
Basta anche solo la scritta «MyCity» piccola in un angolo: i tagli spariscono tutti. Senza nessuna scritta, invece, li vede tutti e 5.
Lo stesso succede col video orizzontale messo in mezzo a bande nere, con il titolo fisso sopra: 0 tagli visti su 5.

**Promuove reel lenti.** È il difetto del 4/12: prima foto ferma per 4,3 secondi. A 1,5 secondi compare un riquadro bianco col titolo.
Sulla foto perfettamente ferma ora il programma dice giustamente rosso. Ma se la ripresa trema di 2 pixel su 1080, come qualunque video girato col telefono, dice verde. Lo stesso con lo zoom lento sulla foto, il «Ken Burns».
Sono proprio i due formati più comuni dei nostri reel.

Ripeto il punto con altre parole: il verde sul gancio non garantisce ancora che l'apertura cambi davvero. Il rosso sulle schede colorate e sui video con le bande può essere falso.

## Cosa cambia

- Finché questi difetti restano, sopra ogni verde serve un'occhiata ai primi 3 secondi, se il reel è girato a mano o ha lo zoom lento con un riquadro.
- Sopra ogni rosso «gancio» o «ritmo» su un reel fatto di schede colorate, o di video orizzontale con le bande, serve un'occhiata prima di rifarlo.
- Le regole che non riguardano i tagli reggono, e si possono usare da sole. Sono durata, risoluzione, tracce audio, muto in apertura, volume, nero e file rotto.
- Il programma non tocca soldi né clienti. Il danno possibile è un reel lento pubblicato, o un reel buono rifatto per niente.

## Cosa deve fare chi ripara

In quest'ordine:
1. **Il riquadro sul girato che si muove** (T3). Il confronto «il resto dell'immagine è identico» va fatto col movimento compensato, non pixel per pixel. Lo strumento c'è già, `distanzaMossa`.
2. **Le schede colorate** (T1). Un blocco piatto che cambia colore di molto deve contare come cambiato, e non va saltato. Oggi la regola «è cambiata solo la luce» non guarda quanto è cambiato il colore.
3. **La parte fissa dell'immagine** (T2). Bande, titolo fisso e cornice vanno tolti dal conto prima di decidere se è un riquadro. Oggi abbassano i due numeri che decidono.
4. **La scritta enorme su una scheda** (T4): sul fondo pieno la protezione del riquadro non scatta mai.
5. **Mettere nel banco fisso** i casi di questo referto, ognuno col suo controllo dall'altro lato del confine. Sono già pronti in `casi/` e si rifanno da `gen3.mjs`.

Dopo, serve un quarto collaudo indipendente, e prima si lancia il confronto vecchia/nuova versione su tutti i casi dei tre collaudi.
Nota per l'AD: è il terzo rosso sullo stesso pezzo. Per la regola d'arresto della skill `collaudo`, la scelta fra semplificare, restringere o continuare spetta a Nicola (vedi «Verdetto»).

## Cosa non ho verificato

- **Girato vero da telefono.** Tremito, mani, zoom e riquadri li ho simulati con le foto vere dei reel e i filtri di ffmpeg. Non ho misurato quanto trema un telefono vero. Ho misurato che al programma bastano 2-3 pixel.
- **Video generati con l'AI veri.** Li ho imitati con zoom e scorrimenti continui.
- **La voce.** È un suono sintetico a sillabe, non una voce registrata.
- **La prova d'oro.** Ho guardato a occhio solo il reel di Pane Quotidiano. Quelli di dicembre li avevano guardati i due collaudi prima.
- **Le mutazioni.** Le ho lanciate solo contro le prove del rilevatore, cioè 43 su 73.
- **Instagram.** Non ho caricato niente: come tratta l'audio sfumato resta dedotto da ffmpeg.

---

Dettagli tecnici
================

Tutto il materiale sta in `/tmp/claude-0/s/918036872645/scratchpad/collaudo3/`. Il deposito non è stato toccato.

- Versione collaudata: `controlla-reel.mjs` delle 15:57 UTC, md5 `1615fbb012f3ea51c5f3ef2c1cabe696` (copia in `versioni/v3-controlla-reel.mjs`). Prova: md5 `18db5e1754cd6afefdd8db7b5b017f03` (`versioni/v3-test.mjs`).
- Ambiente: ffmpeg 6.1.1, node 22. **La prova originale è verde: 73 su 73** (`prova-originale.txt`, 9 min 37 s).
- Strumenti:
  - `gen3.mjs` genera i casi nuovi in `casi/` (foto vere da `collaudo/src`, 1080×1920, sinusoide a −14 LUFS). È deterministico: il file rigenerato ha lo stesso md5 (`rigenerati/`).
  - `misura.mjs` stampa i tagli, in parallelo (`PROG=` per un'altra versione).
  - `esegui.mjs` lancia il programma intero, con le regole.
  - `diag.mjs file t…` stampa i numeri con cui il programma decide su un confine: area cambiata, forme, «sottile» ed esito.
  - `coppie.mjs`, `tremito-coppie.mjs` e `testo-coppie.mjs` misurano un difetto su tutte le coppie di foto, non su un caso solo.
  - `mutanti.mjs` lancia le mutazioni.
- Il comando di base, dove non è scritto diverso, è `node /home/user/ad-mycity/creativi/studio-social/controlla-reel.mjs casi/<file> --json`. Ogni difetto è riprodotto due volte, col programma intero (`esiti-cli-1.txt`) e col solo rilevatore (`tagli-v3-*.txt`, `riproduzione-2.txt`).

## 1. I difetti del secondo collaudo

Controllo: `PROG=… node misura.mjs ../collaudo/casi/*.mp4 ../collaudo2/casi/*` con v2a e con v3 (`tagli-v2a-vecchi.txt`, `tagli-v3-vecchi.txt`). Audio: `esiti-audio-vecchi.txt`.

| Difetto 2° referto | Stato in v3 | Prova |
|---|---|---|
| N1 dissolvenze fra foto che si muovono | **Chiuso** | `kenburns-per-clip-pan`, `dissolvenza-kenburns`, `diss-pan-150`, `diss-pan-60(-xf1)`: 5 su 5. `diss-vicine-10`: 11 su 11. `diss-vicine-08`: 14 su 14. Anche a 24, 25 e 60 fotogrammi al secondo (`casi/r*`) |
| N2 riquadro o luce sulla prima foto | **Chiuso sulla foto ferma. Aperto sul girato che si muove**: è T3 | `gancio-riquadro`, `gancio-riquadro-scorre`, `gancio-lampada`: rosso, prima 4,3. Le luci (`luce-*`) ora danno 0 tagli |
| N3 ritardo audio contato due volte | **Chiuso** | `ts-ritardo-audio-03`: verde, muto 0,30. `…-attacco-dolce`: verde, 0,45 |
| N4 prova casuale | **Chiuso** | il rumore ha il seme fisso (`all_seed=51`), e i casi a rischio sono nel banco come file |
| N5 salto sulla stessa persona | **Aperto, ora dichiarato** nell'intestazione: è T8 | `jc-zoom103/106`, `jc-persona40/100`: 0 tagli |
| N6 traccia audio lunga ma muta in coda, MKV | **Chiuso** | `audio-muto-dopo-6`: rosso `tracce`. `audio-corto-mkv.mkv`: rosso, `durataAudio 6.01` |
| N7 transizioni lunghe | **Aperto, dichiarato**: è T9 | vedi T9 |
| N8 alternanza a 0,3 s | **Aperto, dichiarato**: è T10 | `alterna-03`: 0 tagli |
| N9 prova vuota del muto a metà | **Chiuso** | la prova ora usa `mutoFra: [1.2, 2.4]` |

Sul resto dei 97 casi vecchi, v3 ha gli stessi tagli di v2a entro 0,1 s. Cambia in tre punti, tutti già dichiarati: `fv-dissolvenze-lunghe` (dissolvenze da 1,5 s) passa da 2 tagli a 0, `tr-hblur-12` da 8 a 4, `tr-pixelize-12` perde il primo. Il verdetto di `fv-dissolvenze-lunghe` resta rosso, che era quello giusto.

## 2. Difetti NUOVI

### T1 · GRAVE · Fra due schede di colore diverso il taglio non si vede, se sopra c'è una scritta o un logo

- File e risultati (tagli trovati su quelli veri):

  | File | Cosa c'è | Tagli |
  |---|---|---|
  | `b-schede-template.mp4` | 6 schede da 2 s di colori diversi; titolo diverso sempre nello stesso punto; logo «MyCity Piacenza» fisso in basso | **0 su 5** |
  | `b2-schede-solo-titolo.mp4` | le stesse schede col titolo, senza logo | **0 su 5** |
  | `b2-schede-logo-piccolo.mp4` | schede senza testo, solo «MyCity» a 80 pt in basso | **0 su 5** |
  | `b-schede-diss.mp4` | schede unite da dissolvenze di 0,4 s | **0 su 5** |
  | `b2-schede-senza-niente.mp4` | controllo: le stesse schede senza nessuna scritta | 5 su 5 |
  | `b2-foto-e-schede.mp4` | controllo: foto e schede alternate | 5 su 5 |

- Comando: `node controlla-reel.mjs casi/b-schede-template.mp4 --json`.
- Esce: exit 1, rosso `gancio`, `ritmo` e `inquadratura-lunga`, `tagli=[]`, «la prima inquadratura dura 12 s».
- Dovrebbe uscire: verde, `tagli=[2,4,6,8,10]`. Il fondo cambia colore in tutta l'immagine: per chi guarda è una scheda nuova.
- Perché succede (`node diag.mjs casi/b-schede-template.mp4 2 4 6 8 10`):
  - la distanza fra i fotogrammi vale 1,6-4,4, cioè 6-17 volte la soglia dei tagli netti;
  - l'area cambiata vale 1,000, cioè tutta l'immagine;
  - ma `forme` vale 0,06-0,27, sotto `luce` 0,3, e il programma conclude «è cambiata solo la luce».
  - Dentro `struttura`: i blocchi piatti in tutti e due i fotogrammi si saltano, quindi votano solo i blocchi con la scritta. Ogni blocco ha la sua luce e il suo contrasto tolti, così una riga bianca su rosso e una su blu diventano uguali. E a 32×56 pixel due titoli diversi nello stesso punto hanno la stessa forma.
  - La regola «luce» non guarda di quanto è cambiato il colore.
- Perché la prova non lo vede: le schede delle prove sono tinte unite senza scritte (`COLORI`). In quel caso non vota nessun blocco, e il programma ripiega sull'area cambiata.
- Impatto: un reel fatto di schede col nostro logo, il formato «schede di testo colorate», esce rosso con una misura falsa («12 s»).
- Probabilità: alta. La scheda col logo è il linguaggio grafico di MyCity: le schede rosse e il riquadro «MyCity» del reel di Pane Quotidiano.

### T2 · GRAVE · Una parte fissa dell'immagine (bande col titolo, cornice) fa sparire i tagli

- File e risultati:

  | File | Cosa c'è | Tagli |
  |---|---|---|
  | `b-bande-titolo.mp4` | video orizzontale 16:9 fra bande nere, con titolo fisso sopra e didascalia sotto | **0 su 5** |
  | `b-bande-titolo-diss.mp4` | bande col titolo, unite da dissolvenze di 0,5 s | **0 su 5** |
  | `b2-bande-riga.mp4` | bande nere con una sola riga di testo sopra | 4 su 5, perde il primo |
  | `b-bande-solo.mp4` | bande nere senza testo | 4 su 5, perde il primo |
  | `b-cornice.mp4` | fascia rossa con scritte fisse, alta 480 px sopra e 340 px sotto | 3 su 5, perde il primo |
  | `b-cornice-diss.mp4` | cornice con dissolvenze | 3 su 5 |
  | `b2-bande45-titolo.mp4` | controllo: post 4:5 dentro il 9:16 col titolo sopra | 5 su 5 |

- Comando: `node controlla-reel.mjs casi/b-bande-titolo.mp4 --json`.
- Esce: exit 1, rosso `gancio`, `ritmo` e `inquadratura-lunga`, `tagli=[]`. Per `b-bande-solo` e `b-cornice`: rosso `gancio`, prima inquadratura 4 s.
- Dovrebbe uscire: verde, 5 tagli.
- Il conto su tutte le coppie (`node coppie.mjs`): 7 foto vere, 42 stacchi netti per ogni formato, quanti ne riconosce.

  | Formato | Riconosciuti |
  |---|---|
  | foto a tutto schermo | 42 su 42 |
  | quadrato 1:1 al centro, o su fondo sfocato | 42 su 42 |
  | sottotitolo fisso in un riquadro bianco | 40 su 42 |
  | bande nere | 38 su 42 |
  | bande + una riga di testo | 30 su 42 |
  | cornice colorata con scritte | **22 su 42** |
  | bande + titolo e didascalia | **0 su 42** |

- Perché succede (`node diag.mjs casi/b-bande-titolo.mp4 2 4 6 8 10`): `forme` vale 0,40-0,60 e `sottile` 0,03-0,07, quindi l'esito è «riquadro».
  - I blocchi del titolo fisso hanno una forma, votano «non cambiato» e tengono `forme` sotto 0,7.
  - `sottile` si calcola su TUTTA l'immagine: le bande ferme lo tengono sotto 0,15 qualunque cosa succeda nel mezzo.
  - Il programma vede «un pezzo cambiato, il resto identico», cioè la firma di un riquadro, ed è proprio la firma di un video fra bande.
- Il caso del banco `oss-orizzontale-con-bande` passa, ma sta sul filo. Il mutante Q2 (`riquadro` da 0,7 a 0,8) lo fa diventare rosso, mentre Q1 (0,6) fa diventare rossa la prova d'oro di Pane Quotidiano. Il valore 0,7 sta in una finestra stretta fra un riquadro vero e un taglio vero.
- Impatto: il video orizzontale col titolo è un formato standard dei reel. Il programma stesso lo nomina: la regola della risoluzione dichiara che «un video orizzontale con le bande nere dentro un 1080×1920 passa».

### T3 · GRAVE · Il riquadro sulla prima inquadratura passa ancora, appena la ripresa trema o zooma: il difetto del 4/12 esce verde

È N2 del secondo referto, nella variante scomoda: la correzione regge solo sulla foto perfettamente ferma.

- File e risultati: prima inquadratura vera di 4,3 s; a 1,5 s compare il riquadro bianco col titolo, 960×500, quello della prova.

  | File | Movimento della prima inquadratura | Esito | Prima inquadratura |
  |---|---|---|---|
  | `g-tremito1-riquadro.mp4` | tremito di 1 px | rosso, giusto | 4,3 |
  | `g-tremito2-riquadro.mp4` | tremito di 2 px | **verde** | **1,5** |
  | `g-tremito4-riquadro.mp4` | tremito di 4 px | **verde** | **1,5** |
  | `g-tremito8-riquadro.mp4` | tremito di 8 px | **verde** | **1,5** |
  | `g3-tremito3-riquadro-sale.mp4` | 3 px, riquadro che sale dal basso come il logo di Pane Quotidiano | **verde** | **1,5** |
  | `g-kb-riquadro.mp4` | zoom lento dell'8% in 4,3 s | **verde** | **1,5** |
  | `g-kb3-riquadro.mp4` | zoom lentissimo, 3% in 4,3 s | **verde** | **1,2** |
  | `g-tremito2-solo.mp4`, `g-kb-solo.mp4` | controllo: stesso movimento senza riquadro | rosso, giusto | 4,3 |

  Il tremito è dato in pixel su 1080: per esempio 2 px sono lo 0,2% della larghezza.

- Comando: `node controlla-reel.mjs casi/g-tremito2-riquadro.mp4 --json`.
- Esce: exit 0, nessun rosso, `tagli=[1.5,4.3,6.3,8.3,10.3]`, `primaInquadratura 1.5`.
- Dovrebbe uscire: rosso `gancio`, prima inquadratura 4,3.
- Il conto su tutte le 7 foto (`node tremito-coppie.mjs`) dice su quante il riquadro è preso per un taglio:
  - camera ferma o spostata di 1 px: 0 su 7;
  - spostata di 2 px: 1 su 7;
  - spostata di 3 px: 5 su 7;
  - spostata di 5 px: 7 su 7;
  - zoom dell'1%: 7 su 7.
- Perché succede (`node diag.mjs casi/g-tremito2-riquadro.mp4 1.5`): `sottile` passa da 0,059 (1 px) a 0,218 (2 px), sopra la soglia 0,15. «Il resto è identico» è misurato pixel per pixel, e uno spostamento di 2 px lo rompe. `forme` vale 0,44, sopra `luce` 0,3, quindi l'esito è «taglio».
- Reggono invece tre casi vicini:
  - la vetrina che si accende sul girato a mano e sullo zoom: `g3-tremito3-lampada`, `g3-kb-lampada`;
  - un cartellino prezzo del 12% sullo zoom: `g3-kb-prezzo`;
  - il riquadro su una foto ferma col rumore del sensore: `g2-rumore-riquadro`.
- L'intestazione lo dichiara: «Un riquadro che compare sopra una clip che si MUOVE può ancora contare come taglio». Ma «si muove» vuol dire 2-3 px in 0,3 s, cioè, con ogni probabilità, quasi ogni ripresa col telefono e ogni zoom lento. I due formati dei nostri reel stanno quindi dentro la parte dichiarata cieca, e il verdetto resta verde invece di dire «non so».
- La prova e il banco provano il riquadro solo su una foto ferma (`gancio-riquadro*`), cioè nella variante che conviene alla correzione.

### T4 · MEDIO · Una scritta o un adesivo grande che compare su una scheda a tinta unita conta come taglio

- File: `g-scheda-3euro.mp4`. Una scheda rossa dura 4,3 s. A 1,5 s compare un «3 €» a 600 pt. Poi vengono le foto.
- Esce: exit 0, verde, `tagli=[1.5,4.3,…]`, prima inquadratura 1,5.
- Dovrebbe uscire: rosso `gancio`, prima inquadratura 4,3, coerente con la regola dichiarata «una scritta grande che compare su un fondo pieno non è un taglio».
- Il confine (`node testo-coppie.mjs`): il «3 €» a 500 pt copre 0,080 dell'immagine e non è un taglio; a 600 pt copre 0,108 ed è un taglio. Sulla scheda contano solo i blocchi della scritta, quindi `forme` vale 1,0 e la protezione del riquadro non scatta mai. Basta superare `area` 0,1.
- Incoerenza: lo stesso «3 €» dentro un riquadro bianco sopra una foto NON è un taglio, sopra una scheda sì.
- Probabilità: media. Il prezzo grande sulla scheda c'è nel reel di Pane Quotidiano (10,2-12,4 s), lì su una scheda che entra con un taglio vero.

### T5 · MINORE · Una spinta morbida della camera in 1 secondo conta come taglio

- File: `g-spinta1s.mp4`. Una sola foto; da 1,5 a 2,5 s la camera avanza da 1 a 1,3 di zoom, accelerando e frenando, come nelle clip AI.
- Esce: verde, un taglio a 1,97, prima inquadratura 1,97. Dovrebbe uscire: rosso `gancio`, prima 4,3.
- La stessa spinta in 2 s (`g-spinta2s.mp4`) regge. È il bordo della scelta dichiarata sulla «panoramica a frusta»: lo scrivo, non lo considero grave.

### T6 · MINORE · Commenti che dicono un'altra soglia, e `--help` che non esiste

- `riquadro: 0.7` ha il commento «meno di 0,6 dei blocchi». Chi corregge seguendo il commento (mutante Q1, 0,6) fa diventare rossa la prova d'oro di Pane Quotidiano.
- `morbidoRapporto: 3` ha il commento «almeno 1,5 volte».
- `node controlla-reel.mjs --help` esce con 2 e «opzione sconosciuta: --help». `-h` è preso per un file. L'uso si legge solo nell'intestazione.

### T7 · MINORE · Il muto in apertura somma i silenzi: la voce che parte prima può uscire rossa

- `audio/a-voce-035-pausa.mp4`: la voce parte a 0,35 s, dice una parola e fa una pausa di 0,25 s. Esce rosso `audio-subito`, «0.6 s sono muti».
- Un reel la cui voce parte più tardi, a 0,45 s senza pause, è verde (prova `muto-045`). La regola dichiarata dice proprio «il muto non supera mezzo secondo», sommato, ma lo scopo scritto è «il suono parte col primo fotogramma».
- `audio/a-voce-da-05.mp4`: la voce parte a 0,5 s. Esce rosso con il testo «nel primo secondo 0.5 s sono muti». Il muto vero è 0,500083: il numero mostrato è uguale alla soglia, e chi legge non capisce perché è rosso.
- Probabilità bassa: i nostri reel hanno quasi sempre la musica sotto la voce.

## 3. Difetti del secondo referto RIMASTI (tutti dichiarati nell'intestazione)

### T8 · MEDIO (era N5) · Il salto sulla stessa persona sotto il 10% non si vede
- `../collaudo2/casi/jc-zoom103.mp4`, `jc-zoom106.mp4`, `jc-persona40.mp4`, `jc-persona100.mp4`: 0 tagli, rosso `gancio`, `ritmo` e `inquadratura-lunga`. Dovrebbe: 5 tagli.
- Ora è scritto fra gli errori verso il rosso, con l'uscita `--piano-sequenza`, che però spegne del tutto gancio e ritmo.

### T9 · MINORE (era N7) · Transizioni lunghe: tagli persi o messi tardi
- `tr-slideleft-12`: 1 taglio su 5. `tr-hblur-1`: 2 su 5 (in v2b era 1). `tr-hblur-12`: 4, in posti sbagliati. `tr-pixelize-12`: perde il primo, prima inquadratura 4,67.
- Le tendine sono messe tardi. In `tr-wipeup-1` la tendina comincia a 2,0 s e il taglio è messo a 2,65, quindi esce rosso `gancio`. Per chi guarda il cambio parte a 2,0 s: l'atteso è verde.

### T10 · MINORE (era N8) · L'alternanza fra due immagini ogni 0,3 s non si vede
- `alterna-03`: 0 tagli. Con 0,5 s (`alterna-05`) i 23 tagli si vedono tutti.

## 4. Le mutazioni (solo sul rilevatore nuovo)

Ho fatto 26 mutazioni della parte nuova del rilevatore, ognuna una copia in `mut/<id>/`. La prova è una copia con la cache dei reel (`mut/_prova-cache.test.mjs`), con le asserzioni identiche all'originale.
Ogni mutante gira contro i tre gruppi che provano il rilevatore: «il rilevatore dei tagli, su foto vere», «la prova d'oro» e «il banco fisso», 43 prove su 73.
Comando: `PAR=2 node mutanti.mjs`. Esito in `mut-esito.txt`, uscite in `mut/<id>.out`.

**Risultato: uccisi 16 su 26, sopravvissuti 10.**

Uccisi bene: `riquadro` 0,6 e 0,8; `sottile` 0,22; `bloccoSoglia` 0,35 e 0,55; `blocco` 4; il togliere la regola «luce» o quella «riquadro»; il togliere il controllo del cambio d'inquadratura sui netti o sulle dissolvenze; `morbidoMosso` 0; la compensazione del movimento tolta; `morbidoRapporto` 2,5; la sola scala lunga delle dissolvenze; il ripiego sul colore a 24; la soglia «sottile» a 8.
La prova d'oro e il banco fanno quasi tutto il lavoro. 11 dei 16 uccisi li prendono solo loro, e 5 li prende solo il reel di Pane Quotidiano (Q1, S2, B1, X6, X16). Le soglie nuove sono protette da un reel vero solo e da un caso del banco al limite (`oss-orizzontale-con-bande`).

Per capire quali sopravvissuti sono buchi veri, li ho lanciati sui casi dei tre collaudi (`./sopravvissuti.sh`, esito in `sopravvissuti-sui-casi.txt`).

Cambiano i tagli, quindi sono buchi veri:
- **L1, `luce` da 0,3 a 0,2.** Tre casi che oggi reggono diventano verdi a torto, con un taglio finto a 1,5 s: la vetrina sul girato a mano (`g3-tremito3-lampada`), il cartellino prezzo sullo zoom (`g3-kb-prezzo`) e il riquadro piccolo sul girato a mano (`g2-tremito2-riquadro-piccolo`). La soglia della luce non è protetta dal basso: chi la abbassa riapre N2 e la prova resta verde.
- **S1, `sottile` da 0,15 a 0,1.** La cornice passa da 3 a 4 tagli. La prova non vincola la soglia dal basso.
- **X4, `morbidoMosso` da 0,5 a 0,7.** Toglie il taglio finto della spinta in 1 s (T5).
- **X7, `morbidoRapporto` da 3 a 3,5.** Sposta 28 tagli di 0,02 s e perde un taglio in `tr-hblur-1`.
- **P2, `bloccoPiatto` da 10 a 15.** Sposta il primo taglio di `tr-wipeup-1` da 2,65 a 2,75.

Senza differenze sui casi, forse equivalenti (non dimostrato): L2 (`luce` 0,4), P1 (`bloccoPiatto` 6), X10 (le forme misurate solo sul fotogramma finale), X11 e X12 (`sopraRumore` 1,5 e 2,5).

## 5. La prova d'oro guardata a occhio: Pane Quotidiano

Fogli: `fogli/pq-1.png` (0-7,25 s) e `fogli/pq-2.png` (7,5-14,75 s), un fotogramma ogni 0,25 s. Li ho guardati prima di confrontarli con l'uscita del programma.

- **2,90: vero.** La scheda rossa «Non riesci a passare?» scorre via e compare la pagina del telefono (fotogramma a 3,0 s).
- **6,40: difendibile.** L'etichetta passa da «1» a «2» e lo schermo del telefono cambia pagina, dentro la stessa cornice del telefono.
- **8,25: non contato, giusto.** L'etichetta passa da «2» a «3 Paghi alla consegna» e si sposta solo il riquadro evidenziato: è una scritta.
- **10,17: vero.** Il telefono esce e compare la scheda «3 €».
- **12,43: vero.** Dalla scheda «3 €» alla scheda rossa «Passiamo noi.».
- **13,5: non contato, giusto.** Sale il riquadro del logo MyCity sulla stessa scheda. È la correzione del secondo collaudo, e ora l'oro la protegge.

Il programma sul file intero trova `[2.9, 6.4, 10.17, 12.43]`: rosso `gancio`, prima inquadratura 2,9. Il verdetto è giusto: i primi 2,9 s sono la stessa scheda, con il titolo che compare.

Un avviso. Il taglio a 6,40 passa solo perché `sottile` vale 0,203 contro la soglia 0,15 (`node diag.mjs …pane-quotidiano-15s.mp4 6.4`): ha `forme` 0,458, come un riquadro. Il mutante S2 (`sottile` 0,22) lo perde. Il confine fra «taglio» e «riquadro» passa a 0,05 da un taglio vero dell'unico reel del negozio faro.

## 6. Cosa ho provato e REGGE

- **Foto scure di sera e foto slavate** (`n-notte-*`, `n-sera-netti`, `n-nebbia-*`): 5 tagli su 5, sia netti sia a dissolvenza.
- **Zoom lento e veloce con dissolvenze o stacchi** (`b-kb-veloce-diss`, `b-kb-veloce-netti`, `c-kbdiss-prima20`): tagli giusti.
- **Clip «AI» con zoom e deriva continui** unite da dissolvenze (`b-ai-diss`): 5 su 5.
- **Girato a mano con stacchi netti** (`b-tremito-tagli`) e il solo tremito (`g-tremito2-solo`): giusti.
- **Una mano che entra**, sia sulla foto ferma sia sul girato a mano (`g-mano-ferma`, `g-mano-tremito`): nessun taglio finto.
- **Una sagoma che passa davanti alla camera** (`g-persona-passa`) e la **messa a fuoco** che arriva (`g-fuoco`): nessun taglio finto.
- **Sottotitoli grandi che cambiano ogni 1,2 s**, sullo zoom lento e sul girato a mano (`g-sottotitoli-*`): nessun taglio finto. Una frase che cambia sulla stessa scheda (`g-scheda-frase`): nessun taglio.
- **Le luci**: vetrina, metà immagine, tinta che gira, anche sul girato a mano e sullo zoom: nessun taglio.
- **Fotogrammi al secondo** 24, 25 e 60: stessi tagli.
- **Confini del gancio con le dissolvenze**: 2,0 s più una dissolvenza da 0,5 s dà verde (2,23); 2,4 s più 0,5 s dà rosso (2,63). Il taglio sta nel mezzo della dissolvenza, come dichiarato.
- **Audio**: la musica sfumata in modo lineare in 2, 3 e 4 s è verde (`audio/a-sfuma-*-tri`, `-qsin`, `-log`). Coda muta, MKV e MP4 frammentato: rosso `tracce`, giusto.
- **Da sapere, non un difetto**: la sfumatura «esponenziale» (lineare in decibel) di 2 s o più esce rossa `tracce` (`audio/a-sfuma-2s-exp`: «gli ultimi 1.56 s sono muti»). In quel tratto il suono è sotto −35 dBFS, e al telefono non si sente. Va deciso se è voluto, e scritto.

## 7. La classe dei difetti, e il presidio che la spegne

1. **«Riquadro» e «luce» sono definiti con due numeri globali, `forme` e `sottile`, che dipendono da tutto quello che NON cambia nell'immagine.**
   - Una parte ferma (bande, titolo fisso, cornice) li abbassa: i tagli veri sembrano riquadri (T2).
   - Una parte che si muove (tremito, zoom) li alza: i riquadri sembrano tagli (T3).
   - Un fondo senza forme li manda agli estremi: i tagli fra schede sembrano luce (T1), le scritte grandi sembrano tagli (T4).

   La terza versione ha spostato il confine, non l'ha tolto. Il mutante Q dimostra che 0,7 sta fra un riquadro vero (Pane Quotidiano, 13,5 s) e un taglio vero (le bande del banco).
   Presidio: decidere sulla **parte dell'immagine che cambia**, col movimento compensato, e non sul totale.
   - Si tolgono dal conto i blocchi identici in tutti e due i fotogrammi, cioè le bande e le scritte fisse.
   - Si confronta «il resto» con `distanzaMossa`, non pixel per pixel.
   - Si conta il cambio di colore dei blocchi piatti.
2. **Le prove nascono sulla variante comoda.** Il riquadro è provato solo sulla foto ferma, le schede solo senza scritte, le bande solo senza titolo.
   Presidio: ogni caso del banco va accompagnato dalla sua **variante scomoda**, cioè lo stesso caso girato a mano, con lo zoom lento, col logo MyCity sopra. I miei 56 casi video in `casi/` e i 19 audio in `audio/` sono pronti, con l'atteso scritto in `gen3.mjs`.
3. **Il verde dove il programma è dichiarato cieco.** L'intestazione dice «un riquadro sopra una clip che si muove può contare come taglio», ma il verdetto resta verde.
   Presidio: quando il primo taglio è un evento «riquadro-simile» su una clip che si muove, il programma dovrebbe dare un avviso «gancio da guardare a occhio» invece del verde pieno. Meglio stretto e vero che largo e finto.

**Idea in più, non richiesta.** Un «test delle coppie» nel deposito: `coppie.mjs` misura in 10 secondi, per ogni formato di impaginazione, quanti dei 42 stacchi fra 7 foto vere il rilevatore riconosce. Ha trovato T2 in un colpo solo, mentre i casi singoli lo mostravano a pezzi. Una tabella «formato → riconosciuti» stampata a ogni modifica del rilevatore mostra subito un formato che crolla.

## 8. Verdetto: si può usare per decidere se un reel esce?

**No, non da solo per gancio e ritmo. Sì per le altre regole.**

Si può usare oggi, con queste condizioni:
1. **Le regole senza tagli decidono da sole**: `file-integro`, `risoluzione`, `durata`, `tracce`, `audio-subito`, `volume`, `nero`. Nei collaudi hanno retto, a parte i due minori T6 e T7.
2. **Il verde su `gancio` e `ritmo` NON basta** se la prima inquadratura è girata a mano o ha lo zoom lento, e compare un riquadro, un titolo o un logo (T3), oppure una scritta enorme su una scheda (T4). Serve un'occhiata ai primi 3 s, con un foglio a 4 fotogrammi al secondo.
3. **Il rosso su `gancio`, `ritmo` e `inquadratura-lunga` NON basta per scartare** un reel fatto di schede colorate con scritte o logo (T1), di video orizzontale fra bande (T2), di salti sulla stessa persona (T8) o di transizioni oltre il secondo (T9). Prima di rifarlo, serve un'occhiata.
4. Fuori da questi formati, cioè foto o clip a tutto schermo con stacchi o dissolvenze fino a 1 s, il rilevatore ha fatto giusto su tutti i casi provati nei tre collaudi.

È il **terzo rosso** sullo stesso pezzo. Per la regola d'arresto della skill `collaudo` non parte un quarto giro automatico: decide Nicola fra tre strade.
- **Restringere (la mia raccomandazione).** Si usano subito le regole che reggono. Gancio e ritmo restano come avviso «da guardare» finché il rilevatore non passa il banco con le varianti scomode.
- **Semplificare.** Il gancio si misura solo sui formati dove regge, cioè foto e clip a tutto schermo. Sugli altri il programma dichiara «non misurato».
- **Continuare.** Un quarto giro sul rilevatore, con il presidio del punto 7.1.

## Scorecard del collaudo (1-5, assi RUBRICA-LIVELLI)

| Asse | Voto |
|---|---|
| Giudizio | 4 |
| Candore | 5 |
| Motore | 4 |
| Ossessione utente | 4 |
| Altitudine | 4 |
| Verità | 4 |

I due assi più bassi sono Verità e Motore.
- Verità: niente girato vero da telefono né clip AI vere. Lo spostamento di 2-3 px che fa scattare T3 è misurato su foto mosse con ffmpeg.
- Motore: le mutazioni le ho lanciate solo contro le 43 prove del rilevatore, non contro tutte e 73.

Livello a cui ho giocato: L5-L6. Ho trovato la classe dei difetti, misurata sulle coppie di foto e non su un caso solo, e ho proposto il presidio. Non ho scritto la suite: non è il mio mandato.

## Lezione per il quaderno (memoria-squadra/qa.md, da scrivere a cura dell'AD: il mandato mi vietava di toccare il deposito)

`2026-12-04 18:30 · terzo collaudo controlla-reel v3 · 5 difetti su 9 chiusi del tutto, il riquadro solo sulla foto ferma, ma il riquadro passa col tremito di 2-3 px o lo zoom dell'1%, e due formati MyCity perdono tutti i tagli (schede colorate col logo: 0/5; bande col titolo: 0/42 stacchi) · un rilevatore a soglie globali sposta il confine e non lo toglie: si collauda col «test delle coppie» per formato e con la variante scomoda di ogni caso del banco · #collaudo #rilevatore #variante-scomoda`
