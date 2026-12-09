---
tipo: quaderno-di-bordo
data: 2026-12-09 04:35
chi: AD
---

# Da 136 a 201 senior: il piano e lo stato

Questa pagina racconta come la squadra di senior della macchina è cresciuta, e serve a sapere cosa resta da fare.

## In parole semplici
La squadra della macchina passa da 136 a 201 senior.
Sono 65 figure nuove su 201, divise in 9 squadre di mestiere.
Ognuna ha la sua scheda di lavoro, il suo kit e il suo posto nell'Ufficio.
Un collaudatore che non le aveva scritte ne ha attaccate 10 su 65: una per squadra più una legale.
Ha trovato 13 problemi: 12 su 13 sono corretti, l'ultimo tocca a te.

## Cosa cambia per te
Quando chiedi un lavoro, l'AD trova più spesso chi lo sa fare davvero.
Per esempio: il permesso del Comune per un banchetto in piazza va al senior dei permessi comunali.
Il conto di quanto costa un cliente dei servizi va al controllo di gestione.
Prima finivano a senior che facevano anche cento altre cose.
Il costo fisso è piccolo: circa 10 mila caratteri in più, letti a ogni avvio dell'AD.

## Cosa devi fare
- Unire la richiesta dei senior, ma per ultima: prima quella del capo del personale, poi quella dei lavori autonomi.
- Firmare una riga del manuale. Dice ancora che l'anteprima si approva su WhatsApp. Il registro dei fatti, dal 1° novembre, dice sul sito dopo un avviso.
- Rispondere a quattro domande aperte, scritte nel passaggio di consegne. Finché non rispondi, i senior non promettono quelle cose.

## Cosa non ho verificato
- Nessun senior nuovo ha ancora fatto un lavoro vero: sono misurati e collaudati sulla carta.
- Le prove della macchina passano tutte tranne una, che vuole un programma non installato qui.
- I costi di WhatsApp per conversazione: le pagine di Meta non si aprono da questa rete.

## Dettagli tecnici

### Il corpo di ogni senior vive in un posto solo
Dal 9/12 alle 04:35 il corpo di ogni senior si legge e si corregge nel suo file in `.claude/agents/`.
`monta.mjs` e `misura.mjs` lo prendono da lì. I corpi della nascita e il brief degli scrittori sono in `archivio/nascita.json`, un file solo che li conserva carattere per carattere: storia, non si leggono più.
Alle 05:20 li ho raccolti lì: come 66 pagine `.md` in `consegne/`, il cancello «allarme non accodato» leggeva il segno rosso delle regole dei colori come 61 allarmi.
Rimontare dopo questa modifica dà file identici byte per byte; `misura.mjs` dice 65 su 65.

### Lo stato di adesso
- 2026-12-09 04:05 — Unite la #1260 aggiornata e main (#1263, #1265): 201 senior, tutte le prove verdi tranne c1 (`next`). Tolta la bozza.
- 2026-12-09 03:52 — Nicola: «il totale è 201». Unita la #1260 in questo ramo: 201 senior, guardiani verdi, Pannello 23/23.
  In bozza fino alla #1263 e alla pagella verde della #1260.
- 2026-12-09 03:50 — Fatto: 65 su 65 scritti, montati e collaudati. Il collaudo ha trovato 13 rilievi, 12 corretti; il 13° (CLAUDE.md,
  paletto 3) va alla firma di Nicola. 61 rimandi al contrario su 44 senior esistenti. Guardiani verdi, Pannello 23/23. Richiesta di
  unione in bozza, da unire dopo la #1260.
- 2026-12-09 03:02 — Fatto: specifiche dei 65 (AD), brief degli scrittori, montatore. Scritti e montati 24 su 65, tutti passano il
  metro dello stampo (11 corretti a mano: il passo del loop non diceva quante versioni prepara). Sciolti 16 doppioni di competenza,
  9 senior esistenti dicono dove finisce il loro lavoro rispetto ai nuovi, quaderni nati, conteggi a 200 nei file vivi.
- In corso: 7 scrittori sugli altri 41. Poi: montaggio, guardiani verdi, collaudo di un senior che non ha scritto, PR.
- Da portare a Nicola (dagli scrittori): ① il registro dice che l'anteprima si approva sul sito dopo l'avviso, CLAUDE.md dice «su
  WhatsApp»; ② dal 7/12 sul marketplace entrano solo le attività alimentari, ma i servizi di SDG sono per tutte; ③ il listino non
  nomina risposte ai commenti né elenchi fuori da Google: i senior non li promettono finché non c'è una decisione.

### Cosa serve per ogni senior (misurato sul lotto dell'8/12)
Scheda in `.claude/agents/` (frontmatter corto, porta «Quando chiamarmi», scheda mestiere; la coda comune di 6.889 byte è uguale per tutti) ·
kit in `MyCity-Vault/07-Agenti/kit/` (almeno il 40% della mediana: oggi 7.060 byte; i quattro dell'8/12 stanno a ~9.000) ·
quaderno con l'esito di nascita · riga in ORGANIGRAMMA e in AGENTI · riga KPI in OKR-Squadra · posto nell'Ufficio
(`node cervello/genera-squadra-ufficio.mjs`) · il conteggio 135 → 200 in circa 40 file (guardiano `perimetro-conteggi`).

### Le 65 figure nuove, in 9 squadre
1. Produzione per i clienti dei servizi (capofila traffic-manager): traffic-manager · prodotto-servizi · fotografo-sul-posto · motion-designer · illustratore · brand-identity · storyteller-botteghe · copywriter-campagne · correttore-bozze · naming-marchi
2. Presenza online e conversazioni (capofila community-manager): community-manager · elenchi-online · social-analytics · custode-accessi · whatsapp-business · conversational-design
3. Marketing sul territorio (capofila eventi-attivazioni): eventi-attivazioni · media-locali · prestampa-tipografia · sponsorizzazioni-locali · visual-merchandiser · attribuzione-marketing · brand-fondatore · comunicazione-crisi · permessi-comunali
4. Cura dei negozianti (capofila supporto-negozi): supporto-negozi · guide-e-aiuto · formazione-negozianti · fidelity-negozi · acquisti-di-gruppo · bandi-per-negozi · menu-engineering · prenotazioni
5. Domanda e territorio (capofila ricerca-utenti): ricerca-utenti · mystery-shopper · inclusione-digitale · punti-ritiro · vendite-aziende · turismo-territorio · produttori-agricoli · terzo-settore · universita-stage
6. Conformità UE del marketplace (capofila compliance-dsa): compliance-dsa · tutela-consumatori · sicurezza-prodotti · etichettatura-alimentare · ai-act · diritti-e-liberatorie · claim-pubblicitari
7. Conti dei servizi e costi (capofila controllo-gestione): controllo-gestione · abbonamenti-incassi · finops-costi-tech
8. Crescita e metodo (capofila espansione-citta): espansione-citta · rete-vendita-esterna · anagrafe-attivita · geomarketing · statistico · processi-lean · avvocato-del-diavolo
9. Tecnica e macchina (capofila release-manager): release-manager · dba-postgres · pentester · qualita-schede · operatore-automazioni · custode-memoria

Scartati perché il mandato ha già un padrone: referral dei cittadini (crm-lifecycle), associazioni di categoria
(relazioni-istituzionali), DAC7 (fiscalista-iva-ecommerce), deliverability email (crm-lifecycle), Core Web Vitals (frontend-dev).

### Come si fa (proposta)
1. L'AD scrive una specifica compatta per ognuno: mandato, porta di 150 byte, rimandi, riga dell'organigramma, KPI.
2. 11 scrittori sul modello piccolo (6 senior a testa) scrivono scheda mestiere e kit dalla specifica.
3. Un programma monta i file (coda comune, quaderno, registri, Ufficio, conteggi) e fa girare i guardiani.
4. Un collaudatore sul modello grande, che non ha scritto niente, attacca un campione e i confini.
5. PR verso main.

### Preventivo
12 subagenti (11 scrittori + 1 collaudatore), circa 3 milioni di token in tutto, circa 2 ore.
Costo fisso dopo: ~10 KB in più (65 descrizioni da ~150 byte) letti a ogni avvio di sessione dell'AD.
