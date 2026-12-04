import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants, solicitacoes } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const sp = await import("../src/lib/solicitacoes-painel");

let a: string, b: string;
before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  const [ta] = await db.insert(tenants).values({ slug: "a", nome: "A", whatsapp: "5511900000000" }).returning();
  const [tb] = await db.insert(tenants).values({ slug: "b", nome: "B", whatsapp: "5511900000001" }).returning();
  a = ta.id;
  b = tb.id;
  const agora = Date.now();
  const linhas = Array.from({ length: 65 }, (_, i) => ({
    tenantId: a,
    codigo: i === 0 ? "A12" : `B${String(i).padStart(2, "0")}`,
    nome: i === 0 ? "Maria Fernanda" : `Cliente ${i}`,
    telefone: "11988887777",
    status: (i % 3 === 0 ? "pendente" : i % 3 === 1 ? "confirmado" : "nao_enviou") as "pendente",
    consentimentoEm: new Date(),
    createdAt: new Date(agora - i * 1000),
  }));
  await db.insert(solicitacoes).values(linhas);
  await db.insert(solicitacoes).values({ tenantId: b, codigo: "A12", nome: "Maria de B", telefone: "11911112222", consentimentoEm: new Date() });
});

test("busca por código (com/sem # e caixa) e por parte do nome", async () => {
  for (const q of ["a12", "#A12", " #a12 "]) {
    const r = await sp.listar(a, { q });
    assert.equal(r.itens.length, 1);
    assert.equal(r.itens[0].nome, "Maria Fernanda");
  }
  assert.equal((await sp.listar(a, { q: "fernan" })).itens.length, 1);
  assert.equal((await sp.listar(a, { q: "100%" })).itens.length, 0);
});

test("paginação de 30 com 65 pedidos, mais novos primeiro", async () => {
  const p1 = await sp.listar(a, { pagina: 1 });
  const p3 = await sp.listar(a, { pagina: 3 });
  assert.equal(p1.itens.length, 30);
  assert.equal(p1.temMais, true);
  assert.equal(p1.itens[0].codigo, "A12");
  assert.equal(p3.itens.length, 5);
  assert.equal(p3.temMais, false);
});

test("contagens e filtros consideram todos os pedidos", async () => {
  const c = await sp.contagens(a);
  assert.deepEqual(c, { total: 65, pendente: 22, confirmado: 22, nao_enviou: 21 });
  assert.equal(await sp.pendentes(a), 22);
  assert.equal((await sp.listar(a, { status: "pendente", pagina: 1 })).itens.length, 22);
  assert.equal((await sp.contagens(a, "fernan")).total, 1);
});

test("outro tenant não lê, muda nem apaga", async () => {
  const [da] = await db.select().from(solicitacoes).where((await import("drizzle-orm")).eq(solicitacoes.tenantId, b));
  assert.equal(await sp.detalhe(a, da.id), undefined);
  assert.equal(await sp.mudarStatus(a, da.id, "confirmado"), false);
  assert.equal(await sp.apagar(a, da.id), false);
  assert.equal((await sp.detalhe(b, da.id))?.status, "pendente");
  assert.equal(await sp.mudarStatus(b, da.id, "confirmado"), true);
  assert.equal(await sp.apagar(b, da.id), true);
  assert.equal(await sp.pendentes(b), 0);
});

test("chaveTelefone e linkWhatsapp", () => {
  assert.equal(sp.chaveTelefone("+55 (11) 98888-7777"), "11988887777");
  assert.equal(sp.chaveTelefone("(11) 98888-7777"), "11988887777");
  assert.equal(sp.chaveTelefone("5511988887777"), "11988887777");
  assert.equal(sp.linkWhatsapp("(11) 98888-7777"), "https://wa.me/5511988887777");
  assert.equal(sp.linkWhatsapp("5511988887777"), "https://wa.me/5511988887777");
});

test("listarClientes: mesmo celular com/sem 55 e formatação vira um cliente, com o nome mais recente", async () => {
  const [t] = await db.insert(tenants).values({ slug: "g", nome: "G", whatsapp: "5511900000002" }).returning();
  const mk = (nome: string, telefone: string, status: "pendente" | "confirmado" | "nao_enviou", min: number) => ({
    tenantId: t.id, codigo: nome.slice(0, 3) + min, nome, telefone, status, consentimentoEm: new Date(),
    createdAt: new Date(Date.now() - min * 60000),
  });
  await db.insert(solicitacoes).values([
    mk("Ana Antiga", "11 99999-0000", "confirmado", 30),
    mk("Ana Nova", "5511999990000", "nao_enviou", 10),
    mk("Bia", "11 98888-1111", "confirmado", 20),
  ]);
  const r = await sp.listarClientes(t.id);
  assert.equal(r.itens.length, 2);
  assert.equal(r.itens[0].nome, "Ana Nova");
  assert.equal(r.itens[0].chave, "11999990000");
  assert.equal(r.itens[0].total, 2);
  assert.equal(r.itens[0].confirmados, 1);
  assert.equal(r.itens[0].naoEnviou, 1);
  assert.ok(r.itens[0].ultimoPedidoEm instanceof Date);
  const f = await sp.listarClientes(t.id, { naoEnviou: true });
  assert.deepEqual(f.itens.map((i) => i.nome), ["Ana Nova"]);
  const h = await sp.historico(t.id, "(11) 99999-0000");
  assert.deepEqual(h.map((x) => x.nome), ["Ana Nova", "Ana Antiga"]);
  assert.equal((await sp.historico(a, "11999990000")).length, 0);
});

test("listarClientes pagina de 30 e não mistura tenants", async () => {
  const p1 = await sp.listarClientes(a);
  assert.equal(p1.itens.length, 1); // os 65 pedidos de A são do mesmo celular
  assert.equal(p1.itens[0].total, 65);
  assert.ok((await sp.listarClientes(b)).itens.every((i) => i.nome !== "Cliente 1" && i.total <= 1));
  const [t] = await db.insert(tenants).values({ slug: "p", nome: "P", whatsapp: "5511900000003" }).returning();
  await db.insert(solicitacoes).values(
    Array.from({ length: 35 }, (_, i) => ({
      tenantId: t.id, codigo: `P${i}`, nome: `C${i}`, telefone: `1190000${String(i).padStart(4, "0")}`,
      consentimentoEm: new Date(), createdAt: new Date(Date.now() - i * 1000),
    })),
  );
  const a1 = await sp.listarClientes(t.id, { pagina: 1 });
  const a2 = await sp.listarClientes(t.id, { pagina: 2 });
  assert.equal(a1.itens.length, 30);
  assert.equal(a1.temMais, true);
  assert.equal(a2.itens.length, 5);
  assert.equal(a2.temMais, false);
  assert.equal(a1.itens[0].nome, "C0");
});

test("linkWhatsappSuporte: undefined sem variável; com ela, mensagem codificada", async () => {
  const { linkWhatsappSuporte } = await import("../src/lib/config");
  delete process.env.SUPORTE_WHATSAPP;
  assert.equal(linkWhatsappSuporte("Oi"), undefined);
  process.env.SUPORTE_WHATSAPP = "+55 11 90000-0000";
  assert.equal(linkWhatsappSuporte("Olá! Quero"), "https://wa.me/5511900000000?text=Ol%C3%A1!%20Quero");
  delete process.env.SUPORTE_WHATSAPP;
});
