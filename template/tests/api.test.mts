import { test } from "node:test";
import assert from "node:assert/strict";
import { interpretarResposta } from "../src/lib/api";

const ok = JSON.stringify({ disponivel: true, noindex: false, negocio: { nome: "Studio" }, categorias: [], semCategoria: [] });

test("200 disponível → catalogo", () => {
  const r = interpretarResposta(200, ok);
  assert.equal(r.estado, "catalogo");
});
test("200 disponivel false → suspenso", () => {
  assert.deepEqual(interpretarResposta(200, JSON.stringify({ disponivel: false, status: "suspenso" })), { estado: "suspenso" });
});
test("404 → nao-encontrado", () => {
  assert.deepEqual(interpretarResposta(404, JSON.stringify({ erro: "x" })), { estado: "nao-encontrado" });
});
test("500 e JSON inválido lançam erro", () => {
  assert.throws(() => interpretarResposta(500, "falha"));
  assert.throws(() => interpretarResposta(200, "<html>"));
  assert.throws(() => interpretarResposta(200, "{}"));
});
test("no build, falhas viram 'fora'", () => {
  assert.deepEqual(interpretarResposta(500, "", { noBuild: true }), { estado: "fora" });
  assert.deepEqual(interpretarResposta(200, "<html>", { noBuild: true }), { estado: "fora" });
});
