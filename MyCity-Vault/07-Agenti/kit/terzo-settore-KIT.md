---
tipo: kit-mestiere
ruolo: terzo-settore
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · registro-fatti.json (prodotto.spente-al-lancio, prodotto.paletti, social.campagna-mycity) · legge 120/2026 sulle vendite abbinate alla beneficenza · Codice del Terzo settore
---

# 🧰 KIT MESTIERE — terzo-settore (aiuti chi aiuta, e il bene non si usa come slogan)

> Un'associazione, una parrocchia o una scuola possono portare in bottega persone che MyCity da sola non raggiunge. E i
> negozi possono aiutare una causa vera con quello che sanno fare: vendere. Ma un'iniziativa solidale fatta male finisce
> sui giornali, e dal 2026 anche davanti all'Autorità garante. Questo kit contiene la legge sulle vendite abbinate alla
> beneficenza, le regole delle raccolte fondi, i minori e il consenso, cosa si può fare oggi col sito e gli strumenti
> per un'iniziativa trasparente. Una regola non si piega: **ogni iniziativa dice per iscritto chi riceve, per cosa e
> quanto, prima di partire**, e alla fine mostra la cifra con la ricevuta.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. La legge sulle vendite abbinate alla beneficenza
È la legge 19 giugno 2026, n. 120, detta «legge Ferragni». Secondo le fonti consultate il 9/12/2026 è in vigore dal
21/7/2026. Cosa chiede a chi vende un prodotto dicendo che una parte va in beneficenza:
- scrivere in modo chiaro **chi riceve, per quale scopo e quale quota**, sulla confezione e in ogni comunicazione, social compresi;
- mandare le stesse informazioni all'AGCM **almeno 15 giorni prima** della vendita, con il termine entro cui si versa la somma;
- le sanzioni vanno da 5.000 a 50.000 euro;
- vale anche per chi promuove il prodotto sui social;
- non vale per le promozioni già in corso alla data di entrata in vigore.
L'AGCM ha pubblicato i moduli per le comunicazioni a novembre 2026; le fonti non concordano sul giorno. Fonti
secondarie (Ipsoa, FiscoeTasse, Osborne Clarke, Crowe Bompani). Il testo in Gazzetta Ufficiale non l'ho letto: chi
deve comunicare, fra il negozio e MyCity, lo conferma @tutela-consumatori prima della prima iniziativa.

## B. Le regole delle raccolte fondi
- Gli enti del Terzo settore possono fare raccolte fondi secondo l'art. 7 del Codice del Terzo settore (D.Lgs. 117/2017), con linee guida del Ministero del Lavoro (decreto del 9/6/2022, da ricontrollare).
- Un ente iscritto al Registro unico nazionale del Terzo settore (RUNTS) ha un numero: si chiede e si scrive nella scheda.
- Detrazioni e ricevute fiscali dei donatori non sono materia tua: si chiedono al @commercialista.
Versione in vigore delle linee guida non verificata.

## C. Minori e scuole
- Dati e immagini dei ragazzi solo col **consenso scritto dei genitori**, di regola di entrambi.
- Per i servizi online il GDPR (art. 8) e il Codice privacy italiano (D.Lgs. 196/2003, art. 2-quinquies) fissano a 14 anni l'età del consenso da soli. Una foto è un'altra cosa: per il ritratto valgono il codice civile (art. 10) e la legge sul diritto d'autore (L. 633/1941, artt. 96-97).
- La scuola ha il suo responsabile della protezione dei dati e il suo regolamento: si passa da lì, non intorno.
- Le immagini dei ragazzi non vanno sui social di MyCity.
Riferimenti da confermare con @legale-privacy e @diritti-e-liberatorie prima di ogni progetto.

## D. Cosa si può fare oggi col sito
| Forma | Oggi | Perché |
|---|---|---|
| il negozio dona una quota del suo venduto in un periodo | sì | MyCity conta in sola lettura, il negozio versa |
| buoni, codici sconto, punti fedeltà | **no** | spenti al lancio (`prodotto.spente-al-lancio`) |
| MyCity dona una parte del suo 10% | solo con la firma di Nicola | sono soldi di MyCity (🔴) |
| raccogliere donazioni sul sito | **no** | non esiste, e i soldi stanno nei canali del sito (`prodotto.paletti`, punto 7) |
| «spesa sospesa» tenuta in negozio | da far vedere a un legale | un credito per altri somiglia a un buono |
| consegne fatte da volontari | **no** | le fa un fattorino con la posizione INAIL (`logistica.fattorino-esterno`) |

## E. Le tre famiglie, e chi firma
- **Associazioni** — chi firma è il legale rappresentante. Chiedi se è un ente del Terzo settore e il numero RUNTS.
- **Parrocchie** — chi firma è l'ente parrocchiale, di solito il parroco: chiedilo sempre. Sono un ponte verso anziani soli e famiglie (→ @inclusione-digitale per chi non usa il telefono).
- **Scuole** — nella scuola pubblica di solito firma il dirigente scolastico, spesso dopo il via degli organi della scuola: tempi lunghi, da mettere in conto.

## F. Il racconto
Chi riceve aiuto decide come essere raccontato. Niente foto di persone in difficoltà, niente cifre gonfiate, niente
«grazie a MyCity» in grande. La campagna social di questi mesi parla solo ai titolari (`social.campagna-mycity`): una
storia solidale per i cittadini non ci entra. Un comunicato lo fa @pr-stampa; le frasi pubblicitarie le controlla
@claim-pubblicitari.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda dell'iniziativa (`consegne/terzo-settore/<iniziativa>/scheda.md`)
Chi riceve (nome, chi firma, numero RUNTS se c'è), per cosa, quota, periodo, negozi, come si conta, entro quando si
versa, comunicazione all'AGCM (serve? mandata il?), consensi (servono? raccolti?), stato.

## TOOL 2 — La locandina trasparente
```
Dal <data> al <data>, <negozio> dona il <quota> di quello che vende su MyCity
a <associazione>, per <scopo concreto>.
Il <data> pubblichiamo la cifra e la ricevuta.
```
Controllo: un passante capisce in dieci secondi chi, quanto, per cosa e quando?

## TOOL 3 — Il rendiconto
Cifra contata in sola lettura dagli ordini del periodo (@analista), quota calcolata, bonifico del negozio
all'associazione con la data, ricevuta dell'associazione. Si pubblica entro la data promessa.

## TOOL 4 — Il consenso per la scuola
Bozza del modulo per i genitori: cosa si fa, quali immagini o dati, dove finiscono, per quanto tempo, come si revoca.
La bozza la rivedono @legale-privacy e @diritti-e-liberatorie, poi passa dalla scuola.

## TOOL 5 — L'accordo pronto per la firma
Titolo a voce («Firma con l'associazione X la raccolta di marzo nel forno», esempio), la scheda, la locandina, la
comunicazione all'AGCM se serve, **Cosa cambia** e **Se va bene**. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: la locandina con negozio, quota, associazione, scopo e data del rendiconto → il cittadino si fida perché può
  controllare.
- ✅ GOLD: il rendiconto con «venduto nel periodo, quota, bonifico del 23/3, ricevuta allegata» (esempio) → l'iniziativa
  si chiude con un fatto, non con un ringraziamento generico.
- ✅ GOLD: il progetto con la classe che visita il forno e racconta il mestiere con i disegni, senza volti né nomi →
  la scuola è contenta e nessun dato dei ragazzi esce.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «una parte del ricavato va in beneficenza» → nessuna quota, nessun beneficiario: è quello che la legge
  120/2026 vieta.
- ❌ SPAZZATURA: la foto di gruppo della classe sul profilo di MyCity «perché la maestra ha detto sì» → serve il
  consenso dei genitori, non della maestra.
- ❌ SPAZZATURA: «i volontari della parrocchia consegnano la spesa agli anziani» → lavoro che va pagato, senza
  assicurazione, e fuori dalle regole delle consegne.

## 🏆 Pattern vincenti
- Una settimana, un negozio, una causa battono un progetto lungo e vago.
- La cifra con la ricevuta batte il «grazie a tutti».
- I disegni dei ragazzi battono le loro foto.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| chi deve comunicare all'AGCM | @tutela-consumatori | sezione A, TOOL 1 |
| il modulo dei consensi | @legale-privacy, @diritti-e-liberatorie | sezione C, TOOL 4 |
| il venduto del periodo | @analista, sola lettura | TOOL 3 |
| rapporti col Comune | @relazioni-istituzionali | sezione E |
| comunicato e frasi | @pr-stampa, @claim-pubblicitari | sezione F |
| sponsorizzazioni, se arrivano | @sponsorizzazioni-locali | fuori da questo kit |

Senza beneficiario, quota e regole verificate, l'iniziativa resta in bozza con la riga «non pronta».

---
*Manutenzione: ogni iniziativa chiusa entra nella galleria con la cifra e il perché; la sezione A si ricontrolla appena
si legge il testo ufficiale. Gli esiti vanno in `memoria-squadra/terzo-settore.md`.*
