---
tipo: audit
data: 2026-12-08 21:40
chi: AD (skill senior, punto ② «buchi di mandato»)
domanda: «Ci sono mestieri/dipendenti che servono adesso e non ci sono dentro il team?» (Nicola, 2026-12-08)
---

# I mestieri che servono adesso e che nella squadra non ci sono

**In due righe:** mancano due mestieri, chi fa il sito web dei clienti e chi risponde alle loro recensioni su Google.
Altri tre senior esistono, ma il loro mansionario va allargato ai clienti dei servizi.

## In parole semplici
Dal 24/11 MyCity vende ai negozi e alle attività di Piacenza dei servizi fatti con SDG: foto e video, storie e post,
la scheda Google con le risposte alle recensioni, il sito web e l'analisi di mercato. La squadra dei 131 senior è
nata quando MyCity era solo un marketplace, cioè un sito dove i negozi vendono. Ho messo uno accanto all'altro i
servizi venduti e i mansionari dei senior. Mancano davvero due mestieri. Altri tre esistono, ma il loro mansionario
parla solo del marketplace.

## Cosa cambia per te
Oggi due servizi che ogni cliente riceve, anche nella versione gratis, non hanno un responsabile. Quando arriverà la
richiesta, la farà l'AD da sola, oppure non la farà nessuno.

## Cosa devi fare
Dire sì o no alla proposta in fondo: due senior nuovi e tre mansionari allargati.

## Cosa non ho verificato
- Non ho controllato se al Tropico Latino abbiamo già fatto il sito o risposto alle recensioni: ho guardato solo i
  quaderni della squadra, dove non c'è traccia di nessuno dei due lavori.
- Non ho provato le frasi d'ingresso dei senior con un agente vero: ho cercato le parole nei 131 mansionari.
- Il registro della squadra (la Sala operativa) è fermo al 16/11 alle 01:41: dopo quella data i senior non ci hanno
  più scritto. Per il mese di dicembre ho usato i loro quaderni e la storia delle richieste unite.

---

## Cosa vende MyCity oggi, e chi lo fa

Fonte: `registro-fatti.json`, fatti `pricing.abbonamento` e `sdg.abbonamenti` (listino firmato il 06/12/2026).
Tracce: i quaderni di `memoria-squadra/` dal 1/11, cercati per argomento.

| Servizio venduto (gratis → abbonamento) | Chi lo fa per mansionario | Tracce di lavoro dal 1/11 | Esito |
|---|---|---|---|
| Foto e video sul posto (30/10 → 300/100) | SDG sul posto, poi ai-designer, ai-video, montatore-video, tecnico-video-ai | Tropico, spot e reel del 6-7/12 | coperto |
| Storie e post su Instagram e Facebook (30 storie e 15 contenuti → 300 e 150) | content-social | Tropico dal 26/11 | coperto |
| Gli stessi contenuti su **TikTok** e sui post di Google (solo abbonamento) | nessuno: content-social dice «IG/Facebook/gruppi locali» | nessuna | **mansionario da allargare** |
| **Scheda Google: risposte alle recensioni e aggiornamenti** (10 e 1 → 100 e 10) | nessuno: seo cura la scheda Google per farsi trovare, non scrive le risposte con la voce del titolare | nessuna | **manca** |
| **Sito web del cliente** (5 pagine e 2 modifiche → 7 pagine e 20 modifiche) | nessuno: frontend-dev è l'interfaccia del marketplace, designer fa locandine e grafiche | solo il programma che genera il sito (frontend-dev, tech, qa, 28/11) | **manca** |
| Analisi di mercato e di business del cliente (1 rapporto, 6 concorrenti → 1 a settimana, 8 concorrenti) | nessuno: intelligence guarda il mercato per MyCity | intelligence, concorrenti del Tropico, 26/11 | **mansionario da allargare** |
| Il passaggio dal primo mese gratis all'abbonamento da 100 euro | nessuno: account-negozi segue i negozi del marketplace dagli ordini | nessuna | **mansionario da allargare** |
| Vetrina sul marketplace | onboarding-negozi, account-negozi | sì | coperto |

## Il contrario: un mestiere che c'è e dorme mentre lo fa un altro
`pricing-scientist` non ha mai lasciato un esito. Intanto il listino è cambiato quattro volte: il 24/11, il 2/12, il
5/12 e il 6/12. Il 2/12 è stata l'AD a portare i prezzi nuovi su quattro repository, e nei quaderni non c'è nessun
lavoro del pricing-scientist. È il difetto che la skill senior
chiama «dormiente con un mandato esercitato da qualcun altro»: non serve un senior nuovo, serve chiamare quello che c'è.

## La proposta (🟡: la squadra è di Nicola, niente è stato applicato)
1. **Senior nuovo `siti-clienti`.** Costruisce e aggiorna il sito di ogni cliente, tiene il conto delle modifiche
   del mese e cura l'indirizzo `nome.vercel.app`. Lavora con la skill `armonia`. Il codice del generatore resta a
   frontend-dev.
2. **Senior nuovo `recensioni-google`.** Scrive le risposte alle recensioni con la voce del titolare e le manda in
   anteprima da approvare, poi aggiorna la scheda. Rimanda a seo per il posizionamento e a trust-safety per le
   recensioni finte.
3. **content-social**: aggiungere TikTok e i post di Google ai canali.
4. **intelligence**: aggiungere il rapporto di mercato del cliente, con i limiti del listino.
5. **account-negozi**: aggiungere le attività dei servizi e il passaggio dal mese gratis all'abbonamento.

Ogni senior nuovo prende la sua riga in `MyCity-Vault/07-Agenti/ORGANIGRAMMA.md`, il frontmatter corto e il
paragrafo «Quando chiamarmi». La regola è un responsabile per parola chiave. Poi passano i guardiani
`agent-registry-check.mjs` e `keyword-owner-check.mjs`, e la porta d'ingresso si misura con 5 frasi e 2 trappole.
