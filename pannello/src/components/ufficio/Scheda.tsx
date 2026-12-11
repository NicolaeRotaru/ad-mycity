"use client";

/**
 * LA SCHEDA DEL SENIOR — la colonna accanto alla pianta quando scegli qualcuno (anteprima del 9/12/2026).
 *
 * Avatar, stato, stanza, descrizione, la striscia dei 30 giorni, l'ultima mossa, «Ha chiesto lavoro a» e «Gli hanno
 * chiesto lavoro» (i fili veri della pianta, dal cartellino: l'11/12/2026 Nicola ha voluto i fili sul lavoro chiesto
 * davvero, non sulla rubrica), «Cosa sa fare», «Se non è lavoro suo, lo passa a» (la rubrica del mansionario, per
 * intero) e «Dai un compito a», che riceve dal guscio la casella vera della coda (/api/ufficio/compito): qui c'è solo
 * il disegno, la logica dell'invio resta una sola.
 * Niente numeri inventati: se la striscia dei 30 giorni non arriva dai dati, lo dice.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { COL, NOME_ST } from "./disegno/base";
import { disegnaInPiedi } from "./disegno/persone";
import type { Lettera, ProfiloCorto } from "@/lib/ufficio/dal-vivo";
import { fraseSenzaFili, periodoFili, type Filo, type FiliDi } from "@/lib/ufficio/stato";

const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
export function giornoBreve(g: string): string {
  const p = g.split("-");
  return `${Number(p[2])} ${MESI[Number(p[1]) - 1] ?? ""}`;
}
export function quando(iso: string | null | undefined): string {
  if (!iso) return "mai";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "mai";
  const p = d
    .toLocaleString("en-GB", { timeZone: "Europe/Rome", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })
    .replace(",", "")
    .split(/[ /:]+/);
  return `${Number(p[0])} ${MESI[Number(p[1]) - 1]} · ${p[2]}:${p[3]}`;
}

/** L'omino del senior, in piedi, nello stesso disegno della pianta. */
export function Avatar({ nome, lato = 58 }: { nome: string; lato?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = lato * dpr;
    c.height = lato * dpr;
    const k = (lato / 58) * 22;
    g.setTransform(dpr * k, 0, 0, dpr * k, (dpr * lato) / 2, dpr * lato * (50 / 58));
    disegnaInPiedi(g, nome, 0, 0, 0, false, 0);
  }, [nome, lato]);
  return <canvas ref={ref} aria-hidden="true" className="flex-none rounded-[16px]" style={{ width: lato, height: lato, background: "rgba(255,236,214,0.07)" }} />;
}

type Props = {
  nome: string;
  profilo: ProfiloCorto | null;
  lettera: Lettera;
  /** Esiti per giorno di questo senior, dal più vecchio a oggi. Vuoto = il dato non arriva. */
  serie: number[];
  giorni: string[];
  /** Il lavoro che sta facendo davvero adesso (camminata o posto speciale), se c'è. */
  dove: string | null;
  onCollega: (nome: string) => void;
  /** A chi ha chiesto lavoro e chi l'ha chiesto a lui negli ultimi 30 giorni (stato.ts, `filiDi`). null = dato che non arriva. */
  fili?: FiliDi | null;
  onChiudi: () => void;
  compito: ReactNode;
  /** Il posto per la scrivania del senior e i lavori che ha trovato da solo (#1267). */
  scrivania?: ReactNode;
  elenco?: ReactNode;
};

const CELLA = ["rgba(255,236,214,0.06)", "rgba(233,160,132,0.45)", "rgba(233,160,132,0.7)", "#e9a084"];

/** «3 volte · l'ultima 11 dic · 21:30» */
function volteEQuando(f: Filo): string {
  return `${f.volte === 1 ? "una volta" : `${f.volte} volte`} · l'ultima ${quando(f.ultima)}`;
}

/** Un elenco di fili: ogni collega apre la sua scheda. */
function ElencoFili({ titolo, lista, onCollega }: { titolo: string; lista: Filo[]; onCollega: (nome: string) => void }) {
  return (
    <div className="flex flex-col gap-[8px]">
      <h3 className="m-0 text-[13px] font-bold">{titolo}</h3>
      <div className="flex flex-col gap-[5px]">
        {lista.map((f) => (
          <button
            key={f.a}
            type="button"
            onClick={() => onCollega(f.a)}
            title={`Apri la scheda di ${f.a}`}
            className="uf-g flex min-h-[32px] w-full items-baseline justify-between gap-[10px] rounded-[8px] border bg-transparent px-[10px] py-[6px] text-left text-[12px] leading-[1.35] text-[#f3ebe0]"
            style={{ borderColor: "rgba(233,160,132,0.4)" }}
          >
            <strong className="[overflow-wrap:anywhere]">{f.a}</strong>
            <span className="flex-none text-[#b5a998]">{volteEQuando(f)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Scheda({ nome, profilo, lettera, serie, giorni, dove, onCollega, fili, onChiudi, compito, scrivania, elenco }: Props) {
  const P = profilo;
  const H = serie.slice(-30);
  const G = giorni.slice(-30);
  const nAtt = H.reduce((a, b) => a + b, 0);
  const testoAtt = !H.length ? "dato da collegare" : nAtt ? `${nAtt} ${nAtt === 1 ? "traccia" : "tracce"} di lavoro in 30 giorni` : "nessuna traccia in 30 giorni";
  return (
    <div className="flex flex-col gap-[16px]" aria-label={`La scheda di ${nome}`}>
      {/* Il nome ha tutta la riga accanto alla faccia: lo stato scende sotto, così un nome lungo non si spezza
          a metà parola (sul telefono «commercialista» andava a capo come «commerci/alista»). */}
      <div className="flex items-center gap-[13px]">
        <Avatar nome={nome} />
        <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
          <h2 lang="it" className="m-0 text-[21px] font-extrabold leading-[1.2] tracking-tight" style={{ overflowWrap: "break-word", hyphens: "auto" }}>
            {nome}
          </h2>
          <span className="flex flex-wrap items-center gap-x-[8px] gap-y-[3px] text-[13px] text-[#b5a998]">
            <span className="inline-flex flex-none items-center gap-[6px] rounded-full px-[10px] py-[3px] text-[12px] font-semibold text-[#f3ebe0]" style={{ background: "rgba(255,236,214,0.07)" }}>
              <span aria-hidden className="h-[8px] w-[8px] rounded-full" style={{ background: COL[lettera] }} />
              {NOME_ST[lettera]}
            </span>
            {P?.st ?? "—"}
          </span>
        </div>
      </div>
      {dove && <p className="m-0 text-[13px] text-[#f4c25b]">Adesso: {dove}</p>}
      <p className="m-0 text-[14px] leading-[1.55] text-[#d9cfc2]">{(P?.de || "Nessuna descrizione nel mansionario.").replace(/^Usa per /, "Si occupa di ").slice(0, 200)}</p>

      <div className="flex flex-col gap-[8px]">
        <div className="flex justify-between text-[12px]">
          <span className="font-bold">Attività · ultimi 30 giorni</span>
          <span className="text-[#b5a998]">{testoAtt}</span>
        </div>
        <div role="img" aria-label={testoAtt} className="flex gap-[3px]">
          {Array.from({ length: 30 }, (_, i) => {
            const v = H[i] ?? 0;
            return <span key={i} title={G[i] ? `${giornoBreve(G[i])}: ${v}` : undefined} className="h-[21px] flex-1 rounded-[4px]" style={{ background: H.length ? CELLA[Math.min(3, v)] : "rgba(255,236,214,0.04)" }} />;
          })}
        </div>
      </div>

      <div className="flex gap-[8px]">
        <div className="flex-1 rounded-[13px] px-[13px] py-[10px]" style={{ background: "rgba(0,0,0,0.22)" }}>
          <div className="text-[11px] text-[#9d9282]">Esiti scritti</div>
          <div className="text-[21px] font-extrabold tabular-nums">{P?.es == null ? "—" : P.es}</div>
        </div>
        <div className="min-w-0 rounded-[13px] px-[13px] py-[10px]" style={{ flex: 1.618, background: "rgba(0,0,0,0.22)" }}>
          <div className="text-[11px] text-[#9d9282]">Ultima mossa</div>
          <div className="mt-[3px] text-[14px] font-bold">{quando(P?.q)}</div>
          <div title={P?.c || undefined} className="truncate text-[12px] text-[#b5a998]">
            {P?.c || "nessuna traccia"}
          </div>
        </div>
      </div>

      {/* I fili della pianta, scritti (Nicola, 11/12/2026): a chi ha chiesto lavoro davvero, non la rubrica qui sotto. */}
      {/* Un elenco vuoto non vuol dire «nessuno»: la frase dice cosa è annotato e da quando (collaudo lente A, 11/12). */}
      {fili && fili.chiesti.length > 0 && (
        <ElencoFili titolo={`Ha chiesto lavoro a · ${periodoFili(fili.dal, Date.now())}`} lista={fili.chiesti} onCollega={onCollega} />
      )}
      {fili && fili.chiesti.length === 0 && <p className="m-0 text-[13px] leading-[1.5] text-[#b5a998]">{fraseSenzaFili(fili.dal, Date.now())}</p>}
      {fili && fili.daChi.length > 0 && (
        <ElencoFili titolo={`Gli hanno chiesto lavoro · ${periodoFili(fili.dal, Date.now())}`} lista={fili.daChi} onCollega={onCollega} />
      )}

      {!!P?.sa.length && (
        <div className="flex flex-col gap-[8px]">
          <h3 className="m-0 text-[13px] font-bold">Cosa sa fare</h3>
          <div className="flex flex-wrap gap-[5px]">
            {P.sa.slice(0, 4).map((t) => (
              <span key={t} className="rounded-[8px] px-[10px] py-[5px] text-[12px] leading-[1.35] text-[#e6dccf]" style={{ background: "rgba(255,236,214,0.07)" }}>
                {t.length > 60 ? `${t.slice(0, 59)}…` : t}
              </span>
            ))}
          </div>
        </div>
      )}

      {!!P?.ri.length && (
        <div className="flex flex-col gap-[8px]">
          <h3 className="m-0 text-[13px] font-bold">Se non è lavoro suo, lo passa a</h3>
          {/* Il motivo intero, mai tagliato: prima 462 motivi su 799 finivano coi tre puntini (Nicola, 11/12/2026). */}
          <div className="flex flex-col gap-[5px]">
            {P.ri.map(([per, a]) => (
              <button
                key={a + per}
                type="button"
                onClick={() => onCollega(a)}
                title={`Apri la scheda di ${a}`}
                className="uf-g flex min-h-[32px] w-full flex-col items-start gap-[1px] rounded-[8px] border bg-transparent px-[10px] py-[6px] text-left text-[12px] leading-[1.35] text-[#f3ebe0]"
                style={{ borderColor: "rgba(233,160,132,0.4)" }}
              >
                <strong>{a}</strong>
                {per && <span className="text-[#b5a998] [overflow-wrap:anywhere]">{per}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-[8px] border-t pt-[16px]" style={{ borderColor: "rgba(255,236,214,0.08)" }}>
        {compito}
        {P?.mo && <span className="text-[12px] leading-[1.4] text-[#9d9282]">{P.mo === "opus" ? "Modello forte: ragiona di più, costa di più." : P.mo === "sonnet" ? "Modello economico: veloce, costa meno." : ""}</span>}
      </div>
      {scrivania}
      {elenco}
      <button type="button" onClick={onChiudi} className="self-start border-0 bg-transparent p-0 text-[13px] font-bold text-[#e9a084]">
        ← Torna al punto
      </button>
    </div>
  );
}
