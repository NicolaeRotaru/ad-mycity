---
data: 2026-12-11 20:55
tipo: istruzioni-routine
per: Nicola
sostituisce: consegne/ad/2026-12-10-istruzioni-routine-compiti-ufficio.md
testo: consegne/ad/2026-12-11-testo-da-incollare-nella-routine.txt
---

# Il testo nuovo della routine «Compiti dell'Ufficio», con l'ingresso unico

## In parole semplici
Questo documento ti dà il testo nuovo da incollare nella routine dell'Ufficio, e ti spiega perché.
La routine dell'Ufficio è il Claude che parte da solo quando rispondi a una card o scrivi un compito nel Pannello.
Ieri le avevamo insegnato una cosa: quando cambi un fatto, lo scrive nel registro e sveglia i senior che c'entrano, fino a 8.
Oggi le insegniamo due cose in più.
La prima: chi ha un legame vero col dato si sveglia sempre, senza tetto. Il legame vero è il responsabile del fatto, o chi ha una card o un lavoro aperto su quell'argomento.
La seconda: anche un cambiamento che non è un fatto del registro fa svegliare i senior. Per esempio scrivi «il flusso dei numeri del mattino è rotto»: la routine apre il giro anche per quello.
In più, ora sa leggere i compiti che le manda da sola la sveglia dei senior, e segue i passi scritti dentro.

## Cosa cambia per te
Rispondi alle card come prima. Per esempio: «Caffè di Piacenza è una prova».
Se tre senior hanno una card su Caffè di Piacenza, si svegliano tutti e tre, anche se fossero già otto gli altri.
Il tetto di 8 resta solo per chi è pescato perché la parola compare nei suoi appunti: oltre quegli 8, la routine te lo chiede.
Se i senior da svegliare sono più di 12, li sveglia a gruppi di 12, uno dopo l'altro.

## Cosa devi fare
Aggiornato il 2026-12-11 alle 23:58: la routine passa su questo account, e il testo non lo incolli più tu.
Stasera, poco prima di mezzanotte, hai chiesto di spostare la routine dell'Ufficio dall'altro account a questo.
La routine nuova c'è già: «Compiti dell'Ufficio · dal flusso 90b». L'ho creata io, quindi d'ora in poi le sue istruzioni le aggiorno io.
Oggi porta il testo del ramo principale. Dopo l'unione di questo lavoro le metto io il testo nuovo.
Tu fai solo due cose sulla sua pagina: aggiungi il connettore Supabase e crei la chiave. I passi sono nella chat.
Poi io cambio il flusso 90b di n8n, e tu fai una prova dall'Ufficio.

## Cosa non ho verificato
Non ho fatto una corsa vera della routine con questo testo: l'ho provato solo con i programmi che usa, su una copia.
Un giro con molti senior costa: ogni senior in più costa circa 45-72 mila token, e con il legame vero non c'è più un tetto fisso.
La routine ha 30 minuti in tutto. Con un compito lungo e tanti senior, il giro può restare a metà: in quel caso lo mette da parte con un comando apposta, che non cancella mai il giro di un'altra sveglia. Lo dice negli avvisi, e la PR resta rossa finché una sessione dell'AD non sveglia chi manca.

---

## Dettagli tecnici
- Il testo nasce da quello del 10/12 (`consegne/ad/2026-12-10-istruzioni-routine-compiti-ufficio.md`, il riquadro con la regola 11). Cambiano quattro punti:
  - regola 11, titolo: «o qualcosa di MyCity»; punto c: legame vero senza limite, tetto di 8 solo per i facoltativi, ondate di 12;
  - regola 11, punto f nuovo: il cambiamento che non è un fatto, con `node cervello/notizia.mjs piano --evento /tmp/evento.json`. Il file si scrive con lo strumento Write, perché dentro ci sono testi che vengono dai dati;
  - regola 11, punto d: le risposte si scrivono con lo strumento Write; chi non è responsabile si chiude con `--mancati`; il giro a metà si mette da parte con `node cervello/notizia.mjs sospendi` (nome `n-<impronta>`, non sovrascrive: collaudo dell'11/12);
  - regola 12 nuova: il compito della sveglia dei senior (`fonte: "sveglia"`, prima riga messa dal flusso 28) si esegue coi passi di `ISTRUZIONI_SVEGLIA` in `pannello/src/lib/ufficio/sveglia.ts`.
- La regola sul tetto viene dal fatto `squadra.tetto-notizia`, cambiato l'11/12 alle 20:33: il testo contiene «senza limite» e «fino a 8 senior». `notizia.mjs` sceglie la regola dal testo del fatto (`regolaDalTesto`) e misura ogni giro con la regola del suo giorno (`regolaAllOra`).
- La routine è `trig_016FFtDEh6cMcX2KsSFm7fmJ`; da una sessione `get_trigger` risponde «not found» e `update_trigger` è riservato a chi l'ha creata.
- Il lavoro che rende vero questo testo: PR di ad-mycity e di N8N dell'11/12 sul ramo `claude/adoring-carson-1mads0` (piano in `consegne/automazioni/2026-12-11-ingresso-unico/PIANO.md`).
