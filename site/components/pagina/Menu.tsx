const PARTES = [["Estúdio", "estudio"], ["Canais", "canais"], ["A dupla", "dupla"], ["Convidados", "convidados"]];

/** A mesma barra em todas as telas: em cima no computador, embaixo no celular. */
export function Menu() {
  return <nav aria-label="Principal" className="menu">{PARTES.map(([nome, id]) => <a key={id} href={`#${id}`}>{nome}</a>)}</nav>;
}
