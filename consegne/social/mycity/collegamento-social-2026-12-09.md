---
data: 2026-12-09 03:58
tipo: consegna
reparto: builder-automazioni
carte: "#333, #334"
---

# Collegare Instagram, Facebook e TikTok di MyCity per pubblicare

## In parole semplici
Nicola ha scritto «devo collegare i miei account ig, fb e tt per pubblicare su di essi». Il pubblicatore automatico è il flusso di n8n che fa uscire i post da solo. Per Instagram e Facebook c'è già, e la sua chiave ha già tutti i permessi per pubblicare: deve solo ricevere la pagina e l'Instagram di MyCity. Per TikTok non esiste ancora niente, e la strada ufficiale è difficile.

## Cosa cambia per te
Per esempio: il carosello di mercoledì 16 dicembre alle 13:00 esce da solo su Instagram e Facebook. Esce anche se in quel momento stai consegnando. Per TikTok, con la strada consigliata, all'ora giusta ti arriva su Telegram il video col testo da incollare, e pubblichi tu in circa 30 secondi.

## Cosa devi fare
**Instagram e Facebook (carta 333)**, circa dieci minuti dal computer:
- Primo: nell'app Instagram di mycity.pc: Impostazioni, «Tipo di account e strumenti», passa ad account professionale di tipo «Azienda». Poi collegalo alla pagina Facebook «mycity».
- Secondo: in Meta Business Suite, Impostazioni, aggiungi al portafoglio la pagina «mycity» dalla voce Account, Pagine. Poi aggiungi l'Instagram mycity.pc dalla voce Account, Account Instagram.
- Terzo: sempre lì, in Utenti di sistema: apri quello che usi per Tropico Latino, premi «Assegna risorse» e dagli pagina e Instagram di MyCity col controllo completo.
- Quarto: scrivi «ok 333».

**TikTok (carta 334)**, una parola: «ok 334» oppure «334 esterno».

## Cosa non ho verificato
- Il portafoglio di Nicola su Meta non lo vedo da qui.
- Il collegamento ufficiale di TikTok non l'ho provato.
- Non so se il caricamento come bozza nella casella TikTok chieda lo stesso esame: la documentazione trovata non lo dice.
- I prezzi dei programmi esterni non li ho confrontati.

## Le tre strade per TikTok
- **Promemoria su Telegram (consigliata).** All'ora del calendario arriva il video col testo e gli hashtag, e Nicola pubblica dall'app. Non costa niente e si costruisce sul calendario che c'è già. Tiene anche il paletto dell'anteprima da approvare.
- **Programma esterno già approvato da TikTok.** Pubblica da solo all'ora giusta, e di solito si paga un abbonamento al mese. È una spesa, quindi resta rossa: serve il confronto dei prezzi e la firma di Nicola.
- **Collegamento ufficiale costruito da noi.** Serve un'app per sviluppatori TikTok e poi il suo esame. Finché l'esame non passa, i video escono visibili solo al proprietario. In più l'esame vuole app per un pubblico ampio, non per uso interno. Sono settimane di attesa con un esito incerto.

---
**Dettagli tecnici**
- Controlli in sola lettura col flusso n8n «AD · Calendario e Meta (a mano)» (`RDGPzvnlUxfLMwcI`), il 2026-12-09 alle 03:55-03:57:
  - esecuzione 16815, `GET me/accounts`: solo «Tropico Latino » (1446916511839443, IG tropico.latino92) ed «El Tropico Latino» (139596506086480, IG eltropicolatino). Uguale ai controlli dell'8/12 alle 13:00 e alle 15:49 (esecuzione 16343);
  - esecuzione 16816, `GET me/permissions`, concessi: `pages_show_list`, `ads_read`, `business_management`, `instagram_basic`, `instagram_manage_comments`, `instagram_manage_insights`, `instagram_content_publish`, `pages_read_engagement`, `pages_manage_metadata`, `pages_read_user_content`, `pages_manage_posts`, `pages_manage_engagement`, `public_profile`. **Manca `ads_management`**: per la pubblicità (carta 296) la chiave va rigenerata.
- Un utente di sistema vede le risorse nuove con la stessa chiave appena gli vengono assegnate, se i permessi ci sono già. Al «ok 333» lo confermo con `me/accounts`.
- Dopo il «ok 333»: si prendono `fb_page_id` e `ig_user_id` da `me/accounts` e si attiva MyCity nella scheda Clienti col flusso «10 · Attiva cliente». Poi il flusso «01 · Pubblica contenuti (Instagram + Facebook)» (`HP8njF4fXq3aTXDa`) legge il foglio «Social Clienti» e pubblica le righe con stato approvato e `data_ora`. La prima storia di prova è una pubblicazione vera: vale con la carta 332.
- La scheda Clienti ha 16 righe e nessuna è di MyCity (controllo dell'8/12).
- Le storie pubblicate dall'API non hanno l'adesivo link: resta la freccia verso «Invia messaggio».
- Credenziali n8n al 2026-12-09 03:55: 15, nessuna TikTok.
- TikTok Content Posting API: i client non verificati pubblicano solo con visibilità `SELF_ONLY`, al massimo 5 utenti in 24 ore; la verifica chiede app per un pubblico ampio. Il token utente scade ogni 24 ore e l'autorizzazione usa `client_key` al posto di `client_id`, quindi la credenziale OAuth2 generica di n8n andrebbe adattata. Fonti: https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post · https://developers.tiktok.com/docs/en/content-posting-api-get-started · https://developers.tiktok.com/docs/en/content-sharing-guidelines
- Account: Instagram mycity.pc, TikTok @mycity054, pagina Facebook «mycity» (fatto `social.profili-mycity`).
