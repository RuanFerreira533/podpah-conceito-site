"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { EPISODIOS, video } from "@/lib/dados";

/** Cada letra do nome é uma faixa com um convidado. Mouse, toque ou Tab abre; na faixa aberta, o clique assiste. */
export function Letras() {
  const [aberta, setAberta] = useState(0);
  const jaAberta = useRef(false), passeio = useRef<number[]>([]);
  const abrir = (i: number) => { passeio.current.forEach(clearTimeout); setAberta(i); };

  // só na primeira entrada: as faixas se abrem em sequência e param na IZA
  useEffect(() => {
    const raiz = document.documentElement;
    if (raiz.dataset.visto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    passeio.current = [1, 2, 3].map((i) => window.setTimeout(() => setAberta(i), 1000 + i * 420));
    const fim = window.setTimeout(() => { raiz.dataset.visto = "1"; try { sessionStorage.setItem("visto", "1"); } catch {} }, 1300);
    return () => { passeio.current.forEach(clearTimeout); clearTimeout(fim); };
  }, []);

  return (
    <section id="episodios" aria-label="Últimos convidados">
      <h1 className="sr-only">Podpah</h1>
      <ul className="letras">
        {EPISODIOS.map((e, i) => (
          <li key={e.id} className={i === aberta ? "letra aberta" : "letra"} style={{ "--cor": e.cor, "--tinta": e.tinta, "--i": i } as CSSProperties}>
            <a href={video(e.id)} target="_blank" rel="noreferrer" aria-label={`Assistir ${e.nome}, episódio ${e.n}`}
              onPointerEnter={(ev) => { if (ev.pointerType === "mouse") abrir(i); }}
              onPointerDown={() => { jaAberta.current = i === aberta; }}
              onFocus={() => abrir(i)}
              onClick={(ev) => { /* no dedo, o primeiro toque só abre a faixa */ if (ev.detail && !jaAberta.current) { ev.preventDefault(); abrir(i); } }}>
              <span aria-hidden="true" className="sigla">{"PODPAH"[i]}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/gente/g/${e.foto}.webp`} alt="" width={e.w} height={e.h} style={{ "--cx": e.cx } as CSSProperties} fetchPriority={i < 4 ? "high" : "auto"} />
              <span className="ficha">
                <span><span className="nome-g">{e.nome}</span><span className="num">Episódio {e.n}, {e.tempo}</span></span>
                <span className="botao">Dar o play</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
