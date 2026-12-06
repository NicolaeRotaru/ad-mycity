> **Modello da riusare (salvato il 2026-12-06 22:35).** È il brief con cui un `direttore-creativo` indipendente ha giudicato
> la versione 6 del reel di lancio (voto 3,5 su 5, poi 4 su 5 la versione 7). Per un video nuovo cambia: il percorso del video
> e la durata, le richieste di Nicola, le scelte fatte, le frasi da controllare una per una e il file del referto.
> Restano uguali: chi monta non giudica, come si ascolta con Gemini, cosa si consegna.

# Giudizio del reel di lancio «Piacenza resta accesa» — versione 6

Sei il cancello di qualità creativa. Chi ha montato il video non lo giudica: tocca a te, con il mandato di trovare i difetti.

## Il video
`/tmp/claude-0/s/797654221231/scratchpad/voce6/lancio-6-achird.mp4` (1080×1920, ~25,6 s). Copione in
`/home/user/ad-mycity/consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/copione-frasi6.json`.

## A chi parla e cosa deve fare
Titolari di negozi e attività di Piacenza. Esce lunedì sera, poi 21 € di sponsorizzata. Unico scopo: far scrivere ENTRO in
messaggio privato su Instagram. Fatti veri da rispettare: entrare su MyCity è gratis; se il negozio non vende non paga; se vende
paga il 10% su tutti gli ordini MyCity, anche dei suoi clienti di sempre; i clienti restano del negozio.

## Cosa aveva chiesto il proprietario (Nicola) sulla versione prima
1. togliere «in bici» dopo «le consegne le facciamo noi»;
2. voce più veloce e più convincente, che faccia provare emozioni forti a chi ascolta;
3. un gancio all'inizio;
4. un modo per far guardare il video fino alla fine.

Le scelte fatte per rispondere: gancio «Il sei gennaio queste luci si spengono. Tutte... tranne una.» con una vetrina che resta
accesa; un secondo di silenzio vero (la musica scende) con la sola scritta «Arriva il mese vuoto.»; il rilancio «Quanto costa?»
a metà; la chiusura sulla stessa via dell'inizio, «Quella accesa? Sei tu.»; voce Gemini «Achird» con note di regia emotive.

## Come ascoltare (tu non hai orecchie: usa Gemini)
La rete passa da un proxy che mette la chiave di Google da solo. Esempio in Node (lancialo con `NODE_USE_ENV_PROXY=1`):
POST `https://generativelanguage.googleapis.com/v1beta/models/<modello>:generateContent`, intestazione
`x-goog-api-key: segnaposto` (la sostituisce il proxy), corpo `{contents:[{parts:[{inlineData:{mimeType:'audio/mp3',data:<base64>}},{text:'...'}]}]}`.
Modello che funziona: `gemini-3.5-flash-lite` (prova anche `gemini-3.5-flash` se risponde). Il piano gratuito ha un limite di
richieste al minuto: al massimo una chiamata ogni 5 secondi, e poche in tutto. Estrai l'audio con ffmpeg
(`ffmpeg -i video.mp4 -vn -b:a 96k a.mp3`). Puoi mandare anche il video intero come `video/mp4` se è sotto i 20 MB.
Fai domande di giudizio, non solo di trascrizione: la voce suona umana o sintetica? convince? dove perde energia? si capisce
ogni parola (in particolare «Se non vendi, non paghi», «Ma tu la serranda la alzi lo stesso!», «Sei tu»)? il silenzio funziona
o sembra un buco?
Per guardare: estrai fotogrammi con ffmpeg e leggili come immagini; il programma di forma è
`node /home/user/ad-mycity/creativi/studio-social/controlla-reel.mjs <video>`.

## Cosa consegnare (in italiano, corto)
- un voto da 1 a 5 e se è pronto da mandare a Nicola sì/no;
- per ognuna delle 4 richieste di Nicola: risolta / in parte / no, con il perché;
- i difetti in ordine di gravità, ognuno con il secondo esatto e la correzione concreta (testo, tempo, inquadratura);
- cosa NON hai potuto verificare.
Scrivi il referto in `/tmp/claude-0/s/797654221231/scratchpad/voce6/referto-giudice-6.md` e restituiscimi lo stesso testo.
Non modificare file del repository.
