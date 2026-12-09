"use client";

// LA SCRIVANIA DI UN SENIOR, nel suo profilo della pagina Ufficio (Nicola, 9/12/2026: «che siano dei veri senior di
// un'azienda multimilionaria»). Quello che un senior vero guarda la mattina prima di scegliere il lavoro: il numero che
// porta, le promesse con la data, i passaggi dei colleghi, l'ultimo lavoro chiuso, la prima cosa da fare.
// Sola lettura. Le regole sono in @/lib/ufficio/scrivania (provate da lib/ufficio-scrivania.test.mts); la lettura
// nella rotta /api/ufficio/scrivania. Sta in un file suo perché la pagina Ufficio la rifà la sessione della grafica.
import { useEffect, useState } from "react";
import { usePanelSync } from "@/lib/panel-sync";
import { giornoCorto } from "@/lib/ufficio/caccia";
import { elencoParole, GIORNI_FERMO, paroleNonValida, parolePromessa, quantoFa, type Scrivania } from "@/lib/ufficio/scrivania";

/** Se la scrivania di questo senior è già sullo schermo la tiene; se non c'era, dice «non si legge». */
function tieniSeGiaLetta(senior: string) {
  return (prima: Scrivania | null | undefined) => (prima && prima.senior === senior ? prima : null);
}

/** `ora`: l'ora dell'ultima caccia ai lavori. Quando cambia, la scrivania si rilegge (promesse prese, lavori chiusi). */
export function ScrivaniaSenior({ senior, ora }: { senior: string; ora: string | null }) {
  // undefined = la sto leggendo; null = non si legge.
  const [scrivania, setScrivania] = useState<Scrivania | null | undefined>(undefined);
  // Il login dura 30 giorni: quando scade lo si dice in parole, non «il Pannello non ha risposto».
  const [scaduto, setScaduto] = useState(false);
  // Quando un lavoro finisce e pubblica la memoria (un esito, una promessa presa) la scrivania si rilegge da sola.
  const [giro, setGiro] = useState(0);
  usePanelSync(["memoria"], () => setGiro((n) => n + 1));
  useEffect(() => setScrivania(undefined), [senior]);
  useEffect(() => {
    let vivo = true;
    fetch(`/api/ufficio/scrivania?senior=${encodeURIComponent(senior)}`, { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return vivo && setScaduto(true);
        const j = await r.json().catch(() => null);
        if (!vivo) return;
        if (r.ok && j?.senior === senior && typeof j?.primaCosa === "string") setScrivania(j as Scrivania);
        else setScrivania(tieniSeGiaLetta(senior));
      })
      // Una rilettura che fallisce non cancella la scrivania già mostrata: resta quella di prima.
      .catch(() => vivo && setScrivania(tieniSeGiaLetta(senior)));
    return () => {
      vivo = false;
    };
  }, [senior, ora, giro]);

  // La scrivania: quello che un senior vero guarda la mattina prima di scegliere il lavoro.
  const s = scrivania && scrivania.senior === senior ? scrivania : null;
  if (scaduto) return <p className="text-sm text-[#ef6b7d]">Il login è scaduto: ricarica la pagina e rimetti la password.</p>;
  if (scrivania === undefined) return <p className="text-sm text-[#9d9282]">Apro la sua scrivania…</p>;
  if (!s) return <p className="text-sm text-[#ef6b7d]">La sua scrivania non si legge adesso: il Pannello non ha risposto.</p>;
  const fermo = s.ultimoEsito ? s.ultimoEsito.giorni > GIORNI_FERMO : s.esiti === 0;
  return (
    <div className="rounded-[10px] p-[13px] space-y-[8px]" style={{ background: "rgba(255,236,214,0.05)" }}>
      <h3 className="text-[13px] font-semibold">La sua scrivania</h3>
      <div className="text-sm">
        {s.numero == null ? (
          <span className="text-[#9d9282]">Il foglio degli obiettivi non si legge adesso.</span>
        ) : s.numero.length === 0 ? (
          <span className="text-[#ef6b7d]">Non porta nessun numero nel foglio degli obiettivi.</span>
        ) : (
          s.numero.map((n, i) => (
            <div key={i}>
              <span className="text-[#b5a998]">Il suo numero: </span>
              <span className="font-medium">{n.kpi}</span>
              <span className="text-[#b5a998]"> · obiettivo: </span>
              {n.target}
            </div>
          ))
        )}
        {s.okrVecchio && s.okrAggiornato && (
          <div className="text-xs text-[#9d9282]">Il foglio degli obiettivi è fermo dal {giornoCorto(s.okrAggiornato.slice(0, 10))}: va riletto.</div>
        )}
      </div>
      <div className={`text-sm ${fermo ? "text-[#ef6b7d]" : "text-[#d9cfc2]"}`}>
        {s.esiti == null
          ? "Il suo quaderno non si legge adesso."
          : s.ultimoEsito
            ? `Ultimo lavoro chiuso ${quantoFa(s.ultimoEsito.giorni)}: «${s.ultimoEsito.cosa}». In tutto ${s.esiti}.`
            : "Non ha ancora chiuso nessun lavoro."}
      </div>
      {s.promesse.length > 0 && (
        <div>
          <div className="text-sm text-[#b5a998]">
            Promesse aperte: {s.promesse.length}
            {s.inRitardo ? `, ${s.inRitardo} in ritardo` : ""}
          </div>
          <ul className="mt-0.5 space-y-0.5 text-sm">
            {s.promesse.slice(0, 5).map((l) => (
              <li key={l.id}>
                <span className="font-medium">{l.titolo}</span>
                <span className={`ml-1 text-xs ${l.promessa && l.promessa.ritardo > 0 ? "text-[#ef6b7d] font-semibold" : "text-[#9d9282]"}`}>— {parolePromessa(l)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {(s.nonValide ?? []).length > 0 && (
        <div>
          <div className="text-sm text-[#ef6b7d]">Promesse scritte male, da riscrivere: {(s.nonValide ?? []).length}</div>
          <ul className="mt-0.5 space-y-0.5 text-sm">
            {(s.nonValide ?? []).slice(0, 5).map((l) => (
              <li key={l.id}>
                <span className="font-medium">{l.titolo}</span>
                <span className="ml-1 text-xs text-[#ef6b7d]">— {paroleNonValida(l)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {s.passaggi.length > 0 && <div className="text-sm text-[#d9cfc2]">Passaggi dei colleghi da raccogliere: {s.passaggi.length}.</div>}
      {s.parola.inTempo + s.parola.inRitardo + s.parola.mancate > 0 && (
        <div className="text-xs text-[#b5a998]">
          La sua parola: {s.parola.inTempo} promesse mantenute in tempo, {s.parola.inRitardo} finite dopo la data
          {s.parola.mancate ? `, ${s.parola.mancate} ${s.parola.mancate === 1 ? "data mancata" : "date mancate"} e poi spostata` : ""}.
        </div>
      )}
      <div className="text-sm">
        <span className="font-semibold">Prima cosa da fare: </span>
        {s.primaCosa}
      </div>
      {(s.cieche ?? []).length > 0 && (
        <div className="text-xs text-[#f0b04f]">Da qui non si legge: {elencoParole(s.cieche ?? [])}. Quello che manca qui sopra può stare lì.</div>
      )}
    </div>
  );
}
