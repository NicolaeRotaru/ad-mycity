import { NextRequest, NextResponse } from "next/server";
import { COOKIE_ACCESSO, loggatoDalCookie } from "@/lib/accesso";

/**
 * Il secondo battente del login, dentro la rotta (Nicola, 9/12/2026). Il primo è il middleware; questo
 * resta anche se un giorno il middleware non guardasse più la rotta, o il percorso arrivasse scritto in
 * un modo che il middleware non riconosce. `null` = entra; altrimenti la risposta 401 da restituire.
 */
export async function senzaLogin(req: NextRequest): Promise<NextResponse | null> {
  if (await loggatoDalCookie(req.cookies.get(COOKIE_ACCESSO)?.value)) return null;
  return NextResponse.json(
    { ok: false, login: true, error: "Serve il login: questa parte del Pannello si apre solo dopo aver messo la password." },
    { status: 401 },
  );
}
