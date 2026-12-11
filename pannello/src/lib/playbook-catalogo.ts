// 🗡️ IL CATALOGO dei playbook dell'arsenale: dato puro, senza nessun import.
//
// Perché sta qui e non dentro `playbook.ts`: il catalogo è anche l'ANAGRAFE DEI NOMI. Quando un
// lavoro di tipo `playbook` arriva nella lista del Pannello, l'unico modo per chiamarlo col suo
// nome vero («Recupero carrelli abbandonati») invece che col nome della sua specie («playbook») è
// riconoscere il compito qui dentro. `playbook.ts` però parla col database (store.ts): tirarselo
// dietro fin dentro il browser porterebbe codice di server in una pagina, e un giro di import
// circolari. Il dato sta da solo, e chi gli serve se lo prende — server o browser che sia.

export type Playbook = {
  id: string;
  forma: string; // la FORMA DI DOMINIO che serve (le 9 dell'arsenale forte)
  leva: string;
  emoji: string;
  titolo: string;
  descrizione: string;
  cadenza: "giornaliero" | "settimanale";
  livello: "verde" | "giallo" | "rosso";
  compito: string; // istruzione esatta per il cervello quando è il momento
  sospesoFino?: string; // AAAA-MM-GG: non riaccodare prima di questa data (gate concordato con Nicola)
};

// Almeno un playbook per OGNI forma di dominio (arsenale forte):
// Domanda · Offerta · Denaro · Dati · Strade · Racconto · Istituzioni · Standard · Fossato.
export const PLAYBOOKS: Playbook[] = [
  // ── A · POSSEDERE LA DOMANDA ──
  {
    id: "seo-domanda", forma: "Possedere la domanda", leva: "SEO locale", emoji: "🧭", titolo: "Essere il riflesso (SEO locale)",
    descrizione: "Intercetta le ricerche 'dove compro X a Piacenza' prima dei colossi.",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK SEO locale: trova 3-5 ricerche locali ad alto intento ('dove comprare X a Piacenza') e prepara/ottimizza pagine negozio/categoria per intercettarle (title, meta, schema.org, Google Business). Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  {
    id: "win-back", forma: "Possedere la domanda", leva: "Clienti", emoji: "🔁", titolo: "Win-back dormienti",
    descrizione: "Riattiva i clienti che non ordinano da un po'.",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK Win-back: individua i clienti dormienti e prepara l'email di riattivazione (con incentivo entro budget). Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  // ── B · POSSEDERE L'OFFERTA (lock-in negozi) ──
  {
    id: "scout-negozi", forma: "Possedere l'offerta", leva: "Negozi", emoji: "🏪", titolo: "Scout nuovi negozi",
    descrizione: "3 botteghe-target per categoria mancante + pitch pronto.",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK Scout negozi: proponi 3 botteghe-target di Piacenza per le categorie mancanti nel cluster, con il pitch di onboarding pronto. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  {
    id: "negozi-calo", forma: "Possedere l'offerta", leva: "Negozi", emoji: "📉", titolo: "Negozi in calo (anti-churn)",
    descrizione: "Ogni giorno: individua le botteghe che rallentano e prepara la riattivazione.",
    cadenza: "giornaliero", livello: "giallo",
    compito: "PLAYBOOK Anti-churn negozi: trova i negozi con ordini in calo e prepara il check-in/azione di riattivazione per ciascuno. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
    // Gate esplicito di Nicola (registro-fatti.json: negozi.attesa-concordata / ripresa.lavoro-operativo):
    // con 1 solo negozio reale (Pane Quotidiano) il playbook non ha bersaglio — riparte da solo dopo questa data.
    sospesoFino: "2026-08-24",
  },
  // ── C · POSSEDERE IL DENARO ──
  {
    id: "recupero-carrelli", forma: "Possedere il denaro", leva: "Clienti", emoji: "🛒", titolo: "Recupero carrelli abbandonati",
    descrizione: "Ogni giorno: chi ha lasciato il carrello → promemoria con codice sconto.",
    cadenza: "giornaliero", livello: "giallo",
    compito: "PLAYBOOK Recupero carrelli: leggi i carrelli abbandonati reali, prepara l'email di recupero (oggetto + corpo + codice) e accodala in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già per ogni cliente con carrello fermo. Niente invii: solo bozze pronte.",
  },
  {
    id: "fedelta-rete", forma: "Possedere il denaro", leva: "Fedeltà & gift card", emoji: "🎟️", titolo: "Fedeltà & gift card di rete",
    descrizione: "Punti spendibili in TUTTA la rete + gift card (cassa anticipata, lega il cliente alla rete).",
    cadenza: "settimanale", livello: "rosso",
    compito: "PLAYBOOK Fedeltà di rete: proponi/aggiorna il programma punti spendibili in tutta la rete e le gift card MyCity (incasso anticipato). Prepara meccanica + comunicazione. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già (🔴 tocca i soldi: firma).",
  },
  // ── D · POSSEDERE I DATI ──
  {
    id: "dati-negozi", forma: "Possedere i dati", leva: "Intelligenza ai negozi", emoji: "📊", titolo: "Report-dati ai negozi",
    descrizione: "L'insight che solo MyCity vede, consegnato/venduto ai negozi (dipendenza + entrata).",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK Dati-come-servizio: per i negozi attivi prepara un mini-report con gli insight che solo MyCity ha (cosa vendono di più, quando, clienti di ritorno) da consegnare/vendere. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  // ── E · POSSEDERE LE STRADE (capillarità fisica) ──
  {
    id: "capillarita", forma: "Possedere le strade", leva: "Capillarità fisica", emoji: "📍", titolo: "Capillarità fisica (QR/vetrofanie)",
    descrizione: "Ogni vetrina aderente diventa un cartello MyCity: QR, vetrofanie, sacchetti.",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK Capillarità: per i nuovi negozi aderenti prepara il kit fisico (QR vetrina, vetrofania, sacchetti brandizzati) + i punti di presenza in città. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già (produzione 🟢 / stampa 🔴).",
  },
  // ── F · POSSEDERE IL RACCONTO (brand civico) ──
  {
    id: "contenuto-giorno", forma: "Possedere il racconto", leva: "Notorietà", emoji: "✍️", titolo: "Contenuto del giorno",
    descrizione: "Ogni giorno: un post/storia pronto sui canali locali, modellato sui vincenti.",
    cadenza: "giornaliero", livello: "rosso",
    compito: "PLAYBOOK Contenuto del giorno: produci 1 post pronto (testo + idea visual) per i canali locali, sullo stile dei vincenti del swipe file, e accodalo in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già (🔴 pubblicazione, da firmare).",
  },
  {
    id: "recensioni", forma: "Possedere il racconto", leva: "Reputazione", emoji: "⭐", titolo: "Caccia recensioni",
    descrizione: "Ogni giorno: dopo le consegne buone, chiedi la recensione al momento giusto.",
    cadenza: "giornaliero", livello: "giallo",
    compito: "PLAYBOOK Recensioni: individua le consegne completate senza recensione e prepara il messaggio post-consegna (grazie + richiesta recensione). Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  {
    id: "stampa", forma: "Possedere il racconto", leva: "Stampa", emoji: "📰", titolo: "Earned media",
    descrizione: "Un angolo notiziabile + contatto giornalisti locali.",
    cadenza: "settimanale", livello: "rosso",
    compito: "PLAYBOOK Stampa: trova un angolo notiziabile della settimana e prepara comunicato + lista giornalisti locali. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già (🔴 invio da firmare).",
  },
  // ── G · POSSEDERE LE ISTITUZIONI ──
  {
    id: "bandi-comune", forma: "Possedere le istituzioni", leva: "Istituzioni", emoji: "🏛️", titolo: "Bandi & Comune",
    descrizione: "Bandi aperti + relazioni istituzionali da coltivare (Comune, associazioni).",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK Istituzioni: verifica bandi locali aperti (rimborsi materiali/digitale) e prepara la mail/azione verso Comune o associazioni. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  // ── H · DIVENTARE LO STANDARD ──
  {
    id: "badge-verificato", forma: "Diventare lo standard", leva: "Standard locale", emoji: "✅", titolo: "Badge «Negozio Verificato MyCity»",
    descrizione: "Il marchio di fiducia del commercio piacentino: tutti lo vogliono, tu fai le regole.",
    cadenza: "settimanale", livello: "giallo",
    compito: "PLAYBOOK Standard: definisci/assegna il badge «Negozio Verificato MyCity» (criteri di fiducia) ai negozi idonei e prepara la comunicazione che lo rende lo standard cittadino. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già.",
  },
  // ── I · COSTRUIRE IL FOSSATO & EFFETTO-RETE ──
  {
    id: "intelligence", forma: "Fossato & effetto-rete", leva: "Mercato", emoji: "🔎", titolo: "Radar concorrenti & opportunità",
    descrizione: "Mosse dei concorrenti, eventi/meteo, 2-3 opportunità azionabili.",
    cadenza: "settimanale", livello: "verde",
    compito: "PLAYBOOK Intelligence: raccogli mosse dei concorrenti + eventi/meteo della settimana a Piacenza e proponi 2-3 opportunità azionabili con fonte. Scrivi in memoria (Intelligence).",
  },
  {
    id: "referral-volano", forma: "Fossato & effetto-rete", leva: "Referral", emoji: "🌀", titolo: "Referral & volano",
    descrizione: "'Porta un amico' give-get: i clienti portano clienti, il volano si avvita.",
    cadenza: "settimanale", livello: "rosso",
    compito: "PLAYBOOK Referral: aziona il loop 'porta un amico' (give-get, es. 5€+5€) con anti-frode e prepara i messaggi. Accoda in MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md come card numerata con «Cosa cambia:» e «Se va bene:», dopo aver cercato con grep se c'è già (🔴 incentivo: firma).",
  },
];

// Quali playbook vanno eseguiti oggi: i giornalieri sempre, i settimanali di lunedì,
// esclusi quelli sospesi da un gate (sospesoFino) non ancora raggiunto.
export function playbookDaEseguire(giornoSettimana: number, oggiISO?: string): Playbook[] {
  return PLAYBOOKS.filter((p) => {
    if (p.cadenza !== "giornaliero" && giornoSettimana !== 1) return false;
    if (p.sospesoFino && oggiISO && oggiISO < p.sospesoFino) return false;
    return true;
  });
}
