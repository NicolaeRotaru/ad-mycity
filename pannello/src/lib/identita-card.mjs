// AR-411 — L'IDENTITÀ DI UNA CARD DA FIRMARE, IN UN POSTO SOLO.
//
// Il difetto: ogni card della coda (AZIONI-IN-ATTESA.md) era riconosciuta da un'impronta del suo
// TITOLO, timbro dell'ora compreso. La firma di Nicola vive in Supabase sotto `azione:<id>:firma`:
// se la macchina ritocca il titolo («aggiornata 2026-12-09 03:58», una parola corretta, la pulizia
// che il manuale ordina), l'id cambia, la card torna «da decidere» e la firma resta appesa a un id
// che non esiste più. E la formula viveva in DUE copie scritte a mano — una qui per il Pannello,
// una in cervello/consenso-azione.mjs per l'esecutore — tenute uguali solo da un commento.
//
// La cura:
//   1) l'identità si legge dal NUMERO FISSO della card («### 🟡 #339 — …»): lo assegna
//      `cervello/prossima-card.mjs` guardando coda E archivio, non si riusa, e non sta nel testo che
//      la macchina riscrive. Il titolo può cambiare quanto vuole: la card resta la stessa.
//   2) le card nate prima di questo lotto (numero ≤ NUMERO_PONTE) tengono l'impronta di prima. Se la
//      cambiassimo, le loro decisioni e firme già registrate sotto il vecchio id si staccherebbero
//      tutte insieme il giorno del rilascio. Per quelle vale il guardiano (identitaCambiate), che
//      diventa rosso se una card aperta cambia identità.
//   3) un numero che compare DUE volte nel file non identifica niente: quelle card ripiegano
//      sull'impronta del titolo, così due card diverse non prendono mai la stessa identità — e una
//      firma data per una non può aprire l'altra.
//   4) il modulo è UNO: lo importano il Pannello (azioni-attesa.ts) e l'esecutore
//      (cervello/consenso-azione.mjs). È JavaScript puro e senza import apposta: Node lo carica senza
//      togliere tipi, e il cancello dei soldi non dipende da un caricatore di TypeScript.
//
// Nessun effetto collaterale: solo funzioni pure.

export const DATA_RE = /\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?/;

/**
 * L'ultimo numero di card nato PRIMA che l'identità passasse al numero (11/12/2026: il prossimo
 * libero era 339, letto con `node cervello/prossima-card.mjs`). Le card fino a questo numero tengono
 * l'impronta del titolo, così nessuna decisione già presa si stacca. Alzato a 339 perché la card #339 è nata durante il lotto, prima del rilascio. Non si abbassa: abbassarlo
 * cambierebbe l'identità di card già decise.
 */
export const NUMERO_PONTE = 340;

/**
 * L'impronta di sempre: hash di `data|reparto|titolo`. Resta per le card vecchie e per quelle senza
 * numero. È la formula che c'era nelle due copie, identica byte per byte: gli id già registrati in
 * Supabase sono calcolati così.
 * @param {string} data @param {string} reparto @param {string} titolo
 * @returns {string}
 */
export function hashTitolo(data, reparto, titolo) {
  const s = `${data}|${reparto}|${titolo}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return "S" + (h >>> 0).toString(36);
}

/**
 * Codice pronunciabile «#A42», funzione pura dell'id. Le card numerate mostrano il loro numero;
 * questo resta per quelle senza.
 * @param {string} id
 * @returns {string}
 */
export function codiceAzione(id) {
  let h = 0;
  const s = id || "";
  for (let i = 0; i < s.length; i++) h = (Math.imul(131, h) + s.charCodeAt(i)) | 0;
  const u = h >>> 0;
  const lettera = String.fromCharCode(65 + (u % 26)); // A-Z
  const numero = Math.floor(u / 26) % 100; // 00-99
  return `#${lettera}${String(numero).padStart(2, "0")}`;
}

/**
 * Dall'intestazione «### 🟡 #339 — titolo · ⏳ accodata AAAA-MM-GG HH:MM · @reparto» ai campi.
 * Era copiata a mano nei due lettori: adesso è questa.
 * @param {string} heading
 * @returns {{data: string, reparto: string, titolo: string, cartellino: string}}
 */
export function parseHeading(heading) {
  const h = String(heading || "").replace(/^#{2,3}\s+/, "").trim();
  const parti = h.split("·").map((p) => p.trim());
  let data = "";
  let reparto = "";
  /** @type {string[]} */
  const resto = [];
  for (const p of parti) {
    if (!data && DATA_RE.test(p) && /^\d{4}-\d{2}-\d{2}/.test(p)) {
      data = (p.match(DATA_RE) || [""])[0];
    } else if (!data && /(?:accodat|refresh)/i.test(p) && DATA_RE.test(p)) {
      // «⏳ accodata 2026-08-13 00:15»: la data di nascita vive in un pezzo etichettato.
      data = (p.match(DATA_RE) || [""])[0];
      resto.push(p);
    } else if (!reparto && p.startsWith("@")) {
      reparto = p.replace(/^@/, "");
    } else {
      resto.push(p);
    }
  }
  let titolo = resto.join(" · ").trim();
  if (!reparto) {
    // @reparto in qualunque punto del titolo, oppure uno slug-reparto tra parentesi
    // (minuscolo+trattino, es. "(content-social)"): evita falsi positivi tipo "(C4)" o "(DRY-RUN)".
    const m = titolo.match(/@([a-z0-9-]+)/i) || titolo.match(/\(@?([a-z]+-[a-z]+)\)/);
    if (m) reparto = m[1];
  }
  // Il flag `u` non è decorativo: senza, la classe toglie mezza emoji e lascia l'altra metà orfana.
  titolo = titolo.replace(/^[🟢🟡🔴⚠️✅❌️]+\s*/u, "").trim();
  // Il numero fisso della card («#41 — …»): si LEGGE senza toglierlo dal titolo grezzo.
  const mNum = titolo.match(/^#(\d+)\s*[—–-]\s/);
  return { data, reparto, titolo, cartellino: mNum ? mNum[1] : "" };
}

/**
 * Le celle di una riga-tabella che è una card (formato vecchio a 8 colonne), oppure null.
 * @param {string} riga
 * @returns {string[]|null}
 */
export function celleCard(riga) {
  const line = String(riga || "").trim();
  if (!line.startsWith("|")) return null;
  const celle = line.split("|").slice(1, -1).map((c) => c.trim());
  if (celle.length < 8 || !/^\d+$/.test(celle[0])) return null;
  return celle;
}

/**
 * I numeri di card che compaiono PIÙ di una volta nel file (intestazioni ##/### e righe-tabella,
 * che vivono nello stesso spazio di numeri). I commenti HTML non contano: dentro ci sono esempi.
 * Si calcola sul file INTERO, card chiuse comprese, così il Pannello e l'esecutore — che non
 * scartano le stesse card — arrivano allo stesso insieme e quindi allo stesso id.
 * @param {string} md
 * @returns {Set<string>}
 */
export function cartelliniDoppi(md) {
  const pulito = String(md || "").replace(/<!--[\s\S]*?-->/g, "");
  /** @type {Map<string, number>} */
  const conta = new Map();
  for (const r of pulito.split("\n")) {
    let n = "";
    if (/^#{2,3}\s+/.test(r)) n = parseHeading(r).cartellino;
    else {
      const c = celleCard(r);
      if (c) n = c[0];
    }
    if (n) conta.set(n, (conta.get(n) || 0) + 1);
  }
  return new Set([...conta].filter(([, k]) => k > 1).map(([n]) => n));
}

/**
 * L'identità stabile di una card.
 *   · numero fisso > NUMERO_PONTE e unico nel file  → "C<numero>" (non dipende dal titolo);
 *   · altrimenti                                    → l'impronta di sempre (hashTitolo).
 * I due spazi non si toccano: "C" + cifre contro "S" + base36.
 * @param {{data?: string, reparto?: string, titolo?: string, cartellino?: string}} card
 * @param {Set<string>} [doppi] il risultato di cartelliniDoppi sul file da cui viene la card
 * @returns {string}
 */
export function idCard(card, doppi = new Set()) {
  const n = String(card?.cartellino || "").trim();
  if (/^\d+$/.test(n) && Number(n) > NUMERO_PONTE && !doppi.has(n)) return "C" + String(Number(n));
  return hashTitolo(card?.data || "", card?.reparto || "", card?.titolo || "");
}

/**
 * IL GUARDIANO (AR-411 c): le card ancora aperte che hanno cambiato identità rispetto alla foto
 * precedente. La card «stessa» si riconosce dal suo numero fisso, che resta anche quando l'id cambia.
 * @param {Record<string, string>} prima  numero → id, dalla foto del giro precedente
 * @param {{cartellino: string, id: string, titolo?: string}[]} adesso le card aperte di oggi
 * @param {Record<string, string>} [accettate] numero → id nuovo già accettato con un motivo
 * @returns {{cartellino: string, da: string, a: string, titolo: string}[]}
 */
export function identitaCambiate(prima, adesso, accettate = {}) {
  const out = [];
  for (const c of adesso || []) {
    if (!c?.cartellino) continue;
    const vecchio = prima?.[c.cartellino];
    if (!vecchio || vecchio === c.id) continue;
    if (accettate?.[c.cartellino] === c.id) continue;
    out.push({ cartellino: c.cartellino, da: vecchio, a: c.id, titolo: c.titolo || "" });
  }
  return out;
}

/**
 * Il verso pericoloso: due card DIVERSE con la stessa identità. Se succede, una firma data per una
 * apre anche l'altra. Deve tornare sempre vuoto.
 * @param {{id: string, cartellino?: string, titolo?: string}[]} carte
 * @returns {{id: string, quante: number}[]}
 */
export function identitaCondivise(carte) {
  /** @type {Map<string, Set<string>>} */
  const per = new Map();
  for (const c of carte || []) {
    const chi = `${c.cartellino || ""}|${c.titolo || ""}`;
    if (!per.has(c.id)) per.set(c.id, new Set());
    per.get(c.id)?.add(chi);
  }
  return [...per].filter(([, s]) => s.size > 1).map(([id, s]) => ({ id, quante: s.size }));
}
