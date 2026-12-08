---
data: 2026-12-08 15:34
oggetto: come riprende lo spot del Tropico una sessione nuova
---

# Riprendere lo spot del Tropico da una sessione nuova

**In parole semplici.** Lo spot dei lunedì di dicembre del Tropico è finito, ma vive in due posti diversi. La regia, la voce e i collaudi stanno nel deposito. Il video e le foto del cliente stavano solo nella cartella temporanea della sessione dell'8/12, che sparisce. Questa pagina dice come rifare il video in pochi minuti e cosa resta da fare.

**Cosa cambia per te.** Una sessione nuova riparte da qui senza rifare il lavoro. La copia del video che hai ricevuto nell'app l'8/12 è l'unica che resta.

**Cosa devi fare.** Scrivere «riprendi lo spot del Tropico» e dire cosa va rivisto. L'8/12 alle 15:32 hai scritto «va revisionato» senza dire cosa: la sessione nuova te lo chiede per prima cosa.

**Cosa non ho verificato.** Non ho provato a rifare il video da una sessione nuova. I passi qui sotto sono quelli usati l'8/12.

---

## Dettagli tecnici

### Dove sta ogni pezzo
- Giudizio di Nicola, 8/12 15:32: «il video è bellissimo e va oltre le mie aspettative, va revisionato». La revisione è rimandata perché il limite settimanale era all'1%.
- Card «Guarda lo spot del Tropico…» in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`: testo dell'annuncio, impostazioni, prerequisiti, domande del direttore.
- In questa cartella: `REGIA.md` e `copione-tropico1.json` (direttore creativo), `regia.json` (montaggio), `LEGGIMI.md`, `collaudi/` (due collaudi della v1, `ricontrollo-tecnico-v2.md`).
- Voce in uso: `consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/voce-tropico1-achird/fin3/` (LEGGIMI lì). Modello gemini-3.1-flash-tts-preview, frase 5 abbassata con rubberband pitch 0,78.
- Fatti del cliente: `registro-fatti.json` voce `clienti.tropico-lunedi-dicembre`; file cliente N8N `flussi/ad-studio/studio-canva/clienti/tropico-latino.json`.
- Motore: `creativi/spot/monta-spot.mjs` + `spot.html`; ricetta `.claude/skills/ciak/SKILL.md`.

### Cosa è andato perso con la scratchpad e come rifarlo
Le foto del cliente non entrano mai nel deposito. Si riscaricano dalla cartella Drive degli originali `1xmgA0OlhmuOOCFDF2qHC-l7Cg2DlZOZa` col flusso n8n `wiisVcwg30v9r46v` (come nella skill ciak):

| file | id Drive |
|---|---|
| _MG_0286.jpg | 1fNxEX_sQpcBMWEQ_uxStyF-dnjvj1orK |
| _MG_0399.jpg | 1999ZzNjZDo9SjIeTIcZoNekbDsLaMnJt |
| _MG_0405.jpg | 1cRchjGFaisoCDCP9iP3Ws9FzyvnSkwuo |
| _MG_0430.jpg | 1yyEauVNdS0LawBQ9ZRgEYvNksWoKV8RC |
| _MG_0437.jpg | 11enjyLx8wjjGmK3ml6dJp9WTATKyFIbs |
| _MG_0449.jpg | 16ubvu6Y63nVFN9KzLjwG-d7ZKwPhSz0H |

- `_MG_0286-intero.jpg` è la stessa 0286 all'originale 6000×4000: si chiede con `{interi:[id]}`.
- Il logo è `assets/img/logo-480.png` del sito del Tropico (indirizzo nel file cliente N8N), salvato come `logo.png`.
- Poi in `regia.json` si cambiano solo le due righe `"foto"` e `"logo"` in alto, che puntano alla scratchpad vecchia. Infine: `node creativi/spot/monta-spot.mjs regia.json --out <scratchpad>/tropico-lunedi-2.mp4` (circa 2 minuti).
- Controllo atteso: `controlla-reel.mjs --primo-taglio 2.5` verde, 25,23 s, −14,5 LUFS, picco vero −1,2 dBTP; `tagli-sulla-voce.py` 0 su 8.

### Cosa resta da fare
1. Chiedere a Nicola cosa vuole rivedere: il suo «va revisionato» non dice cosa.
2. La voce di «Alle sei e mezza», secondi 10,5-13,6: il tono è giusto, il timbro è più scuro (F3 −7%). Va sentita da Nicola. Se non va, si rifà la presa col modello 3.8 dopo le 9:40, accettandola solo con ogni salto ≤5 semitoni, e lavorando dal wav originale (l'8/12 la voce è stata compressa due volte).
3. Preferenze del ricontrollo, nessuna blocca:
   - la scheda scura compare vuota per 2 fotogrammi (4,57 e 8,07 s);
   - il «14» sta da solo a sinistra nella scheda larga (5,3-6,1 s);
   - la riga rossa della salsa si vede attraverso la scheda;
   - «Cafetería Taquería» nel logo del cartello non si legge sul telefono;
   - il picco vero ha solo 0,2 dB di margine.
4. Il muro del pappagallo, se lo si vuole più giallo: serve una vera correzione di colore in `spot.html` (🟡, il velo `caldo` non basta).
5. Prima di pubblicare (🔴): il sì del titolare, gli orari speciali su Google e sul sito (oggi «Lunedì chiuso»), l'etichetta AI di Meta, la spesa.
