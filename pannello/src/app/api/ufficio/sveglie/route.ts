import { NextRequest, NextResponse } from "next/server";
import { senzaLogin } from "@/lib/accesso-rotta";
import { leggiCompitiUfficioColSegno, leggiRigheConMarca } from "@/lib/store";
import sveglie from "@/lib/ufficio/sveglie.json";
import {
  LIMITE_RIGHE,
  MARCA_PROVA,
  PILOTA,
  SEGNO_CODA_SVEGLIA,
  TETTI,
  conti,
  guastoAperto,
  inizioFinestraSveglia,
  riassuntoRegistro,
  sveglieNellaCoda,
  ultimeProve,
  ultimeSveglie,
  type VoceRegistro,
} from "@/lib/ufficio/sveglia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// LA SVEGLIA DEI SENIOR, vista dalla pagina /ufficio (Nicola, 10/12/2026). Sola lettura, €0, con il login: è un percorso
// diverso dalla porta di n8n (/api/ufficio/sveglia) apposta, perché l'esenzione dal login della serratura vale per
// percorso e questa lettura non deve esserne esente. Dice: il registro in breve, i conti delle ultime 24 ore contro i tetti, le
// ultime 10 sveglie. Una coda che non si legge torna `null`: la pagina dice «non letta», non «nessuna sveglia».
// Dal terzo collaudo (10/12/2026) anche le ultime 10 tracce della prova («avrei svegliato…») e il guasto aperto.

const REGISTRO = sveglie.senior as VoceRegistro[];
const GIORNI_ULTIME = 30;

export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  const adesso = new Date();
  const dalMese = new Date(adesso.getTime() - GIORNI_ULTIME * 86_400_000).toISOString();
  const [finestra, recenti, prove] = await Promise.all([
    leggiCompitiUfficioColSegno(SEGNO_CODA_SVEGLIA, inizioFinestraSveglia(adesso), LIMITE_RIGHE, true),
    // Le ultime 10 dell'ultimo mese, col risultato: dice se la sveglia è partita davvero o se n8n l'ha rifiutata.
    leggiCompitiUfficioColSegno(SEGNO_CODA_SVEGLIA, dalMese, 10, true),
    leggiRigheConMarca(MARCA_PROVA, dalMese, 10),
  ]);
  return NextResponse.json({
    ora: adesso.toISOString(),
    registro: riassuntoRegistro(REGISTRO),
    pilota: PILOTA,
    tetti: TETTI,
    conti: finestra == null ? null : conti(sveglieNellaCoda(finestra), adesso),
    ultime: recenti == null ? null : ultimeSveglie(recenti, 10),
    prove: prove == null ? null : ultimeProve(prove, 10),
    // Come la porta: il campo c'è solo col guasto aperto.
    ...(finestra != null && guastoAperto(finestra) ? { guasto_aperto: guastoAperto(finestra) } : {}),
  });
}
