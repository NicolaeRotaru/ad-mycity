/**
 * I POSTI VERI — dove si alza un senior quando succede qualcosa di vero (anteprima approvata da Nicola il 9/12/2026).
 *
 *   K  il caffè in piazza: ha consegnato un lavoro nell'ultima ora;
 *   R  la sala riunioni: due senior si sono passati un lavoro nell'ultima ora (ci vanno tutti e due); un affido
 *      dell'AD (AFFIDA-A) non conta, il senior chiamato lavora alla sua scrivania;
 *   I  l'ingresso: il suo primo lavoro in assoluto (un esito solo), nelle ultime 24 ore;
 *   T  le cabine: ha un messaggio pronto per una persona vera. Si accende solo se il dato arriva:
 *      senza dato le cabine restano vuote e la colonna dice «il dato è da collegare».
 *
 * Funzione pura: niente orologio, niente rete. Chi c'entra davvero lo decide poi `chiAlPosto` del disegno,
 * che conta i posti a sedere: chi non ci sta resta alla sua scrivania.
 * Stesse regole e stesso ordine del prototipo (`postoVero` in main5.tpl.html): un evento più recente
 * nella lista sovrascrive quello prima.
 */

export type PostoVero = "K" | "R" | "I" | "T";

export type EventoPerPosto = { quando: string; chi: string; tipo: string; verso: string | null };
export type ProfiloPerPosto = { esiti: number | null | undefined; ultima: string | null | undefined };

export const UN_ORA = 3_600_000;
export const UN_GIORNO = 24 * UN_ORA;

export function postiVeri(input: {
  eventi: EventoPerPosto[];
  profili: Record<string, ProfiloPerPosto>;
  /** Chi ha una scrivania nella pianta: gli altri non si spostano. */
  haPosto: (nome: string) => boolean;
  adesso: number;
  /** Chi ha un messaggio pronto per fuori. null = il dato non arriva ancora. */
  cabine?: string[] | null;
}): Record<string, PostoVero> {
  const { eventi, profili, haPosto, adesso } = input;
  const pv: Record<string, PostoVero> = {};
  for (const e of eventi) {
    const t = Date.parse(e.quando);
    if (!(adesso - t < UN_ORA) || t > adesso + 60_000 || !haPosto(e.chi)) continue;
    // Un affido (l'AD chiama un senior) non porta in sala riunioni: il senior lavora alla sua scrivania, e i fili
    // della pianta devono collegare due scrivanie, non due sedie vicine (collaudo dell'11/12/2026).
    if (e.tipo === "affida") continue;
    if (e.verso && haPosto(e.verso) && e.verso !== e.chi) {
      pv[e.chi] = "R";
      pv[e.verso] = "R";
    } else if (e.tipo === "consegna") pv[e.chi] = "K";
  }
  for (const [nome, p] of Object.entries(profili)) {
    if (pv[nome] || !haPosto(nome) || p.esiti !== 1 || !p.ultima) continue;
    const t = Date.parse(p.ultima);
    if (adesso - t < UN_GIORNO && t <= adesso + 60_000) pv[nome] = "I";
  }
  for (const nome of input.cabine ?? []) if (!pv[nome] && haPosto(nome)) pv[nome] = "T";
  return pv;
}
