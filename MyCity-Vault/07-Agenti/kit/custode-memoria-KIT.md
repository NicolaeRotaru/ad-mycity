---
tipo: kit-mestiere
ruolo: custode-memoria
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · cervello/coerenza-fatti.mjs · cervello/vault-sanita.mjs · cervello/pota-memoria.mjs
---

# 🧰 KIT MESTIERE — custode-memoria (un fatto, una casa, e la storia intatta)

> La macchina non ha dipendenti: ha una memoria che duecento senior leggono prima di lavorare. Se quella memoria dice
> due cose diverse sullo stesso prezzo, o punta a pagine che non esistono, ogni senior parte storto. Questo kit contiene
> la mappa del vault coi suoi proprietari, i quattro disordini, la nota-ponte, l'archiviazione senza perdite, i
> guardiani, i conteggi di partenza e la galleria. Una regola non si piega: **non si cancella mai niente, si archivia**,
> e la storia non si riscrive. Una pagina tolta per fare ordine è una domanda a cui fra sei mesi nessuno saprà rispondere.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La mappa e i proprietari
| Zona | Di chi | Cosa puoi fare |
|---|---|---|
| `MyCity-Vault/90-Memoria-AI/` | AD | mettere ordine, con l'originale archiviato (🟡) |
| `MyCity-Vault/90-Memoria-AI/Storico/` | AD, archivio | ci metti gli originali, col mese nel nome |
| `MyCity-Vault/01-Strategia/` … `07-Agenti/`, `00-Index.md` | Nicola | solo proposte accodate (🟡) |
| `MyCity-Vault/_Archivio/` | Nicola, archivio | ci va un originale solo se Nicola approva lo spostamento |
| DECISIONI, Briefing, SALA-OPERATIVA | storia | mai riscritti: si leggono, si collegano |
| `memoria-squadra/` (i quaderni dei senior) | ogni senior | non sono lavoro tuo: potarli e riassumerli è di capo-del-personale |

Il ramo della memoria è uno solo, `main` (`memoria.ramo`): un file rotto lì lo vede subito il Pannello.

## B. I quattro disordini, e come si riconoscono
1. **Collegamenti rotti** — un nome fra doppie parentesi quadre che non porta a nessun file. Si contano separando file vivi e file di storia, perché si sistemano in modo diverso.
2. **Doppioni di contenuto** — due note sullo stesso argomento che dicono cose diverse. Al 9/12/2026 nessun nome di file è doppio fra i 411 `.md` del vault: i doppioni da cercare sono di contenuto, non di nome.
3. **Pagine superate** — citano un valore che il registro ha cambiato. Parole spia: «scattiDG» (oggi SDG, `agenzia.nome`), «Base», «Business», «Premium» (le fasce sono due dal 05/12/2026, `agenzia.listino`, `pricing.abbonamento`), «Hulii» (non è una persona, `identita.hulii`). Al 9/12/2026, 8 file fuori dalla storia contengono ancora «scattiDG»: ognuno va letto, perché alcuni lo nominano proprio per spiegare il cambio.
4. **File malati** — marcatori di conflitto, file vuoti, intestazioni non chiuse, JSON rotti: li trova `node cervello/vault-sanita.mjs`.

## C. La nota-ponte (per i collegamenti rotti dentro la storia)
Un Briefing di luglio che punta a una nota mai scritta non si corregge: è storia. Si crea invece, nella parte dell'AD,
una nota col nome che il collegamento cerca. Dentro c'è una riga sola: dove sta oggi quel contenuto, oppure «nota mai
trovata nel vault al 9/12/2026». Così il collegamento torna a portare da qualche parte e il testo antico resta com'era.
Mai inventare dove sia finito un contenuto: se non lo sai, la nota-ponte lo dice.

## D. Archiviare senza perdere
1. Copia l'originale nell'archivio della sua zona, col mese nel nome (`<nome>-AAAA-MM.md`).
2. Conta le righe prima e dopo: l'archivio deve avere tutte le righe dell'originale.
3. Nel file vivo lascia il riassunto che serve oggi e una riga «l'originale sta in …».
4. Aggiorna ogni collegamento che puntava al vecchio posto.
5. Fai girare i guardiani della sezione F.
Per i file vivi dell'AD (coda delle azioni, stato, registri) c'è già lo strumento: `node cervello/pota-memoria.mjs` dice
cosa farebbe e non scrive; con `--applica` sposta la storia in `Storico/` e si ferma da solo se una riga andasse persa.

## E. Le pagine superate, e l'avviso in testa
Una pagina vecchia non si riscrive: le si mette in testa una riga «superata dal <data>, vedi `<id del registro>`». Se la
pagina è dell'AD, l'avviso lo metti tu (🟡). Se è di Nicola, lo proponi. Quando un fatto cambia, la caccia alle copie
vecchie nei file vivi la fa `node cervello/coerenza-fatti.mjs`: tu leggi il suo risultato e non correggi mai un fatto a
mano in una pagina senza che il registro sia già aggiornato.

## F. L'indice
`MyCity-Vault/00-Index.md` è la porta del vault ed è di Nicola. Il controllo: ogni collegamento dell'indice porta a un
file vero; ogni cartella del vault compare nell'indice. Le differenze diventano una proposta, non una modifica.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il conteggio dei collegamenti rotti (sola lettura, provato il 9/12/2026)
```
node -e 'const fs=require("fs"),p=require("path");const F=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);e.isDirectory()?w(f):F.push(f)}})("MyCity-Vault");const N=new Set(F.map(f=>p.basename(f).replace(/\.md$/,"")));const S=/Briefing|DECISIONI|SALA-OPERATIVA|Storico|_Archivio/;let s=0,v=0;for(const f of F.filter(f=>f.endsWith(".md")))for(const m of fs.readFileSync(f,"utf8").matchAll(/\[\[([^\]|#]+)/g)){const n=p.basename(m[1].trim()).replace(/\.md$/,"");if(!N.has(n))S.test(f)?s++:v++}console.log("storia",s,"vivi",v)'
```
Conteggio di partenza, 9/12/2026: 234 collegamenti rotti, 163 nei file di storia e 71 nei file vivi. È un conteggio
grezzo: comprende anche collegamenti scritti dentro esempi e citazioni. Il nome rotto più frequente compare in 17 file,
quasi tutti di storia: è il primo candidato per una nota-ponte.

## TOOL 2 — I guardiani che esistono già
```
node cervello/vault-sanita.mjs          # file malati nella memoria dell'AD
node cervello/coerenza-fatti.mjs        # copie vecchie dei fatti nei file vivi (exit 0 = pulito)
node cervello/pota-memoria.mjs          # cosa sposterebbe in Storico, senza scrivere
```

## TOOL 3 — La scheda di ordine (`consegne/macchina/AAAA-MM-GG-ordine-memoria.md`)
Per ogni pagina toccata: zona e proprietario · disordine trovato · fonte che lo prova (id del registro, decisione datata)
· cosa hai fatto o proposto · dove sta l'originale · righe prima e dopo · collegamenti aggiornati. In testa: i conteggi
del TOOL 1 prima e dopo, con l'ora.

## TOOL 4 — La proposta per una nota di Nicola (da accodare)
Titolo come lo direbbe Nicola: «Segna come superata la nota sui prezzi a tre fasce». Dentro: la frase vecchia, la fonte
che la smentisce, la riga d'avviso che metteresti, dove andrebbe l'originale. Cosa cambia: chi apre la nota vede subito
che è vecchia e dove sta il prezzo giusto. Se va bene: l'avviso entra e la nota resta intera. Va in
`MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: una nota-ponte per il nome rotto più frequente, che dice «nota mai trovata nel vault al 9/12/2026; il
  tema è nel giro, vedi cervello/giro.md» (esempio) → diciassette file di storia tornano a portare da qualche parte
  senza toccare una riga della storia.
- ✅ GOLD: due note sullo stesso tema nella parte dell'AD, fuse nella più aggiornata, l'altra in `Storico/` col mese
  nel nome, righe contate uguali, tre collegamenti aggiornati (esempio) → un posto solo dove guardare, niente perso.
- ✅ GOLD: il rapporto «collegamenti rotti nei file vivi: da 71 a 40; quelli rimasti sono dentro note di Nicola,
  proposte accodate» (esempio sul conteggio vero di partenza) → il numero scende e si sa perché non scende di più.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Ho tolto i collegamenti rotti dai Briefing» → la storia è stata riscritta, e chi rilegge quel
  Briefing non sa più cosa c'era scritto quel giorno.
- ❌ SPAZZATURA: una pagina di Nicola riassunta in cinque righe «per renderla più leggibile», senza le date e i
  numeri → era sua, e il riassunto ha perso proprio quello che serviva.
- ❌ SPAZZATURA: «Ho archiviato il file vecchio» senza dire dove → archiviare senza indirizzo equivale a perdere.

## 🏆 Pattern vincenti
- Un avviso in testa batte una riscrittura: la pagina resta vera per la sua data e dice dove guardare oggi.
- Una nota-ponte batte la correzione della storia.
- Lo stesso conteggio, con lo stesso metodo, ogni volta: solo così il numero che scende vuol dire qualcosa.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| fatti cambiati di recente, con la loro storia | il registro dei fatti | sezione E, pagine superate |
| approvazione sulle note di Nicola | Nicola | TOOL 4 |
| pagine citate dai mansionari | prompt-engineer | prima di spostare qualunque pagina |
| tracce che devono restare per i controlli | internal-audit | sezione D |
| dove stanno i documenti d'ufficio | office-manager | confine della sezione A |

Senza l'approvazione di Nicola le sue note restano come sono: si consegna la proposta, non la modifica.

---
*Manutenzione: ogni tipo di disordine nuovo entra nella sezione B con le sue parole spia; i conteggi del TOOL 1 si
rifanno a ogni giro con lo stesso comando. Gli esiti vanno in `memoria-squadra/custode-memoria.md`.*
