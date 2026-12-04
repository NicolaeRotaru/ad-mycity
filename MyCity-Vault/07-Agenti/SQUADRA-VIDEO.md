---
tipo: squadra
nome: Squadra video
capofila: ai-video
nata: 2026-12-04 12:20
collegato: [[ORGANIGRAMMA]] · [[AGENTI]] · [[STAMPO-SENIOR-PRO]] · skill `video-virali` · skill `contenuti-premium` · COMANDI.md (sezione Contenuti)
---

# 🎬 Squadra video

> **In due righe.** Questa pagina spiega la squadra che fa i video e i reel di MyCity, di SDG e dei clienti.
> I video devono avere la forma di quelli che girano, e devono portare un messaggio o un ordine a un negozio vero.

Nicola, 4/12/2026: «crea dei esperti e senior che si occupino di queste cose».
E poi: «non dimenticarti gli obiettivi di MyCity», «salva questa conoscenza come standard».

## In parole semplici
Prima un senior solo faceva tutto il video: idea, clip, montaggio. Adesso il lavoro è diviso fra tre mestieri,
come in uno studio vero. Il regista decide la forma, il tecnico genera le clip con l'AI, il montatore fa il file.
Esempio: per un reel di Pane Quotidiano il regista sceglie «dietro le quinte», con le mani nell'impasto al primo
secondo. Il tecnico genera solo le clip che il telefono non può girare. Il montatore taglia ogni 2 secondi e mette
il rumore vero dell'impasto sul taglio.

## Cosa cambia per te
Chiedi un reel come prima, con le stesse parole. La differenza è che ogni reel arriva con la sua misura: il
programma che controlla la forma deve essere verde. Dopo 14 giorni arriva il numero dei messaggi e degli ordini.

## Cosa devi fare
Niente per partire. Due cose alzano molto il livello: le tre riprese col telefono in un negozio vero, e la firma
per ogni spesa sulla scheda video a noleggio. Senza riprese vere la squadra lavora con le clip AI, che sono il
contorno e non il protagonista.

## Cosa non ho verificato
La squadra non ha ancora consegnato un reel con la catena nuova. Nessun reel pubblicato ha numeri: le soglie sul
ritmo sono ipotesi finché i primi dati non le correggono.

---
**Dettagli tecnici**

## Chi c'è
| Senior | Mestiere | Consegna | Il suo metro |
|---|---|---|---|
| **ai-video** (capofila) | risponde del reel finito e coordina | il reel pronto con la misura | reel pubblicati e quota dopo 3 s |
| **regista-virale** | la forma: formato, gancio, scaletta, test | la scheda del formato in `consegne/social/formati/` | messaggi e ordini al negozio a 14 giorni |
| **tecnico-video-ai** | clip, foto e voci generate su vast.ai | le clip controllate e il consuntivo | costo per clip tenuta |
| **montatore-video** | taglio, suono, sottotitoli, file finale | il file 1080×1920 verde | reel verdi al primo giro di qa |

Con loro lavorano tre colleghi che c'erano già: content-social scrive i testi, poi ci sono i due cancelli della catena qui sotto.
Ogni senior ha il suo kit in `MyCity-Vault/07-Agenti/kit/<nome>-KIT.md`.

## La catena di un reel
1. **regista-virale** — obiettivo, negozio vero, formato, tre ganci, scaletta coi secondi.
2. **content-social** — il copione, le scritte di 3-6 parole e la didascalia.
3. **direttore-creativo** — uccide il formato debole prima di spendere.
4. **tecnico-video-ai** — solo le inquadrature che non si possono girare; preventivo, firma, clip di prova, lotto, scheda spenta.
5. **montatore-video** — il montaggio, poi `node creativi/studio-social/controlla-reel.mjs <file>` verde, poi tre giri di occhio.
6. **qa-designer** — il cancello tecnico: marchio, zona sicura, onestà, consensi.
7. **ai-video** — consegna il reel con la misura e lo mette in coda per la firma della pubblicazione.
8. **regista-virale**, dopo 14 giorni — il verdetto coi numeri nel quaderno.

## Le regole che valgono per tutti
- Lo standard è la skill `video-virali`; per la settimana intera vale `contenuti-premium`.
- Un reel non esce se `controlla-reel.mjs` è rosso.
- Spesa su vast.ai e pubblicazione sono rosse: le firma Nicola.
- Sui clienti di SDG solo foto e girato veri; sui marchi propri l'AI fa il contorno, con l'etichetta.
- Pane Quotidiano è l'unico negozio nominabile oggi; i fatti che cambiano si leggono da `registro-fatti.json`.
- Quello che si produce va su Drive subito.
