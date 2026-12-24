"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROGRAMAS } from "@/lib/dados";

const COR = ["bg-verm text-fita", "bg-azul text-papel", "bg-fita text-noite", "bg-papel text-verm", "bg-verde text-fita"];

export function Programas() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".faixa").forEach((f, i) => gsap.from(f, { xPercent: i % 2 ? 100 : -100, duration: 0.7, delay: i * 0.05, ease: "power3.out", scrollTrigger: { trigger: raiz.current, start: "top 75%", once: true } }));
    }, raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={raiz} id="programas" className="overflow-hidden bg-noite" aria-label="Programas">
      <h2 className="sr-only">Programas</h2>
      {PROGRAMAS.map((p, i) => (
        <a key={p.nome} href={p.link} target="_blank" rel="noreferrer" className={`faixa ${COR[i]}`}>
          <span className="titulo">{p.nome}</span>
          <span className="num shrink-0">{p.qtd}</span>
        </a>
      ))}
    </section>
  );
}
