import { NextRequest, NextResponse } from "next/server";
import { COOKIE_ACCESSO, DURATA_ACCESSO_S, creaSessione, leggiPassword, passwordGiusta } from "@/lib/accesso";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// IL LOGIN DEL PANNELLO (Nicola, 9/12/2026). POST {password}: se è quella di PANNELLO_PASSWORD, il server
// mette un cookie firmato che vale 30 giorni. Le regole e la firma sono in @/lib/accesso (provate da
// lib/ufficio-accesso.test.mts). Il middleware tiene questa rotta dietro la serratura come ogni POST:
// si entra solo dalla pagina del Pannello, non da un altro sito.

export async function POST(req: NextRequest) {
  const letta = leggiPassword(process.env.PANNELLO_PASSWORD);
  if (!letta.ok) return NextResponse.json({ ok: false, error: letta.motivo }, { status: 503 });

  let corpo: unknown = null;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Richiesta non leggibile." }, { status: 400 });
  }
  const inviata = corpo && typeof corpo === "object" ? (corpo as { password?: unknown }).password : undefined;
  if (!(await passwordGiusta(inviata, letta.password))) {
    return NextResponse.json({ ok: false, error: "Password sbagliata." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_ACCESSO, await creaSessione(letta.password, Date.now()), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: DURATA_ACCESSO_S,
  });
  return res;
}
