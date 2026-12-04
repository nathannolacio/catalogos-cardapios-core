import { test } from "node:test";
import assert from "node:assert/strict";
import { montarAtalhos, montarGrupos } from "../src/lib/vitrine";
import type { CategoriaPublica, ServicoPublico } from "../src/lib/tipos";

const s = (id: string): ServicoPublico => ({ id, nome: id, descricao: null, precoCentavos: null, duracaoMin: null, fotoUrl: null });
const c = (nome: string, n: number): CategoriaPublica => ({ id: nome, nome, servicos: Array.from({ length: n }, (_, i) => s(`${nome}${i}`)) });

test("categorias na ordem e Outros serviços no fim", () => {
  const g = montarGrupos({ categorias: [c("Cabelo", 2), c("Unhas", 1)], semCategoria: [s("x")] });
  assert.deepEqual(g.map((x) => x.titulo), ["Cabelo", "Unhas", "Outros serviços"]);
});
test("só sem categoria: lista única sem título e sem atalhos", () => {
  const g = montarGrupos({ categorias: [], semCategoria: [s("a"), s("b")] });
  assert.equal(g.length, 1);
  assert.equal(g[0].titulo, null);
  assert.deepEqual(montarAtalhos(g), []);
});
test("categoria vazia é ignorada", () => {
  const g = montarGrupos({ categorias: [c("Vazia", 0), c("Cabelo", 1)], semCategoria: [] });
  assert.deepEqual(g.map((x) => x.titulo), ["Cabelo"]);
});
test("atalhos com 2+ categorias, Outros por último", () => {
  const g = montarGrupos({ categorias: [c("A", 1), c("B", 1)], semCategoria: [s("x")] });
  assert.deepEqual(montarAtalhos(g).map((a) => a.rotulo), ["A", "B", "Outros serviços"]);
});
test("1 categoria não tem atalhos, nem com Outros", () => {
  assert.deepEqual(montarAtalhos(montarGrupos({ categorias: [c("A", 2)], semCategoria: [] })), []);
  assert.deepEqual(montarAtalhos(montarGrupos({ categorias: [c("A", 2)], semCategoria: [s("x")] })), []);
});
test("categoria vazia não conta para os atalhos", () => {
  const g = montarGrupos({ categorias: [c("A", 1), c("Vazia", 0)], semCategoria: [] });
  assert.deepEqual(montarAtalhos(g), []);
});

test("links do Instagram e Ver no mapa são sublinhados (#48)", async () => {
  const { readFile } = await import("node:fs/promises");
  const src = await readFile(new URL("../src/components/vitrine/Contato.tsx", import.meta.url), "utf8");
  for (const href of ["https://instagram.com/${usuario}", "{negocio.mapsUrl}"]) {
    const linha = src.split("\n").find((l) => l.includes(`href={${href.startsWith("{") ? href.slice(1, -1) : "`" + href + "`"}}`));
    assert.ok(linha && /className="[^"]*\bunderline\b/.test(linha), href);
  }
});
