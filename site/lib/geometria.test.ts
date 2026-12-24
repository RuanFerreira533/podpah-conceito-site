import test from "node:test";
import assert from "node:assert/strict";
import { abertura, mergulho, projetar, type Cena } from "./geometria.ts";

const c = { w: 2400, h: 1350, tan: [0.6667, 0.375] } as unknown as Cena;

test("câmera parada: o ponto fica onde foi renderizado", () => {
  const [x, y] = projetar(c, [0.7, 0.3, 5], { x: 0, y: 0, z: 0, zoom: 1 }, 16 / 9);
  assert.ok(Math.abs(x - 0.7) < 1e-3 && Math.abs(y - 0.3) < 1e-3);
});
test("avançar afasta do centro, e mais o que está perto", () => {
  const cam = { x: 0, y: 0, z: 0.3, zoom: 1 };
  const [perto] = projetar(c, [0.7, 0.5, 1.5], cam, 16 / 9), [longe] = projetar(c, [0.7, 0.5, 6], cam, 16 / 9);
  assert.ok(perto > longe && longe > 0.7);
});
test("a cena sempre cobre a tela", () => {
  for (const a of [0.46, 1, 1.78, 2.4]) { const [x, y] = abertura(c, a, 1); assert.ok(x <= c.tan[0] + 1e-9 && y <= c.tan[1] + 1e-9); assert.ok(Math.abs(x / y - a) < 1e-6); }
});
test("mergulho: começa na sala, nunca mostra fora da cena e termina com a TV cobrindo a tela", () => {
  const s = { ...c, tv: [[0.3895, 0.2794, 6.731], [0.6097, 0.5002, 6.781]] } as Cena, cam = { x: 0.05, y: -0.02, z: 0.3, zoom: 0.94 };
  for (const a of [0.46, 1, 1.78, 2.4]) {
    const i = mergulho(s, cam, a, 0); assert.ok(i.zoom === 0.94 && i.desvio.every((v) => v == 0));
    for (const q of [0.25, 0.5, 0.75]) { const m = mergulho(s, cam, a, q), [x, y] = abertura(s, a, m.zoom), [X, Y] = abertura(s, a, 0.94); assert.ok(Math.abs(m.desvio[0]) + x <= X && Math.abs(m.desvio[1]) + y <= Y); }
    const f = { ...cam, ...mergulho(s, cam, a, 1) }, [x0, y0] = projetar(s, s.tv[0], f, a), [x1, y1] = projetar(s, s.tv[1], f, a);
    assert.ok(x0 <= 0 && y0 <= 0 && x1 >= 1 && y1 >= 1);
  }
});
