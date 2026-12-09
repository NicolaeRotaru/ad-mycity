import { readRepoFileEsito, readVaultFile, readVaultFileEsito } from "@/lib/vault";
import { leggiRigheCompitiUfficio, leggiRigheCompitiUfficioConRighe } from "@/lib/store";
import { getCatalogo, getHealthNegozi, marketplaceDbConnected } from "@/lib/marketplace-db";
import { vaultToIso } from "@/lib/format";
import squadra from "@/lib/ufficio/squadra.json";
import { leggiSala } from "@/lib/ufficio/stato";
import { compitoPerCaccia } from "@/lib/ufficio/compito";
import { cacciaLavori, GIORNI_PROMESSA_MAX, type Caccia, type Marketplace, type NegozioSalute } from "@/lib/ufficio/caccia";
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

export async function leggiCaccia(adesso = Date.now()): Promise<Caccia & { marketplace_letto: string | null; marketplace_collegato: boolean }> {
  const [registro, salaRaw, cartellinoRaw, righeCompiti, vecchi, mercato] = await Promise.all([
    readVaultFileEsito("90-Memoria-AI/LAVORI-TROVATI.md"),
    readVaultFile("90-Memoria-AI/SALA-OPERATIVA.md").catch(() => null),
    readVaultFile("90-Memoria-AI/CARTELLINO.md").catch(() => null),
    leggiRigheCompitiUfficio(120),
    // Oltre gli ultimi 120, i compiti dei giorni in cui una promessa vale ancora che portano una riga per la casella:
    // senza, una promessa a 50 giorni spariva quando il suo compito usciva dalla finestra (collaudo del 9/12).
    leggiRigheCompitiUfficioConRighe(new Date(adesso - (GIORNI_PROMESSA_MAX + 30) * 86_400_000).toISOString(), 400),
    leggiMarketplace(adesso),
  ]);
  const perId = new Map((righeCompiti ?? []).map((r) => [r.id, r]));
  for (const r of vecchi ?? []) if (!perId.has(r.id)) perId.set(r.id, r);
  // Testo intero e risposta grezza: il segno del lavoro affidato e le righe TROVATO (vedi compitoPerCaccia).
  const compiti = righeCompiti == null ? null : [...perId.values()].map(compitoPerCaccia).filter((c) => c != null);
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
  // I compiti letti a metà (gli ultimi sì, quelli vecchi con le promesse no) non sono «letti»: una promessa vecchia
  // sparirebbe e nessuno lo saprebbe. Nel dubbio la fonte si dice non letta, e la scrivania non dice mai «niente».
  const compitiLetti = righeCompiti != null && vecchi != null;
  return {
    ...caccia,
    fonti: { ...caccia.fonti, compiti: compitiLetti ? caccia.fonti.compiti : null },
    marketplace_letto: mercato.letto,
    marketplace_collegato: marketplaceDbConnected(),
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
