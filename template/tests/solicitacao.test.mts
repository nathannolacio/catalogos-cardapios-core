import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validar, textoAviso, versaoAviso, lerLembrado, salvarLembrado, limparLembrado, aceiteValido,
  enviarSolicitacao, formatarNumero, type ArmazenamentoLeve, type PayloadSolicitacao,
} from "../src/lib/solicitacao";

const base = { nome: "Ana", telefone: "11988887777", observacao: "", concordo: true, aceiteLembrado: false };
const v = (o: Partial<typeof base>) => validar({ ...base, ...o });

test("nome 1/2/80/81", () => {
  assert.ok(v({ nome: "A" }).erros.nome === "Informe seu nome.");
  assert.ok(v({ nome: "Al" }).ok);
  assert.ok(v({ nome: "a".repeat(80) }).ok);
  assert.ok(v({ nome: "a".repeat(81) }).erros.nome);
  assert.ok(v({ nome: "  A  " }).erros.nome);
});
test("celular 9/10/13/14 dígitos, com máscara", () => {
  assert.equal(v({ telefone: "119888877" }).erros.telefone, "Informe o celular com DDD.");
  assert.ok(v({ telefone: "1188887777" }).ok);
  assert.ok(v({ telefone: "+55 (11) 98888-7777" }).ok);
  assert.ok(v({ telefone: "5511988887777" }).ok);
  assert.ok(v({ telefone: "55119888877770" }).erros.telefone);
  assert.ok(v({ telefone: "(11) 98888-7777" }).ok);
});
test("observação 300/301", () => {
  assert.ok(v({ observacao: "x".repeat(300) }).ok);
  assert.equal(v({ observacao: "x".repeat(301) }).erros.observacao, "Use até 300 caracteres.");
});
test("Concordo só exigido sem aceite lembrado", () => {
  assert.ok(v({ concordo: false }).erros.concordo);
  assert.ok(v({ concordo: false, aceiteLembrado: true }).ok);
});

function falso(): ArmazenamentoLeve & { m: Map<string, string> } {
  const m = new Map<string, string>();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, x) => void m.set(k, x), removeItem: (k) => void m.delete(k) };
}
test("memória: salva, lê, limpa; sem observação", () => {
  const s = falso();
  assert.equal(lerLembrado("a", s), null);
  salvarLembrado("a", { nome: "Ana", telefone: "119", versaoAviso: versaoAviso("Studio") }, s);
  assert.deepEqual(lerLembrado("a", s), { nome: "Ana", telefone: "119", versaoAviso: versaoAviso("Studio") });
  assert.equal(lerLembrado("b", s), null);
  assert.ok(![...s.m.values()].join().includes("observacao"));
  limparLembrado("a", s);
  assert.equal(lerLembrado("a", s), null);
});
test("versão do aviso: nome do negócio muda a versão", () => {
  const l = { nome: "Ana", telefone: "1", versaoAviso: versaoAviso("Studio") };
  assert.ok(aceiteValido(l, "Studio"));
  assert.ok(!aceiteValido(l, "Outro"));
  assert.ok(!aceiteValido({ ...l, versaoAviso: "antigo" }, "Studio"));
  assert.ok(!aceiteValido(null, "Studio"));
  assert.ok(textoAviso("Studio").includes("Studio"));
});
test("storage que lança erro não quebra; JSON ruim vira null", () => {
  const ruim: ArmazenamentoLeve = {
    getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); },
  };
  assert.equal(lerLembrado("a", ruim), null);
  salvarLembrado("a", { nome: "A", telefone: "1", versaoAviso: "v" }, ruim);
  limparLembrado("a", ruim);
  const s = falso();
  s.m.set("solicitacao:a", "{nao json");
  assert.equal(lerLembrado("a", s), null);
  assert.equal(lerLembrado("a", null), null);
});

const payload: PayloadSolicitacao = {
  cliente: "studio", servicoId: "s1", nome: "Ana", telefone: "11988887777", observacao: "sáb",
  aceite: "lembrado", chave: "k-1",
};
const resp = (status: number, corpo: unknown) => async () => ({ status, text: async () => (typeof corpo === "string" ? corpo : JSON.stringify(corpo)) });
const ok = { codigo: "A12", servico: "Corte", whatsapp: { texto: "t", url: "https://wa.me/1" } };

test("envio: criada (201 e 200) e corpo enviado", async () => {
  let corpo: Record<string, unknown> = {};
  let url = "";
  const r = await enviarSolicitacao(payload, async (u, i) => {
    url = u; corpo = JSON.parse(String(i?.body));
    return { status: 201, text: async () => JSON.stringify(ok) };
  });
  assert.equal(r.tipo, "criada");
  assert.ok(url.endsWith("/api/solicitacoes"));
  assert.equal(corpo.chave, "k-1");
  assert.equal(corpo.aceite, "lembrado");
  assert.equal(corpo.concordo, true);
  assert.equal(corpo.cliente, "studio");
  assert.equal(corpo.site, "");
  const r2 = await enviarSolicitacao(payload, resp(200, ok));
  assert.equal(r2.tipo, "criada");
  if (r2.tipo === "criada") assert.equal(r2.codigo, "A12");
});
test("envio: erros por motivo", async () => {
  const e = (status: number, motivo: string, extra = {}) => enviarSolicitacao(payload, resp(status, { erro: "x", motivo, ...extra }));
  assert.equal((await e(403, "suspenso")).tipo, "suspenso");
  assert.equal((await e(409, "servico_indisponivel")).tipo, "servico_indisponivel");
  assert.equal((await e(429, "limite")).tipo, "limite");
  const val = await e(422, "validacao", { campos: ["nome", "foo"] });
  assert.deepEqual(val.tipo === "validacao" && val.campos, ["nome"]);
  assert.equal((await e(404, "nao_encontrado")).tipo, "falha");
});
test("envio: falhas (rede, 5xx, resposta inesperada)", async () => {
  assert.equal((await enviarSolicitacao(payload, async () => { throw new TypeError("rede"); })).tipo, "falha");
  assert.equal((await enviarSolicitacao(payload, resp(500, { motivo: "limite" }))).tipo, "falha");
  assert.equal((await enviarSolicitacao(payload, resp(502, "<html>"))).tipo, "falha");
  assert.equal((await enviarSolicitacao(payload, resp(201, { foo: 1 }))).tipo, "falha");
  assert.equal((await enviarSolicitacao(payload, resp(201, "nao json"))).tipo, "falha");
});
test("formatarNumero", () => {
  assert.equal(formatarNumero("5511999999999"), "+55 (11) 99999-9999");
  assert.equal(formatarNumero("551133334444"), "+55 (11) 3333-4444");
  assert.equal(formatarNumero("abc"), "abc");
});
