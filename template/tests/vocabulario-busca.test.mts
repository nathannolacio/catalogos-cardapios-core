import { test } from "node:test";
import assert from "node:assert/strict";
import { buscarNosGrupos, MINIMO_BUSCA, montarGrupos } from "../src/lib/vitrine";
import { contar, vocabulario } from "../src/lib/vocabulario";
import type { ServicoPublico } from "../src/lib/tipos";

const item = (nome: string, descricao: string | null = null): ServicoPublico => ({
  id: nome,
  nome,
  descricao,
  precoCentavos: 1000,
  duracaoMin: null,
  fotoUrl: null,
});

test("007 r2/r6: textos do site por tipo (sem tipo = Serviços)", () => {
  assert.equal(vocabulario(undefined).subtitulo, "Serviços e preços");
  assert.equal(vocabulario("servicos").botao, "Solicitar");
  const p = vocabulario("produtos");
  assert.equal(p.subtitulo, "Produtos e preços");
  assert.equal(p.outros, "Outros produtos");
  assert.equal(p.botao, "Adicionar");
  assert.equal(p.nenhumEncontrado("bolo"), "Nenhum produto encontrado para “bolo”.");
  assert.equal(contar(p, 1), "1 produto");
});

test("007: \"Outros produtos\" no grupo sem categoria", () => {
  const g = montarGrupos(
    { categorias: [{ id: "a", nome: "Bolos", servicos: [item("Bolo")] }, { id: "b", nome: "Tortas", servicos: [item("Torta")] }], semCategoria: [item("Bala")] },
    vocabulario("produtos").outros,
  );
  assert.equal(g[2].titulo, "Outros produtos");
});

test("007 r10: resultados na ordem do catálogo, com a categoria de cada item", () => {
  const grupos = montarGrupos({
    categorias: [
      { id: "a", nome: "Bombons", servicos: [item("Chocolate Branco"), item("Trufa", "Chocolate meio amargo")] },
      { id: "b", nome: "Bolos", servicos: [item("Bolo de Açúcar Mascavo")] },
    ],
    semCategoria: [],
  });
  assert.deepEqual(
    buscarNosGrupos(grupos, "choc bran").map((r) => [r.servico.nome, r.categoria]),
    [["Chocolate Branco", "Bombons"]],
  );
  assert.deepEqual(buscarNosGrupos(grupos, "chocolate").map((r) => r.servico.nome), ["Chocolate Branco", "Trufa"]);
  assert.deepEqual(buscarNosGrupos(grupos, "acucar").map((r) => r.servico.nome), ["Bolo de Açúcar Mascavo"]);
  assert.deepEqual(buscarNosGrupos(grupos, "morango"), []);
  assert.equal(MINIMO_BUSCA, 15);
});
