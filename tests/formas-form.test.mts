import { test } from "node:test";
import assert from "node:assert/strict";
import {
  adicionarForma, aprenderIds, formaNova, formasDoFormulario, formasDoProdutoNovo, moverForma, pilulaAtiva, podeAdicionar,
  podeApagar, removerForma, rotuloFormas, semErrosDeFormas, serializarFormas, type FormaSalva,
} from "../src/lib/formas-form";
import { validarFormas } from "../src/lib/formas-venda";

const salva = (o: Partial<FormaSalva> = {}): FormaSalva => ({
  id: "11111111-1111-1111-1111-111111111111", nome: "Unidade", detalhe: null, precoCentavos: 250, atacadoCentavos: 200, atacadoQtd: 10, ...o,
});

test("produto novo vem com a Unidade, sem preço, e lixeira desativada", () => {
  const fs = formasDoProdutoNovo();
  assert.equal(fs.length, 1);
  assert.equal(fs[0].nome, "Unidade");
  assert.equal(fs[0].preco, "");
  assert.equal(podeApagar(fs), false);
});

test("formas gravadas viram texto do formulário; a principal reflete o preço do item", () => {
  const fs = formasDoFormulario([salva(), salva({ id: "22222222-2222-2222-2222-222222222222", nome: "Caixa", detalhe: "com 9", precoCentavos: 3000, atacadoCentavos: null, atacadoQtd: null })], 300);
  assert.equal(fs[0].preco, "3,00"); // divergiu de 250: vale o do item
  assert.equal(fs[0].atacado, "2,00");
  assert.equal(fs[0].atacadoQtd, "10");
  assert.equal(fs[1].preco, "30,00");
  assert.equal(fs[1].detalhe, "com 9");
  assert.equal(fs[1].atacadoQtd, "");
  assert.equal(formasDoFormulario([salva()], null)[0].sobConsulta, true);
  assert.equal(formasDoFormulario([], 500)[0].preco, "5,00"); // sem formas: Unidade com o preço do item
});

test("serializar respeita o modo de atacado e sob consulta", () => {
  const fs = formasDoFormulario([salva()], 250);
  const quant = JSON.parse(serializarFormas(fs, "quantidade"))[0];
  assert.deepEqual(quant, { id: fs[0].id, nome: "Unidade", detalhe: "", preco: "2,50", sobConsulta: false, atacado: "2,00", atacadoQtd: "10" });
  const valor = JSON.parse(serializarFormas(fs, "valor"))[0];
  assert.equal(valor.atacado, "2,00");
  assert.equal(valor.atacadoQtd, "");
  const nao = JSON.parse(serializarFormas(fs, "nao"))[0];
  assert.equal(nao.atacado, "");
  const consulta = JSON.parse(serializarFormas([{ ...fs[0], sobConsulta: true }], "quantidade"))[0];
  assert.deepEqual([consulta.preco, consulta.atacado, consulta.atacadoQtd, consulta.sobConsulta], ["", "", "", true]);
  assert.equal("id" in JSON.parse(serializarFormas([formaNova("Caixa")], "nao"))[0], false);
});

test("o JSON serializado é aceito por validarFormas e volta o mesmo conteúdo", () => {
  const fs = formasDoFormulario([salva()], 250);
  const r = validarFormas("quantidade", JSON.parse(serializarFormas(fs, "quantidade")), [{ ...salva(), tenantId: "t", servicoId: "s", ordem: 0 } as never]);
  assert.ok("formas" in r);
  if ("formas" in r) {
    assert.equal(r.precoCentavos, 250);
    assert.equal(r.formas[0].id, fs[0].id);
    assert.equal(r.formas[0].atacadoQtd, 10);
  }
});

test("adicionar vai até 5; apagar mantém ao menos 1", () => {
  let fs = formasDoProdutoNovo();
  for (let i = 0; i < 6; i++) fs = adicionarForma(fs);
  assert.equal(fs.length, 5);
  assert.equal(podeAdicionar(fs), false);
  fs = removerForma(fs, 4);
  assert.equal(podeAdicionar(fs), true);
  assert.equal(removerForma([formaNova("A")], 0).length, 1);
  assert.deepEqual(removerForma([formaNova("A"), formaNova("B")], 0).map((f) => f.nome), ["B"]);
});

test("setas trocam de lugar e param nas pontas", () => {
  const fs = ["A", "B", "C"].map(formaNova);
  assert.deepEqual(moverForma(fs, 2, "cima").map((f) => f.nome), ["A", "C", "B"]);
  assert.deepEqual(moverForma(fs, 0, "baixo").map((f) => f.nome), ["B", "A", "C"]);
  assert.equal(moverForma(fs, 0, "cima"), fs);
  assert.equal(moverForma(fs, 2, "baixo"), fs);
});

test("pílulas, rótulo da lista e limpeza de erros", () => {
  assert.equal(pilulaAtiva(" caixa ", "Caixa"), true);
  assert.equal(pilulaAtiva("Pacote", "Caixa"), false);
  assert.equal(rotuloFormas(1), null);
  assert.equal(rotuloFormas(3), "3 formas");
  assert.deepEqual(semErrosDeFormas({ nome: "x", formas: "y", "formas.0.nome": "z", formasX: "w" }), { nome: "x", formasX: "w" });
});

test("aprenderIds dá o id às formas novas pela chave, sem perder edições nem reordenações posteriores", () => {
  const a = { ...formaNova("Unidade"), id: "id-a" };
  const b = formaNova("Caixa");
  const c = formaNova("Pacote");
  const enviadas = [a, b, c];
  // depois do envio: reordenou e editou o nome da b
  const atual = [c, { ...b, nome: "Caixa grande" }, a];
  const r = aprenderIds(atual, enviadas, ["id-a", "id-b", "id-c"]);
  assert.deepEqual(r.map((x) => x.id), ["id-c", "id-b", "id-a"]);
  assert.equal(r[1].nome, "Caixa grande");
  // forma criada depois do envio continua sem id
  assert.equal(aprenderIds([...atual, formaNova("X")], enviadas, ["id-a", "id-b", "id-c"])[3].id, undefined);
});
