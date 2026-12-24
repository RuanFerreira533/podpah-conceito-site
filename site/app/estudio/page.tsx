import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";
import { Porta } from "@/components/muro/Porta";

export const metadata: Metadata = { title: "Estúdio, Podpah conceito" };

export default function Estudio() {
  return <main><Hero /><Porta href="/" className="tira tira-p fixed left-1/2 top-16 z-50 md:top-4 -translate-x-1/2 bg-verm text-papel">Voltar ao muro</Porta></main>;
}
