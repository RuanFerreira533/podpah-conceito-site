"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { contar, ouvir } from "@/lib/junto";
import { DUPLA, video } from "@/lib/dados";

/** A tela dividida entre os dois. Mouse, toque ou Tab escolhe um lado; no lado aberto, o clique assiste. */
export function Dupla() {
  const [lado, setLado] = useState(-1);
  const jaAberto = useRef(false), raiz = useRef<HTMLElement>(null), mexeu = useRef(0);

  // enquanto ninguém mexe, os dois se revezam sozinhos
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visivel = false;
    const vista = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.5 }); vista.observe(raiz.current!);
    const vez = setInterval(() => { if (visivel && !raiz.current!.matches(":hover, :focus-within") && Date.now() - mexeu.current > 8000) setLado((l) => (l === 0 ? 1 : 0)); }, 2600);
    return () => { vista.disconnect(); clearInterval(vez); };
  }, []);

  // no link /junto, o lado aberto no PC vale também no celular, que para de revezar sozinho
  useEffect(() => { contar({ d: lado }); }, [lado]);
  useEffect(() => ouvir((e) => { mexeu.current = Infinity; if (e.d !== undefined) setLado(e.d); }), []);

  return (
    <section ref={raiz} id="dupla" aria-label="Igão e Mítico" className="dupla" data-lado={lado} onPointerLeave={(e) => { if (e.pointerType === "mouse") setLado(-1); }}>
      <h2 className="sr-only">Igão e Mítico</h2>
      {DUPLA.map((p, i) => (
        <a key={p.nome} href={video(p.id)} target="_blank" rel="noreferrer" className={`lado lado-${i} ${i === lado ? "aberto" : ""}`} aria-label={`${p.nome}: assistir o episódio ${p.n}`}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setLado(i); }}
          onPointerDown={() => { mexeu.current = Date.now(); jaAberto.current = i === lado; }}
          onFocus={() => setLado(i)}
          onClick={(e) => { /* no dedo, o primeiro toque só escolhe o lado */ if (e.detail && !jaAberto.current) { e.preventDefault(); setLado(i); } }}>
          <span aria-hidden="true" className="marca"><span className="toda">PODPAH</span><span className="meia">{i ? "PAH" : "POD"}</span></span>
          {p.fotos.map((f, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={f.arq} src={`/dupla/${f.arq}.webp`} alt="" width={f.w} height={f.h} className={k ? "oculos" : "serio"} style={{ "--cx": f.cx, "--k": f.k } as CSSProperties} loading="lazy" />
          ))}
          <span className="ficha-d">
            <span className="nome-d">{p.nome}</span>
            <span className="mais"><span className="num">Episódio {p.n}</span><span className="botao">Dar o play</span></span>
          </span>
        </a>
      ))}
    </section>
  );
}
