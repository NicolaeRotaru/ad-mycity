import { NextResponse } from "next/server";
import { readVaultFile } from "@/lib/vault";
import { calcolaUtilizzo } from "@/lib/utilizzo-senior";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// 📊 UTILIZZO SENIOR — il roster dei 201 senior come NUMERO, non come elenco.
// Porta fedele di cervello/utilizzo-senior.mjs (stesso calcolo, stessa fonte): legge dal vault
// chiusura-loop.json (la sonda che la macchina scrive a ogni giro) e serve l'utilizzo reale
// all'area Cervello. €0: sola lettura del vault. Spec: cervello/utilizzo-senior.mjs.
// Il calcolo sta in src/lib/utilizzo-senior.ts (provato da utilizzo-senior.test.mts): niente nascite, niente AD.

const CL = "90-Memoria-AI/auto-coscienza/chiusura-loop.json";

export async function GET() {
  const raw = await readVaultFile(CL);
  if (raw == null) {
    return NextResponse.json({
      collegato: false,
      messaggio: "chiusura-loop.json non disponibile: la sonda del giro non l'ha ancora scritto.",
    });
  }
  let j: any;
  try {
    j = JSON.parse(raw);
  } catch {
    return NextResponse.json({ collegato: false, messaggio: "chiusura-loop.json illeggibile." });
  }

  return NextResponse.json({
    collegato: true,
    aggiornato: j.aggiornato || null,
    ...calcolaUtilizzo(j.quaderni),
  });
}
