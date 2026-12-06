import type { Metadata } from "next";
import Ufficio from "@/components/ufficio/Ufficio";

export const metadata: Metadata = {
  title: "L'ufficio della squadra · AD MyCity",
  description: "La squadra dei senior al lavoro, vista dall'alto: si muove solo quando i dati dicono che è successo qualcosa.",
};

export default function PaginaUfficio() {
  return <Ufficio />;
}
