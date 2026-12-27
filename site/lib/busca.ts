import type { Episodio } from "./feed";

export type Achado = Episodio & { programa: string };
/** Sem acento, sem maiúscula e sem sinal: "Mítico" e "mitico" são a mesma busca. */
export const simples = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Todas as palavras digitadas precisam começar alguma palavra do título, do programa ou do número. Quem começa pelo nome vem antes. */
export function procurar(todos: Achado[], pedido: string) {
  const p = simples(pedido), palavras = p.split(" ").filter(Boolean);
  if (!palavras.length) return [];
  const bate = todos.filter((e) => { const t = ` ${simples(`${e.titulo} ${e.programa} ${e.n ?? ""}`)}`; return palavras.every((w) => t.includes(` ${w}`)); });
  const nota = (e: Achado) => { const t = simples(e.titulo); return (e.n === p ? -4 : 0) + (t === p ? -2 : 0) + (t.startsWith(p) ? -1 : 0); };
  return bate.sort((a, b) => nota(a) - nota(b));
}
