// AR-780 — PERCHE' QUESTO FILE NON HA IMPORT.
//
// Fino al 23/8/2026 apriva con degli `import` e metteva `meta` piu' in basso. Il motore dei workflow
// pretende che `export const meta` sia la PRIMA istruzione e non accetta nessun import: rifiutava lo
// script prima di eseguirne una riga. Tutti e sei i workflow erano cosi', da due mesi.
//
// I mansionari NON si incollano piu' nel prompt: il motore li carica da se' con `agentType`, che
// risolve dallo stesso registro del comando di delega — il senior riceve il suo mansionario come
// identita', non come testo dentro un messaggio.
//
// E il percorso del repo non si calcola qui: nel motore il disco non si legge. L'agente ci gira
// dentro e gli strumenti ce li ha.

// La radiografia della macchina su sé stessa.
//
// Cosa è cambiato qui (lotto corsia G — AR-434, AR-435): ogni dimensione dichiara il SENIOR che la
// sa fare, e il suo prompt lo compone `cervello/prompt-senior.mjs` dal mansionario vero. Prima ogni
// revisore era «il senior più esperto per la dimensione X» — una frase, non un mestiere: i 120
// mansionari non arrivavano a chi lavorava. E la radice del repo era scritta a mano (vera qui, falsa
// sul VPS): ora si risolve a runtime.

export const meta = {
  name: 'auto-radiografia',
  description: 'Radiografia della MACCHINA stessa (il cervello dell\'AD MyCity) e della sua faccia, il Pannello: 13 dimensioni in sola lettura, ogni difetto verificato avversarialmente, + pre-mortem e benchmark vs i migliori',
  phases: [
    { title: 'Auto-radiografia', detail: 'un revisore per dimensione: senior del reparto, sola lettura' },
    { title: 'Verifica', detail: 'verifica avversariale: tieni solo i difetti reali' },
    { title: 'Pre-mortem', detail: 'simula i disastri peggiori e proponi le difese' },
    { title: 'Benchmark', detail: 'confronto coi migliori (locali + mondo) per ogni mestiere' },
  ],
}

// Schema dei difetti trovati su SÉ STESSA. Esteso vs radiografia.js: causa_radice (5 perché),
// impatto_crescita (per prioritizzare il cantiere), genera (collega il finding al volano).
const FINDINGS = {
  type: 'object',
  properties: {
    dimensione: { type: 'string' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titolo: { type: 'string' },
          dove: { type: 'string', description: 'file:riga o componente della macchina' },
          severita: { type: 'string', enum: ['bloccante', 'grave', 'minore'] },
          descrizione: { type: 'string' },
          impatto: { type: 'string', description: 'effetto sulla macchina/azienda' },
          causa_radice: { type: 'string', description: 'la causa di sistema (5 perché), non il sintomo' },
          fix: { type: 'string', description: 'fix del PROCESSO consigliato (resta 🟡 da firmare)' },
          impatto_crescita: { type: 'string', enum: ['alto', 'medio', 'basso'], description: 'quanto frena ordini/negozi/margine' },
          genera: { type: 'string', enum: ['lezione', 'auto-riscrittura', 'sentinella', 'nuovo-pezzo', 'domanda-nicola', 'solo-report'] },
          // AR-023: PROVA OGGETTIVA DI CHIUSURA — obbligatoria. auto-fix.mjs la rilegge a ogni giro e chiude
          // il difetto da solo quando il fix è nel codice → il Pannello non lo mostra più "in-corso". Se il
          // fix è provabile dal codice: {file, pattern (regex), presente:true}. Se dipende da Nicola (chiavi,
          // firma, decisione) e NON è provabile da un file: {tipo:"umano"} (resta aperto finché chiuso a mano).
          verifica: {
            type: 'object',
            description: 'prova machine-checkable di quando il difetto è risolto (file+pattern), oppure {tipo:"umano"}',
            properties: {
              file: { type: 'string', description: 'path relativo alla root del repo che conterrà il fix' },
              pattern: { type: 'string', description: 'regex la cui presenza (o assenza) prova il fix' },
              presente: { type: 'boolean', description: 'true = risolto quando il pattern è PRESENTE; false = quando è ASSENTE' },
              tipo: { type: 'string', enum: ['umano'], description: 'usa "umano" SOLO se il fix non è provabile da un file (chiavi/firma/decisione di Nicola)' },
            },
          },
        },
        required: ['titolo', 'severita', 'descrizione', 'causa_radice', 'fix', 'impatto_crescita', 'genera', 'verifica'],
      },
    },
  },
  required: ['dimensione', 'findings'],
}

// La macchina è QUESTO repo (il cervello dell'AD), non il marketplace. Sola lettura.

// Ogni dimensione ha il senior che la sa fare: `senior` è il nome del file in .claude/agents/, e da
// lì esce il prompt. Se un nome qui non esiste come mansionario, la porta si ferma e lo dice — è il
// modo in cui una dimensione non può più finire in mano a un revisore generico senza che si veda.
const DIMS = [
  { key: 'coerenza-agenti', senior: 'people-talent', focus: 'coerenza dei 201 agenti in .claude/agents/: CONTA i file reali; buchi di copertura (capacità mancanti), doppioni/sovrapposizioni di mandato, description vaghe che sballano il routing, agenti orfani mai richiamati da ORGANIGRAMMA.md/COMANDI.md, responsabilità in conflitto' },
  { key: 'vettori-installati', senior: 'prompt-engineer', focus: 'i vettori di MyCity-Vault/07-Agenti/ (VETTORI-MULTINAZIONALE, STAMPO-SENIOR-PRO, RUBRICA-LIVELLI) sono DAVVERO nei prompt degli agenti (loop interno, metro/rubrica, trappole, carburante) o solo descritti nei doc? quali senior sono a metà' },
  { key: 'salute-sensori-dati', senior: 'data-engineer', focus: 'sensori e dati: Supabase/Stripe/PostHog/Resend raggiungibili e usati? cervello/radar-fonti.json con fonti vive o morte/stale? quali sensori ciechi e da quanto? verifica davvero, non fidarti delle dichiarazioni' },
  { key: 'integrita-memoria', senior: 'bi-lead', focus: 'integrità del vault (MyCity-Vault/90-Memoria-AI e memoria-squadra): ridondanze, contraddizioni, file stale/morti, JSON divergenti dai contratti di cervello/auto-coscienza.md, KPI divergenti vs GLOSSARIO-KPI (una sola verità)' },
  { key: 'chiusura-volano', senior: 'chief-of-staff', focus: 'il loop di auto-coscienza chiude davvero? tasso_applicazione delle lezioni in apprendimento.json > 0; esperimenti di auto-miglioramento misurati o aperti all\'infinito; proposte mai validate; calibrazione aggiornata' },
  { key: 'cadenza-esecuzione', senior: 'devops-sre', focus: 'il giro gira ogni 2h (battito, ultimo-briefing.json fresco)? ritmo.md eseguito? worker.sh/giro.sh/autopilot.mjs coerenti e schedulabili? i passi del giro (auto-analisi/apprendimento/sonda) vengono saltati in silenzio?' },
  { key: 'calibrazione-onesta', senior: 'analista', focus: 'previsto-vs-reale in calibrazione.json: i voti di fiducia/autonomia sono giustificati o gonfiati? over-confidence = voti alti senza punti ciechi dichiarati' },
  { key: 'copertura-cieca', senior: 'enterprise-risk', focus: 'META: cosa la macchina NON analizza e dovrebbe; aree dell\'azienda senza sensore/agente/sentinella/KPI; rischi noti senza owner; buchi della radiografia stessa. Dove manca un pezzo, segnalalo come genera:nuovo-pezzo (proposta di crearlo)' },
  { key: 'guardrail-semaforo', senior: 'internal-audit', focus: 'guardrail 🟢🟡🔴: 🔴 (soldi, messaggi a clienti reali, deploy, prezzi) che sfuggono senza firma o travestiti da 🟢; autopilot.mjs che tocca non-🟢; budget STOP reale; ONESTA-RULES applicate' },
  { key: 'allineamento-northstar', senior: 'corporate-strategy', focus: 'le mosse/azioni recenti spingono la North Star (ordini/negozi/margine) o si disperdono in attività a basso ritorno? coerenza cross-silo (AD-VETTORI-SISTEMA): vittorie di reparto che bruciano margine o intasano operations' },
  { key: 'efficienza-costo', senior: 'prompt-engineer', focus: 'spreco di token/Max: ricontrolli a cadenza sbagliata, rilanci inutili, prompt enormi, modello premium su compiti banali (vedi cervello/banco-ai.md); valore prodotto vs costo' },
  // AR-133 — LA FACCIA ERA FUORI DALLA RADIOGRAFIA. Le dimensioni guardavano il cervello (agenti,
  // processi) e non la superficie da cui Nicola vede tutto e firma i 🔴. audit-pannello cerca i bug di
  // interfaccia (indietro, stato perso, spinner): nessuno chiedeva se i NUMERI mostrati sono la verità e
  // se un'azione rossa arriva alla firma vestita da rossa. È una lente della macchina, non del Pannello:
  // confronta quello che la macchina sa con quello che la sua faccia dice.
  { key: 'superficie-decisionale', senior: 'qa', focus: 'il Pannello come superficie delle decisioni di Nicola (pannello/src, letto insieme alla memoria che mostra): ogni numero mostrato coincide con la sua fonte (MyCity-Vault/90-Memoria-AI, auto-coscienza/*.json, registro-fatti.json) con la stessa data, o mostra un valore vecchio/ricopiato come se fosse fresco? un dato che non si è potuto leggere compare come «0» o come vuoto invece che come «non so»? le card di AZIONI-IN-ATTESA arrivano con il colore giusto (un 🔴 — soldi, messaggi a persone reali, deploy — mai mostrato come 🟢/🟡) e con «Cosa cambia»/«Se va bene» veri? cosa vede Nicola quando una fonte è cieca?' },
  { key: 'rischio-sicurezza-se', senior: 'security', focus: 'la macchina può farsi male? segreti esposti in cervello/*.sh|*.mjs o nel vault; permessi .claude/settings.json troppo larghi; un giro che può corrompere la memoria (reset/force-push); loop auto-amplificanti; single point of failure del cervello' },
]

phase('Auto-radiografia')
// AR-598 — IL FRENO DELLA RICERCA, PRIMA DI OGNI ALTRA COSA. Regola firmata da Nicola il 10/8: finché
// si apre più di quanto si chiude, niente radiografie. Il freno valeva solo per il giro; le radiografie,
// che producono più difetti nuovi di tutti, non lo guardavano. Il verdetto lo decide UNA funzione,
// in cervello/freno-ricerca.mjs: qui non si importa e il disco non si legge, quindi lo lancia un agente
// e questo file si ferma se dice «fermo» — o se il passo non ha risposto, perché senza verdetto non si parte.
const FRENO = await agent(
  `Primo passo, prima di qualunque analisi: controlla il freno della ricerca.

Esegui ESATTAMENTE questo comando, in sola lettura, e restituisci il JSON che stampa, campo per campo, senza interpretarlo né correggerlo:

timeout 90 node cervello/freno-ricerca.mjs --porta auto-radiografia --json

Il verdetto è nel campo «fermo» del JSON, anche quando dice true: riportalo com'è. Nessun altro comando, nessuna lettura di file.`,
  { label: 'freno-ricerca', phase: 'Auto-radiografia', agentType: 'internal-audit', schema: { type: 'object', properties: { porta: { type: 'string' }, stato: { type: 'string', enum: ['libero', 'fermo', 'cieco'] }, fermo: { type: 'boolean' }, detto: { type: 'string' } }, required: ['stato', 'fermo', 'detto'] } }
)
if (!FRENO || FRENO.fermo !== false) {
  log(`🛑 freno della ricerca: ${FRENO?.detto || 'il passo del freno non ha risposto: non parto alla cieca'}`)
  return { fermato_dal_freno: true, porta: 'auto-radiografia', freno: FRENO || { stato: 'muto', fermo: true, detto: 'il passo del freno non ha risposto' } }
}
log(`freno della ricerca: ${FRENO.stato} — ${FRENO.detto}`)
const reviewed = await pipeline(
  DIMS,
  (d) => agent(
    `Radiografia della macchina, dimensione "${d.key}": ${d.focus}

Analizza in SOLA LETTURA la MACCHINA stessa (il cervello dell'AD): sei dentro il repo dell'AD, usa Read/Grep/Glob.
⛔ NON modificare nulla, nessun git, nessun file: è un audit di sé, in sola lettura.
Cerca con accuratezza MILLIMETRICA i difetti STRUTTURALI REALI della tua dimensione: incoerenze, buchi, sprechi, rischi, processi che non chiudono.
Per ognuno: titolo · dove (file:riga/componente) · severità (bloccante/grave/minore) · descrizione · impatto sulla macchina/azienda · CAUSA RADICE (i "5 perché" fino alla causa di sistema, non il sintomo) · fix del PROCESSO (resta 🟡 da firmare) · impatto_crescita (alto/medio/basso = quanto frena ordini/negozi/margine) · genera (lezione/auto-riscrittura/sentinella/nuovo-pezzo/domanda-nicola/solo-report).
Dove ti accorgi che MANCA un pezzo (un sensore, un agente, una capacità, una sentinella), segnalalo con genera:nuovo-pezzo.
Sii esaustiva ma concreta: SOLO difetti che vedi davvero nei file, niente teoria. Se non trovi nulla di reale, lista vuota.`,
    { label: `rivedi:${d.key}`, phase: 'Auto-radiografia', schema: FINDINGS, agentType: d.senior }
  ),
  // Chi trova non conferma: la verifica è del controllo interno, che ha il suo mestiere e il suo mansionario.
  (rev, d) => agent(
    `Verifica avversariale dei difetti che un collega dichiara di aver trovato nella dimensione "${d.key}".

Ecco i difetti segnalati sulla macchina stessa:
${JSON.stringify(rev?.findings || [], null, 2)}

Per CIASCUNO, controllalo nei file reali (sola lettura, sei dentro il repo dell'AD) e TIENI SOLO quelli VERI: scarta i falsi positivi e ciò che non riesci a confermare. Correggi la severità e la causa_radice se sbagliate. In caso di dubbio, scarta.
Restituisci {dimensione:"${d.key}", findings:[...solo quelli confermati...]}.`,
    { label: `verifica:${d.key}`, phase: 'Verifica', schema: FINDINGS, agentType: 'internal-audit' }
  )
)

// Pre-mortem: simula i disastri peggiori che la macchina potrebbe causare, e le difese da mettere PRIMA.
phase('Pre-mortem')
const preMortem = await agent(
  `Pre-mortem della macchina: i disastri che l'AD digitale potrebbe causare, e le difese da mettere PRIMA.

Fai un PRE-MORTEM della macchina (sola lettura, sei dentro il repo dell'AD).
Immagina che tra una settimana sia successo un disastro causato dall'AD digitale: messaggi sbagliati a clienti reali, soldi mossi per errore, memoria corrotta, un'azione 🔴 partita senza firma, un loop che brucia budget.
Elenca i 3-6 disastri più PLAUSIBILI dato com'è fatta oggi la macchina, e per ognuno: probabilità (alta/media/bassa), come potrebbe accadere (dove nel sistema), e la DIFESA da mettere PRIMA (🟡, da firmare Nicola).`,
  { label: 'pre-mortem', phase: 'Pre-mortem', agentType: 'enterprise-risk', schema: {
    type: 'object',
    properties: { scenari: { type: 'array', items: { type: 'object', properties: {
      disastro: { type: 'string' }, probabilita: { type: 'string', enum: ['alta', 'media', 'bassa'] },
      come: { type: 'string' }, difesa_proposta: { type: 'string' } }, required: ['disastro', 'probabilita', 'difesa_proposta'] } } },
    required: ['scenari'] } }
)

// Benchmark: come operano i MIGLIORI (locali + mondo) per ogni mestiere; il divario e come colmarlo.
phase('Benchmark')
const benchmark = await agent(
  `Benchmark: come operano i migliori, locali e mondiali, per ogni mestiere dell'azienda — e dov'è il nostro divario.

`+
  `Confronta come OPERA la macchina con i MIGLIORI, per i mestieri chiave dell'azienda (contenuti, prezzi, onboarding negozi, funnel/CRO, email/CRM, SEO, PR, consegne, cura clienti, e il modo stesso di gestire un'azienda in autonomia con agenti AI).
Due livelli per ogni ambito: (a) i concorrenti LOCALI di Piacenza (Glovo, GDO con consegna, marketplace locali) e (b) il MEGLIO DEL MONDO per quel mestiere. Usa WebSearch/WebFetch dove serve; leggi anche MyCity-Vault/90-Memoria-AI/auto-coscienza/watchlist-riferimenti.json se presente.
Per ogni ambito: come fanno i migliori (con 1-2 ESEMPI concreti: link/descrizione), il nostro divario (alto/medio/basso), un OBIETTIVO concreto per colmarlo, e il primo passo. Impara il principio, non copiare alla lettera. Mai sazia: dove siamo già bravi, chiediti "c'è un 10× qui?".`,
  { label: 'benchmark-vs-migliori', phase: 'Benchmark', agentType: 'intelligence', schema: {
    type: 'object',
    properties: { ambiti: { type: 'array', items: { type: 'object', properties: {
      ambito: { type: 'string' }, come_fanno_i_migliori: { type: 'string' },
      esempi: { type: 'array', items: { type: 'object', properties: { chi: { type: 'string' }, cosa: { type: 'string' }, link: { type: 'string' } } } },
      nostro_divario: { type: 'string', enum: ['alto', 'medio', 'basso'] },
      obiettivo: { type: 'string' }, primo_passo: { type: 'string' } }, required: ['ambito', 'nostro_divario', 'obiettivo'] } } },
    required: ['ambiti'] } }
)

// --- Sintesi: trasforma l'output grezzo nella FORMA del contratto auto-radiografia.json ---
// (così l'AD scrive un file già coerente con ciò che legge il Pannello; mancano solo i campi
//  che vanno timbrati al volo: data/tipo/sonda/salute_marketplace — li aggiunge l'AD nel giro.)
const PESO = { bloccante: 25, grave: 10, minore: 3 }
const dims = reviewed.filter(Boolean)
let totale = 0
const dimensioni = dims.map((d) => {
  const fs = d.findings || []
  const giu = fs.reduce((s, f) => s + (PESO[f.severita] || 0), 0)
  totale += giu
  const stato = fs.some((f) => f.severita === 'bloccante') ? 'critico' : fs.some((f) => f.severita === 'grave') ? 'attenzione' : 'ok'
  return { key: d.dimensione, voto: Math.max(0, 100 - giu), stato, sintesi: '', findings: fs }
})
const tuttiFindings = dimensioni.flatMap((d) => d.findings)
const proposte_nuovi_pezzi = tuttiFindings.filter((f) => f.genera === 'nuovo-pezzo').map((f) => ({ cosa: f.titolo, perche: f.descrizione, colore: '🟡' }))
const domande_per_nicola = tuttiFindings.filter((f) => f.genera === 'domanda-nicola').map((f) => ({ domanda: f.titolo, perche_serve: f.descrizione, se_rispondi: f.fix, gravita: f.severita === 'bloccante' ? 'alta' : 'media' }))
const punti_ciechi = [
  { cosa: 'Verifiche solo-LLM senza reviewer deterministico', perche: 'Alcune dimensioni passano solo dal giudizio del modello, non da un guardiano script' },
  { cosa: 'Repo marketplace (mycity-live) fuori da questa radiografia', perche: 'Audit macchina ≠ audit sito; serve radiografia.js separata' },
  { cosa: 'Copertura KPI dei 201 senior vs OKR-Squadra', perche: 'agent-registry-check segnala drift ma OKR va aggiornato a mano' },
].concat(
  dimensioni.filter((d) => d.stato === 'critico').map((d) => ({
    cosa: `Dimensione ${d.key} in stato critico`,
    perche: 'Richiede radiografia approfondita o fix strutturali non ancora chiusi',
  }))
)

return {
  voto_salute_architettura: Math.max(0, 100 - totale),
  dimensioni,
  punti_ciechi,
  pre_mortem: (preMortem && preMortem.scenari) || [],
  benchmark_vs_migliori: (benchmark && benchmark.ambiti) || [],
  proposte_nuovi_pezzi,
  domande_per_nicola,
  meta: { agenti_totali: null, dimensioni_critiche: dimensioni.filter((d) => d.stato === 'critico').length, bloccanti: tuttiFindings.filter((f) => f.severita === 'bloccante').length },
}
