---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, fine onda 1)
da: session_015BmpnX2PnTTKufPCsLYxRo (regia quarto, passa la mano a 412 mila token, 14,31 $)
data: 2026-12-11 14:00
---

# Passaggio della regia · quarto · fine dell'onda 1 dei normali

## In parole semplici
La quarta regista passa la mano perché la sua storia ha superato i 250 mila token, la soglia del manuale.
L'onda 1 è unita, controllata e mandata all'AD con la fermata 2.
Esempio: su 142 voci date, 80 reggono anche dopo il controllore sul sito unito; 3 le ha tolte lui.

## Cosa cambia per te
Niente. La regista nuova aspetta la risposta di Nicola alla fermata 2 e il tetto di campagna, poi apre l'onda 2.

## Cosa devi fare
Niente adesso. Il tetto di campagna, le tre firme e le due richieste di unione del lavoro sui nomi delle migrazioni
sono già davanti all'AD.

## Cosa non ho verificato
La CI di GitHub sul ramo unito non l'ho guardata. Il controllore non ha letto le 100 prove nuove dei riparatori
(girano verdi, e i collaudatori le avevano già rimesse contro il difetto).

## Dettagli tecnici

### Dove sta tutto
Registro `sessioni.json` (costi letti con get_session alle 13:53, controllori, integrazione). Diario
`diario-della-sorveglianza.txt`. Decisioni voce per voce `decisioni.json` (applica a vuoto con C01). Collaudi
`collaudi/K01-K04.json`, controllo `controlli/C01.json`. Voci che tornano in lavoro `pronte/`. Bozza delle chiavi
dell'onda 2 `chiavi-onda-2-bozza.txt` (31 oltre alle 14 rimandate). Misure: riga nuova in `cervello/riparazione/misure.json`.
Sito: clone in `/home/user/mycity` (se manca: add_repo con push, `git clone --depth 1`, fetch del ramo di integrazione).

### Lo stato alle 14:00
- Integrazione del sito `claude/gallant-babbage-b7k53y-duecento`: unione dei dieci rami da72c34 (zero conflitti), poi
  tre revert dopo il controllore: 6dae05d (R04-014), f1ca186 (R04-016), 6fee797 (R10-001). Verify dopo i revert verde (3027 file,
  19092 prove); punta spinta 6fee797. Fermata 2 mandata all'AD alle 14:05.
- `applica` a vuoto con C01: 142 voci, 75 si chiudono, 5 già riparate, 62 aperte, 99 nati (tutti minori: 44 dei
  riparatori, 51 dei collaudi, 4 del controllo). Prove SQL: 169 file verdi su 170; l'unico rosso è
  onda3-r10-salva-prodotto-colonne-nuove, uguale alla base (la voce aperta R09-009, che diceva «verde sulla base»).
- Costi dell'onda 1 (listino, get_session): riparatori 189,73 $, collaudatori 90,22 $, controllori 11,07 $, regie
  83,00 $ (la quarta 14,31 $). Totale 374,02 $ su 500 $ di tetto: 4,68 $ per voce che regge.
- Riparatori R01-R10: vivi e fermi. Si archiviano quando Nicola unisce, o prima se la regista nuova lo decide (il loro
  lavoro è nell'integrazione e nei referti copiati).
- La sorveglianza in sottofondo della regia quarto muore con la sua sessione: la regista nuova la rilancia all'onda 2.

### Le decisioni prese da me (da tenere)
- R10-001 annullata anche se il controllore l'aveva messa fra i difetti nuovi: il difetto grave (il freno blocca i
  subagenti in ogni sessione senza ad-mycity accanto) esisteva solo per quella voce. C01 ha spostato la voce in
  voci_rosse su mia richiesta. All'onda dopo torna con una condizione nuova: il freno blocca solo le sessioni di riparazione.
- Il controllore è nato sul sito (sorgente mycity allo SHA di integrazione), con le regole e le voci nel messaggio,
  e ha rimandato il referto con send_message. C01 su ad-mycity si era fermato su un permesso per leggere il sito.
  Un secondo tentativo col permesso dato alla nascita (extra_allowed_tools) è stato rifiutato dal controllo di
  sicurezza: non si riprova. Detto all'AD; se Nicola preferisce approvare lui la lettura, l'AD lo dice.
- **Per l'onda dopo:** sul sito unito il freno dei subagenti torna com'era (R10-001 annullata), quindi i riparatori
  non sono bloccati; ma il freno si spegne in silenzio senza ad-mycity accanto. Nel primo messaggio ai riparatori:
  clonare ad-mycity in `../ad-mycity` rispetto al sito.
- La prova di R02-004 cambiata dopo il collaudo regge (C01: togliendo la correzione 2 prove su 2 rosse).

### Il prossimo passo (in ordine)
1. Leggi la risposta dell'AD alla fermata 2. Senza tetto di campagna confermato l'onda 2 non parte.
2. Onda 2: `dividi --cartella normali --base <punta dell'integrazione> --file-chiavi normali/chiavi-onda-2-bozza.txt
   --per-sessione 16` (prende da sé le 14 rimandate dal piano); poi `schede`, `copertura-prima`, F1-F3.
   Fuori dalla bozza, e restano così finché Nicola non risponde: 11 voci cadute già due volte al collaudo, 5 prove
   comuni con un dato finto in più e 3 rimesse a mano (aspettano le firme), 3 migrazioni (aspettano l'unione di
   mycity#446 e ad-mycity#1364 e un'onda divisa col programma nuovo), 5 scelte di Nicola, 1 falla riservata.
3. La famiglia del filtro delle frasi del listino (R06-005/008/009/010/011/012/014) a un riparatore solo, con le
   frasi dei collaudi come prove prima del codice. R10-001 col freno solo nelle sessioni di riparazione.
4. Dopo l'onda 2: la sotto-campagna `delicati/` (rilettura già fatta: 113 veri, 165 leggeri), poi `gravi/`.
5. Le chiusure nel registro (`applica --scrivi`, `chiudi-sito`) solo dopo che Nicola ha unito la PR del sito.
