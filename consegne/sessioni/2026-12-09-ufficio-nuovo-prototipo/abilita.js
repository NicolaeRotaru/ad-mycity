/**
 * CHI LO SA FARE? (Nicola, 7/12/2026: «migliora l'efficienza con cui posso usare questo team»).
 *
 * Nicola scrive cosa gli serve («un reel per il fornaio», «il bando del Comune») e l'ufficio gli dice a
 * quali senior darlo, perché, e li accende sulla mappa. Funzione pura: niente rete, niente AI, si prova
 * con `node --test` (lib/ufficio-abilita.test.mts).
 *
 * Il metodo è volutamente semplice e prevedibile: le parole della richiesta si confrontano con il nome,
 * le richieste tipiche, le competenze e la descrizione di ogni senior. Le parole si riducono alla radice
 * togliendo la desinenza, così «bando» trova «bandi» e «negozio» trova «negozi». Ogni campo pesa
 * diverso: chi ha nel mansionario la frase giusta viene prima di chi la nomina solo nella descrizione.
 * E ogni parola pesa quanto è rara nella squadra: «reel» lo dicono in pochi e conta molto, «quanto» lo
 * dicono in tanti e conta poco.
 */
/** Parole che non dicono niente su CHI serve: articoli, preposizioni, e i verbi di chi chiede. */
const VUOTE = new Set(("il lo la i gli le un uno una di da del dello della dei degli delle al allo alla ai agli alle dal dalla dai " +
    "nel nella nei nelle sul sulla sui sulle con per tra fra che chi cosa come e ed o od ma se non mi ti ci vi si " +
    "mio mia tuo tua suo sua nostro nostra questo questa quello quella fai fare fammi faccia voglio vorrei serve " +
    "servono ho hai abbiamo dammi trova trovami prepara preparami scrivi scrivimi aiuto aiutami qualcosa tutto tutti " +
    // I verbi di chi chiede. «devo» diventava «dev», cioè il nome di backend-dev e frontend-dev, che pesa
    // più di tutto: «devo fare la fattura» dava loro due per primi (collaudo del 7/12/2026).
    "devo devi deve dobbiamo dovete devono dovrei dovere posso puoi puo possiamo potete vuoi vuole vogliamo volete " +
    "sono sei siamo era c ce mi serve servirebbe bisogna occorre far " +
    // Gli ausiliari e le parole di quantità o di tempo che si dicono di tutto (secondo collaudo, 7/12/2026:
    // «ha» lasciato dentro faceva vincere chi ha «ha» nelle sue frasi).
    "ha hanno avete essere avere stato stata fatto fatta fatti tanto molto poco troppo bene male quando dove " +
    "perche qualcuno ancora gia sempre mai partire " +
    // «a posto» diventava «post», e portava i senior dei post Instagram nella privacy.
    "posto").split(" "));
/**
 * Modi di dire che valgono come altre parole, letti PRIMA di spezzare la frase. Vanno qui e non fra le
 * parole singole perché la parola da sola significa altro: «apre» in «non si apre» è un guasto, in «apre il
 * nuovo negozio» no; «telefono» in «dal telefono» è il cellulare di chi naviga, in «il telefono del negozio»
 * no; «numeri di telefono» sono dati personali, non i numeri della settimana.
 */
const MODI_DI_DIRE = [
    [/\b(?:dal|sul|col|dallo|sullo) (?:telefono|cellulare|telefonino|smartphone)\b/g, " mobile smartphone "],
    [/\bnumer[oi] di telefono\b/g, " dati personali contatti "],
    [/\bci mette (?:tanto|molto|troppo)\b/g, " lento "],
    [/\bditta individuale\b/g, " impresa registro imprese regime fiscale partita iva "],
    [/\bpunto vendita\b/g, " negozio "],
];
/**
 * Parole che cambiano senso secondo DI CHI si parla (terzo collaudo, 8/12/2026). «Non parte» è un guasto
 * se parla del sito, non se parla del rider o della campagna; «è caduto» è un infortunio per un fattorino
 * e un guasto per il server; «scaduto» è roba da buttare per un prodotto, non per un contratto o una
 * polizza; «lento» è un problema di prestazioni per una pagina, non per una persona. Senza il soggetto
 * giusto la parola resta com'è e conta per quello che dice.
 */
const DEL_SITO = /\b(?:sito|siti|app|applicazione|pagina|pagine|server|pannello|link|carrello|checkout|login|piattaforma|database|dominio|portale|marketplace|schermata|pulsante|bottone)\b/;
const PERSONA = /\b(?:fattorin[oi]|rider|corrier[ei]|dipendent[ei]|ragazz[oa]|commess[oa]|lavorator[ei]|client[ei]|signor[ae]?|persona|collega|operai[oa]?)\b/;
const CIBO = /\b(?:prodott[oi]|cibo|cibi|aliment[io]|alimentari|merce|merci|pane|latte|carne|pesce|formaggi[oi]?|yogurt|frutta|verdura|confezion[ei]|scaffal[ei])\b/;
const LENTO = " prestazioni affidabilita giu "; // non «performance»: è nel nome di ads-performance
const SECONDO_IL_SOGGETTO = [
    [DEL_SITO, /\bnon si apre\b|\bnon (?:va|funziona|parte|carica)\b|\bcadut[oa]\b/g, " giu errori bug "],
    [DEL_SITO, /\blent[oaie]\b|\blentezza\b/g, LENTO],
    [DEL_SITO, /\bnon si vede\b|\bsi vede male\b/g, " interfaccia schermo "],
    [DEL_SITO, /\bmenu\b/g, " menu interfaccia pagine componenti "],
    [DEL_SITO, /\battaccat[oa]\b/g, " attacco incidenti sicurezza "],
    [PERSONA, /\bcadut[oa]\b/g, " infortunio incidente sicurezza infortuni "],
    [CIBO, /\bscadut[oaie]\b/g, " scaduti alimentare haccp "],
];
/**
 * Parole che il mansionario dice in un altro modo. La parola di Nicola si sostituisce con queste prima di
 * cercare: «srl» non c'è in nessun mansionario, «società» e «statuto» sì; «tasse» avrebbe la stessa
 * radice di «tasso» (credito), «lento» quella del «ritmo lento» dei video. È un vocabolario, non
 * un'intelligenza: ogni voce viene da una richiesta vera che sbagliava, e la prova misura anche richieste
 * che non sono servite a scriverlo.
 */
const ALTRE_PAROLE = {
    srl: ["societa", "costituire", "statuto"],
    spa: ["societa", "costituire", "statuto"],
    snc: ["societa", "costituire", "statuto"],
    tasse: ["fiscale", "fisco", "imposte", "tributi", "dichiarazione"],
    tassa: ["fiscale", "fisco", "imposte", "tributi", "dichiarazione"],
    numeri: ["numeri", "kpi", "analisi"],
    quanti: ["quanti", "numeri", "analisi"],
    quante: ["quante", "numeri", "analisi"],
    soldi: ["soldi", "payout", "incassi", "pagamenti"],
    logo: ["logo", "grafica", "grafiche", "marchio"],
    sicuro: ["sicurezza", "protezione", "privacy"],
    sicuri: ["sicurezza", "protezione", "privacy"],
    sicura: ["sicurezza", "protezione", "privacy"],
    andarsene: ["churn", "abbandono", "retention", "calo"],
    negoziante: ["negoziante", "negozio"],
    negozianti: ["negozianti", "negozi"],
    assicurazione: ["assicurazione", "polizza", "polizze", "assicurativo"],
    assicurazioni: ["assicurazioni", "polizza", "polizze", "assicurativo"],
    presta: ["prestito", "credito", "finanziamento", "mutuo"],
    prestito: ["prestito", "credito", "finanziamento", "mutuo"],
    prestiti: ["prestiti", "credito", "finanziamento", "mutuo"],
    hacker: ["hacker", "attacco", "incidenti", "sicurezza"],
};
/**
 * La radice: si toglie la desinenza. «Negozi», «negozio» → «negoz»; «bando», «bandi» → «band».
 *
 * Due regole in più, dal secondo collaudo del 7/12/2026:
 *  · un verbo con un pronome attaccato torna all'infinito: «convincerli» → «convincere», così trova
 *    «convinco»; «andarsene» → «andare». Con i pronomi di 2 lettere serve un tema lungo, se no «esperti»
 *    diventerebbe «espere» e non troverebbe più «esperto»;
 *  · una radice di 3 lettere ricorda se la parola finiva in vocale: «logo» → «log~», «log» → «log». Senza,
 *    un logo nuovo andava a chi «controlla i log», e «devo» a backend-dev. «sito» e «siti» restano uguali.
 */
function radice(parola) {
    const p = parola
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/(ar|er|ir)(?:sene|sela|selo|celo|cela|gli)$/, "$1e")
        // Un pronome di 2 lettere solo dopo un tema di almeno 4: «esperti», «aperti», «merci», «parla», «carne»
        // e «parti» sono parole intere, non «esper-ti» o «par-la» (terzo collaudo, 8/12/2026).
        .replace(/^(.{4,}?)(ar|er|ir)(?:li|lo|la|le|ne|mi|ti|ci|si|vi)$/, "$1$2e");
    const r = p.replace(/[aeiou]+$/, "");
    if (r.length >= 4)
        return r;
    if (r.length === 3)
        return r === p ? r : `${r}~`;
    return p;
}
/** Le radici in ordine, ripetizioni comprese: servono a riconoscere due parole che stanno vicine. */
function radiciInFila(testo, conAltreParole = false) {
    let t = String(testo || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "");
    if (conAltreParole) {
        for (const [re, al] of MODI_DI_DIRE)
            t = t.replace(re, al);
        for (const [soggetto, re, al] of SECONDO_IL_SOGGETTO)
            if (soggetto.test(t))
                t = t.replace(re, al);
    }
    const parole = t
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 2 && !VUOTE.has(w))
        .flatMap((w) => (conAltreParole && ALTRE_PAROLE[w]) || [w]);
    return parole.map(radice);
}
function radici(testo) {
    return [...new Set(radiciInFila(testo))];
}
/**
 * Una radice della richiesta tocca una radice del testo: uguale, o (da 6 lettere) l'inizio di una più
 * lunga, così «fattura» trova «fatturazione». Sotto le 6 lettere solo uguale: «comune» non deve trovare
 * «comunicato».
 */
function tocca(q, t) {
    // Anche al contrario, da 6 lettere: «convincer» (convincerli) trova «convinc» (convinco).
    return q === t || (q.length >= 6 && t.startsWith(q)) || (t.length >= 6 && q.startsWith(t));
}
// «titolo» è la descrizione fino al trattino lungo: «Usa per il lato rider — reclutamento, …». È la riga che
// dice di cosa si occupa il senior, e pesa come le sue richieste tipiche; il resto della descrizione pesa 1.
const PESI = { nome: 5, titolo: 3, richieste: 3, sa_fare: 2, descrizione: 1 };
function titoloDi(descrizione) {
    const d = String(descrizione || "");
    const i = d.indexOf(" — ");
    return i > 0 ? d.slice(0, i) : "";
}
/**
 * I senior che sanno fare quello che Nicola ha scritto, dal più adatto. Ognuno con «perché»: la frase del
 * suo mansionario che ha fatto centro, da mostrare accanto al nome. Richiesta vuota: nessuno.
 */
function chiSaFare(richiesta, squadra, quanti = 5) {
    var _a, _b, _c;
    const inFila = radiciInFila(richiesta, true);
    const q = [...new Set(inFila)];
    if (!q.length)
        return [];
    // Le coppie di parole vicine nella richiesta («nuovi negozi»): chi le ha vicine anche lui prende di più.
    // «nuovi» e «negozi» da sole le dicono in tanti; insieme le dicono vendite e onboarding-negozi.
    const coppie = inFila.slice(1).map((b, i) => [inFila[i], b]).filter(([a, b]) => a !== b);
    const schede = squadra.map((s) => {
        var _a, _b;
        return ({
            s,
            campi: [
                { peso: PESI.nome, frasi: [s.nome.replace(/-/g, " ")] },
                { peso: PESI.titolo, frasi: [titoloDi(s.descrizione)].filter(Boolean) },
                { peso: PESI.richieste, frasi: (_a = s.richieste) !== null && _a !== void 0 ? _a : [] },
                { peso: PESI.sa_fare, frasi: (_b = s.sa_fare) !== null && _b !== void 0 ? _b : [] },
                { peso: PESI.descrizione, frasi: [s.descrizione] },
            ].map((c) => ({ ...c, rad: c.frasi.map(radici), fila: c.frasi.map((f) => radiciInFila(f)) })),
        });
    });
    // Quanto è rara ogni parola: in quanti senior compare (in qualunque campo).
    const rara = new Map();
    for (const radQ of q) {
        const df = schede.filter((x) => x.campi.some((c) => c.rad.some((r) => r.some((t) => tocca(radQ, t))))).length;
        rara.set(radQ, df ? Math.log(1 + squadra.length / df) : 0);
    }
    const out = [];
    for (const { s, campi } of schede) {
        let punti = 0;
        let perche = "";
        let pesoPerche = 0;
        for (const radQ of q) {
            // Ogni parola della richiesta conta una volta sola, nel campo che pesa di più.
            let migliore = 0;
            let tutti = 0;
            for (const c of campi) {
                let qui = false;
                for (const [i, frase] of c.frasi.entries()) {
                    if (!c.rad[i].some((t) => tocca(radQ, t)))
                        continue;
                    qui = true;
                    if (c.peso > migliore)
                        migliore = c.peso;
                    if (c.peso > pesoPerche && c !== campi[0]) {
                        pesoPerche = c.peso;
                        perche = frase;
                    }
                }
                if (qui)
                    tutti += c.peso;
            }
            // Conta il campo migliore; gli altri campi che la dicono anche loro aggiungono poco, ma rompono i
            // pari: chi ha «rider» nel mansionario E nella descrizione viene prima di chi lo ha una volta sola.
            punti += (migliore + 0.15 * (tutti - migliore)) * ((_a = rara.get(radQ)) !== null && _a !== void 0 ? _a : 0);
        }
        for (const [a, b] of coppie) {
            let migliore = 0;
            for (const c of campi) {
                if (c.peso <= migliore)
                    continue;
                if (c.fila.some((f) => f.some((t, i) => i > 0 && tocca(a, f[i - 1]) && tocca(b, t))))
                    migliore = c.peso;
            }
            punti += (migliore * (((_b = rara.get(a)) !== null && _b !== void 0 ? _b : 0) + ((_c = rara.get(b)) !== null && _c !== void 0 ? _c : 0))) / 2;
        }
        if (punti > 0)
            out.push({ nome: s.nome, punti: Math.round(punti * 100) / 100, perche: perche || s.descrizione });
    }
    return out.sort((a, b) => b.punti - a.punti || a.nome.localeCompare(b.nome)).slice(0, quanti);
}
