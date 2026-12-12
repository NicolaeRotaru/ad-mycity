---
data: 2026-12-12 01:15
chi: AD
stato: aspetta la firma di Nicola
---

# La guardia che annota le chiamate, anche nelle sessioni con più progetti

## In parole semplici

Questa pagina serve a decidere una cosa sola: far partire la guardia delle chiamate anche nelle sessioni con più progetti.

Quando l'AD chiama un senior, una guardia della macchina lo annota nel cartellino. Per esempio: «alle 22:50 l'AD ha chiamato tech per il collaudo dei fili». Da quelle righe nascono i fili dell'Ufficio.

Oggi la guardia parte solo nelle sessioni aperte sul solo progetto dell'AD. Nelle sessioni con più progetti insieme, come quella dell'11/12 sera, non parte: 3 chiamate su 3 non annotate.

La proposta: una ricetta di avvio nell'ambiente cloud «mycity». A ogni sessione nuova scrive un piccolo file di impostazioni nella cartella che contiene i progetti. Così la guardia delle chiamate parte anche lì.

## Cosa cambia per te

- Nelle sessioni nuove con più progetti, ogni chiamata a un senior lascia una riga nel cartellino, come nelle altre.
- Solo la guardia delle chiamate: le altre guardie della macchina restano come oggi in quelle sessioni.
- Ogni chiamata a un senior costa circa un decimo di secondo in più. Nessuna spesa.
- Le sessioni con il solo progetto dell'AD non cambiano: la guardia non parte due volte.

## Cosa devi fare

- Dire sì o no. Al sì, l'AD propone la modifica dell'ambiente: ti compare una richiesta di approvazione con lo script esatto, e decidi lì.

## Cosa non ho verificato

- Non l'ho fatto girare nella cartella vera delle sessioni, per non accendere la guardia in questa sessione prima della tua firma. L'ho provato in una cartella uguale.
- L'ambiente che usa n8n si chiama «Compiti dell'Ufficio (n8n)» e ha due progetti. Da qui non lo posso cambiare. Va cambiato a mano dalle impostazioni, o da una sessione aperta su quell'ambiente.
- Le righe arrivano nel Pannello solo quando la sessione salva e unisce il suo lavoro sulla memoria. Una sessione che lavora solo sul sito e non salva la memoria le perde a fine sessione.

---

Dettagli tecnici

**Le prove fatte il 12/12 fra le 01:00 e le 01:10.** Claude Code 2.1.346, lanciato a mano con `claude -p --model haiku`:
1. Cartella genitore con `.claude/settings.json` e dentro un progetto git con il suo: lanciato dal genitore, scatta il gancio del genitore; lanciato dal progetto, scatta solo quello del progetto. Quindi niente doppia riga.
2. Chiamata vera dello strumento Agent con il gancio montato: l'evento porta `tool_name: "Agent"` e `tool_input: {description, prompt, subagent_type}`, senza `agent_type` (la chiamata è dell'AD). La guardia ha scritto la riga `- 2026-12-12 01:05 · @AD · AFFIDA-A · @tech · Prova dei fili` nella memoria deviata (`MYCITY_MEMORIA_ROOT`). Il cartellino vero è rimasto uguale.
3. Lo script esatto qui accanto (`script-di-avvio.sh`): crea le impostazioni solo se c'è `ad-mycity/cervello/pre-scrittura.mjs`, in una cartella vuota non fa niente ed esce 0. Con lo script montato, una chiamata a `tech` ha scritto una riga e una a `general-purpose` nessuna.

**Trovato strada facendo:** l'ultima riga di `cervello/pre-scrittura.mjs` confronta `import.meta.url` con `process.argv[1]`. Lanciata da un collegamento simbolico esce con 0 senza fare niente (stesso difetto che `timbra.mjs` ha già curato con `realpathSync`). Nelle sessioni vere i progetti sono cartelle vere; lo script usa comunque `readlink -f`. Scritto nel cantiere come AR-1518 (minore; era nato come AR-1515, rinumerato perché il numero era già preso).

**La modifica, quando c'è la firma:** `update_environment` sull'ambiente «mycity» (personale), `setup_script` = il contenuto di `script-di-avvio.sh`, `script_change` «adds a setup script». Vale dalle sessioni nuove; questa non cambia.
