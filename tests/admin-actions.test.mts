import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants, categorias, servicos } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { eq } = await import("drizzle-orm");
const c = await import("../src/lib/catalogo-dados");
const { tenantDoAdmin, nomeConfere, ERRO_CLIENTE } = await import("../src/lib/admin-clientes");

let A: string, B: string, catB: string, servB: string;
before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  [{ id: A }] = await db.insert(tenants).values({ slug: "a", nome: "A" }).returning({ id: tenants.id });
  [{ id: B }] = await db.insert(tenants).values({ slug: "b", nome: "B" }).returning({ id: tenants.id });
  [{ id: catB }] = await db.insert(categorias).values({ tenantId: B, nome: "Doces", ordem: 0 }).returning({ id: categorias.id });
  [{ id: servB }] = await db
    .insert(servicos)
    .values({ tenantId: B, nome: "Bolo", categoriaId: catB, ordem: 0 })
    .returning({ id: servicos.id });
});

test("tenantDoAdmin: uuid inválido ou inexistente -> null; existente -> id", async () => {
  assert.equal(ERRO_CLIENTE, "Cliente não encontrada.");
  assert.equal(await tenantDoAdmin("abc"), null);
  assert.equal(await tenantDoAdmin(""), null);
  assert.equal(await tenantDoAdmin("00000000-0000-4000-8000-000000000000"), null);
  assert.equal(await tenantDoAdmin(A), A);
});

test("nomeConfere compara com o nome (trim), não com o slug", () => {
  assert.equal(nomeConfere("Mercadinho Bom Preço ", "Mercadinho Bom Preço"), true);
  assert.equal(nomeConfere("mercadinho-bom-preco", "Mercadinho Bom Preço"), false);
  assert.equal(nomeConfere("", "Mercadinho Bom Preço"), false);
});

test("item da cliente B com o tenant da cliente A: nada muda, 'Não encontrado.'", async () => {
  const nao = { erro: "Não encontrado." };
  assert.deepEqual(await c.renomearCategoria(A, catB, "Outro"), nao);
  assert.deepEqual(await c.ativarCategoria(A, catB, false), nao);
  assert.deepEqual(await c.apagarCategoria(A, catB), nao);
  assert.equal(await c.moverItem(A, "categorias", catB, "baixo"), false);
  assert.equal(await c.moverItem(A, "servicos", servB, "baixo"), false);
  assert.deepEqual(await c.ativarServico(A, servB, false), nao);
  assert.deepEqual(await c.apagarServico(A, servB), nao);
  assert.deepEqual(await c.salvarServico(A, servB, { nome: "Roubado", sobConsulta: "on" }), nao);
  const [cat] = await db.select().from(categorias).where(eq(categorias.id, catB));
  const [s] = await db.select().from(servicos).where(eq(servicos.id, servB));
  assert.equal(cat.nome, "Doces");
  assert.equal(cat.ativo, true);
  assert.equal(s.nome, "Bolo");
  assert.equal(s.ativo, true);
  assert.equal(s.categoriaId, catB);
});

test("cada action nova chama exigirAdmin() antes de qualquer acesso ao banco", () => {
  const src = readFileSync("src/app/admin/catalogo-actions.ts", "utf8");
  const acoes = src.match(/export async function \w+Admin\(/g) ?? [];
  assert.equal(acoes.length, 10);
  // todas passam por comAdmin (ou mover -> comAdmin), que começa com exigirAdmin
  const comAdmin = src.slice(src.indexOf("async function comAdmin"));
  assert.ok(comAdmin.indexOf("await exigirAdmin()") < comAdmin.indexOf("tenantDoAdmin("));
  for (const bloco of src.split("export async function ").slice(1)) {
    assert.match(bloco, /return (comAdmin|mover)\(/);
  }
});
