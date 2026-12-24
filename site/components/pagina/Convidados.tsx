import type { CSSProperties } from "react";
import { CANAIS, CONVIDADOS, video } from "@/lib/dados";

/** Continua a tela da TV: quem já passou pelo programa. */
export function Convidados() {
  return (
    <section id="convidados" aria-label="Convidados" className="convidados">
      <h2 className="pincel">Quem já colou</h2>
      <ul>
        {CONVIDADOS.map((c, i) => (
          <li key={c.id}>
            <a href={video(c.id)} target="_blank" rel="noreferrer" aria-label={`Assistir ${c.nome}, episódio ${c.n}`} className="convidado" style={{ "--p": c.w / 460, "--cx": c.cx, "--f": `${(i * 37) % 100}%` } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="retrato"><img src={`/gente/${c.foto}.webp`} alt="" width={c.w} height={460} loading="lazy" /></span>
              <span className="quem">{c.nome}</span><span className="qual">Episódio {c.n}</span>
            </a>
          </li>
        ))}
        <li><a href={CANAIS[4].link} target="_blank" rel="noreferrer" className="convidado todos"><span className="retrato"><b className="pincel">Ver todos</b></span><span className="quem">Podpah Podcast</span><span className="qual">{CANAIS[4].info}</span></a></li>
      </ul>
    </section>
  );
}
