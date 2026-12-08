---
data: 2026-12-08 01:46
cliente: El Tropico Latino
oggetto: spot sponsorizzato, aperti i lunedì di dicembre
---

# Spot del Tropico: aperti i lunedì di dicembre

**In parole semplici.** È uno spot verticale di 25 secondi per Instagram e Facebook. Dice che il Tropico, di solito chiuso il lunedì, a dicembre apre anche lunedì 14, 21 e 28, dalle 18:30 alle 23:00, e che si prenota su WhatsApp. È fatto allo stesso livello degli spot di MyCity «Piacenza resta accesa»: foto vere del locale che si muovono piano, voce maschile calda, scritte che entrano con le parole, cartello finale col numero.

**Cosa cambia per te.** Lo spot è pronto da guardare. Non è pubblicato e non c'è nessuna spesa: pubblicare sulle pagine del Tropico e pagare la pubblicità aspettano la tua firma e il sì del titolare.

**Cosa devi fare.** Guardarlo, e dire «ok» o la cosa che non ti suona. La card con tutto quello che serve per farlo uscire è in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

**Cosa non ho verificato.** La voce viene da un modello di Google più vecchio di quello degli spot di MyCity, perché la quota gratuita del giorno era finita. Una frase, «Alle sei e mezza si accendono i fornelli» (secondi 10,5-13,6), è stata abbassata di tono: ora il tono è giusto, ma il colore è un po' più scuro e nessuno l'ha ancora sentita con le orecchie. Il video non contiene le foto nel deposito: le foto sono del cliente e restano fuori.

---

## Dettagli tecnici

- Il fatto: `registro-fatti.json`, id `clienti.tropico-lunedi-dicembre` (Nicola, 8/12 00:3x).
- `copione-tropico1.json` e `REGIA.md`: copione e regia del direttore creativo (8/12 00:52-00:55).
- `regia.json`: la regia del montaggio per `creativi/spot/monta-spot.mjs`. Rifare il video: `node /home/user/ad-mycity/creativi/spot/monta-spot.mjs regia.json --out <spot.mp4>`, circa 2 minuti.
- La voce: `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/voce-tropico1-achird/` (LEGGIMI lì), stile `tropico1` in `voce-gemini.mjs`, copione `copione-tropico1-P1.json`.
- Le foto: 7 scatti del fotografo dentro il locale (cartella Drive degli originali `1xmgA0OlhmuOOCFDF2qHC-l7Cg2DlZOZa`), scaricati col flusso n8n `wiisVcwg30v9r46v` nella scratchpad. `_MG_0286-intero.jpg` è `_MG_0286.jpg` all'originale 6000×4000, per lo zoom stretto sul pappagallo.
- La musica: `creativi/studio-social/musica-vera/natalizio.mp3` dall'inizio, 8 dB più bassa fino ad «apriamo», poi 10 dB sotto la voce, altri 3 dB sotto la chiamata.
- Il video e il registro dei tagli stanno nella scratchpad della sessione: `/tmp/claude-0/s/797654221231/scratchpad/tropico/spot2/tropico-lunedi-2.mp4` (la versione 1 in `spot1/`). Non vanno nel deposito, perché contengono le foto del cliente.
- Controlli della versione 2: `controlla-reel.mjs --primo-taglio 2.5` verde (25,23 s, prima inquadratura 2,43 s, mediana 2,77 s, −14,5 LUFS, picco vero −1,2 dBTP); `tagli-sulla-voce.py` 0 tagli su 8 sulla voce; scritte bianche fino a 1243 px.
- Collaudi in `collaudi/`: `collaudo-tecnico-v1.md` e `giudizio-video-v1.md` sulla versione 1 (tutti e due «pronto con riserve»), `ricontrollo-tecnico-v2.md` sulla versione 2 («pronto con riserve», 8 correzioni su 10 reggono). Dopo il ricontrollo: scritta «3 sere in più» a `top` 995 (era 1010), tolto `caldo` dal pappagallo perché non cambiava il colore.
