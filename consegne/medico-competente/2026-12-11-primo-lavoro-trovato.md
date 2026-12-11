---
data: 2026-12-11 17:22
chi: medico-competente
tipo: primo-lavoro-trovato
colore: giallo
confidenza: 65%
---

# Oggi non c'è nessuna visita da fare. Il rischio è il giorno del primo fattorino esterno

**Riassunto in due righe.** Oggi nessuno deve fare visite mediche per MyCity: le persone da visitare sono zero. Il sito però può approvare un fattorino esterno senza nessun controllo di sicurezza, e da quel giorno la legge chiede a MyCity di occuparsene.

## In parole semplici

Di cosa parlo: le visite mediche per chi lavora, e quando la legge le chiede a MyCity. Servono a non mettere al lavoro una persona in un compito che le fa male.

- Oggi il mio numero, la quota di visite in regola, non si può calcolare. MyCity non ha dipendenti, e i fattorini approvati sono 0 su 1 iscritto.
- Il rischio arriva il giorno in cui si approva un fattorino esterno che consegna tramite il sito.
- Da quel giorno la legge sui rider chiede a MyCity di applicare le regole di sicurezza sul lavoro anche a lui, a spese di MyCity.
- Il sito oggi può approvarlo senza nessun controllo di sicurezza. Per chi va in bici bastano il documento e un selfie.

Un esempio concreto, inventato ma possibile. Trovi di persona un ragazzo in bici, che ha già documento e selfie sul profilo. Premi «approva». Lui prende un ordine come quello da 11,95 euro del 13/11 su Pane Quotidiano. Nessuno ha controllato l'assicurazione INAIL, cioè quella pubblica contro gli infortuni sul lavoro. Nessuno ha scritto i rischi del suo lavoro.


## Cosa cambia per te

Oggi niente. Cambia il giorno in cui vuoi approvare il primo fattorino esterno: prima servono tre carte, e il sito oggi non te le chiede.

## Cosa devi fare

Una decisione sola, quando vuoi, prima di approvare chiunque. La card con le tre carte da chiedere è in fondo, in «Cosa serve da Nicola».

## Cosa non ho verificato

- Non ho letto il testo ufficiale della legge. Due siti erano fuori dalla rete di questa sessione (brocardi.it e assolombarda.it). Ho usato il testo citato nei risultati di ricerca, aggiornato al 10/08/2025. Una pagina citava un «decreto rider 2026» che non ho potuto aprire: va controllato.
- Non ho un documento dei rischi. Non so se per il fattorino in bici servono le visite. La mia ipotesi: probabilmente no, ma lo decide quel documento. Fiducia: 55%.
- Non ho letto il database. Il numero «0 fattorini approvati su 1» viene da STATO.md, dall'ultimo giro letto. La domanda da far girare è in fondo: è un'ipotesi, i nomi delle colonne non li ho controllati.
- Non so quando arriva il primo fattorino esterno o il partner. Senza una data, non so quanto è urgente.
- Non ho trovato lavori di oggi dell'RSPP, il responsabile della sicurezza: la sua cartella delle consegne non esiste.

## Il lavoro trovato (con la prova)

**1. Le persone da sorvegliare oggi sono zero.**
- Nicola, 28/11 alle 12:20: MyCity non avrà mai dipendenti. Le consegne le farà un'azienda partner con i suoi rider (`MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:120`).
- Fattorini approvati: 0 su 1 iscritto (`MyCity-Vault/90-Memoria-AI/STATO.md:1219`).
- L'unico iscritto è sospeso e non ha nessun documento. La nota dice di non riattivarlo (`LAVORO-APERTO.md:256`).
- Oggi consegna Nicola. Un titolare che lavora da solo non ha l'obbligo delle visite per sé.

**2. La regola che scatta col primo fattorino esterno.**
- La legge sui rider (art. 47-septies, comma 3, del D.Lgs. 81/2015) dice questo. Chi usa una piattaforma per farsi consegnare da rider autonomi deve rispettare, «a propria cura e spese», il testo unico sulla sicurezza (D.Lgs. 81/2008).
- Cosa vuol dire in pratica: serve una valutazione dei rischi scritta per il fattorino (il DVR, il documento dei rischi). Servono informazione e formazione. Le visite servono solo se il DVR trova un rischio che le chiede.
- Esempi di rischi che chiedono visite: carichi pesanti portati spesso, lavoro di notte. Il rischio della strada da solo non le chiede. Questo è da confermare con l'RSPP sul DVR vero.
- La portata della regola è discussa. Un tribunale (Palermo) l'ha letta larga, una parte degli studiosi stretta. Per questo serve il parere dell'avvocato del lavoro, già previsto.

**3. Il sito approva un fattorino senza nessun controllo di sicurezza.**
- La pagina d'aiuto del fattorino promette: «Prima della prima consegna serve anche la copertura INAIL [...] senza, non si consegna» (`mycity: app/rider/help/page.tsx:86`).
- Il controllo che ferma l'approvazione chiede solo documento, selfie, patente e polizza RC (`mycity: lib/admin/regole-approvazione.ts:37-42`).
- Per la bici toglie anche patente e polizza: restano documento e selfie (`lib/admin/regole-approvazione.ts:58` e `:65-70`).
- La parola INAIL nel codice compare solo in due punti: la pagina d'aiuto e un commento. Nelle regole di approvazione e nelle migrazioni del database: 0 risultati (ricerca di oggi su `app/`, `lib/`, `supabase/migrations`).
- Una protezione c'è, ma è una regola scritta e non un controllo. Il reclutamento dal sito è chiuso «finché non c'è la posizione INAIL»: i fattorini si cercano di persona (`lib/fattorini-di-persona.ts:5-9`, decisione di Nicola del 26/10). Chi approva a mano, però, non viene fermato.
- Quindi la promessa «senza INAIL non si consegna» oggi non la fa rispettare il sito. Non c'è nemmeno un posto dove segnare «DVR fatto» o «formazione fatta».

**4. Le due strade, e cosa serve per ognuna.**

| Strada | Chi fa le visite | Cosa deve fare MyCity |
|---|---|---|
| Azienda partner coi suoi rider (la strada scelta il 28/11) | Il medico competente del partner | Prima di firmare, chiedere al partner tre cose scritte. Il suo DVR copre le consegne. Ha nominato un medico competente. I rider che consegnano per MyCity hanno la visita in regola, se il suo DVR la chiede. Chiedere solo il giudizio («idoneo sì o no»), mai documenti medici. |
| Un fattorino autonomo approvato sul sito (la strada che il codice segue ancora) | Un medico competente pagato da MyCity, se il DVR lo chiede | Prima del primo «sì»: DVR per il fattorino (lo scrive l'RSPP), INAIL attiva, formazione fatta. Poi, se il DVR lo chiede, la visita prima del primo turno. |

**Una regola di riservatezza per il futuro controllo nel sito.** Se un giorno il sito segna l'idoneità, salva solo due cose: «idoneo sì/no» e la data di scadenza. Mai il certificato, mai un referto, mai una diagnosi. Il dato medico è particolarmente protetto dalla legge sulla privacy (art. 9 GDPR) e resta al medico.

**Le cinque domande, con onestà.** Questo lavoro non porta cassa in 2-4 settimane. Non cambia abitudini e non aggiunge fatica a negozi o clienti. Non rompe nessun paletto. Serve a una cosa: il primo fattorino esterno non deve partire con un obbligo di legge scoperto. Per questo non propongo di costruire niente di nuovo. Propongo solo di far rispettare una promessa che il sito già fa.

## Cosa ho già fatto

- Ho contato le persone da sorvegliare: zero, con le fonti sopra.
- Ho controllato nel codice cosa serve per approvare un fattorino. Tutto in sola lettura.
- Ho riletto la regola dei rider su fonti web di oggi (in fondo).
- Ho letto il lavoro di oggi del consulente del lavoro. Lui ha trovato il problema della paga a consegna. Io non lo ripeto: il mio pezzo è la sicurezza e le visite.

## Cosa serve da Nicola

**Titolo: Decidi che nessun fattorino esterno si approva prima di DVR, INAIL e formazione**

- Cosa cambia: il fattorino iscritto, o il primo che arriva, resta fermo finché non ci sono tre cose. Il documento dei rischi scritto dall'RSPP, la posizione INAIL attiva, la formazione fatta. Se arriva il partner, gli si chiedono le tre carte scritte della tabella.
- Se va bene: l'RSPP scrive la parte del DVR sul fattorino in bici. Io preparo il piano delle visite solo se il DVR le chiede. Il reparto tecnico aggiunge «INAIL» e «DVR fatto» al controllo di approvazione, in un branch, con la tua firma.

È giallo, non rosso. Oggi non si spende niente e non si scrive a nessuno. Il costo di una visita vera arriva solo se il DVR la chiede: oggi non lo so.

---

## Dettagli tecnici

**Domanda per il database (ipotesi, non eseguita; nomi delle colonne da confermare sullo schema):**

```sql
-- Quanti fattorini ci sono, e in che stato. Sola lettura.
select role, status, count(*) as quanti
from profiles
where role = 'rider'
group by role, status;
```

**Ricerche nel codice di oggi (copia locale del sito, sola lettura):**
- `grep -rn -i inail app lib supabase/migrations` → 2 risultati: `app/rider/help/page.tsx:84-86`, `lib/fattorini-di-persona.ts:8` (commento).
- Approvazione: `app/api/admin/users/[id]/moderate/route.ts:10` usa `motivoPerNonApprovare` da `lib/admin/regole-approvazione.ts`, che controlla solo `kyc_id_doc_front_url`, `kyc_selfie_url`, `rider_license_url`, `rider_insurance_url` e le loro scadenze.

**Chi raccoglie:** PASSO-A @rspp (DVR del fattorino in bici) · @consulente-lavoro (inquadramento e INAIL) · @avvocato-lavoro (portata dell'art. 47-septies) · @dpo (cosa si salva dell'idoneità) · @tech (controllo di approvazione, solo con firma).

**Fonti web:**
- [Brocardi, art. 47-septies D.Lgs. 81/2015](https://brocardi.it/disciplina-organica-contratti-lavoro/capo-v-bis/art47septies.html) (letto solo l'estratto nella ricerca)
- [Labour Law Unibo, La tutela prevenzionistica dei riders](https://labourlaw.unibo.it/article/download/11260/11251/38058)
- [Ministero del Lavoro, lavoro tramite piattaforme digitali](https://www.lavoro.gov.it/temi-e-priorita/rapporti-di-lavoro-e-relazioni-industriali/focus-on/Disciplina-rapporto-lavoro/Pagine/Tutela-del-lavoro-tramite-piattaforme-digitali.aspx)
- [Assolombarda, decreto rider 2026](https://www.assolombarda.it/servizi/salute-e-sicurezza-sul-lavoro/documenti/decreto-rider-2026) (non aperto)

*Bozza organizzativa: visita, giudizio e firma spettano a un medico competente abilitato e iscritto all'elenco nazionale.*
