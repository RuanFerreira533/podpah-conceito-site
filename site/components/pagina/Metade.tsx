import type { CSSProperties } from "react";
import type { DUPLA } from "@/lib/dados";

/** O miolo de cada lado: o nome gigante atrás, a pessoa e a chapa com o nome. */
export function Metade({ p, i, children }: { p: (typeof DUPLA)[number]; i: number; children?: React.ReactNode }) {
  return (
    <>
      <span aria-hidden="true" className="marca"><span className="toda">PODPAH</span><span className="meia">{i ? "PAH" : "POD"}</span></span>
      {p.fotos.map((f, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={f.arq} src={`/dupla/${f.arq}.webp`} alt="" width={f.w} height={f.h} className={k ? "oculos" : "serio"} style={{ "--cx": f.cx, "--k": f.k } as CSSProperties} />
      ))}
      <span className="ficha-d"><span className="nome-d">{p.nome}</span>{children}</span>
    </>
  );
}
