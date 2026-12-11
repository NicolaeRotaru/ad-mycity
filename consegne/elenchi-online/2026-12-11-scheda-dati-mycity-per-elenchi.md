---
data: 2026-12-11 11:16
autore: elenchi-online
compito: SEO del marketplace, pezzo «elenchi online» (Nicola, Ufficio, 11/12/2026 11:05)
stato: pronto da leggere; nessuna scheda creata, nessuna iscrizione fatta
---

> **Nota dell'AD, 2026-12-11 12:05.** Nicola, Ufficio 11:55: la SEO è il motore di ricerca, non Maps (fatto `seo.ambito`). La parte 2 e le azioni 2-4 di questo file (Bing Places, Apple Business Connect, Pagine Gialle) sono ferme con la card 345. Restano validi il nome unico e la card 344 sui link social. Quale elenco serve alle mappe e quale ai motori: kit di elenchi-online, sezione G.


# La scheda dati unica di MyCity, pronta per gli elenchi online

**In due righe:** il blocco dati da incollare è nella sezione 1; l'ordine è Bing, Apple, Pagine Gialle.
Prima servono tre tue decisioni: il nome, un telefono, i link social del sito che oggi portano a profili non nostri.

## In parole semplici
Google, Bing e Apple Maps capiscono che MyCity è un'attività vera se trovano gli stessi dati scritti uguali in ogni posto.
Qui c'è il blocco di dati da copiare identico in ogni elenco: nome, categoria, descrizione, sito, zona, orari.
Ho preso tutto dal codice del sito e dal registro dei fatti; dove un dato non è pubblico ho scritto «da dare Nicola».

## Cosa cambia per te
Quando apri una scheda su Bing, Apple o Pagine Gialle, incolli questo blocco e basta: niente da riscrivere.
Il guaio più urgente è nella sezione 3: va sistemato prima di aprire qualsiasi scheda.

## Cosa devi fare
Tre decisioni, una riga l'una, in fondo («Le decisioni per Nicola»): il nome unico, il telefono, i link social del sito.

## Cosa non ho verificato
- Non ho aperto il sito vero: l'indirizzo email l'ho letto nel codice, ma in produzione una variabile può cambiarlo.
- Non so se i 6 profili «mycitypiacenza» esistono e di chi sono: la ricerca web di questa sessione non li trova, e non è Google.
- Le regole di verifica degli elenchi le ho lette da fonti web del 2024-2026: vanno ricontrollate il giorno dell'iscrizione.
- Gli orari: nel registro ci sono le fasce di consegna, non un orario del servizio clienti. Vanno confermati da te.

---

## 1. Il blocco dati unico (da copiare identico ovunque)

Ogni riga dice da dove viene il dato e quanto fidarsi.

| Campo | Valore da incollare | Fonte | Stato |
|---|---|---|---|
| Nome | **MyCity Piacenza** | titolo del sito `app/layout.tsx:140` e `:165`; registro `social.profili-mycity` («Nome proposto dappertutto: MyCity Piacenza») | proposto, da firmare (decisione A) |
| Categoria principale | Servizio di consegna della spesa a domicilio | ipotesi mia: va allineata alla categoria della scheda Google, che è di @recensioni-google | ipotesi |
| Categoria secondaria | Negozio online / marketplace | ipotesi mia, stesso motivo | ipotesi |
| Descrizione corta (235 caratteri su 250) | MyCity Piacenza è il marketplace dei negozi di Piacenza: pane, frutta e verdura, macelleria, gastronomia, cura della persona e regali dai commercianti della città. Ordini online, consegna a casa all'ora che scegli, paghi alla consegna. | categorie: registro `catalogo.categorie` (niente abbigliamento); frase consegna: `lib/promessa-consegna.ts:63`; «pagamento alla consegna»: `lib/site-branding.ts:119` | confermato dal codice |
| Sito | https://www.mycity-marketplace.com | dominio `lib/contatti-pubblici.ts:59` (`DOMINIO_MYCITY`) | confermato dal codice |
| Zona servita | Piacenza. Consegna fino a 5 km dal negozio | registro `consegna.raggio` (Nicola, 29/11/2026) | confermato; nota: il codice misura ancora in linea d'aria, il registro dice percorso stradale |
| Indirizzo | da dare Nicola. Consiglio: scheda «a zona servita», indirizzo nascosto | il codice lo legge solo da una variabile (`lib/legal/titolare.ts:233`), non è scritto da nessuna parte | manca |
| Telefono | da dare Nicola | la pagina Contatti lo mostra solo se esiste la variabile (`app/contact/page.tsx:21`); nota di Nicola 26/10: «nessun telefono pubblico finché qualcuno non risponde davvero» (`app/contact/page.tsx:131`) | manca, ed è bloccante (vedi sotto) |
| Email | info@mycity-marketplace.com | pagina Contatti `app/contact/page.tsx:113`, costruita da `lib/contatti-pubblici.ts` | letto nel codice, non sul sito vivo |
| Orari | Consegne lunedì-domenica 7:30-21:00 | registro `consegna.fasce-orarie` (7 fasce, dalle 7:30 alle 21:00) e `consegna.capienza` («tutti i giorni») | da confermare: al lancio il fattorino è solo Nicola |
| Social | Instagram mycity.pc · TikTok @mycity054 · Facebook pagina «mycity» | registro `social.profili-mycity` (aperti l'8/12/2026) | confermato; l'indirizzo web esatto della pagina Facebook manca |

**Descrizione lunga (per gli elenchi che la accettano, stessa sostanza della corta):**
> MyCity Piacenza è il marketplace dei negozi di Piacenza. Trovi pane e forno, frutta e verdura, macelleria, salumi e formaggi, gastronomia, pasta fresca, dispensa, cura della persona, parafarmacia e regali, venduti dai commercianti della città. Ordini online, scegli la fascia oraria e ricevi la spesa a casa, entro 5 km dal negozio. Paghi alla consegna.

Fonte delle categorie: registro `catalogo.categorie`. La scelta fra corta e lunga: si usa la corta dappertutto, la lunga solo dove c'è un secondo campo.

**Regola di scrittura:** il nome si scrive sempre «MyCity Piacenza», con la C maiuscola e lo spazio. Mai «Mycity», «My City», «MyCity» da solo. Il sito sempre con «https://www.» davanti.

---

## 2. Gli elenchi, in ordine di valore per Piacenza

Un fatto pesa su tutta la lista: **MyCity non ha un negozio aperto al pubblico**. È un servizio che consegna in una zona.
Alcuni elenchi accettano solo attività con una porta dove il cliente può entrare.

| Ordine | Elenco | Gratis? | Cosa serve per la verifica | La mia riga |
|---|---|---|---|---|
| 1 | **Bing Places** | gratis | si importa dalla scheda Google già verificata; senza quella serve verifica per telefono, email o cartolina | va fatto dopo la scheda Google e dopo la card 340 (Search Console): l'import copia i dati, quindi la scheda Google deve essere giusta prima |
| 2 | **Apple Business Connect** | gratis | account Apple a nome di MyCity; verifica dell'azienda una volta sola; la sede si verifica con una telefonata con codice a 4 cifre | rischio vero di rifiuto: Apple Maps accetta di solito solo attività con una sede visitabile; si può comunque registrare il marchio. Serve il telefono |
| 3 | **Pagine Gialle** (Italiaonline) | scheda base gratis; la scheda completa costa (una fonte secondaria dice da 36 euro l'anno, non verificato) | non ho trovato la procedura ufficiale di verifica | utile perché Pagine Gialle compare spesso nelle ricerche «a Piacenza»; mai pagare un venditore che si presenta di persona |
| 4 | **Pagina Facebook «mycity»** (esiste già) | gratis | niente da verificare, è nostra | non è un elenco nuovo: si allineano nome, sito, zona e descrizione a questo blocco. Costa 10 minuti e chiude una differenza |
| 5 | **Pagina aziendale LinkedIn** | gratis | account personale di chi la crea, email sul dominio aiuta | serve solo perché la campagna «Piacenza resta accesa» parla ai titolari di attività (registro `social.campagna-mycity`); se non c'è chi la aggiorna, meglio non aprirla |

Ho scartato TripAdvisor e TheFork: servono a chi fa ristorazione, non a un marketplace. Ho scartato Yelp: a Piacenza lo usa poca gente (ipotesi, non misurata).

**Il blocco comune:** Bing (senza import) e Apple chiedono un telefono che risponde. Oggi non c'è (decisione B).

---

## 3. I 6 profili social del piè di pagina

**Cosa ho trovato.** Il piè di pagina del sito linka 6 profili col nome «mycitypiacenza» (`components/Footer.tsx`, righe 34, 44, 54, 64, 74, 84): Facebook, Instagram, TikTok, X, LinkedIn, YouTube.
Il registro dice che i profili veri di MyCity sono altri: Instagram **mycity.pc**, TikTok **@mycity054**, pagina Facebook **«mycity»** (`social.profili-mycity`, 8/12/2026).

**Perché è un problema.** Chi clicca dal sito finisce su un profilo che non è nostro, o su una pagina vuota. Se un estraneo prende il nome «mycitypiacenza», riceve i clic di MyCity.
Per Google è peggio ancora: il sito dichiara profili che non parlano di lui, e i dati non tornano.

**Esempio concreto.** Un cliente che apre il sito e tocca l'icona Instagram arriva su instagram.com/mycitypiacenza. I nostri post, che partono dal 7/12 con la campagna, sono invece su mycity.pc.

---

## Le decisioni per Nicola

**A. Il nome unico.** Raccomando «MyCity Piacenza» ovunque: è già il titolo del sito e il nome proposto nel registro. Oggi il sito dice anche solo «MyCity» (`app/layout.tsx:171`, il siteName): va corretto nello stesso modo.

**B. Il telefono.** Raccomando un numero aziendale dedicato, anche solo per ricevere la chiamata di verifica. Senza, Apple e Bing manuale non si fanno. In alternativa si fa solo Bing per import da Google.

**C. I link del piè di pagina.** Raccomando: sostituire i 3 link con i profili veri (Instagram, TikTok, Facebook) e nascondere gli altri 3 (X, LinkedIn, YouTube) finché non esistono. Scartata l'idea di creare 6 profili «mycitypiacenza»: sono profili in più da tenere vivi senza nessuno che li curi.

---

## Le azioni da accodare (le accoda l'AD)

**1. Correggi i link social nel piè di pagina del sito** · 🟡 · reparto: @frontend-dev (in un branch, mai deploy)
- Contenuto: in `components/Footer.tsx` sostituire gli indirizzi di Instagram (riga 44) con instagram.com/mycity.pc, di TikTok (riga 54) con tiktok.com/@mycity054, di Facebook (riga 34) con l'indirizzo vero della pagina «mycity» (lo dà Nicola). Nascondere X (64), LinkedIn (74), YouTube (84) senza perdere il codice. Nello stesso giro portare il siteName di `app/layout.tsx:171` a «MyCity Piacenza».
- Cosa cambia: chi tocca le icone social del sito arriva sui profili veri di MyCity, dove escono i post della campagna, e non su nomi di estranei.
- Se va bene: si incolla la scheda dati su Bing Places e sulla pagina Facebook.

**2. Apri la scheda di MyCity Piacenza su Bing Places importandola da Google** · 🔴 · reparto: @elenchi-online con l'account di Nicola (@custode-accessi)
- Contenuto: import dalla scheda Google verificata; poi controllo campo per campo contro il blocco qui sopra.
- Prerequisiti: scheda Google confermata (@recensioni-google) e card 340 Search Console fatta.
- Cosa cambia: MyCity compare su Bing e sulle mappe che usano i dati di Bing, con gli stessi dati di Google.
- Se va bene: si passa ad Apple Business Connect.

**3. Registra MyCity Piacenza su Apple Business Connect** · 🔴 · reparto: @elenchi-online con l'account Apple di Nicola
- Contenuto: registrazione dell'azienda, poi richiesta della scheda sulla mappa come attività a zona servita, con il blocco dati.
- Prerequisito: il telefono della decisione B.
- Cosa cambia: chi cerca da un iPhone a Piacenza può trovare MyCity sulle Mappe di Apple, se Apple accetta un'attività senza sede aperta.
- Se va bene: si fa Pagine Gialle con la scheda base gratuita.

**4. Inserisci MyCity Piacenza su Pagine Gialle con la scheda gratuita** · 🔴 · reparto: @elenchi-online
- Contenuto: solo la scheda base, nessun pacchetto a pagamento.
- Cosa cambia: MyCity compare nell'elenco più cercato d'Italia per le attività locali, senza spendere.
- Se va bene: in un mese si controlla che tutte e quattro le schede abbiano gli stessi dati.

---

Dettagli tecnici

Fonti lette (sola lettura): `components/Footer.tsx:31-84`, `app/layout.tsx:140-175`, `app/contact/page.tsx:21,113-139`, `lib/site-branding.ts:109-120`, `lib/contatti-pubblici.ts:1-40,59,125-150`, `lib/promessa-consegna.ts:63,77`, `lib/legal/titolare.ts:233`. Registro: `social.profili-mycity`, `catalogo.categorie`, `consegna.raggio`, `consegna.fasce-orarie`, `consegna.capienza`, `social.campagna-mycity`.

Ricerche web fatte oggi (solo il marchio e gli elenchi, nessuna persona): «Apple Business Connect verification methods service area business without storefront»; «PagineGialle inserisci attività gratis verifica».
Fonti web:
- [Apple Business Connect, gestione della sede](https://support.apple.com/guide/apple-business-connect/abcb98816a34/web)
- [Apple Community, attività senza sede](https://origin-discussions2-us-dr-prz.apple.com/thread/256036444)
- [Apple Newsroom, ottobre 2024](https://www.apple.com/hk/en/newsroom/2024/10/apple-expands-tools-to-help-businesses-connect-with-customers/)
- [Modulo di iscrizione con i prezzi di Pagine Gialle, fonte secondaria](https://form.jotform.com/240491694437363)
- Bing Places: regole lette dalla mia conoscenza, non da una pagina aperta oggi.

Scorecard sui 6 assi (1-5): fondamento dei dati 4 · completezza 3 · azionabilità 4 · chiarezza 4 · colore giusto 5 · verifica esterna 2. I due assi più bassi: verifica esterna (non ho aperto i profili né il sito vivo) e completezza (mancano telefono, indirizzo e URL della pagina Facebook).
