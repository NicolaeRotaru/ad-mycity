# Regista: struttura emotiva e voce del reel «Piacenza resta accesa» (2026-12-05)

Non ho riletto giudizio.md: mi sono basato su BRIEF.md, SINTESI.md e regista.md della prima riunione. Le immagini restano tutte.

## 1. La struttura emotiva, secondo per secondo, e dove il copione di oggi è piatto

| Secondi | Funzione | Cosa deve provare il titolare | Frasi di oggi |
|---|---|---|---|
| 0-5 | Tensione | «Parla di me, di gennaio» | 1, 2 |
| 5-8 | Svolta | Sollievo e scatto: «si può fare» | 3, 4 |
| 8-14 | Valore | «Mi tolgono il lavoro, non il cliente» | 5, 6 |
| 14-23 | Sicurezza | «Non mi fregano: è tutto detto» | 7, 8, 9, 10 |
| 23-30 | Invito | Caldo, vicino, un gesto solo | 11, 12 |

Dove il copione di oggi è piatto, in tre punti:
- **Tutte le frasi pesano uguale.** Sono 12 frasi da 4-9 parole, ognuna una piccola affermazione, nessuna più importante. Una voce che le legge d'un fiato le legge tutte allo stesso livello: da qui l'effetto «anestetizzata». Prima la voce deve avere una gerarchia, poi l'entusiasmo.
- **La tensione dura una frase sola.** Dopo «queste luci si spengono» non c'è un secondo in cui il titolare sente il mese vuoto. La svolta «la serranda la alzi lo stesso» non ha niente da cui risalire.
- **Il blocco dei soldi è una raffica.** Le frasi 6-10 sono cinque affermazioni uguali in fila, e il 10% (la frase dove il titolare scottato smette di fidarsi) ha lo stesso tono di «0 €». Va rallentata e abbassata, non spinta.

## 2. Il ritmo della voce

Principio: **energia in alto dove c'è la svolta e l'invito, bassa e lenta dove si parla di soldi.** Il titolare diffidente non si fida di chi urla il prezzo. Si fida di chi lo dice piano, per intero. Un'unica curva a campana non basta: servono due picchi (serranda, vetrina) e una valle in mezzo (10%).

- **Rallentare:** le prime due frasi (la perdita si ascolta) e il 10%, «anche dei clienti di sempre».
- **Accelerare:** «Pagina e consegne? Le facciamo noi», leggera e svelta, come uno che toglie un peso.
- **Pausa vera (0,6-0,8 s di silenzio, non un respiro):** dopo «Il sei gennaio queste luci si spengono», dopo «Arriva il mese vuoto» (qui sta il picco di tensione) e prima di «La tua vetrina resta accesa».
- **Alzare:** «Ma tu la serranda la alzi lo stesso» (energia 5, sorriso nella voce) e «Con MyCity ti ordinano anche a negozio chiuso».
- **Abbassare per far fidare:** «Se non vendi, non paghi» e il 10% (energia 2, confidenziale, da banco). Sulla chiamata finale, tono caldo ma non da venditore.

Come ottenerlo in ElevenLabs v3 (leve del BRIEF):
1. **Non generare tutto d'un fiato.** Generare in 4 blocchi (tensione / svolta e valore / soldi / invito), ognuno con le sue istruzioni, e montare i silenzi a mano. Una sola generazione tende al livello medio: è la causa più probabile del tono piatto.
2. **Stability su Creative** per i blocchi 1-2 e 4, Natural per il blocco dei soldi.
3. **Tag:** [serious] sul blocco 1, [excited] solo sulla serranda, [warmly] sul blocco 3, [warmly] anche sul finale; il sorriso nella voce si prova con [laughs softly] leggero sulla serranda. Maiuscole solo su una parola per frase.
4. **Il programma di post-produzione:** accorciare solo i silenzi oltre 1 s, non quelli voluti. Il taglio degli acuti che «scalda» può togliere brillantezza: ipotesi mia, da provare togliendolo.
5. **Provare la voce B** sul blocco della svolta e confrontarla con A. Non ho potuto ascoltare nessuna delle due da qui: tutto da verificare all'ascolto.

## 3. Il mio copione (79 parole, circa 30 s, secondi indicativi)

| # | Voce | Scritta grande | Immagine | Direzione della voce |
|---|---|---|---|---|
| 1 (0-2,3) | Il sei gennaio queste luci si spengono. | Il 6 gennaio queste luci si spengono | Via del portico, luci che si spengono | En. 3, lenta, tono serio; pausa 0,7 s; accento «SPENGONO» |
| 2 (3-5) | Arriva il mese vuoto. | Arriva il mese vuoto | Portico vuoto con l'uomo solo | En. 2, la più lenta e bassa; pausa 0,8 s; accento «VUOTO». Fatto: la scadenza del 6 gennaio è quella vera, niente numeri |
| 3 (5,5-8) | Ma tu la serranda la alzi lo stesso! | La serranda la alzi lo stesso | Serranda che si alza nella neve | En. 5, veloce, sorriso, la voce sale; pausa 0,3 s; accento «ALZI» |
| 4 (8-10,5) | Con MyCity ti ordinano anche a negozio chiuso. | Qui si ordina anche a negozio chiuso | Scaffali con la pagina MyCity | En. 4, scandita; pausa 0,3 s; accento «CHIUSO». Registro: MyCity tiene la merce da parte e la consegna nella fascia scelta |
| 5 (10,5-12,5) | Pagina e consegne? Le facciamo noi. | Pagina e consegne: le facciamo noi | Vetrina che diventa pagina; banco col sacchetto | En. 4, la più veloce, leggera; pausa 0,4 s; accento «NOI». Registro: la pagina la prepara MyCity (prezzo e allergeni li conferma il negoziante); consegna di Nicola in bici fino a 5 km |
| 6 (13-14,5) | Entrare non costa niente. | 0 € per entrare | Banco, sacchetto | En. 3, calma; pausa 0,3 s. Registro: pricing.mycity_gratuita |
| 7 (14,8-16,3) | Se non vendi, non paghi. | Se non vendi, non paghi | Banco | En. 2, piano, quasi confidenza; pausa 0,6 s; accento «NON». Registro: senza vendite niente |
| 8 (17-21) | Se vendi, il dieci per cento su ogni ordine. Anche dei clienti di sempre. | 10% su ogni ordine MyCity, anche dei clienti di sempre | Divano col telefono e lista clienti | En. 2, la più lenta di tutte, tono onesto; pausa 0,7 s dopo «ordine»; accento «SEMPRE». Registro: 10% su tutti gli ordini, anche dei clienti già del negozio, copre pagina, incasso, consegne e strumenti. Il «30% delle app» resta fuori: da firmare |
| 9 (21,5-24) | E i clienti restano tuoi. Vedi chi ti compra. | I clienti restano tuoi. Vedi chi ti compra | Divano col telefono, lista | En. 3, calda, più ferma; pausa 0,5 s; accento «TUOI». Registro: il negozio vede chi compra e scarica la lista |
| 10 (24,8-26,5) | La tua vetrina resta accesa. | La tua vetrina resta accesa | Via buia con una vetrina accesa | En. 4, voce che si apre, sorriso; pausa 0,8 s dopo; accento «ACCESA» |
| 11 (27-30) | Scrivici in privato la parola ENTRO. Ti risponde Nicola. | Scrivici ENTRO · ti risponde Nicola | Cartello arancio «ENTRO» | En. 3, calda, posata, vicina; «la parola» staccata; accento «ENTRO», poi «NICOLA». Registro: Nicola risponde di persona, detto in terza persona; già firmato da Nicola |

Nessuna frase chiede un'immagine nuova. Non c'è «nessun vincolo» né altro che sia «da verificare».
Cambi dal copione di oggi: tolto «Hai un negozio a Piacenza?»; aggiunto «Arriva il mese vuoto»; il 10% con «ogni ordine» e «anche dei clienti di sempre» in una sola frase, dopo «Se non vendi, non paghi» (la garanzia prima del prezzo); la frase 5 diventa una domanda-risposta per dare ritmo. Il totale resta sotto le 85 parole: il tempo reale va confermato col montaggio.

## 4. Il gancio dei primi 2 secondi

La pubblicità mostra il reel solo ai titolari di Piacenza: il filtro «Hai un negozio?» è già fatto dall'inserzione e la domanda costa 1,5 s di gancio (è anche il parere del regista della prima riunione). Tre alternative:

- **A, la perdita (scelta):** luci che si spengono nel primo fotogramma, voce «Il sei gennaio queste luci si spengono.» Il titolare vede e sente subito la data vera del suo mese difficile, senza una domanda a cui rispondere «sì» e scorrere.
- **B, il dolore diretto:** «Gennaio. Cassa vuota. Succede anche a te?» Parla alla cassa fragile, ma «cassa vuota» è una promessa di dolore che non possiamo documentare: da verificare, e la domanda finale fa scorrere.
- **C, l'offerta:** «Zero euro per entrare. Il dieci per cento solo se vendi.» Per chi pesa prima i costi, ma apre dal prezzo prima della ragione e perde la tensione.

Perché A: è vera, è già nel video, dice «tu» al titolare senza nominarlo e prepara la svolta «la serranda la alzi lo stesso». A e C vanno confrontati sul numero di chi resta dopo 3 secondi, e sui messaggi ENTRO a 14 giorni.

**Cosa non ho verificato:** la durata reale della voce, e se i tag ([serious], [excited], [warmly]) funzionano su queste frasi con la voce A. Le soglie di energia sono ipotesi da correggere all'ascolto.
