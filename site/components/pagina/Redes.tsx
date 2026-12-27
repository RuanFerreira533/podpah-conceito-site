"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { contar, ouvir } from "@/lib/junto";
import { COMERCIAL, REDES } from "@/lib/dados";

/** O muro de adesivos: cada rede do Podpah é um adesivo, colado um depois do outro quando o muro aparece. */
export function Redes() {
  const raiz = useRef<HTMLElement>(null);
  // no link /junto, o adesivo sob o mouse do PC cresce também no celular
  const [vez, setVez] = useState(-1);
  useEffect(() => ouvir((e) => { if (e.s !== undefined) setVez(e.s); }), []);

  // só esconde depois do JavaScript e se o muro ainda está fora da tela
  useEffect(() => {
    const r = raiz.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || r.getBoundingClientRect().top < innerHeight) return;
    r.dataset.cola = "espera";
    const vista = new IntersectionObserver(([e]) => { if (e.isIntersecting) { r.dataset.cola = "vai"; vista.disconnect(); } }, { rootMargin: "0px 0px -35% 0px" });
    vista.observe(r);
    return () => vista.disconnect();
  }, []);

  return (
    <section ref={raiz} id="redes" className="redes">
      <div className="redes-lado">
        <h2 className="redes-titulo"><span>Cola </span><span>com a </span><span>gente</span></h2>
        <a href={COMERCIAL} target="_blank" rel="noreferrer" className="redes-comercial">Quer ser parceiro?</a>
      </div>
      <ul className="adesivos">
        {REDES.map((r, i) => (
          <li key={r.nome} style={{ "--i": i } as CSSProperties}>
            <a href={r.link} target="_blank" rel="noreferrer" aria-label={r.diz} onPointerEnter={() => contar({ s: i })} onPointerLeave={() => contar({ s: -1 })} className={`adesivo ${r.forma ?? ""} ${r.arte} ${i === vez ? "vez" : ""}`} style={{ background: r.cor, color: r.tinta ?? "#fff" }}>
              {r.arte !== "cortes" && <span aria-hidden="true" className="adesivo-icone" style={{ mask: `url(/redes/${r.arte}.svg) center / contain no-repeat` }} />}
              <span className="adesivo-nome">{r.nome}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
