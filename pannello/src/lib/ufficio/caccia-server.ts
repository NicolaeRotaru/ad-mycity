import { readRepoFileEsito, readVaultFile, readVaultFileEsito } from "@/lib/vault";
import { leggiRigheCompitiUfficio, leggiRigheCompitiUfficioConRighe } from "@/lib/store";
import { getCatalogo, getHealthNegozi, marketplaceDbConnected } from "@/lib/marketplace-db";
import { vaultToIso } from "@/lib/format";
import squadra from "@/lib/ufficio/squadra.json";
import { leggiSala } from "@/lib/ufficio/stato";
import { compitoPerCaccia } from "@/lib/ufficio/compito";
import { cacciaLavori, GIORNI_PROMESSA_MAX, LIMITE_COMPITI_CON_RIGHE, unisciCompiti, type Caccia, type Marketplace, type NegozioSalute } from "@/lib/ufficio/caccia";
import { SEGNO_CODA_SVEGLIA } from "@/lib/ufficio/sveglia";
import { leggiOkr, leggiQuaderno, scrivaniaDi, type Scrivania } from "@/lib/ufficio/scrivania";

// LA LETTURA delle fonti della caccia e della scrivania, una sola per la casella, la scrivania e i compiti.
// Le regole sono in @/lib/ufficio/caccia e @/lib/ufficio/scrivania (pure, provate); qui solo il leggere.
// Una fonte che non risponde torna `null`: la pagina dice «non letta», non «niente da fare».

export const rosterSquadra = (): string[] => squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome));

/** I dati del marketplace cambiano piano: si rileggono al massimo ogni 10 minuti, non a ogni visita della pagina. */
const DIECI_MINUTI = 10 * 60_000;
let cacheMarketplace: { at: number; dati: Marketplace | null } | null = null;

export async function leggiMarketplace(adesso: number): Promise<{ dati: Marketplace | null; letto: string | null }> {
  if (!marketplaceDbConnected()) return { dati: null, letto: null };
  if (cacheMarketplace && adesso - cacheMarketplace.at < DIECI_MINUTI) return { dati: cacheMarketplace.dati, letto: new Date(cacheMarketplace.at).toISOString() };
  const [salute, catalogo] = await Promise.all([getHealthNegozi().catch(() => null), getCatalogo().catch(() => null)]);
  // Senza i negozi non si dice niente del marketplace: un catalogo da solo non basta a dire «tutto a posto».
  const dati: Marketplace | null =
    salute?.connected && Array.isArray(salute.negozi)
      ? {
          negozi: salute.negozi as NegozioSalute[],
          scorteZero: catalogo?.connected && Array.isArray(catalogo.stock_zero) ? (catalogo.stock_zero as { nome: string }[]) : null,
          scorteTotale: catalogo?.connected ? Number(catalogo.riepilogo?.stock_zero) || null : null,
        }
      : null;
  // Un errore non si tiene in memoria per dieci minuti: alla prossima visita si riprova.
  if (dati) cacheMarketplace = { at: adesso, dati };
  return { dati, letto: dati ? new Date(adesso).toISOString() : null };
}

export async function leggiCaccia(adesso = Date.now()): Promise<Caccia & { marketplace_letto: string | null; marketplace_collegato: boolean; compiti_al_limite: boolean }> {
  const [registro, salaRaw, cartellinoRaw, righeCompiti, vecchi, mercato] = await Promise.all([
    readVaultFileEsito("90-Memoria-AI/LAVORI-TROVATI.md"),
    readVaultFile("90-Memoria-AI/SALA-OPERATIVA.md").catch(() => null),
    readVaultFile("90-Memoria-AI/CARTELLINO.md").catch(() => null),
    leggiRigheCompitiUfficio(120),
    // Oltre gli ultimi 120, i compiti dei giorni in cui una promessa vale ancora che portano una riga per la casella:
    // senza, una promessa a 50 giorni spariva quando il suo compito usciva dalla finestra (collaudo del 9/12).
    // Le sveglie dei senior in errore (non partite) restano fuori: un guasto lungo non spinge fuori i compiti veri (m-C).
    leggiRigheCompitiUfficioConRighe(new Date(adesso - (GIORNI_PROMESSA_MAX + 30) * 86_400_000).toISOString(), LIMITE_COMPITI_CON_RIGHE, SEGNO_CODA_SVEGLIA),
    leggiMarketplace(adesso),
  ]);
  const uniti = unisciCompiti(righeCompiti, vecchi);
  // Testo intero e risposta grezza: il segno del lavoro affidato e le righe TROVATO (vedi compitoPerCaccia).
  const compiti = uniti.righe == null ? null : uniti.righe.map(compitoPerCaccia).filter((c) => c != null);
  const caccia = cacciaLavori({
    roster: rosterSquadra(),
    // Il registro che non c'è ancora è vuoto: nessun senior ha ancora scritto. GitHub giù o la chiave scaduta: non letto.
    registro: registro.stato === "ok" ? registro.testo ?? "" : registro.stato === "assente" ? "" : null,
    sala: salaRaw == null && cartellinoRaw == null ? null : [...leggiSala(salaRaw), ...leggiSala(cartellinoRaw, "cartellino")],
    compiti,
    marketplace: mercato.dati,
    aIso: vaultToIso,
    adesso,
  });
  return {
    ...caccia,
    fonti: { ...caccia.fonti, compiti: uniti.letti ? caccia.fonti.compiti : null },
    marketplace_letto: mercato.letto,
    marketplace_collegato: marketplaceDbConnected(),
    // La lettura lunga è arrivata al limite: i compiti più vecchi mancano, e con loro affidamenti, promesse e chiusure.
    // Chi legge la caccia lo deve sapere (terzo collaudo, m-C): la sveglia allora non sveglia per i lavori trovati.
    compiti_al_limite: vecchi != null && vecchi.length >= LIMITE_COMPITI_CON_RIGHE,
  };
}

/** Un nome della squadra (o «AD»): l'unico modo di arrivare a un file di memoria-squadra da una richiesta. */
export function nomeValido(senior: unknown): string | null {
  const s = String(senior ?? "").trim();
  if (!/^[A-Za-z0-9-]{2,60}$/.test(s)) return null;
  return s === "AD" || rosterSquadra().includes(s) ? s : null;
}

/** La scrivania di un senior: OKR, quaderno, caccia. Il nome deve essere già passato da nomeValido. */
export async function leggiScrivania(senior: string, adesso = Date.now(), caccia?: Caccia | null): Promise<Scrivania> {
  const roster = new Set(rosterSquadra());
  const [okrTesto, quadernoEsito, c] = await Promise.all([
    readVaultFile("05-Soldi-Rischi/OKR-Squadra.md").catch(() => null),
    readRepoFileEsito(`memoria-squadra/${senior === "AD" ? "ad" : senior}.md`).catch(() => null),
    caccia === undefined ? leggiCaccia(adesso).catch(() => null) : Promise.resolve(caccia),
  ]);
  // Un quaderno che non c'è è un senior che non ha mai scritto (zero esiti); uno che non si legge è «non letto».
  const quadernoTesto = quadernoEsito?.stato === "ok" ? quadernoEsito.testo ?? "" : quadernoEsito?.stato === "assente" ? "" : null;
  return scrivaniaDi({ senior, okr: leggiOkr(okrTesto, roster), quaderno: leggiQuaderno(quadernoTesto, vaultToIso), caccia: c, adesso });
}
