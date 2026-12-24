import { test } from "node:test";
import assert from "node:assert/strict";
import { ler, limpar } from "./feed.ts";

test("tira o nome do programa e guarda o número", () => {
  assert.deepEqual(limpar("TOKIODK - Podpah #1122"), { titulo: "TOKIODK", n: "1122" });
  assert.deepEqual(limpar("DE ROLÊ NO MERCADÃO - Podpah Visita #127"), { titulo: "DE ROLÊ NO MERCADÃO", n: "127" });
  assert.deepEqual(limpar("Falha de Cobertura #308: Troféu Lucas Mugni"), { titulo: "Troféu Lucas Mugni", n: "308" });
  assert.deepEqual(limpar("Falha de Cobertura #294 Obrigado a Ser Feliz"), { titulo: "Obrigado a Ser Feliz", n: "294" });
  assert.equal(limpar("TUDO DE PALMEIRAS 2X1 TOLUCA  - Quebrada FC").titulo, "TUDO DE PALMEIRAS 2X1 TOLUCA");
  assert.equal(limpar("BATALHA DE CONFEITEIROS! ft. ZAGO").titulo, "BATALHA DE CONFEITEIROS! ft. ZAGO");
  assert.equal(limpar("BATALHA DA ALDEIA #482").titulo, "BATALHA DA ALDEIA #482");
});
test("lê o feed e troca os sinais", () => {
  const xml = "<feed><title>x</title><entry><yt:videoId>Q4q11d1xwPY</yt:videoId><title>A &amp; B - Podpah #7</title><published>2026-12-16T12:00:00+00:00</published></entry></feed>";
  assert.deepEqual(ler(xml, true), [{ id: "Q4q11d1xwPY", dia: "2026-12-16", titulo: "A & B", n: "7" }]);
  assert.deepEqual(ler("erro", true), []);
});
