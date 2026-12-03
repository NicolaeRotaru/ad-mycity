---
tipo: squadra
nome: Squadra conquista negozi
capofila: vendite
nata: 2026-12-03 22:15
collegato: [[ORGANIGRAMMA]] · [[AGENTI]] · [[STAMPO-SENIOR-PRO]] · CONTESTO_BUSINESS.md · COMANDI.md (sezione Negozi)
---

# 🎯 Squadra conquista negozi

> **In due righe.** Questa pagina spiega la squadra che prepara Nicola alle visite nei negozi di Piacenza.
> Ne esce un foglio solo da leggere in macchina, e nessuno della squadra parla coi negozi al posto suo.

Nicola, 3/12/2026: «crea un'intera squadra di senior ed esperti che mi aiutano a convincere i negozi e le
botteghe ad entrare».

## In parole semplici
Nicola va di persona nei negozi a proporre MyCity. La squadra lo prepara prima della visita e lo allena. Dopo la
visita, quello che è successo diventa una visita migliore la volta dopo. Esempio: per una macelleria storica di
Stradone Farnese, la squadra dice chi è il titolare, quando passare, quanto gli entra in tasca e cosa risponderà.

## Cosa cambia per te
Prima di una visita scrivi «convinci [negozio]» e ricevi una pagina pronta. Se hai mezz'ora, scrivi «allenami per
[negozio]»: l'AD fa il negoziante in chat e tu provi la visita. Dopo, scrivi «com'è andata da [negozio]».

## Cosa devi fare
Niente per partire. Le note che porti dopo ogni visita sono il carburante: senza, la squadra lavora su ipotesi.

## Cosa non ho verificato
La squadra non ha ancora preparato una visita vera. Le risposte alle obiezioni sono ipotesi ragionate finché
le visite non dicono quali funzionano.

## Chi c'è
Il capofila è vendite, che sceglie il negozio dalla fila di `negozi.ingresso`. Con lui lavorano otto colleghi.
Sei scrivono una parte del foglio della visita: la tabella più sotto dice quale. Gli altri due lavorano prima e dopo.
allenatore-vendita fa la prova in chat prima della visita e, dopo, il debrief: l'analisi di com'è andata. passaparola-negozianti chiede una
presentazione quando un negozio dentro ha visto un risultato vero. Ogni senior ha il suo kit in
`MyCity-Vault/07-Agenti/kit/<nome>-KIT.md`.

## Dopo la visita
L'allenatore fa il debrief dalle note di Nicola: un punto forte e una cosa da cambiare. Le obiezioni nuove entrano
nell'elenco. Il profilo del titolare si confronta con quello che è successo. Vendite aggiorna la fila dei negozi.

## Un solo foglio in uscita
Se hai solo la foto o il nome di un'attività nuova, la skill `scheda-da-foto` fa la scheda e il preventivo. Per
convincere un negozio si usa il foglio della visita: riusa i dati della scheda, se c'è, e prende le risposte alle
obiezioni solo dal catalogo di gestione-obiezioni. Al banco si porta una pagina sola, questa.
Il prodotto della squadra è **una pagina sola**: `consegne/vendite/AAAA-MM-GG-kit-visita-<negozio>.md`.
La apre vendite. Ogni collega scrive solo la sua parte lì dentro, e non apre file suoi per la stessa visita.
| Parte del foglio, nell'ordine in cui si legge | Chi la scrive |
|---|---|
| La frase d'apertura dei primi due minuti | vendite, col tono dello psicologo e il momento dell'esperto |
| Chi è il titolare | psicologo-negoziante |
| Quando passare e quale dolore aprire | esperto-mestieri |
| Il conto in euro | business-case-negozio |
| Le obiezioni probabili, con la replica | gestione-obiezioni |
| La prova da mostrare | prova-sociale |
| La chiusura e il prossimo passo con giorno e ora | negoziatore |
| Come si iscrive sul posto | vendite |
| Cosa non è stato verificato | vendite, che lo raccoglie da tutti |
**Come si iscrive sul posto.** Se il titolare dice sì, Nicola lo iscrive dalla pagina dell'agente. In alternativa
scrive all'AD «[negozio] ha detto sì», e parte la skill `scheda-da-foto`. Entrare solo su MyCity, senza servizi, è una
scelta valida (`pricing.mycity_gratuita`).
**Prima di consegnare il foglio**, vendite lancia `node cervello/kit-visita-check.mjs <file>`. Diventa rosso sulle frasi vecchie che conosce:
prezzi e percentuali diversi dal registro, bandi, garanzie, prenotazioni e ordinazioni, consegne sbagliate. Esempio vero
del collaudo del 3/12: «c'è pure un contributo dello Stato» e «le garantisco il primo ordine in 72 ore». Rosso vuol dire
che il foglio non parte. **Verde non vuol dire che ogni fatto torna:** il controllo riconosce solo le forme che ha già
visto. Il terzo collaudo gli ha fatto passare 31 frasi false su 33, scritte in modo nuovo. La rilettura del foglio
contro il registro resta da fare a occhio.

## I comandi (per esteso in `COMANDI.md`, sezione Negozi)
- «convinci [negozio]» → il foglio della visita. 🟢
- «allenami per [negozio]» → la prova in chat, con l'AD che fa il negoziante. 🟢
- «com'è andata da [negozio]: …» → il ripasso e gli aggiornamenti. 🟢
- «chi mi presenta qualcuno?» → la richiesta di presentazione, che passa da Nicola. 🟡

## Le regole della squadra
- **Al banco solo i fatti del registro.** Prezzi, percentuali e condizioni si citano dal registro dei fatti.
  Le chiavi sono `pricing.mycity_gratuita`, `pricing.commissione`, `pricing.abbonamento`, `ritiro.in-negozio`,
  `consegna.promessa`, `consegna.raggio`, `negozi.prima-ondata` e `prodotto.paletti`. Si rileggono prima di ogni giro di visite, e non si copiano a memoria.
- **Nessuna leva fuori listino senza firma.** Sconti, mesi gratis e garanzie sono 🔴. Si preparano e si accodano in
  `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`. A oggi nessuna è autorizzata.
- **Mai contatti a freddo.** La squadra non scrive, non telefona e non manda messaggi ai negozi.
- **Le prove sono vere o non ci sono.** Oggi il negozio reale è uno solo (`negozio.faro`): si dice, e si usa la
  scarsità vera.
- **Cancello di allocazione.** Locandine, video e casi studio col nome di un negozio si fanno solo se il negozio è
  confermato nel registro della realtà. Per gli altri si preparano modelli neutri.
- **I numeri vecchi non si copiano.** Le consegne di luglio e novembre in `consegne/vendite/` dicono ancora prezzi
  superati: si riusano per il formato, mai per i fatti (prezzi, promesse, funzioni, pagamenti). Anche `CONTESTO_BUSINESS.md` ha cifre vecchie: dice il
  perché, mentre le regole e i numeri di oggi stanno in `prodotto.paletti` e nelle righe `pricing.*` del registro.
- **Quando il registro si contraddice, non si sceglie da soli:** si scrive il contrasto nel foglio e si chiede a Nicola.
  Scegliere «la riga più recente» sbaglia: una riga aggiornata per un altro motivo vince su quella giusta. L'unico contrasto
  già chiuso è sulla vetrina senza abbonamento. Secondo `negozi.modalita-demo`, del 27/11, non si vede. Secondo
  `pricing.mycity_gratuita`, dell'1-3/12, il negozio entra gratis, si vede e vende. Vale questa: «Sì, entra e vende», Nicola, 1/12.
- **Cosa si propone oggi lo dice solo `negozi.prima-ondata`.** Il calendario di ingresso (`strategia.segmenti-onboarding`)
  dice ancora «anti-spreco, richiami, pre-ordini»: è il bisogno del mestiere, non una funzione che c'è.
- **Il foglio della visita è preparazione interna.** Non va al negozio, non si stampa per lui: non è un materiale
  pesante del cancello di allocazione, e si può fare anche per un negozio non ancora confermato.
- **Gli otto paletti e le cinque domande** di `CONTESTO_BUSINESS.md` valgono per ogni proposta fatta al banco, nella
  forma di oggi scritta in `prodotto.paletti`. Il primo paletto l'ha cambiato Nicola il 1/11: la percentuale vale su tutti
  gli ordini che passano dal sito, anche dei clienti che il negozio ha già. «Zero commissioni sullo scontrino» non si dice più.
- **Chi visitare per primo lo dice `negozi.ingresso`:** il fresco vicino a Pane Quotidiano, cioè frutta e verdura,
  macelleria e gastronomia. Un altro forno non è nella prima fila, ed è un concorrente di Pane Quotidiano.

## Come si misura
Ogni senior ha la sua riga in `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md`. Per la squadra intera conta un numero:
quante visite finiscono con un prossimo passo datato, e quante di quelle portano un negozio dentro. Gli esiti di
ogni senior vanno nel suo quaderno in `memoria-squadra/`.
