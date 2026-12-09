"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * L'ingresso del Pannello (Nicola, 9/12/2026): una password, e il server mette un cookie firmato che vale
 * 30 giorni. Si vede al posto della pagina finché il login non c'è. Le misure seguono quelle della pagina
 * dell'Ufficio (13, 21, 377): la scheda d'ingresso è un pezzo della stessa casa.
 */
export default function Accesso({ nonConfigurato }: { nonConfigurato: string | null }) {
  const [password, setPassword] = useState("");
  const [stato, setStato] = useState<{ fase: "fermo" | "invio" | "errore"; messaggio?: string }>({ fase: "fermo" });

  const entra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || stato.fase === "invio") return;
    setStato({ fase: "invio" });
    try {
      const r = await fetch("/api/accesso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setStato({ fase: "errore", messaggio: j?.error || `Il Pannello ha risposto ${r.status}: non sei entrato.` });
        return;
      }
      // Il browser può scartare il cookie (per esempio su un indirizzo http che non è localhost): lo si dice.
      const prova = await fetch("/api/ufficio", { cache: "no-store" }).catch(() => null);
      if (prova?.status === 401) {
        setStato({ fase: "errore", messaggio: "La password è giusta, ma il browser non ha tenuto il login. Apri il Pannello col suo indirizzo https e riprova." });
        return;
      }
      window.location.reload();
    } catch {
      setStato({ fase: "errore", messaggio: "Non ho raggiunto il Pannello. Riprova." });
    }
  };

  return (
    <div className="mx-auto max-w-[377px] px-[13px] py-[55px] space-y-[21px]">
      <Link href="/" className="inline-block py-[8px] text-xs text-black/55 hover:text-black">
        ← Torna al Pannello
      </Link>
      <h1 className="text-[26px] font-bold tracking-tight leading-tight">L&apos;ufficio della squadra</h1>
      {nonConfigurato ? (
        <p className="text-sm text-[#b23a48]">{nonConfigurato}</p>
      ) : (
        <form onSubmit={entra} className="space-y-[13px]">
          <p className="text-sm text-black/60">Qui dentro ci sono i compiti e le risposte della squadra: si entra con la password del Pannello.</p>
          <label className="block text-sm font-medium" htmlFor="password-pannello">
            Password
          </label>
          <input
            id="password-pannello"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-black/20 px-[13px] py-[8px] text-base"
          />
          <button
            type="submit"
            disabled={stato.fase === "invio" || !password.trim()}
            className="rounded-md bg-black px-[21px] py-[8px] text-sm font-medium text-white disabled:opacity-50"
          >
            {stato.fase === "invio" ? "Controllo…" : "Entra"}
          </button>
          {stato.fase === "errore" && <p className="text-sm text-[#b23a48]">{stato.messaggio}</p>}
        </form>
      )}
    </div>
  );
}
