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

test("007 r12: busca do painel por nome acha desativados e ignora acentos", async () => {
  const { filtrarGrupos } = await import("../src/lib/busca-painel");
  const it = (nome: string, ativo = true) => ({ id: nome, nome, preco: "R$ 1,00", duracao: null, fotoUrl: null, ativo, categoria: "C", categoriaAtiva: true, primeiro: true, ultimo: true });
  const grupos = [
    { chave: "a", titulo: "Bombons", ativa: true, itens: [it("Chocolate Branco"), it("Pé de moleque", false)] },
    { chave: "b", titulo: "Bolos", ativa: true, itens: [it("Bolo de Açúcar")] },
  ];
  assert.deepEqual(filtrarGrupos(grupos, "pe mol").map((g) => g.itens.map((i) => i.nome)), [["Pé de moleque"]]);
  assert.deepEqual(filtrarGrupos(grupos, "ACUCAR").map((g) => g.titulo), ["Bolos"]);
  assert.deepEqual(filtrarGrupos(grupos, "morango"), []);
});

test("010: textos novos do Catálogo nos dois conjuntos", () => {
  const p = vocabulario("produtos");
  const s = vocabulario("servicos");
  assert.equal(p.itemOculto, "Produto oculto do site");
  assert.equal(p.itemAqui, "+ Produto aqui");
  assert.equal(p.nenhumItemAinda, "Nenhum produto ainda");
  assert.equal(p.cadastrarPrimeiro, "Cadastrar o primeiro produto");
  assert.equal(p.excluirItem, "Excluir produto");
  assert.equal(p.itemVisivel, "Produto visível no site");
  assert.equal(s.itemOculto, "Serviço oculto do site");
  assert.equal(s.itemAqui, "+ Serviço aqui");
  assert.equal(s.nenhumItemAinda, "Nenhum serviço ainda");
  assert.equal(s.cadastrarPrimeiro, "Cadastrar o primeiro serviço");
  assert.equal(s.excluirItem, "Excluir serviço");
  assert.equal(s.itemVisivel, "Serviço visível no site");
});
