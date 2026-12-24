"use client";

import { useEffect, useRef, useState } from "react";
import { DUPLA } from "@/lib/dados";
import { Metade } from "./Metade";

/** Só na primeira entrada: a tela treme com os dois, racha na divisa e abre como porta no estúdio. Qualquer toque, tecla ou rolagem pula. */
export function Entrada() {
  const [fase, setFase] = useState(0); // 0 treme, 1 óculos, 2 abre, 3 acabou
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raiz = document.documentElement, relogio: number[] = [];
    const fim = () => { raiz.dataset.visto = "1"; try { sessionStorage.setItem("visto", "1"); } catch {} setFase(3); };
    if (raiz.dataset.visto || matchMedia("(prefers-reduced-motion: reduce)").matches) { fim(); return; }
    let vivo = true;
    const fotos = [...caixa.current!.querySelectorAll("img"), ...document.querySelectorAll<HTMLImageElement>("#estudio img")];
    const espera = (ms: number) => new Promise<void>((ok) => { relogio.push(window.setTimeout(ok, ms)); });
    // abre só com as fotos prontas, mas nunca prende ninguém: 4 s no máximo
    Promise.all([espera(700), Promise.race([Promise.allSettled(fotos.map((f) => f.decode())), espera(4000)])]).then(() => {
      if (!vivo) return;
      setFase(1);
      relogio.push(window.setTimeout(() => { raiz.dataset.abre = ""; setFase(2); }, 750), window.setTimeout(fim, 1900), window.setTimeout(() => delete raiz.dataset.abre, 2300));
    });
    const pula = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    pula.forEach((n) => addEventListener(n, fim, { once: true, passive: true }));
    return () => { vivo = false; relogio.forEach(clearTimeout); delete raiz.dataset.abre; pula.forEach((n) => removeEventListener(n, fim)); };
  }, []);

  if (fase === 3) return null;
  return (
    <div ref={caixa} aria-hidden="true" className="entrada" data-fase={fase}>
      <div className="dupla">
        {DUPLA.map((p, i) => <div key={p.nome} className={`lado lado-${i} ${fase ? "aberto" : ""}`}><Metade p={p} i={i} /></div>)}
      </div>
    </div>
  );
}
