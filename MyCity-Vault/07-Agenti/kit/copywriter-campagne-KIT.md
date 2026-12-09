---
tipo: kit-mestiere
ruolo: copywriter-campagne
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · BRIEF-CREATIVO.md · consegne/marketing/PIATTAFORMA-CREATIVA.md · consegne/social/campagne/2027-01-piacenza-accesa/CAMPAGNA.md
---

# 🧰 KIT MESTIERE — copywriter-campagne (un'idea sola, detta in poche parole)

> Una campagna si giudica per strada: tre secondi davanti a un manifesto, cinque su un volantino, uno e mezzo su una
> storia che scorre. In quel tempo passa una cosa sola. Questo kit contiene la differenza fra concetto, slogan e titolo,
> le misure per formato, la tabella delle promesse con la loro prova, la griglia delle varianti e la galleria. Una regola
> non si piega: **ogni promessa ha la sua prova nel registro dei fatti, scritta accanto al titolo**. Una promessa senza
> prova è una multa possibile e un titolare che non si fida più.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. Concetto, slogan, titolo: tre cose diverse
| Parola | Cos'è | Si stampa? | Esempio dai fatti |
|---|---|---|---|
| concetto | l'idea che tiene insieme tutti i pezzi | di solito no | il centro resta vivo se le attività entrano |
| slogan (o firma) | la frase che firma la campagna, sempre uguale | sì, in fondo | «Piacenza resta accesa» (`social.campagna-mycity`) |
| titolo | la frase grande del singolo pezzo | sì, in alto | cambia da pezzo a pezzo |
| invito all'azione | il gesto che chiedi | sì | «Scrivi ENTRO in privato» (`social.campagna-mycity`) |

Un buon concetto genera titoli a decine. Se dopo cinque titoli sei già a corto, il concetto è debole.

## B. Le leve che muovono un titolare (e la loro onestà)
| Leva | Come suona | Quando è onesta |
|---|---|---|
| comodità | «Non devi fare niente di nuovo» | se l'onboarding lo fa davvero la piattaforma (`prodotto.paletti`, punto 5) |
| perdita | «I tuoi clienti comprano già online. Da chi?» | se non spaventa con numeri inventati |
| orgoglio | «La tua via, sulla mappa della città» | se chi compare ha detto sì (la via disegnata conta solo chi ha accettato: `social.campagna-mycity`) |
| convenienza | «Entri gratis» | perché lo dice `pricing.mycity_gratuita`, col 10% accanto (`pricing.commissione`) |
| controllo | «I tuoi clienti restano tuoi» | perché è un paletto (`prodotto.paletti`, punto 2) |

Le obiezioni più frequenti dei titolari (non ho tempo, mi prendono una percentuale, i clienti diventano loro) hanno
ognuna una risposta in un paletto. Si risponde con il paletto, non con un aggettivo.

## C. Le misure per formato
| Formato | Titolo | Corpo | Invito |
|---|---|---|---|
| manifesto | al massimo 8 parole | nessuno o una riga | uno |
| volantino A5 | al massimo 8 parole | 3 righe | uno, con il modo per farlo |
| annuncio o storia | al massimo 14 parole a schermo in tutto (`social.qualita-bottega-vera`) | — | un solo gesto alla fine |
| post nel feed | la prima riga fa da titolo | 3-5 righe | uno |

## D. Le promesse e le loro prove
| Si può dire | Prova nel registro | Attenzione |
|---|---|---|
| entrare su MyCity è gratis | `pricing.mycity_gratuita` | va detto anche il 10% quando si parla di vendite |
| il 10% sul venduto tramite MyCity | `pricing.commissione` | vale su tutti gli ordini, anche dei clienti che il negozio aveva già |
| l'abbonamento ai servizi è uno solo, con il primo mese gratis | `pricing.abbonamento` | l'importo si legge lì, non a memoria |
| consegna fino a 5 km dal negozio | `consegna.raggio` | misurati sulla strada, non in linea d'aria |
| **Non si può dire** | | |
| «zero commissioni» | falso: `prodotto.paletti`, punto 1, dal 1/11/2026 | |
| buoni regalo, codici sconto, punti | spenti: `prodotto.spente-al-lancio` | |
| «più clienti garantiti» | nessuna prova | la legge sulle promesse è di → @claim-pubblicitari |

## E. Lessico e tono
- «Digitalizzare» si può dire al negoziante; «tecnologia» e «AI» no (`strategia.concetto`). La promessa si dice in incassi, clienti e tempo.
- Sul lato dei servizi di SDG: «la tua attività», mai «il tuo negozio» (`sdg.lessico`).
- Il tono di casa è il «Vicino Orgoglioso» di `BRIEF-CREATIVO.md`: dà del tu, caldo, diretto, mai lamentoso.
- Parole che rubano spazio senza dire niente: scopri, vieni a trovarci, qualità, eccellenza, innovativo, soluzione.

## F. Dove il brief-madre è più vecchio del registro
`BRIEF-CREATIVO.md` resta il punto di partenza per le 7 domande, ma in tre punti è superato:
1. l'invito «lista d'attesa delle prime 50 famiglie» e le persone-tipo cittadine non valgono per la campagna dei titolari: vale `social.campagna-mycity`;
2. il «−22% in 12 anni» è segnato «da blindare con fonte»: finché non c'è la fonte, non si usa;
3. la scelta «MyCity o un nome più forte» è una decisione aperta di Nicola: non la anticipi in un titolo (i nomi sono di → @naming-marchi).

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — Il foglio dell'idea (le 7 domande in una pagina)
```
Campagna: …            Per: MyCity / SDG / attività cliente
1 Obiettivo (uno):     …
2 Pubblico (uno):      …  (campagna MyCity: solo titolari di alimentari, oggi)
3 Tensione vera:       …
4 La cosa che diciamo: …  (una frase)
5 Perché ci credono:   …  (id del registro)
6 Tono e obblighi:     …
7 Canale, invito, misura: …
```

## TOOL 2 — La prova delle otto parole e del motorino
Conta le parole del titolo, non stimarle:
`node -e 'console.log(process.argv[1].split(/\s+/).filter(Boolean).length)' "Su MyCity entri gratis."` → 4.
Poi la prova del motorino: leggi il titolo, chiudi gli occhi tre secondi, ripetilo. Se non lo ripeti uguale, è troppo lungo
o dice due cose.

## TOOL 3 — Il controllo delle promesse (prima di consegnare)
1. Ogni promessa ha l'id del registro accanto (tabella D).
2. Nessuna cosa spenta al lancio è promessa.
3. Il pubblico è uno solo, ed è quello del brief.
4. Le categorie invitate sono quelle che oggi entrano (`negozi.ingresso`).
5. Nessun numero da «blindare» usato come provato.
6. Il pezzo passa da @claim-pubblicitari se promette risultati, prezzi o confronti.

## TOOL 4 — La griglia delle varianti
| Variante | Leva | Titolo | Parole | Prova | Dove si prova | Come si misura |
|---|---|---|---|---|---|---|
| A | convenienza | «Su MyCity entri gratis.» | 4 | `pricing.mycity_gratuita` | storia della campagna | messaggi privati ricevuti |
| B | controllo | «I tuoi clienti restano tuoi.» | 5 | `prodotto.paletti` | stessa storia | stessa misura |
Si prova una variabile alla volta; i numeri li legge @social-analytics e il vincitore entra nella galleria.

## TOOL 5 — L'uscita da accodare
Titolo come lo direbbe Nicola: «Stampa 500 volantini della campagna per i titolari» (esempio). **Cosa cambia**: escono
i volantini con questo titolo, costano quanto dice il preventivo della tipografia. **Se va bene**: si distribuiscono e
si contano i messaggi arrivati. Va in `MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md`, col file finito e l'importo.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD: «Su MyCity entri gratis.» + «Il 10% solo su quello che vendi tramite MyCity» + «Scrivi ENTRO in privato»
  → un'idea, una prova per frase, l'invito della campagna; un titolare lo capisce dal motorino.
- ✅ GOLD (esempio): «I tuoi clienti restano tuoi.» su un volantino per le macellerie → risponde all'obiezione più
  forte con un paletto vero, in cinque parole, senza nominare nessun concorrente.
- ✅ GOLD (esempio): tre varianti dello stesso pezzo consegnate con la leva di ognuna e la misura scelta prima → la
  scelta la fa il numero, e il risultato insegna qualcosa anche se la variante perde.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Zero commissioni, zero pensieri!» → falso dal 1/11/2026 (`prodotto.paletti`, punto 1): il primo
  titolare che legge il contratto si sente preso in giro.
- ❌ SPAZZATURA: «Regala la tua città: buoni MyCity per Natale» → promette i buoni regalo, spenti al lancio
  (`prodotto.spente-al-lancio`), e parla ai cittadini dentro la campagna dei titolari.
- ❌ SPAZZATURA: «MyCity, l'app intelligente per il tuo business» → tecnologia e AI al negoziante, una parola inglese,
  nessun guadagno detto.

## 🏆 Pattern vincenti
- Un paletto vero detto in cinque parole batte uno slogan brillante e vago.
- L'invito della campagna, sempre uguale, batte un invito nuovo per ogni pezzo.
- La parola «tuo» rivolta al titolare batte «nostro»: parla del suo bancone, non di noi.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| obiettivo, canale, budget | @marketing | TOOL 1, domande 1 e 7 |
| obiezioni e parole vere dei titolari | @vendite, @community-manager | sezione B e TOOL 4 |
| risultati delle varianti già provate | @social-analytics | TOOL 4 e galleria |
| via libera sulle promesse | @claim-pubblicitari | TOOL 3, punto 6 |
| giudizio sull'idea | @direttore-creativo | prima della consegna |
| impaginazione | @designer | dopo l'approvazione |

Senza obiettivo unico la campagna non si scrive: si consegna il foglio dell'idea con le domande aperte.

---
*Manutenzione: ogni variante provata entra nella galleria col numero; ogni promessa nuova entra nella tabella D solo
con il suo id del registro. Gli esiti vanno in `memoria-squadra/copywriter-campagne.md`.*
