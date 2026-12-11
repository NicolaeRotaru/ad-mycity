---
data: 2026-12-11 17:28
chi: rspp
---

# Il primo lavoro dell'RSPP: chi soccorre il fattorino, quando il fattorino è Nicola

## In parole semplici

Al lancio l'unico fattorino di MyCity è Nicola, in bici, fino a 5 km dal negozio.
Il pulsante SOS del fattorino fa due cose: apre il telefono col 112 e avvisa gli amministratori di MyCity.
L'amministratore di MyCity è uno solo, e con ogni probabilità è Nicola stesso (ipotesi, vedi in fondo).
Quindi l'avviso arriva sul telefono di chi è appena caduto.
Se Nicola cade da solo e non riesce a premere «chiama», oggi nessun'altra persona lo sa.
In dicembre il rischio è più alto: 3 fasce di consegna su 7 cadono quasi tutte dopo il tramonto, che a Piacenza è verso le 16:40.

Detto in altre parole: il soccorso nel sito esiste, ma oggi passa da una persona sola, ed è la stessa che pedala.

## Il lavoro trovato

**Mettere una seconda persona nel giro di sera, prima della prossima consegna.**
Il rischio ha un nome preciso: «lavoratore isolato». È chi lavora da solo, senza nessuno che si accorge se non torna.

Le prove, una per riga:

1. **Il fattorino è uno solo.** Il fatto `consegna.veloce-per-fattorino` dice: «Al lancio il fattorino è solo Nicola». Il mezzo è la bici, fino a 5 km: fatto `logistica.bici-consegna`. Fonte: `registro-fatti.json`.
2. **L'SOS avvisa solo gli amministratori.** Nel sito: `components/rider/SOSButton.tsx:23-26` (prima il 112, poi l'avviso) e `app/api/rider/sos/avvisa/route.ts:14-17` (push «a ogni amministratore»).
3. **Gli amministratori sono 1.** Il giro del 16/11 conta 8 profili, fra cui «1 amministratore» (`STATO.md:1218`). Che sia Nicola è un'ipotesi.
4. **Nel sito non esiste un contatto di emergenza del fattorino.** Ho cercato `emergency_contact` e `contatto_emergenza` nel codice e nelle migrazioni: 0 risultati.
5. **Il 112 va premuto a mano.** L'SOS apre il tastierino col 112 già scritto, ma non chiama: `SOSButton.tsx:164`. Chi ha perso i sensi non lo preme.
6. **Il buio.** Le fasce sono in `lib/fasce-orarie.ts:27-33`. In dicembre il sole tramonta verso le 16:40 e sorge verso le 7:53. Le fasce 16:30–18:00, 18:00–19:30 e 19:30–21:00 sono quasi tutte al buio: 3 su 7. La 7:30–9:00 parte circa 20 minuti prima dell'alba.

**Perché adesso.** Oggi il rischio è basso, perché le consegne sono quasi zero: 2 ordini in tutta la storia del sito, l'ultimo il 13/11 (`STATO.md:1214`).
Ma la misura costa zero euro. Va messa prima della prima consegna di sera, non dopo la prima caduta.

**Le cinque domande, con onestà.**
① Abitudine: ne cambia una sola, di Nicola. Prima del giro di sera manda la posizione a una persona.
② Negozio: Pane Quotidiano non incassa di più. Ma se l'unico fattorino si fa male, tutte le consegne si fermano per settimane.
③ Paletti: nessuno rotto. Zero costi per il negozio, nessuna app nuova: si usa WhatsApp, che Nicola ha già.
④ Fatica: due minuti prima del giro, un messaggio alla fine.
⑤ Cassa: questo lavoro non porta soldi in 2-4 settimane. Protegge l'unica cosa che oggi fa arrivare le consegne, cioè Nicola in bici. È protezione, non crescita: lo dichiaro.

## Cosa ho già fatto

Ho scritto il protocollo del giro di sera, pronto da usare.
L'ordine delle misure è quello di legge (art. 15 del D.Lgs 81/08): prima l'organizzazione, poi il mezzo, per ultimo quello che si indossa.

**Protocollo del giro di sera — per chi consegna da solo**

1. **La seconda persona.** Prima di una fascia dopo le 16:30 o prima delle 8:00, condividi la posizione dal vivo con una persona scelta. Su WhatsApp: Allega → Posizione → «Condividi posizione in tempo reale», per la durata del giro.
2. **Il messaggio di rientro.** A fine giro scrivi «rientrato». Se non arriva entro 30 minuti dalla fine della fascia, la persona ti chiama. Se non rispondi, apre la tua posizione e chiama lei il 112.
3. **La bici, ogni sera.** Luce bianca davanti e rossa dietro, accese e cariche. Catadiottri al loro posto. Freni provati. Un minuto prima di partire.
4. **Il giubbotto che riflette la luce.** Fuori dal centro abitato, da mezz'ora dopo il tramonto, è obbligatorio per il Codice della Strada (art. 182, comma 9-bis). In città è solo consigliato: usalo sempre lo stesso.
5. **Il casco.** Per un adulto in bici non è obbligatorio (da riconfermare). Lo consiglio sempre: la testa è la parte che non si ripara.
6. **Ghiaccio e nebbia.** Strada ghiacciata, o nebbia che non fa vedere a 50 metri: niente bici. Chiami il cliente e sposti la consegna alla fascia dopo o al giorno dopo. *È una proposta: la soglia definitiva si fissa una volta sola con dispatch e rider-fleet.*
7. **Se cadi.** Prima il 112, poi il pulsante SOS, poi la persona scelta. Il ripasso: se sei in pericolo, la consegna aspetta.

**Il limite di questo documento.** È una bozza di prevenzione, non una valutazione dei rischi firmata.
Finché consegna il titolare da solo, la legge sulla sicurezza si applica in forma ridotta.
Quando consegnerà un familiare o un fattorino esterno, la valutazione la firma un RSPP abilitato in carne e ossa.

## Cosa serve da Nicola

**Scegli la persona che riceve la tua posizione quando consegni di sera.**
Cosa cambia: dalla prima consegna serale, se cadi da solo in bici, qualcuno se ne accorge entro mezz'ora dalla fine della fascia. Oggi non se ne accorge nessuno.
Se va bene: le spieghi le due regole, posizione dal vivo e «rientrato» entro 30 minuti. Da quel giorno il protocollo vale.

**Aggiungi nel sito un contatto di emergenza del fattorino, che riceve anche lui l'SOS.** (Non urgente.)
Cosa cambia: l'SOS arriva anche a una persona fuori da MyCity, non solo agli amministratori. Il buco si chiude nel sistema, non solo nell'abitudine di Nicola.
Se va bene: il reparto tecnico la prepara su un ramo, il collaudo la prova, tu la unisci. È una modifica al codice: giallo, parte solo col tuo sì.

**Un secondo lavoro, solo segnalato.** Quando arriverà l'azienda di consegne partner (fatto `strategia.zero-dipendenti`), MyCity sarà il committente.
La legge chiede al committente di controllare che il partner sia in regola, e di scambiarsi le informazioni sui rischi (art. 26 del D.Lgs 81/08).
Preparerò la lista dei documenti da chiedere quando il partner avrà un nome. Oggi il nome non c'è.

## Cosa non ho verificato

- **Che l'unico amministratore sia Nicola.** È un'ipotesi. Lo direbbe questa lettura, senza nomi: `SELECT id, role, created_at FROM profiles WHERE role = 'admin';`
- **I fattorini di oggi.** L'ultimo dato è «0 approvati su 1», del 26/11 (`LAVORO-APERTO.md:166`). Lettura: `SELECT count(*) FILTER (WHERE is_approved), count(*) FROM profiles WHERE role = 'rider';`
- **Se il push degli SOS è acceso sul sito vero.** Se è spento, l'SOS resta solo nel pannello (`route.ts:31-33`). Non ho le chiavi per vederlo.
- **Se ci sono già stati SOS.** Lettura: `SELECT count(*), max(created_at) FROM rider_sos_events;`. Non ho il database.
- **Le norme.** Ho riletto oggi solo l'art. 182 comma 9-bis. Il resto lo cito a memoria e va riconfermato da un RSPP abilitato: luci della bici (artt. 68 e 152 del Codice della Strada), casco, art. 21 del D.Lgs 81/08 per titolari e familiari, art. 47-septies del D.Lgs 81/2015 per i fattorini via app.
- **Alba e tramonto** vengono da siti di meteo, non da una fonte ufficiale: possono sbagliare di 1-2 minuti.

Di quanto fidarsi: 85% che oggi l'SOS avvisi solo chi è già in bici (manca la conferma sull'amministratore). 95% sul buio delle fasce in dicembre.

---

## Dettagli tecnici

- Fasce: `/home/user/mycity/lib/fasce-orarie.ts:27-33` (sette fasce, 7:30–21:00).
- SOS lato telefono: `/home/user/mycity/components/rider/SOSButton.tsx:16`, `:23-26`, `:157-173`.
- SOS lato server: `/home/user/mycity/app/api/rider/sos/avvisa/route.ts:14-17` (push agli admin), `:28` (solo rider approvati), `:31-33` (push non configurato → solo pannello).
- Pannello admin degli SOS: `/home/user/mycity/app/admin/sos/page.tsx`.
- Pagina aiuto del fattorino (112, INAIL prima della prima consegna): `/home/user/mycity/app/rider/help/page.tsx:83-90`, `:150-162`.
- Fatti: `consegna.veloce-per-fattorino`, `logistica.bici-consegna`, `logistica.fattorino-esterno`, `consegna.capienza`, `strategia.zero-dipendenti` in `MyCity-Vault/90-Memoria-AI/registro-fatti.json`.
- Fonti web: [art. 182 CdS, Brocardi](https://brocardi.it/codice-della-strada/titolo-v/art182.html) · [art. 182 CdS, ACI](https://aci.gov.it/codice-della-strada/art-182/) · [alba e tramonto a Piacenza in dicembre, dove-e-quando](https://www.dove-e-quando.it/when/europa/italia/piacenza/mese/dicembre/) · [sunrise-sunset Piacenza](https://sunrise-sunset.org/it/piacenza).
