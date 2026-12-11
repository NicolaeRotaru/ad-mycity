## Le regole di questa campagna (2026-12-11-duecento, onda 1 dei normali)

Valgono sopra il foglio qui sopra, dove lo stringono.

1. **Nessuna migrazione nuova in quest'onda.** La fascia «da 1000 a 1009» della scheda non si usa: il sito oggi
   accetta nomi fino a 999zz, e una sessione a parte sta preparando i nomi nuovi. Una voce che ha bisogno di una
   migrazione esce `non_fatto`, con la `nota` che comincia con «serve migrazione:» seguita dallo SQL esatto. Così
   non conta come tentativo fallito.
2. **Le prove comuni, firmate da Nicola l'11/12** (`eccezioni_firmate` dell'onda 1 nel piano). Puoi adattare una
   prova esistente che usa anche file di altre sessioni solo se la prova non diventa più debole (nessun controllo
   tolto, niente `.skip`) e torna rossa togliendo la correzione (prova rimessa). Prima di toccarla mandami il
   percorso con `send_message` e vai avanti con le altre voci: la prova la tiene la prima sessione che la chiede,
   perché due rami sulla stessa prova fanno rossa l'unione. Se ti rispondo «tienila tu» la adatti; se non ti
   rispondo entro il lotto, la voce esce `serve_file_altrui` con la diff esatta della prova.
3. **Niente ultracode.** La tua scheda è di soli minori: ogni lotto lo ripara un subagente col modello piccolo
   (`model: "sonnet"`). Se scopri che una voce tocca davvero soldi, dati o permessi, va in un lotto a parte sul
   modello grande. Al massimo 6 subagenti in tutto, mai lo strumento Workflow.
4. **Tetto di spesa: 35 $ di listino** (`usage.cost_usd` di `get_session` senza id), letto a fine di ogni lotto.
   Al 70% (circa 25 $) chiudi il lotto in corso, scrivi le voci rimaste `non_fatto` con «tetto» nella nota, e
   consegni come al punto «Il controllo prima di dire finito».
5. **Mai l'id di un'altra voce nei messaggi di commit**, neanche come contesto: lo ferma `guardia-ramo`.
6. **L'armonia.** Se ripari un file che si vede (una pagina, un componente), lo lasci un passo più in armonia,
   solo nella parte che ripari e senza spostare niente. La regola sta in
   `../ad-mycity/.claude/skills/armonia/SKILL.md`, sezione «La linea per tutto il resto»: leggila solo se tocchi
   un file che si vede.
7. **Database vero, messa online, Stripe: mai, neanche in lettura.** Scrivilo nel mandato di ogni subagente.
8. **Il clone di `ad-mycity`.** Se il comando del foglio è rifiutato, prova `add_repo` con owner `NicolaeRotaru`,
   repo `ad-mycity`, accesso `read`, poi il clone. Se non va ancora, dimmelo subito con l'errore esatto e vai
   avanti: la prova rimessa e il controllo del referto li lancio io sul tuo ramo.
