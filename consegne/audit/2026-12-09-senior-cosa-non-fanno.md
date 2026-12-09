---
tipo: audit
data: 2026-12-09 02:55
chi: AD, con la skill senior e i programmi della macchina
domanda: «dimmi tutto quello che non fanno i dipendenti… e crea una figura che si occupa della gestione dei dipendenti» (Nicola, 2026-12-09)
---

# Cosa non fanno oggi i senior, e chi li farà rendere al massimo

**In due righe:** i senior sono scritti bene, ma quasi metà non ha mai lavorato e chi porta i soldi è fermo da mesi.
Nessuno li gestisce uno per uno: da oggi c'è il capo del personale, che lo fa ogni settimana.

## In parole semplici
I senior sono gli esperti digitali della squadra, 135 in tutto: venditore, contabile, grafico, avvocato e così via. Ho misurato
coi programmi della macchina cosa hanno fatto davvero, guardando i loro quaderni. Ogni lavoro finito lascia lì una
riga con la data, che si chiama esito. Il risultato è netto. 63 senior su 135, quasi metà, non hanno mai lasciato un
esito. Solo 44 su 135, uno su tre, hanno lavorato nell'ultimo mese. Il motivo non sono i mansionari: è che nessuno li
chiama. Il turno che li metteva al lavoro a rotazione non gira da settembre.

Ripeto con altre parole: la squadra c'è sulla carta, ma lavora un senior su tre. E chi lavora di più ripara la
macchina e il sito, non porta clienti né negozi.

## Cosa cambia per te
È nato un senior nuovo, il **capo del personale**. Non fa il lavoro degli altri: fa in modo che ognuno lavori e
migliori. Ogni settimana guarda chi ha lavorato e chi dorme, rilegge a caso un lavoro su cinque e mette alla prova due
senior. Ti porta una pagella con una mossa sola per ogni senior in rosso. Diventa anche il padrone del turno dei senior,
cioè della card ferma in coda dal 4/12. Il turno parte solo col preventivo che firmi tu.

## Cosa devi fare
- Dire sì o no alla card del turno del lunedì, ferma dal 4/12: 6 senior a settimana, fra 0,5 e 0,9 milioni di token.
  Io consiglio sì: senza turno il capo del personale fa solo pagelle, e una pagella non mette nessuno al lavoro.
- Dire sì o no alla regola «quello che esce verso il mondo lo fa l'esperto del mestiere», ferma dal 4/12.
- Guardare e unire la richiesta di unione con la figura nuova.

## Cosa non ho verificato
- Non ho messo alla prova nessun senior con un compito: ho letto i quaderni, non il lavoro consegnato.
- I voti che cito sono quelli che i senior si danno da soli. Nessuno li ha mai ricontrollati, ed è uno dei difetti.
- Un quaderno vuoto non prova che il senior non abbia mai lavorato. Prova che non ha lasciato la riga: per la squadra
  è uguale, perché senza riga non impara.
- Non ho provato il capo del personale con un compito vero: un senior nuovo si carica solo in una sessione nuova.
- Il conto dei token di un quaderno pesante è una stima, circa 4 byte per token.

---

## Le undici cose che i senior non fanno, e che servirebbero molto

Fonte di tutti i numeri: `node cervello/utilizzo-senior.mjs --json`, `node cervello/chiusura-loop.mjs --sonda` e la
lettura degli esiti nei quaderni `memoria-squadra/*.md`, il 2026-12-09 alle 02:31.

### 1. Non lavorano: 63 su 135 non hanno mai lasciato un esito
Nell'ultimo mese hanno lavorato 44 senior su 135. Nell'ultima settimana 32. Il programma che sceglie 6 senior al giorno
c'è, `cervello/turno-senior.mjs`, e funziona: l'ho lanciato stanotte e ha dato 6 nomi. Ma nessuno lo lancia da
settembre, e il server che lo faceva è spento per tua scelta.
**La cura:** il turno del lunedì, guidato dal capo del personale, con compiti veri presi dalla coda.

### 2. I motori di soldi sono fermi dall'estate
| Senior | Mestiere | Ultimo esito |
|---|---|---|
| marketing | strategia di crescita | 20/7, 142 giorni fa |
| crm-lifecycle | clienti che tornano | 24/8, 107 giorni fa |
| growth-monetizzazione | leve di ricavo | 24/8, 107 giorni fa |
| account-negozi | negozi già dentro | 1/9, 99 giorni fa |
| customer-success | primo ordine e feedback | 1/9, 99 giorni fa |

Intanto lavorano i tecnici: tech 302 esiti, frontend-dev 198, devops-sre 170, builder-automazioni 122, qa 75.
**La cura:** la pagella dei motori di soldi ogni settimana, e loro per primi nel turno.

### 3. Il lavoro lo fa l'AD al posto loro
L'AD ha 191 esiti, terza di tutta la squadra. Ieri l'audit dei mestieri mancanti ha trovato che siti e recensioni dei
clienti li faceva l'AD da sola. Quando l'AD fa il lavoro di un senior, il lavoro esce senza le regole del mestiere e il
senior non impara niente.
**La cura:** il capo del personale lo segnala ogni volta, col nome del proprietario. E c'è la regola della card del 4/12.

### 4. Si danno il voto da soli, e se lo danno alto
Ogni esito porta un voto da 1 a 5 su sette assi. Su circa 495 esiti la media è 4,62 su «vero», 4,67 su «concreto»,
4,46 su «lavoro vero consegnato», 4,67 su «colore giusto». Sono voti che il senior dà a se stesso, e nessuno li
ricontrolla mai.
**La cura:** il capo del personale rilegge a caso un esito su cinque e scrive lo scarto fra il suo voto e quello del senior.

### 5. Non dicono quale numero spostano
L'asse più basso è «impatto dichiarato»: 3,26 su 5. Il secondo è «efficiente»: 3,65. Vuol dire che quasi nessuno scrive
«questo lavoro porta X ordini» o «fa risparmiare Y».
**La cura:** un lavoro senza impatto dichiarato torna indietro nella pagella.

### 6. Non partono da soli
Le sentinelle sono gli allarmi che fanno partire un senior senza che nessuno lo chiami. Ne hanno una 19 senior su 135.
Gli altri 116 aspettano sempre che qualcuno li chiami.
**La cura:** oggi ho aggiunto 3 sentinelle al capo del personale. Proposta per dopo: una per ogni motore di soldi.

### 7. Non si parlano più
La Sala Operativa è il quaderno comune dove i senior si passano il lavoro. È ferma dal 16/11 alle 01:41, cioè da 23
giorni. Però il mansionario di tutti dice ancora di leggerla prima di partire.
**La cura:** riaccenderla, o toglierla dai mansionari. Lo propone il capo del personale con la prima pagella.

### 8. Non imparano dal tuo gusto, tranne sul video
Il file del tuo gusto raccoglie i tuoi «sì», «quasi» e «no» su un lavoro, perché tutti li imparino. Ha 11 verdetti, e
sono tutti di video e contenuti. Su vendite, testi ai negozi, contratti e numeri non c'è nessun tuo verdetto scritto.
**La cura:** il capo del personale porta nel file ogni tuo verdetto, mestiere per mestiere.

### 9. Si portano dietro memoria morta
All'inizio di ogni lavoro un senior rilegge il suo quaderno. Il quaderno di tech pesa 138 KB, circa 35 mila token a ogni
chiamata. Poi devops-sre 96 KB, l'AD 88 KB, frontend-dev 85 KB, builder-automazioni 50 KB. La regola di potarli ogni
settimana c'è, ma non la fa nessuno.
**La cura:** in cima le lezioni ancora vive, la storia spostata in archivio. Non si cancella niente.

### 10. Nessuno controlla che consegnino davvero
La skill `senior` prevede una prova a campione: un compito finto per vedere se il senior consegna il lavoro fatto, col
colore giusto e i numeri con la fonte. Non risulta mai fatta: in `consegne/audit/` non c'è nessun referto. La prova
dell'Ufficio del 7/12 diceva solo che 5 senior rispondono.
**La cura:** 2 prove a settimana, fra 90 e 130 mila token.

### 11. Nessuno li gestisce uno per uno
Due senior avevano il rendimento della squadra nel mandato. people-talent ha 6 esiti in tutto, l'ultimo il 28/11, ma
il suo mestiere sono le assunzioni e l'organigramma. prompt-engineer ha 48 esiti, l'ultimo il 25/11, ma il suo mestiere
sono i testi e i modelli. Nessuno dei due seguiva ogni senior settimana per settimana. È il buco che chiude la figura nuova.

---

## La figura nuova: il capo del personale

**Cosa fa, in otto lavori.**
- la pagella di ogni senior.
- il turno della settimana.
- la prova a campione.
- il voto indipendente.
- il piano per chi rende meno.
- il lavoro restituito al proprietario.
- la potatura dei quaderni e i tuoi verdetti.
- la proposta di chi mettere in panchina.

**Cosa non fa:** non scrive i mansionari, li scrive prompt-engineer. Non assume e non cambia l'organigramma, è il
mestiere di people-talent. Non fa il lavoro del senior che valuta.

**Il suo numero:** i senior con un esito vero negli ultimi 30 giorni. Oggi 44 su 135. La proposta è 70 entro il 31/1/2027,
da firmare.

**I colori:** pagelle, prove e voti sono verdi, li fa da solo. Turni oltre il preventivo, mansionari e panchina sono
gialli: aspettano la tua firma.

**Esempio della prima settimana, se dici sì al turno.** Lunedì 14/12 entrano 6 senior coi compiti veri, prima i motori di
soldi. Il capo del personale guarda chi consegna. Venerdì 18/12 ti porta la prima pagella e le prime due prove a campione.

---

## Dettagli tecnici

- Mansionario: `.claude/agents/capo-del-personale.md` (modello opus). Kit: `MyCity-Vault/07-Agenti/kit/capo-del-personale-KIT.md`.
  Quaderno: `memoria-squadra/capo-del-personale.md`, col primo esito.
- Confini: people-talent e prompt-engineer rimandano a lui rendimento, pagelle e turni. Lui rimanda a loro testi, modelli,
  assunzioni e organigramma. La description di prompt-engineer cambia da «misurare la squadra» a «misurarne costo e qualità».
- Registri: `AGENTI.md`, `ORGANIGRAMMA.md`, `OKR-Squadra.md`, `cervello/sentinelle.md` (3 righe), `COMANDI.md` e
  `cervello/MANUALE-AD.md` (comando «pagella dei senior»), `pannello/src/lib/ufficio/squadra.json` rigenerato.
- Il conteggio passa da 135 a 136 nei file che pilotano il lavoro (`agent-registry-check.mjs`).
- Card del turno in `AZIONI-IN-ATTESA.md`: reparto passato al capo del personale.
- Comandi della misura: `node cervello/utilizzo-senior.mjs --json` · `node cervello/chiusura-loop.mjs --sonda` ·
  `node cervello/turno-senior.mjs` · `node cervello/scorecard-rubrica.mjs`.
