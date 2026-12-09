---
tipo: quaderno-di-bordo
data: 2026-12-09 09:40
chi: AD
richiesta: «Fai arrivare i senior a 200» (Nicola, 8/12; «parti» il 9/12)
stato: in attesa del via sul preventivo
---

# Da 135 a 200 senior: il piano

## Lo stato di adesso
- Fatto: letti il manuale dell'AD, la ricerca dell'8/12 sui mestieri mancanti, come è fatto un senior e i controlli.
- Prossimo passo: il via di Nicola su lista e preventivo, poi le schede di specifica (le scrive l'AD), poi gli scrittori.

## Cosa serve per ogni senior (misurato sul lotto dell'8/12)
Scheda in `.claude/agents/` (frontmatter corto, porta «Quando chiamarmi», scheda mestiere; la coda comune di 6.889 byte è uguale per tutti) ·
kit in `MyCity-Vault/07-Agenti/kit/` (almeno il 40% della mediana: oggi 7.060 byte; i quattro dell'8/12 stanno a ~9.000) ·
quaderno con l'esito di nascita · riga in ORGANIGRAMMA e in AGENTI · riga KPI in OKR-Squadra · posto nell'Ufficio
(`node cervello/genera-squadra-ufficio.mjs`) · il conteggio 135 → 200 in circa 40 file (guardiano `perimetro-conteggi`).

## Le 65 figure nuove, in 9 squadre
1. Produzione per i clienti dei servizi (capofila traffic-manager): traffic-manager · prodotto-servizi · fotografo-sul-posto · motion-designer · illustratore · brand-identity · storyteller-botteghe · copywriter-campagne · correttore-bozze · naming-marchi
2. Presenza online e conversazioni (capofila community-manager): community-manager · elenchi-online · social-analytics · custode-accessi · whatsapp-business · conversational-design
3. Marketing sul territorio (capofila eventi-attivazioni): eventi-attivazioni · media-locali · prestampa-tipografia · sponsorizzazioni-locali · visual-merchandiser · attribuzione-marketing · brand-fondatore · comunicazione-crisi · permessi-comunali
4. Cura dei negozianti (capofila supporto-negozi): supporto-negozi · guide-e-aiuto · formazione-negozianti · fidelity-negozi · acquisti-di-gruppo · bandi-per-negozi · menu-engineering · prenotazioni
5. Domanda e territorio (capofila ricerca-utenti): ricerca-utenti · mystery-shopper · inclusione-digitale · punti-ritiro · vendite-aziende · turismo-territorio · produttori-agricoli · terzo-settore · universita-stage
6. Conformità UE del marketplace (capofila compliance-dsa): compliance-dsa · tutela-consumatori · sicurezza-prodotti · etichettatura-alimentare · ai-act · diritti-e-liberatorie · claim-pubblicitari
7. Conti dei servizi e costi (capofila controllo-gestione): controllo-gestione · abbonamenti-incassi · finops-costi-tech
8. Crescita e metodo (capofila espansione-citta): espansione-citta · rete-vendita-esterna · anagrafe-attivita · geomarketing · statistico · processi-lean · avvocato-del-diavolo
9. Tecnica e macchina (capofila release-manager): release-manager · dba-postgres · pentester · qualita-catalogo · operatore-automazioni · custode-memoria

Scartati perché il mandato ha già un padrone: referral dei cittadini (crm-lifecycle), associazioni di categoria
(relazioni-istituzionali), DAC7 (fiscalista-iva-ecommerce), deliverability email (crm-lifecycle), Core Web Vitals (frontend-dev).

## Come si fa (proposta)
1. L'AD scrive una specifica compatta per ognuno: mandato, porta di 150 byte, rimandi, riga dell'organigramma, KPI.
2. 11 scrittori sul modello piccolo (6 senior a testa) scrivono scheda mestiere e kit dalla specifica.
3. Un programma monta i file (coda comune, quaderno, registri, Ufficio, conteggi) e fa girare i guardiani.
4. Un collaudatore sul modello grande, che non ha scritto niente, attacca un campione e i confini.
5. PR verso main.

## Preventivo
12 subagenti (11 scrittori + 1 collaudatore), circa 3 milioni di token in tutto, circa 2 ore.
Costo fisso dopo: ~10 KB in più (65 descrizioni da ~150 byte) letti a ogni avvio di sessione dell'AD.
