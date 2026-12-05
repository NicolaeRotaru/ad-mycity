---
data: 2026-12-05 01:20
oggetto: ricollaudo delle riparazioni R1-R8 del quarto collaudo (lancia.mjs, scheda/esegui.py, scheda/avvia.sh, scheda/ponte.py, scheda/lancio.sh, test/mutanti-lancia.mjs, .gitignore)
collaudatore: qa (chi ha costruito non collauda)
codice collaudato: commit 0da75f21e sul ramo claude/compassionate-noether-60njcb (lancia.mjs sha256 84cfde12ea8b…, esegui.py 28cf3c4868f7…, ponte.py 144f186adb9a…)
copia delle prove: /tmp/claude-0/s/918036872645/scratchpad/collaudo-4/ e /tmp/claude-0/s/918036872645/scratchpad/collaudo-5/ (nel deposito solo questo referto e una riga nel quaderno qa)
verdetto: lancio vero sì, col lavoro rigenerato, tetto di 2,9 $, credito minimo di 19 $, prezzo massimo di 0,7 $ all'ora, i primi 10 minuti guardati e la sveglia a 4 ore e 15 dal noleggio
---

# Ricollaudo delle riparazioni (5/12)

> **In breve.** Gli otto difetti del quarto collaudo sono chiusi: li ho riprovati con prove mie.
> Il lancio vero si può fare con un tetto di 2,9 $, schede fino a 0,7 $ all'ora e la sveglia 4 ore e 15 dopo il noleggio.

## In parole semplici

Ieri sera avevo trovato otto difetti nel programma che noleggia la scheda video su vast.ai e la distrugge alla fine.
Il più grave era il guardiano, il programmino che vive sulla scheda e la distrugge quando i soldi del tetto finiscono.
Credeva di aver distrutto la scheda, ma la scheda restava accesa e continuava a costare.

Il tecnico dice di averli riparati tutti e otto. Li ho riprovati uno per uno con le mie prove, non con le sue.
Tutti e otto risultano chiusi.

Il guardiano adesso non si lascia ingannare. Ho messo davanti al guardiano vero un vast.ai finto che registra ogni chiamata.
Il finto ha risposto in dieci modi diversi: rifiuto, errore, pagina web, attesa infinita, risposta vuota.
Il guardiano dice «distrutta» solo quando vast.ai risponde davvero di sì. Per esempio, a un «no, permesso negato» riprova ogni 20 secondi invece di spegnersi.

Ho trovato tre cose nuove, nessuna bloccante:

- **La risposta «non esiste», cioè il codice di errore `404`.** Se vast.ai risponde così mentre la scheda è accesa, guardiano e ponte la credono già distrutta. Stanotte la stessa chiamata ha distrutto davvero la scheda della prova pagata, quindi oggi non succede.
- **La lettura della scheda accesa non è mai stata provata sul vast.ai vero.** Nella prova pagata il programma è stato ucciso 8 secondi dopo il noleggio, prima della prima lettura. Se quella lettura torna vuota, il programma aspetta 25 minuti in silenzio e poi distrugge la scheda: si perdono circa 0,28 $ e il lancio, senza sforare.
- **La distruzione fatta dal programma sul computer non controlla la risposta di vast.ai.** La rete sotto c'è: il controllo finale dell'elenco lo scopre e lo dice, e il guardiano resta acceso.

Sui soldi, con `--tetto 2.9` e una scheda come quella di stanotte (RTX 5090 a 0,656 $ all'ora):

- il programma si ferma a 2,70 $, 4 ore e 6 minuti dopo il noleggio;
- il guardiano distrugge a 2,90 $, 4 ore e 25 minuti dopo il noleggio;
- nel caso peggiore con un guasto solo si arriva a 2,90 $ più meno di un centesimo di traffico. Dei 3 $ firmati ne restano 2,906, quindi il tetto regge.

## Cosa cambia per te

Il lancio vero si può fare. Il tetto da 2,9 $ regge in ogni caso, salvo uno: programma, ponte e guardiano morti tutti e tre insieme.
Per quel caso la sveglia alla quarta ora basta, a una condizione.
La scheda deve costare al massimo 0,72 $ all'ora. A quel prezzo, dopo 4 ore, la spesa resta sotto i 2,906 $ rimasti.
Per questo consiglio `--max-prezzo 0.7`. Stanotte alle 01:11 c'erano 20 schede adatte sotto quel prezzo, e la scelta era la stessa RTX 5090 da 0,656 $.

L'ora migliore per la sveglia è 4 ore e 15 minuti dopo il noleggio. A quell'ora il programma si è già fermato da solo, alle 4h06. Il guardiano invece non è ancora scattato: scatta alle 4h25.
Se a quell'ora la macchina è ancora nell'elenco di vast.ai, qualcosa si è rotto: va distrutta senza pensarci.

## Cosa devi fare

- **Rigenerare il lavoro.** Il programma ora rifiuta una copia vecchia degli script:
  `node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 2.9 --cartella lavori/lancio-accesa`
- **Lanciare** con `--tetto 2.9 --credito-minimo 19 --max-prezzo 0.7 --via` (il comando intero è sotto, nei dettagli).
- **Guardare i primi 10 minuti del registro.** Dopo la riga «Noleggiata» deve arrivare la riga «Accesa in … s» entro 10 minuti. Se non arriva, ferma il programma con `kill -TERM` sul suo numero di processo: distrugge la macchina, e la perdita resta sotto 0,11 $.
- **Mettere la sveglia** all'ora della riga «Noleggiata» più 4 ore e 15 minuti. Prima controlla il prezzo nella riga «PREZZO VERO». Se supera 0,72 $ all'ora, la sveglia va prima: ora del noleggio più (2,80 − traffico) diviso il prezzo. A 1 $ all'ora fa 2 ore e 48 minuti.
- **Se il primo lancio fallisce**, il secondo non può ripartire con `--tetto 2.9`. Togli prima la spesa del primo dai 2,906 $ rimasti.
- **Facoltativo ma consigliato:** se il tecnico ha 10 minuti prima del lancio, ripari le due cose nuove più pesanti (la risposta 404 e la lettura della scheda). Basta un mio controllo corto, non un collaudo intero.

## Cosa non ho verificato

- **Niente su vast.ai vero, salvo credito e offerte.** Alle 01:11 ho letto il credito, 22,56 $, e le offerte. Non ho noleggiato niente.
- **La lettura di una scheda accesa** (`GET /api/v0/instances/<id>/`) non l'ho potuta provare. Che serva `owner=me` lo deduco dal programma ufficiale vastai 1.13.0, che lo mette sempre. Confidenza 50%.
- **Quando vast.ai dà il «non esiste»** non lo so: da qui non l'ho mai visto dal vero.
- **La documentazione di vast.ai** non era raggiungibile da qui (docs.vast.ai bloccato dalla rete della sessione).
- **Le prove intere del tecnico**: ho fatto girare le due che toccano il lancio, 116 su 116 verdi. Le altre, fino alle 246 dichiarate, non le ho rifatte.
- **Il tempo accelerato**: nelle prove sui soldi il tempo corre 360 volte più veloce. Lo scarto che vedo (fermata a 2,80 invece di 2,70) viene da lì. Nel tempo vero lo stimo in centesimi, ma non l'ho misurato.

---

## Dettagli tecnici

### Verdetti R1-R8

| Voce | Verdetto | Prova mia |
|---|---|---|
| R1 guardiano «Aborted.» | **chiuso** | Guardiano vero (`esegui.py --guardiano`, client urllib) contro `collaudo-5/srv-vast.py`, che registra ogni chiamata. 10 modi: `ok` riuscita; `falso` (200 success:false), `401`, `500`, `302`, `html`, `lista` (`[true]`), `stringa` (`"success"`), `lento` (45 s) riprovano tutti. `404` dà «riuscita (già sparita)»: vedi N1. Chiamata registrata: `DELETE /api/v0/instances/<id>/`, `Bearer <chiave dell'istanza>`. 6 mutanti miei (ogni 200 accettato, GET al posto di DELETE, ogni errore HTTP accettato, URL sbagliato, senza chiave, esce comunque): uccisi tutti dalle prove del tecnico |
| R2 guardiano prima del programma | **chiuso** | Montaggio: `acceso_alle` = ora del noleggio (00:42:33), `pagato_s` 14650 = (2,9 − 0,2023) / 0,6629 × 3600. Il guardiano scatta 18,1 minuti dopo la fermata del programma. Sulla scheda di stanotte lo scarto è 18,3 minuti (4h06 contro 4h25) |
| R3 scarico senza scadenza | **chiuso** | P11 (ogni file dello scarico non arriva) col tempo 360 volte più veloce: fermata a 2,80 $ con 13 righe «non riesco a scaricare», prima era 4,43 $. P12 a 2,80 $. P13: «l'ha distrutta il guardiano… niente scheda scartata». Con il tempo 1800 volte più veloce si ferma a 3,00 $: è un effetto dell'accelerazione (un giro di 1 s vale 0,235 $), non del programma |
| R4 chiave unica e «a mano» | **chiuso** | Montaggio `a-mano`: «LA SCHEDA DICE «a-mano: …»… Non vado avanti», distruzione dopo 28 s. Montaggio `guardiano-rotto` (il finto risponde success:false al guardiano): il guardiano riprova ogni secondo, il sensore del programma scatta («DOVEVA GIÀ AVER DISTRUTTO … MA LA SCHEDA RISPONDE ANCORA») e il programma distrugge. La chiave dell'istanza distrugge davvero (prova pagata, 00:10:06) |
| R5 ponte e 200 | **chiuso** | `ponte.py` vero contro il finto in modo `falso`, silenzio 1 s, traccia resa impossibile (al suo posto una cartella). In 9,5 s: 8 DELETE, nessuno preso per buono. Scrive «traccia non scritta: Is a directory» e il filo di guardia riparte col giro successivo |
| R6 testi sul margine | **chiuso** | Una costante sola, `MARGINE_GUARDIANO_S = 0`; `avvia.sh`, `lancio.sh`, `esegui.py` e `LEGGIMI.md` dicono tutti «al tetto esatto». Resta un testo vecchio di altro tipo: N4 |
| R7 programma e scheda contano diverso | **chiuso** | Con traffico vero 0,1556 $ e tetto 2,9: `esegui.py --solo-controlli` e `controllaMinuti` di `lib/conto.mjs` danno gli stessi minuti a ogni prezzo (1,1 $/h: 134,69; 1,2: 122,22). Dicono no insieme da 1,22 $/h in su |
| R8 orfani, registro, .gitignore | **chiuso** | Mutanti EPIPE e SIGHUP (3 su 3 uccisi) e poi le 116 prove: nessun processo orfano dopo. Il mutante EPIPE ha scritto un registro fermo a 50.000.310 byte, prima erano 17,6 GB. `git check-ignore` copre `.lancia.blocco*` e `lancio-*.log`, nessuno dei due è nel deposito. Resta N5 |

### Le riparazioni hanno rotto qualcosa? Il montaggio della catena intera

Catena vera (`lancia.mjs` → onstart → `ponte.py` → `avvia.sh` → guardiano → `esegui.py` → sonda) su codice 0da75f21e, ComfyUI finto e vast.ai finto. Onstart di 3686 caratteri su 4000.

| Modo | Risultato |
|---|---|
| normale | uscita 1 (il lavoro finto finisce i minuti: atteso) in 102 s, 32 file scaricati, una DELETE del programma, «Nessuna macchina rimasta accesa» |
| guardiano | prima la DELETE del guardiano (urllib, chiave dell'istanza), poi quella del programma; «La macchina 999 non esiste più», uscita 3 in 40 s |
| guardiano-rotto | vedi R4: il programma distrugge da sé, «Distrutta (999)», uscita 3 in 42 s |
| silenzio | programma ucciso con `kill -9` dopo 15 s; arriva la DELETE del ponte e compare `spento-per-silenzio.txt`; il lancio dopo trova il blocco del morto e distrugge per prima cosa |
| a-mano | vedi R4, uscita 3 in 28 s |

Nessuna regressione. Prove del tecnico: `node --test test/lancia.test.mjs test/scheda.test.mjs` dà 116 su 116 verdi in 206 s, senza orfani dopo.

### I soldi con `--tetto 2.9`

Scheda tipo di stanotte, preventivo in sola lettura delle 01:11: RTX 5090, offerta 53787178, Florida, 0,656 $/h col disco da 110 GB, traffico 0,0001 $/GB su ~78 GB (0,008 $). Preventivo del lavoro 1,38 $ in circa 126 minuti. Seconda scelta: RTX 5090 a 0,671 $/h.

| Momento (dal noleggio) | Spesa |
|---|---|
| fine normale del lavoro, circa 2h05 | ~1,38 $ |
| il programma si ferma (tetto − 0,2 $) | 2,70 $ a 4h06 |
| sveglia consigliata | 2,80 $ a 4h15 |
| il guardiano distrugge | 2,90 $ a 4h25 |

Casi peggiori:

- **Programma vivo, rete che si blocca ogni volta.** Al massimo circa 13 minuti ciechi per giro, quindi 2,84-2,87 $. Comunque il guardiano chiude a 2,90.
- **Programma morto.** Il ponte distrugge dopo 20 minuti di silenzio. Se muore anche il ponte, il guardiano chiude a 2,90 $. Il traffico che il guardiano non conta (immagine, caricamenti) vale meno di un millesimo a 0,0001 $/GB. Su una scheda con traffico caro (0,0026 $/GB) sarebbe circa 0,016 $: si sfora di un centesimo.
- **Programma, ponte e guardiano morti insieme.** La sveglia. Dopo 4 ore la spesa è 0,008 + 4 × prezzo. Resta sotto 2,906 $ solo se il prezzo è al massimo 0,7246 $/h.

Perché `--max-prezzo 0.7` e non 1: con 1 il programma può scegliere schede fino a circa 1,25 $/h. A quel prezzo il tetto finisce a 2h14 e la sveglia della quarta ora arriva tardi. Con 0,7 la sveglia fissa a 4h15 vale quasi sempre. Attenzione: il programma tollera un prezzo vero fino a 1,25 volte il massimo (riga 502), cioè 0,875 $/h. Per questo la riga «PREZZO VERO» va letta prima di fissare la sveglia.

Sveglia per prezzo, formula `(2,80 − traffico) / prezzo`: 0,656 $/h → 4h15; 0,7 → 3h59; 0,875 → 3h11; 1,0 → 2h48; 1,25 → 2h14.

### Le cose nuove

| Voce | Gravità | Cosa succede | Riparazione proposta |
|---|---|---|---|
| N1 | grave, latente (non bloccante oggi) | Guardiano (`distruggi_istanza`, esegui.py) e ponte (`distruggi`, ponte.py) prendono un 404 per «già sparita» e smettono. Con un id sbagliato o un indirizzo spostato da vast.ai, la scheda resta accesa e tutti e tre la credono morta. Riprodotto col finto in modo `404`. Non lo chiamo bloccante perché stanotte, alle 00:10:06, lo stesso indirizzo con lo stesso id e la stessa chiave ha distrutto davvero | Sulla scheda un 404 non significa mai «sparita»: se il guardiano gira, il contenitore esiste. Trattare il 404 come un fallimento e riprovare, poi l'ultima difesa. Due righe in ciascun file, più rovesciare la prova «404 contato come distrutto» in `scheda.test.mjs` |
| N2 | minore | `distruggiId` in lancia.mjs (riga 307) usa `vast()`, che restituisce qualunque 200. Un `{"success": false}` viene scritto «Distrutta». Letto nel codice, non provato. La rete sotto: `chiusuraVera` rilegge l'elenco v1, riprova, scrive «restano N macchine accese» ed esce con 4. Il guardiano resta acceso | Stessa regola di guardiano e ponte: riuscita solo con `success === true` o 404, altrimenti riprova |
| N3 | grave per il lancio, non per i soldi | lancia.mjs legge la singola scheda con `GET /instances/${id}/` su v0 senza `owner=me` (righe 486 e 534). Il programma ufficiale vastai 1.13.0 mette sempre `owner=me` (`vastai/api/instances.py`, `show_instance`). L'elenco v0 stanotte tornava vuoto con una macchina accesa. Mai provato dal vero: nella prova pagata il programma è morto 8 s dopo il noleggio, prima della prima lettura a 15 s. Se torna vuoto, il giro d'attesa (riga 482-491) non scrive niente per 25 minuti, segna fra le scartate una scheda sana e la distrugge. Perdita circa 0,28 $, nessuno sforamento | Aggiungere `?owner=me` alle due letture, come fa vastai; oppure leggere la scheda dall'elenco v1 filtrando per id. Scrivere nel registro lo stato letto ogni 2 minuti durante l'attesa |
| N4 | minore | `genera.mjs prepara` scrive ancora che il guardiano usa `vastai destroy instance` (riga 263) e consiglia lo spegnimento a mano senza `-y` (riga 265). Il commento di lancia.mjs alla riga 216 parla ancora di «3 $, non 3,13» | Allineare: «DELETE diretta con la chiave dell'istanza»; aggiungere `-y` al comando a mano |
| N5 | minore | `mutanti-lancia.mjs` lascia in TMPDIR la cartella del mutante EPIPE, con un registro da 50 MB | `rmSync` della cartella nel `finally` del mutante |
| N6 | minore (rischio nelle prove) | `ponte.py` fa `kill -TERM 1` senza modo di cambiarlo. Qui è innocuo: il processo 1 è l'inizio dello spazio dei processi e non ha un gestore per SIGTERM, quindi il segnale si perde. In un contenitore con tini o dumb-init fermerebbe il contenitore delle prove | Variabile d'ambiente per l'ultima difesa del ponte, come `--ultima-difesa` del guardiano |

### Il comando del lancio

```
cd creativi/generatore
node genera.mjs prepara piani/lancio-piacenza-accesa.json --tetto 2.9 --cartella lavori/lancio-accesa
NODE_USE_ENV_PROXY=1 setsid nohup node lancia.mjs lavori/lancio-accesa --tetto 2.9 --credito-minimo 19 --max-prezzo 0.7 --via > lancio-accesa.log 2>&1 < /dev/null &
```

Poi: riga «Accesa in» entro 10 minuti dalla riga «Noleggiata», altrimenti `kill -TERM <pid di lancia.mjs>`. Sveglia a «Noleggiata» + 4h15, oppure prima secondo la formula se il prezzo vero supera 0,72 $/h. Alla sveglia: `GET /api/v1/instances/`; se la macchina c'è, va distrutta.

### Come ho provato

- Copia del codice di 0da75f21e da `git ls-files` in `collaudo-4/gen`; lavoro rigenerato lì con tetto 2,9. Montaggio su `collaudo-4/gen-mont`, con i percorsi `/work` spostati in una cartella temporanea e ComfyUI finto.
- `collaudo-4/montaggio5.mjs`: cinque modi, tempo vero (la regola dei 30 minuti di silenzio è scalata, la sonda scrive ogni 15 s veri).
- `collaudo-4/prove4.mjs` e `prove4-lento.mjs`: P11, P12, P13 col tempo accelerato 1800 e 360 volte.
- `collaudo-5/srv-vast.py` (vast.ai finto che registra), `collaudo-5/mutanti-r1.sh` (6 mutanti su guardiano e ponte).
- Preventivo in sola lettura: `node lancia.mjs lavori/lancio-accesa --tetto 2.9 --credito-minimo 19 --max-prezzo 0.7`, senza `--via`.
- Dopo ogni prova: `ps` su ponte, esegui, sonda, ComfyUI finto, lancia. Nessun processo rimasto. Non ho toccato `creativi/generatore/.lancia.blocco.morto-prova020` né `lavori/lancio-accesa/` del deposito.
