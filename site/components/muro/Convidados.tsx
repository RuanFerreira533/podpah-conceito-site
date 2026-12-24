"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EPISODIOS, video } from "@/lib/dados";

const COR = ["bg-verm text-papel", "bg-noite text-fita", "bg-azul text-papel", "bg-fita text-noite"];
const ORDEM = [5, 2, 0, 1, 6, 3, 4]; // alterna larguras para ninguém tampar ninguém

export function Convidados() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = raiz.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 45%", once: true } });
      tl.from(".palavra", { scale: 1.6, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0, duration: 0.32, stagger: 0.12, ease: "power4.in" })
        .from(".pessoa", { yPercent: 105, duration: 0.75, stagger: { each: 0.07, from: "center" }, ease: "back.out(1.25)" }, 0.25);
      el.addEventListener("focusin", () => tl.progress(1), { once: true });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={raiz} id="convidados" className="rasgo-topo relative z-10 -mt-7 flex min-h-svh flex-col justify-between overflow-hidden bg-papel pt-20 text-noite md:pt-24">
      <h2 className="flex flex-wrap gap-x-[0.22em] px-4 font-slab text-[clamp(5rem,12.4vw,15rem)] leading-[0.86] md:px-8">
        {["Quem", "já", "colou"].map((p, i) => <span key={p} className={`palavra ${i === 2 ? "text-verm" : ""}`}>{p}</span>)}
      </h2>
      <ul className="fila">
        {ORDEM.map((n, k) => { const e = EPISODIOS[n]; return (
          <li key={e.id} className="pessoa" style={{ "--p": e.w / e.h } as React.CSSProperties}>
            <a href={video(e.id)} target="_blank" rel="noreferrer" aria-label={`Assistir ${e.nome}, episódio ${e.n}`}>
              {/* eslint-disable @next/next/no-img-element */}
              <img src={`/muro/${e.foto}_ht.webp`} alt="" width={e.w} height={e.h} loading="lazy" />
              <img className="cor" src={`/muro/${e.foto}.webp`} alt="" width={e.w} height={e.h} loading="lazy" />
              {/* eslint-enable @next/next/no-img-element */}
              <span className={`tira nome ${COR[k % COR.length]}`}>{e.nome}</span>
            </a>
          </li>
        ); })}
      </ul>
    </section>
  );
}
