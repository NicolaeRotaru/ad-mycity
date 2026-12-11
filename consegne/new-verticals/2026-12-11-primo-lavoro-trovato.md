---
data: 2026-12-11 17:25
chi: new-verticals
colore: verde (il dossier) · giallo (le due scelte per Nicola)
---

# Il fresco da frigo: prepararlo prima che entri la prima macelleria

## In parole semplici

Il 7/12 Nicola ha deciso che per ora entrano solo negozi di alimentari.
Dentro ci sono anche macellerie, salumerie e pescherie.
Oggi su MyCity vende un solo negozio vero, Pane Quotidiano: pane, verdura, alimentari e cura della persona.
Carne, salumi affettati e pesce non li ha mai consegnati nessuno.
Quindi il «fresco da frigo» è un mestiere nuovo per MyCity, non un'aggiunta al catalogo.
Ha un vincolo che il pane non ha: deve arrivare freddo.
Il sito oggi sa riconoscere un prodotto da frigo, ma lo usa solo per i resi, non per la consegna.
Il mio lavoro: un piano piccolo per accendere il frigo con un solo negozio, prima di aprirlo a tutti.

Detto in un altro modo: prima di mettere online la prima macelleria, decidiamo come arriva fredda la carne e quando diciamo «funziona».

## Il lavoro trovato

**Il fatto che lo apre.** Nicola, 7/12/2026: «Al momento inseriamo dentro solo alimentari». L'AD lo ha letto includendo macellerie e pescherie.
Fonte: `MyCity-Vault/90-Memoria-AI/DECISIONI.md:1078-1080` e il fatto `negozi.ingresso` in `registro-fatti.json:1496`.

**I negozi da frigo sono già in fila.** Fra i 30 alimentari analizzati il 7/12, 6 sono «solidi». Due sono da frigo: Il Salumaio Valla e Macelleria Callegari.
Fonte: `MyCity-Vault/90-Memoria-AI/LAVORO-APERTO.md:53`.

**Come si consegna oggi.** In bici, fino a 5 km dal negozio (`logistica.bici-consegna`, registro-fatti riga 1226).
Il cliente sceglie una fascia di 3 ore, per esempio 15:00-18:00, oppure la veloce da 30-60 minuti (`consegna.fascia-fino-a-60-minuti`, riga 683; `consegna.promessa`, riga 709).
Tre ore in bici con un chilo di macinato sono il punto debole.

**Cosa sa il sito del freddo.** Tre cose, controllate nel codice:
1. Il sito riconosce un prodotto da frigo. Guarda la categoria e il campo «Conservazione: Frigorifero» che compila il negozio (`lib/ordini/recesso-per-categoria.ts`, righe 18 e 29-51).
2. Quel riconoscimento serve solo a togliere il diritto di ripensamento sui resi (`app/api/returns/create/route.ts:24` e `:109`). Non arriva alla consegna.
3. L'attestato HACCP del fattorino è facoltativo: «Solo patente e polizza fermano le consegne» (`app/rider/profile/page.tsx:217`; `app/rider/onboarding/page.tsx:38`). La colonna dell'attestato non la legge nessun file `.ts` di `lib/` o `app/` fuori da profilo, iscrizione, documenti e privacy.

**Una contraddizione da sciogliere.** Il documento del perché di MyCity dice due volte «pescherie in fase 2» (`CONTESTO_BUSINESS.md:119` e `:171`). Il fatto del 7/12 invece le mette dentro (`registro-fatti.json:1496`). Il pesce è il prodotto più delicato col caldo. Va deciso prima di chiamare una pescheria.

**Le cinque domande, passate una per una.**
1. Abitudine: il cittadino compra il salame dalla sua bottega di fiducia, senza andarci.
2. Negozio: la salumeria incassa il primo mese con taglieri e cesti di Natale, la macelleria con gli ordini prenotati. Il calendario di settembre lo prevedeva già: «pre-ordini (macellerie)» (`CONTESTO_BUSINESS.md:114`).
3. Paletti: nessuno rotto. Il cliente resta del negozio e si lavora con quello che c'è.
4. Fatica: una borsa termica per chi consegna; al negozio niente in più.
5. Cassa: il primo ordine si vede appena il negozio è online, dentro 2-4 settimane.

## Cosa ho già fatto

Ho scritto il piano piccolo, la «verticale minima». È una proposta, non è partito niente.

**Il negozio-ancora: prima la salumeria, poi la macelleria, il pesce per ultimo.**
- Primo: Il Salumaio Valla. Salumi stagionati e formaggi stanno meglio fuori frigo della carne cruda. In più a dicembre un tagliere o un cesto è un regalo. Quindi un solo negozio apre due cose insieme: fresco e regali di Natale, restando dentro gli alimentari. Che faccia cesti è un'ipotesi: va chiesto alla visita.
- Secondo, solo dopo il «sì» del primo: Macelleria Callegari, partendo dagli ordini prenotati.
- Pescherie: ferme finché Nicola non scioglie la contraddizione qui sopra.

**Le regole della consegna da frigo, per il primo mese.** Sono tre, tutte a mano, senza toccare il sito:
1. Ogni consegna con un prodotto da frigo parte in borsa termica con un siberino.
2. Il negozio prepara il pacco solo quando parte la bici, non a inizio fascia.
3. Si consegna dentro 5 km, come oggi; niente eccezioni sul raggio.

**Quando diciamo «funziona».** Lo fisso adesso, prima di partire, così non si cambia dopo. In 4 settimane dal primo giorno online della salumeria:
- **Avanti** con la macelleria se ci sono almeno 8 ordini con prodotti da frigo, almeno 3 clienti che riordinano e zero reclami per merce calda o rovinata.
- **Fermo e rivedo** se gli ordini sono meno di 8 su 4 settimane, oppure se arriva anche un solo reclamo per il freddo.
Le soglie 8 e 3 sono una mia proposta, non un dato. Le deve guardare il senior della finanza sullo scontrino tipico, che oggi non conosco.

## Cosa serve da Nicola

Due scelte, tutte e due gialle. Nessuna è partita.

**1. Decidi se le pescherie entrano adesso o dopo l'estate.**
- Cosa cambia: oggi due documenti dicono due cose diverse. Se scegli «dopo», il fatto del 7/12 si corregge e la squadra non chiama nessuna pescheria. Se scegli «adesso», si toglie «fase 2» dal documento del perché.
- Se va bene: la mia raccomandazione è «dopo». Prima vediamo se salumi e carne arrivano freddi con la bici.

**2. Fai controllare le regole del freddo prima di mettere online Il Salumaio Valla.**
- Cosa cambia: la consulente legale e il senior della sicurezza alimentare dicono se la borsa termica basta per una consegna fino a 3 ore. Dicono anche se l'attestato HACCP del fattorino deve diventare obbligatorio per gli ordini da frigo. Nessun negozio da frigo va online prima della loro risposta.
- Se va bene: la salumeria entra con le tre regole qui sopra. Il conteggio delle 4 settimane parte dal suo primo giorno online.

## Cosa non ho verificato

- Non ho il database. Non so quanti prodotti da frigo sono già online, né lo scontrino medio. Sotto c'è la ricerca che servirebbe: è un'ipotesi da far girare.
- Non so se Il Salumaio Valla e Macelleria Callegari vogliono entrare. «Solidi» è il giudizio dell'analisi del 7/12, non un loro sì.
- Non so quanto dura davvero una consegna in bici oggi. Le 3 ore sono la fascia più larga, non il tempo reale.
- Le norme sul trasporto degli alimenti freddi a casa del cliente non le ho lette. Il giudizio spetta alla consulente legale e a un professionista vero.
- Ho cercato la colonna dell'attestato HACCP solo nei file `.ts`, non nei `.tsx`, fuori dalle pagine del fattorino. Non ho aperto il codice che assegna le consegne.
- Il foglio degli obiettivi della squadra è fermo dal 1/9: il mio obiettivo «1 verticale analizzata» potrebbe non valere più.

---

**Dettagli tecnici**

Ricerca da far girare (ipotesi: i nomi `products`, `categories`, `attributes`, `category_id` vengono dal tipo `CategoriaPerIlRecesso` e da `segnaIDeperibili` in `lib/ordini/recesso-per-categoria.ts`; la cartella `supabase/migrations` non c'è nella copia locale):

```sql
-- Quanti prodotti online oggi il negozio ha segnato «da frigo», per categoria
SELECT c.slug, count(*) AS prodotti_da_frigo
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.attributes::text ILIKE '%frigo%'
GROUP BY c.slug
ORDER BY prodotti_da_frigo DESC;
```

Prove nel codice del sito (`/home/user/mycity`):
- `lib/ordini/recesso-per-categoria.ts:18` — `CATEGORIE_DEPERIBILI`; righe 45-51 — `DICE_FRIGO` e `daFrigorifero`.
- `app/api/returns/create/route.ts:24`, `:109` — unico uso letto qui di `segnaIDeperibili`.
- `app/rider/profile/page.tsx:217` — «Solo patente e polizza fermano le consegne (migrazione 270); l'HACCP è facoltativo».
- `app/rider/onboarding/page.tsx:38` — attestato HACCP «Solo se consegnerai alimenti».

Prove nel vault: `DECISIONI.md:1078-1080`; `registro-fatti.json` righe 683, 709, 1226, 1496; `LAVORO-APERTO.md:53`; `CONTESTO_BUSINESS.md:114`, `:119`, `:171`.

Chi rivede: finanza (soglie 8 e 3, scontrino tipico) · legale-privacy e food-safety (freddo, attestato) · rider-fleet (borsa termica) · poi onboarding-negozi per la visita alla salumeria.
