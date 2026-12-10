/** Le parole che l'ufficio e la sua chat usano per gli stati dei compiti e per i nomi (prima stavano in Ufficio.tsx). */
export const STATO_COMPITO: Record<string, { parola: string; colore: string }> = {
  in_attesa: { parola: "In coda", colore: "#f0b04f" },
  in_corso: { parola: "Ci sta lavorando", colore: "#3cc0b0" },
  fatto: { parola: "Fatto", colore: "#6cc17a" },
  errore: { parola: "Errore", colore: "#ef6b7d" },
  annullato: { parola: "Fermato", colore: "#9a9aa6" },
};

export const nomeDi = (n: string) => (n === "AD" ? "AD" : n === "nicola" ? "Nicola" : n);
