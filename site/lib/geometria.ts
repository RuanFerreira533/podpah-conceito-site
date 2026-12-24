export type Cena = {
  w: number; h: number; tan: [number, number];
  lim: Record<"fundo" | "frente", [number, number]>;
  escala: Record<string, number>;
  lampadas: [number, number, number][];
  tv: [number, number, number][];
};
export type Camera = { x: number; y: number; z: number; zoom: number; desvio?: [number, number] };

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
  const [ox, oy] = cam.desvio ?? [0, 0];
  return [0.5 + (x - ox) / tx / 2, 0.5 + (y - oy) / ty / 2];
}

/** Enquadramento entrando na TV: q = 0 é a sala como está, q = 1 é a TV cobrindo a tela inteira. */
export function mergulho(c: Cena, cam: Camera, aspecto: number, q: number): { zoom: number; desvio: [number, number] } {
  const canto = ([u, v, z]: [number, number, number]) => [((u - 0.5) * 2 * c.tan[0] * z - cam.x) / (z - cam.z), ((v - 0.5) * 2 * c.tan[1] * z - cam.y) / (z - cam.z)];
  const [a, b] = c.tv.map(canto), [tx, ty] = abertura(c, aspecto, cam.zoom);
  const fim = Math.min((b[0] - a[0]) / 2 / tx, (b[1] - a[1]) / 2 / ty) * 0.92;
  const esc = fim ** q, u = (1 - esc) / (1 - fim);
  return { zoom: cam.zoom * esc, desvio: [((a[0] + b[0]) / 2) * u, ((a[1] + b[1]) / 2) * u] };
}
