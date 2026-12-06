import { test } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants, categorias, servicos } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { formatarDuracao } = await import("../src/lib/formato");
const { moverItem } = await import("../src/lib/catalogo-dados");
const { montarCatalogo } = await import("../src/lib/tenant");

test("duração: 40 min, 1 h, 2 h 30 min, vazio", () => {
  assert.equal(formatarDuracao(40), "40 min");
  assert.equal(formatarDuracao(60), "1 h");
  assert.equal(formatarDuracao(150), "2 h 30 min");
  assert.equal(formatarDuracao(null), null);
});

test("reordenar um serviço muda a ordem em /api/catalogo (montarCatalogo)", async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  const [t] = await db.insert(tenants).values({ slug: "ord", nome: "Ord" }).returning();
  const [cat] = await db.insert(categorias).values({ tenantId: t.id, nome: "Cabelo" }).returning();
  const [a, b, c] = await db
    .insert(servicos)
    .values(["A", "B", "C"].map((nome, ordem) => ({ tenantId: t.id, categoriaId: cat.id, nome, ordem })))
    .returning();
  const nomes = async () => (await montarCatalogo(t)).categorias[0].servicos.map((s: { nome: string }) => s.nome);
  assert.deepEqual(await nomes(), ["A", "B", "C"]);
  assert.equal(await moverItem(t.id, "servicos", c.id, "cima"), true);
  assert.deepEqual(await nomes(), ["A", "C", "B"]);
  assert.equal(await moverItem(t.id, "servicos", a.id, "cima"), false); // já é o primeiro
  assert.equal(await moverItem(t.id, "servicos", b.id, "baixo"), false); // já é o último
});

test("cadastro em série: categoria nova devolve id, nome repetido é recusado e cada produto entra no fim", async () => {
  const { criarCategoria, criarServico } = await import("../src/lib/catalogo-dados");
  const [t] = await db.insert(tenants).values({ slug: "serie", nome: "Série" }).returning();
  const nova = await criarCategoria(t.id, "Balas");
  assert.ok("ok" in nova && nova.id);
  const repetida = await criarCategoria(t.id, "Balas");
  assert.ok("erro" in repetida);
  assert.equal(repetida.campos?.nome, "Você já tem uma categoria com esse nome.");
  const id = (nova as { id: string }).id;
  for (const n of ["Bala 1", "Bala 2", "Bala 3", "Bala 4", "Bala 5"]) {
    const r = await criarServico(t.id, { nome: n, categoriaId: id, preco: "1,00", ativo: "on" });
    assert.ok("ok" in r, JSON.stringify(r));
  }
  const nomes = (await montarCatalogo(t)).categorias[0].servicos.map((s: { nome: string }) => s.nome);
  assert.deepEqual(nomes, ["Bala 1", "Bala 2", "Bala 3", "Bala 4", "Bala 5"]);
});
