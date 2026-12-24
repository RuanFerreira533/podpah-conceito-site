import type { CSSProperties } from "react";
import { CANAIS } from "@/lib/dados";

/** O mosaico de canais que passa dentro da TV do estúdio. A rolagem que entra na TV está em Hero.tsx. */
export function Canais() {
  return (
    <section aria-label="Canais" className="canais">
      <div className="mosaico">
        <h2 className="sr-only">Todos os canais e programas</h2>
        {CANAIS.map((c, i) => (
          <a key={c.nome} href={c.link} target="_blank" rel="noreferrer" className={`canal cor-${c.cor}`} style={{ "--i": i, "--y": `${c.y ?? 22}%` } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="imagem"><img src={`/canais/${c.foto}.webp`} alt="" /></span>
            <span className="tarja"><span className="nome-c">{c.nome}</span><span className="info-c">{c.info}</span></span>
          </a>
        ))}
      </div>
    </section>
  );
}
