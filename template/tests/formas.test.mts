import { test } from "node:test";
import assert from "node:assert/strict";
import {
  frasesDaFaixa,
  linhasDeFormas,
  soPreco,
  textoAtacado,
} from "../src/lib/formas";
import type { FormaVendaPublica } from "../src/lib/tipos";

const f = (o: Partial<FormaVendaPublica>): FormaVendaPublica => ({
  id: "x",
  nome: "Unidade",
  detalhe: null,
  precoCentavos: 250,
  atacadoCentavos: null,
  atacadoQtd: null,
  ...o,
});

test("uma forma Unidade mostra só o preço", () => {
  const l = linhasDeFormas([f({})], "nao")!;
  assert.equal(l.principal.preco, "R$ 2,50");
  assert.equal(l.principal.nome, "");
  assert.equal(l.outras.length, 0);
  assert.equal(soPreco([f({ nome: "unidade" })]), true);
  assert.equal(soPreco([f({ detalhe: "com 1" })]), false);
  assert.equal(soPreco([f({ nome: "Caixa" })]), false);
});

test("principal com nome e demais formas em linhas curtas", () => {
  const l = linhasDeFormas(
    [f({}), f({ nome: "Caixa", detalhe: "com 50", precoCentavos: 9500 })],
    "nao",
  )!;
  assert.equal(l.principal.nome, "Unidade");
  assert.deepEqual(
    [l.outras[0].nome, l.outras[0].preco],
    ["Caixa com 50", "R$ 95,00"],
  );
});

test("atacado por modo", () => {
  const a = f({ atacadoCentavos: 200, atacadoQtd: 10 });
  assert.equal(
    textoAtacado(a, "quantidade"),
    "Atacado: R$ 2,00 a partir de 10",
  );
  assert.equal(textoAtacado(a, "valor"), "Atacado: R$ 2,00");
  assert.equal(textoAtacado(a, "nao"), null);
  assert.equal(textoAtacado(f({ atacadoCentavos: 200 }), "quantidade"), null);
  assert.equal(
    textoAtacado(
      f({ precoCentavos: null, atacadoCentavos: 200, atacadoQtd: 2 }),
      "quantidade",
    ),
    null,
  );
});

test("sob consulta", () => {
  assert.equal(
    linhasDeFormas([f({ precoCentavos: null })], "nao")!.principal.preco,
    "Sob consulta",
  );
});

test("faixa do topo", () => {
  assert.deepEqual(frasesDaFaixa(undefined), []);
  assert.deepEqual(
    frasesDaFaixa({
      atacado: "nao",
      atacadoAPartirDeCentavos: null,
      pedidoMinimoCentavos: null,
    }),
    [],
  );
  assert.deepEqual(
    frasesDaFaixa({
      atacado: "quantidade",
      atacadoAPartirDeCentavos: 30000,
      pedidoMinimoCentavos: 10000,
    }),
    ["Pedido mínimo: R$ 100,00"],
  );
  assert.deepEqual(
    frasesDaFaixa({
      atacado: "valor",
      atacadoAPartirDeCentavos: 30000,
      pedidoMinimoCentavos: 10000,
    }),
    [
      "Pedido mínimo: R$ 100,00",
      "Preço de atacado em pedidos a partir de R$ 300,00",
    ],
  );
  assert.deepEqual(
    frasesDaFaixa({
      atacado: "valor",
      atacadoAPartirDeCentavos: 30000,
      pedidoMinimoCentavos: null,
    }),
    ["Preço de atacado em pedidos a partir de R$ 300,00"],
  );
});
