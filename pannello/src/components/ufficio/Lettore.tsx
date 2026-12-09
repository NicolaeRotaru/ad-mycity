"use client";

/**
 * IL LETTORE DELLE RISPOSTE (Nicola, 9/12/2026: «devo poter fare cose magiche»).
 *
 * La risposta di un senior a un compito, a tutta pagina e intera: l'elenco dei compiti la porta tagliata a 8000
 * lettere, qui si chiede intera a /api/ufficio/compito/risposta. In cima quello che tocca a Nicola, se c'è; sotto la
 * risposta formattata (titoli, elenchi, tabelle), con i salti ai titoli, la lettura ad alta voce, la copia, e le
 * frecce per passare alla risposta prima o dopo.
 *
 * Rispondere si fa da qui: le risposte che il senior stesso suggerisce («scrivi «ok giri 10 negozi nuovi»») diventano
 * bottoni che SCRIVONO nella casella, non mandano. Il messaggio parte solo con «Manda» (prima mostri, poi esegui),
 * nella stessa chat del compito, allo stesso senior.
 *
 * Le regole del testo (dove sta «Tocca a te», quali frasi sono risposte pronte) sono in @/lib/ufficio/risposta,
 * provate da lib/ufficio-risposta.test.mts.
 *
 * Armonia nascosta (skill `armonia`): colonna di lettura di 610 px, spazi 8-13-21-34, tempi multipli di 111 ms.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MarkdownPigro from "@/components/MarkdownPigro";
import Microfono from "./Microfono";
import type { CompitoUfficio } from "@/lib/ufficio/compito";
import { MAX_TESTO } from "@/lib/ufficio/compito";
import { chiedeQualcosa, durata, esitoDi, leggiPunto, paroleErrore, risposteSuggerite, titoliDi } from "@/lib/ufficio/risposta";

const CSS = `
.uf-let{position:fixed;inset:0;z-index:60;display:flex;justify-content:center;background:rgba(10,8,6,0.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:uf-let-in .222s ease-out}
.uf-let-carta{position:relative;display:flex;flex-direction:column;width:100%;max-width:760px;height:100%;background:#1f1915;border-left:1px solid rgba(255,236,214,0.07);border-right:1px solid rgba(255,236,214,0.07);box-shadow:0 34px 89px rgba(0,0,0,0.55)}
@media (min-width:900px){.uf-let{padding:21px}.uf-let-carta{height:calc(100% - 0px);border-radius:21px;border:1px solid rgba(255,236,214,0.08)}}
@keyframes uf-let-in{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.uf-let{animation:none}}
`;

/** Le risposte intere già lette in questa visita: riaprirne una non la richiede di nuovo. */
const intere = new Map<string, string | null>();

/** Il testo per la voce: senza i segni del Markdown, a frasi di al massimo 200 lettere (Chrome taglia le frasi lunghe). */
function frasiDaLeggere(md: string): string[] {
  const pulito = md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\|?[-:| ]+\|?\s*$/gm, " ")
    .replace(/\|/g, ", ")
    .replace(/[*_~>]/g, "")
    .replace(/https?:\/\/\S+/g, "un collegamento");
  const frasi: string[] = [];
  for (const blocco of pulito.split(/\n+/)) {
    const t = blocco.trim();
    if (!t) continue;
    for (const f of t.match(/[^.!?;:]+[.!?;:]*/g) ?? [t]) {
      let resto = f.trim();
      while (resto.length > 200) {
        const i = resto.lastIndexOf(" ", 200);
        frasi.push(resto.slice(0, i > 60 ? i : 200));
        resto = resto.slice(i > 60 ? i + 1 : 200);
      }
      if (resto) frasi.push(resto);
    }
  }
  return frasi;
}

type Props = {
  compito: CompitoUfficio;
  /** L'elenco in cui si muovono le frecce (la posta), dal più nuovo. */
  lista: CompitoUfficio[];
  nomeDi: (n: string) => string;
  colore: string;
  fermo: boolean;
  onChiudi: () => void;
  onVai: (id: string) => void;
  /** Manda la risposta nella chat del compito. Torna l'esito in parole. */
  onRispondi: (c: CompitoUfficio, testo: string) => Promise<{ ok: boolean; messaggio: string }>;
  onApriChat: (c: CompitoUfficio) => void;
  onApriSenior: (nome: string) => void;
};

export default function Lettore({ compito: c, lista, nomeDi, colore, fermo, onChiudi, onVai, onRispondi, onApriChat, onApriSenior }: Props) {
  const chiave = `${c.id}|${c.aggiornato}`;
  const [intero, setIntero] = useState<string | null | undefined>(() => (intere.has(chiave) ? intere.get(chiave) : undefined));
  const [erroreLettura, setErroreLettura] = useState<string | null>(null);
  const corpoRef = useRef<HTMLDivElement | null>(null);
  const chiudiRef = useRef<HTMLButtonElement | null>(null);
  const casellaRef = useRef<HTMLTextAreaElement | null>(null);
  const [avanzamento, setAvanzamento] = useState(0);
  const [voce, setVoce] = useState(false);
  const [copiato, setCopiato] = useState(false);
  const [bozza, setBozza] = useState("");
  const [invio, setInvio] = useState<{ stato: "fermo" | "invio" | "ok" | "errore"; messaggio?: string }>({ stato: "fermo" });

  // La risposta intera: serve quando l'elenco l'ha tagliata (8000 lettere) o l'ha schiacciata su una riga (le corte).
  const tagliata = !c.risposta || c.risposta.length >= 7999;
  useEffect(() => {
    setErroreLettura(null);
    if (intere.has(chiave)) {
      setIntero(intere.get(chiave));
      return;
    }
    setIntero(undefined);
    if (!tagliata || (c.stato !== "fatto" && c.stato !== "errore")) return;
    let vivo = true;
    fetch(`/api/ufficio/compito/risposta?id=${encodeURIComponent(c.id)}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => null);
        if (!vivo) return;
        if (r.status === 401) return setErroreLettura("Il login è scaduto: ricarica la pagina per leggere la risposta intera.");
        if (!r.ok || !j?.ok) return setErroreLettura(j?.error || "Non riesco a leggere la risposta intera: qui sotto c'è quella dell'elenco.");
        const t = typeof j.risposta === "string" ? j.risposta : null;
        intere.set(chiave, t);
        setIntero(t);
      })
      .catch(() => vivo && setErroreLettura("Non raggiungo il Pannello: qui sotto c'è la risposta dell'elenco."));
    return () => {
      vivo = false;
    };
  }, [chiave, c.id, c.stato, tagliata]);

  const testo = (intero ?? c.risposta ?? c.esito ?? "").trim();
  const esito = esitoDi({ ...c, risposta: testo });
  const punto = useMemo(() => leggiPunto(testo), [testo]);
  const chiede = c.stato === "fatto" && chiedeQualcosa(punto.toccaATe);
  const suggerite = useMemo(() => (c.stato === "fatto" ? risposteSuggerite(testo) : []), [testo, c.stato]);
  const titoli = useMemo(() => titoliDi(testo).slice(0, 13), [testo]);
  const parole = testo ? testo.split(/\s+/).length : 0;
  const minuti = Math.max(1, Math.round(parole / 220));
  const tempo = c.stato === "fatto" || c.stato === "errore" ? durata(c.creato, c.aggiornato) : null;
  const i = lista.findIndex((x) => x.id === c.id);
  const prima = i > 0 ? lista[i - 1] : null;
  const dopo = i >= 0 && i < lista.length - 1 ? lista[i + 1] : null;
  const chi = c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi);
  const ora = (iso: string) => new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  // Chi apre il lettore ci entra con la tastiera: il fuoco va sul «chiudi», e torna dov'era quando si chiude.
  useEffect(() => {
    const prima = document.activeElement as HTMLElement | null;
    chiudiRef.current?.focus();
    const scorri = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = scorri;
      prima?.focus?.();
    };
  }, []);

  // Cambiando risposta si riparte dall'alto, a voce spenta, con la casella vuota.
  useEffect(() => {
    corpoRef.current?.scrollTo({ top: 0 });
    setAvanzamento(0);
    setBozza("");
    setInvio({ stato: "fermo" });
    setCopiato(false);
  }, [c.id]);

  const zitto = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoce(false);
  }, []);
  useEffect(() => zitto, [c.id, zitto]);

  const leggiAVoce = () => {
    if (!("speechSynthesis" in window)) return;
    if (voce) return zitto();
    const sintesi = window.speechSynthesis;
    sintesi.cancel();
    const italiana = sintesi.getVoices().find((v) => v.lang?.toLowerCase().startsWith("it"));
    const frasi = frasiDaLeggere(`${chi} risponde. ${testo}`);
    frasi.forEach((f, k) => {
      const u = new SpeechSynthesisUtterance(f);
      u.lang = "it-IT";
      if (italiana) u.voice = italiana;
      u.rate = 1.05;
      if (k === frasi.length - 1) u.onend = () => setVoce(false);
      u.onerror = () => setVoce(false);
      sintesi.speak(u);
    });
    setVoce(true);
  };

  const copia = async () => {
    try {
      await navigator.clipboard.writeText(testo);
      setCopiato(true);
      window.setTimeout(() => setCopiato(false), 2_220);
    } catch {
      window.prompt("Copia la risposta:", testo.slice(0, 4000));
    }
  };

  const vaiATitolo = (k: number) => {
    const h = corpoRef.current?.querySelectorAll(".uf-md h1, .uf-md h2, .uf-md h3, .uf-md h4")[k] as HTMLElement | undefined;
    h?.scrollIntoView({ block: "start", behavior: fermo ? "auto" : "smooth" });
  };

  const scrivi = (t: string) => {
    setBozza(t);
    setInvio({ stato: "fermo" });
    requestAnimationFrame(() => {
      const el = casellaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(t.length, t.length);
      el.scrollIntoView({ block: "nearest", behavior: fermo ? "auto" : "smooth" });
    });
  };
  const manda = async () => {
    const t = bozza.trim();
    if (t.length < 2 || invio.stato === "invio") return;
    setInvio({ stato: "invio" });
    const r = await onRispondi(c, t);
    setInvio({ stato: r.ok ? "ok" : "errore", messaggio: r.messaggio });
    if (r.ok) setBozza("");
  };

  // Esc chiude, ← e → passano alla risposta prima o dopo (non mentre si scrive). Il lettore risponde per primo:
  // l'Esc dell'ufficio (che scorda la scelta sulla pianta) non deve scattare insieme.
  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      const scrive = (e.target as HTMLElement | null)?.closest?.("textarea, input, select");
      if (e.key === "Escape") {
        e.stopPropagation();
        if (scrive && bozza) return (e.target as HTMLElement).blur();
        zitto();
        onChiudi();
      } else if (!scrive && e.key === "ArrowLeft" && prima) {
        e.preventDefault();
        onVai(prima.id);
      } else if (!scrive && e.key === "ArrowRight" && dopo) {
        e.preventDefault();
        onVai(dopo.id);
      }
    };
    window.addEventListener("keydown", tasto, true);
    return () => window.removeEventListener("keydown", tasto, true);
  }, [prima, dopo, onVai, onChiudi, zitto, bozza]);

  const puoParlare = typeof window !== "undefined" && "speechSynthesis" in window;
  const tasto = "inline-flex h-[34px] items-center gap-[5px] rounded-[10px] border px-[10px] text-[13px] font-semibold text-[#f3ebe0] bg-transparent";
  const bordo = { borderColor: "rgba(255,236,214,0.12)" };

  return (
    <div
      className="uf-let"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uf-let-titolo"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          zitto();
          onChiudi();
        }
      }}
    >
      <style>{CSS}</style>
      <div className="uf-let-carta">
        <div aria-hidden className="absolute left-0 right-0 top-0 h-[3px] overflow-hidden rounded-t-[21px]">
          <div className="h-full bg-[#e9a084]" style={{ width: `${Math.round(avanzamento * 100)}%`, transition: fermo ? "none" : "width .111s linear" }} />
        </div>
        <header className="flex flex-none flex-wrap items-center gap-[8px] border-b px-[21px] pb-[13px] pt-[16px]" style={{ borderColor: "rgba(255,236,214,0.08)" }}>
          <button ref={chiudiRef} type="button" onClick={() => (zitto(), onChiudi())} aria-label="Chiudi il lettore (Esc)" className={tasto} style={bordo}>
            ✕
          </button>
          {/* Almeno 200 punti per il nome: sul telefono i bottoni vanno a capo invece di schiacciarlo a zero (collaudo del 9/12). */}
          <div className="flex min-w-[200px] flex-1 flex-col">
            <h2 id="uf-let-titolo" className="m-0 flex min-w-0 items-center gap-[8px] text-[17px] font-extrabold leading-tight">
              <span aria-hidden className="h-[10px] w-[10px] flex-none rounded-full" style={{ background: colore }} />
              <button type="button" onClick={() => (c.squadra ? null : onApriSenior(c.chi))} className="truncate border-0 bg-transparent p-0 text-left font-extrabold text-[#fff6ea] hover:underline">
                {chi}
              </button>
              <span className="flex-none rounded-full px-[8px] py-[2px] text-[11px] font-bold" style={{ background: `${esito.colore}26`, color: esito.colore }}>
                {esito.parola}
              </span>
            </h2>
            <span className="truncate text-[12px] text-[#b5a998]">
              Dato il {ora(c.creato)}
              {tempo ? (c.stato === "errore" ? ` · si è fermato ${tempo.replace(/^in /, "dopo ")}` : ` · ha risposto ${tempo}`) : ""}
              {testo && (c.stato === "fatto" || c.stato === "errore") ? ` · ${minuti === 1 ? "un minuto" : `${minuti} minuti`} di lettura` : ""}
            </span>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-[5px]">
            {puoParlare && testo && (
              <button type="button" onClick={leggiAVoce} aria-pressed={voce} className={tasto} style={voce ? { ...bordo, background: "rgba(233,160,132,0.18)", color: "#ffc2a8" } : bordo}>
                {voce ? "■ Ferma" : "▶ Ascolta"}
              </button>
            )}
            {testo && (
              <button type="button" onClick={copia} className={tasto} style={bordo}>
                {copiato ? "Copiata" : "Copia"}
              </button>
            )}
            <button type="button" onClick={() => onVai(prima?.id ?? c.id)} disabled={!prima} aria-label="Risposta più nuova (freccia sinistra)" className={`${tasto} disabled:opacity-40`} style={bordo}>
              ‹
            </button>
            <span className="min-w-[44px] text-center text-[12px] tabular-nums text-[#9d9282]">{i >= 0 ? `${i + 1} di ${lista.length}` : ""}</span>
            <button type="button" onClick={() => onVai(dopo?.id ?? c.id)} disabled={!dopo} aria-label="Risposta più vecchia (freccia destra)" className={`${tasto} disabled:opacity-40`} style={bordo}>
              ›
            </button>
          </div>
        </header>

        <div
          ref={corpoRef}
          className="uf-scroll min-h-0 flex-1 overflow-y-auto px-[21px] pb-[34px] pt-[21px]"
          onScroll={(e) => {
            const el = e.currentTarget;
            const tot = el.scrollHeight - el.clientHeight;
            setAvanzamento(tot > 0 ? Math.min(1, el.scrollTop / tot) : 1);
          }}
        >
          <div className="mx-auto flex max-w-[610px] flex-col gap-[21px]">
            <figure className="m-0 rounded-[13px] px-[16px] py-[13px]" style={{ background: "rgba(91,51,38,0.45)" }}>
              <figcaption className="mb-[5px] text-[11px] font-bold uppercase tracking-[0.08em] text-[#e9a084]">Il compito che hai dato</figcaption>
              <blockquote className="m-0 whitespace-pre-wrap break-words text-[14px] leading-[1.5] text-[#f3ebe0]">{c.testo}</blockquote>
            </figure>

            {c.stato === "in_attesa" || c.stato === "in_corso" ? (
              <p className="m-0 text-[15px] leading-[1.6] text-[#d9cfc2]">
                {c.stato === "in_attesa" ? `Il compito è in coda: ${chi} non l'ha ancora preso.` : `${chi} ci sta lavorando.`} La risposta compare qui appena arriva: la pagina controlla da sola.
                {c.esito ? ` Ultima nota: «${c.esito}»` : ""}
              </p>
            ) : c.stato === "errore" ? (
              <div className="rounded-[13px] border px-[16px] py-[13px]" style={{ borderColor: "rgba(239,107,125,0.45)", background: "rgba(239,107,125,0.08)" }}>
                <div className="mb-[5px] text-[13px] font-bold text-[#ef6b7d]">Non è andato a buon fine</div>
                <p className="m-0 text-[15px] leading-[1.6] text-[#f3ebe0]">{paroleErrore(testo) || "Il compito si è fermato senza dire perché."}</p>
                <button type="button" onClick={() => scrivi(c.testo)} className="mt-[13px] inline-flex h-[34px] items-center rounded-[10px] border-0 bg-[#b35e44] px-[13px] text-[13px] font-bold text-white">
                  Rimettilo nella casella
                </button>
              </div>
            ) : null}

            {chiede && (
              <section aria-label="Tocca a te" className="rounded-[13px] border-2 px-[16px] py-[13px]" style={{ borderColor: "rgba(244,194,91,0.6)", background: "rgba(244,194,91,0.08)" }}>
                <div className="mb-[5px] text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#f4c25b]">Tocca a te</div>
                <p className="m-0 whitespace-pre-wrap text-[15px] leading-[1.6] text-[#fff6ea]">{punto.toccaATe}</p>
                {suggerite.length > 0 && (
                  <div className="mt-[13px] flex flex-wrap gap-[8px]">
                    {suggerite.map((s) => (
                      <button key={s} type="button" onClick={() => scrivi(s)} className="inline-flex min-h-[34px] items-center rounded-[10px] border-0 bg-[#f4c25b] px-[13px] text-[13px] font-bold text-[#1a1410]">
                        Rispondi «{s}»
                      </button>
                    ))}
                    <span className="self-center text-[12px] text-[#b5a998]">Lo scrive nella casella: parte solo con «Manda».</span>
                  </div>
                )}
              </section>
            )}

            {(punto.fatto || punto.inCorso || punto.quandoVuoi) && c.stato === "fatto" && (
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-[13px] gap-y-[5px] text-[14px] leading-[1.5]">
                {punto.fatto && (
                  <>
                    <dt className="font-bold text-[#6cc17a]">Fatto</dt>
                    <dd className="m-0 text-[#e9dfd2]">{punto.fatto}</dd>
                  </>
                )}
                {punto.inCorso && (
                  <>
                    <dt className="font-bold text-[#3cc0b0]">In corso</dt>
                    <dd className="m-0 text-[#e9dfd2]">{punto.inCorso}</dd>
                  </>
                )}
                {punto.quandoVuoi && (
                  <>
                    <dt className="font-bold text-[#b5a998]">Quando vuoi</dt>
                    <dd className="m-0 text-[#e9dfd2]">{punto.quandoVuoi}</dd>
                  </>
                )}
              </dl>
            )}

            {titoli.length > 1 && (
              <nav aria-label="Vai a un titolo" className="flex flex-wrap gap-[5px]">
                {titoli.map((t, k) => (
                  <button key={`${k}-${t}`} type="button" onClick={() => vaiATitolo(k)} className="rounded-full border bg-transparent px-[10px] py-[3px] text-[12px] text-[#d9cfc2]" style={bordo}>
                    {t}
                  </button>
                ))}
              </nav>
            )}

            {erroreLettura && <p className="m-0 text-[13px] text-[#f0b04f]">{erroreLettura}</p>}
            {c.stato === "fatto" && (
              <article className="uf-md">
                {intero === undefined && tagliata && !erroreLettura ? <p className="text-[#9d9282]">Leggo la risposta intera…</p> : null}
                {testo ? <MarkdownPigro>{testo}</MarkdownPigro> : <p className="text-[#9d9282]">La risposta è vuota.</p>}
              </article>
            )}

            <form
              className="flex flex-col gap-[8px] border-t pt-[21px]"
              style={{ borderColor: "rgba(255,236,214,0.08)" }}
              onSubmit={(e) => {
                e.preventDefault();
                manda();
              }}
            >
              <label htmlFor="uf-let-risposta" className="text-[14px] font-bold">
                Rispondi a {chi}
              </label>
              <textarea
                id="uf-let-risposta"
                ref={casellaRef}
                value={bozza}
                maxLength={MAX_TESTO}
                rows={3}
                onChange={(e) => {
                  setBozza(e.target.value);
                  if (invio.stato !== "invio") setInvio({ stato: "fermo" });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    manda();
                  }
                }}
                placeholder="Scrivi qui: va nella stessa chat, e chi ha risposto ricorda il compito. Basta anche «sì»."
                className="uf-campo resize-y"
              />
              <div className="flex flex-wrap items-center gap-[10px]">
                <button type="submit" disabled={bozza.trim().length < 2 || invio.stato === "invio"} className="uf-bott uf-p">
                  {invio.stato === "invio" ? "Lo mando…" : "Manda"}
                </button>
                <Microfono
                  per={`la risposta a ${chi}`}
                  valore={bozza}
                  onCambia={(t) => {
                    setBozza(t);
                    if (invio.stato !== "invio") setInvio({ stato: "fermo" });
                  }}
                  onErrore={(m) => setInvio({ stato: "errore", messaggio: m })}
                />
                <button type="button" onClick={() => onApriChat(c)} className="border-0 bg-transparent p-0 text-[13px] font-semibold text-[#e9a084] underline">
                  Apri la chat
                </button>
                <span className="text-[12px] text-[#9d9282]">Ctrl+Invio per mandarlo</span>
              </div>
              {invio.messaggio && (
                <p role="status" className="m-0 text-[13px]" style={{ color: invio.stato === "errore" ? "#ef6b7d" : "#6cc17a" }}>
                  {invio.messaggio}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
