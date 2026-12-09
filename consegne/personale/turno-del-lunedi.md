---
tipo: attivita-programmata-pronta
data: 2026-12-09 03:19
aggiornato: 2026-12-09 03:38
stato: pronta, da creare col sì di Nicola
---

# Il turno del lunedì dei senior: il testo pronto dell'attività nel cloud

**In parole semplici.** Parlo del turno dei senior, gli agenti che fanno il lavoro dei reparti. Ogni lunedì mattina una
sessione nel cloud, cioè sui computer di Anthropic e non sul tuo, mette al lavoro 4 senior. Poi il capo scrive la
pagella della settimana. Qui c'è il testo pronto per crearla con un sì.

**Cosa cambia per te.** Ogni lunedì 4 senior fanno un lavoro vero e lasciano bozze da firmare. Esempio: il 14/12
growth-monetizzazione rifà le due card a suo nome col listino del 6/12. Niente esce senza la tua firma.

**Cosa devi fare.** Dire sì, oppure scegliere 6 senior con un tetto più alto. Se poi vuoi fermarlo, scrivi «ferma il
turno del lunedì» in qualunque chat.

**Cosa non ho verificato.** Il turno non è mai girato. Il costo viene da due prove e da una sola pagella. Il 9/12, poco
prima delle 03:20, l'AD ha provato a creare l'attività e il controllo dei permessi della sessione l'ha fermata.

**Le impostazioni.**
- Nome: «La settimana del capo del personale».
- Quando: ogni lunedì alle 7:43 di Piacenza, il primo il 14/12/2026 (`CRON_TZ=Europe/Rome 43 7 * * 1`).
- Dove: una sessione nuova a ogni lunedì, nell'ambiente «SDG», che ha già le quattro repo.
- Costo: tetto di 0,9 milioni di token a settimana, al massimo 8 agenti.

**Perché 4 senior e non 6.** Il conto è rifatto il 9/12 alle 03:38. Un senior con un compito vero è costato fra 138 e
169 mila token: lo dicono le due prove del 9/12. Il capo del personale, per la prima pagella, ne ha spesi 263 mila. Sei senior più il capo
fanno fra 1,09 e 1,28 milioni: sopra il tetto di 0,9. Quattro senior più il capo fanno fra 0,82 e 0,94 milioni: dentro,
con il margine stretto. La prova a campione non ci sta tutte le settimane, quindi si fa **una settimana sì e una no**, al
posto del quarto senior. Se Nicola preferisce sei senior, il tetto va portato a 1,3 milioni: basta cambiare 4 in 6 e
0,9 in 1,3 nel testo qui sotto.

**Il primo lunedì, 14/12.** Il capo, nella pagella del 9/12, chiede di convocare due senior dei motori di soldi che non
lavorano da mesi: growth-monetizzazione (fermo dal 24/8: rifà le due card a suo nome sul listino del 6/12) e
ads-performance (fermo dal 1/7: fa suo il piano pubblicitario da 100 € che aveva scritto content-social). Il comando è
`node cervello/turno-senior.mjs --json --quanti 4 --convoca growth-monetizzazione,ads-performance`.

**Il testo che riceve la sessione del lunedì.**

```text
LA SETTIMANA DEL CAPO DEL PERSONALE (turno del lunedì dei senior di MyCity). Autorizzato da Nicola il 9/12/2026 con «risolvi tutte»: 4 senior a settimana, tetto 0,9 milioni di token. Un suo «ferma il turno del lunedì», scritto in qualunque chat e riportato in MyCity-Vault/90-Memoria-AI/BACHECA-SESSIONI.md o DECISIONI.md, vale sempre: se lo trovi, non fare niente e chiudi dicendolo.

PREPARAZIONE
1. Lavora nella repo NicolaeRotaru/ad-mycity (cartella ad-mycity; se non c'è, clonala). Leggi CLAUDE.md, poi cervello/MANUALE-AD.md, poi .claude/agents/capo-del-personale.md e MyCity-Vault/07-Agenti/kit/capo-del-personale-KIT.md.
2. Se manca cervello/pagella-squadra.mjs, il lavoro del 9/12 non è ancora nel ramo principale: fai `git fetch origin claude/gallant-volta-k3tn0q` e parti da quel ramo. Poi crea il tuo ramo `claude/capo-personale-AAAA-MM-GG` (data di oggi). Se la richiesta «La settimana del capo del personale» del lunedì prima è ancora aperta, unisci il suo ramo nel tuo prima del passo 6: `git fetch origin claude/capo-personale-<data del lunedì prima> && git merge --no-edit FETCH_HEAD`. Serve perché il turno legge gli esiti dai quaderni: senza quelli della settimana scorsa, richiama lo stesso motore fermo. Se quella richiesta è stata chiusa senza unirla, non unirla. In tutti e due i casi scrivilo nel rapporto.
3. Tetto: 0,9 milioni di token in tutto e al massimo 8 agenti. Tieni il conto sommando i token che ogni agente riporta quando finisce. Misurato il 9/12: un senior con un compito vero costa fra 138 e 169 mila token. Perciò a ogni senior chiedi UN compito solo e di leggere solo quello che gli serve. Se a metà ti accorgi che superi il tetto, fermati, consegna quello che hai e scrivi perché.

IL LAVORO, IN ORDINE
4. `node cervello/pagella-squadra.mjs --json` → la fotografia di partenza.
5. Le sentinelle: `node cervello/sentinella-dati.mjs --json` (a secco). Poi, per le righe «controllo del lunedì» di cervello/sentinelle.md, guarda se la soglia è scattata coi dati che hai (REST del marketplace in sola lettura, se le chiavi ci sono; altrimenti scrivi «cieco» e vai avanti). I reparti delle sentinelle scattate, al massimo 2, sono i convocati.
6. `node cervello/turno-senior.mjs --json --quanti 4 --convoca <reparti>` (senza --convoca se nessuna sentinella è scattata) → i 4 senior della settimana, ognuno col suo focus. Il 14/12 convoca growth-monetizzazione e ads-performance, come chiede la pagella del 9/12. Nelle settimane della prova a campione (numero di settimana dell'anno pari) usa `--quanti 3`.
7. Lancia i senior del turno in parallelo, ognuno col suo tipo di agente, ognuno con UN compito vero preso da MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md, da MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md o dal suo focus. A ognuno di': lavoro fatto e non un piano; niente invii a clienti o negozi, niente spese, niente deploy; le azioni gialle e rosse vanno accodate in AZIONI-IN-ATTESA.md con «Cosa cambia» e «Se va bene»; registra l'esito con `node cervello/chiusura-loop.mjs registra …` con un numero nell'«atteso»; scrivi una riga FATTO o PASSO-A in MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md.
8. Lancia il capo del personale (tipo capo-del-personale) quando i senior del turno hanno finito. Se quel tipo di agente non c'è fra i tuoi (succede se il lavoro del 9/12 non è ancora nel ramo principale), usa un agente generico e fagli leggere per primo .claude/agents/capo-del-personale.md. Vale lo stesso per un senior del turno che non trovi fra i tipi. Il suo lavoro:
   a. la pagella in consegne/personale/AAAA-MM-GG-pagella.md coi numeri di `node cervello/pagella-squadra.mjs`, i motori di soldi per primi;
   b. rifà il voto di 1 esito su 5 della settimana, scelti a caso, e li scrive in fondo a MyCity-Vault/90-Memoria-AI/voti-indipendenti.json;
   c. UNA prova a campione su un senior a rotazione, solo nelle settimane pari (quelle col turno da 3) e solo se fin lì la settimana ha speso meno di 0,5 milioni di token: compito finto marcato SONDA, nessun invio, file in consegne/personale/sonde/, referto in consegne/personale/AAAA-MM-GG-prova-<senior>.md. Se salta, scrivilo nella pagella;
   d. i verdetti nuovi di Nicola della settimana (DECISIONI.md, LEZIONI-CHAT.md) in fondo al log di MyCity-Vault/07-Agenti/TASTE-FILE-NICOLA.md, solo citazioni vere con la fonte;
   e. la panchina in MyCity-Vault/90-Memoria-AI/panchina-senior.json: le voci scadute si rivedono, e ogni cambio si dice a Nicola.
9. `node cervello/pota-quaderno.mjs --grandi --scrivi`.
10. Controlli: `node --test cervello/test/pagella-squadra.test.mjs cervello/test/pota-quaderno.test.mjs cervello/test/motori-fermi-e-panchina.test.mjs cervello/test/chi-va-in-turno.test.mjs`, `node cervello/agent-registry-check.mjs`, `node cervello/coerenza-fatti.mjs`. Se uno è rosso per colpa di questo turno, sistemalo; se era già rosso, dillo.
11. Fai commit e push del tuo ramo, e apri una richiesta di unione verso main intitolata «La settimana del capo del personale del AAAA-MM-GG». Nella descrizione, e nel tuo ultimo messaggio, scrivi a Nicola come vuole cervello/scrittura-umana.md: apri con «Il punto adesso» (Fatto · In corso · Tocca a te · Quando vuoi, senza icone), poi «Cosa non ho verificato». Metti i numeri della pagella prima e dopo: senior che hanno lavorato nel mese, motori di soldi fermi, quota dell'AD, scarto dei voti. Aggiungi i token spesi.

REGOLE CHE NON SI PIEGANO
- Rosso vuol dire che non lo fai: soldi veri, messaggi a clienti o negozi veri, deploy, prezzi, dati cancellati. Si prepara e si accoda.
- Non si cancella mai niente: si archivia.
- Nessun numero inventato: ogni numero ha la sua fonte, e se un dato manca si scrive che manca.
- Non scrivere in nessun testo l'indirizzo email di Nicola né altri dati personali.
```
