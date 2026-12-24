"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONVIDADOS, video } from "@/lib/dados";

const COR = ["bg-verm text-papel", "bg-noite text-fita", "bg-azul text-papel"];
const FILAS = [CONVIDADOS.slice(0, 8), CONVIDADOS.slice(8, 15), CONVIDADOS.slice(15)];

export function Convidados() {
  const raiz = useRef<HTMLElement>(null), multidao = useRef<HTMLDivElement>(null);
  const [tocado, setTocado] = useState("");
  useEffect(() => {
    const m = multidao.current!; m.scrollLeft = (m.scrollWidth - m.clientWidth) / 2;
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = raiz.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 45%", once: true } });
      tl.from(".palavra", { scale: 1.6, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0, duration: 0.32, stagger: 0.12, ease: "power4.in" });
      gsap.utils.toArray<HTMLElement>(".fila").forEach((f, i) => tl.from(f.children, { y: 420, duration: 0.7, stagger: { each: 0.04, from: "center" }, ease: "back.out(1.2)" }, 0.2 + i * 0.16));
      el.addEventListener("focusin", () => tl.progress(1), { once: true });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={raiz} id="convidados" className="rasgo-topo relative z-10 -mt-7 flex min-h-svh flex-col justify-between overflow-hidden bg-fita pt-16 text-noite">
      <h2 className="flex flex-wrap gap-x-[0.22em] px-4 font-slab text-[clamp(5rem,12.4vw,15rem)] leading-[0.86] md:px-8">
        {["Quem", "já", "colou"].map((p, i) => <span key={p} className={`palavra ${i === 2 ? "text-verm" : ""}`}>{p}</span>)}
      </h2>
      <div ref={multidao} className="multidao">
        {FILAS.map((fila, f) => (
          <ul key={f} className="fila" style={{ "--z": f } as CSSProperties}>
            {fila.map((c, k) => (
              <li key={c.id} className={tocado === c.id ? "pessoa aceso" : "pessoa"} style={{ "--p": c.w / 460, "--cx": c.cx } as CSSProperties}>
                <a href={video(c.id)} target="_blank" rel="noreferrer" aria-label={`Assistir ${c.nome}, episódio ${c.n}`}
                  onClick={(e) => { /* no dedo, o primeiro toque apresenta a pessoa e o segundo abre */ if (tocado !== c.id && matchMedia("(hover: none)").matches) { e.preventDefault(); setTocado(c.id); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } }}>
                  {/* eslint-disable @next/next/no-img-element */}
                  <img src={`/muro/gente/${c.foto}_ht.webp`} alt="" width={c.w} height={460} loading="lazy" />
                  <img className="cor" src={`/muro/gente/${c.foto}.webp`} alt="" width={c.w} height={460} loading="lazy" />
                  {/* eslint-enable @next/next/no-img-element */}
                  <span className={`tira tira-p nome ${COR[k % 3]}`}>{c.nome}</span>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
