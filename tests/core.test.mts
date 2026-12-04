import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { lerPreco, slugify } = await import("../src/lib/formato");
const sol = await import("../src/lib/solicitacao");
const { montarCatalogo, buscarTenant } = await import("../src/lib/tenant");

before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
});

test("lerPreco aceita formatos brasileiros", () => {
  assert.equal(lerPreco("45,90"), 4590);
  assert.equal(lerPreco("R$ 1.200,00"), 120000);
  assert.equal(lerPreco("45"), 4500);
  assert.equal(lerPreco(""), null);
  assert.throws(() => lerPreco("abc"));
});

test("slugify", () => {
  assert.equal(slugify("Studio Ána Lima!"), "studio-ana-lima");
});

test("gerarCodigo no formato A12", () => {
  for (let i = 0; i < 50; i++) assert.match(sol.gerarCodigo(), /^[A-HJ-NP-Z]\d{2}$/);
});

test("solicitação valida concordo e telefone", () => {
  const ok = sol.solicitacaoInput.safeParse({ cliente: "x", nome: "Ana", telefone: "(11) 98888-7777", concordo: true });
  assert.ok(ok.success);
  assert.equal(ok.data.telefone, "11988887777");
  assert.equal(sol.solicitacaoInput.safeParse({ cliente: "x", nome: "Ana", telefone: "11988887777" }).success, false);
  assert.equal(sol.solicitacaoInput.safeParse({ cliente: "x", nome: "Ana", telefone: "123", concordo: true }).success, false);
});

test("cria solicitações com códigos únicos e aplica o limite por IP", async () => {
  const [t] = await db.insert(tenants).values({ slug: "teste", nome: "Teste", whatsapp: "5511900000000" }).returning();
  const input = { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true as const };
  const codigos = new Set<string>();
  for (let i = 0; i < sol.LIMITE_POR_IP_TENANT; i++) {
    assert.equal(await sol.excedeuLimite(t.id, "ip1"), false);
    const r = await sol.criarSolicitacao(t, input, "ip1");
    assert.ok(!("erro" in r));
    codigos.add((r as { codigo: string }).codigo);
  }
  assert.equal(codigos.size, sol.LIMITE_POR_IP_TENANT);
  assert.equal(await sol.excedeuLimite(t.id, "ip1"), true);
  assert.equal(await sol.excedeuLimite(t.id, "ip2"), false);
});

test("serviço de outra cliente é recusado (isolamento por tenant)", async () => {
  const outra = await buscarTenant("teste");
  const [t2] = await db.insert(tenants).values({ slug: "outra", nome: "Outra" }).returning();
  const { servicos } = await import("../src/db/schema");
  const [s] = await db.insert(servicos).values({ tenantId: t2.id, nome: "X" }).returning();
  const r = await sol.criarSolicitacao(outra!, { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true, servicoId: s.id }, "ip3");
  assert.ok("erro" in r);
  const cat = await montarCatalogo(outra!);
  assert.equal(cat.semCategoria.length, 0);
});

test("grava a origem do aceite (padrão marcado)", async () => {
  const t = (await buscarTenant("teste"))!;
  const base = { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true as const };
  const { solicitacoes } = await import("../src/db/schema");
  const { eq } = await import("drizzle-orm");
  const a = await sol.criarSolicitacao(t, { ...base, aceite: "lembrado" }, "ip5");
  const b = await sol.criarSolicitacao(t, base, "ip5");
  const origem = async (r: unknown) =>
    (await db.select().from(solicitacoes).where(eq(solicitacoes.id, (r as { id: string }).id)))[0].aceiteOrigem;
  assert.equal(await origem(a), "lembrado");
  assert.equal(await origem(b), "marcado");
  assert.equal(sol.solicitacaoInput.parse({ ...base }).aceite, "marcado");
});

test("criarSolicitacao é idempotente por chave (mesma cliente), inclusive em paralelo", async () => {
  const { solicitacoes } = await import("../src/db/schema");
  const { eq } = await import("drizzle-orm");
  const t = (await buscarTenant("teste"))!;
  const base = { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true as const };
  const chave = "7d9f1c1e-6d0b-4a53-9a55-0a1d6c1b2f99";
  const a = await sol.criarSolicitacao(t, { ...base, chave }, "ipi");
  const b = await sol.criarSolicitacao(t, { ...base, chave }, "ipi");
  assert.ok(!("erro" in a) && !("erro" in b));
  assert.equal(b.id, a.id);
  assert.equal(b.codigo, a.codigo);
  const c = "8e9f1c1e-6d0b-4a53-9a55-0a1d6c1b2f99";
  const [p1, p2] = await Promise.all([
    sol.criarSolicitacao(t, { ...base, chave: c }, "ipi"),
    sol.criarSolicitacao(t, { ...base, chave: c }, "ipi"),
  ]);
  assert.equal((p1 as { id: string }).id, (p2 as { id: string }).id);
  const linhas = await db.select().from(solicitacoes).where(eq(solicitacoes.chaveEnvio, c));
  assert.equal(linhas.length, 1);
});

test("chave_envio é única por tenant", async () => {
  const { solicitacoes } = await import("../src/db/schema");
  const [t1] = await db.insert(tenants).values({ slug: "chave1", nome: "C1" }).returning();
  const [t2] = await db.insert(tenants).values({ slug: "chave2", nome: "C2" }).returning();
  const chave = "3f1c1c1e-6d0b-4a53-9a55-0a1d6c1b2f11";
  const v = (tenantId: string, codigo: string) => ({
    tenantId, codigo, nome: "Ana", telefone: "11988887777", consentimentoEm: new Date(), chaveEnvio: chave,
  });
  await db.insert(solicitacoes).values(v(t1.id, "A01"));
  await assert.rejects(db.insert(solicitacoes).values(v(t1.id, "A02")));
  await db.insert(solicitacoes).values(v(t2.id, "A01"));
});
