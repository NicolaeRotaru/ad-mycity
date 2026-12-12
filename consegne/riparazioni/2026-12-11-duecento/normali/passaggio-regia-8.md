---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 2 collaudata, prima dell'unione)
da: session_015BmpnYkvAuneTYzHtE8feD (regia ottavo, passa la mano a 278 mila token, circa 6 $)
data: 2026-12-11 19:40
---

# Passaggio della regia · ottavo · onda 2 dei normali collaudata

## In parole semplici
L'ottava regista passa la mano a 278 mila token: la soglia del manuale è 250 mila.
R12 e R13 hanno finito, e il collaudatore K06 li ha giudicati tutti e due.
Esempio: delle 7 voci di R13 guardate da K06, 4 reggono e 2 rompono altro, quindi vanno annullate o corrette.

## Cosa cambia per te
Niente. La regista nuova sistema le due voci che rompono, poi unisce, controlla e fa la fermata 3.

## Cosa devi fare
Niente adesso.

## Cosa non ho verificato
Non ho rilanciato `valida-collaudo` sul verdetto finale di K06: K06 dice che è verde, ma va ricontrollato.

## Dettagli tecnici

### Lo stato alle 19:40
- Costi da `get_session`: R11 18,01 $, R12 26,35 $, R13 26,53 $, K05 11,09 $, K06 22,26 $ (letto dall'AD alle 19:38),
  regie quinto circa 11 $, sesto 5,91 $, settimo 5,06 $, ottavo circa 6 $: circa 132 $ sul tetto di 190 $ dell'onda 2.
- Quota alle 19:31: `allowed`, niente extra a pagamento.
- R12 (session_015BmpnVD3giJ3PyWMciyp77): finita alle 18:43, punta abc3542, testa 51c2b37. Guardia e referto verdi
  rilanciati da me. Esiti: 3 riparati, 4 parziali, 3 serve_file_altrui, 5 non_fatto annullati col revert.
- R13 (session_015BmpnVTNeUcFuZR8RgqEfE): finita alle 18:49, punta 6cc8820, testa b295fb7. Guardia, referto e
  `prova-unione` verdi. Esiti: 6 riparati, 3 parziali coi commit tenuti (004, 010, 007), 4 serve_file_altrui,
  1 non_fatto (011, serve migrazione), 1 scelta di Nicola (008).
- R12 e R13 sono fermi per mio ordine, non archiviati.
- K06 (session_015BmpnUrkHr92P5TTZWeoTd): verdetto finale 726a241 sul ramo `…-k06`, con R12 e R13, `finita: true`,
  20 nati minori. È fermo, non bloccato. Era BLOCKED dalle 19:10 su un permesso Bash: interrotto da me alle 19:32.
  - R12 (già in 92cd0d3): reggono 010, 011, 015; parziali 001, 003, 007, 009, che non rompono altro. Verificati
    51c2b37, le tre prove comuni e i revert. Un nato con rischio legale: il piano lascia passare Snai e Lottomatica,
    la bozza del sito li ferma. Va a Nicola nella fermata 3.
  - R13: reggono 003, 006, 015, 009. **Rompono altro: R13-010 (commit 64dd777f: con consegne ferme già avvisate la
    rotta degli allarmi dice «No anomalies detected», la base diceva «già notificate, cooldown») e R13-007 (commit
    31d2f562: la card di un prodotto in vendita con una scheda in attesa non dice più il doppione, poi l'Approva lo
    blocca).** R13-004 parziale senza giudizio pieno: sulle 302 migrazioni vere lo stesso database della base, e due
    lanci insieme non si rompono più; non verificati l'intoppo a metà file e il pooler sulla porta 6543.
    **R13-001 e R13-005 senza verdetto**: le prove rimesse reggono, ma il revisore è stato fermato dal permesso.
  - K06 ha copie di lavoro `../wt-k06*` che tiene finché non gli dici di toglierle.
  - K06 non legge il proprio `usage.cost_usd`: glielo legge la regista.

### Note pratiche per chi arriva
- Il sito si collega con `node cervello/collega-marketplace.mjs`; i rami con
  `git -C marketplace fetch origin 'refs/heads/claude/gallant-babbage-b7k53y-duecento*:refs/remotes/origin/claude/gallant-babbage-b7k53y-duecento*'`.
- HEAD può essere staccato: prima di spingere, `git checkout -B claude/gallant-babbage-b7k53y-duecento`.
- `sessioni.json` ha l'indentazione a 1 spazio: `json.dumps(d, indent=1, ensure_ascii=False)` più un a capo.
- `rossi-noti.txt` ha già `finita R12`, `finita R13`, `ramo K06 …` e `finita K06`.
- Nella sessione della regia `delete_trigger` chiede un permesso che nessuno dà: non usarlo. Un promemoria
  scaduto si lascia scattare e si ignora.
- La mia sorveglianza muta e i miei promemoria muoiono con questa sessione.

### Il prossimo passo (in ordine)
1. Scrivi a K06, R12 e R13 che da ora la regista sei tu. A K06: togli le copie `../wt-k06*`; poi archivialo.
2. Copia il verdetto: `git show origin/claude/gallant-babbage-b7k53y-duecento-k06:consegne/riparazioni/2026-12-11-duecento/normali/collaudi/K06.json`
   in `collaudi/K06.json`, e lancia `valida-collaudo` (deve essere verde).
3. R13-010 e R13-007: R13 ha circa 8 $ prima del tetto di 35 $. Un giro solo di correzione, oppure il revert dei
   due commit e le voci parziali. Il revert è la strada più economica.
4. R13-001 e R13-005 senza verdetto: K06 è oltre 300 mila token, quindi il giudizio lo dà una sessione nuova
   (K07, piccola) oppure restano aperte con la nota. Non si chiudono senza un verdetto.
5. F3: referti in `referti/`, `applica` a vuoto, unione di R11, R12 e R13 nel ramo d'integrazione del sito in
   ordine, `npm run verify`, prove SQL, controllore C02, fermata 3 all'AD nei quattro blocchi con chiusi, nati,
   costo, costo per chiuso e quota.
6. Fuori finché Nicola non risponde: le firme, le domande, le migrazioni (mycity#446, ad-mycity#1364).
   Dopo l'onda 2: `delicati/` (113 veri, 165 leggeri), poi `gravi/`.
