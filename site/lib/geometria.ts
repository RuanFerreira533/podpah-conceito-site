export type Cena = {
  w: number; h: number; tan: [number, number];
  lim: Record<"fundo" | "frente", [number, number]>;
  escala: Record<string, number>;
  lampadas: [number, number, number][];
  logo: [number, number, number][];
  tv: [number, number, number][];
};
export type Camera = { x: number; y: number; z: number; zoom: number };

/** Meia abertura visível (tangente) para a cena cobrir a tela inteira, como object-fit: cover. */
export function abertura(c: Cena, aspecto: number, zoom: number): [number, number] {
  const cena = c.tan[0] / c.tan[1];
  const [tx, ty] = aspecto > cena ? [c.tan[0], c.tan[0] / aspecto] : [c.tan[1] * aspecto, c.tan[1]];
  return [tx * zoom, ty * zoom];
}

/** Ponto da imagem renderizada (uv + profundidade) -> posição na tela (0..1). Inverso do que o shader faz. */
export function projetar(c: Cena, p: [number, number, number], cam: Camera, aspecto: number): [number, number] {
  const [tx, ty] = abertura(c, aspecto, cam.zoom);
  const z = p[2] - cam.z;
  const x = ((p[0] - 0.5) * 2 * c.tan[0] * p[2] - cam.x) / z;
  const y = ((p[1] - 0.5) * 2 * c.tan[1] * p[2] - cam.y) / z;
  return [0.5 + x / tx / 2, 0.5 + y / ty / 2];
}
