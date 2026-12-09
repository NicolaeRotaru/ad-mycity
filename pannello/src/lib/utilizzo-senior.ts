// 📊 UTILIZZO SENIOR — il calcolo, separato dalla rotta così si può provare.
// Porta fedele di cervello/utilizzo-senior.mjs (stesso calcolo, stessa fonte: chiusura-loop.json).
//
// 9/12/2026 — due cose gonfiavano il numero. ① La riga di nascita di ogni senior nuovo contava come un
// esito: il Pannello diceva 141 senior con un esito, quelli con un lavoro vero erano 63 su 201. Adesso la
// sonda la tiene fuori da `righe_esito` e la segna in `nascita`. ② Il denominatore era 203: dentro c'erano
// anche i quaderni dell'AD e della supervisione (`deroga`), che non sono senior.

export type QuadernoSonda = {
  reparto: string;
  righe_esito?: number;
  fermo?: boolean;
  deroga?: boolean;
  nascita?: boolean;
  giorni_fa?: number | null;
};

export type Utilizzo = {
  totale_agenti: number;
  con_almeno_un_esito: number;
  vivi: number;
  fermi: number;
  mai_un_esito: number;
  solo_nascita: number;
  utilizzo_reale: number;
  top_consumatori: { reparto: string; esiti: number; giorni_fa: number | null }[];
  dormienti_mai_usati: string[];
};

export function calcolaUtilizzo(quaderniSonda: unknown): Utilizzo {
  // I senior sono le schede di .claude/agents: l'AD e la supervisione hanno un quaderno ma non sono senior.
  const quaderni = (Array.isArray(quaderniSonda) ? (quaderniSonda as QuadernoSonda[]) : []).filter((q) => !q.deroga);
  const totale = quaderni.length;
  const lavorato = (q: QuadernoSonda) => Number(q.righe_esito) > 0;
  // vivo = ha prodotto almeno un ESITO di lavoro (la nascita non conta) e non è fermo — identico allo script.
  const conEsito = quaderni.filter(lavorato);
  const vivi = quaderni.filter((q) => lavorato(q) && !q.fermo);
  const fermi = quaderni.filter((q) => q.fermo);
  const maiEsito = quaderni.filter((q) => !lavorato(q));
  const soloNascita = maiEsito.filter((q) => q.nascita === true);
  const utilizzo = totale ? conEsito.length / totale : 0;

  const top = conEsito
    .slice()
    .sort((a, b) => Number(b.righe_esito) - Number(a.righe_esito))
    .slice(0, 10)
    .map((q) => ({ reparto: q.reparto, esiti: Number(q.righe_esito), giorni_fa: q.giorni_fa ?? null }));

  return {
    totale_agenti: totale,
    con_almeno_un_esito: conEsito.length,
    vivi: vivi.length,
    fermi: fermi.length,
    mai_un_esito: maiEsito.length,
    solo_nascita: soloNascita.length,
    utilizzo_reale: Number(utilizzo.toFixed(3)),
    top_consumatori: top,
    dormienti_mai_usati: maiEsito.map((q) => q.reparto),
  };
}
