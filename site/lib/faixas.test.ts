import assert from "node:assert/strict";
import { test } from "node:test";
import { Faixas } from "./faixas.ts";

const nada = () => {};
const g = { setTransform: nada, clearRect: nada, fillRect: nada, drawImage: (_: unknown, x: number, __: number, w: number) => assert.ok(x >= 0 && x + w <= 2048, "sai da textura") };
for (const [w, h] of [[1440, 810], [390, 780], [844, 390], [2560, 1080]]) test(`faixas em ${w}x${h}: pelo menos 5, ficam presas e depois saem todas da tela`, () => {
  const f = new Faixas({ getContext: () => g } as never, { width: 2048, height: 128 } as never, w, h);
  assert.ok(f.total >= 5);
  for (let i = 0; i < 60; i++) assert.equal(f.quadro(1 / 60), true);
  for (let i = 0; i < f.total; i++) f.soltar(i);
  let t = 0; while (f.quadro(1 / 60)) { t += 1 / 60; assert.ok(t < 4, "faixa ficou na tela"); }
  assert.ok(t > 0.5);
});
