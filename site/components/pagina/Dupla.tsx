"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DUPLA, video } from "@/lib/dados";

/** A tela dividida entre os dois. Mouse, toque ou Tab escolhe um lado; no lado aberto, o clique assiste. */
export function Dupla() {
  const [lado, setLado] = useState(-1);
  const jaAberto = useRef(false), passeio = useRef<number[]>([]);
  const abrir = (i: number) => { passeio.current.forEach(clearTimeout); setLado(i); };

  // só na primeira entrada: os dois se encontram no meio e cada um dá o seu olá
  useEffect(() => {
    const raiz = document.documentElement;
    if (raiz.dataset.visto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    passeio.current = [[0, 1300], [1, 2300], [-1, 3300]].map(([i, t]) => window.setTimeout(() => setLado(i), t));
    const fim = window.setTimeout(() => { raiz.dataset.visto = "1"; try { sessionStorage.setItem("visto", "1"); } catch {} }, 1200);
    return () => { passeio.current.forEach(clearTimeout); clearTimeout(fim); };
  }, []);

  return (
    <section id="dupla" aria-label="Igão e Mítico" className="dupla" data-lado={lado} onPointerLeave={(e) => { if (e.pointerType === "mouse") abrir(-1); }}>
      <h1 className="sr-only">Podpah, com Igão e Mítico</h1>
      {DUPLA.map((p, i) => (
        <a key={p.nome} href={video(p.id)} target="_blank" rel="noreferrer" className={`lado lado-${i} ${i === lado ? "aberto" : ""}`} aria-label={`${p.nome}: assistir o episódio ${p.n}`}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") abrir(i); }}
          onPointerDown={() => { jaAberto.current = i === lado; }}
          onFocus={() => abrir(i)}
          onClick={(e) => { /* no dedo, o primeiro toque só escolhe o lado */ if (e.detail && !jaAberto.current) { e.preventDefault(); abrir(i); } }}>
          <span aria-hidden="true" className="marca"><span className="toda">PODPAH</span><span className="meia">{i ? "PAH" : "POD"}</span></span>
          {p.fotos.map((f, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={f.arq} src={`/dupla/${f.arq}.webp`} alt="" width={f.w} height={f.h} className={k ? "oculos" : "serio"} style={{ "--cx": f.cx, "--k": f.k } as CSSProperties} fetchPriority={k ? "auto" : "high"} />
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
