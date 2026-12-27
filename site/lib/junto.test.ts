import { test } from "node:test";
import assert from "node:assert/strict";
import { paraParte, paraY } from "./junto.ts";

test("junto: cada parte do PC cai na mesma parte do celular", () => {
  const pc = [0, 1539, 2293, 3047], cel = [0, 1604, 2448, 3400];
  assert.deepEqual([0, 1539, 2293, 3047, 9999].map((y) => paraY(paraParte(y, pc), cel)), [0, 1604, 2448, 3400, 3400]);
  assert.equal(paraY(paraParte(1539 / 2, pc), cel), 802);
  for (const y of [1, 700, 1600, 3000]) assert.ok(Math.abs(paraY(paraParte(y, pc), pc) - y) < 0.001);
  assert.equal(paraParte(5, [0, 0, 10]), 1.5); // parte sem altura não divide por zero
});
