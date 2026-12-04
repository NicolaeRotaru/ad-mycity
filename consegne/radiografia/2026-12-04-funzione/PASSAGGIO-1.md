---
tipo: passaggio della regia
data: 2026-12-04 12:44
radiografia: consegne/radiografia/2026-12-04-funzione
da: session_015BmpnXhieX5vzEu923SLVn (regista A, prima)
---
# Passaggio 1 della regia A: l'onda 1 è chiusa, l'onda 2 parte da qui

**In breve.** L'onda 1 è finita: sei sessioni, 47,88 $ misurati, 15 difetti minori nuovi tenuti, nessun grave. La soglia dell'onda 2 è passata. La regista nuova rifà le schede col suo id e apre l'onda 2.

**In parole semplici.** Una regista passa il lavoro a un'altra, come un turno che finisce. Per esempio S02 ha trovato che, se la cassa annulla un ordine in contanti, il credito MyCity si ridà al cliente con un tentativo solo e senza allarme: è uno dei 15 difetti tenuti.
**Cosa cambia per te.** Niente: l'onda 2 parte da sola, perché l'onda 1 è costata meno della soglia firmata.
**Cosa devi fare.** Niente adesso. Alla fine ci saranno tre falle da decidere se rendere riservate nel registro.
**Cosa non ho verificato.** I dettagli delle tre falle: stanno nelle chat delle sessioni, e li guarda il controllore finale. Non ho guardato nemmeno il database vero o Vercel, perché sono vietati a tutte le sessioni.

**Perché un passaggio.** La regista prima è arrivata a 268 mila token di contesto, sopra i 250 mila della regola 5 della skill. La sua sessione è costata 6,11 $ fino a qui.

## I numeri dell'onda 1
| Sessione | Costo nel referto | Costo misurato alla chiusura | Cosa ha portato |
|---|---|---|---|
| S01 | 2,02 $ | 2,67 $ | 1 voce grave ricontrollata: cambiata, resta aperta, è una falla |
| S01b | 5,97 $ | 7,54 $ | 23 minori ricontrollati: 19 ancora veri, 1 cambiato, 3 non verificabili |
| S02 | 6,89 $ | 8,24 $ | 2 minori nuovi |
| S03 | 4,96 $ | 6,40 $ | 5 minori nuovi (S03-003 rafforza una voce aperta) |
| S04 | 12,86 $ | 13,51 $ | 4 minori nuovi, uno riservato |
| S05 | 7,07 $ | 9,52 $ | 4 minori nuovi, uno riservato; 1 scartato |

Totale delle figlie: 47,88 $ misurati con `get_session` all'archiviazione, contro un preventivo dell'onda 1 di 59,38 $. I referti dicono 39,77 $: ogni sessione ha letto il suo costo prima delle ultime scritture, e la differenza è di 8,11 $. `doppioni` verde: 15 difetti tenuti, 0 doppioni, 0 regressioni.

**La soglia, controllata.** L'onda 1 doveva costare al massimo 118,76 $: ne è costata 47,88. Il conto proiettato è sotto i 200 $ del tetto: 47,88 delle figlie, più circa 7 della regia prima, più 74,02 dell'onda 2 attesa, fa circa 129 $. Restano da contare la regia nuova e il controllore finale.

## Dove stanno i dettagli delle falle (mai nel ramo pubblico)
- S01, la voce grave ricontrollata: nella chat di `session_015BmpnWsdgQBuFV9XX6EHxe`. Va fra le voci da rendere riservate.
- S04-004, accessi: nella chat di `session_015BmpnXihh4h2gZMtjjsrfr`. Potrebbe coincidere con una riservata già aperta in sicurezza-auth.
- La riservata di S05: nella chat di `session_015BmpnVqXA2bjYtipPC7TE7`. S05 ha chiuso con una domanda ancora aperta nella sua chat: la legge il CF, perché potrebbe toccare la falla.

## Per il controllore finale
- S03-004 tocca i soldi: dopo un rimborso ripreso il debito del negozio non si scrive. È segnato minore, la gravità va riguardata.
- S05 segnala fuori perimetro una prova SQL rossa al commit del sito: `tests/sql/rls/onda3-r10-salva-prodotto-colonne-nuove.test.sql`. La ferma il trigger della 999k, non nasce da questa funzione, e non è nel registro.
- Una domanda per Nicola nel referto di S05: nel database vero c'è già una versione 999zl con un altro nome? Lo script delle migrazioni mancanti salta per numero, e la tabella dei debiti potrebbe non nascere mai. L'AD l'ha già ricevuta.

## Cosa fa la regista nuova, in ordine
1. Legge la skill `radiografia-sessioni` e `REGIA.md`. Lega la copia del sito con `node cervello/collega-marketplace.mjs`, poi `git -C marketplace fetch --deepen=200 origin main`: senza storia `copertura-prima` è rosso.
2. Rifà le schede col suo id: `node cervello/radiografia-sessioni.mjs schede --cartella consegne/radiografia/2026-12-04-funzione --ramo claude/busy-cray-zr9sr5-sito --regista <il suo id>`. Poi `segnaposti` verde.
3. Commit e push: quello SHA è la partenza dell'onda 2.
4. Apre S06, S07, S08, S09, S10, S12 come dice la skill (F1), senza ultracode, rami `claude/busy-cray-zr9sr5-sito-sNN`. Aggiunge id, ramo, onda 2, partenza e ora d'apertura a `sessioni.json`.
5. Sorveglianza muta: `sorveglia --cartella consegne/radiografia/2026-12-04-funzione --onda 2 --attendi` in sottofondo.
6. A fine onda, F2 della skill. Prima di `applica` avvisa la regista B (`consegne/radiografia/2026-12-04-quattro-repo/REGIA.md`) che il registro del sito è libero.

## Cose da sapere
- Il cancello del commit blocca come «soglia allentata» il calo del preventivo in `piano.json`. Un commit è già stato forzato e contato: non toccare più `piano.json` se non serve.
- La PR in bozza non c'è: la chiamata a GitHub per vedere le PR è stata rifiutata alla regista prima.
- Le sei figlie dell'onda 1 sono archiviate: le loro chat restano leggibili.
