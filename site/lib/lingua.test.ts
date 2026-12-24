import test from "node:test";
import assert from "node:assert/strict";
import { contorno, Furos, meia, naLingua, type Lingua } from "./lingua.ts";

const l: Lingua = { x: 100, y: 100, ang: Math.PI / 2, larg: 50, semente: 3 };

test("a tira começa em ponta e abre", () => { assert.equal(meia(l, 0, 1), 0); assert.ok(meia(l, 300, 1) > 30); });
test("ponto dentro e fora acompanham a direção do puxão", () => {
  assert.ok(naLingua(l, 200, 100, 250)); assert.ok(!naLingua(l, 200, 100, 50)); assert.ok(!naLingua(l, 200, 250, 200)); assert.ok(!naLingua(l, 200, 100, 320));
});
test("contorno não tem número inválido, nem com puxão zero", () => {
  for (const ate of [0, 1, 400]) for (const p of contorno(l, ate, 6, true)) assert.ok(p.every(Number.isFinite));
});
test("furo é contado uma vez só", () => {
  const f = new Furos(1000, 600), d = (x: number, y: number) => x < 500 && y < 600;
  f.marcar(d); f.marcar(d); assert.equal(f.parte, 0.5); assert.ok(f.tem(10, 10)); assert.ok(!f.tem(900, 10)); assert.ok(!f.tem(-5, 10));
});
