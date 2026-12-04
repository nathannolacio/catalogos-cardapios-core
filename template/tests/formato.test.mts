import { test } from "node:test";
import assert from "node:assert/strict";
import { formatarDuracao, formatarPreco, formatarTelefone } from "../src/lib/formato";

test("preço", () => {
  assert.equal(formatarPreco(8000), "R$ 80,00");
  assert.equal(formatarPreco(null), "Sob consulta");
  assert.equal(formatarPreco(0), "Gratuito");
  assert.equal(formatarPreco(123450), "R$ 1.234,50");
  assert.equal(formatarPreco(5), "R$ 0,05");
});
test("duração", () => {
  assert.equal(formatarDuracao(40), "40 min");
  assert.equal(formatarDuracao(60), "1 h");
  assert.equal(formatarDuracao(90), "1 h 30 min");
  assert.equal(formatarDuracao(null), null);
  assert.equal(formatarDuracao(0), null);
});
test("telefone", () => {
  assert.equal(formatarTelefone("5531999998888"), "(31) 99999-8888");
  assert.equal(formatarTelefone("3133334444"), "(31) 3333-4444");
  assert.equal(formatarTelefone("123"), "123");
});
