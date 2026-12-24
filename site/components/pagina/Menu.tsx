const PARTES = [["Estúdio", "estudio"], ["A dupla", "dupla"], ["Convidados", "convidados"], ["Programas", "programas"]];

/** A mesma barra em todas as telas: em cima no computador, embaixo no celular. */
export function Menu() {
  return <nav aria-label="Principal" className="menu">{PARTES.map(([nome, id]) => <a key={id} href={`#${id}`}>{nome}</a>)}</nav>;
}
