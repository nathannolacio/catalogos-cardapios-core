import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants, categorias, servicos } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { eq } = await import("drizzle-orm");
const c = await import("../src/lib/catalogo-dados");
const { decidirAcesso, MSG_SUSPENSA } = await import("../src/lib/cliente-regras");

let A: string, B: string;
before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  [{ id: A }] = await db.insert(tenants).values({ slug: "a", nome: "A" }).returning({ id: tenants.id });
  [{ id: B }] = await db.insert(tenants).values({ slug: "b", nome: "B" }).returning({ id: tenants.id });
});

const dados = (o: Record<string, string> = {}) => ({
  nome: "Studio Ana", whatsapp: "", instagram: "", endereco: "", mapsUrl: "", horario: "", ...o,
});

test("nome do negócio: 2 a 80, obrigatório", () => {
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ nome: "A" })).success, false);
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ nome: "x".repeat(81) })).success, false);
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ nome: "Ab" })).success, true);
});

test("WhatsApp aceita máscara e guarda com 55; vazio vira null", () => {
  const r = (w: string) => c.dadosNegocioSchema.safeParse(dados({ whatsapp: w }));
  assert.equal(r("(11) 98888-7777").data?.whatsapp, "5511988887777");
  assert.equal(r("11 98888 7777").data?.whatsapp, "5511988887777");
  assert.equal(r("+55 11 98888-7777").data?.whatsapp, "5511988887777");
  assert.equal(r("").data?.whatsapp, null);
  assert.equal(r("1188887777").success, false); // fixo/sem 9
  assert.equal(r("98888-7777").success, false); // sem DDD
});

test("Instagram nas 3 formas vira o mesmo usuário", () => {
  for (const v of ["@ana", "ana", "https://www.instagram.com/ana/", "instagram.com/ana?igsh=1"])
    assert.equal(c.dadosNegocioSchema.parse(dados({ instagram: v })).instagram, "ana");
  assert.equal(c.dadosNegocioSchema.parse(dados()).instagram, null);
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ instagram: "a b c" })).success, false);
});

test("endereço, mapa e horário", () => {
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ endereco: "x".repeat(201) })).success, false);
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ horario: "x".repeat(201) })).success, false);
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ mapsUrl: "http://maps.app/x" })).success, false);
  assert.equal(c.dadosNegocioSchema.safeParse(dados({ mapsUrl: "https://maps.app/x" })).success, true);
});

test("salvar dados grava no tenant informado", async () => {
  const r = await c.salvarDadosNegocio(A, dados({ nome: "Novo A", whatsapp: "(11) 98888-7777" }));
  assert.deepEqual(r, { ok: true });
  const [a] = await db.select().from(tenants).where(eq(tenants.id, A));
  const [b] = await db.select().from(tenants).where(eq(tenants.id, B));
  assert.equal(a.nome, "Novo A");
  assert.equal(a.whatsapp, "5511988887777");
  assert.equal(b.nome, "B");
  const ruim = await c.salvarDadosNegocio(A, dados({ nome: "" }));
  assert.ok("erro" in ruim && ruim.campos?.nome);
});

test("categoria: 1 a 60 e sem repetir com outra caixa", async () => {
  assert.ok("erro" in (await c.criarCategoria(A, "  ")));
  assert.ok("erro" in (await c.criarCategoria(A, "x".repeat(61))));
  assert.deepEqual(await c.criarCategoria(A, "Cabelo"), { ok: true });
  assert.ok("erro" in (await c.criarCategoria(A, "CABELO")));
  assert.deepEqual(await c.criarCategoria(B, "cabelo"), { ok: true }); // outro negócio pode
  assert.deepEqual(await c.criarCategoria(A, "Unhas"), { ok: true });
  const [unhas] = await db.select().from(categorias).where(eq(categorias.nome, "Unhas"));
  assert.ok("erro" in (await c.renomearCategoria(A, unhas.id, "cabelo")));
  assert.deepEqual(await c.renomearCategoria(A, unhas.id, "UNHAS"), { ok: true }); // ela mesma
});

test("mover categoria troca a ordem com o vizinho", async () => {
  const lista = async () =>
    (await db.select().from(categorias).where(eq(categorias.tenantId, A))).sort((x, y) => x.ordem - y.ordem).map((x) => x.nome);
  const antes = await lista();
  const [seg] = await db.select().from(categorias).where(eq(categorias.nome, "UNHAS"));
  assert.equal(await c.moverItem(A, "categorias", seg.id, "cima"), true);
  assert.deepEqual(await lista(), [...antes].reverse());
  assert.equal(await c.moverItem(A, "categorias", seg.id, "cima"), false); // já é a primeira
});

test("mover serviço troca só dentro da mesma categoria", async () => {
  const [cat] = await db.insert(categorias).values({ tenantId: A, nome: "Mov", ordem: 9 }).returning();
  const mk = (nome: string, ordem: number, categoriaId: string | null) =>
    db.insert(servicos).values({ tenantId: A, nome, ordem, categoriaId }).returning().then((r) => r[0]);
  const s1 = await mk("s1", 0, cat.id);
  const s2 = await mk("s2", 1, cat.id);
  const solto = await mk("solto", 2, null);
  assert.equal(await c.moverItem(A, "servicos", s1.id, "baixo"), true);
  const rows = await db.select().from(servicos).where(eq(servicos.tenantId, A));
  const o = (id: string) => rows.find((r) => r.id === id)!.ordem;
  assert.ok(o(s2.id) < o(s1.id));
  assert.equal(o(solto.id), 2);
  assert.equal(await c.moverItem(A, "servicos", solto.id, "baixo"), false);
});

test("acesso cruzado: mover, renomear, ativar e apagar categoria de outro tenant não altera nada", async () => {
  const [catB] = await db.select().from(categorias).where(eq(categorias.tenantId, B));
  const [sB] = await db.insert(servicos).values({ tenantId: B, nome: "sb", categoriaId: catB.id }).returning();
  assert.equal(await c.moverItem(A, "categorias", catB.id, "baixo"), false);
  assert.equal(await c.moverItem(A, "servicos", sB.id, "baixo"), false);
  assert.ok("erro" in (await c.renomearCategoria(A, catB.id, "Invadida")));
  assert.ok("erro" in (await c.ativarCategoria(A, catB.id, false)));
  assert.ok("erro" in (await c.apagarCategoria(A, catB.id)));
  const [depois] = await db.select().from(categorias).where(eq(categorias.id, catB.id));
  assert.equal(depois.nome, "cabelo");
  assert.equal(depois.ativo, true);
  assert.equal(depois.ordem, catB.ordem);
  const [sDepois] = await db.select().from(servicos).where(eq(servicos.id, sB.id));
  assert.equal(sDepois.categoriaId, catB.id);
});

test("apagar categoria mantém os serviços, sem categoria", async () => {
  const [cat] = await db.select().from(categorias).where(eq(categorias.nome, "Mov"));
  const antes = await db.select().from(servicos).where(eq(servicos.categoriaId, cat.id));
  assert.equal(antes.length, 2);
  assert.deepEqual(await c.apagarCategoria(A, cat.id), { ok: true });
  const dep = await db.select().from(servicos).where(eq(servicos.tenantId, A));
  assert.equal(dep.length, 3);
  assert.ok(dep.every((s) => s.categoriaId === null));
  assert.equal(new Set(dep.map((s) => s.ordem)).size, 3);
});

test("tenant suspenso: escrita recusada com a mensagem de só leitura", () => {
  const d = decidirAcesso({ temSessao: true, role: "cliente", tenantId: A, tenantStatus: "suspenso", termosAceitos: true, escrita: true });
  assert.deepEqual(d, { tipo: "erro", mensagem: MSG_SUSPENSA });
});
