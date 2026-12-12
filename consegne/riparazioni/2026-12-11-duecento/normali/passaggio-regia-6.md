---
tipo: passaggio-di-regia
campagna: 2026-12-11-duecento (normali, onda 2 al lavoro)
da: session_015BmpnXCWEgaTY7N9YPGNwN (regia sesto, passa la mano a 268 mila token, 5,91 $)
data: 2026-12-11 18:06
---

# Passaggio della regia · sesto · onda 2 dei normali al lavoro

## In parole semplici
La sesta regista passa la mano a 268 mila token: la soglia del manuale è 250 mila.
I tre riparatori dell'onda 2 lavorano ancora, e nessuno ha finito.
Esempio: R12 ha chiuso due lotti su tre e il suo revisore ha fatto cadere quattro voci.

## Cosa cambia per te
Niente. La regista nuova segue l'onda 2 fino al collaudo, all'unione e alla fermata 3.

## Cosa devi fare
Niente adesso. Resta aperta la firma «sì prove esistenti», che l'AD ha portato a Nicola.

## Cosa non ho verificato
Il lavoro dentro i rami: lo giudica il collaudatore, che non è ancora partito.
La CI della PR della regia: i rossi che non sono della campagna li segue un'altra sessione.

## Dettagli tecnici

### Lo stato alle 18:05
- Guardie: alle 17:49 verdi su tutti e tre i rami, e `prova-unione` verde (nessun file toccato da due rami).
- Costi da `get_session`: R11 17,71 $, R12 20,15 $, R13 15,26 $, cioè 53,12 $ di riparatori.
  Con la regia quinto (circa 11 $) e la mia (5,91 $), l'onda 2 è a circa 70 $ sul tetto di 190 $.
  La regia quinto ha promesso a R13 di avvisarlo sopra i 25 $; il tetto della campagna per riparatore è 35 $.
- Quota: `allowed`, niente extra a pagamento (`isUsingOverage` falso).
- R11 (session_015BmpnWTHiMjrGQrbYrXvSJ): lotti 1 e 2 chiusi, 9 voci su 16. Riparate 001, 016, 009, 010, 011.
  Parziali 008 (tampone in servizio.ts, diff dei chiamanti nella nota), 002 (serve n8n.ts), 003. R11-004 scelta di Nicola.
  Alle 18:01 aveva `npm run verify` in corso su 6384d87, poi il lotto 3.
- R12 (session_015BmpnVD3giJ3PyWMciyp77): due revisori hanno guardato i lotti 1 e 2.
  - Reggono: 010 e 011. Parziali: 001, 003, 007 (il caso «Mario Bianchi» va nelle domande per Nicola), 009, 012.
  - R12-005 (rompe altro) e R12-006 (non regge): giro di correzione sul modello grande con R12-015 e il solo «c/o»
    di R12-012. È un'eccezione firmata da me: resta dentro i 6 subagenti. Poi il revisore B; se ricadono, revert.
  - R12-002 e R12-004 cadute di nuovo, ed erano già cadute nell'onda 1: revert, una voce per commit, escono
    `non_fatto` per la lista di Nicola. Il messaggio del revert comincia con l'id: «R12-005 tolta la correzione: …».
- R13 (session_015BmpnVTNeUcFuZR8RgqEfE): piano approvato dalla quinta alle 17:20, confermato da me.
  Lotto 2 chiuso e spinto; revisore dei lotti 1 e 2 in corsa, poi il lotto 3. R13-008 esce `scelta_di_nicola`.

### Le decisioni prese da me (da tenere)
- Prove comuni dell'onda 2, scritte in `prove-comuni-tenute.txt` sotto «# onda 2»: R12 tiene
  `riparazione-r12-ordine-gia-nato-non-si-rimborsa` (dalla quinta) e `riparazione-r05-fascia-persa-avvisa-admin`;
  R13 tiene `onda3-r01-002-rilascio-dietro-interruttore`; R11 tiene `riparazione-r03-foto-solo-si-vero`.
  Per R11 la rotta `app/api/vision/extract-product/route.ts` non ha padrone nell'onda: la legge e non la cambia.
- Le prove «esistenti altrui» restano fuori finché Nicola non firma: R11-013, R11-014, R12-013, R12-014, R13-013,
  R13-014, la prova 2 di R13-002 e le quattro prove JSX di R13-012. Se arriva la firma, una riga
  `prova_esistente_altrui` in `eccezioni_firmate` dell'onda 2 del piano e un messaggio ai riparatori ancora aperti.
- R13-001 (il freno): chi non ha la riga `ruolo-freno` passa come oggi, e la prova deve avere quel caso.
  È il motivo per cui R10-001 era caduta al controllore.

### Note pratiche per chi arriva
- La sessione nuova non ha il sito: `node cervello/collega-marketplace.mjs`, poi il fetch dei rami `…-duecento*`.
- `sessioni.json` ha l'indentazione a 1 spazio: riscriverlo a 2 lo ferma il cancello dei commit.
- `list_sessions` con `children` non mostra R11-R13, che sono figlie della quinta: si guardano con `get_session` per id.
- `--attendi` esce 1 a ogni ramo nuovo o fermo da 20 minuti: si scrive il segnale in `rossi-noti.txt` e si rilancia.

### Il prossimo passo (in ordine)
1. Scrivi a R11, R12, R13 che da ora la regista sei tu: fino a quel messaggio scrivono a session_015BmpnXCWEgaTY7N9YPGNwN.
2. La sorveglianza: `bash cervello/riparazione/sorveglia.sh --attendi consegne/riparazioni/2026-12-11-duecento/normali 2`
   in sottofondo, e un `send_later` di controllo con `get_session` di ogni figlia (costo e quota).
3. F2: un collaudatore K05 per i tre riparatori, appena hanno `finita: true` con guardia e referto verdi.
   Parte da SHA_REGISTA dell'onda 2 (3d4907d) o successivo; va scritto in `sessioni.json` sotto `collaudatori`.
4. F3: unione nel ramo d'integrazione del sito, `npm run verify`, prove SQL, controllore C02, `applica` a vuoto,
   fermata 3 all'AD nei quattro blocchi con chiusi, nati, costo, costo per chiuso e quota.
5. Fuori finché Nicola non risponde: le firme, le domande, le migrazioni (mycity#446, ad-mycity#1364).
   Dopo l'onda 2: `delicati/` (113 veri, 165 leggeri), poi `gravi/`.
