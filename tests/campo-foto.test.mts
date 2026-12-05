import { test } from "node:test";
import assert from "node:assert/strict";
import { primeiroArquivo, tipoAceito, MSG_FOTO, FOTO_ENTRADA_MAX } from "../src/components/painel/campo-foto";

test("aceita JPG, PNG, WebP e HEIC (por tipo ou extensão)", () => {
  for (const [type, name] of [["image/jpeg", "a.jpg"], ["image/png", "a.png"], ["image/webp", "a.webp"], ["image/heic", "a.heic"], ["", "IMG_1.HEIC"]]) {
    assert.equal(tipoAceito({ type, name }), true, `${type} ${name}`);
  }
});

test("recusa PDF e outros tipos", () => {
  assert.equal(tipoAceito({ type: "application/pdf", name: "a.pdf" }), false);
  assert.equal(tipoAceito({ type: "", name: "a.pdf" }), false);
  assert.equal(tipoAceito({ type: "image/gif", name: "a.gif" }), false);
});

test("limite de entrada e mensagem", () => {
  assert.equal(FOTO_ENTRADA_MAX, 10 * 1024 * 1024);
  assert.equal(MSG_FOTO, "Use uma foto JPG, PNG ou HEIC de até 10 MB.");
});

test("primeiroArquivo usa só o primeiro de vários arquivos", () => {
  assert.equal(primeiroArquivo(["a", "b", "c"]), "a");
  assert.equal(primeiroArquivo(["x"]), "x");
});

test("primeiroArquivo devolve undefined sem arquivos", () => {
  assert.equal(primeiroArquivo([]), undefined);
  assert.equal(primeiroArquivo(null), undefined);
  assert.equal(primeiroArquivo(undefined), undefined);
});
