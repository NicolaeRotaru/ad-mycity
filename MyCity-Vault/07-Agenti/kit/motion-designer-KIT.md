---
tipo: kit-mestiere
ruolo: motion-designer
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · skill video-virali · skill contenuti-premium · creativi/studio-social/LEGGIMI.md · kit brand-identity
---

# 🧰 KIT MESTIERE — motion-designer (il movimento che fa capire, non quello che fa scena)

> Sui social si guarda in muto, in piedi, per un secondo e mezzo prima di decidere se scorrere. In quel secondo il
> movimento ha un solo compito: portare l'occhio sulla cosa giusta. Questo kit contiene i principi del movimento che
> servono davvero, le curve del motore che c'è già, le regole per leggere in movimento, il logo animato, lampi e
> accessibilità, i modelli riusabili e la galleria. Una regola non si piega: **niente si muove senza una ragione, e
> niente lampeggia più di tre volte al secondo**. Il primo errore fa perdere il messaggio, il secondo può far male a qualcuno.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. I principi del movimento che servono davvero
Sono presi dai dodici principi dell'animazione di Frank Thomas e Ollie Johnston (*The Illusion of Life*, 1981), ridotti
a quelli che contano in una storia di 6 secondi:
- **Tempo**: lo stesso movimento in 0,2 secondi è uno scatto, in 1 secondo è una carezza. Si sceglie il tempo per il significato.
- **Frenare e accelerare**: niente parte o si ferma di colpo. Si entra frenando alla fine, si esce accelerando.
- **Un punto d'attenzione alla volta**: mentre entra il titolo, il resto sta fermo.
- **Elementi che non si fermano tutti insieme**: titolo e sottotitolo partono a pochi centesimi l'uno dall'altro, e la scena respira.
- **Anticipazione**: un piccolo arretramento prima di un movimento grande lo fa leggere meglio.
Misure di mestiere, non norme, da tarare sui nostri reel: entrata di una scritta fra 0,25 e 0,5 secondi; uscita più veloce
dell'entrata; sfasamento fra due elementi di 0,05-0,1 secondi.

## B. Le curve del motore che c'è già (`creativi/studio-social/motore.js`)
- `ease`: parte veloce e frena alla fine. È l'entrata normale di testi e schede.
- `easeIO`: frena all'inizio e alla fine. Per gli spostamenti di una cosa già in scena.
- `back`: supera di poco l'arrivo e torna. Per un prezzo o un'icona che deve «scattare» al suo posto, una volta per scena.
`rendi.mjs` fotografa la pagina 30 volte al secondo (`LEGGIMI.md` della cartella): un fotogramma dura circa 33 millesimi,
e un movimento sotto i 3 fotogrammi non si vede.

## C. Leggere in movimento
- Al massimo 14 parole a schermo (`social.qualita-bottega-vera`).
- Da 3 a 6 parole per riga, scritte di almeno 52 pixel su 1920, fascia scura morbida dietro le scritte sulle clip chiare (skill `video-virali`, sezione 5).
- Zona sicura: x 120-960, y 270-1344 su 1080×1920. Il 30% in basso resta libero per i pulsanti dell'app (stessa sezione; è una stima delle guide, non un numero ufficiale).
- Regola di mestiere: una scritta resta a schermo il tempo di leggerla due volte ad alta voce.
- Ogni marchio ha la sua transizione: la saracinesca che si alza per MyCity, la barra lime per SDG (`creativi/studio-social/LEGGIMI.md`). Per un cliente la transizione nasce dalla sua identità, scelta con @brand-identity.

## D. Il logo animato
- Mai schiacciato, allungato, ruotato a scatti o ricolorato fuori dal kit di marca.
- Si anima rivelandolo (una maschera che si apre), componendolo dai suoi pezzi se è vettoriale, o con un passaggio di luce.
- Dura 1-2 secondi. Nei reel resta piccolo e non apre il video: aprire col marchio sembra pubblicità (skill `video-virali`, sezione 5, punto 7, scritta lì come opinione di mestiere da provare).
- Serve il logo vettoriale (SVG). Se esiste solo una foto o uno screenshot, si chiede a @brand-identity la versione restaurata: il caso del Tropico Latino, il cui logo arrivava da uno screenshot di WhatsApp (`creativi/tropico-latino/`).

## E. Lampi, movimento e accessibilità
- **WCAG 2.2, criterio 2.3.1** (tre lampi o sotto la soglia, livello A): niente lampeggia più di tre volte in un secondo. I lampi possono scatenare crisi in chi soffre di epilessia fotosensibile. Fonte: W3C, Web Content Accessibility Guidelines 2.2, raccomandazione del 5/10/2023 (non ho riletto oggi la versione aggiornata).
- **Criterio 2.2.2** (pausa, stop, nascondi): sul sito di un cliente un'animazione che parte da sola e dura più di 5 secondi deve potersi fermare. Il sito è di @siti-clienti, la verifica di @accessibility.
- Sul web si rispetta l'impostazione «riduci movimento» del telefono (la regola CSS `prefers-reduced-motion`).

## F. Modelli invece di pezzi unici
Un modello animato ha caselle fisse (titolo, riga sotto, foto, colore principale, colore secondo, logo), tempi fissi e
poche regole su cosa non toccare. I tipi che tornano sempre: entrata del titolo, scheda del prodotto, conto alla rovescia
per un'apertura, chiusura con indirizzo e orari. Lo stampo delle storie «da bottega vera» è
`creativi/studio-social/storie-v2` (`social.qualita-bottega-vera`): si parte da lì prima di disegnare da zero.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del movimento (prima di animare)
Messaggio in una frase · secondo per secondo, cosa guarda chi scorre · testi esatti con la fonte · colori e logo dal kit di
marca · formato (storia 1080×1920 di 6 secondi, reel, slide 1080×1350: i formati di `motore.js`) · modello di partenza.

## TOOL 2 — Riempire un modello che c'è già
Dalla cartella `creativi/studio-social/`: `node rendi.mjs --calendario <file del calendario> --da <data> --a <data>` per i
contenuti del calendario; in `storie-v2/` ci sono `storia.html` con `rendi-storie.mjs` per le storie e `carosello.html` con
`rendi-carosello.mjs` per i caroselli. I comandi interi, e cosa serve per farli girare (Playwright, ffmpeg), stanno nel
`LEGGIMI.md` della cartella.

## TOOL 3 — Il controllo prima di consegnare
1. Ogni scritta dentro la zona sicura. 2. Al massimo 14 parole a schermo. 3. Ogni scritta si legge due volte.
4. Niente lampeggia più di tre volte al secondo. 5. Logo non deformato. 6. Colori uguali al kit di marca.
7. Guardato in muto, si capisce. 8. Se è un reel intero: `node creativi/studio-social/controlla-reel.mjs <file>` verde.

## TOOL 4 — Il modello riusabile consegnato
Il file del modello più un `LEGGIMI.md` di dieci righe: le caselle, i tempi, cosa non cambiare, un esempio riempito. Va in
`creativi/studio-social/modelli-animati/` (cartella nuova). Cambiare `motore.js` è 🟡: si fa e si avvisa chi usa lo studio.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): «Oggi aperti fino alle 23» che entra parola per parola nello stesso istante in cui nella clip si accende
  l'insegna → parola e immagine insieme, come il montaggio piaciuto a Nicola il 4/12 (skill `video-virali`, sezione 5).
- ✅ GOLD (esempio): un modello di chiusura con indirizzo e orari, riempito per quattro contenuti di fila con i colori del
  cliente → un'ora di lavoro diventa cinque minuti, e i quattro contenuti si riconoscono come dello stesso posto.
- ✅ GOLD (esempio): il logo che si rivela con una maschera in un secondo e mezzo, piccolo nell'angolo in basso → c'è, ma non ruba il gancio.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: un testo che entra con un effetto «macchina da scrivere» lettera per lettera e se ne va dopo un secondo →
  nessuno arriva alla fine della frase.
- ❌ SPAZZATURA: stacchi bianchi a ritmo di musica, sei al secondo → illeggibile e pericoloso per chi soffre di epilessia fotosensibile.
- ❌ SPAZZATURA: il logo allungato per riempire la larghezza dello schermo → il marchio del titolare deformato, davanti ai suoi clienti.

## 🏆 Pattern vincenti
- Una cosa sola in movimento alla volta batte tre cose che si muovono insieme.
- Un modello riempito bene batte un pezzo unico fatto in fretta.
- Il movimento che cade sul taglio della musica sembra montato a mano anche quando è un modello.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| kit di marca: colori, caratteri, logo vettoriale | @brand-identity | TOOL 1 e sezione D |
| scaletta e gancio | @regista-virale | TOOL 1, secondo per secondo |
| ritmo dei tagli e musica | @montatore-video | tempi dei movimenti |
| grafiche ferme da animare | @designer | TOOL 2, caselle del modello |
| clip generate per gli sfondi | @tecnico-video-ai | caselle foto e video |
| testi esatti e confermati | @content-social | TOOL 1 |

Senza il kit di marca del cliente non si consegna: si anima con colori neutri e si scrive «colori da confermare».

---
*Manutenzione: ogni modello nuovo entra in galleria con il perché e i contenuti in cui è stato riusato; ogni animazione
bocciata lascia una riga qui. Gli esiti vanno in `memoria-squadra/motion-designer.md`.*
