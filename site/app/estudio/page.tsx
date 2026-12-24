import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";
import { Menu } from "@/components/pagina/Menu";

export const metadata: Metadata = { title: "Estúdio, Podpah conceito" };

export default function Estudio() {
  return <main><Menu noEstudio /><Hero /></main>;
}
