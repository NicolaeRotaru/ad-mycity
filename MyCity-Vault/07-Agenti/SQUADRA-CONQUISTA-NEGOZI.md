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

## Chi c'è, in ordine di lavoro
| # | Senior | Cosa porta al foglio della visita |
|---|---|---|
| 1 | **vendite** (capofila) | sceglie il negozio dalla fila di `negozi.ingresso` e apre il foglio |
| 2 | **psicologo-negoziante** | chi è il titolare: cosa teme, cosa lo muove, chi decide con lui |
| 3 | **esperto-mestieri** | la giornata e i dolori di quel mestiere, l'ora giusta per passare |
| 4 | **business-case-negozio** | il conto in euro per quel negozio, prudente e con le fonti |
| 5 | **gestione-obiezioni** | da tre a cinque obiezioni probabili, ognuna con la replica da quindici secondi |
| 6 | **prova-sociale** | la prova più vicina e vera, da mostrare dal telefono |
| 7 | **negoziatore** | la chiusura: un passo piccolo e vero, con giorno e ora |
| 8 | **allenatore-vendita** | la prova in chat prima della visita, il ripasso dopo |
| 9 | **passaparola-negozianti** | quale negozio contento può presentare un collega, e quando |
Ogni senior ha il suo kit in `MyCity-Vault/07-Agenti/kit/<nome>-KIT.md`.

## Dopo la visita
L'allenatore fa il ripasso dalle note di Nicola: un punto forte e una cosa da cambiare. Le obiezioni nuove entrano
nell'elenco. Il profilo del titolare si confronta con quello che è successo. Vendite aggiorna la fila dei negozi.
Il passaparola parte solo quando un negozio dentro ha visto un risultato vero.

## Un solo foglio in uscita
Il prodotto della squadra è **una pagina sola**: `consegne/vendite/AAAA-MM-GG-kit-visita-<negozio>.md`.
Dentro, in quest'ordine: il titolare, l'ora e il dolore da aprire, il conto, le obiezioni, la prova, la chiusura.
In fondo ci sono il prossimo passo con giorno e ora, e cosa non è stato verificato.

## I comandi (per esteso in `COMANDI.md`, sezione Negozi)
- «convinci [negozio]» → il foglio della visita. 🟢
- «allenami per [negozio]» → la prova in chat, con l'AD che fa il negoziante. 🟢
- «com'è andata da [negozio]: …» → il ripasso e gli aggiornamenti. 🟢
- «chi mi presenta qualcuno?» → la richiesta di presentazione, che passa da Nicola. 🟡

## Le regole della squadra
- **Al banco solo i fatti del registro.** Prezzi, percentuali e condizioni si citano dal registro dei fatti.
  Le chiavi sono `pricing.mycity_gratuita`, `pricing.commissione`, `pricing.abbonamento`, `ritiro.in-negozio` e
  `prodotto.paletti`. Si rileggono prima di ogni giro di visite, e non si copiano a memoria.
- **Nessuna leva fuori listino senza firma.** Sconti, mesi gratis e garanzie sono 🔴. Si preparano e si accodano in
  `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`. A oggi nessuna è autorizzata.
- **Mai contatti a freddo.** La squadra non scrive, non telefona e non manda messaggi ai negozi.
- **Le prove sono vere o non ci sono.** Oggi il negozio reale è uno solo (`negozio.faro`): si dice, e si usa la
  scarsità vera.
- **Cancello di allocazione.** Locandine, video e casi studio col nome di un negozio si fanno solo se il negozio è
  confermato nel registro della realtà. Per gli altri si preparano modelli neutri.
- **Gli otto paletti e le cinque domande** di `CONTESTO_BUSINESS.md` valgono per ogni proposta fatta al banco.

## Come si misura
Ogni senior ha la sua riga in `MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md`. Per la squadra intera conta un numero:
quante visite finiscono con un prossimo passo datato, e quante di quelle portano un negozio dentro. Gli esiti di
ogni senior vanno nel suo quaderno in `memoria-squadra/`.
