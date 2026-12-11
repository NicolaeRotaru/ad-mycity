/**
 * Il tempo di Piacenza in parole, dal codice del servizio meteo (Open-Meteo usa i codici WMO). Funzione pura: la prova
 * è lib/ufficio-meteo.test.mts. Il componente che lo legge e lo disegna è components/ufficio/Meteo.tsx.
 */
/** Il punto di Piacenza (piazza Cavalli), il tempo di adesso. Lo chiede il server: app/api/ufficio/meteo. */
export const URL_METEO = "https://api.open-meteo.com/v1/forecast?latitude=45.05&longitude=9.69&current=weather_code,temperature_2m&timezone=Europe%2FRome";

export type Tempo = { tipo: "sereno" | "nuvole" | "nebbia" | "pioggia" | "neve" | "temporale"; parola: string; gradi: number | null; letto: string };

/** Il codice WMO del tempo in parole (https://open-meteo.com/en/docs, «WMO Weather interpretation codes»). */
export function tempoDaCodice(codice: number): Pick<Tempo, "tipo" | "parola"> {
  if (codice === 0) return { tipo: "sereno", parola: "sereno" };
  if (codice === 1 || codice === 2) return { tipo: "nuvole", parola: "poco nuvoloso" };
  if (codice === 3) return { tipo: "nuvole", parola: "coperto" };
  if (codice === 45 || codice === 48) return { tipo: "nebbia", parola: "nebbia" };
  if (codice >= 51 && codice <= 57) return { tipo: "pioggia", parola: "pioviggine" };
  if ((codice >= 61 && codice <= 67) || (codice >= 80 && codice <= 82)) return { tipo: "pioggia", parola: "pioggia" };
  if ((codice >= 71 && codice <= 77) || codice === 85 || codice === 86) return { tipo: "neve", parola: "neve" };
  if (codice >= 95) return { tipo: "temporale", parola: "temporale" };
  return { tipo: "nuvole", parola: "nuvoloso" };
}

