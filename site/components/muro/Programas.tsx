"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROGRAMAS } from "@/lib/dados";

// classe da letra e tamanho em % da largura da tela e altura da faixa, para cada nome encher a faixa
const ESTILO = [["font-slab bg-verm text-fita", 13.2, 15.5], ["font-anton uppercase bg-azul text-papel", 17, 18.5], ["grito bg-fita text-noite", 10.4, 13.5], ["font-anton uppercase bg-papel text-verm", 18.6, 20], ["font-slab bg-fita text-noite", 9.2, 13]] as const;

export function Programas() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".faixa").forEach((f, i) => gsap.from(f, { xPercent: i % 2 ? 70 : -70, rotation: i % 2 ? 8 : -8, ease: "none", scrollTrigger: { trigger: f, start: "top 108%", end: "top 62%", scrub: 0.5 } }));
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={raiz} id="programas" className="rasgo-topo relative z-20 -mt-7 overflow-hidden bg-noite py-20 md:py-28" aria-label="Programas">
      <h2 className="sr-only">Programas</h2>
      {PROGRAMAS.map((p, i) => (
        <a key={p.nome} href={p.link} target="_blank" rel="noreferrer" className="faixa" style={{ rotate: `${[-1.4, 1, -0.6, 1.5, -1][i]}deg`, zIndex: i }}>
          <span className="por-baixo"><span>{p.qtd}</span><span>Assistir</span></span>
          <span className={`capa ${ESTILO[i][0]}`} style={{ fontSize: `${ESTILO[i][1]}vw`, height: `${ESTILO[i][2]}vw` }}>{p.nome}</span>
        </a>
      ))}
    </section>
  );
}
