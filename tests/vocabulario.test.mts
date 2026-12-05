import { test } from "node:test";
import assert from "node:assert/strict";
import { contarItens, usaDuracao, vocabulario } from "../src/lib/vocabulario";

test("007 r2: Serviços mantém os textos de antes", () => {
  const v = vocabulario("servicos");
  assert.equal(v.novoItem, "Novo serviço");
  assert.equal(v.Pedidos, "Solicitações");
  assert.equal(v.semItens, "Você ainda não cadastrou serviços.");
  assert.equal(v.avisoSemWhatsapp, "Sem WhatsApp, o botão Solicitar some do seu site.");
  assert.equal(contarItens(v, 1), "1 serviço");
  assert.equal(contarItens(v, 3), "3 serviços");
  assert.equal(usaDuracao("servicos"), true);
  assert.deepEqual(vocabulario(undefined), v);
});

test("007 r6/r7: Produtos troca serviço → produto e solicitação → pedido, sem duração", () => {
  const v = vocabulario("produtos");
  assert.equal(v.novoItem, "Novo produto");
  assert.equal(v.Pedidos, "Pedidos");
  assert.equal(v.nenhumPedidoAinda, "Nenhum pedido ainda.");
  assert.equal(v.avisoSemWhatsapp, "Sem WhatsApp, o botão de pedir some do seu site.");
  assert.equal(contarItens(v, 2), "2 produtos");
  assert.equal(usaDuracao("produtos"), false);
  for (const [k, texto] of Object.entries(v)) {
    assert.doesNotMatch(texto, /servi[çc]o|solicita/i, `chave ${k} ainda fala em serviço/solicitação`);
  }
});
