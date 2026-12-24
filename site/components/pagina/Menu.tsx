import { Porta } from "./Porta";

const PARTES = [["Episódios", "episodios"], ["Convidados", "convidados"], ["Programas", "programas"]];

/** A mesma barra em todas as telas: em cima no computador, embaixo no celular. */
export function Menu({ noEstudio }: { noEstudio?: boolean }) {
  return (
    <nav aria-label="Principal" className={noEstudio ? "menu em-cima" : "menu"}>
      {PARTES.map(([nome, id]) => <a key={id} href={noEstudio ? `/#${id}` : `#${id}`}>{nome}</a>)}
      <Porta href={noEstudio ? "/" : "/estudio"}>{noEstudio ? "Início" : "Estúdio"}</Porta>
    </nav>
  );
}
