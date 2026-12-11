# Terzo collaudo dell'ingresso unico, lente B «nasce rotto?» — commit a5206bbd3

data: 2026-12-11 22:13

## Verdetto: BOCCIATO

Un bloccante nato in a5206bbd3, con cinque comandi che su 5912c88 erano verdi.
La cura è una riga sola, e l'ho già provata: con quella, tutti e cinque tornano verdi.

## In parole semplici

I tre guardiani del secondo collaudo adesso sono verdi, e per la ragione giusta.
Ma la riparazione del «Nessuno … senza limite» ha cambiato una riga di cervello/notizia.mjs.
La mutazione che protegge quel difetto (AR-1454, in cervello/mutanti.json) cerca ancora la riga vecchia.
Così la prova del difetto non si può più rompere apposta.
Un esempio: domani qualcuno toglie per sbaglio la riga che legge «non … senza limite».
Il controllo delle mutazioni dovrebbe accorgersene, e invece dice «non ho potuto misurare».
Il cancello lo vede in cinque punti, e tre file di prova del cervello diventano rossi.
Dopo l'unione resterebbero rossi su main per tutti, e ogni lotto dopo nascerebbe bloccato.

## Cosa cambia per te

La riparazione è una riga sola: aggiornare il campo `cerca` della mutazione AR-1454.
L'ho provata nella mia copia: tutti e cinque i comandi tornano verdi.
Con la riga giusta la mutazione morde: la prova diventa rossa col difetto messo apposta.
Il quarto giro va fatto solo con questa lente e solo su questo punto.
Siamo al terzo rosso sullo stesso pezzo. Per la regola di arresto decide Nicola.
La mia raccomandazione è «continua»: la cura è una riga e l'ho già verificata.

## Cosa devi fare

Al costruttore: in cervello/mutanti.json, voce `"difetto": "AR-1454"`, sostituire il `cerca` con la riga nuova.

```
"cerca": "  if (/\\b(non|nessuno|nessun)\\b[^.;:]*senza limit[ei]/i.test(t)) return REGOLA.totale;\n",
```

Poi rilanciare `node cervello/mutazioni-orfane.mjs` e `node cervello/non-vacuita.mjs --difetti AR-1454`.

## Cosa non ho verificato

- Il controllo dei tipi del Pannello: non l'ho lanciato, come da mandato (lo lancia l'AD).
- Le prove del Pannello: il worktree non ha le dipendenze.
  Per questo `porte-n8n-dell-ufficio.test.mjs` cade in tutte e due le copie («import non risolvibile: next/server.js»).
- Ho fatto girare i due cancelli (a5206bbd3 e 5912c88) nello stesso momento.
  Le differenze nella suite le ho rilanciate una per una, da sole: confermate.
  Gli altri rossi della suite sono uguali nelle due copie.
- Il confronto l'ho fatto con 5912c88. Con db73150 no: non è servito, perché ogni rosso nato era verde già su 5912c88.

---

Dettagli tecnici

## a. I tre guardiani del secondo collaudo

| Comando | Uscita su a5206bbd3 |
|---|---|
| `node cervello/puntatori-scollegati.mjs` | 0 · 46 su tetto 46 |
| `node --test cervello/test/puntatori-scollegati.test.mjs` | 0 · 34 su 34 |
| `node cervello/malattie-mancanti.mjs` | 0 · «ogni forma tornata ha un nome o un debito dichiarato» |
| `node --test cervello/test/campo-illeggibile-non-e-un-no.test.mjs` | 0 · 1 su 1 |

Sono verdi per la ragione giusta. Le prove:

- Puntatori: l'elenco dei 46 scollegati (con `--json`) è identico, nome per nome, a quello di 5912c88.
  Il tetto non è cambiato (46).
  I controllati salgono da 735 a 738: sono AR-1452, AR-1454 e AR-1455, entrati agganciati.
- I nomi stanno sui casi giusti:
  - AR-1452 nel titolo del caso «sospendi: il giro a metà prende il nome della notizia…» e del caso «--dal-ramo confronta…».
  - AR-1455 nel titolo di «pianoInSospeso: un piano rotto dice perché» e di «--dal-ramo… uno rotto anche».
  - AR-1454 in un commento `// AR-1454` dentro il caso «la regola si legge dal testo del fatto», sopra le asserzioni del testo che nega. È un `// AR-nnn`, ma sta sul caso che lo prova: minore di forma, non zittisce a caso.
- Le prove mordono davvero. Le ho rotte nella mia copia:
  - riportata la regex a `\bnon\b`: il caso «la regola si legge dal testo» diventa rosso (0 pass, 1 fail);
  - tolta la riga `if (vuota(e) && perSenior.has(k)) continue;`: il caso «AR-1452 · sospendi» diventa rosso (0 pass, 1 fail).
- Malattie: `non-pattern-izzabile` è la via prevista dal guardiano (riga 21 e 56 di cervello/malattie-mancanti.mjs), col perché scritto.
  Su AR-1452 e AR-1453 il perché c'è. Era già usata 46 volte su 5912c88, ora 48.
- Impatto: le nove schede usano «basso» o «indiretto: …», categorie del contratto.
  Il test chiede esattamente la forma `^(alto|medio|basso|indiretto)\s*[:,–—-]`.

## b. Il montaggio vero: `node cervello/cancello-lotto.mjs --veloce`

Uscita 1 su a5206bbd3 (482 s la suite). Uscita 1 anche su 5912c88.

### Rossi NATI in a5206bbd3 (verdi su 5912c88) — una causa sola

La causa: a5206bbd3 cambia la riga 302 di cervello/notizia.mjs da `\bnon\b` a `\b(non|nessuno|nessun)\b`.
La mutazione AR-1454 in cervello/mutanti.json (riga 14817) cerca ancora la riga vecchia.
La riga vecchia c'è in e97c1df e in 61a2e7613, sparisce in a5206bbd3.

1. Prove · `mutazione-mancante — AR-1454` e `mutazione-mancante-oltre-il-tetto — AR-1454` («1 prove mai rotte apposta contro un tetto di 0»).
2. Guardiano `nessuna mutazione scollegata dai file toccati`: `node cervello/mutazioni-orfane.mjs` → exit 1 («di 8 mutazioni… 1 NON trovano più il loro pezzo»). Su 5912c88: exit 0.
3. Guardiano `sorvegliante del delta`: `node cervello/sorvegliante.mjs --base db73150` → exit 1, voce grave «prova-accecata — cervello/notizia.mjs». Su 5912c88: exit 0.
4. `test del cervello`: tre file nuovi rossi, rilanciati da soli. Rossi su a5206bbd3, verdi su 5912c88:
   - `node --test cervello/test/mutazioni-orfane.test.mjs` → 6 pass, 1 fail («SUL CAMPO: ogni mutazione… trova il suo pezzo»: `AR-1454 → cervello/notizia.mjs`);
   - `node --test cervello/test/prova-che-non-puo-fallire.test.mjs` → fail (caso interno AR-669, stessa voce AR-1454);
   - `node --test cervello/test/due-case.test.mjs` → 34 pass, 2 fail (caso 16 «i quattro guardiani veri del cancello NON nascono rotti», e il 15 che lo rilancia).
   Questi tre girano sul repo intero: dopo l'unione restano rossi su main per ogni lotto.
5. `prove non vacue`: AR-1454 diventa ⚪, «non ha potuto misurare». La difesa del fix c'è ma nessuno la esegue.

La cura provata nella mia copia (poi tolta): `cerca` aggiornato alla riga nuova.
Risultato: mutazioni-orfane 0, sorvegliante 0, i tre file di prova 0.
`node cervello/non-vacuita.mjs --difetti AR-1454` → «✅ tutte e 1 le mutazioni rendono rosso il loro test».

### Rossi PREESISTENTI (rossi anche su 5912c88)

- `le porte gemelle di ogni atto`: esenzione di cervello/round2-applica.mjs scaduta il 2026-12-10. Già noto.
- `la radiografia del perimetro toccato`: atteso finché l'AD non la registra dopo il collaudo.
- `verdetti senza lettore`: rosso anche su 5912c88 per PIANO.md (7 punti difficili).
  Dentro c'è una voce nuova: `collaudo-lente-A.md` +1 punto difficile. Minore, non boccia (il passo era già rosso).
- Prove · `prova-orfana — AR-1443` e `AR-1444`: uguali su 5912c88.
- Suite: `il-numero-di-una-card-archiviata-resta-speso.test.mjs` e `porte-n8n-dell-ufficio.test.mjs` (dipendenze del Pannello mancanti): rossi in tutte e due.
- Suite: `prove-costose-in-fila.test.mjs` è segnato dal cancello stesso come corsa fra prove parallele, verde al rilancio. In tutte e due.
- `prove non vacue`: AR-1443 e AR-1444 ⚪ anche su 5912c88.

Su 5912c88 cadevano anche `giro-della-notizia`, `mansionario-percorsi-e-canali` e `quanti-senior-dice-di-avere`; su a5206bbd3 no. Non bocciano.

## c. Le prove del giro della notizia

| Comando | Uscita |
|---|---|
| `node --test cervello/test/giro-della-notizia.test.mjs` | 0 · 75 su 75 |
| `node cervello/notizia.mjs controlla` | 0 · 110 fatti, 12 cambiati dal 2026-12-10 13:00 |
| `node cervello/notizia.mjs controlla --dal-ramo` | 0 · 1 fatto, 1 giro rispetto a origin/main |
| `node cervello/coerenza-fatti.mjs` | 0 · «Coerente» (110 fatti, 224 cacce, 3363 file vivi) |

Il fatto vero `squadra.tetto-notizia` si legge ancora come legame vero, tetto 8.

## d. I tre minori riparati in cervello/notizia.mjs

Nessuno nasce rotto in modo grave. Tre minori, non bocciano:

1. `regolaDalTesto`: «Nessuno si sveglia senza limite» ora dà la regola severa.
   Altre negazioni passano ancora per legame vero: «Nessuna sveglia è senza limite», «Mai più sveglie senza limite», «Niente sveglie senza limite: tetto 8».
   È la direzione meno severa, contro il commento «nel dubbio la regola più severa». Il fatto vero oggi si legge giusto.
2. Il messaggio del piano rotto propone `git restore <file>`.
   Se il piano rotto è un file nuovo, mai committato, git risponde «pathspec did not match».
   Se è stato committato già rotto, restore non cambia niente. Resta valida l'altra strada scritta («rifai il piano»). Non l'ho eseguito, l'ho letto.
3. `sospendi`: la risposta vuota non cancella più quella buona. Ma `.trim()` non toglie lo spazio a larghezza zero (U+200B).
   Una risposta fatta solo di U+200B sovrascrive ancora quella buona. È già la scheda aperta AR-1451. Non l'ho eseguito, è il comportamento noto di `trim()`.

## I buchi

- Typecheck e prove del Pannello: non misurati qui (0 file del Pannello controllati per i tipi).
- Due cancelli in parallelo: i rossi della suite li ho rilanciati da soli solo per i 3 file nuovi. Gli altri sono uguali nelle due copie, non li ho rilanciati.
- Il minore 2 e il minore 3 sono letti, non eseguiti.

Pulizia: worktree `terzo`, `terzo-b` e `base5912` rimossi alla fine. Nessun commit, nessun push, nessun file scritto in /home/user/ad-mycity tranne una riga ESITO in memoria-squadra/qa.md.
