"use client";

/**
 * Una risposta della squadra nella chat dell'ufficio, formattata (Nicola, 9/12/2026: «che venga migliorato il
 * modo in cui viene scritto»). Prima il testo andava a schermo grezzo: «##» e «**» si leggevano come simboli.
 *
 * La divisione in sezioni è in @/lib/ufficio/risposta-chat (funzione pura, provata): il punto e «Cosa non ho
 * verificato» sempre aperti; in una risposta lunga le altre sezioni partono chiuse, con il titolo che fa da
 * indice. «Chi ci ha lavorato» e «Colleghi sentiti» in fondo, sempre visibili, e sotto l'avviso se la risposta è
 * stata tagliata. Un titolo senza niente sotto si mostra come titolo: niente sparisce.
 *
 * Il Markdown passa da MarkdownPigro (si scarica solo quando serve; nell'attesa si legge il testo semplice).
 * Niente HTML grezzo: react-markdown senza rehype-raw lo mostra come testo, e i link «javascript:» li toglie lui.
 */
import { useMemo, useState } from "react";
import type { Components } from "react-markdown";
import MarkdownPigro from "@/components/MarkdownPigro";
import { dividiRisposta } from "@/lib/ufficio/risposta-chat";
import { AVVISO_TAGLIO } from "@/lib/ufficio/compito";

const TITOLETTO = "mb-[5px] mt-[13px] text-[1em] font-bold leading-[1.35] text-[#fff6ea] first:mt-0";
const MD: Components = {
  h1: ({ node: _n, ...p }) => <h4 className={TITOLETTO} {...p} />,
  h2: ({ node: _n, ...p }) => <h4 className={TITOLETTO} {...p} />,
  h3: ({ node: _n, ...p }) => <h4 className={TITOLETTO} {...p} />,
  h4: ({ node: _n, ...p }) => <h4 className={TITOLETTO} {...p} />,
  h5: ({ node: _n, ...p }) => <h5 className={TITOLETTO} {...p} />,
  h6: ({ node: _n, ...p }) => <h6 className={TITOLETTO} {...p} />,
  p: ({ node: _n, ...p }) => <p className="my-[8px] first:mt-0 last:mb-0" {...p} />,
  ul: ({ node: _n, ...p }) => <ul className="my-[8px] list-disc space-y-[5px] pl-[21px] first:mt-0 last:mb-0" {...p} />,
  ol: ({ node: _n, ...p }) => <ol className="my-[8px] list-decimal space-y-[5px] pl-[21px] first:mt-0 last:mb-0" {...p} />,
  li: ({ node: _n, ...p }) => <li className="pl-[3px] marker:text-[#9d9282]" {...p} />,
  strong: ({ node: _n, ...p }) => <strong className="font-bold text-[#fff6ea]" {...p} />,
  // Un link che react-markdown ha svuotato («javascript:», «data:») non è più un link: senza indirizzo, aperto in una
  // scheda nuova, apriva una copia del Pannello (collaudo del 10/12/2026).
  a: ({ node: _n, href, ...p }) =>
    href ? <a className="text-[#e9a084] underline" href={href} target="_blank" rel="noreferrer noopener" {...p} /> : <span {...p} />,
  blockquote: ({ node: _n, ...p }) => <blockquote className="my-[8px] border-l-2 border-[#5b4a3e] pl-[13px] text-[#cfc4b6]" {...p} />,
  hr: () => <hr className="my-[13px] border-0 border-t border-[rgba(255,236,214,0.1)]" />,
  code: ({ node: _n, className, ...p }) =>
    className ? <code className={className} {...p} /> : <code className="rounded-[5px] bg-[rgba(0,0,0,0.3)] px-[5px] py-[1px] font-mono text-[0.9em]" {...p} />,
  pre: ({ node: _n, ...p }) => <pre className="my-[8px] overflow-x-auto rounded-[8px] bg-[rgba(0,0,0,0.3)] p-[8px] font-mono text-[12px] leading-[1.5]" {...p} />,
  table: ({ node: _n, ...p }) => (
    <div className="my-[8px] max-w-full overflow-x-auto">
      <table className="w-full border-collapse text-[0.92em]" {...p} />
    </div>
  ),
  th: ({ node: _n, ...p }) => <th className="border border-[rgba(255,236,214,0.12)] px-[8px] py-[5px] text-left align-top font-bold text-[#fff6ea]" {...p} />,
  td: ({ node: _n, ...p }) => <td className="border border-[rgba(255,236,214,0.12)] px-[8px] py-[5px] align-top" {...p} />,
};

const Testo = ({ children }: { children: string }) => (
  <MarkdownPigro aCapo components={MD}>
    {children}
  </MarkdownPigro>
);

export default function RispostaChat({ testo }: { testo: string }) {
  const d = useMemo(() => dividiRisposta(testo), [testo]);
  const [aperte, setAperte] = useState<ReadonlySet<number>>(() => new Set());
  const chiudibili = d.lunga ? d.sezioni.flatMap((s, i) => (s.aperta || !s.corpo ? [] : [i])) : [];
  const tutteAperte = chiudibili.length > 0 && chiudibili.every((i) => aperte.has(i));
  const gira = (i: number) =>
    setAperte((a) => {
      const n = new Set(a);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <div className="uf-risposta break-words [overflow-wrap:anywhere]">
      {d.inizio && <Testo>{d.inizio}</Testo>}
      {d.sezioni.map((s, i) => {
        const punto = /^il punto/i.test(s.titolo);
        if (!chiudibili.includes(i))
          return (
            <section
              key={i}
              className={punto ? "my-[8px] rounded-[10px] px-[13px] py-[10px] first:mt-0" : "mt-[13px] first:mt-0"}
              style={punto ? { background: "rgba(233,160,132,0.06)", borderLeft: "2px solid #e9a084" } : undefined}
            >
              <h3 className="m-0 mb-[5px] text-[1.02em] font-extrabold leading-[1.35] text-[#fff6ea]">{s.titolo}</h3>
              {s.corpo && <Testo>{s.corpo}</Testo>}
            </section>
          );
        const aperta = aperte.has(i);
        return (
          <section key={i} className="border-t border-[rgba(255,236,214,0.08)] first:border-t-0">
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={aperta}
                onClick={() => gira(i)}
                className="flex w-full items-start gap-[8px] border-0 bg-transparent px-0 py-[8px] text-left text-[1em] font-bold leading-[1.35] text-[#f3ebe0]"
              >
                <span aria-hidden className="mt-[1px] inline-block w-[13px] flex-none text-[#e9a084] transition-transform" style={{ transform: aperta ? "rotate(90deg)" : "none" }}>
                  ›
                </span>
                <span className="flex-1">{s.titolo}</span>
              </button>
            </h3>
            {aperta && (
              <div className="pb-[10px] pl-[21px]">
                <Testo>{s.corpo}</Testo>
              </div>
            )}
          </section>
        );
      })}
      {chiudibili.length >= 2 && (
        <button
          type="button"
          onClick={() => setAperte(tutteAperte ? new Set() : new Set(chiudibili))}
          className="mt-[5px] border-0 bg-transparent p-0 text-[12px] text-[#e9a084] underline"
        >
          {tutteAperte ? "Chiudi le sezioni" : `Apri tutte le ${chiudibili.length} sezioni`}
        </button>
      )}
      {d.tagliata && (
        <p role="note" className="m-0 mt-[8px] rounded-[8px] px-[10px] py-[8px] text-[12px] leading-[1.5] text-[#f0b04f]" style={{ background: "rgba(240,176,79,0.08)" }}>
          {AVVISO_TAGLIO}
        </p>
      )}
      {d.piede.length > 0 && (
        <div className="mt-[8px] border-t border-[rgba(255,236,214,0.08)] pt-[5px] text-[12px] leading-[1.5] text-[#9d9282]">
          {d.piede.map((r, i) => (
            <div key={i}>{r}</div>
          ))}
        </div>
      )}
    </div>
  );
}
