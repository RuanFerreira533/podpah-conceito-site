import test from "node:test";
import assert from "node:assert/strict";
import { abertura, projetar, type Cena } from "./geometria.ts";
import { Fita } from "./fita.ts";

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
test("a fita arrebenta, continua com números válidos e cai", () => {
  const f = new Fita(16 / 9);
  f.atualizar(0.016, 1, 1); const inteira = f.n; f.romper();
  for (let i = 0; i < 130; i++) f.atualizar(1 / 60, 1, 0);
  assert.ok(f.n > inteira && f.caiu);
  assert.ok(f.dados.slice(0, f.n * 6).every(Number.isFinite));
  assert.ok(f.dados.length >= f.n * 6);
});
