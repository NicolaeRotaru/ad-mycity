## Il punto adesso
**Fatto.** Lo standard Premium dei social adesso ha una ricetta passo per passo e un programma che dice sì o no. Il 2/12 lo standard era stato firmato a voce («l'impegno che hai messo adesso dovrai tenerlo come standard»), ma era scritto e basta. Adesso, se una settimana di contenuti non è Premium, il pacchetto da pubblicare non si fa.
Esempio: il controllo oggi ferma la settimana dal 3 al 9 dicembre. Il motivo è che il suo collaudo dice ancora «da correggere», e i reel del 2/12 vanno rimontati.

**In corso.** Niente.

**Tocca a te.** Due cose. La prima: unire questa PR dopo la #1179, su cui è costruita.
La seconda: una scelta sul controllo. Tre collaudatori diversi l'hanno bocciato, uno dopo l'altro, e ogni volta i buchi erano di meno: 7, poi 2, poi 1. L'ultimo era una riga fuori posto nel programma che monta i video. L'ho corretta, ma per regola dopo il terzo rosso non parte un quarto collaudo. La mia raccomandazione è **continua**: la riga si prova da sola la prima volta che si monta una settimana vera, perché il controllo dà rosso se l'impronta della voce manca. Le altre strade sono **restringi** (il controllo resta, ma senza la regola della voce) oppure **semplifica**.

**Quando vuoi.** Nel calendario di MyCity ci sono 4 frasi segnate «[DA VALIDARE]», nei pezzi del 16, del 20 e del 25 dicembre. Vanno sciolte prima che escano.

## Cosa non ho verificato
- Il controllo non ha mai visto uscite vere: quelle erano nel contenitore della sessione del 2/12, non nel deposito. Le prove usano una settimana finta, con video e immagini veri ma piccoli.
- Il programma che monta i video non l'ho lanciato: qui mancano Playwright e le foto. La riga corretta dopo il terzo collaudo non è stata provata da nessuno.
- Dei tempi della ricetta, solo due sono misurati: il montaggio, 56 pezzi su 56 in circa 20 minuti e la voce, una frase ogni 13 secondi. Gli altri passi dicono «non misurato».
- Niente spese: non ho chiamato l'AI Gateway e non ho generato niente.

---

## Dettagli tecnici
- **Skill nuova** `.claude/skills/contenuti-premium/SKILL.md`, con l'eccezione nel `.gitignore`: senza quella riga la skill spariva dal commit. Dentro ci sono i comandi in ordine, i costi per pezzo, i modelli che vanno col credito gratuito, 17 trappole, l'onestà, quando fermarsi e come si consegna. La skill `contenuti-cliente` adesso rimanda qui.
- **Controllo** `creativi/studio-social/controlla-premium.mjs`, che esce con 0 (verde), 1 (rosso) o 2 (uso sbagliato). Le regole: foto, reel-eroe, feed, storie, reel-file, audio a −14 LUFS, slide, testi, etichetta-ai, segnaposti, onesta-sdg, collaudo.
- **Prova** `node --test creativi/studio-social/test/controlla-premium.test.mjs`: 50 casi, circa 40 secondi. Le prove nate dalle bocciature (14, poi 8) sono rosse sulla versione bocciata e verdi su questa.
- **`pacchetto.sh`** fa girare il controllo con `--elenco` e impacchetta solo i pezzi controllati. Il pacchetto vecchio dei giorni rifatti va in `output/archivio-pacchetti/`. Usa `ffmpeg -nostdin`: senza, ffmpeg si mangiava l'elenco dentro il ciclo.
- **`revisione.sh`** esce con 1 se lo standard non c'è.
- **`rendi.mjs`** ha due correzioni. ① Le 133 storie su 180 che prendono la foto del feed del giorno ora chiedono l'etichetta AI. ② `voce-usata.json` si scrive accanto al reel solo dopo un montaggio riuscito, e mai in `--prova`.
- **`consegne/social/collaudo-settimana-1.md`** ha nel frontmatter `da:`, `a:` e `marchi:`.
- **Memoria e comandi:** COMANDI.md («contenuti premium»), LEGGIMI, DECISIONI 3/12 01:36, LAVORO-APERTO.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01R8112PSrDB3NJrHRxUFiEs
