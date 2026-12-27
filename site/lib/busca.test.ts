import { test } from "node:test";
import assert from "node:assert/strict";
import { procurar, type Achado } from "./busca.ts";

const e = (titulo: string, n: string, programa = "Podpah Podcast"): Achado => ({ id: n, titulo, n, programa, dia: "" });
const todos = [e("UMA SEMANA COM ANA", "3", "Podpah Visita"), e("ANA CASTELA", "700"), e("MC RYAN SP", "512"), e("JOÃO GOMES", "88"), e("OUTRO", "5120")];
const nomes = (p: string) => procurar(todos, p).map((x) => x.titulo);
test("busca: ignora acento, casa começo de palavra e põe quem começa pelo nome na frente", () => {
  assert.deepEqual(nomes("joao"), ["JOÃO GOMES"]);
  assert.deepEqual(nomes("ana"), ["ANA CASTELA", "UMA SEMANA COM ANA"]);
  assert.deepEqual(nomes("mana"), []);
  assert.deepEqual(nomes("ryan mc"), ["MC RYAN SP"]);
  assert.deepEqual(nomes("#512"), ["MC RYAN SP", "OUTRO"]);
  assert.deepEqual(nomes("visita"), ["UMA SEMANA COM ANA"]);
  assert.deepEqual(nomes("  ?"), []);
});
