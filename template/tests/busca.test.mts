import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { casa, normalizar, termos, trechos } from "../src/lib/busca";

test("normaliza sem acentos, minúsculas e espaços", () => {
  assert.equal(normalizar("  Açúcar   MASCAVO "), "acucar mascavo");
  assert.deepEqual(termos("   "), []);
});

test("007 r10: ignora maiúsculas, acentos e a ordem das palavras", () => {
  assert.ok(casa("choc bran", "Chocolate Branco"));
  assert.ok(casa("bran choc", "Chocolate Branco"));
  assert.ok(casa("acucar", "Açúcar"));
  assert.ok(casa("ÇUC", "açúcar"));
  assert.ok(casa("ninho", "Brigadeiro", "Recheado com leite Ninho"));
  assert.equal(casa("morango", "Chocolate Branco", null), false);
  assert.ok(casa("   ", "qualquer"), "só espaços mostra tudo");
});

test("destaque aponta para o texto original, mesmo com acento", () => {
  assert.deepEqual(trechos("Chocolate Branco", "choc bran"), [
    { texto: "Choc", destaque: true },
    { texto: "olate ", destaque: false },
    { texto: "Bran", destaque: true },
    { texto: "co", destaque: false },
  ]);
  assert.deepEqual(trechos("Pão de Açúcar", "acu"), [
    { texto: "Pão de ", destaque: false },
    { texto: "Açú", destaque: true },
    { texto: "car", destaque: false },
  ]);
  assert.deepEqual(trechos("Bolo", ""), [{ texto: "Bolo", destaque: false }]);
});

test("a busca do core é a mesma do template", () => {
  const core = readFileSync(new URL("../../src/lib/busca.ts", import.meta.url), "utf8");
  const tpl = readFileSync(new URL("../src/lib/busca.ts", import.meta.url), "utf8");
  assert.equal(core, tpl);
});

test("500 itens filtram rápido", () => {
  const itens = Array.from({ length: 500 }, (_, i) => ({ nome: `Doce número ${i} com açúcar`, descricao: "Descrição longa de exemplo ".repeat(5) }));
  const t0 = performance.now();
  for (let k = 0; k < 20; k++) itens.filter((x) => casa("acucar 49", x.nome, x.descricao));
  assert.ok((performance.now() - t0) / 20 < 50);
});
