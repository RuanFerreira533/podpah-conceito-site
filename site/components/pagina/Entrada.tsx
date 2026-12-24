"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Faixas } from "@/lib/faixas";

const LUZES = [3, 2, 1, 0]; // a de cima é a sala apagada; cada uma que some acende a próxima luz

/** Só na primeira entrada: estúdio apagado e lacrado, as faixas caem, as luzes piscam e a TV liga. Toque, tecla ou rolagem pula. */
export function Entrada() {
  const [acabou, setAcabou] = useState(false);
  const caixa = useRef<HTMLDivElement>(null), tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const raiz = document.documentElement;
    const fim = () => { raiz.dataset.visto = "1"; try { sessionStorage.setItem("visto", "1"); sessionStorage.setItem("abertura", "1"); } catch {} setAcabou(true); };
    if (raiz.dataset.visto || matchMedia("(prefers-reduced-motion: reduce)").matches) { fim(); return; }
    let vivo = true, quadro = 0, tl: gsap.core.Timeline | null = null, prazo = 0;
    const pano = new Image(); pano.src = "/cena/fita.webp";
    const luz = (n: number) => caixa.current!.querySelector(`[data-luz="${n}"]`);

    pano.decode().then(() => {
      if (!vivo) return;
      const f = new Faixas(tela.current!, pano, innerWidth, innerHeight);
      let antes = performance.now();
      const laco = (t: number) => { const segue = f.quadro(Math.max(0, t - antes) / 1000); antes = t; if (segue) quadro = requestAnimationFrame(laco); };
      quadro = requestAnimationFrame(laco);
      const portas = "#estudio .portas > *";
      tl = gsap.timeline({ paused: true, onComplete: fim }).set(portas, { autoAlpha: 0, y: 24 }, 0);
      for (let i = 0; i < f.total; i++) tl.add(() => f.soltar(i), 0.7 + i * 0.2);
      // cada luz falha antes de firmar; espaçadas para nunca passar de três piscadas por segundo
      const acende = (n: number, em: number, falhas: number) => { let t = em; for (let i = 0; i < falhas; i++) { tl!.set(luz(n), { opacity: 0.15 }, t).set(luz(n), { opacity: 0.92 }, t + 0.09); t += 0.32; } tl!.to(luz(n), { opacity: 0, duration: 0.12 }, t); };
      acende(0, 1.95, 2); acende(1, 2.95, 1); acende(2, 3.55, 1);
      tl.to(f, { luz: 1, duration: 0.4 }, 2.6)
        .to(luz(3), { opacity: 0, duration: 0.35, ease: "power2.out" }, 4.2)
        .to(portas, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08, ease: "power3.out" }, 4.4);
      // começa com as fotos prontas, mas não prende ninguém: 4 s no máximo
      const fotos = [...document.querySelectorAll<HTMLImageElement>("#estudio img")];
      Promise.race([Promise.allSettled(fotos.map((i) => i.decode())), new Promise((ok) => { prazo = window.setTimeout(ok, 4000); })]).then(() => { if (vivo) tl!.play(); });
    }).catch(() => vivo && fim());

    const pula = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    pula.forEach((n) => addEventListener(n, fim, { once: true, passive: true }));
    return () => {
      vivo = false; cancelAnimationFrame(quadro); clearTimeout(prazo); tl?.kill(); gsap.set("#estudio .portas > *", { clearProps: "opacity,visibility,transform" });
      pula.forEach((n) => removeEventListener(n, fim));
    };
  }, [acabou]);

  if (acabou) return null;
  return (
    <div ref={caixa} aria-hidden="true" className="entrada">
      {LUZES.map((n) => (
        <picture key={n}>
          <source media="(orientation: portrait)" srcSet={`/cena/v/luz${n}.webp`} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-luz={n} src={`/cena/h/luz${n}.webp`} alt="" className="foto" fetchPriority={n ? "auto" : "high"} />
        </picture>
      ))}
      <canvas ref={tela} />
    </div>
  );
}
