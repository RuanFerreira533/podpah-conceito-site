"use client";

import { useRef, useState, type CSSProperties } from "react";
import { DUPLA, video } from "@/lib/dados";

/** A tela dividida entre os dois. Mouse, toque ou Tab escolhe um lado; no lado aberto, o clique assiste. */
export function Dupla() {
  const [lado, setLado] = useState(-1);
  const jaAberto = useRef(false);

  return (
    <section id="dupla" aria-label="Igão e Mítico" className="dupla" data-lado={lado} onPointerLeave={(e) => { if (e.pointerType === "mouse") setLado(-1); }}>
      <h2 className="sr-only">Igão e Mítico</h2>
      {DUPLA.map((p, i) => (
        <a key={p.nome} href={video(p.id)} target="_blank" rel="noreferrer" className={`lado lado-${i} ${i === lado ? "aberto" : ""}`} aria-label={`${p.nome}: assistir o episódio ${p.n}`}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setLado(i); }}
          onPointerDown={() => { jaAberto.current = i === lado; }}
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
