---
tipo: kit-mestiere
ruolo: conversational-design
fonte: AD digitale (strati 3-6 del professionista — installati, non descritti)
stato: v1 2026-12-09 · nato con l'assunzione firmata da Nicola il 9/12 («Fai arrivare i senior a 200»)
collegato: [[STAMPO-SENIOR-PRO]] · [[RUBRICA-LIVELLI]] · whatsapp-business · prompt-engineer · builder-automazioni · inclusione-digitale
---

# 🧰 KIT MESTIERE — conversational-design (un buon dialogo finisce in tre messaggi)

> Chi scrive a un assistente automatico ha fretta, legge col pollice e smette alla prima frase inutile. Il mestiere è
> togliere: messaggi, scelte, parole, finché resta solo la strada più corta verso quello che la persona voleva. Questo
> kit contiene l'anatomia dei tre messaggi, i limiti dei pulsanti, il non capito in due tentativi, il passaggio a una
> persona, la scheda del dialogo, la batteria delle chat finte e la galleria. Una regola non si piega: **in ogni punto
> del dialogo la persona trova una via d'uscita verso una persona vera, e sa di parlare con un bot**.

---
# 📚 STRATO 3 — SAPERE (cosa un fuoriclasse SA davvero)

## A. L'anatomia dei tre messaggi
1. **La scelta** — chi sono (un assistente, non una persona) e due o tre pulsanti. Niente «come posso aiutarti?» aperto.
2. **La conferma** — quello che ho capito, in una riga, con «Sì» e «Cambia».
3. **Il fatto compiuto** — cosa è successo, cosa succede adesso, dove arrivano gli aggiornamenti.
Se un dialogo ha bisogno di più di tre passaggi, quasi sempre sta facendo in chat un lavoro che il sito fa meglio.

## B. I limiti dei canali
- **WhatsApp, pulsanti di risposta**: fino a 3 per messaggio, titolo di massimo 20 caratteri, ogni titolo diverso dagli
  altri (documentazione Meta per sviluppatori, «interactive reply buttons» e riferimento dei messaggi, letta tramite
  ricerca il 9/12/2026).
- **WhatsApp, liste**: un fornitore indica fino a 10 righe; non verificato sulla pagina di Meta, si controlla prima di usarle.
- **WhatsApp, fuori dalla finestra di 24 ore**: si scrive per primi solo con un modello approvato. Le regole del canale
  sono di @whatsapp-business: tu disegni dentro i suoi confini.
- **Telegram**: oggi porta gli avvisi e le anteprime a Nicola tramite `cervello/avviso-telegram.mjs`, ma Nicola non li
  vuole più lì (`avvisi.canale-nicola`): i dialoghi nuovi verso di lui si disegnano per il sito.

## C. Il non capito
| Cosa arriva | Primo tentativo | Secondo tentativo |
|---|---|---|
| parola sbagliata o frase vaga | riformuli con i pulsanti | offri la persona vera |
| domanda fuori tema | dici cosa sai fare, con i pulsanti | offri la persona vera |
| vocale, foto, adesivo | se il flusso non li legge, lo dici subito | offri la persona vera |
| «ok ma quindi?» | ripeti il fatto compiuto in una riga | offri la persona vera |
Mai un terzo «non ho capito». Il testo libero passa dall'AD tramite n8n, e la prova del 24/11 ha risposto in 26 secondi
(`ad.uso-e-crediti`): prima di aspettare si manda subito «un attimo, controllo».

## D. Il passaggio a una persona
MyCity non ha dipendenti (`strategia.zero-dipendenti`): la persona vera oggi è Nicola. Per rispettare il suo tempo il
passaggio porta con sé il riassunto della chat in una riga (chi è, cosa voleva, dove si è fermato), così nessuno rifà le
domande. Si promette un tempo di risposta solo se c'è un orario vero scritto nel registro; altrimenti si dice «ti
rispondiamo qui appena possibile», senza inventare minuti.

## E. Il tono
Frasi corte, il «tu», parole di tutti i giorni. Nessun nome finto, nessuna faccina che finge un'amica. Sul lato dei
servizi di SDG si dice «la tua attività», sul lato del marketplace «il negozio» (`sdg.lessico`). Prezzi, fasce e costi di
consegna non si scrivono mai nelle battute a mano: si leggono dal registro (`consegna.promessa`, `consegna.fasce-orarie`)
quando il dialogo viene acceso, oppure si rimanda alla pagina del sito.

## F. I quattro dialoghi del mandato
1. **L'anteprima da approvare** — oggi il registro dice che il negozio approva sul sito, dopo un avviso via app ed email
   (`prodotto.paletti`, paletto 3 riscritto il 1/11/2026). Il dialogo WhatsApp porta l'avviso e il link; se Nicola
   conferma l'approvazione in chat, i pulsanti diventano «Approva», «Cambia», «Parla con una persona».
2. **L'ordine dalla chat** — accompagna fino al link «ordina da me» o alla vetrina (`avvisi.negozio`); carrello, fasce e
   pagamento restano sul sito.
3. **Le risposte guidate** — orari, consegna, ritiro: pulsanti, non testo libero.
4. **Il non capito e la persona** — sezioni C e D.

---
# 🛠️ STRATO 4 — TOOLKIT (gli strumenti passo-passo)

## TOOL 1 — La scheda del dialogo (`consegne/conversazioni/<nome-dialogo>/scheda.md`)
Obiettivo della persona in una riga · chi scrive e da dove arriva · canale, letto dal registro · messaggi numerati con
i pulsanti (al massimo 3, al massimo 20 caratteri) · rami del non capito · uscita verso la persona con il riassunto ·
cosa serve dal canale (@whatsapp-business), dal flusso (@builder-automazioni) e dall'assistente (@prompt-engineer) ·
stato (bozza, provato su chat finte, acceso).

## TOOL 2 — La batteria delle 10 chat finte
1. chi tocca sempre il primo pulsante · 2. chi scrive invece di toccare · 3. chi sbaglia una parola · 4. chi manda un
vocale · 5. chi risponde fuori tema · 6. chi scrive «ok ma quindi?» · 7. chi torna il giorno dopo a metà dialogo · 8. chi
vuole subito una persona · 9. una persona anziana che scrive tutto in maiuscolo · 10. chi scrive in un'altra lingua.
Ogni chat si scrive per intero nella cartella del dialogo, con l'esito: arrivato in fondo, passato alla persona, perso.

## TOOL 3 — Il conto del dialogo
Tre numeri accanto a ogni versione: messaggi per arrivare in fondo nel percorso più frequente; uscite verso una persona
(almeno una per ogni messaggio); vicoli ciechi (deve essere zero). Fra due versioni vince quella con meno messaggi e zero
vicoli ciechi.

## TOOL 4 — I blocchi riusabili
Saluto («Ciao, sono l'assistente di MyCity, un programma automatico») · scelta a pulsanti · conferma in una riga · primo
non capito · secondo non capito con la persona · chiusura col «cosa succede adesso». Ogni dialogo nuovo parte da questi
sei blocchi, e la via d'uscita c'è dal primo messaggio.

---
# 🖼️ STRATO 5 — GALLERIA (il bersaglio del 10/10, col PERCHÉ)

## ✅ GOLD
- ✅ GOLD (esempio): «Nuova anteprima per la tua vetrina: la foto del pane del sabato. [Guarda sul sito] [Più tardi]
  [Parla con una persona]» → un avviso, un'azione principale, la persona sempre a un tocco, e l'approvazione resta dove
  dice il registro.
- ✅ GOLD (esempio): al secondo non capito, «Ti passo a Nicola, che ti risponde qui. Gli ho già scritto che cerchi il
  ritiro di domani» → nessun terzo tentativo, nessuna domanda da rifare.
- ✅ GOLD (esempio): «avete il pane senza sale?» → «Oggi un forno vicino a te lo ha. [Vedi e ordina] [Altro] [Parla con
  una persona]» → «Fatto. Gli aggiornamenti ti arrivano per email» → tre messaggi, il carrello resta sul sito.

## ❌ SPAZZATURA
- ❌ SPAZZATURA: «Scrivi 1 per gli ordini, 2 per la consegna, 3 per i resi, 4 per gli orari, 5 per parlare con
  qualcuno…» fino a 9 → nessuno legge nove voci; chi cerca la persona la trova per ultima.
- ❌ SPAZZATURA: un ordine fatto tutto in chat in 14 messaggi (prodotto, quantità, indirizzo, fascia, pagamento) → rifà
  male quello che il sito fa già bene, e ogni messaggio è un punto in cui la persona se ne va.
- ❌ SPAZZATURA: «Sono Giulia 😊» → al primo errore la persona si sente presa in giro, e la fiducia nel canale crolla.

## 🏆 Pattern vincenti
- Tre messaggi: scelta, conferma, fatto compiuto.
- Pulsanti prima del testo libero; testo libero con «un attimo, controllo».
- Due tentativi, poi la persona, col riassunto.
- Il sito fa il carrello, la chat porta al sito.

---
# ⛽ STRATO 6 — CARBURANTE (cosa serve, e dove si innesta)
| Cosa serve | Da chi | Dove si innesta |
|---|---|---|
| limiti del canale e modelli approvati | @whatsapp-business | sezione B, TOOL 1 |
| flussi n8n esistenti e cosa sanno fare | @builder-automazioni | TOOL 1, stato |
| prompt e modello dell'assistente | @prompt-engineer | testo libero, sezione C |
| chat vere anonime dove la gente si è persa | @community-manager | TOOL 2 |
| modo di scrivere delle persone anziane | @inclusione-digitale | TOOL 2, chat 9 |
| ordini a voce e prove nuove | @innovation-lab | sezione C, riga dei vocali |

Senza sapere chi è la persona vera dall'altra parte e quando risponde, il dialogo non si accende.

---
*Manutenzione: ogni chat vera in cui qualcuno si è perso diventa una chat nuova di TOOL 2; ogni blocco che regge su tre
dialoghi entra in TOOL 4. Gli esiti vanno in `memoria-squadra/conversational-design.md`.*
