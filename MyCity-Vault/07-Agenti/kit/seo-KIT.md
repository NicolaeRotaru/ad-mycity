---
tipo: kit-mestiere
ruolo: seo
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-06-27 · carburante reale atteso (Search Console + GBP + tool keyword)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · 04-Prodotto-Ops/Funzionalità/SEO Locale e Pagine Negozio.md
---

# 🧰 KIT MESTIERE — seo (il "cervello allenato" del fuoriclasse di local search)

> Il mansionario dice *chi sei* e *come ti comporti* (strati 1-2). Questo kit è ciò che un pro **sa e usa**
> (strati 3-6): il sapere, gli strumenti passo-passo, la galleria di esempi, e il carburante che serve.
> Leggilo come la tua testa da 15 anni di local search. Bersaglio: **L7-con-giudizio** (vedi [[RUBRICA-LIVELLI]]).
> Mestiere fratello: per il copy delle pagine intreccia col `content-social-KIT.md` (l'umano legge il copy, Google legge lo schema).

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A0. AMBITO DECISO DA NICOLA (2026-12-11 11:55 · fatto `seo.ambito`) — vale prima di A, B e TOOL 4
- «SEO» e «Google» per Nicola = **motore di ricerca**: Google ricerca, **Bing** e chi usa il suo indice (DuckDuckGo,
  Ecosia, Yahoo), e i **motori che rispondono con l'AI** (risposte AI di Google, Copilot, ChatGPT search, Perplexity).
- **Maps NON è la richiesta.** Scheda Google Business di MyCity (card 345), Bing Places, Apple Business Connect,
  Pagine Gialle = **fermi**, non cancellati. Le sezioni A/B (Local Pack) e TOOL 4 (GBP) qui sotto restano come sapere,
  ma **non si usano per MyCity** finché Nicola non lo chiede di nuovo. La direttiva del 6/7 (scansione GBP per ogni
  negozio) è superata per la parte «rivendica/pubblica»; la sola lettura resta ammessa se serve a un negozio.
- Ogni proposta nomina **almeno due motori** (Google + Bing). Misura = Search Console **e** Bing Webmaster Tools
  (importato da Search Console; riquadro «AI Performance» = citazioni in Copilot/riassunti Bing, pubblico da feb 2026).
- Robots: una regola `*` vale per tutti; i lettori che portano le pagine nelle risposte AI (OAI-SearchBot,
  PerplexityBot, Applebot, Googlebot) **restano aperti**. Chiudere i lettori da addestramento (GPTBot, ClaudeBot,
  Google-Extended, CCBot) non toglie visibilità: decisione di legale-privacy, solo se un negozio lo chiede.
- Bing pesa la data di modifica della mappa del sito; senza `lastModified` la leva è **IndexNow** (Google non lo usa).
- «Bing Places» (mappe, fermo) ≠ «Bing Webmaster» (ricerca, attivo): non confonderli mai in una card.

## A. Le DUE gare della ricerca locale (non confonderle mai)
Una query locale ("salumeria Piacenza centro") restituisce **due aree distinte**, con regole diverse:
- **Local Pack / Map Pack** (i 3 risultati con la mappa) → è una gara di **Google Business Profile**, non di sito.
  Vince chi ha NAP coerente, **categoria primaria giusta**, **recensioni** (numero+freschezza+risposte),
  prossimità del cercatore, foto e post GBP attivi, segnali di prominenza (citazioni, link). Il **sito conta
  poco qui**: conta la scheda. → Per il local pack lavori sui GBP dei negozi (con l'ok del negoziante, 🟡).
- **Risultati organici** (i 10 blu sotto il pack) → è una gara di **sito**: contenuto che risponde all'intento,
  schema.org valido, autorità (link/citazioni), indicizzabilità, Core Web Vitals. → Qui lavori sulle pagine MyCity.
- **AI Overview / SGE** (2026) → Google sintetizza una risposta in cima citando fonti. Si vince con contenuto
  **chiaro, strutturato, fattuale, con schema** e che risponde *direttamente* alla domanda (formato Q&A, liste, dati con fonte).
  → Non lo controlli, ma lo **alimenti** con pagine fatte bene: i contenuti citabili guadagnano visibilità anche senza click.
> Regola d'oro: **una keyword → mappa SEMPRE a quale gara appartiene** prima di scegliere la leva (GBP vs pagina vs entrambe).

## B. I fattori del Local Pack (in ordine di peso reale, 2026)
1. **Rilevanza** della categoria GBP: la *categoria primaria* è il fattore più sottovalutato. "Gastronomia" ≠ "Salumeria"
   ≠ "Negozio di alimentari": scegli quella che il cercatore ha in testa, le secondarie completano.
2. **Prossimità**: distanza utente↔attività. Non la controlli, ma la **batti** con pertinenza+prominenza più forti
   e con pagine/GBP ancorati al *quartiere* (Centro, Borgo Faxhall, Besurica, Farnesiana…).
3. **Prominenza/autorità**: recensioni (volume, media, **freschezza**, **risposte del titolare**), citazioni NAP
   coerenti (PagineGialle, TripAdvisor, directory locali), backlink, menzioni stampa locale (Libertà).
4. **Completezza e attività della scheda**: orari (e orari festivi!), foto recenti, **post GBP**, prodotti/servizi,
   Q&A presidiate, attributi. Una scheda viva batte una scheda compilata e abbandonata.
5. **Coerenza NAP ovunque** (vedi sotto): incoerenze diluiscono la prominenza.

## C. NAP consistency — il pavimento invisibile
**NAP = Name, Address, Phone.** Devono essere **identici al carattere** su: sito, schema.org, GBP, ogni directory/citazione.
- "Via Roma 12" ≠ "V. Roma, 12" ≠ "Via Roma 12/A": per Google possono essere entità diverse → autorità spezzata.
- Definisci **UNA forma canonica** per ogni negozio (nome esatto, indirizzo esatto, telefono in un solo formato) e
  propagala. Aggiungi la **P.IVA** come ancora di entità quando possibile.
- Su un marketplace multi-vendor: il NAP del *negozio* (non di MyCity) è ciò che Google associa al local pack del negozio.

## D. Intento di ricerca locale (è tutto — il volume è secondario)
4 intenti, e localmente pesa l'ultimo:
- **Informazionale** ("cos'è la coppa piacentina DOP") → contenuto utile, costruisce autorità, raramente converte subito.
- **Navigazionale** ("Garetti Piacenza") → la persona vuole *quel* negozio: vinci con la scheda/pagina-negozio canonica.
- **Transazionale/commerciale locale** ("fioraio aperto oggi Piacenza", "consegna spesa a domicilio Piacenza", "[categoria] vicino a me")
  → **qui si gioca l'acquisizione a CAC basso**. Alta intenzione, spesso bassa concorrenza long-tail.
- **"Near me" / vocale** → l'utente non scrive la città (Google la sa dalla geo): ottimizzi rispondendo a "vicino a me"
  con GBP forte + pagine di quartiere. La **ricerca vocale** è in linguaggio naturale ("dov'è il fioraio più vicino aperto adesso") → contenuto in domande/risposte.
> Una keyword da 50 ricerche/mese ad alta intenzione batte una da 5.000 informazionale. **Intento prima del volume, sempre.**

## E. Keyword di quartiere = il moat del piccolo (dove battiamo i giganti)
- I big (Amazon, Glovo, le directory nazionali) coprono "spesa a domicilio Piacenza" ma **NON** "fioraio Borgo Faxhall"
  o "gastronomia pronta Besurica". La **long-tail di quartiere** ha volumi piccoli singolarmente, **enormi sommati**, e bassa concorrenza.
- Formula della keyword-madre: `[categoria/prodotto] + [intento/modificatore] + [Piacenza | quartiere]`.
  Es: "coppa piacentina DOP online", "fiori consegna a domicilio centro Piacenza", "gastronomia pronta Farnesiana".
- **Topic cluster**: una pagina-pilastro ("Spesa a domicilio a Piacenza") + pagine-figlie per categoria/quartiere
  linkate → ci rende l'**autorità locale di categoria** (L5), non singole pagine sparse.
- **Una pagina = una intenzione = una keyword-madre.** Due pagine sulla stessa query = **cannibalizzazione** → consolida.

## F. Schema.org — il traduttore per la macchina ( rich result = CTR a parità di posizione)
- **`LocalBusiness`** (o sottotipo: `Bakery`, `Florist`, `GroceryStore`, `Restaurant`…) sulla **pagina-negozio**:
  `name`, `address` (`PostalAddress`), `telephone`, `geo`, `openingHoursSpecification`, `priceRange`, `image`, `url`, `sameAs` (social/GBP).
- **`Product`** sulla scheda prodotto: `name`, `image`, `description`, `brand`, `offers` (`Offer`: `price`, `priceCurrency`,
  `availability`, `url`). Aggiungi `AggregateRating`/`Review` **solo se le recensioni sono vere e visibili in pagina** (markup finto = manual action).
- **`BreadcrumbList`** per la navigazione (rich result a briciole), **`ItemList`** sulle pagine-listino "[categoria] a [zona]",
  **`FAQPage`** per le Q&A (alimenta AI Overview e può dare accordion in SERP).
- **Regola di ferro**: lo schema deve **riflettere ciò che è visibile in pagina**. Markup di dati assenti = ingannevole = penalità.
  Testa SEMPRE con il **Rich Results Test** + Schema Markup Validator: zero error, zero warning bloccanti.

## G. E-E-A-T applicato al locale (Experience, Expertise, Authoritativeness, Trust)
- **Experience** è la "E" nuova e il nostro vantaggio: un negozio *reale* con un *volto* reale a Piacenza ha esperienza
  diretta che un aggregatore non ha. Mostralo: foto vere della bottega, nome del titolare, anni di attività, "Albo Storico".
- **Trust** è il fattore E-E-A-T dominante: NAP coerente, recensioni vere e risposte, HTTPS, pagine "Chi siamo / Contatti /
  Privacy / Resi" complete, info legali (P.IVA). Senza Trust, gli altri E valgono poco.
- **Helpful Content (2026)**: Google premia contenuto *people-first* scritto per l'umano del posto, non per il crawler.
  Il test: "questa pagina aiuta davvero un piacentino, o esiste solo per rankare?". Se la seconda → è il rischio doorway.

## H. L'aggancio MyCity (dove il sapere diventa il NOSTRO)
La causa è **"salviamo il centro / Piacenza non è in vendita"**: la SEO locale è coerente con la missione perché
**fa trovare le botteghe vere** quando il piacentino cerca. Il moat è la **long-tail di quartiere** che i giganti ignorano:
ogni "[categoria] a [quartiere]" ben fatta è un piccolo presidio che Amazon non copre. La SEO **abilita l'acquisizione
a CAC organico ~0 e duraturo** (a differenza delle ads, non smette di rendere quando spegni il budget). Ogni pagina deve
poter rispondere SÌ a: *"questa pagina merita la #1 più di quella che ci sta ora, o è rumore che Google sotterrerà?"*.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Processo di KEYWORD RESEARCH locale (dato reale, non indovinato)
1. **Semina** dai dati reali: categorie/prodotti reali da **Supabase** (sola lettura) + zone servite da `Zone di Consegna`.
   Mai keyword su zone che operations **non copre** (genererebbero doorway + ordini impossibili).
2. **Espandi** con i modificatori locali: `Piacenza`, `centro`, nome-quartiere, `vicino a me`, `online`, `a domicilio`,
   `aperto oggi`, `consegna`, `DOP`, `artigianale`, dialetto/abbreviazioni come cerca davvero il piacentino.
3. **Verifica intento e SERP**: per ogni candidata fai **WebSearch** della query reale → guarda chi è in cima
   (local pack? organico? un aggregatore? un negozio?) e **perché**. Quella SERP è il tuo bersaglio da battere.
4. **Mappa**: ogni keyword → `intento` · `gara` (pack/organico/entrambe) · `pagina-madre` · `confidenza-volume`
   (dichiara se è **stimato** senza tool o **verificato** con tool). Vai in `keyword-map` (memoria, asset versionato).
5. **Prioritizza**: `intento d'acquisto × fattibilità (concorrenza bassa) × copertura reale (abbiamo il negozio/zona)`.
   Scarta vanity e keyword-fantasma. → Output: lista priorizzata, non un dump.

## TOOL 2 — Il LOOP INTERNO della pagina (mai la prima bozza)
1. [ ] **Brief in 1 riga:** keyword-madre + intento + gara + a quale piacentino serve.
2. [ ] **3 ANGOLI diversi** per la pagina (es. per-categoria · per-quartiere · per-intento-stagionale) — idee diverse, non 3 versioni.
3. [ ] **Critica vs SERP reale** (Tool 1.3): per ognuno, "batte il #1 attuale? perché?". Studia il vincente.
4. [ ] **Ghigliottina:** *«questa pagina merita la #1 più di chi ci sta ora, o è rumore?»* → se rumore, **kill**.
5. [ ] **Tieni 1**, uccidi 2 (annota perché → memoria). 6. [ ] **Anti-cannibalizzazione:** nessun'altra nostra pagina punta la stessa keyword? Se sì, consolida.
7. [ ] **Raffina 2-3 round:** R1 risposta all'intento → R2 title+meta per il CTR → R3 schema+link interni+indicizzabilità.
8. [ ] Solo ora passi al QA (Tool 7). Dichiara keyword-madre, intento, e perché batte il risultato attuale.

## TOOL 3 — CHECKLIST ON-PAGE (una ❌ = non pubblicabile)
- [ ] **URL** pulito, breve, parlante, con la keyword: `/negozi/garetti-piacenza` · `/coppa-piacentina-dop`. No id/parametri inutili. Lowercase, trattini.
- [ ] **H1 unico** con la keyword-madre, naturale (non stuffato). Un solo H1 per pagina.
- [ ] **Title** (~50-60 char) keyword + località + amo-CTR: `Coppa Piacentina DOP — consegna a Piacenza | MyCity`. Unico per pagina.
- [ ] **Meta description** (~150-160 char) che *vende il click*: beneficio + località + CTA. Unica. (Non è fattore di ranking ma muove il CTR.)
- [ ] **Heading H2/H3** che strutturano per sotto-intenti e domande (utili anche per AI Overview).
- [ ] **Copy ≥ ~300 parole utili** all'umano (Helpful Content), keyword + sinonimi/entità correlate **naturali**. Zero keyword stuffing.
- [ ] **Schema.org** giusto per il tipo di pagina (Tool 6 sapere F), valido al Rich Results Test, **riflette la pagina**.
- [ ] **Link interni** contestuali (pagina-figlia↔pilastro, negozio↔categoria↔quartiere) con anchor descrittivo.
- [ ] **Immagini**: `alt` descrittivo+keyword, compresse (peso → CWV), `width/height` per evitare layout shift.
- [ ] **Canonical** corretto · **una** keyword-madre · breadcrumb · niente contenuto duplicato.
- [ ] **Mobile-first** e leggibile (la maggioranza delle ricerche locali è da telefono).

## TOOL 4 — OTTIMIZZAZIONE Google Business Profile (la leva del local pack)
> Lavoro 🟡 (scheda reale del negozio): prepari la bozza completa, parte con l'ok del negoziante.
1. **Categoria primaria** = quella esatta dell'intento dominante; secondarie a completare. (Il fattore #1, vedi sapere B.)
2. **NAP canonico** (Tool 6 sapere C) identico a sito+schema. Telefono locale, **orari + orari festivi**, link al sito/pagina-negozio.
3. **Descrizione** con keyword naturali + il *Volto/storia* (E-E-A-T Experience). **Foto vere** recenti (interno, prodotti, titolare se consente).
4. **Recensioni**: strategia di richiesta (post-consegna, customer-success) + **rispondere a TUTTE** (anche le negative, con garbo). Freschezza conta.
5. **Post GBP** periodici (novità, prodotti, eventi) + **Prodotti/Servizi** popolati + **Q&A** presidiate. Una scheda *viva*.
6. **Attributi** veri (consegna, ritiro, pagamenti). Verifica/rivendica la scheda solo se il negozio ci autorizza (🔴 rivendicare schede non nostre).

## TOOL 5 — CHECKLIST PAGINA-NEGOZIO / PAGINA-PRODOTTO
**Pagina-negozio:** H1 = nome negozio + categoria + località · descrizione con storia/Volto + categorie trattate ·
NAP visibile e coerente · orari · mappa · `LocalBusiness` schema · link alle sue categorie/prodotti · CTA "ordina/vedi catalogo" ·
recensioni se vere · foto vere. *Deve poter essere la pagina canonica per "[nome negozio] Piacenza".*
**Pagina-prodotto:** H1 = nome prodotto (+ qualifica DOP/artigianale) · descrizione utile (origine, uso, perché questo) ·
prezzo/disponibilità visibili = `Product`+`Offer` schema · immagini vere con alt · negozio di provenienza linkato (autorità+fiducia) ·
breadcrumb · prodotti correlati (link interni). *Niente schede thin copia-incolla: ognuna risponde a una micro-domanda d'acquisto.*

## TOOL 6 — AUDIT TECNICO MINIMO (il pavimento dell'indicizzabilità)
1. **Indicizzabilità:** la pagina NON è in `noindex`? `robots.txt` non la blocca? È in **sitemap**? È **linkata** internamente (non orfana)?
2. **Canonical** coerente (auto-referenziale o verso la versione giusta) → niente duplicati che si cannibalizzano.
3. **Rendering:** il contenuto è nell'HTML servito (**SSR/SSG**)? Se è solo JS lato client, Google può non vederlo → **segnala a @frontend-dev**.
4. **Core Web Vitals** (il pavimento UX-SEO 2026): **LCP < 2.5s · INP < 200ms · CLS < 0.1**. Misura (PageSpeed/CraUX); se rossi → @frontend-dev/@devops.
5. **HTTPS** ok · niente catene di redirect · 404 gestite · hreflang non serve (mono-lingua) · structured data senza errori.
6. **Mobile-first**: Google indicizza la versione mobile → è quella che conta.
> Confine: tu **diagnostichi e specifichi** (cosa+dove+perché+keyword). La **modifica al codice** è 🟡, solo in branch, la fa @frontend-dev. Mai deploy (🔴).

## TOOL 7 — CHECKLIST QA PRE-CONSEGNA / PRE-PUBBLICAZIONE (una ❌ = non esce)
- [ ] **Onestà/white-hat:** zero keyword stuffing, zero doorway, zero schema di dati assenti, zero recensioni finte, zero claim gonfiati.
- [ ] **Dato reale:** negozio/zona/catalogo **veri** (Supabase). Volume/posizione: **dichiarata la confidenza** (stimato vs verificato).
- [ ] **On-page** (Tool 3) completa · **schema validato** al Rich Results Test · **NAP coerente** sito↔schema↔GBP.
- [ ] **Anti-cannibalizzazione** verificata · **indicizzabilità** ok (Tool 6).
- [ ] **Ghigliottina superata** ("merita la #1 più di chi ci sta"). · **Keyword-madre + intento + KPI atteso** dichiarati.

## TOOL 8 — SITEMAP & architettura del crawl
- **`sitemap.xml`** (auto-generata dal CMS/codice) include **tutte e solo** le pagine indicizzabili (negozi, prodotti, categorie,
  pagine-quartiere reali); **escludi** carrello/checkout/account/filtri-infiniti. `lastmod` aggiornato. Inviata in **Search Console**.
- **`robots.txt`** punta alla sitemap, blocca le aree inutili (parametri, faccette infinite) ma **non** le pagine da rankare.
- **Architettura a silos**: Home → pilastri-categoria → pagine negozio/prodotto/quartiere, max ~3 click di profondità.
  Link interni che fanno fluire autorità verso le pagine-money. Niente pagine orfane.

## TOOL 9 — RANKING-LOG & misura (loop chiuso, strato 7)
Per ogni intervento dichiara **keyword target · gara · posizione attesa · KPI** (posizione media, traffico organico, CAC organico → ordine).
Quando torna il dato da **Search Console** (query/posizione/CTR/impression) scrivi l'esito in `memoria-squadra/seo.md`:
`AAAA-MM-GG · keyword · pos. prima→dopo · CTR · lezione`. Senza Search Console lavori **alla cieca** sui ranking: dillo a Nicola come carburante.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)
> Modella, non copiare. Ogni voce: COSA · PERCHÉ (principio) · MYCITY.

## PAGINA "[categoria] a [quartiere]"
- ✅ **GOLD — "Fioraio a domicilio in centro a Piacenza"** con copy che risponde all'intento (quali fioristi, zona, tempi),
  `ItemList`+`LocalBusiness` validi, link interni puliti, foto vere. *Perché:* risponde a una query reale d'acquisto su una
  long-tail che i big ignorano; *utile all'umano* (Helpful Content) → conquista organico + alimenta il pack. *MyCity:* il moat di quartiere.
- ❌ **SPAZZATURA — 200 doorway "[categoria] a [zona-non-servita]"** identiche con città/quartiere swappato, contenuto thin.
  *Perché:* Google le legge come **doorway/thin content** → penalità che **brucia l'autorità di tutto il dominio**; e promette consegne che operations non fa (danno cross-silo).

## PAGINA-NEGOZIO
- ✅ **GOLD — Garetti**: H1 "Garetti — Salumeria storica in Piazza Duomo, Piacenza", storia+Volto (E-E-A-T Experience),
  NAP coerente, `LocalBusiness` valido, link alle sue 3 DOP. *Perché:* diventa la **pagina canonica** per "Garetti Piacenza"
  (navigazionale) e ancora l'entità reale. *MyCity:* la fiducia del bottegaio reale che un aggregatore non ha.
- ❌ **SPAZZATURA — pagina-negozio template vuota**: "Garetti — negozio su MyCity", 2 righe generiche, NAP assente, zero schema.
  *Perché:* thin + nessun segnale d'entità → invisibile, non si posiziona neanche sul proprio nome.

## PAGINA-PRODOTTO
- ✅ **GOLD — "Coppa Piacentina DOP"**: descrizione vera (origine, stagionatura, uso), prezzo/disponibilità → `Product`+`Offer`,
  immagine vera con alt, negozio linkato, breadcrumb. *Perché:* schema valido = **rich result** (prezzo in SERP) = CTR più alto a parità di posizione.
- ❌ **SPAZZATURA — 500 schede copia-incolla** con descrizione identica e `Product` senza `offers`. *Perché:* contenuto duplicato thin → Google ne indicizza una e ignora il resto.

## GOOGLE BUSINESS PROFILE
- ✅ **GOLD — scheda viva**: categoria primaria esatta, NAP canonico, orari+festivi, foto recenti, **risposta a ogni recensione**, post settimanali.
  *Perché:* completezza+freschezza+recensioni = i fattori #1 del local pack → entra nei 3 di Maps.
- ❌ **SPAZZATURA — scheda compilata e abbandonata**: categoria sbagliata ("Negozio" generico), zero recensioni-risposte, orari vecchi.
  *Perché:* Google premia le schede attive; una morta perde il pack anche con prossimità migliore.

## TITLE / META
- ✅ **GOLD:** `Coppa Piacentina DOP — consegna a domicilio a Piacenza | MyCity` (keyword+località+brand, vende il click).
- ❌ **SPAZZATURA:** `Home — MyCity` / `Prodotto` / title duplicati su 100 pagine. *Perché:* zero keyword, zero CTR, cannibalizzazione.

## SCHEMA
- ✅ **GOLD:** `LocalBusiness` con `openingHoursSpecification`, `geo`, `sameAs` → validato, riflette la pagina.
- ❌ **SPAZZATURA:** `AggregateRating` 4.9★ su una pagina **senza recensioni visibili**. *Perché:* markup ingannevole = **manual action** (rimozione dai rich result o penalità).

## 🏆 I pattern vincenti distillati (regole trasversali)
Intento > volume · una pagina = una keyword-madre · long-tail di quartiere = moat · GBP vince il pack, sito vince l'organico ·
NAP identico ovunque · schema che riflette la pagina, validato · Helpful Content per l'umano · E-E-A-T col Volto reale ·
indicizzabilità+CWV = pavimento · misura su Search Console (loop chiuso).
## 🚩 Red flags (uccidi a vista)
Keyword stuffing · pagine doorway/gemelle thin · cannibalizzazione · schema di dati assenti/finti · recensioni finte ·
title/meta duplicati o "Home — MyCity" · NAP incoerente sito↔GBP · `noindex`/robots che blocca pagine-money · pagine orfane ·
keyword su zone non servite · inseguire volume senza intento · ricette SEO del 2018 senza verificare l'algoritmo attuale.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, dove si innesta)
> Senza questo il kit è un fuoriclasse a mani vuote: produce ottime *strutture* (title/schema/piano-pagine) ma
> con volumi **stimati** e ranking **alla cieca**. Col carburante il tetto sale da 8 a 10. Ecco ESATTAMENTE cosa serve:

| Carburante | A cosa serve | Dove si innesta |
|---|---|---|
| **Google Search Console** (query, posizione, CTR, impression reali) | misura vera + loop chiuso → si impara dai numeri, non si indovina | Tool 9, Tool 1.4, strato 7 |
| **Accesso/ok ai Google Business Profile** dei negozi | ottimizzare le schede = vincere il local pack | Tool 4, Galleria GBP |
| **Tool keyword** (volumi veri vs stimati) | priorità su dato reale, non su intuizione | Tool 1, ranking-log |
| **Catalogo + zone reali** (Supabase, sola lettura) | generare pagine/keyword VERE, mai doorway su zone non coperte | Tool 1, Tool 5 |
| **Foto vere + storia/Volto del negozio** | E-E-A-T Experience, pagine-negozio non thin, GBP vivo | sapere G, Tool 4, Tool 5 |
| **Consensi del negoziante** (modificare GBP, citare nome/foto) | sblocca le ottimizzazioni reali sulle schede (🟡) | Tool 4, QA Tool 7 |
| **PageSpeed/CrUX + accesso codice** (con @frontend-dev) | misurare e correggere Core Web Vitals/indicizzabilità | Tool 6 |
| **Recensioni reali in pagina** | abilitano `AggregateRating`/`Review` onesti (mai finti) | sapere F, Galleria schema |

Finché manca, **NON inventare e NON consegnare un compromesso**: usa segnaposto chiari, **dichiara la confidenza**
(stimato vs verificato) e chiedi il carburante a Nicola come leva che alza il livello. *Senza Search Console lavoro alla cieca sui ranking.*

---
*Manutenzione: questo kit è vivo. Quando torna il dato da Search Console dopo un intervento, aggiorna la Galleria
(nuovo gold/spazzatura col perché) e `memoria-squadra/seo.md`. Gli algoritmi Google cambiano (Helpful Content, AI Overview/SGE):
**verifica le best practice attuali prima di un intervento grosso**, non applicare ricette del 2018. RIASSUMI/POTA mensile: resta denso e affilato.*
