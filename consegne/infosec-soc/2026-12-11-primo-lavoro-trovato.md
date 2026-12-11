---
data: 2026-12-11 17:19
chi: infosec-soc
---

# Primo lavoro trovato: la copia del database non è mai stata riprovata

## In parole semplici
Il sito fa una copia di sicurezza del database. Nessuno ha mai provato a rimetterla in piedi.
Una copia mai riprovata è una speranza, non una copia.
Se un giorno i dati si rompono, oggi non sappiamo quanti ordini perderemmo né in quante ore torniamo online.

## Il lavoro trovato (con la prova)
1. **Tre righe del piano di ripristino sono ancora vuote.** File del sito `docs/backup-restore.md`, righe 22-24: piano attivo, ripristino al minuto, quante copie giornaliere. Tutte e tre dicono «da verificare».
2. **Il vault dice una cosa diversa.** `MyCity-Vault/90-Memoria-AI/STATO.md` riga 537: «Col piano Pro, Supabase fa una copia del database al giorno e la tiene sette giorni». Due fonti, due versioni: una delle due è vecchia.
3. **La carta per chiuderle esiste da tempo.** `STATO.md` riga 1707: a Nicola è stato chiesto di aprire Supabase, Backups, e scrivere cosa c'è. Sono cinque minuti. Le righe 22-24 dicono che non è ancora successo.
4. **La prova di ripristino non è mai partita con chiavi vere.** `docs/backup-restore.md` riga 231: «Non è mai stato provato con chiavi». Cioè: la procedura c'è, il collaudo no.

Il mio numero è «incidenti di sicurezza risolti e tempo per risolverli». Senza un ripristino provato, il tempo per risolvere un guasto ai dati è sconosciuto. Non è lento: è senza misura.

Le cinque domande, dette onestamente: questo lavoro non fa incassare niente in più a un negozio. Protegge quello che già incassa, cioè gli ordini di Pane Quotidiano. Non aggiunge fatica a negozi o cittadini e non rompe nessun paletto. È un lavoro di difesa, non di crescita.

## Cosa ho già fatto
- Ho letto il piano di ripristino e confrontato le sue righe con STATO.md (sopra, con le righe).
- Ho controllato il freno anti-abuso: Upstash è collegato in produzione dal 6/11 (`LAVORO-APERTO.md` riga 255). Il codice a 6 cifre del preventivo ha un tetto di 10 tentativi ogni 15 minuti per link (`app/api/preventivo/[codice]/accetta/route.ts` righe 102-104). Lì non c'è lavoro da fare.
- Ho guardato il controllo degli allarmi (`app/api/cron/operational-alerts/route.ts`). Le 15 righe che parlano di accesso o di freno riguardano il segreto del controllo stesso e Upstash. Nessuna conta gli accessi falliti al sito.

## Cosa serve da Nicola
**Titolo:** Guarda in Supabase che copie del database abbiamo, e scrivimelo
- Dove: Supabase, poi Database, poi Backups. Più Billing per il piano.
- Cosa scrivere: il piano, se c'è il ripristino al minuto, quante copie giornaliere ci sono e la data dell'ultima.
- **Cosa cambia:** le tre righe vuote del piano di ripristino diventano vere, e sappiamo quanti ordini rischiamo in un guasto.
- **Se va bene:** preparo la prova di ripristino su un progetto Supabase di prova, separato da quello vero. Misuro in quanti minuti torna tutto. Quella prova è gialla: tocca un servizio vero, quindi parte solo col tuo via.

## Secondo lavoro, solo segnalato
Nessun allarme conta gli accessi falliti al sito. Se qualcuno prova cento password sull'account di un negozio, lo scopriremmo dal danno, non da un avviso. Questa è un'ipotesi: i log di accesso di Supabase non li ho, e non ho verificato se Supabase blocca da solo. La domanda per misurarla, da fare in sola lettura sul registro di accesso di Supabase:
`SELECT date_trunc('hour', created_at) h, count(*) FROM auth.audit_log_entries WHERE payload->>'action' = 'login' AND created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 20;`
(ipotesi: il nome dell'azione per un accesso fallito va controllato sul database vero).

## Cosa non ho verificato
- Non ho aperto Supabase: non so quale piano è attivo oggi. STATO riga 537 dice Pro; il piano di ripristino dice «da verificare».
- Non ho letto tutto `docs/backup-restore.md`: solo le righe trovate con una ricerca mirata.
- Non so se la copia notturna su GitHub Actions (riga 34) gira davvero ogni notte: non ho i log.
- Sugli accessi falliti non ho nessun numero: è un'ipotesi da misurare.

---
Dettagli tecnici: fonti `mycity/docs/backup-restore.md:22-24,34,231` · `MyCity-Vault/90-Memoria-AI/STATO.md:537,1707` · `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:255` · `mycity/app/api/preventivo/[codice]/accetta/route.ts:102-104` · `mycity/app/api/cron/operational-alerts/route.ts`.
