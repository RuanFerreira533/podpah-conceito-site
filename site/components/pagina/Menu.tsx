import type { Episodio } from "@/lib/feed";
import { Busca } from "./Busca";

const PARTES = [["Estúdio", "estudio"], ["Canais", "canais"], ["A dupla", "dupla"], ["Redes", "redes"]];

/** A mesma barra em todas as telas: em cima no computador, embaixo no celular. */
export function Menu({ episodios }: { episodios: Episodio[][] }) {
  return <nav aria-label="Principal" className="menu">{PARTES.map(([nome, id]) => <a key={id} href={`#${id}`}>{nome}</a>)}<Busca episodios={episodios} /></nav>;
}
