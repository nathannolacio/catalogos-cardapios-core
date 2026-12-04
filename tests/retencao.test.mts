import { test, before, beforeEach } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants, solicitacoes, tentativasLogin, enviosEmail } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { executarCron } = await import("../src/lib/retencao");
const { GET } = await import("../src/app/api/cron/limpar-solicitacoes/route");

const DIA = 86_400_000;
let tenantId: string;

before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  [{ id: tenantId }] = await db.insert(tenants).values({ slug: "ret", nome: "Ret" }).returning();
});

beforeEach(async () => {
  process.env.CRON_SECRET = "segredo-de-teste";
  await db.delete(solicitacoes);
  await db.delete(tentativasLogin);
  await db.delete(enviosEmail);
});

const pedido = (codigo: string, diasAtras: number) => ({
  tenantId, codigo, nome: "Ana", telefone: "11988887777",
  consentimentoEm: new Date(), createdAt: new Date(Date.now() - diasAtras * DIA),
});
const ok = "Bearer segredo-de-teste";

test("apaga pedido de 12 meses e 1 dia; mantém o de 11 meses", async () => {
  await db.insert(solicitacoes).values([pedido("A01", 366), pedido("A02", 335)]);
  const r = await executarCron(ok);
  assert.equal(r.status, 200);
  assert.deepEqual(r.corpo, { apagadas: 1 });
  const resto = await db.select().from(solicitacoes);
  assert.deepEqual(resto.map((s) => s.codigo), ["A02"]);
});

test("apaga tentativas e envios com mais de 1 dia, mantém os recentes", async () => {
  const velho = new Date(Date.now() - 2 * DIA);
  await db.insert(tentativasLogin).values([{ email: "a@b.c", criadoEm: velho }, { email: "a@b.c" }]);
  await db.insert(enviosEmail).values([{ email: "a@b.c", tipo: "convite", criadoEm: velho }, { email: "a@b.c", tipo: "convite" }]);
  assert.deepEqual((await executarCron(ok)).corpo, { apagadas: 2 });
  assert.equal((await db.select().from(tentativasLogin)).length, 1);
  assert.equal((await db.select().from(enviosEmail)).length, 1);
});

test("sem segredo ou com segredo errado, nada é apagado", async () => {
  await db.insert(solicitacoes).values(pedido("A01", 400));
  assert.equal((await executarCron(null)).status, 401);
  assert.equal((await executarCron("Bearer errado")).status, 401);
  assert.equal((await executarCron("segredo-de-teste")).status, 401);
  delete process.env.CRON_SECRET;
  assert.equal((await executarCron("Bearer undefined")).status, 500);
  assert.equal((await db.select().from(solicitacoes)).length, 1);
});

test("rota GET respeita o cabeçalho", async () => {
  await db.insert(solicitacoes).values(pedido("A01", 400));
  const negado = await GET(new Request("http://x/api/cron/limpar-solicitacoes"));
  assert.equal(negado.status, 401);
  assert.equal((await db.select().from(solicitacoes)).length, 1);
  const feito = await GET(new Request("http://x/api/cron/limpar-solicitacoes", { headers: { authorization: ok } }));
  assert.deepEqual(await feito.json(), { apagadas: 1 });
});

test("idempotente", async () => {
  await db.insert(solicitacoes).values(pedido("A01", 400));
  assert.deepEqual((await executarCron(ok)).corpo, { apagadas: 1 });
  assert.deepEqual((await executarCron(ok)).corpo, { apagadas: 0 });
});
