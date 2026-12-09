import { NextRequest, NextResponse } from "next/server";
import { senzaLogin } from "@/lib/accesso-rotta";
import { leggiCaccia } from "@/lib/ufficio/caccia-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// I LAVORI CHE I SENIOR HANNO TROVATO DA FARE, per la casella della pagina /ufficio (Nicola, 9/12/2026). Sola lettura, €0.
// Le regole sono in @/lib/ufficio/caccia (provate da lib/ufficio-caccia.test.mts); la lettura delle quattro fonti in
// @/lib/ufficio/caccia-server, la stessa della scrivania e dei compiti.
export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  return NextResponse.json(await leggiCaccia());
}
