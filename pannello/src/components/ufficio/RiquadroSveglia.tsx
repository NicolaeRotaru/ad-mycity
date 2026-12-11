"use client";

// IL RIQUADRO DELLA SVEGLIA DEI SENIOR (Nicola, 10/12/2026: «voglio che siano proprio tutti i senior che da soli si
// accendono, si svegliano»). Sta in un file suo, come la casella dei lavori trovati: la pagina Ufficio la rifà la sessione
// della grafica, e lì restano solo l'import e il punto dove si monta. Sola lettura: chiede GET /api/ufficio/sveglie (con
// il login) e mostra i conti delle ultime 24 ore contro i tetti e le ultime sveglie. Le regole sono in @/lib/ufficio/sveglia.
import { useCallback, useEffect, useState } from "react";

type Ultima = { id: string; ora: string; stato: string; senior: string[]; partita: boolean };
type Prova = { id: string; ora: string; righe: string[] };
type DatiSveglie = {
  ora: string;
  registro: { senior: number; attive: number; scritte: number; seniorConSegnali: string[] };
  pilota: string[];
  tetti: { ora: number; giorno: number; massimo: number };
  conti: { ultime_24_ore: number; rossi_24_ore: number; ultima_ora: number } | null;
  ultime: Ultima[] | null;
  /** Le tracce della prova: chi avrei svegliato, senza far partire niente (terzo collaudo). null = non lette. */
  prove?: Prova[] | null;
  /** Il guasto aperto: c'è solo quando l'ultima sveglia vera non è partita e dopo non ne è partita nessuna. */
  guasto_aperto?: { da: string; motivo: string };
};

const POLL_MS = 3 * 60_000;
const STATO: Record<string, string> = { in_attesa: "in coda", in_corso: "l'AD ci sta lavorando", fatto: "fatto", errore: "finito in errore", annullato: "annullato" };

export function RiquadroSveglia() {
  // undefined = la prima lettura non è ancora tornata; null = il Pannello non ha risposto; "login" = il login è scaduto.
  const [dati, setDati] = useState<DatiSveglie | null | "login" | undefined>(undefined);
  const ricarica = useCallback(async () => {
    try {
      const r = await fetch("/api/ufficio/sveglie", { cache: "no-store" });
      // Login scaduto (D7 del collaudo): prima il riquadro restava fermo su «Leggo la sveglia…», come se stesse leggendo.
      // Ora lo dice. Anche i conti di prima spariscono: fermi e senza avviso, sembrerebbero veri.
      if (r.status === 401) {
        setDati("login");
        return;
      }
      const j = await r.json();
      setDati(r.ok && j?.registro && j?.tetti ? j : null);
    } catch {
      setDati(null);
    }
  }, []);
  useEffect(() => {
    ricarica();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") ricarica();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [ricarica]);

  return (
    <section aria-label="La sveglia dei senior" className="flex flex-col gap-[8px] rounded-[13px] p-[13px]" style={{ background: "rgba(255,236,214,0.03)", border: "1px solid rgba(255,236,214,0.08)" }}>
      <h4 className="m-0 text-[15px] font-bold">La sveglia dei senior</h4>
      <p className="m-0 text-sm text-[#b5a998] max-w-[754px] leading-relaxed">
        I senior non restano accesi ad aspettare: quando un segnale vero scatta, la sveglia apre un compito per l&apos;AD e il senior giusto si alza.
        Prepara e non manda: quello che tocca clienti, negozi o soldi aspetta la tua firma.
      </p>
      {dati === undefined ? (
        <p className="m-0 text-sm text-[#9d9282]">Leggo la sveglia…</p>
      ) : dati === "login" ? (
        <p className="m-0 text-sm text-[#ef6b7d]">Il login è scaduto: entra di nuovo per vedere la sveglia.</p>
      ) : dati === null ? (
        <p className="m-0 text-sm text-[#ef6b7d]">Non riesco a leggere la sveglia: il Pannello non ha risposto. Riprovo fra 3 minuti.</p>
      ) : (
        <>
          <p className="m-0 text-sm text-[#f3ebe0]">
            {dati.conti == null
              ? "I conti delle ultime 24 ore non si leggono: la coda dell'ufficio non ha risposto."
              : `Nelle ultime 24 ore ${dati.conti.ultime_24_ore === 1 ? "1 senior svegliato" : `${dati.conti.ultime_24_ore} senior svegliati`} su ${dati.tetti.giorno} (i rossi fino a ${dati.tetti.massimo}), ` +
                `${dati.conti.ultima_ora} nell'ultima ora su ${dati.tetti.ora}.`}
          </p>
          {dati.guasto_aperto ? (
            <p className="m-0 text-sm text-[#ef6b7d]">
              {`Guasto aperto dal ${new Date(dati.guasto_aperto.da).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}: ${dati.guasto_aperto.motivo}.`}
            </p>
          ) : null}
          <p className="m-0 text-xs text-[#9d9282]">
            {`Nel registro ${dati.registro.senior} senior: ${dati.registro.attive} sveglie attive e ${dati.registro.scritte} scritte, che aspettano il loro sensore. `}
            {`Per ora si svegliano solo i ${dati.pilota.length} del gruppo di prova: ${dati.pilota.join(", ")}.`}
          </p>
          {dati.ultime == null ? (
            <p className="m-0 text-sm text-[#9d9282]">Le ultime sveglie non si leggono.</p>
          ) : dati.ultime.length === 0 ? (
            <p className="m-0 text-sm text-[#9d9282]">Nessuna sveglia nell&apos;ultimo mese: la sveglia nasce spenta e in prova.</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-[4px] p-0">
              {dati.ultime.map((u) => (
                <li key={u.id} className="text-sm text-[#b5a998]">
                  <span className="text-[#f3ebe0]">{u.ora}</span>
                  {` · ${u.senior.length ? u.senior.join(", ") : "senior non scritti"} · `}
                  <span style={{ color: u.partita ? undefined : "#ef6b7d" }}>{u.partita ? STATO[u.stato] ?? u.stato : "non partita"}</span>
                </li>
              ))}
            </ul>
          )}
          {dati.prove == null ? (
            <p className="m-0 text-sm text-[#9d9282]">Le tracce della prova non si leggono.</p>
          ) : dati.prove.length === 0 ? null : (
            <>
              <p className="m-0 text-xs text-[#9d9282]">In prova la sveglia non fa partire niente: scrive solo chi avrebbe svegliato.</p>
              <ul className="m-0 flex list-none flex-col gap-[4px] p-0">
                {dati.prove.map((p) => (
                  <li key={p.id} className="text-sm text-[#b5a998]">
                    <span className="text-[#f3ebe0]">{p.ora}</span>
                    {` · ${p.righe.length ? p.righe.join(" ") : "in prova: avrei svegliato qualcuno, ma la riga non si legge"}`}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
