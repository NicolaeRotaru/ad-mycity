---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 2 al lavoro)
da: session_015BmpnVPMoCxFPnatx3SnvW (regia settimo, passa la mano a 265 mila token, 5,06 $)
data: 2026-12-11 18:48
---

# Passaggio della regia · settimo · onda 2 dei normali al lavoro

## In parole semplici
La settima regista passa la mano a 265 mila token: la soglia del manuale è 250 mila.
R11 ha finito ed è collaudato. R12 e R13 lavorano ancora.
Esempio: delle 9 voci di R11 guardate da K05, 5 reggono e 4 restano a metà; nessuna è caduta.

## Cosa cambia per te
Niente. La regista nuova dà R12 e R13 a un collaudatore nuovo, poi unisce, controlla e fa la fermata 3.

## Cosa devi fare
Niente adesso. Resta aperta la firma «sì prove esistenti», che l'AD ha portato a Nicola.

## Cosa non ho verificato
I rami di R12 e R13: li giudica il collaudatore, che per loro non è ancora partito.

## Dettagli tecnici

### Lo stato alle 18:48
- Costi da `get_session`: R11 18,01 $ (finita), R12 20,39 $ alle 18:07, R13 19,41 $ alle 18:19, K05 11,09 $.
  Con le regie quinto (circa 11 $), sesto (5,91 $) e settimo (5,06 $): circa 91 $ sul tetto di 190 $ dell'onda 2.
- Quota: `allowed`, niente extra a pagamento (`isUsingOverage` falso).
- R11 (session_015BmpnWTHiMjrGQrbYrXvSJ): finita alle 18:14, punta 34d6ad8, testa 6384d87. Guardia, referto e
  `prova-unione` verdi, rilanciati da me alle 18:16. Non è archiviato: si archivia dopo l'unione.
- K05 (session_015BmpnVX78DHZhq15NxELj3): ha collaudato solo R11. Verdetto 6296fae, copiato in
  `collaudi/K05.json`, `valida-collaudo` verde. Reggono 001, 003, 010, 012 e 016. Parziali 002 (nessun commit:
  i file sono uguali alla base), 007, 009 e 011. Nessuna bocciata, 2 nati minori. Il controllo degli strumenti
  del database vero su circa 330 eventi: nessuno. Archiviato alle 18:46, a 311 mila token.
  Note di K05 per chi applica: la diff di R11-007 per page.tsx va con `git apply -p0`; in R11-009 il file è
  `components/home/TrendingNow.tsx`; in R11-011 la riga della prova è :24-25.
- R12 (session_015BmpnVD3giJ3PyWMciyp77): revert di R12-004 (ceeab34) e R12-002 (126cb57) sul ramo.
  Il giro di correzione ha chiuso R12-005 (57942b0) e R12-006 (5cf178b); li guarda il revisore B.
  Ha la quinta prova comune dell'onda, `riparazione-r01-pubblica-dopo-il-successo`, per R12-015.
- R13 (session_015BmpnVTNeUcFuZR8RgqEfE): lotto 3 su sonnet, poi il revisore C. Il revisore A ha fatto
  cadere in parte 004, 001 e 010; 005 e 003 reggono. R13-012 esce serve_file_altrui.

### Le decisioni prese da me (da tenere)
- Le quattro prove comuni in più di R11 restano sue (scritte in `prove-comuni-tenute.txt`): K05 le ha
  provate una per una, non sono più deboli e tornano rosse senza la correzione.
- R13-004: sì alla correzione sul modello grande, solo se dopo il lotto 3 R13 è a 26 $ o meno. Sopra,
  R13-004 esce parziale e i suoi commit vanno annullati col revert, perché il SET TRANSACTION rosso è
  un rompe_altro. R13 chiude il referto entro 30 $: il resto fino a 35 $ serve al giro dopo il collaudo.
- R12 e R13 non vanno a K05, ma a un collaudatore nuovo (K06): K05 era a 311 mila token, e la regola 5
  delle «regole del 12/11 notte» dice di aprire una sessione nuova sopra i 300 mila.

### Note pratiche per chi arriva
- La sessione nuova non ha il sito: `node cervello/collega-marketplace.mjs`, poi il fetch dei rami
  `refs/heads/claude/gallant-babbage-b7k53y-duecento*`.
- In questa sessione HEAD era staccato dal ramo: prima di spingere, `git checkout -B <ramo della regia>`.
- `sessioni.json` ha l'indentazione a 1 spazio: va riscritto con `json.dumps(d, indent=1, ensure_ascii=False)`.
- `rossi-noti.txt` ha già: `finita R11`, `ferma R13 68984c9`, `ramo K05 …`, `finita K05`.
- Ho unito main nel ramo della regia alle 18:35, su richiesta dell'AD: il conflitto era solo in
  `BACHECA-SESSIONI.md`, e ho tenuto tutte le righe.
- Il controllo degli strumenti del database vero sui collaudatori conviene farlo con un subagente sonnet
  (`list_events`, kinds assistant): la risposta è di poche righe e non pesa sulla storia della regia.

### Il prossimo passo (in ordine)
1. Scrivi a R12 e R13 che da ora la regista sei tu: fino a quel messaggio scrivono a session_015BmpnVPMoCxFPnatx3SnvW.
2. La sorveglianza: `bash cervello/riparazione/sorveglia.sh --attendi consegne/riparazioni/2026-12-11-duecento/normali 2`
   in sottofondo. La mia muore con questa sessione.
3. F2: quando R12 e R13 hanno `finita: true` con guardia e referto verdi, apri K06 con `source_revision` = la
   punta di questo ramo, e scrivilo in `sessioni.json` sotto `collaudatori`. Nel prompt metti le prove comuni:
   R12 ne tiene tre, R13 una (`prove-comuni-tenute.txt`, sotto «# onda 2»).
4. Le bocciate di K06 tornano allo stesso riparatore per un giro solo, se il suo costo lo permette (tetto 35 $).
5. F3: unione nel ramo d'integrazione del sito, `npm run verify`, prove SQL, controllore C02, `applica` a vuoto,
   fermata 3 all'AD nei quattro blocchi con chiusi, nati, costo, costo per chiuso e quota.
6. Fuori finché Nicola non risponde: le firme, le domande, le migrazioni (mycity#446, ad-mycity#1364).
   Dopo l'onda 2: `delicati/` (113 veri, 165 leggeri), poi `gravi/`.
