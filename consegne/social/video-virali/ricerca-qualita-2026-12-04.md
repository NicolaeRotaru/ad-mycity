---
data: 2026-12-04 12:38
tipo: ricerca
tema: qualità dei video generati (immagine e movimento), confronto con i generatori migliori e catena aperta su vast
stato: bozza da leggere, nulla speso, nulla pubblicato
---

# Video di qualità altissima spendendo pochissimo: cosa fanno i migliori e come ci arriviamo noi

**In breve.** I generatori più famosi, come Higgsfield, non hanno un modello segreto: usano i modelli grandi degli altri e rifiniscono bene. Possiamo fare lo stesso coi modelli aperti su una scheda a noleggio, fra 1,40 e 2,55 dollari a reel secondo i conti di questa ricerca, che sono stime.

## In parole semplici

Prima il quadro: abbiamo guardato perché i video dei generatori più famosi sembrano veri e i nostri no.

Higgsfield non ha un modello segreto. In gran parte rivende i modelli migliori degli altri, come Kling, Veo e Seedance.

Ci aggiunge tre cose: movimenti di camera già pronti, la scelta del modello giusto per ogni scena e un passaggio finale che alza la definizione.

I loro video sono migliori dei nostri per tre motivi: un modello molto più grande, una rifinitura finale e un suono vero.

Oggi usiamo un modello piccolo, da 5 miliardi di «parametri» (le manopole interne che il modello regola mentre impara).

I migliori modelli aperti che possiamo usare in Italia ne hanno da 14 a 64 miliardi. È come passare da un apprendista a un operatore esperto.

Un esempio vero: nella clip delle arance, il modello piccolo non «ricorda» quante arance c'erano e ne inventa altre.

Un modello più grande, a cui diamo noi sia la prima sia l'ultima immagine, ha molto meno spazio per inventare.

Il conto stimato per un reel da 15 secondi: tra circa 1,40 e 2,55 dollari con la catena nuova su vast.

Con i servizi chiusi migliori lo stesso reel costa da circa 3 a circa 38 dollari, a seconda del modello.

## Cosa cambia per te

Puoi restare su vast, come hai deciso il 3 dicembre, e alzare comunque la qualità.

Cambiano tre cose: il modello (dal piccolo al fratello grande, con la stessa licenza libera), la rifinitura e il suono.

La rifinitura vuol dire tre passaggi: alzare la definizione, rendere il movimento più fluido, dare grana e colore uguali a tutto il reel.

Per il suono, il rimedio più economico è il rumore vero del negozio: 30 secondi registrati col telefono valgono più di un suono sintetico.

Il costo vero su vast non è generare: è scaricare i modelli. L'ultima volta il download ha preso 1,13 dollari su 1,17 spesi, quasi tutto.

Per questo conviene fare in una sola accensione tutti i video di una settimana. Così il download si paga una volta sola.

Due novità di mercato che ci riguardano. Il servizio video di OpenAI, Sora, ha chiuso il 24 settembre 2026.

E alcuni modelli aperti fortissimi hanno una licenza che esclude l'Europa: per Piacenza non si possono usare, anche se sono gratis.

## Cosa devi fare

Primo: dire sì o no alla prova del modello grande, già chiesta. Il tetto è 2,50 dollari e ci sta nei 2,68 che restano del budget di 10.

Dentro la stessa accensione proverei anche la rifinitura. Così vediamo in un colpo solo prima e dopo.

Secondo: decidere se vuoi un confronto alla cieca con un servizio chiuso. Tre clip da 4 secondi con Veo costano circa 1,20 dollari.

È un'eccezione alla tua regola «i video solo con vast». Per questo la decidi tu, e servirebbe budget nuovo.

Terzo, se puoi: mandare 30 secondi di rumore vero di un negozio, registrati col telefono. Servono la cassa, i sacchetti e la porta che si apre.

## Cosa non ho verificato

Non ho potuto aprire le pagine originali: la rete di questo ambiente blocca i siti delle classifiche e dei modelli.

Quasi tutto viene quindi dai riassunti del motore di ricerca. L'unica eccezione è il listino del portale Vercel, che ho letto dal vivo il 4 dicembre.

I tempi per clip sulla nostra scheda sono stime prese da prove di altri. Non sono misure nostre.

Le licenze vanno lette sul file originale prima di usare un modello per un cliente. Restano incerti due attrezzi: quello che aggiunge fotogrammi e quello per il labiale.

Le classifiche cambiano ogni settimana. Le fotografie che ho trovato non coincidono tra loro, e lo segnalo ogni volta.

---

## Dettagli tecnici

## Come leggere le etichette

- **[UFF]** documentazione, scheda del modello o listino ufficiale. Quasi sempre letto dal riassunto del motore di ricerca, non dalla pagina (rete bloccata: `artificialanalysis.ai` e `huggingface.co` non risolvono da qui). Eccezione: il catalogo di Vercel AI Gateway, letto dal vivo il 2026-12-04 con la lettura pubblica del catalogo (nessuna spesa).
- **[MIS]** misura o classifica con metodo dichiarato (arena con voti alla cieca, benchmark con scheda e impostazioni).
- **[OPI]** blog, recensione, rivenditore, stampa o mia deduzione. Non fidarsi dei numeri senza ricontrollo.
- **[NOSTRO]** dato delle nostre prove, preso dal mandato (non rimisurato oggi).
- **[STIMA]** conto mio, con la formula scritta accanto.
- Quando due fonti si contraddicono le riporto tutte e due.

## Sintesi per chi ha fretta (le scoperte che cambiano il lavoro)

1. **Higgsfield è soprattutto un aggregatore** con preset di camera, instradamento verso il modello migliore e upscale. Ha modelli propri (DoP per immagine→video, Soul per immagini), ma la stampa riporta che non addestra un modello di base proprio. [UFF/OPI, fonti in contrasto]
2. **Il nostro modello è il più piccolo della famiglia**: Wan 2.2 TI2V-5B. Il fratello Wan 2.2 A14B ha 27 miliardi di parametri totali, 14 attivi per passo, stessa licenza Apache 2.0. [UFF]
3. **Wan 2.5, 2.6, 2.7 e 3.0 non hanno pesi scaricabili.** Wan 3.0 è primo nella classifica testo→video di Artificial Analysis. Esiste solo come servizio, anche su Vercel a 0,10-0,20 $/s. [UFF/MIS]
4. **Esclusi per licenza in UE**: HunyuanVideo 1.5, HunyuanVideo-Foley, MiniMax H3 (Hailuo 3.0) e i suoi derivati HyperFlow H3 Flash e Pika H3 Flex. [UFF/OPI]
5. **Il miglior modello aperto con licenza pulita per uso commerciale è NVIDIA Cosmos3-Super-Image2Video** (64 miliardi, licenza OpenMDW 1.1, uscite libere). Era primo tra gli aperti a fine maggio 2026. Ma richiede 4-8 schede H100/H200 o una B200. [UFF]
6. **Sora 2 non esiste più via API**: chiusa il 24/9/2026. [UFF]
7. **Il primo in classifica immagine→video, MAGI-2 (Sand.ai), costa 0,08 $/s a 1080p con audio**: 0,40 $ per 5 secondi. È l'unico chiuso di vertice vicino ai nostri costi. Non è su Vercel. [MIS/OPI]
8. **Quasi tutti gli attrezzi audio aperti sono non commerciali o esclusi in UE** (MMAudio, ThinkSound, Woosh, HunyuanVideo-Foley). L'unico pulito trovato è il Foley LoRA di LTX-2.3, con licenza gratuita sotto 10 milioni di dollari di ricavi. [UFF/OPI]
9. **Gli acceleratori lightx2v per Wan 2.2 sono Apache 2.0.** CausVid invece è CC BY-NC-SA: vietato l'uso commerciale. [UFF]
10. **Il costo dominante su vast resta il download**: per un reel singolo pesa più della metà del conto. Si batte con le sessioni a lotti e con l'offerta che ha il traffico meno caro. [NOSTRO/STIMA]

---

## 1. Cos'è davvero Higgsfield, e i concorrenti di punta

### 1.1 Higgsfield

| Voce | Cosa risulta | Etichetta |
|---|---|---|
| Azienda | Fondata nel 2023 da Alex Mashrabov (ex responsabile AI generativa di Snap). Prodotto web lanciato a marzo 2025. Valutazione 1,3 mld $ a gennaio 2026, 5,4 mld $ ad agosto 2026 dopo una Serie B da 400 M$. | [OPI stampa: TechCrunch, The Next Web] |
| Ricavi | «Ricavi annualizzati» oltre 1 mld $ a settembre 2026. Metodo dichiarato dal fondatore: ultime 4 settimane × 13 (proiezione, non incassato). 32 milioni di utenti, quasi 1 milione di abbonati paganti secondo l'azienda. | [UFF dichiarazione aziendale, riportata dalla stampa] |
| Modelli propri | **DoP** (Director of Photography): immagine→video costruito sul controllo della camera, in tre tagli Lite/Standard/Turbo che cambiano solo la velocità. Nell'app compare come «Higgsfield Standard». | [UFF help center Higgsfield] |
| Altri modelli «propri» | Soul 2.0, Soul Cinema, Soul ID (volto coerente), Soul HEX, Speak 2.0 (labiale), Higgsfield Upscale. Una recensione nota che Higgsfield non dice se DoP è addestrato da zero. | [OPI vanja.io] |
| Contraddizione | La stampa e Sacra scrivono che Higgsfield **non addestra un proprio modello di base** e ha investito su flusso di lavoro, instradamento e motore di calcolo. Lettura mia: DoP e Soul sono probabilmente rifiniture sopra basi altrui. | [OPI dealroom/Sacra; deduzione mia] |
| Modelli altrui rivenduti | Kling 3.0, Veo 3.1, Sora 2 (finché esisteva), Seedance 2.0 e 2.5, MAGI-2 dal 25/11/2026, Nano Banana Pro per le immagini. | [OPI più recensioni] |
| Preset di camera | 50+, 70+ o 100+ a seconda della fonte: i conteggi non coincidono. | [OPI] |
| Strumenti | Upscale e labiale (Lipsync Studio / Speak) dentro la «modifica generativa». Una guida consiglia l'upscale per ultimo: farlo prima del labiale è lavoro buttato. | [UFF help center; OPI guida] |
| Prezzi abbonamento | Starter 19 $/mese, 270 crediti, solo Seedance Fast e Mini. Plus 59 $ (47 $ annuale), 1.200 crediti. Ultra 129 $ (99 $ annuale), 3.000 crediti, fino a 375 $ per 9.000 crediti. Alcuni siti riportano cifre diverse (15/39/99 $): da scartare. | [OPI più blog concordi; listino ufficiale non letto] |
| Costo di un credito | Da 0,049 $ (Plus mensile: 59 / 1.200) a 0,033 $ (Ultra annuale: 99 / 3.000). | [STIMA] |
| Crediti per clip | Kling 3.0 720p 5 s: 7-10 crediti. Veo 3 con audio, 8 s: 58 crediti. Seedance 2.0 5 s: 22-30 (720p), 45 (1080p). Speak 2.0 720p 5 s: 14. Cifre diverse tra fonti e date. | [OPI] |
| API | Separata dall'abbonamento: saldo in dollari, ricarica minima 5 $. Video a secondo, DoP a generazione. Higgsfield stessa cita Kling 3.0 a 0,084 $/s. DoP via WaveSpeed: da 0,13 $ a clip da 5 s. | [UFF help center; UFF/OPI blog Higgsfield; UFF listino WaveSpeed] |
| Licenza d'uso | Piani a pagamento: uso commerciale senza attribuzione (Termini del 26/7/2026, citati da The Post Flow). Piano gratis: filigrana e niente uso commerciale secondo Creatify. | [OPI] |
| **Attenzione dati** | Gli stessi Termini permetterebbero a Higgsfield di addestrarsi su caricamenti e generazioni, salvo piani Team o Enterprise. Per noi conta: le foto dei negozi sono «cose degli altri». | [OPI che cita i Termini, da leggere] |

### 1.2 I concorrenti di punta (scheda breve)

Prezzi «Vercel» = catalogo Vercel AI Gateway letto dal vivo il 2026-12-04 [UFF]. Il proxy di questo ambiente ha già le credenziali per quel portale.

| Modello (azienda) | Cosa sa fare (documentato) | Prezzo di listino | Note per noi |
|---|---|---|---|
| **Veo 3.1** (Google) | Audio nativo [UFF]. Prima e ultima immagine [UFF documentazione Gemini]. 720p, 1080p, 4K [UFF]. A 1080p e 4K la durata deve essere 8 s; a 720p 4, 6 o 8 s [UFF pagina Vercel]. Un forum riporta che l'ultima immagine funzionava solo a 8 s su Vertex [OPI]. | Vercel: 1080p 0,40 $/s con audio, 0,20 senza; 4K 0,60/0,40. **Fast**: 0,15/0,10. **Lite**: 1080p 0,08/0,05, 720p 0,05/0,03. | Nel piano gratuito Gemini era a limite 0 [NOSTRO]. Il vincolo degli 8 s a 1080p fa pagare 8 s anche per una scena da 3. |
| **Gemini Omni Flash 1.1/1.2** (Google) | Modello unico per testo, immagine, audio e video. Prima/ultima immagine [UFF documentazione]. Durata 3-15 s nella 1.2 [OPI Runware]. | Circa 0,07 o 0,10 $/s a 720p: due fonti in disaccordo. Su Vercel il prezzo dei token video non è esposto. | Nella classifica immagine→video v2.1 è solo 19° (1086) [MIS]. |
| **Sora 2** (OpenAI) | — | Ultimi prezzi: 0,10 $/s (sora-2, 720p); sora-2-pro 0,30-0,70 $/s. | **API chiusa il 24/9/2026, senza sostituto diretto** [UFF pagina OpenAI]. |
| **Kling 3.0 / O3** (Kuaishou) | Audio nativo, multi-inquadratura, 3-15 s, 9:16 [OPI]. Kling Motion Control esiste anche come modello a sé [UFF catalogo Vercel]. Prima/ultima immagine: non confermato. | Pagina ufficiale Kling: 1080p 0,112 $/s senza audio, 0,168 con audio [UFF]. Vercel: pro 0,224 senza audio, 0,336 con audio [UFF]. **Le due fonti ufficiali differiscono del doppio.** | In testa a una classifica alternativa (llm-stats, dicembre 2026: 1934) [MIS]. |
| **Seedance 2.5** (ByteDance) | Fino a 30 s in un colpo, fino a 50 riferimenti (30 immagini, 10 video, 10 audio), audio nativo con labiale [UFF blog Seed; OPI]. Risoluzione: 1080p, 2K o 4K secondo fonti diverse. Una recensione nota che le liste di inquadrature vengono spesso fuse in meno tagli [OPI]. | A token. Vercel: 10,7 $ per milione (480p-720p), 11,7 $ (1080p). Con la formula larghezza×altezza×fotogrammi al secondo×secondi/1024: ≈0,23 $/s a 720p, ≈0,57 $/s a 1080p [STIMA; coincide con json2video]. Flash 720p: ≈0,15 $/s [STIMA]. | Pari merito col primo nella classifica immagine→video [MIS]. Una fonte dice che BytePlus non ha ancora pubblicato il 1080p [OPI]. |
| **Wan 3.0** (Alibaba) | Fino a 30 s, 480p-1080p, audio insieme al video [UFF Alibaba]. **Nessun peso pubblico** [più fonti]. | Vercel: 0,05 (480p), 0,10 (720p), 0,20 (1080p) $/s; Prime 0,068/0,14/0,28 [UFF]. La pagina Alibaba per Singapore e Germania riporta 0,041/0,083/0,165 $/s [UFF]. | Primo nella classifica testo→video v2.1 (1175) [MIS]. |
| **MAGI-2** (Sand.ai) | Fino a 30 s, 1080p, audio nativo [OPI]. Pesi promessi «in futuro», senza data né licenza [OPI]. Una versione «Preview» da 114 miliardi sarebbe Apache 2.0, ma richiede 8 schede Hopper [OPI una sola fonte]. | 0,08 $/s a 1080p su API Sand.ai e Higgsfield (0,40 $ per 5 s) [OPI più fonti concordi]. Una fonte cita 0,5 yuan/s [OPI]. | **Primo nella classifica immagine→video v2.1 (1163-1165)**, pari con Seedance 2.5 [MIS]. Non è su Vercel: servirebbe un account nuovo. |
| **Runway Gen-4.5 / Aleph 2.0** | Gen-4.5: 720p, 2-10 s, solo prima immagine; ultima immagine non trovata [OPI]. Aleph 2.0 modifica video esistenti; il vecchio Aleph è uscito dall'API il 30/7/2026 [OPI]. | Gen-4.5: 12 crediti/s = 0,12 $/s (sceso da 25 a metà giugno 2026). Aleph 2.0: 0,28 $/s, minimo 56 crediti. Supplemento per uscita HDR [UFF pagina prezzi Runway, importo non letto]. | — |
| **Hailuo / MiniMax H3** | Pesi aperti dal 3/8/2026, ma licenza che **esclude UE, Regno Unito, Corea del Sud e USA**, uscite comprese [OPI più fonti]. | Vercel: 0,08 $/s a 768p, 0,13 a 2K [UFF]. | La stampa riporta che MiniMax limita l'accesso dall'estero per dispute sul diritto d'autore [OPI SCMP]. Da evitare. |
| **Luma Ray3.2** | Uscita HDR e HDR+EXR a pagamento [OPI]. | 5 s: 0,30 $ (720p), 1,20 $ (1080p); HDR ×2, HDR+EXR ×3 [OPI che cita il listino ufficiale]. | — |
| **Pika H3 Flex** | Coppia di adattatori sopra MiniMax H3, uscita il 29/10/2026 [OPI]. | Da circa 0,01 $/s a 480p [OPI non verificato]. | Eredita la licenza MiniMax: da evitare. |

### 1.3 Chi è in testa alle classifiche (fine 2026)

Le fotografie non coincidono e le scale cambiano tra una classifica e l'altra: i punteggi Elo di classifiche diverse non si confrontano tra loro.

| Classifica | In testa | Fonte |
|---|---|---|
| Artificial Analysis immagine→video v2.1 | MAGI-2 primo con 1163, pari con Seedance 2.5. Subito dietro Seedance 2.5 Flash e HiDream-O1-Video 1.1. Gemini Omni Flash 1.2 è 19° con 1086. | [MIS] post AA del 25/11/2026 e Dataconomy (1165 con audio, 1151 senza) |
| Artificial Analysis testo→video v2.1 | Wan 3.0 e Utopai X appaiati a 1175. In un'altra fotografia Utopai X scende a 1167. Seedance 2.5 è 5° con 1158. Gemini Omni Flash 1.1 è 10° con 1130. | [MIS] incorporamento AA |
| AA, solo pesi aperti, testo→video | MiniMax H3 primo con 1159. LTX-2.5 Fast e Pro seguono a circa 950. | [MIS] |
| AA, solo aperti, immagine→video con audio | MiniMax H3 primo con 1184. Poi MAGI-2 Preview con 1101 e LTX-2.5 Fast con 1042. | [MIS] |
| AA, solo aperti, immagine→video senza audio | NVIDIA dice che Cosmos3-Super-Image2Video era primo tra gli aperti il 2026-05-28 [UFF dichiarazione NVIDIA]. Una fotografia più recente della v2.1 mette in testa HyperFlow H3 con 1123. Seguono MiniMax H3 e Pika H3 Flex, sotto 1110. Sono tutti con licenza MiniMax. | [UFF/MIS] |
| LMArena (arena.ai) testo→video | Kandinsky 5.0 Video Pro è 39° con 1175. Veo 2 ha 1165. Wan 2.2 A14B è 44° con 1132. | [MIS] |
| llm-stats, dicembre 2026 | Kling v3 1934, poi Happy Horse 1.0 e Seedance 2.0 Fast. | [MIS, metodo non letto] |

---

## 2. Perché sono così buoni

| Fattore | Documentato | Supposto | Per noi |
|---|---|---|---|
| **Dimensione del modello** | Wan 2.2 A14B: due «esperti» da 14 miliardi, 27 totali e 14 attivi per passo. Il primo lavora quando l'immagine è ancora rumore e decide la composizione. Il secondo rifinisce il dettaglio [UFF]. LTX-2.5: 22 miliardi [UFF]. Cosmos3-Super: 64 miliardi [UFF]. MiniMax H3: 33 miliardi [OPI]. Veo, Kling, Seedance: dimensione non dichiarata; la scheda di Veo 3 dice solo «diffusione latente» [UFF]. | I chiusi di vertice sono probabilmente più grandi dei 14 miliardi attivi di Wan [OPI]. | Noi usiamo 5 miliardi. Il salto più economico è passare a A14B, stessa famiglia e stessa licenza. |
| **Dati scelti e descritti bene** | Seedance 1.0: cura a più stadi e bilanciamento dei dati, più un modello addestrato apposta per scrivere le didascalie dei video [UFF rapporto tecnico]. Wan 2.2: +65,6% immagini e +83,2% video rispetto a Wan 2.1, con etichette estetiche su luce, composizione, contrasto e tono [UFF Alibaba]. | DeepLearning.AI nota che questi numeri non sono verificati da terzi [OPI]. | Non lo possiamo rifare. Possiamo però scegliere modelli addestrati con etichette estetiche (A14B sì, 5B in misura minore). |
| **Rifinitura con il giudizio umano** | Seedance 1.0: rifinitura supervisionata su un set piccolo e curato, poi apprendimento per rinforzo con premi su più dimensioni [UFF]. | Tutti i chiusi di vertice lo fanno [OPI]. | È la ragione principale per cui i chiusi «sbagliano meno». Da noi lo sostituiamo con la selezione: 3 varianti per scena e scegliamo. |
| **Distillazione e velocità** | Seedance 1.0: 10 volte più veloce con distillazione a più stadi; 5 s a 1080p in 41,4 s [UFF]. | — | Lo stesso trucco esiste aperto per Wan 2.2 (lightx2v, 4 passi), con un calo di qualità «modesto» [UFF modello di flusso ComfyUI]. |
| **Risoluzione e fotogrammi nativi** | Veo 3.1 720p/1080p/4K [UFF]. Wan 3.0 e Seedance 2.5 fino a 30 s [UFF]. Wan 2.2 A14B: 720p a 16 fotogrammi al secondo, 81 fotogrammi = 5 s [UFF scheda modello, da ricontrollare]. TI2V-5B: 720p a 24 fotogrammi al secondo; da noi 81 fotogrammi = 3,4 s [NOSTRO]. | — | Il 16 fps di A14B va interpolato a 30-32 per sembrare fluido (sezione 4). |
| **Audio generato insieme** | Veo 3: effetti, ambiente e dialoghi generati nativamente [UFF Google]. Kling 3.0, Seedance 2.5, Wan 3.0, LTX-2.x, MAGI-2: audio nativo [UFF/OPI]. | Il suono sincronizzato fa sembrare «vero» anche un video imperfetto [OPI]. | Noi abbiamo suoni sintetici a parte. Rimedio sezione 4: rumore vero del negozio, oppure Foley di LTX. |
| **Controllo della camera** | Higgsfield DoP costruito sui preset [UFF]. Kling Motion Control [UFF catalogo]. Aperto: Wan2.2-Fun-A14B-Control-Camera, Apache 2.0 [UFF]. | — | Il movimento di camera scelto da un menu riduce gli errori rispetto a un movimento descritto a parole [OPI]. |
| **Prima e ultima immagine** | Veo 3.1 e Gemini Omni [UFF]. Wan 2.2 14B First-Last Frame to Video, aperto [UFF modello di flusso ComfyUI]. Runway Gen-4.5: solo prima immagine [OPI]. | — | È il rimedio diretto a «regalo che cambia carta» e «arance che si moltiplicano». |
| **Multi-inquadratura e riferimenti** | Seedance 1.0 e 2.5: racconto su più inquadrature con soggetto coerente [UFF]. Kling O3: riferimenti a elementi con voce [OPI]. | — | Per noi basta il montaggio di clip corte: non serve. |
| **Post-produzione** | I listini vendono upscale e HDR come voci a parte: Luma HDR ×2 e HDR+EXR ×3 [OPI listino], supplemento HDR di Runway [UFF], Higgsfield Upscale [UFF], Topaz Starlight e Proteus nel catalogo Vercel [UFF]. LTX-2.5 arriva a 4K «con i suoi upscaler» [OPI]. | La «patina» dei video Higgsfield viene in buona parte da tre cose: preset, scelta del modello migliore per ogni scena, upscale finale [OPI, deduzione mia]. | La catena aperta copre tutte e tre (sezione 4). |

---

## 3. I modelli aperti più vicini, con licenza buona in UE

Tempi «su 5090» = scheda RTX 5090 da 32 GB, quella che usiamo su vast.

| Modello | Licenza | Uso commerciale a Piacenza | Taglia e memoria | Tempo per clip | Qualità rispetto ai chiusi |
|---|---|---|---|---|---|
| **Wan 2.2 A14B** (immagine→video, testo→video, prima/ultima immagine, camera, voce→video) | Apache 2.0 [UFF] | **Sì** | 27 mld totali, 14 attivi. In fp8 ogni esperto pesa circa 14 GB e si carica uno alla volta: ci sta su 32 GB con scarico in RAM [OPI] | 720p, 81 fotogrammi: ~1.240 s a 40 passi su 5090 [OPI repository della comunità]. LightX2V dichiara 26,7 s a 4 passi su 5090 con la sua versione NVFP4 per schede Blackwell, contro 2.685 s del modello base nella stessa tabella [UFF venditore] | LMArena 1132, sotto Veo 2 (1165) [MIS]. Ben sotto Wan 3.0, Kling 3.0, Seedance 2.5 [deduzione da MIS] |
| **Wan 2.5 / 2.6 / 2.7 / 3.0** | Nessun peso pubblico [più fonti, una minoranza di blog dice il contrario] | No (solo servizio) | — | — | Wan 3.0 è in vetta |
| **LTX-2.5** (Lightricks, con audio) | LTX-2.x Community License: gratis sotto 10 M$ di ricavi annui; vietato in prodotti che competono con Lightricks [UFF testo licenza e comunicato] | **Sì, con due condizioni** (soglia ricavi, niente prodotto concorrente). Una fonte parla di un emendamento dell'11/11/2026 e di ricavi consolidati di gruppo [OPI non confermato] | 22 mld. Minimo 32 GB secondo Lightricks [UFF]. Picco misurato 31.736 MiB su 32.607 di una 5090 [MIS] | 720p, 4 s: ~25 s su 5090; 8 s: ~3 min perché i pesi vanno caricati a pezzi [UFF guida NVIDIA via RunAIHome]. 1280×736, 10 s, versione INT8: 48,75 s [MIS cosmo-edge]. LTX-2.5 contro MiniMax H3, stessa clip: 29 s contro 81 s [MIS ai-muninn] | Aperti senza audio AA: 950 contro 1159 di MiniMax H3 [MIS]. Unico aperto pulito con audio nativo |
| **NVIDIA Cosmos3-Super-Image2Video** | OpenMDW 1.1: commerciale sì, nessun vincolo sulle uscite [UFF scheda modello; Linux Foundation] | **Sì** (licenza in revisione all'OSI, non ancora nell'elenco SPDX) | 64 mld. Servono 4-8 H100/H200 o una B200 [UFF NVIDIA]. Circa 128 GB in bf16 [OPI]. Versione distillata a 4 passi disponibile [UFF] | 50 passi: ~55 s su H200 [UFF]; un'altra riga della scheda dice ~3 min su 2×H200 [UFF, da chiarire]. Impostazioni ufficiali: 1280×720, 189 fotogrammi, 35 passi [UFF ricetta vLLM-Omni]; un'altra fonte dice di usare 16 fps [OPI] | Primo tra gli aperti senza audio a fine maggio 2026 [UFF NVIDIA]. Nato per la «fisica»: utile proprio contro il muro che si sposta. Estetica per cibo e negozi: non provata |
| **Cosmos3-Nano** | Licenza non verificata (probabile stessa famiglia) | Da verificare | 16 mld: 30 GB in bf16, 16,5 int8, 12,4 int4 [OPI nodi comunità]. Ha anche audio [OPI] | Non trovato | Non trovato |
| **Kandinsky 5.0 Video Pro** | MIT secondo Habr, Apache 2.0 secondo altri: entrambe commerciali [OPI, da leggere] | **Sì** (con l'una o l'altra) | 19 mld. 24 GB minimo per testo→video, immagine→video da 20 GB [OPI] | Non trovato | LMArena 1175, sopra Wan 2.2 A14B (1132) [MIS]. Nel rapporto batte Veo 3 sulla qualità visiva nei confronti a coppie [OPI riassunto]. Segue però peggio il prompt [OPI] |
| **MAGI-1** (Sand.ai, 24 mld) | Apache 2.0 per la maggior parte delle fonti; una dice «solo ricerca» [OPI] | Da verificare | Non trovato | Non trovato | Superato da MAGI-2 |
| **LongCat-Video** (Meituan, 13,6 mld) | MIT [OPI più fonti] | Sì | Non trovato | Non trovato | Non trovato in classifica |
| **SkyReels V2** | Fonti in contrasto: Skywork Community, Apache 2.0, MIT [OPI] | Da verificare | — | — | — |
| **Mochi 1** | Apache 2.0 [OPI più fonti] | Sì | — | — | Del 2024, superato [OPI] |
| **CogVideoX** | 2B Apache 2.0; 5B licenza propria: commerciale dopo registrazione gratuita, fino a 1 milione di visite al mese [OPI] | Con limiti | — | — | Superato [OPI] |
| **HunyuanVideo 1.5** | Tencent Hunyuan Community: il «territorio» esclude UE, Regno Unito e Corea del Sud, uscite comprese; il download segnala il blocco UE [UFF/OPI] | **No** | — | — | — |
| **MiniMax H3, HyperFlow H3 Flash, Pika H3 Flex** | Licenza MiniMax H3: esclude UE, Regno Unito, Corea del Sud e USA [OPI più fonti] | **No** | — | — | I più forti tra gli aperti, ma inutilizzabili per noi |
| **HiDream-O1-Video** | Nessun peso pubblicato [OPI] | No | — | — | Vicino alla vetta |

**Verdetto.** Per la nostra scheda da 32 GB il candidato principale resta **Wan 2.2 A14B**: licenza più pulita, ecosistema ComfyUI completo (prima/ultima immagine, camera, acceleratori, voce). Come secondo per audio e velocità c'è **LTX-2.5**. **Kandinsky 5 Pro** è il terzo da provare, perché nelle classifiche umane sta sopra A14B. **Cosmos3-Super** è l'unica scommessa «da vertice» aperta e pulita, ma costa una scheda da data center (sezione 6).

---

## 4. La catena per arrivare a qualità «da Higgsfield» con modelli aperti

| Anello | Attrezzo consigliato | Licenza | Quanto migliora | Secondi di scheda (5090) | Scartati e perché |
|---|---|---|---|---|---|
| 1. Immagine chiave | **Qwen-Image-2512** + Lightning 8 passi (già in uso) | Apache 2.0 [UFF scheda modello] | È la base: un'immagine pulita evita metà dei difetti, perché il video eredita mani e oggetti sbagliati [OPI guide] | ~1,4 centesimi a foto [NOSTRO] | Qwen-Image 2.1: una fonte la dà come non commerciale [OPI]. FLUX 3 Klein: gratis sotto 5 M$ di ricavi secondo una fonte [OPI]. Da provare: **HiDream-O1-Image** (8 mld, MIT, maggio 2026) [OPI] |
| 2. Immagine→video | **Wan 2.2 I2V A14B**, alto e basso rumore, in fp8 | Apache 2.0 [UFF] | Modello con 14 mld attivi contro 5: meno invenzioni, dettaglio migliore [UFF dimensioni; effetto OPI] | Bozza a 4 passi: 27 s dichiarati con lo stack Blackwell [UFF venditore], 60-120 s con fp8 in ComfyUI [STIMA, non trovato]. Finale a 40 passi: ~1.240 s [OPI] | TI2V-5B resta per le bozze rapidissime |
| 3. Prima e ultima immagine | Modello di flusso ComfyUI **«Wan 2.2 14B First-Last Frame to Video»**, nodo `WanFirstLastFrameToVideo` | Apache 2.0 | Fissa lo stato finale: il regalo non può cambiare carta se l'ultima immagine lo mostra uguale [UFF capacità; effetto OPI] | Come anello 2 | — |
| 4. Movimento di camera | **Wan2.2-Fun-A14B-Control-Camera**. Movimenti: panoramica in quattro direzioni, zoom avanti e indietro, combinazioni | Apache 2.0 [UFF documentazione ComfyUI] | Movimento scelto da menu, non descritto a parole [OPI] | Come anello 2, ma è un modello intero in due pezzi (~30 GB da scaricare) [OPI], non un LoRA | Dolly e orbita: non confermati come movimenti ufficiali [OPI]. Senza download: una sola frase di camera nel prompt («slow push-in», «static locked-off shot») |
| 5. Accelerazione | **lightx2v**: `Wan2.2-Lightning` o `Wan2.2-Distill-Loras`, 4 passi | Apache 2.0 [UFF schede] | Da 40 a 4 passi, circa 10 volte meno tempo [UFF]. Calo di qualità «modesto» [UFF ComfyUI] | — | **CausVid**: CC BY-NC-SA 4.0, non commerciale [UFF scheda modello] |
| 6. Upscale video | **SeedVR2** 3B o 7B in fp8, nodo `ComfyUI-SeedVR2_VideoUpscaler` (numz), con BlockSwap per stare nella memoria | Apache 2.0, modello e nodo [UFF documentazione ComfyUI] | Da 720×1280 a 1080×1920 con dettaglio ricostruito, non solo stirato [OPI] | ~312 s per una clip fino a 1080p su 5090 [OPI comunità]. Vecchia misura: ~5 s per fotogramma, 3B fp8, da 480p a 1080p su 4090 [OPI] | **FlashVSR**: più veloce (115,7 s su 5090 in un test) ma licenza non trovata [OPI]. Topaz: chiuso, prezzo non esposto su Vercel |
| 7. Interpolazione | **RIFE** (Practical-RIFE) via `ComfyUI-Frame-Interpolation`, nodo «RIFE VFI», moltiplicatore 2 | MIT secondo memoria, **non confermata** [da verificare] | Da 16 a 32 fotogrammi al secondo: niente scatti nei movimenti lenti [OPI] | Pochi secondi a clip [STIMA, non misurato] | **GIMM-VFI**: probabilmente S-Lab License, non commerciale [dedotto, non confermato] |
| 8. Colore e grana | ffmpeg: stessa curva colore e grana leggera su tutte le clip | ffmpeg (libero) | Lega clip diverse e toglie l'effetto «plastica» troppo liscio [OPI] | Secondi di processore | — |
| 9. Suono | **(a)** rumore vero del negozio, registrato col telefono. **(b)** **Foley LoRA di LTX-2.3**: genera effetti sonori su una clip muta, senza musica né voce | (a) nostro. (b) LTX-2.x Community License [UFF documentazione LTX] | (a) toglie il «sintetico finto». (b) suoni sincronizzati con quello che si vede [UFF] | (b) forza 0,8-1,0, guida audio circa 6 (sotto 4 collassa), 30 passi; non validato su LTX-2.5 [UFF]. Un flusso pronto lavora sui primi 89 fotogrammi [OPI]. Download pesante: modello 22 mld più codificatore di testo Gemma | **MMAudio**: pesi CC-BY-NC secondo una fonte, MIT secondo un'altra: non usare finché non chiarito. **ThinkSound**: il README dice solo ricerca. **HunyuanVideo-Foley**: esclude UE. **Woosh** (Sony): pesi CC-BY-NC [UFF/OPI] |
| 10. Voce | Qwen3-TTS (già in uso) o la voce vera del titolare | — | Vedi l'altra ricerca | — | Kokoro scartata [NOSTRO] |
| 11. Labiale (solo se serve) | **Wan2.2-S2V-14B** | Apache 2.0 [UFF scheda modello] | Bocca sincronizzata con una voce data | Non trovato | **InfiniteTalk**: pesi Apache 2.0 ma la pagina del progetto dice «solo uso accademico»: non usare. **LatentSync 1.6**: codice Apache, pesi forse OpenRAIL++ [OPI]: leggere prima |

---

## 5. Come si eliminano le assurdità

Le guide serie dicono la stessa cosa di fondo: il modello non ha «permanenza degli oggetti». Ogni fotogramma è una previsione nuova, che può tenere o perdere quello che c'era prima [OPI].

| Difetto visto da Nicola | Causa probabile | Rimedio | Fonte |
|---|---|---|---|
| **Il muro che si sposta** | Camera che si muove senza un punto fermo. «Denoise» alto. Prompt che invita a cambiare scena | Una sola frase di camera ferma («static locked-off shot, the wall does not move»). Movimento piccolo o nullo. Prima e ultima immagine con lo stesso sfondo. Provare «shift» 5, 6 e 8 | [OPI guide comunità Wan] |
| **Arance che si moltiplicano** | Troppi oggetti uguali: il modello non li conta | Meno oggetti in scena, o mucchio fuori fuoco. Frase-àncora («the same six oranges stay in the crate»). Clip corta. Ultima immagine che fissa il numero | [OPI guide] |
| **Regalo che cambia carta** | Nessun vincolo sullo stato finale | Prima/ultima immagine con lo stesso pacco, generate entrambe dall'immagine chiave | [UFF capacità; rimedio OPI mio] |
| **Mano che si scioglie, braccia dai bordi** | La geometria fine (dita) è la più difficile da tenere ferma nel tempo [OPI]. Le braccia dai bordi nascono quando il prompt descrive un'azione umana fuori campo [OPI deduzione mia] | Mani fuori campo o ferme. Movimenti lenti, anche il rallentatore. Tagli che nascondono il momento critico. «person, hands, arms» nel negativo quando non servono persone | [OPI guide] |
| **Scritte inventate** («35mm f/2» scritto nell'immagine) | Il codificatore di testo prende numeri e sigle come testo da disegnare [OPI deduzione, coerente con quello che abbiamo visto] | Mai gergo d'obiettivo nel prompt: scrivere l'effetto («sfondo sfocato, luce morbida da finestra»). Nel negativo: «text, letters, numbers, watermark, subtitles, logo» | [NOSTRO + OPI] |
| **Volti che tornano con «no faces»** | La negazione dentro il prompt positivo non funziona: la parola «faces» li richiama [OPI diffuso] | Togliere la parola dal positivo e metterla nel negativo. Inquadrature in cui un volto non ci sta (dall'alto, macro su mani e prodotto) | [OPI] |
| **Volto o oggetto che cambia** | CFG troppo alto o denoise alto | Wan 2.2 A14B base: CFG di riferimento 3,5 [OPI scheda]. Con acceleratore: CFG 1,0, al massimo 1,5-2,5; fermarsi prima di 3 se l'identità deriva [OPI] | [OPI] |

**Regole di lavoro che ne derivano (proposta):**

1. Sempre **immagine→video**, mai testo→video, per le scene con prodotti veri.
2. **Una scena, un'azione, un movimento di camera.** Niente «la commessa prende, incarta e porge».
3. **Genera 81 fotogrammi, usa 2-3 secondi.** Più la clip è lunga, più deriva [OPI]. Nel reel servono comunque tagli corti.
4. **Passi**: bozze a 4 passi con lightx2v (meglio 2 alto + 4 basso per i dettagli dei volti, secondo una guida [OPI]). Finale a passi pieni solo per le 1-2 scene eroe.
5. **3 varianti per scena** e si sceglie. I chiusi imparano a sbagliare meno in addestramento; noi scartiamo gli sbagli dopo, a mano.
6. **Un controllo automatico** (idea per il collaudo): confrontare il primo e l'ultimo fotogramma con un modello che vede le immagini e contare gli oggetti. Non costruito, non provato.

---

## 6. Il conto

### 6.1 Costo per 5 secondi di video, servizi chiusi a listino

| Servizio | Impostazione | $ al secondo | 5 secondi | Fonte |
|---|---|---|---|---|
| MAGI-2 (Sand.ai) | 1080p con audio | 0,08 | **0,40** | [OPI più fonti] |
| Veo 3.1 Lite | 1080p senza audio | 0,05 | 0,25 (0,40 se vale il minimo di 8 s a 1080p) | [UFF Vercel] |
| Veo 3.1 Fast | 1080p senza audio / con audio | 0,10 / 0,15 | 0,50 / 0,75 (0,80 / 1,20 con il minimo di 8 s) | [UFF Vercel] |
| Veo 3.1 | 1080p con audio | 0,40 | 2,00, ma a 1080p si pagano 8 s: **3,20** | [UFF Vercel] |
| Kling 3.0 | 1080p senza audio | 0,112 (pagina Kling) / 0,224 (Vercel, pro) | 0,56 / 1,12 | [UFF, le due fonti differiscono] |
| Seedance 2.5 | 1080p con audio | ≈0,57 | ≈2,84 | [STIMA da token UFF Vercel] |
| Seedance 2.5 Flash | 720p | ≈0,15 | ≈0,76 | [STIMA] |
| Wan 3.0 | 1080p | 0,20 | 1,00 | [UFF Vercel] |
| Runway Gen-4.5 | 720p | 0,12 | 0,60 | [OPI] |
| Luma Ray3.2 | 1080p | — | 1,20 | [OPI] |
| Higgsfield (Plus mensile) | Kling 3.0 720p / Seedance 2.0 1080p / Veo 3 con audio 8 s | — | 0,34-0,49 / 2,21 / 2,85 per 8 s | [STIMA da crediti OPI] |
| Higgsfield API | Kling 3.0 | 0,084 | 0,42 | [UFF/OPI blog Higgsfield] |
| Sora 2 | — | — | **non più disponibile** | [UFF] |

### 6.2 La nostra catena aperta su vast (RTX 5090 a 0,45 $/h)

Tutte stime [STIMA]. Le basi sono 0,45 $/h (dentro la forchetta 0,39-0,47 [NOSTRO]) e i tempi della sezione 4.

| Voce, per una clip da 5 s | Tempo | Costo |
|---|---|---|
| Video in bozza a 4 passi | 30-120 s | 0,004-0,015 $ |
| Video finale a 40 passi | ~1.240 s | 0,155 $ |
| Upscale SeedVR2 a 1080×1920 | ~300 s | 0,04 $ |
| Interpolazione, colore, grana | ~30 s | 0,004 $ |
| **Clip finita (bozza scelta)** | 6-8 min | **≈0,05-0,06 $** |
| **Clip finita (passi pieni)** | ~26 min | **≈0,20 $** |
| **Costo fisso a sessione**: download di circa 100 GB (al nostro prezzo di traffico: 1,13 $ per 94 GB, cioè ~0,012 $/GB) più ~20 minuti di avvio | — | **≈1,35 $** |

### 6.3 Un reel da 15 secondi (6 scene da circa 2,5 s)

| Voce | Catena vast | Note |
|---|---|---|
| 24 immagini chiave (6 scene × 4 varianti) | 0,34 $ | 1,4 centesimi l'una [NOSTRO] |
| 18 bozze video (6 × 3 varianti) | 0,14-0,27 $ | |
| 2 scene eroe a passi pieni | 0,31 $ | |
| Upscale delle 6 clip scelte | 0,23 $ | |
| Interpolazione, colore, montaggio | 0,04 $ | |
| **Parte variabile** | **≈1,05-1,20 $** | |
| **Un reel per sessione** (+1,35 $ fissi) | **≈2,40-2,55 $** | |
| **Quattro reel per sessione** (+0,34 $ fissi a reel) | **≈1,40-1,55 $ a reel** | |

Stesso reel con i chiusi (12 clip da 5 s = 60 s generati, più 0,34 $ di immagini chiave):

| Servizio | Costo del reel |
|---|---|
| Veo 3.1 Lite 1080p senza audio | 3,00 $ (4,80 $ con il minimo di 8 s) |
| MAGI-2 1080p con audio | 4,80 $ |
| Veo 3.1 Fast 1080p senza audio | 6,00 $ (9,60 $ con il minimo di 8 s) |
| Kling 3.0 1080p senza audio | 6,72 $ (pagina Kling) o 13,44 $ (Vercel pro) |
| Wan 3.0 1080p | 12,00 $ |
| Seedance 2.5 1080p | ≈34 $ |
| Veo 3.1 1080p con audio | 38,40 $ (12 × 8 s × 0,40) |

### 6.4 Quando conviene l'uno e quando l'altro

**Conviene vast** per i volumi: tanti reel a settimana con scene semplici. Prodotti, vetrine, cibo, movimenti lenti, nessuna persona in primo piano.

Conviene anche quando serve rifare senza pensarci, quando la licenza deve essere pulita e quando le foto dei clienti non devono uscire da una scheda nostra.

**Conviene un chiuso** per la scena difficile: persone che parlano col labiale, mani che maneggiano oggetti, liquidi, fisica complicata. Vale per una scena eroe per reel, non per tutto il reel.

**Proposta da far decidere a Nicola, non un fatto compiuto:** un reel «ibrido 5+1».

Cinque scene restano su vast. Una scena difficile passa da un chiuso: aggiunge 0,40-1,20 $ a reel.

Il candidato più forte per qualità e prezzo è MAGI-2: 0,40 $ per 5 s, primo in classifica. Però serve un account nuovo su Sand.ai.

Il candidato raggiungibile subito, con le credenziali che abbiamo già, è Veo 3.1 Lite o Fast via Vercel: 0,25-0,80 $ a scena.

Senza un confronto alla cieca sulle nostre stesse immagini non sappiamo se il salto vale i soldi. Per questo la prova 3 qui sotto.

---

## 7. La raccomandazione

### 7.1 La catena consigliata in 8 passi

I nomi dei file seguono il pacchetto «Comfy-Org repackaged» come lo ricordo. **Da controllare al momento del download**: non li ho potuti aprire da qui.

1. **Immagine chiave verticale** con Qwen-Image-2512 + Lightning 8 passi, 720×1280 (o 1088×1920 da ridurre). Regole: oggetti contabili, mani ferme o fuori campo, nessun gergo d'obiettivo. Negativo: `text, letters, numbers, watermark, subtitles, logo, people, face`.
2. **Ultima immagine** (solo dove lo stato finale conta: pacco, cassetta, scaffale), ricavata dalla prima con una modifica d'immagine.
3. **Immagine→video Wan 2.2 A14B** nel modello di flusso ComfyUI «Wan 2.2 14B Image to Video», oppure «Wan 2.2 14B First-Last Frame to Video» (nodo `WanFirstLastFrameToVideo`).
   - Modelli: `wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors`, `wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors`, `umt5_xxl_fp8_e4m3fn_scaled.safetensors`, `wan_2.1_vae.safetensors`.
   - Due `KSamplerAdvanced` in fila (alto rumore nella prima metà dei passi, basso nella seconda), `ModelSamplingSD3` con shift 5-8.
   - 720×1280, 81 fotogrammi.
4. **Bozze veloci** con `LoraLoaderModelOnly` + lightx2v Wan2.2-Lightning I2V (versione alto e basso rumore), 4 passi, CFG 1,0. Tre varianti per scena. Finale a passi pieni (CFG ~3,5) solo per le 1-2 scene eroe.
5. **Upscale** con `ComfyUI-SeedVR2_VideoUpscaler` di numz, modello 3B fp8. Il 7B fp8 se la memoria basta. Da 720×1280 a 1080×1920, con BlockSwap attivo sulla 5090.
6. **Interpolazione** con `ComfyUI-Frame-Interpolation`, nodo «RIFE VFI», moltiplicatore 2: da 16 a 32 fotogrammi al secondo.
7. **Colore, grana e consegna** con ffmpeg, stessa ricetta per tutte le clip del reel:
   ```bash
   ffmpeg -i clip_32fps.mp4 \
     -vf "fps=30,eq=contrast=1.04:saturation=1.05,noise=alls=6:allf=t+u,unsharp=5:5:0.3" \
     -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p clip_finale.mp4
   ```
   Con una curva colore fissa si aggiunge `lut3d=mycity.cube` (il file `.cube` va creato una volta).
8. **Suono**: ambiente vero del negozio sotto tutto il reel. Effetti puntuali con il Foley LoRA di LTX-2.3 solo se servono. Voce Qwen3-TTS o quella del titolare. Labiale con Wan2.2-S2V-14B solo per scene parlate.

**Scelta della scheda e della sessione.** RTX 5090 sotto 0,50 $/h, scelta per il **prezzo del traffico in download** più basso, non solo per l'ora. Tutti i reel della settimana in una sola accensione. Spegnere appena finito. Nel catalogo vast il campo del costo di download per offerta va controllato: il nome esatto del filtro non l'ho verificato.

**Costo stimato:** circa **2,40-2,55 $** per un reel da 15 s fatto da solo. Circa **1,40-1,55 $ a reel** se in una sessione se ne fanno quattro [STIMA, sezione 6.3].

### 7.2 Le tre prove da fare per prime

Budget residuo: 10 − 7,32 = **2,68 $**. La prova 1 ci sta. Le prove 2 e 3 chiedono circa 3 $ nuovi, da firmare.

| # | Prova | Cosa misura | Tetto | Colore |
|---|---|---|---|---|
| 1 | **Modello grande e rifinitura, in una sola accensione.** Sulle 3 immagini già fatte (arance, regalo, vetrina): Wan 2.2 A14B a 4 passi, A14B a passi pieni, prima/ultima immagine per il regalo. Poi SeedVR2, RIFE e grana sulle 3 clip migliori. Confronto con le clip attuali da 5B | Difetti per clip (muro, oggetti nuovi, mani, scritte, volti), secondi per clip, dollari totali, quanti GB scaricati | **2,50 $** (è la prova già chiesta, allargata) | rosso: spesa, firma di Nicola |
| 2 | **LTX in una accensione.** LTX-2.5 immagine→video con audio sulle stesse 3 immagini. Foley di LTX-2.3 sulle 3 clip migliori della prova 1, contro il rumore vero del negozio | Se l'audio nativo batte il sonoro attuale. Tempo e memoria su 5090: altri hanno misurato un picco di 31,7 GB su 32 | **1,50 $** | rosso |
| 3 | **Confronto alla cieca con un chiuso.** Veo 3.1 Fast via Vercel, 720p, 4 s, senza audio, prima immagine = stessa immagine chiave: 3 clip × 4 s × 0,10 $ = 1,20 $. In alternativa MAGI-2 (3 × 5 s × 0,08 $ = 1,20 $), che però richiede un account nuovo. Nicola guarda le 6 clip senza sapere quali sono quali | Se un chiuso batte nettamente la nostra catena sulle nostre scene, e di quanto | **1,50 $** | rosso; serve la tua deroga |

**Prova futura, non ora:** Cosmos3-Super-Image2Video in versione 4 passi, se A14B non risolve la fisica. Richiede una B200 (7,50-10 $/h su vast a novembre 2026 [OPI]) e circa 130 GB di download [OPI]: stimo 3-5 $ a prova [STIMA].

---

## Punti tecnici aperti, da chiudere prima di usare la catena per un cliente

- **Pagine originali**: vanno riaperte quando la rete le permette (vedi «Come leggere le etichette»).
- **Licenze da leggere sul file originale** prima di un lavoro per un cliente: RIFE (MIT, da memoria), GIMM-VFI (S-Lab, dedotto), Kandinsky 5 (MIT o Apache), MAGI-1, SkyReels V2, MMAudio, LatentSync 1.6 (pesi), InfiniteTalk, Cosmos3-Nano, FlashVSR. Più la clausola «prodotto concorrente» di LTX-2.x applicata a un'agenzia video come SDG: a mio avviso non scatta, ma è un giudizio legale.
- **Tempi su 5090**: nessuno misurato da noi. In particolare non ho trovato il tempo di Wan 2.2 A14B a 4 passi in fp8 dentro ComfyUI (solo la versione NVFP4 dichiarata dal venditore).
- **Wan 2.2 A14B a 16 fotogrammi al secondo** e i nomi esatti dei file e dei nodi: da memoria, da ricontrollare nella scheda e nel modello di flusso.
- **Prezzi**: Kling ha due listini ufficiali che differiscono del doppio. Il 1080p di Seedance 2.5 non è confermato da BytePlus. Gemini Omni ha due prezzi diversi. I crediti di Higgsfield cambiano per data e fonte. I prezzi vast cambiano ogni ora; manca il listino di dicembre.
- **Il minimo di 8 secondi di Veo 3.1 a 1080p** viene dalla pagina di Vercel e da un forum. Non ho trovato la regola ufficiale per 4 e 6 secondi con l'ultima immagine.
- **Costo del disco su vast** per tenere i modelli tra una sessione e l'altra: non trovato.
- **Termini di Higgsfield** (uso commerciale e addestramento sulle nostre foto): letti solo tramite recensioni che li citano.

---

## Fonti

**Higgsfield**
- Modelli e strumenti: https://higgsfield.ai/enterprise-help-center/platform/ai-models
- DoP: https://higgsfield.ai/blog/Introducing-Higgsfield-DoP-preview
- https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-dop
- https://wavespeed.ai/blog/posts/introducing-higgsfield-dop-image-to-video-on-wavespeedai
- API: https://higgsfield.ai/creator-hub/help-center/integrations/what-is-the-higgsfield-api
- https://higgsfield.ai/blog/ai-video-api-pricing-vs-subscriptions
- https://docs.higgsfield.ai/docs/help/faq
- Prezzi: https://higgsfield.ai/blog/higgsfield-pricing-explained
- https://www.heygen.com/blog/higgsfield-pricing
- https://www.blotato.com/blog/higgsfield-pricing
- https://www.krea.ai/blog/higgsfield-pricing-explained-2026-unlimited-credits-and-real-monthly-costs
- https://www.wireflow.ai/blog/higgsfield-ai-pricing
- Recensioni e termini: https://vanja.io/higgsfield-ai/
- https://www.therundown.ai/tools/higgsfield-soul
- https://thepostflow.com/ai/how-to-create-an-ai-influencer/
- https://creatify.ai/blog/higgsfield-soul-prompts-for-product-ads
- https://memons.ai/higgsfield-prompt-cheat-sheet
- https://aivideopresets.com/
- Azienda: https://techcrunch.com/2026/01/15/ai-video-startup-higgsfield-founded-by-ex-snap-exec-lands-1.3b-valuation/
- https://thenextweb.com/news/higgsfield-series-b-400m-5-4bn-valuation-700m-revenue
- https://sacra.com/c/higgsfield/
- https://dealroom.co/news/160896-higgsfield-hits-1b-in-revenue-18-months-after-launch-draws-iman-gadzhi-s/

**Classifiche**
- https://artificialanalysis.ai/video/leaderboard/image-to-video
- https://artificialanalysis.ai/video/leaderboard/text-to-video
- https://artificialanalysis.ai/video/leaderboard/text-to-video/open-weights
- https://artificialanalysis.ai/embed/text-to-video-leaderboard/leaderboard/text-to-video
- https://x.com/ArtificialAnlys/status/2125759753066627446
- https://dataconomy.com/2026/11/26/sandais-magi-2-tops-video-ai-rankings-at-one-seventh-the/
- https://llm-stats.com/leaderboards/best-ai-for-video-creation
- https://arena.ai/leaderboard/video/text-to-video/models/kandinsky-5.0-video-pro-bwis

**Listino letto dal vivo**
- Catalogo Vercel AI Gateway, modelli video (lettura pubblica del catalogo, 2026-12-04): https://vercel.com/ai-gateway/models
- regola degli 8 s di Veo 3.1: https://vercel.com/ai-gateway/models/veo-3.1-generate-001/api

**Google (Veo, Gemini Omni)**
- https://storage.googleapis.com/deepmind-media/Model-Cards/Veo-3-Model-Card.pdf
- https://deepmind.google/models/veo/
- https://ai.google.dev/gemini-api/docs/veo
- https://developers.googleblog.com/en/introducing-veo-3-1-and-new-creative-controls-in-the-gemini-api
- https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/generate-videos-from-first-and-last-frames
- https://discuss.ai.google.dev/t/veo-3-api-generate-audio-parameter-not-supported-last-frame-limitations/119206
- Prezzi Veo: https://developer.puter.com/tutorials/gemini-api-pricing/
- https://benchlm.ai/blog/posts/ai-video-generation-models
- Omni: https://ai.google.dev/gemini-api/docs/omni
- https://blog.google/innovation-and-ai/technology/developers-tools/build-with-gemini-omni-1-1-flash/
- https://runware.ai/docs/models/google-gemini-omni-flash-1-2
- https://framesurfer.com/blogs/veo-3-pricing
- https://aisa.one/blog/veo3-google-ai-gemini-api-video-generator

**OpenAI (Sora)**
- https://developers.openai.com/api/docs/models/sora-2
- https://developers.openai.com/api/docs/models/sora-2-pro

**Kling**
- https://kling.ai/document-api/pricing/base/video.md
- https://fal.ai/kling-3
- https://help.artlist.io/hc/en-us/articles/37026869403933-Kling-3-Model-Family
- https://www.krea.ai/blog/kling-3-0-api-access-guide-pricing-code-examples-for-multi-shot-ai-video

**ByteDance (Seedance)**
- https://arxiv.org/abs/2506.09113
- https://seed.bytedance.com/en/blog/tech-report-of-seedance-1-0-is-now-publicly-available
- https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5
- https://json2video.com/video-models/seedance-2.5/
- https://www.cometapi.com/seedance-2-5-api-pricing/
- https://thenextweb.com/news/bytedance-seedance-2-5-ai-video-4k-30-seconds
- https://www.kittl.com/blogs/kittl-review-seedance-2-5/

**Alibaba (Wan)**
- Pesi fermi a 2.2: https://howaiworks.ai/alibaba-wan-open-weights-stopped-at-2-2/
- https://kenerateai.com/blogs/is-wan-3-0-open-source
- https://kingy.ai/blog/wan-3-0-analysis/
- https://x.com/ArtificialAnlys/status/1977910656566489143
- Wan 3.0: https://www.alibabacloud.com/help/en/model-studio/wan3-0-video
- https://www.alibabacloud.com/blog/wan3-0-30-second-ai-video-generation-from-any-input_603452
- Wan 2.2: https://huggingface.co/Wan-AI/Wan2.2-T2V-A14B
- https://www.alibabacloud.com/blog/602413
- https://www.deeplearning.ai/the-batch/alibabas-wan-2-2-video-models-adopt-a-new-architecture-to-sort-noisy-from-less-noisy-inputs
- https://huggingface.co/Wan-AI/Wan2.2-S2V-14B
- ComfyUI: https://comfy.org/workflows/video_wan2_2_14B_flf2v/
- https://docs.comfy.org/tutorials/video/wan/wan2-2-fun-camera
- https://blog.comfy.org/p/comfyui-wan22-fun-inp-support
- Acceleratori e tempi: https://huggingface.co/lightx2v/LightWan2.2-A14B
- https://huggingface.co/lightx2v/Wan2.2-Lightning
- https://huggingface.co/lightx2v/Wan2.2-Distill-Loras
- https://github.com/ModelTC/Wan2.2-Lightning
- Impostazioni (guide comunità): https://dredyson.com/the-definitive-wan2-2-i2v-complete-configuration-guide-for-low-vram-8gb-systems-why-proper-settings-on-a-modest-gpu-matter-more-than-you-think-proven-expert-fixes-for-face-consistency-prom/
- https://www.diffus.me/models/wan2-2-i2v-a14b-gguf-a14b-high

**Sand.ai (MAGI)**
- https://grainzilla.com/sand-ais-magi-2-makes-30-second-1080p-video-with-sound-for-0-08-a-second-but-the-open-weights-are-still-a-promise/
- https://maverickframe.com/blog/sand-ai-magi-latest-version/
- https://flymy.ai/blog/magi-2-preview/
- https://en.kocpc.com.tw/archives/28185

**Lightricks (LTX)**
- Licenza: https://huggingface.co/Lightricks/LTX-2/blob/main/LICENSE
- https://www.globenewswire.com/news-release/2026/01/06/3213304/0/en/Lightricks-Open-Sources-LTX-2-the-First-Production-Ready-Audio-and-Video-Generation-Model-With-Truly-Open-Weights.html
- https://www.therundown.ai/tools/ltx-2
- https://book.st-hakky.com/en/data-science/ltx-2-5-commercial-license-guide
- Memoria e tempi: https://ltx.io/blog/hardware-for-ai-video-models
- https://runaihome.com/blog/ltx-2-5-local-ai-video-hardware-guide-2026/
- https://cosmo-edge.com/ltx-2-5-rtx-5090-benchmark-comfyui/
- https://ai-muninn.com/en/blog/ltx25-vs-minimax-h3-rtx5090
- Foley: https://docs.ltx.io/open-source-model/usage-guides/video-to-audio-foley
- https://huggingface.co/FuzzPuppy/LTX-2.3-Foley-Workflow

**NVIDIA (Cosmos 3) e licenza OpenMDW**
- https://huggingface.co/nvidia/Cosmos3-Super-Image2Video
- https://huggingface.co/nvidia/Cosmos3-Super-Image2Video-4Step
- https://github.com/vllm-project/vllm-omni/blob/main/recipes/cosmos3/Cosmos3-Super.md
- https://research.nvidia.com/labs/cosmos-lab/cosmos3/technical-report.pdf
- https://github.com/RyukoMatoiFan/ComfyUI-Cosmos3
- https://www.spheron.network/tools/gpu-recommender/nvidia/Cosmos3-Super/
- https://www.linuxfoundation.org/blog/the-open-source-legacy-and-ais-licensing-challenge
- https://github.com/OpenMDW/openmdw
- https://lists.opensource.org/pipermail/license-review_lists.opensource.org/2026-August/006125.html

**MiniMax e derivati (esclusi)**
- https://explainx.ai/blog/minimax-h3-open-video-model-hailuo-july-2026
- https://atoms.dev/blog/minimax-h3-open-weights-multimodal-video-model
- https://www.deeplearning.ai/the-batch/minimaxs-state-of-the-art-video-model-is-only-minimally-open
- https://www.scmp.com/tech/tech-trends/article/3362951/chinas-minimax-curbs-overseas-access-new-ai-video-model-over-copyright-disputes
- https://runtimewire.com/article/video-rebirth-hyperflow-h3-flash-wei-liu
- https://www.mindstudio.ai/blog/pika-h3-flex-video-model/

**Tencent (esclusi in UE)**
- https://huggingface.co/tencent/HunyuanVideo-1.5
- https://deepwiki.com/Tencent/HunyuanVideo/5-license-and-legal
- https://huggingface.co/tencent/HunyuanVideo-Foley/blob/main/NOTICE

**Altri modelli aperti**
- Kandinsky 5: https://arxiv.org/html/2511.14993v2
- https://habr.com/ru/post/979126
- https://apatero.com/blog/kandinsky-5-0-complete-guide-t2i-t2v-i2v-2025
- Confronti di licenze: https://vdf.ai/blog/best-local-video-generation-models/
- https://www.thundercompute.com/blog/best-open-source-ai-video-generation-models
- https://ltx.io/blog/best-open-source-video-generation-models
- HiDream: https://howaiworks.ai/models/hidream
- https://huggingface.co/HiDream-ai/HiDream-O1-Image
- Qwen-Image-2512: https://replicate.com/qwen/qwen-image-2512
- https://venturebeat.com/technology/open-source-qwen-image-2512-launches-to-compete-with-googles-nano-banana-pro
- https://pinggy.io/blog/best_free_open_source_ai_image_generators_to_self_host/

**Rifinitura, suono, labiale**
- SeedVR2: https://docs.comfy.org/tutorials/utility/seedvr2
- https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler
- https://upsampler.com/blog/seedvr-vs-flashvsr-ai-video-super-resolution-2026
- https://www.creativeainews.com/articles/ai-video-upscalers-compared-speed-2026/
- Interpolazione: https://github.com/Fannovel16/ComfyUI-Frame-Interpolation
- https://awesome.ecosyste.ms/projects/github.com%2Fkijai%2FComfyUI-GIMM-VFI
- CausVid: https://huggingface.co/tianweiy/CausVid
- Audio: https://huggingface.co/hkchengrex/MMAudio
- https://huggingface.co/FunAudioLLM/ThinkSound
- https://ai.sony/blog/introducing-woosh-sony-ais-sound-effect-foundation-model
- https://huggingface.co/AEmotionStudio/woosh-models/blob/main/README.md
- Labiale: https://github.com/MeiGen-AI/InfiniteTalk
- https://meigen-ai.github.io/InfiniteTalk
- https://github.com/bytedance/LatentSync
- https://huggingface.co/ByteDance/LatentSync-1.6
- https://www.aifreeapi.com/en/posts/latentsync-bytedance

**Runway, Luma**
- https://docs.dev.runwayml.com/guides/pricing/
- https://magichour.ai/blog/runway-gen-45-pricing
- https://openrouter.ai/models/runway/gen-4.5-20260729
- https://www.developersdigest.tech/models/video-generation/runway
- https://apiframe.ai/blog/best-runway-api-providers-2026
- https://json2video.com/video-models/luma-ray-3.2/
- https://lumalabs.ai/api/pricing

**Difetti e rimedi (guide)**
- https://www.positioniseverything.net/how-to-fix-flicker-morphing-and-inconsistent-objects-in-ai-generated-videos/
- https://hackernoon.com/how-to-fix-warped-hands-and-faces-in-ai-generated-video
- https://kling.ai/blog/fix-ai-video-drift-consistency-guide
- https://higgsfield.ai/blog/ai-video-hands-faces
- https://www.pcworld.com/article/3057497/why-your-ai-videos-look-distorted-and-5-fixes-that-actually-work.html

**Prezzi vast**
- https://markaicode.com/pricing/vast-ai-pricing/
- https://usagepricing.com/blueprint/vast-ai
