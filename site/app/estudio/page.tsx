import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";
import { Menu } from "@/components/muro/Menu";

export const metadata: Metadata = { title: "Estúdio, Podpah conceito" };

export default function Estudio() {
  return <main><Menu noEstudio className="top-3 md:top-6" /><Hero /></main>;
}
