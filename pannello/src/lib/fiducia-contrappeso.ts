// AR-174 — IL VOTO CHE LA MACCHINA SI DÀ, CON ACCANTO I NUMERI CHE LO POSSONO SMENTIRE.
//
// La prima riga della home mostrava «fiducia 90/100»: l'unico numero del cruscotto che la macchina si
// assegna da sola, contando gli errori che si dichiara. Accanto non c'era niente che lo potesse
// contraddire, mentre i numeri misurati esistevano: il voto di salute onesto (salute-onesta) e i
// reparti che hanno GUADAGNATO autonomia azzeccando le previsioni (calibrazione).
//
// Questa funzione decide cosa la card mostra: il voto dichiarato, sempre accompagnato dai numeri
// misurati, e un semaforo che non può essere verde quando una misura lo smentisce. Pura: niente rete,
// niente React — la prova la esegue da cervello/test/fiducia-contrappeso.test.mjs.

export type IngressoFiducia = {
  /** voto_fiducia dell'auto-analisi (0-100), dichiarato dalla macchina su sé stessa */
  fiducia: number | null;
  /** voto di salute onesto più recente (0-100), da /api/memoria/salute-onesta */
  votoOnesto: number | null;
  /** quanti reparti hanno autonomia guadagnata (media o alta) nella calibrazione */
  repartiAutonomi: number | null;
  /** su quanti reparti con previsioni */
  repartiTotali: number | null;
};

export type ContrappesoFiducia = {
  stat: string;
  semaforo: "verde" | "giallo" | "rosso";
  smentita: boolean;
  perche: string[];
};

/** Di quanti punti il voto dichiarato può superare quello misurato prima di dirsi smentito. */
export const SCARTO_SMENTITA = 20;

const numero = (x: unknown): number | null => {
  const n = typeof x === "number" ? x : x == null || x === "" ? NaN : Number(x);
  return Number.isFinite(n) ? n : null;
};

export function contrappesoFiducia(i: IngressoFiducia): ContrappesoFiducia {
  const fiducia = numero(i.fiducia);
  const onesto = numero(i.votoOnesto);
  const autonomi = numero(i.repartiAutonomi);
  const totali = numero(i.repartiTotali);
  const perche: string[] = [];

  if (fiducia != null && onesto != null && fiducia - onesto > SCARTO_SMENTITA) {
    perche.push(`la salute misurata è ${onesto}/100, ${fiducia - onesto} punti sotto il voto dichiarato`);
  }
  if (fiducia != null && fiducia >= 70 && autonomi === 0 && (totali ?? 0) > 0) {
    perche.push(`nessuno dei ${totali} reparti ha guadagnato autonomia azzeccando le previsioni`);
  }
  const smentita = perche.length > 0;

  const pezzi: string[] = [fiducia != null ? `fiducia ${fiducia}/100 (se la dà da sola)` : "fiducia non dichiarata"];
  pezzi.push(onesto != null ? `salute misurata ${onesto}/100` : "salute misurata: non letta");
  pezzi.push(autonomi != null && totali != null ? `reparti con autonomia ${autonomi}/${totali}` : "autonomia: non letta");

  const misureMancanti = onesto == null || autonomi == null;
  const semaforo: ContrappesoFiducia["semaforo"] = smentita
    ? perche.length >= 2
      ? "rosso"
      : "giallo"
    : fiducia == null || fiducia < 70 || misureMancanti
      ? "giallo"
      : "verde";
  return { stat: pezzi.join(" · "), semaforo, smentita, perche };
}

/** Conta i reparti con autonomia guadagnata dalla calibrazione (`per_reparto`). */
export function repartiConAutonomia(perReparto: unknown): { autonomi: number; totali: number } | null {
  if (!Array.isArray(perReparto)) return null;
  const conPrevisioni = perReparto.filter((r) => r && typeof r === "object");
  const autonomi = conPrevisioni.filter((r: any) => r.autonomia === "media" || r.autonomia === "alta").length;
  return { autonomi, totali: conPrevisioni.length };
}
