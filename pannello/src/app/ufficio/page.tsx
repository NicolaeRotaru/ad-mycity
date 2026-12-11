import type { Metadata } from "next";
import { cookies } from "next/headers";
import Accesso from "@/components/Accesso";
import Ufficio from "@/components/ufficio/Ufficio";
import { luce, oraPiacenza } from "@/components/ufficio/disegno/base";
import { COOKIE_ACCESSO, leggiPassword, loggatoDalCookie } from "@/lib/accesso";

export const metadata: Metadata = {
  title: "L'ufficio della squadra · AD MyCity",
  description: "La squadra dei senior al lavoro, vista dall'alto: si muove solo quando i dati dicono che è successo qualcosa.",
};

// Il login si controlla a ogni visita: la pagina non si mette da parte già pronta.
export const dynamic = "force-dynamic";

// Dal 9/12/2026 l'ufficio si apre solo col login (@/lib/accesso): senza, si vede la scheda d'ingresso.
// Le sue API chiedono lo stesso login, quindi la pagina da sola non mostra nessun dato.
export default async function PaginaUfficio() {
  const valore = (await cookies()).get(COOKIE_ACCESSO)?.value;
  // La luce di Piacenza letta qui è solo il punto di partenza, uguale nel disegno del server e nel primo del browser:
  // poi il browser la rilegge con la sua ora (Ufficio.tsx, `cieloVero`). Senza, il primo disegno era sempre «notte».
  if (await loggatoDalCookie(valore)) return <Ufficio cieloIniziale={luce(oraPiacenza())} />;
  const password = leggiPassword(process.env.PANNELLO_PASSWORD);
  return <Accesso nonConfigurato={password.ok ? null : password.motivo} />;
}
