---
data: 2026-12-11 17:20
chi: procurement
titolo: Le date di rinnovo dei fornitori che paghiamo non sono scritte da nessuna parte, e il conto del margine mette in carico a MyCity un sacchetto che pagano i negozi
---

## In parole semplici

Questo foglio parla dei fornitori che MyCity paga ogni mese, e di quanto costa davvero un ordine.
Ho trovato due lavori. Nessuno dei due me l'ha chiesto qualcuno.

**Il primo lavoro: le date di rinnovo.** MyCity paga 5 servizi fissi: Claude, Vercel, Supabase, il server Hetzner e il dominio.
Insieme fanno circa 300 euro al mese.
Il calendario delle scadenze della macchina, però, non ne contiene nessuno. Dentro c'è una sola voce: un bando chiuso a luglio.
Il dominio è il più pericoloso, perché si paga una volta l'anno. Se si dimentica, il sito si spegne e le mail smettono di partire.
Il 30 luglio il sito si è già spento: Render non era stato rinnovato. Quella volta era voluto, ma mostra cosa succede.

**Il secondo lavoro: il sacchetto.** La pagina che calcola il margine per ordine conta 1,20 euro di imballaggio a carico di MyCity.
Ma l'11 agosto hai stabilito che l'imballaggio termico lo pagano i negozi.
Tolto quel costo, l'ordine singolo smette di perdere: da meno 7 centesimi passa a più 1,13 euro.
In breve: la regola «sotto i 2 ordini a giro non si consegna» poggia su un costo che MyCity non paga.

## Il lavoro trovato

### 1. Mettere in calendario i rinnovi dei 5 fornitori a pagamento (verde, la parte mia è fatta)

La prova, con le fonti:
- Il calendario delle scadenze ha 1 voce su 1 dedicata a un bando, chiusa. Le voci dei fornitori sono 0 su 5. Fonte: `MyCity-Vault/05-Soldi-Rischi/scadenzario.json`, aggiornato il 2026-07-30 08:25.
- I costi fissi confermati da te il 20/7 sono 300 euro al mese più 20 euro l'anno di dominio. Fonte: `registro-fatti.json` righe 952 e 956.
- Il precedente del sito spento: `registro-fatti.json`, voce alla riga 1366 (sito giù dal 2026-07-30 08:20, Render non rinnovato).
- Da te c'è già una cosa da fare: «guarda le ricevute di Claude, Vercel e Supabase». Fonte: `LAVORO-APERTO.md` riga 301. Non la rifaccio, la allargo: nella stessa seduta si legge anche la data di rinnovo.

Ci sono anche delle differenze tra quello che mi hai detto e il listino. Non le chiamo risparmio, perché la ricevuta nessuno l'ha vista.

| Fornitore | Quanto mi hai detto il 20/7 | Quanto risulta dal listino o dalla fatturazione letta il 29/10 | Differenza |
|---|---|---|---|
| Claude Max 20x | 200 euro al mese | circa 218 euro (200 dollari più IVA), dal sito | più 18 |
| Vercel Pro | 30 euro al mese | circa 22 euro (20 dollari più IVA), letto nella fatturazione | meno 8 |
| Supabase Pro, 2 progetti | 50 euro al mese | circa 38 euro (35 dollari più IVA), dal listino | meno 12 |
| Server Hetzner | 20 euro al mese | non letto | — |
| Dominio | 20 euro l'anno | non letto | — |

Fonti della tabella: `registro-fatti.json` riga 956 e `consegne/finanza/2026-10-29-costi-e-commissioni.md` righe 76-80.
Il totale torna quasi uguale: 300 euro contro 298. Quindi, a parole, non c'è un risparmio da dichiarare.
Un risparmio vero può esserci solo in un caso: se Claude lo paghi dall'iPhone. Allora il prezzo sarebbe 260-280 euro invece di 218, e passare al sito toglierebbe 42-62 euro al mese. È un'ipotesi: viene da `LAVORO-APERTO.md` riga 301 e non l'ho verificata.

### 2. Togliere il sacchetto dal conto del margine (verde, segnalato a finanza)

La prova, con le fonti:
- `MyCity-Vault/05-Soldi-Rischi/Finanza & Unit Economics.md` riga 6 conta «packaging €1,20» per ordine. La riga 7 lo somma a Stripe: 1,20 più 1,37 fa 2,57 euro di costo per ordine.
- `registro-fatti.json` riga 1334, voce `logistica.consegne-e-kit`, aggiornata il 2026-08-11 02:18, dice: «Packaging termico a carico dei negozi».

Ecco cosa cambia, con gli stessi numeri della pagina e senza il sacchetto:

| Ordini per giro | Margine per ordine oggi sulla pagina | Margine per ordine senza il sacchetto |
|---:|---:|---:|
| 1 | meno 0,07 euro | più 1,13 euro |
| 2 | più 3,43 euro | più 4,63 euro |
| 3 | più 4,60 euro | più 5,80 euro |
| 5 | più 5,53 euro | più 6,73 euro |

Il margine medio passa da 5,18 a 6,38 euro per ordine.
Il pareggio scende nella stessa proporzione: da circa 160 a circa 130 ordini a settimana, con il conto della pagina.
Ripeto il punto con altre parole: sulla pagina un ordine da solo risulta in perdita, ma la perdita viene tutta dal sacchetto, che non è nostro.

Sulla stessa riga 6 ci sono altre due cose che non tornano. Le passo a finanza, che è il suo campo:
- «commissione 10% (€6)» su uno scontrino medio di 50 euro. Il 10% di 50 è 5 euro: 6 euro sarebbe il 12%.
- «costo rider €7/giro». Il registro, riga 1334, dice invece che le consegne le fai tu fino a circa 30 al giorno, e il rider costa 3-5 euro solo nelle ore di punta.

### Le cinque domande

1. Quale abitudine cambia: i rinnovi si leggono in anticipo invece di scoprirli col sito spento, e un ordine da solo non si rifiuta per un costo che non esiste.
2. A chi serve nel primo mese: al negozio che vende. Il sito resta acceso, e l'ordine singolo di un cliente non viene rimandato.
3. Paletti rotti: nessuno. Non si tocca né il negozio né il cliente.
4. Fatica in più: nessuna per il negozio né per il cittadino. Per te, 10 minuti una volta sola.
5. Si vede in cassa: il primo lavoro sì, alla prossima ricevuta, ma solo se l'ipotesi dell'iPhone è vera. Il secondo cambia una decisione, non la cassa.

## Cosa ho già fatto

- Ho messo a confronto le cifre dei 5 fornitori: quelle che mi hai detto contro listino e fatturazione. È la tabella qui sopra.
- Ho preparato le 5 righe del calendario, pronte da incollare. Manca solo la data, che oggi non conosco:

| Fornitore | Dove trovarla | Avviso quanti giorni prima |
|---|---|---|
| Dominio | pannello del registrar, alla voce scadenza del dominio | 30 giorni |
| Claude Max 20x | impostazioni di fatturazione su claude.ai, oppure Abbonamenti nelle impostazioni dell'iPhone | 7 giorni |
| Vercel Pro | Vercel, impostazioni del team, Billing | 7 giorni |
| Supabase Pro | Supabase, impostazioni dell'organizzazione, Billing | 7 giorni |
| Server Hetzner | Hetzner Console, Billing | 7 giorni |

- Ho rifatto il conto del margine senza il sacchetto. È la seconda tabella.
- Ho provato a leggere da solo la scadenza del dominio dal registro pubblico dei domini. Da questa sessione la rete lo blocca, quindi la data non c'è.

## Cosa serve da Nicola

**Leggi le 5 date di rinnovo e i 5 importi veri dei servizi che paghi**
- Cosa cambia: in una seduta di 10 minuti chiudi la cosa già aperta sulle ricevute e mi dai le date. Io le passo all'AD, che le scrive nel calendario. Da lì la macchina ti avvisa prima di ogni rinnovo, a partire dal dominio, che costa 20 euro l'anno ma tiene acceso tutto il sito.
- Se va bene: se Claude risulta pagato dall'iPhone, ti preparo il passaggio al pagamento dal sito, con il risparmio scritto sulla ricevuta vera. Se no, il risparmio è zero e lo scrivo.

Sul sacchetto non devi fare niente adesso. Lo passo a finanza, che corregge la pagina del margine dopo averlo controllato.

## Cosa non ho verificato

- Nessuna ricevuta vera: le cifre sono quelle dette da te il 20/7 e i listini letti il 29/10.
- La data di scadenza del dominio: il registro pubblico non si apre da questa sessione.
- Se il dominio del sito è ancora mycity-marketplace.com dopo il passaggio a Vercel. L'ho preso dal registro, riga 1366.
- Il canale di pagamento di Claude, sito o App Store: non l'ho visto.
- Se la regola «sotto i 2 ordini a giro non si consegna» è scritta nel codice del sito o è solo sulla pagina. Non l'ho cercata.
- Se qualche negozio usa un sacchetto di MyCity invece del suo. Per saperlo servirebbe una domanda ai negozi, non il database.

---
Dettagli tecnici

- Calendario delle scadenze: `MyCity-Vault/05-Soldi-Rischi/scadenzario.json` (1 voce, `pi26-innovazione-digitale`, stato `chiusa_non_idonea`). Le 5 voci nuove le scrive l'AD con `fonte` = ricevuta letta da Nicola, come chiede il campo `_cosa_e`.
- Costi fissi: `MyCity-Vault/90-Memoria-AI/registro-fatti.json:952,956`. Sito spento per Render: `:1366`. Sacchetto ai negozi: `:1334` (`logistica.consegne-e-kit`).
- Margine: `MyCity-Vault/05-Soldi-Rischi/Finanza & Unit Economics.md:6-19`. Conto: 9,50 − 1,37 − costo rider per ordine. Pareggio: 160 × 5,18 / 6,38 ≈ 130.
- Listino e fatturazione: `consegne/finanza/2026-10-29-costi-e-commissioni.md:76-80,116-117`.
- Ricevute già chieste a Nicola: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:301`.
- Lettura della scadenza del dominio: `rdap.verisign.com` respinto dal proxy (403) e irraggiungibile da WebFetch. Va abilitato nelle impostazioni di rete della sessione.
- PASSO-A @finanza: correggere la riga 6 della pagina del margine (sacchetto, percentuale della commissione, costo del rider).
