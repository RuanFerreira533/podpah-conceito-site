/** Onde a rolagem está, em partes do site (0 estúdio, 1 fim da TV, 2 dupla, 3 fim da página), para telas de alturas diferentes mostrarem a mesma cena. */
export const paraParte = (y: number, marcos: number[]) => {
  for (let i = 1; i < marcos.length; i++) if (y < marcos[i]) return i - 1 + Math.max(0, y - marcos[i - 1]) / (marcos[i] - marcos[i - 1]);
  return marcos.length - 1;
};
export const paraY = (parte: number, marcos: number[]) => {
  const i = Math.min(marcos.length - 2, Math.max(0, Math.floor(parte)));
  return marcos[i] + (marcos[i + 1] - marcos[i]) * Math.min(1, Math.max(0, parte - i));
};

/** O que as partes contam (`meu`) e o que chega da outra tela (`dele`): c é o canal da TV, d o lado da dupla, s o adesivo sob o mouse, a quantas vezes a abertura foi revista, q o que está escrito na busca (null fechada), l os refletores acesos (1, 2 e 4 somados), x e y o mouse no estúdio (-1 a 1). Quem liga as telas é components/pagina/Junto.tsx. */
export type Estado = { c?: number; d?: number; s?: number; a?: number; q?: string | null; l?: number; x?: number; y?: number };
export const contar = (e: Estado) => { dispatchEvent(new CustomEvent<Estado>("meu", { detail: e })); };
export const ouvir = (faz: (e: Estado) => void) => {
  const f = (e: Event) => faz((e as CustomEvent<Estado>).detail);
  addEventListener("dele", f); return () => removeEventListener("dele", f);
};
