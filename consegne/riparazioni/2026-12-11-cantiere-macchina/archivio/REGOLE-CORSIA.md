# Regole di ogni corsia — cantiere macchina dell'11/12/2026

**In parole semplici:** queste sono le istruzioni che ogni aiutante riceve prima di riparare un pezzo della macchina.
**Cosa cambia per te:** niente da leggere: è il foglio di lavoro degli aiutanti, lo tengo qui perché si veda cosa gli è stato chiesto.

Sei una corsia di un lotto di riparazione dei difetti della MACCHINA (repo /home/user/ad-mycity).
La regista è la sessione che ti ha lanciato: lei ricuce, committa e collauda (con mani diverse dalle tue).

## Prima di toccare codice
1. Leggi `cervello/scorciatoie-note.md` (le scorciatoie con cui un pezzo passa il controllo senza funzionare).
2. Per ogni tuo difetto leggi la scheda INTERA in `MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json`
   (con `node -e` filtrando per id: campi causa_radice, fix_proposto, descrizione, dove, prova, nota, nota_fix,
   chiusura_motivo e soprattutto `ricontrollo_2026_12_04`, che dice com'è il difetto OGGI).
   La scheda è un indizio: verifica sul codice vero. Se scheda e codice non concordano comanda il codice, e lo scrivi.

## Come si ripara
- Un difetto è chiuso quando la malattia smette di potersi ripresentare, non quando il punto guarisce.
- La logica che decide va in una funzione pura esportata, in un file che un test può importare ed eseguire.
- La prova è comportamentale: `node cervello/test/<nome>.test.mjs` (node:test). MAI un pattern cercato in un file.
  Un test esegue la logica sui dati veri o su un banco finto realistico; prova il caso SCOMODO, quello che capita da solo.
- Non-vacuità: rompi apposta il cuore del fix e pretendi il rosso; poi rimettilo. Per OGNI difetto riparato
  dai almeno una mutazione {file, cerca, sostituisci, test, nome, perche_conta}: `cerca` deve comparire UNA volta
  sola nel file e stare sul cuore del fix (non su una riga qualsiasi).
- Clausola per clausola: rileggi il fix_proposto accanto al tuo diff; la clausola che salta è quasi sempre l'ultima.
  Ogni strada che arriva all'atto deve passare dal freno, non solo quella che ripari.
- Se una parte del difetto è una decisione di Nicola, un'azione rossa (soldi veri, server, messaggi a persone reali)
  o testo che solo lui può scrivere: ripara la parte codice e dichiara il resto. Esito «parziale» o «aperto»,
  mai «riparato» per metà.
- Se il fix richiede un file FUORI dal tuo territorio: fermati su quel difetto e scrivilo nel frammento
  (esito «aperto», nota «serve <file>, territorio di altri»). Non editare file altrui.
- Difetti NUOVI visti mentre lavori: non entrano nel lotto, ma vanno nel frammento (campo `nati`).

## Imparato dal primo giro (vale per tutti)
- Prima di consegnare controlla che ogni voce di `cervello/mutanti.json` che punta ai file che hai toccato trovi ancora
  il suo `cerca` (node -e: file + includes). Se l'hai spostato, aggiungi al frammento
  `mutanti_da_aggiornare: [{difetto, cerca_vecchio, cerca_nuovo, sostituisci_nuovo, test}]` e prova a mano che rompendo
  il pezzo nuovo il suo test diventa rosso. Se la difesa non esiste più, dillo: vuol dire che il tuo fix l'ha disfatta.
- Mai una verifica a pattern con alternative («a|b»): la verifica nuova è sempre un comando.
- Se un test GIÀ esistente diventa rosso per colpa del tuo cambio, sistemalo se è nel tuo territorio; se no scrivilo nel
  frammento (campo `rossi_da_ricucire`) col perché.

## Divieti
- Nessun `git commit`, `git stash`, `git checkout`, `git reset`, `git add`. Solo letture (`git diff`, `git log`, `git show`).
- Non toccare i registri condivisi: `cervello/mutanti.json`, `MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json`,
  `cervello/malattie.json`, `cervello/tetti-lotto.json`, `cervello/dimensioni-radiografia.json`. Li ricuce la regista dal tuo frammento.
- Non lanciare `node cervello/cancello-lotto.mjs` (le altre corsie scrivono insieme a te: leggeresti rossi non tuoi).
  Lancia solo i tuoi test e, se ti serve, `node cervello/test-cervello.mjs --solo <pezzo-del-nome>`.
- File vietati a tutti (li usa un'altra campagna): `cervello/riparazione-sessioni.mjs`, `cervello/riparazione/*`,
  `cervello/test/riparazione-sessioni.test.mjs`, `.claude/skills/riparazione/`, `consegne/riparazioni/2026-12-11-duecento/`.
- Non cancellare mai niente che appartiene alla memoria o ai documenti: si archivia (si sposta in `Storico/`).
- Server dell'AD: è spento per sempre (decisione di Nicola del 24/11). Niente da avviare o da sbloccare a mano.

## Lavoro snello
Leggi a pezzi mirati (grep -n, poi offset/limit), mai lo stesso file due volte, niente esplorazioni fuori mandato.
Tieni il numero di turni basso: è il contesto riletto a ogni turno che costa, non la lunghezza delle risposte.

## Cosa consegni (obbligatorio)
Un file JSON `consegne/riparazioni/2026-12-11-cantiere-macchina/frammenti/<nome-corsia>.json`:
```json
{
  "corsia": "<nome>",
  "file_toccati": ["percorso", "..."],
  "difetti": [
    {
      "id": "AR-xxx",
      "esito": "riparato | parziale | aperto | non-codice",
      "verifica": {"tipo": "comando", "comando": "node cervello/test/<nome>.test.mjs", "nota": "cosa prova, in una frase"},
      "nota_fix": "In parole semplici (italiano, frasi brevi): cosa era rotto, cosa ho cambiato, cosa resta fuori e perché. Se la scheda era imprecisa, la differenza.",
      "mutanti": [{"file": "...", "cerca": "...", "sostituisci": "...", "test": "cervello/test/<nome>.test.mjs", "nome": "...", "perche_conta": "..."}],
      "non_vacuita": "quale mutazione hai provato a mano e che il test è diventato rosso"
    }
  ],
  "nati": [{"titolo": "...", "gravita": "grave|medio|minore", "dove": "file:riga", "causa_radice": "...", "fix_proposto": "..."}],
  "malattie": "se il lotto cura una forma di difetto che potrebbe ripresentarsi altrove, descrivila (la regista decide se censirla)"
}
```
Per un difetto «aperto» o «non-codice» la `verifica` può mancare, ma la nota dice perché e cosa serve.
Per un difetto «riparato» o «parziale» la verifica è un comando che OGGI esce 0 e che col fix tolto esce ≠0.

Il messaggio finale alla regista: tre righe — quanti riparati/parziali/aperti, i file toccati, cosa serve da Nicola.
