/**
 * 🤝 DENTRO UN CAPO REPARTO (AR-1496) — la porta sola da cui i controlli di sessione sanno se stanno girando
 * dentro un capo lanciato da `node cervello/colleghi.mjs capo`.
 *
 * PERCHÉ. Il capo è una sessione di Claude Code nella STESSA cartella della sessione che lo lancia, con gli
 * stessi controlli di progetto. Tre di quei controlli tengono lo stato del turno della sessione madre in file
 * di lavoro condivisi (`cervello/_tmp_*`): l'intento del turno, l'ancora del controllo di fine lavoro, lo
 * storico della guardia. Misurato l'11/12/2026: la corsa del capo delle 17:16 ha sovrascritto
 * `_tmp_intento-turno.json` col proprio testo, al posto del messaggio di Nicola. E il controllo di fine lavoro,
 * dentro il capo, ha contestato i file lasciati aperti dalla madre: il capo ha speso la sua consegna a rispondergli.
 *
 * LA REGOLA. Dentro un capo quei tre controlli si fanno da parte: non scrivono lo stato della madre e non
 * fermano il capo. Il lavoro del capo resta nella stessa cartella, quindi lo vede il controllo di fine lavoro
 * della madre (i file non salvati sono nel suo perimetro) e il cancello del lotto prima dell'unione.
 * Le guardie che proteggono le scritture (prima di ogni strumento, dopo ogni modifica) restano accese.
 *
 * Il segno è `MYCITY_CAPO`, che solo il lanciatore mette nell'ambiente del capo (`corriCapo` in colleghi.mjs).
 */

/** Il nome del capo se questo processo gira dentro un capo reparto, altrimenti null. Pura sull'ambiente dato. */
export function dentroUnCapo(env = process.env) {
  const capo = String(env?.MYCITY_CAPO ?? "").trim();
  return capo || null;
}
