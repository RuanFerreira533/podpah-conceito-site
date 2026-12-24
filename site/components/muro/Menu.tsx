import { Porta } from "./Porta";

const PARTES = [["Episódios", "episodios"], ["Convidados", "convidados"], ["Programas", "programas"]];

/** O mesmo papel em todas as telas. No estúdio ele leva de volta ao muro. */
export function Menu({ noEstudio, className = "" }: { noEstudio?: boolean; className?: string }) {
  return (
    <nav aria-label="Principal" className={`menu fixed left-1/2 z-40 -translate-x-1/2 ${className}`}>
      {PARTES.map(([nome, id]) => <a key={id} href={noEstudio ? `/#${id}` : `#${id}`}>{nome}</a>)}
      <Porta href={noEstudio ? "/" : "/estudio"}>{noEstudio ? "Muro" : "Estúdio"}</Porta>
    </nav>
  );
}
