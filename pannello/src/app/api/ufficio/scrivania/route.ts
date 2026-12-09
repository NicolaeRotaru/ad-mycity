import { NextRequest, NextResponse } from "next/server";
import { senzaLogin } from "@/lib/accesso-rotta";
import { leggiScrivania, nomeValido } from "@/lib/ufficio/caccia-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// LA SCRIVANIA DI UN SENIOR, per il suo profilo nella pagina /ufficio (Nicola, 9/12/2026: «veri senior»). Sola lettura, €0:
// il numero che possiede, le promesse con la data, i passaggi dei colleghi, i lavori trovati, l'ultimo lavoro chiuso.
// Le regole sono in @/lib/ufficio/scrivania (provate da lib/ufficio-scrivania.test.mts).
export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  // Il nome arriva da fuori e diventa un percorso (memoria-squadra/<nome>.md): passa solo se è della squadra.
  const senior = nomeValido(req.nextUrl.searchParams.get("senior"));
  if (!senior) return NextResponse.json({ error: "Questo dipendente non c'è nella squadra." }, { status: 400 });
  return NextResponse.json(await leggiScrivania(senior));
}
