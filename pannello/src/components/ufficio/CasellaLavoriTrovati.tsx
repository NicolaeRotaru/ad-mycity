"use client";

// LA CASELLA DEI LAVORI TROVATI (Nicola, 9/12/2026: «crea una casella dentro la pagina dell'ufficio in cui ci sono tutti
// i lavori che i senior hanno trovato da fare»). Sta in un file suo perché la pagina Ufficio la rifà la sessione della
// grafica: lì restano solo l'import, il punto dove si monta e il tasto nel profilo.
// «Affidalo» prepara il compito nel profilo del senior, e lo manda Nicola. «Rispondi» (Nicola, 9/12/2026) apre una casella
// dentro la card: Nicola scrive solo la sua correzione, il titolo e il motivo li attacca `rispostaPer`, e parte quando
// preme «Manda». «Archivia» resta com'era. Le regole della caccia
// sono in @/lib/ufficio/caccia (pure, provate da lib/ufficio-caccia.test.mts); la lettura nella rotta /api/ufficio/lavori-trovati.
// Come si spiega una casella (Nicola, 10/12/2026: «migliora il modo in cui si spiegano le caselle dei lavori trovati dei
// senior»): il colore in parole in cima, il titolo, chi l'ha trovato e dove è arrivato in una frase, poi tre blocchi con
// l'etichetta — «Cosa ha visto» (la prova, con le fonti sotto), «Cosa cambia» (se il senior l'ha scritto), «Se lo affidi»
// (cosa farà il senior, per colore) — e in fondo, chiusi, i dettagli tecnici. La divisione della frase la fa
// `spiegaLavoro`, pura e provata sulle righe vere.
// Il quadro e le righe (Nicola, 11/12/2026: «migliora ulteriormente le schede dei lavori trovati dai senior e rendile più
// da leggere per me e poter capire velocemente il quadro della situazione»): in cima il quadro in due frasi e i numeri
// che filtrano (colore, «aspettano te», stanza); sotto, una riga per lavoro — colore, titolo, chi, stanza, quando e due
// righe della prova — che si apre sulla scheda intera. Con 98 lavori se ne leggeva una e mezza per schermata. I conti
// sono `quadroTrovati`, `filtraTrovati` e `fraseQuadro`, pure e provate sulle righe vere in lib/ufficio-caccia.test.mts.
import { useCallback, useEffect, useRef, useState } from "react";
import {
  aperto,
  COLORI,
  filtraTrovati,
  fraseQuadro,
  MAX_RISPOSTA,
  ordinePerData,
  quadroTrovati,
  quantiDiColore,
  rispostaPer,
  rispostaVuota,
  seLoAffidi,
  seLoAffidiBreve,
  spiegaLavoro,
  stanzaDelLavoro,
  type Caccia,
  type FiltroTrovati,
  type Colore,
  type FonteTrovato,
  type LavoroTrovato,
  type StatoTrovato,
} from "@/lib/ufficio/caccia";
import { paroleNonValida, parolePromessa } from "@/lib/ufficio/scrivania";
import { aChi, maiuscola, ruoloDi, stanzaSemplice } from "@/lib/ufficio/ruoli";

// I colori sono quelli della regola d'oro, scritti in parole.
export type DatiTrovati = Caccia & { marketplace_letto?: string | null; marketplace_collegato?: boolean };
// Il colore si legge in cima a ogni casella, in parole: sull'etichetta cosa vuol dire, al passaggio la regola intera.
// Sull'etichetta niente promesse su cosa farà il senior: quello lo dice «Se lo affidi», con le regole vere del compito
// (collaudo del 10/12: «Verde · lo fa da solo» stava sopra un lavoro che toccava un negozio, e quindi aspettava la firma).
const COLORE_TROVATO: Record<Colore, { nome: string; plurale: string; parola: string; breve: string; colore: string }> = {
  rosso: { nome: "Rosso", plurale: "Rossi", parola: "Tocca soldi, clienti veri o la legge: il senior lo prepara e parte solo con la tua firma.", breve: "Rosso · aspetta la tua firma", colore: "#ef6b7d" },
  giallo: { nome: "Giallo", plurale: "Gialli", parola: "Impatto medio, che si può correggere. Quello che tocca negozi, clienti veri o soldi aspetta comunque la tua firma.", breve: "Giallo · impatto medio", colore: "#f0b04f" },
  verde: { nome: "Verde", plurale: "Verdi", parola: "Si può disfare e tocca poco. Quello che tocca negozi, clienti veri o soldi aspetta comunque la tua firma.", breve: "Verde · si può disfare", colore: "#6cc17a" },
};
/** Come l'ha trovato, detto dopo il nome di chi l'ha trovato: «seo l'ha notato mentre faceva un compito». */
const FONTE_TROVATO: Record<FonteTrovato, string> = {
  senior: "l'ha scritto nel registro dei lavori trovati",
  compito: "l'ha notato mentre faceva un compito",
  passaggio: "ha ricevuto un passaggio da un collega",
  marketplace: "",
};
/** A che punto è, in una frase che segue quella su chi l'ha trovato. */
const STATO_TROVATO: Record<StatoTrovato, string> = {
  nuovo: "Nessuno l'ha ancora preso.",
  preso: "L'ha preso.",
  affidato: "Affidato: c'è un compito aperto. Quando finisce, la casella passa fra «Fatti e chiusi», con com'è andata.",
  fatto: "Fatto.",
  chiuso: "Chiuso.",
};
/** L'etichetta dei blocchi della casella: la stessa voce di «Il punto adesso», più piccola. */
const ETICHETTA = "text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#e9a084]";
/** «Usa per l'assistenza ai negozianti — …» (la porta d'ingresso del senior) → «Si occupa di: l'assistenza ai negozianti — …». */
const mestiere = (descrizione: string | undefined) => String(descrizione ?? "").replace(/^Usa\s+per\s+/i, "Si occupa di: ").trim();
/** La stessa porta d'ingresso, corta e da leggere senza il mouse: «l'assistenza ai negozianti già dentro MyCity». */
const mestiereBreve = (descrizione: string | undefined) => {
  const d = String(descrizione ?? "").trim();
  return /^Usa\s+per\s+/i.test(d) ? d.replace(/^Usa\s+per\s+/i, "").split(/\s+[—–]\s+/)[0].replace(/[.;,]+$/, "") : "";
};
const NOMI_FONTI: Record<keyof Caccia["fonti"], string> = {
  registro: "il registro dei lavori trovati",
  sala: "il registro della squadra",
  compiti: "le risposte dei compiti",
  marketplace: "i dati del marketplace",
};
const POLL_TROVATI_MS = 3 * 60_000; // la caccia cambia piano: ogni 3 minuti basta
// Le righe chiuse sono corte: se ne mostrano 15 prima di «Mostrali tutti» (con le schede aperte erano 8).
const PRIMI_TROVATI = 15;
/** Le stanze col numero nel quadro, prima di «Altre N stanze». */
const PRIME_STANZE = 6;

/** «9/12 alle 14:05», ora di Piacenza. */
function quando(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month} alle ${p.hour}:${p.minute}`;
}

const CHIAVE_ARCHIVIO = "ufficio.trovati.archiviati";

/** I lavori trovati, riletti ogni 3 minuti, e chi li ha archiviati su questo dispositivo. */
export function useLavoriTrovati() {
  // undefined = non ancora letti; null = la lettura non è riuscita.
  const [trovati, setTrovati] = useState<DatiTrovati | null | undefined>(undefined);
  // Archiviare non cancella niente (regola base di Nicola): il lavoro resta nella fonte, qui si nasconde. Su questo dispositivo.
  const [archiviati, setArchiviati] = useState<string[]>([]);
  // L'elenco corrente sta anche qui, così il salvataggio parte fuori dall'aggiornamento di stato:
  // un aggiornamento React deve solo calcolare, e in sviluppo gira due volte.
  const archiviatiOra = useRef<string[]>([]);
  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem(CHIAVE_ARCHIVIO) || "[]");
      if (Array.isArray(a)) {
        archiviatiOra.current = a.filter((x) => typeof x === "string");
        setArchiviati(archiviatiOra.current);
      }
    } catch {
      /* niente memoria locale: si parte da zero archiviati */
    }
  }, []);
  const archivia = useCallback((id: string, si: boolean) => {
    const prima = archiviatiOra.current;
    const nuovi = si ? [...new Set([...prima, id])] : prima.filter((x) => x !== id);
    archiviatiOra.current = nuovi;
    setArchiviati(nuovi);
    try {
      localStorage.setItem(CHIAVE_ARCHIVIO, JSON.stringify(nuovi));
    } catch {
      /* resta solo per questa visita */
    }
  }, []);
  const ricarica = useCallback(async () => {
    try {
      const r = await fetch("/api/ufficio/lavori-trovati", { cache: "no-store" });
      // Login scaduto: lo dice già la riga in alto della pagina. La casella resta com'era, non «non si legge».
      if (r.status === 401) return;
      const j = await r.json();
      setTrovati(r.ok && Array.isArray(j?.lavori) && j?.fonti && j?.conteggi ? j : null);
    } catch {
      setTrovati(null);
    }
  }, []);
  useEffect(() => {
    ricarica();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") ricarica();
    }, POLL_TROVATI_MS);
    return () => clearInterval(id);
  }, [ricarica]);
  return { trovati, archiviati, archivia, ricarica };
}
export type LavoriTrovatiStato = ReturnType<typeof useLavoriTrovati>;

/** La casella grande della pagina Ufficio: il quadro in cima, poi una riga per lavoro che si apre. Da fare, fatti e chiusi, archiviati. */
export function CasellaLavoriTrovati({
  lt,
  nomeDi,
  esiste,
  vaiA,
  affida,
  rispondi,
  chiE,
  stanzaDi,
}: {
  lt: LavoriTrovatiStato;
  nomeDi: (nome: string) => string;
  /** La descrizione del senior (la sua porta d'ingresso): compare passando sul suo nome. */
  chiE?: (nome: string) => string | undefined;
  /** La stanza dell'ufficio del senior: il quadro conta i lavori stanza per stanza. Senza, vanno tutti in Direzione. */
  stanzaDi?: (nome: string) => string | undefined;
  /** true se il nome ha un omino nella pagina (altrimenti il lavoro va all'AD). */
  esiste: (nome: string) => boolean;
  vaiA: (nome: string) => void;
  affida: (l: LavoroTrovato) => void;
  /** Manda la risposta di Nicola a chi deve fare il lavoro: null se è partita, altrimenti il perché in parole. */
  rispondi: (l: LavoroTrovato, testo: string) => Promise<string | null>;
}) {
  const [vistaTrovati, setVistaTrovati] = useState<"aperti" | "finiti" | "archiviati">("aperti");
  const [tuttiTrovati, setTuttiTrovati] = useState(false);
  // Il quadro (Nicola, 11/12/2026: «capire velocemente il quadro della situazione»): ogni numero è un filtro.
  const [filtro, setFiltro] = useState<FiltroTrovati>({});
  const [tutteLeStanze, setTutteLeStanze] = useState(false);
  // Le righe aperte: chiuse si legge il titolo, aperte tutta la scheda. Più di una alla volta, per confrontarle.
  const [righeAperte, setRigheAperte] = useState<Record<string, boolean>>({});
  const apriRiga = (id: string) => setRigheAperte((m) => ({ ...m, [id]: !m[id] }));
  // La risposta: una casella aperta alla volta; quello che Nicola ha scritto resta se chiude e riapre.
  const [inRisposta, setInRisposta] = useState<string | null>(null);
  const [bozzeRisposta, setBozzeRisposta] = useState<Record<string, string>>({});
  // Le stesse bozze, lette a invio finito: decide se la casella si chiude o se Nicola stava ancora scrivendo.
  const bozzeOra = useRef<Record<string, string>>({});
  const scriviRisposta = (id: string, t: string) => {
    bozzeOra.current = { ...bozzeOra.current, [id]: t };
    setBozzeRisposta(bozzeOra.current);
  };
  const [risposteInVolo, setRisposteInVolo] = useState<Record<string, boolean>>({});
  const inVolo = useRef<Set<string>>(new Set());
  const [esitiRisposta, setEsitiRisposta] = useState<Record<string, { ok: boolean; parola: string }>>({});
  const mandaRisposta = async (l: LavoroTrovato, nome: string) => {
    const scritta = bozzeOra.current[l.id] ?? "";
    if (rispostaVuota(scritta) || inVolo.current.has(l.id)) return;
    inVolo.current.add(l.id);
    setRisposteInVolo((m) => ({ ...m, [l.id]: true }));
    setEsitiRisposta((m) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== l.id)));
    try {
      const errore = await rispondi(l, scritta);
      if (errore) {
        setEsitiRisposta((m) => ({ ...m, [l.id]: { ok: false, parola: errore } }));
        return;
      }
      const ora = quando(new Date().toISOString()).split(" ").pop();
      setEsitiRisposta((m) => ({ ...m, [l.id]: { ok: true, parola: `Risposta mandata ${aChi(chi(nome))} alle ${ora}: riparte da quello che hai scritto tu.` } }));
      // Se nel frattempo Nicola non ha scritto altro, la casella si svuota e si chiude. Se ha continuato a scrivere,
      // resta aperta con la parte nuova soltanto: la parte già mandata non si rimanda due volte (collaudo del 9/12).
      const ora2 = bozzeOra.current[l.id] ?? "";
      if (ora2.trim() === scritta.trim()) {
        scriviRisposta(l.id, "");
        setInRisposta((x) => (x === l.id ? null : x));
      } else if (ora2.trimStart().startsWith(scritta.trim())) {
        scriviRisposta(l.id, ora2.trimStart().slice(scritta.trim().length).trimStart());
      }
    } catch {
      setEsitiRisposta((m) => ({ ...m, [l.id]: { ok: false, parola: "Non so se la risposta è partita: guarda fra i compiti del senior prima di rimandarla." } }));
    } finally {
      inVolo.current.delete(l.id);
      setRisposteInVolo((m) => ({ ...m, [l.id]: false }));
    }
  };
  const trovati = lt.trovati;
  // Per data e ora, il più recente in cima; nello stesso minuto prima il rosso (Nicola, 11/12/2026).
  const lavori = ordinePerData(trovati?.lavori ?? [], trovati?.marketplace_letto);
  const archiviato = (l: LavoroTrovato) => lt.archiviati.includes(l.id);
  // La stanza di chi lo fa davvero: un senior che non ha un omino nella pagina passa il lavoro all'AD, cioè in Direzione.
  const stanzaVera = (s: string) => (esiste(s) ? stanzaDi?.(s) : undefined);
  // Il senior detto come a voce («l'esperto della privacy», Nicola 11/12/2026: «parla una lingua diversa dalla mia»).
  // Il nome vero («dpo») resta nel suggerimento del mouse e nei dettagli: serve a chi lo fa.
  const chi = (n: string) => ruoloDi(n === "AD" || esiste(n) ? n : nomeDi(n));
  const aperti = lavori.filter((l) => aperto(l) && !archiviato(l));
  const finiti = lavori.filter((l) => (l.stato === "fatto" || l.stato === "chiuso") && !archiviato(l));
  const nascosti = lavori.filter(archiviato);
  const quadro = quadroTrovati(aperti, stanzaVera);
  // Senza lavori aperti non c'è niente da filtrare: il quadro (e il suo «Mostrali tutti») non si vede.
  const filtrato = vistaTrovati === "aperti" && quadro.totale > 0 && !!(filtro.colore || filtro.aspettaTe || filtro.stanza);
  const lista = vistaTrovati === "aperti" ? filtraTrovati(aperti, filtro, stanzaVera) : vistaTrovati === "finiti" ? finiti : nascosti;
  const mostrati = tuttiTrovati ? lista : lista.slice(0, PRIMI_TROVATI);
  const fonti = trovati ? (Object.keys(NOMI_FONTI) as (keyof Caccia["fonti"])[]) : [];
  const lette = fonti.filter((f) => trovati?.fonti[f] === true).map((f) => NOMI_FONTI[f]);
  const nonLette = fonti
    .filter((f) => trovati?.fonti[f] !== true)
    .map((f) => (f === "marketplace" && trovati?.marketplace_collegato === false ? `${NOMI_FONTI[f]} (non collegati al Pannello)` : NOMI_FONTI[f]));
  const schede: { k: typeof vistaTrovati; parola: string; n: number }[] = [
    { k: "aperti", parola: "Da fare", n: aperti.length },
    { k: "finiti", parola: "Fatti e chiusi", n: finiti.length },
    { k: "archiviati", parola: "Archiviati da te", n: nascosti.length },
  ];
  const stanzeMostrate = tutteLeStanze ? quadro.stanze : quadro.stanze.slice(0, PRIME_STANZE);
  /** Un bottone del quadro: il numero e la parola, acceso quando il filtro è attivo. */
  const bottoneFiltro = (chiave: string, acceso: boolean, fai: () => void, parola: string, n: number, colore?: string, titolo?: string) => (
    <button
      key={chiave}
      type="button"
      aria-pressed={acceso}
      onClick={() => {
        fai();
        setTuttiTrovati(false);
      }}
      title={titolo}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-[12.5px] ${acceso ? "border-[#e9a084] bg-[rgba(233,160,132,0.14)] text-[#f3ebe0] font-semibold" : "border-[#5a4d42] text-[#d8cdbf] hover:border-[#b5a998]"}`}
    >
      {colore && <span aria-hidden className="inline-block w-2 h-2 rounded-full" style={{ background: colore }} />}
      {parola}
      <span className="tabular-nums font-semibold text-[#f3ebe0]">{n}</span>
    </button>
  );
  return (
    <section aria-label="Lavori trovati dai senior" className="flex flex-col gap-[13px] rounded-[13px] p-[13px]" style={{ background: "rgba(255,236,214,0.03)", border: "1px solid rgba(255,236,214,0.08)" }}>
      <div className="flex flex-wrap items-baseline gap-x-[13px] gap-y-1">
        {/* Sotto «Da guardare» (un h3 della pagina): la casella è un h4, le sue caselle h5. */}
        <h4 className="m-0 text-[15px] font-bold">Lavori trovati dai senior</h4>
        {trovati && <span className="ml-auto text-xs text-[#9d9282]">cercati alle {quando(trovati.ora).split(" ").pop()}, di nuovo fra 3 minuti</span>}
      </div>
      <p className="m-0 text-sm text-[#b5a998] max-w-[754px] leading-relaxed">
        I lavori che i senior hanno visto da fare senza che nessuno li chiedesse, il più recente in cima. Tocca una riga per leggerla
        tutta: lì trovi «Affidalo», «Rispondi» e «Archivia». Non parte niente da solo.
      </p>
      <details className="text-xs text-[#9d9282] -mt-[5px]">
        <summary className="cursor-pointer hover:text-[#f3ebe0]">Cosa vogliono dire i colori, e cosa succede se affidi</summary>
        <ul className="mt-[5px] flex flex-col gap-[5px]">
          {COLORI.map((k) => (
            <li key={k} className="flex items-start gap-2 leading-snug">
              <span aria-hidden className="mt-[4px] inline-block w-2 h-2 shrink-0 rounded-full" style={{ background: COLORE_TROVATO[k].colore }} />
              <span>
                <span className="font-semibold" style={{ color: COLORE_TROVATO[k].colore }}>
                  {COLORE_TROVATO[k].nome}.
                </span>{" "}
                <span className="text-[#d8cdbf]">{COLORE_TROVATO[k].parola}</span> Se lo affidi: {seLoAffidiBreve(k)}
              </span>
            </li>
          ))}
          <li className="leading-snug">
            Prima di partire il senior ricontrolla che il lavoro sia ancora vero. «Archivia» nasconde la riga solo su questo dispositivo: non
            si cancella niente.
          </li>
        </ul>
      </details>
      {trovati === undefined ? (
        <p className="text-sm text-[#9d9282]">Cerco i lavori trovati…</p>
      ) : trovati === null ? (
        <p className="text-sm text-[#ef6b7d]">Non riesco a leggere i lavori trovati: il Pannello non ha risposto. Riprovo fra 3 minuti.</p>
      ) : (
        <>
          <div role="tablist" aria-label="Quali lavori vedere" className="flex flex-wrap gap-[8px]">
            {schede.map((x) => (
              <button
                key={x.k}
                type="button"
                role="tab"
                aria-selected={vistaTrovati === x.k}
                onClick={() => {
                  setVistaTrovati(x.k);
                  setTuttiTrovati(false);
                }}
                className={`rounded-full border px-3 py-1 text-sm ${vistaTrovati === x.k ? "border-[#e9a084] text-[#f3ebe0] font-medium" : "border-[#5a4d42] text-[#b5a998] hover:border-[#b5a998]"}`}
              >
                {x.parola} · {x.n}
              </button>
            ))}
          </div>
          {vistaTrovati === "aperti" && quadro.totale > 0 && (
            <div role="group" aria-label="Il quadro dei lavori da fare" className="flex flex-col gap-[8px] rounded-[10px] p-[10px]" style={{ background: "rgba(255,236,214,0.05)" }}>
              <p className="m-0 text-[14.5px] font-semibold leading-snug text-[#f3ebe0]">{fraseQuadro(quadro)}</p>
              {(quadro.daAffidare > 0 || quadro.inCorso > 0) && (
                <p className="m-0 -mt-[4px] text-xs text-[#b5a998]">
                  {quadro.daAffidare === 1 ? "1 da affidare" : `${quadro.daAffidare} da affidare`}
                  {quadro.inCorso === 1 ? ", 1 già preso o affidato" : quadro.inCorso > 1 ? `, ${quadro.inCorso} già presi o affidati` : ""}.
                </p>
              )}
              <div className="flex flex-wrap gap-[6px]" aria-label="Guarda per colore">
                {bottoneFiltro("tutti", !filtro.colore && !filtro.aspettaTe, () => setFiltro((f) => ({ ...f, colore: null, aspettaTe: false })), "Tutti", quadro.totale)}
                {COLORI.filter((k) => quadro.perColore[k] > 0).map((k) =>
                  bottoneFiltro(
                    k,
                    filtro.colore === k,
                    () => setFiltro((f) => ({ ...f, colore: f.colore === k ? null : k })),
                    COLORE_TROVATO[k].plurale,
                    quadro.perColore[k],
                    COLORE_TROVATO[k].colore,
                    COLORE_TROVATO[k].parola,
                  ),
                )}
                {quadro.aspettanoTe > 0 &&
                  bottoneFiltro(
                    "te",
                    !!filtro.aspettaTe,
                    () => setFiltro((f) => ({ ...f, aspettaTe: !f.aspettaTe })),
                    "Aspettano te",
                    quadro.aspettanoTe,
                    "#f0b04f",
                    "Aspettano una tua parola prima di partire: la scrivi con «Rispondi».",
                  )}
              </div>
              {quadro.stanze.length > 1 && (
                <div className="flex flex-col gap-[5px]">
                  <div className={ETICHETTA}>In quali stanze</div>
                  <div className="flex flex-wrap gap-[6px]" aria-label="Guarda per stanza">
                    {stanzeMostrate.map((s) =>
                      bottoneFiltro(
                        `s:${s.stanza}`,
                        filtro.stanza === s.stanza,
                        () => setFiltro((f) => ({ ...f, stanza: f.stanza === s.stanza ? null : s.stanza })),
                        stanzaSemplice(s.stanza),
                        s.n,
                        undefined,
                        s.rossi ? `${quantiDiColore(s.rossi, "rosso")} su ${s.n}` : undefined,
                      ),
                    )}
                    {quadro.stanze.length > PRIME_STANZE && (
                      <button type="button" onClick={() => setTutteLeStanze((v) => !v)} className="text-[12.5px] font-medium text-[#e9a084] hover:underline">
                        {tutteLeStanze ? "Meno stanze" : `Altre ${quadro.stanze.length - PRIME_STANZE} stanze`}
                      </button>
                    )}
                  </div>
                </div>
              )}
              {filtrato && (
                <p role="status" className="m-0 text-xs text-[#d8cdbf]">
                  {`Ne vedi ${lista.length} su ${quadro.totale}.`}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setFiltro({});
                      setTuttiTrovati(false);
                    }}
                    className="font-semibold text-[#e9a084] hover:underline"
                  >
                    Mostrali tutti
                  </button>
                </p>
              )}
            </div>
          )}
          {mostrati.length ? (
            <ul
              className="m-0 grid list-none items-start gap-[8px] p-0"
              // Una colonna nella colonna stretta del «Punto», due quando la casella ha spazio (sotto la pianta, sul telefono
              // girato). `items-start`: una riga aperta non allunga quella accanto.
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 24rem), 1fr))" }}
            >
              {mostrati.map((l) => {
                const c = COLORE_TROVATO[l.colore];
                const nome = esiste(l.senior) ? l.senior : "AD";
                const sp = spiegaLavoro(l);
                // Il lavoro in parole semplici, quando c'è: titolo e spiegazione vengono da lì, la riga del senior va nei dettagli.
                const se = l.semplice ?? null;
                const vivo = aperto(l) && !archiviato(l);
                const daAffidare = (l.stato === "nuovo" || l.stato === "preso") && !archiviato(l);
                const aperta = !!righeAperte[l.id] || inRisposta === l.id;
                const stato =
                  l.stato === "preso" && !l.promessa
                    ? "L'ha preso, ma la data va riscritta."
                    : l.fonte === "passaggio" && l.stato === "nuovo"
                      ? "Nessuno l'ha ancora raccolto."
                      : STATO_TROVATO[l.stato];
                const chiEBreve = nome === "AD" ? "" : mestiereBreve(chiE?.(nome));
                const quandoTrovato = l.fonte === "marketplace" ? (trovati.marketplace_letto ? `dati letti il ${quando(trovati.marketplace_letto)}` : "") : quando(l.quando);
                const stanza = stanzaDelLavoro(l, stanzaVera);
                const scaduta = (l.promessa?.ritardo ?? 0) > 0 && aperto(l);
                // Chiusa, sotto il titolo: la prova in due righe; a lavoro finito, com'è finita.
                const anteprima = (l.esito && !vivo ? `Com'è finita: ${l.esito}` : se?.spiega || sp.vista || sp.cambia || "").trim();
                const bozza = !!(bozzeRisposta[l.id] ?? "").trim();
                // forma: «inizio» apre la frase (maiuscola), «a» porta la preposizione («all'esperto della privacy»).
                const bottoneNome = (n: string, forma: "inizio" | "a" | "dentro" = "dentro") => (
                  <button
                    type="button"
                    className="font-semibold text-[#f3ebe0] hover:underline"
                    title={[nomeDi(n), mestiere(chiE?.(n))].filter(Boolean).join(" — ")}
                    onClick={() => vaiA(n)}
                  >
                    {forma === "inizio" ? maiuscola(chi(n)) : forma === "a" ? aChi(chi(n)) : chi(n)}
                  </button>
                );
                return (
                  <li key={l.id} className="rounded-[10px] border-l-4 flex flex-col" style={{ borderLeftColor: c.colore, background: aperta ? "rgba(255,236,214,0.07)" : "rgba(255,236,214,0.04)" }}>
                    {/* La riga chiusa: colore, titolo, chi e dove, e due righe della prova. Si legge in tre secondi; tocca per aprirla.
                        Il bottone sta dentro il titolo (un h5 non può stare dentro un bottone): è lo schema delle righe che si aprono. */}
                    <h5 className="m-0 text-[14.5px] font-semibold">
                    <button
                      type="button"
                      aria-expanded={aperta}
                      aria-controls={`trovato-${l.id}`}
                      onClick={() => {
                          // Mentre la risposta parte la riga resta aperta: si vede «La mando…» e poi com'è andata (come «Chiudi», spento in volo).
                          if (risposteInVolo[l.id]) return;
                          // Aperta, si chiude con un tocco solo, anche con la risposta aperta: la bozza resta («risposta in bozza»).
                          if (aperta) {
                            if (inRisposta === l.id) setInRisposta(null);
                            setRigheAperte((m) => ({ ...m, [l.id]: false }));
                          } else apriRiga(l.id);
                        }}
                      className="flex w-full flex-col gap-[3px] rounded-[10px] border-0 bg-transparent px-[10px] py-[8px] text-left hover:bg-[rgba(255,236,214,0.04)]"
                    >
                      <span className="flex items-start gap-2">
                        <span className="flex-1 text-[14.5px] font-semibold leading-snug text-[#f3ebe0]">{se?.titolo ?? sp.titolo}</span>
                        <span aria-hidden className={`mt-[2px] shrink-0 text-[11px] text-[#9d9282] transition-transform ${aperta ? "rotate-90" : ""}`}>
                          ▸
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-x-[6px] gap-y-[3px] text-[11.5px] font-normal leading-snug text-[#9d9282]">
                        <span className="inline-flex items-center gap-1 font-semibold" style={{ color: c.colore }}>
                          <span aria-hidden className="inline-block w-[7px] h-[7px] rounded-full" style={{ background: c.colore }} />
                          {c.nome}
                        </span>
                        <span aria-hidden>·</span>
                        <span className="text-[#d8cdbf]" title={nomeDi(nome)}>
                          lo segue {chi(nome)}
                        </span>
                        <span aria-hidden>·</span>
                        <span>{stanzaSemplice(stanza)}</span>
                        {quandoTrovato && (
                          <>
                            <span aria-hidden>·</span>
                            <span className="tabular-nums">{quandoTrovato}</span>
                          </>
                        )}
                        {sp.aspettaTe && vivo && <span className="rounded-full px-[6px] py-[1px] font-semibold text-[#1d1712] bg-[#f0b04f]">aspetta te</span>}
                        {scaduta && <span className="rounded-full px-[6px] py-[1px] font-semibold text-[#1d1712] bg-[#ef6b7d]">in ritardo</span>}
                        {vivo && l.stato === "preso" && <span className="rounded-full border border-[#5a4d42] px-[6px] py-[0px] text-[#d8cdbf]">preso</span>}
                        {vivo && l.stato === "affidato" && <span className="rounded-full border border-[#5a4d42] px-[6px] py-[0px] text-[#d8cdbf]">affidato</span>}
                        {bozza && !aperta && <span className="rounded-full border border-[#b35e44] px-[6px] py-[0px] text-[#e9a084]">risposta in bozza</span>}
                      </span>
                      {!aperta && anteprima && <span className="line-clamp-2 text-[12.5px] font-normal leading-snug text-[#b5a998] break-words">{anteprima}</span>}
                    </button>
                    </h5>
                    {aperta && (
                      <div id={`trovato-${l.id}`} className="flex flex-col gap-[8px] px-[10px] pb-[10px]">
                        <p className="m-0 text-xs leading-relaxed text-[#b5a998]">
                          {/* A lavoro finito, il colore e basta: «aspetta la tua firma» accanto a «Chiuso» diceva il falso. */}
                          <span className="font-semibold" style={{ color: c.colore }} title={c.parola}>
                            {vivo ? c.breve : c.nome}.
                          </span>{" "}
                          {l.fonte === "marketplace" ? (
                            <>Trovato nei dati del marketplace: è un lavoro per {bottoneNome(nome)}.</>
                          ) : l.fonte === "passaggio" && l.da ? (
                            <>
                              {esiste(l.da) ? bottoneNome(l.da, "inizio") : <span className="font-semibold text-[#f3ebe0]">{maiuscola(chi(l.da))}</span>} l&apos;ha passato {bottoneNome(nome, "a")}.
                            </>
                          ) : (
                            <>
                              {bottoneNome(nome, "inizio")} {FONTE_TROVATO[l.fonte]}.
                            </>
                          )}{" "}
                          {stato}
                        </p>
                        {sp.aspettaTe && vivo && (
                          <p className="m-0 rounded-[8px] px-[8px] py-[5px] text-xs leading-relaxed text-[#f3ebe0]" style={{ background: "rgba(240,176,79,0.12)", border: "1px solid rgba(240,176,79,0.35)" }}>
                            <span className="font-semibold text-[#f0b04f]">Aspetta una tua parola.</span> Se sai già la risposta, scrivila con «Rispondi»: {chi(nome)} riparte da lì.
                          </p>
                        )}
                        {se ? (
                          <>
                            <div>
                              <div className={ETICHETTA}>In parole semplici</div>
                              <p className="m-0 mt-0.5 text-[14.5px] leading-snug text-[#f3ebe0] break-words">{se.spiega}</p>
                            </div>
                            {se.propone && (
                              <div>
                                <div className={ETICHETTA}>Cosa propone</div>
                                <p className="m-0 mt-0.5 text-[14.5px] leading-snug text-[#f3ebe0] break-words">{se.propone}</p>
                              </div>
                            )}
                          </>
                        ) : (
                          <ComeLHaScritto sp={sp} />
                        )}
                        {/* Un lavoro che aspetta una tua parola non si sblocca affidandolo: lì basta il riquadro sopra. */}
                        {daAffidare && !sp.aspettaTe && (
                          <div>
                            <div className={ETICHETTA}>Se lo affidi</div>
                            <p className="m-0 mt-0.5 text-sm leading-snug text-[#b5a998]">{seLoAffidi(l.colore, chi(nome))}</p>
                          </div>
                        )}
                        {l.promessa && (
                          <div className={`text-xs ${scaduta ? "text-[#ef6b7d] font-semibold" : "text-[#b5a998]"}`}>
                            {maiuscola(chi(l.promessa.chi === "AD" || esiste(l.promessa.chi) ? l.promessa.chi : nome))}: {parolePromessa(l)}
                            {l.promessa.motivo ? ` (${l.promessa.motivo})` : ""}
                          </div>
                        )}
                        {l.promessaNonValida && (
                          <div className="text-xs text-[#ef6b7d] font-semibold break-words">
                            {maiuscola(chi(l.promessaNonValida.chi === "AD" || esiste(l.promessaNonValida.chi) ? l.promessaNonValida.chi : nome))}: {paroleNonValida(l)}. Va riscritta.
                          </div>
                        )}
                        {l.esito && <div className="text-xs text-[#b5a998] break-words">Com&apos;è finita: {l.esito}</div>}
                        {/* Sotto, chiusi, i dettagli per chi lo fa: come l'ha scritto il senior (quando sopra c'è la versione
                            semplice), chi è col suo nome vero, e i codici. Sopra questa riga niente sigle né percorsi. */}
                        <details className="text-xs text-[#9d9282]">
                          <summary className="cursor-pointer hover:text-[#f3ebe0]">
                            {se ? "Dettagli per chi lo fa: come l'ha scritto il senior" : "Dettagli per chi lo fa"}
                          </summary>
                          <div className="mt-1.5 flex flex-col gap-[8px]">
                            {se && (
                              <>
                                <div>
                                  <div className={ETICHETTA}>Il suo titolo</div>
                                  <p className="m-0 mt-0.5 text-sm leading-snug text-[#e6dccf] break-words">{sp.titolo}</p>
                                </div>
                                <ComeLHaScritto sp={sp} />
                              </>
                            )}
                            <p className="m-0 leading-snug">
                              Chi lo segue: <span className="font-mono text-[11px] text-[#b5a998]">{nomeDi(nome)}</span>
                              {chiEBreve ? `, che serve per ${chiEBreve}.` : "."}
                            </p>
                            {sp.tecnici.length > 0 && (
                              <ul className="m-0 space-y-0.5 p-0 list-none">
                                {sp.tecnici.map((t, i) => (
                                  <li key={i} className="font-mono text-[11px] text-[#b5a998] break-all">
                                    {t}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </details>
                        {inRisposta === l.id && vivo && (
                          <RispostaAlLavoro
                            l={l}
                            nome={chi(nome)}
                            bozza={bozzeRisposta[l.id] ?? ""}
                            scrivi={(t) => scriviRisposta(l.id, t)}
                            inVolo={!!risposteInVolo[l.id]}
                            manda={() => mandaRisposta(l, nome)}
                            chiudi={() => setInRisposta(null)}
                          />
                        )}
                        {esitiRisposta[l.id] && (
                          <div role="status" className={`text-xs break-words ${esitiRisposta[l.id].ok ? "text-[#6cc17a]" : "text-[#ef6b7d] font-semibold"}`}>
                            {esitiRisposta[l.id].parola}
                          </div>
                        )}
                        <div className="pt-[5px] flex flex-wrap items-center gap-2">
                          {daAffidare && (
                            <button
                              type="button"
                              onClick={() => affida(l)}
                              title={`Apre il compito già scritto nella scheda di ${nomeDi(nome)} (${chi(nome)}): lo leggi e lo mandi tu.`}
                              className="rounded-lg bg-[#b35e44] text-white text-xs font-medium px-2.5 py-1 hover:bg-[#c96a4e]"
                            >
                              Affidalo {aChi(chi(nome))}
                            </button>
                          )}
                          {vivo && inRisposta !== l.id && (
                            <button
                              type="button"
                              onClick={() => setInRisposta(l.id)}
                              title={`Scrivi solo la tua correzione: ${chi(nome)} la riceve insieme a questo lavoro.`}
                              className="rounded-lg border border-[#b35e44] text-[#f3ebe0] text-xs font-medium px-2.5 py-1 hover:bg-[rgba(179,94,68,0.18)]"
                            >
                              Rispondi{bozza ? " (bozza)" : ""}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => lt.archivia(l.id, !archiviato(l))}
                            title={archiviato(l) ? undefined : "Lo nasconde su questo dispositivo: non si cancella niente."}
                            className="ml-auto text-xs text-[#9d9282] hover:text-[#f3ebe0] underline"
                          >
                            {archiviato(l) ? "Riportalo fra quelli da fare" : "Archivia"}
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-[#b5a998]">
              {vistaTrovati === "aperti"
                ? filtrato
                  ? "Con questi filtri non c'è nessun lavoro: tocca «Tutti» per rivederli."
                  : nonLette.length
                    ? "Nelle fonti che ho letto non c'è nessun lavoro da fare. Non posso dire lo stesso di quelle che non ho letto, qui sotto."
                    : "Nelle fonti lette non c'è nessun lavoro da fare adesso."
                : vistaTrovati === "finiti"
                  ? "Nessun lavoro trovato è ancora stato fatto o chiuso."
                  : "Non hai archiviato niente."}{" "}
              {vistaTrovati === "aperti" && !filtrato && "Per far cercare lavoro a un senior, tocca il suo omino e premi «Fagli cercare lavoro da solo»."}
            </p>
          )}
          {lista.length > PRIMI_TROVATI && (
            <button type="button" onClick={() => setTuttiTrovati((v) => !v)} className="self-start text-sm font-medium hover:underline">
              {tuttiTrovati ? "Mostrane meno" : `Mostrali tutti (${lista.length})`}
            </button>
          )}
          <p className="m-0 text-xs text-[#9d9282]">
            {lette.length ? `Ho guardato: ${lette.join(", ")}.` : "Non ho potuto guardare nessuna fonte."}
            {nonLette.length ? ` Non ho potuto leggere: ${nonLette.join(", ")}.` : ""}
          </p>
        </>
      )}
    </section>
  );
}

/**
 * La casella della risposta, dentro la card: Nicola scrive solo cosa c'è di sbagliato o cosa vuole; il titolo e il
 * motivo del lavoro li attacca `rispostaPer`. Sotto, chiuso, il testo intero che riceve il senior: prima mostri, poi esegui.
 */
function RispostaAlLavoro({
  l,
  nome,
  bozza,
  scrivi,
  inVolo,
  manda,
  chiudi,
}: {
  l: LavoroTrovato;
  nome: string;
  bozza: string;
  scrivi: (t: string) => void;
  inVolo: boolean;
  manda: () => void;
  chiudi: () => void;
}) {
  const vuota = rispostaVuota(bozza);
  const pronta = !vuota && !inVolo;
  // Conta come conta il browser per `maxLength`: un'emoji vale due.
  const lunga = bozza.length;
  return (
    <div className="mt-[8px] flex flex-col gap-[8px] rounded-[8px] p-[8px]" style={{ background: "rgba(255,236,214,0.04)", border: "1px solid rgba(255,236,214,0.1)" }}>
      <p className="m-0 text-xs text-[#b5a998] leading-snug">
        Riparto da questa casella: {nome} riceve il titolo e il motivo qui sopra, più quello che scrivi tu. Scrivi solo cosa c&apos;è di
        sbagliato o cosa vuoi che faccia.
      </p>
      <textarea
        autoFocus
        value={bozza}
        onChange={(e) => scrivi(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (pronta) manda();
          }
        }}
        maxLength={MAX_RISPOSTA}
        rows={3}
        aria-label={`La tua risposta ${aChi(nome)}`}
        placeholder={`Es.: «Non è così: i prodotti veri sono altri, ricontrolla prima la vetrina»`}
        className="w-full resize-y rounded-[8px] border border-[#5a4d42] bg-[rgba(0,0,0,0.2)] p-2 text-sm text-[#f3ebe0] placeholder:text-[#7d7368] focus:border-[#e9a084] focus:outline-none"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={manda}
          disabled={!pronta}
          className="rounded-lg bg-[#b35e44] text-white text-xs font-medium px-2.5 py-1 hover:bg-[#c96a4e] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {inVolo ? "La mando…" : `Manda ${aChi(nome)}`}
        </button>
        <button type="button" onClick={chiudi} disabled={inVolo} className="text-xs text-[#9d9282] hover:text-[#f3ebe0] underline disabled:opacity-50">
          Chiudi
        </button>
        <span className="ml-auto text-[11px] text-[#9d9282] tabular-nums">
          {lunga > MAX_RISPOSTA * 0.8 ? `${lunga} su ${MAX_RISPOSTA} lettere` : "Ctrl+Invio per mandare"}
        </span>
      </div>
      {!vuota && (
        <details className="text-xs text-[#9d9282]">
          <summary className="cursor-pointer hover:text-[#f3ebe0]">Cosa riceve {nome}, parola per parola</summary>
          <pre className="mt-1 whitespace-pre-wrap break-words font-sans text-[#b5a998]">{rispostaPer(l, bozza)}</pre>
        </details>
      )}
    </div>
  );
}

/** Come l'ha scritto il senior: cosa ha visto, da dove viene, cosa cambia. Sopra quando manca la versione semplice, nei dettagli quando c'è. */
function ComeLHaScritto({ sp }: { sp: ReturnType<typeof spiegaLavoro> }) {
  return (
    <>
      {(sp.vista || sp.fonti.length > 0) && (
        <div>
          <div className={ETICHETTA}>Cosa ha visto</div>
          {sp.vista && <p className="m-0 mt-0.5 text-sm leading-snug text-[#e6dccf] break-words">{sp.vista}</p>}
          {sp.fonti.length > 0 && (
            <p className="m-0 mt-1 text-xs leading-snug text-[#9d9282] break-words">
              {sp.fonti.length === 1 ? "Da dove viene" : "Da dove vengono"}: {sp.fonti.join(" · ")}
            </p>
          )}
        </div>
      )}
      {sp.cambia && (
        <div>
          <div className={ETICHETTA}>Cosa cambia</div>
          <p className="m-0 mt-0.5 text-sm leading-snug text-[#e6dccf] break-words">{sp.cambia}</p>
        </div>
      )}
    </>
  );
}

/** Nel profilo di un senior: i lavori trovati per lui, da mettere nella sua casella con un tocco. */
export function TrovatiDelSenior({ senior, lt, metti }: { senior: string; lt: LavoriTrovatiStato; metti: (testo: string) => void }) {
  const suoi = ordinePerData(lt.trovati?.lavori ?? [], lt.trovati?.marketplace_letto).filter((l) => l.senior === senior && aperto(l) && !lt.archiviati.includes(l.id));
  return suoi.length > 0 ? (
    <div>
      <h3 className="text-[13px] font-semibold">Lavori che ha trovato da fare</h3>
      <ul className="mt-1 space-y-1 text-sm">
        {suoi.slice(0, 5).map((l) => (
          <li key={l.id} className="flex items-start gap-2">
            <span aria-hidden className="mt-1.5 inline-block w-2 h-2 rounded-full shrink-0" style={{ background: COLORE_TROVATO[l.colore].colore }} />
            <span className="min-w-0">
              <span className="font-medium" title={l.semplice ? l.titolo : undefined}>
                {l.semplice?.titolo ?? l.titolo}
              </span>
              {l.stato !== "affidato" ? (
                <button type="button" onClick={() => metti(l.compito)} className="ml-2 text-xs underline text-[#b5a998] hover:text-[#f3ebe0]">
                  Mettilo nella casella
                </button>
              ) : (
                <span className="ml-2 text-xs text-[#9d9282]">affidato</span>
              )}
              {l.promessa && (
                <span className={`block text-xs ${l.promessa.ritardo > 0 ? "text-[#ef6b7d] font-semibold" : "text-[#9d9282]"}`}>{parolePromessa(l)}</span>
              )}
              {l.promessaNonValida && <span className="block text-xs text-[#ef6b7d] font-semibold">{paroleNonValida(l)}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
}
