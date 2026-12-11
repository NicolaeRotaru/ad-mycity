## Le regole di questa campagna (2026-12-11-duecento, onda 1 dei normali)

### In parole semplici
Questo foglio dice ai dieci riparatori cosa cambia in questa campagna rispetto alle regole generali.
Vale sopra il foglio generale, dove lo stringe. Per esempio: in quest'onda nessuno scrive migrazioni nuove.

### Cosa cambia per te
Niente: lo leggono le sessioni, in coda al foglio generale.

### Cosa devi fare
Niente: sono le tue scelte dell'11/12 mattina, scritte per chi ripara.

### Cosa non ho verificato
Che ogni riparatore le rispetti: lo controllano la guardia del ramo e il collaudo.

### Le regole

1. **Nessuna migrazione nuova in quest'onda.** La fascia di numeri «da 1000 a 1009» della scheda non si usa.
   Il sito oggi accetta nomi di migrazione fino a 999zz. Una sessione a parte sta preparando i nomi nuovi.
   Una voce che ha bisogno di una migrazione esce `non_fatto`. La sua `nota` comincia con «serve migrazione:».
   Dopo i due punti va lo SQL esatto. Così la voce non conta come tentativo fallito.
2. **Le prove comuni, firmate da Nicola l'11/12.** Una prova comune è una prova che usa anche file di altre
   sessioni. La firma sta in `eccezioni_firmate` dell'onda 1, nel piano. Puoi adattarla a due condizioni.
   La prima: la prova non diventa più debole, cioè nessun controllo tolto e niente `.skip`.
   La seconda: la prova torna rossa togliendo la correzione, cioè la prova rimessa regge.
   Prima di toccarla mandami il percorso con `send_message`, e intanto vai avanti con le altre voci.
   La prova la tiene la prima sessione che la chiede: due rami sulla stessa prova fanno rossa l'unione.
   Se ti rispondo «tienila tu», la adatti. Se non ti rispondo entro il lotto, la voce esce `serve_file_altrui`.
   In quel caso nella voce scrivi la diff esatta della prova.
3. **Niente ultracode.** La tua scheda è di soli minori. Ogni lotto lo ripara un subagente col modello piccolo
   (`model: "sonnet"`). Una voce che tocca davvero soldi, dati o permessi va in un lotto a parte, sul modello grande.
   Al massimo 6 subagenti in tutto. Mai lo strumento Workflow.
4. **Tetto di spesa: 35 $ di listino per la tua sessione.** Lo leggi a fine di ogni lotto, da `usage.cost_usd`
   di `get_session` senza id. Al 70% del tetto, cioè circa 25 $, chiudi il lotto in corso.
   Poi scrivi le voci rimaste `non_fatto`, con «tetto» nella nota.
   Infine consegni come al punto «Il controllo prima di dire finito».
5. **Mai l'id di un'altra voce nei messaggi di commit**, neanche come contesto: lo ferma `guardia-ramo`.
6. **L'armonia.** Se ripari un file che si vede, come una pagina o un componente, lo lasci un passo più in armonia.
   Solo nella parte che ripari, senza spostare niente. La regola sta in
   `../ad-mycity/.claude/skills/armonia/SKILL.md`, sezione «La linea per tutto il resto».
   Leggila solo se tocchi un file che si vede.
7. **Database vero, messa online, Stripe: mai, neanche in lettura.** Scrivilo nel mandato di ogni subagente.
8. **Il clone di `ad-mycity`.** Se il comando del foglio generale è rifiutato, prova `add_repo`.
   I campi sono owner `NicolaeRotaru`, repo `ad-mycity`, accesso `read`; poi rifai il clone.
   Se non va ancora, dimmelo subito con l'errore esatto e vai avanti.
   La prova rimessa e il controllo del referto li lancio io sul tuo ramo.

Un esempio della regola 1: la voce sulla regola della «gastronomia» che il database rifiuta, se servisse una
colonna nuova, uscirebbe `non_fatto` con «serve migrazione: alter table …» nella nota.
