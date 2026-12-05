import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";

const { db } = await import("../src/db");
const { tenants, servicos, formasVenda } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { eq, and } = await import("drizzle-orm");
const fv = await import("../src/lib/formas-venda");
const cd = await import("../src/lib/catalogo-dados");
const { trocarTipo } = await import("../src/lib/tipo-catalogo");
const { montarCatalogo, buscarTenant } = await import("../src/lib/tenant");

let P: string, S: string, OUTRO: string;
before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  [{ id: P }] = await db.insert(tenants).values({ slug: "doce", nome: "Doce", tipo: "produtos" }).returning({ id: tenants.id });
  [{ id: S }] = await db.insert(tenants).values({ slug: "studio", nome: "Studio", tipo: "servicos" }).returning({ id: tenants.id });
  [{ id: OUTRO }] = await db.insert(tenants).values({ slug: "outro", nome: "Outro", tipo: "produtos" }).returning({ id: tenants.id });
});

const f = (o: Record<string, unknown> = {}) => ({ nome: "Unidade", detalhe: "", preco: "2,50", sobConsulta: false, atacado: "", atacadoQtd: "", ...o });
const ent = (formas: unknown[], extra: Record<string, string> = {}) => ({
  nome: "Brigadeiro", descricao: "", sobConsulta: "", preco: "", duracaoMin: "", categoriaId: "", formas: JSON.stringify(formas), ...extra,
});
const erroEm = (r: ReturnType<typeof fv.validarFormas>, campo: string) => ("campos" in r ? r.campos[campo] : undefined);

test("1 a 5 formas", () => {
  assert.ok(erroEm(fv.validarFormas("nao", []), "formas"));
  assert.ok(erroEm(fv.validarFormas("nao", Array.from({ length: 6 }, (_, i) => f({ nome: `F${i}` }))), "formas"));
  const ok = fv.validarFormas("nao", Array.from({ length: 5 }, (_, i) => f({ nome: `F${i}` })));
  assert.ok("formas" in ok && ok.formas.length === 5);
});

test("nome: obrigatório, até 40, sem repetir (sem maiúsculas e acentos)", () => {
  assert.equal(erroEm(fv.validarFormas("nao", [f({ nome: " " })]), "formas.0.nome"), "Dê um nome para a forma de venda.");
  assert.ok(erroEm(fv.validarFormas("nao", [f({ nome: "x".repeat(41) })]), "formas.0.nome"));
  assert.ok(erroEm(fv.validarFormas("nao", [f({ nome: "Pacote" }), f({ nome: "pácote" })]), "formas.1.nome"));
  assert.ok(erroEm(fv.validarFormas("nao", [f({ detalhe: "x".repeat(41) })]), "formas.0.detalhe"));
});

test("atacado menor que o preço; quantidade de 2 a 9.999", () => {
  const q = (o: Record<string, unknown>) => fv.validarFormas("quantidade", [f(o)]);
  assert.equal(erroEm(q({ atacado: "2,50", atacadoQtd: "10" }), "formas.0.atacado"), fv.MSG_ATACADO_MAIOR);
  assert.equal(erroEm(q({ atacado: "3,00", atacadoQtd: "10" }), "formas.0.atacado"), fv.MSG_ATACADO_MAIOR);
  assert.ok(erroEm(q({ atacado: "2,00" }), "formas.0.atacadoQtd"));
  assert.ok(erroEm(q({ atacado: "2,00", atacadoQtd: "1" }), "formas.0.atacadoQtd"));
  assert.ok(erroEm(q({ atacado: "2,00", atacadoQtd: "10000" }), "formas.0.atacadoQtd"));
  for (const n of ["2", "9999"]) {
    const r = q({ atacado: "2,00", atacadoQtd: n });
    assert.ok("formas" in r && r.formas[0].atacadoCentavos === 200 && r.formas[0].atacadoQtd === Number(n));
  }
  // modo valor: só o preço de atacado
  const v = fv.validarFormas("valor", [f({ atacado: "2,00" })]);
  assert.ok("formas" in v && v.formas[0].atacadoCentavos === 200 && v.formas[0].atacadoQtd === null);
  // sob consulta não tem atacado
  const s = fv.validarFormas("quantidade", [f({ sobConsulta: true, preco: "", atacado: "2,00", atacadoQtd: "5" })]);
  assert.ok("formas" in s && s.formas[0].precoCentavos === null && s.formas[0].atacadoCentavos === null);
});

test("salvar produto: formas gravadas na ordem e preço do item = forma principal", async () => {
  const r = await cd.criarServico(P, ent([f({ nome: "Caixa", detalhe: "com 9", preco: "30" }), f({ nome: "Unidade", preco: "3,50" })]));
  assert.ok("ok" in r && r.ok);
  const [s] = await db.select().from(servicos).where(eq(servicos.tenantId, P));
  assert.equal(s.precoCentavos, 3000);
  const fs = await fv.formasDoProduto(db, P, s.id);
  assert.deepEqual(fs.map((x) => [x.nome, x.ordem, x.tenantId]), [["Caixa", 0, P], ["Unidade", 1, P]]);
  // reordenar muda o preço do item
  const r2 = await cd.salvarServico(P, s.id, ent([f({ id: fs[1].id, nome: "Unidade", preco: "3,50" }), f({ id: fs[0].id, nome: "Caixa", preco: "30" })]));
  assert.ok("ok" in r2 && r2.ok);
  const [s2] = await db.select().from(servicos).where(eq(servicos.id, s.id));
  assert.equal(s2.precoCentavos, 350);
});

test("erro de validação não grava nada", async () => {
  const [s] = await db.select().from(servicos).where(eq(servicos.tenantId, P));
  const antes = await fv.formasDoProduto(db, P, s.id);
  const r = await cd.salvarServico(P, s.id, ent([f({ nome: "" })]));
  assert.ok("campos" in r && r.campos?.["formas.0.nome"]);
  assert.equal((await fv.formasDoProduto(db, P, s.id)).length, antes.length);
});

test("modo Não mantém o atacado gravado (casa por id)", async () => {
  await fv.salvarRegrasVenda(P, { atacadoModo: "quantidade", pedidoMinimo: "" });
  const [s] = await db.select().from(servicos).where(eq(servicos.tenantId, P));
  const [a] = await fv.formasDoProduto(db, P, s.id);
  const r = await cd.salvarServico(P, s.id, ent([f({ id: a.id, nome: a.nome, preco: "4", atacado: "3,00", atacadoQtd: "10" })]));
  assert.ok("ok" in r && r.ok);
  await fv.salvarRegrasVenda(P, { atacadoModo: "nao", pedidoMinimo: "" });
  // com o modo Não, o atacado enviado é ignorado e o gravado fica
  await cd.salvarServico(P, s.id, ent([f({ id: a.id, nome: a.nome, preco: "5", atacado: "9,00", atacadoQtd: "99" })]));
  const [b] = await fv.formasDoProduto(db, P, s.id);
  assert.equal(b.id, a.id);
  assert.equal(b.precoCentavos, 500);
  assert.equal(b.atacadoCentavos, 300);
  assert.equal(b.atacadoQtd, 10);
  const cat = await montarCatalogo((await buscarTenant("doce"))!);
  const item = cat.semCategoria[0] as { formas: { atacadoCentavos: number | null; atacadoQtd: number | null }[] };
  assert.deepEqual([item.formas[0].atacadoCentavos, item.formas[0].atacadoQtd], [null, null]);
});

test("formulário antigo (sem formas): o preço vira a forma principal", async () => {
  const [s] = await db.select().from(servicos).where(eq(servicos.tenantId, P));
  const r = await cd.salvarServico(P, s.id, { nome: "Brigadeiro", preco: "6,00", descricao: "" });
  assert.ok("ok" in r && r.ok);
  const [b] = await fv.formasDoProduto(db, P, s.id);
  assert.equal(b.precoCentavos, 600);
  const n = await cd.criarServico(P, { nome: "Beijinho", preco: "2,00", descricao: "" });
  assert.deepEqual(n, { ok: true });
  const [novo] = await db.select().from(servicos).where(and(eq(servicos.tenantId, P), eq(servicos.nome, "Beijinho")));
  const fs = await fv.formasDoProduto(db, P, novo.id);
  assert.deepEqual(fs.map((x) => [x.nome, x.precoCentavos]), [["Unidade", 200]]);
  assert.equal(novo.precoCentavos, 200);
});

test("formas de outro produto/cliente não são usadas (id estranho vira forma nova)", async () => {
  const [s] = await db.select().from(servicos).where(and(eq(servicos.tenantId, P), eq(servicos.nome, "Beijinho")));
  const [outro] = await db.select().from(servicos).where(and(eq(servicos.tenantId, P), eq(servicos.nome, "Brigadeiro")));
  const [fo] = await fv.formasDoProduto(db, P, outro.id);
  await cd.salvarServico(P, s.id, ent([f({ id: fo.id, nome: "Pacote" })], { nome: "Beijinho" }));
  const [fn] = await fv.formasDoProduto(db, P, s.id);
  assert.notEqual(fn.id, fo.id);
  assert.equal((await fv.formasDoProduto(db, P, outro.id)).length, 1);
  assert.equal((await fv.formasDoProduto(db, OUTRO, s.id)).length, 0);
});

test("regras de venda: validação, manter valor e recusar Serviços", async () => {
  const r = await fv.salvarRegrasVenda(P, { atacadoModo: "valor", atacadoValor: "", pedidoMinimo: "" });
  assert.ok("erro" in r && r.campos?.atacadoValor === fv.MSG_ATACADO_SEM_VALOR);
  assert.ok("erro" in (await fv.salvarRegrasVenda(P, { atacadoModo: "talvez" })));
  assert.ok("erro" in (await fv.salvarRegrasVenda(P, { atacadoModo: "nao", pedidoMinimo: "0,50" })));
  assert.ok("erro" in (await fv.salvarRegrasVenda(P, { atacadoModo: "nao", pedidoMinimo: "100000" })));
  assert.deepEqual(await fv.salvarRegrasVenda(P, { atacadoModo: "valor", atacadoValor: "300", pedidoMinimo: "100" }), { ok: true });
  await fv.salvarRegrasVenda(P, { atacadoModo: "nao", pedidoMinimo: "" });
  const [t] = await db.select().from(tenants).where(eq(tenants.id, P));
  assert.deepEqual([t.atacadoModo, t.atacadoValorCentavos, t.pedidoMinimoCentavos], ["nao", 30000, null]);
  assert.ok("erro" in (await fv.salvarRegrasVenda(S, { atacadoModo: "valor", atacadoValor: "300" })));
});

test("API: regrasVenda e formas só em Produtos, com nulos por modo", async () => {
  await fv.salvarRegrasVenda(P, { atacadoModo: "valor", atacadoValor: "300", pedidoMinimo: "100" });
  const [s] = await db.select().from(servicos).where(and(eq(servicos.tenantId, P), eq(servicos.nome, "Brigadeiro")));
  const [a] = await fv.formasDoProduto(db, P, s.id);
  await db.update(formasVenda).set({ atacadoQtd: 7 }).where(eq(formasVenda.id, a.id));
  const cat = await montarCatalogo((await buscarTenant("doce"))!);
  assert.deepEqual(cat.regrasVenda, { atacado: "valor", atacadoAPartirDeCentavos: 30000, pedidoMinimoCentavos: 10000 });
  const item = cat.semCategoria.find((x) => x.id === s.id) as { formas: { atacadoCentavos: number | null; atacadoQtd: number | null }[] };
  assert.equal(item.formas[0].atacadoCentavos, 300);
  assert.equal(item.formas[0].atacadoQtd, null);

  await cd.criarServico(S, { nome: "Corte", preco: "50", descricao: "", duracaoMin: "30" });
  const serv = await montarCatalogo((await buscarTenant("studio"))!);
  assert.equal("regrasVenda" in serv, false);
  assert.equal("formas" in serv.semCategoria[0], false);
  assert.equal(await db.select().from(formasVenda).where(eq(formasVenda.tenantId, S)).then((x) => x.length), 0);
});

test("trocar o tipo para Produtos cria a Unidade dos itens sem forma", async () => {
  const [{ id: T }] = await db.insert(tenants).values({ slug: "troca", nome: "Troca", tipo: "servicos" }).returning({ id: tenants.id });
  await db.insert(servicos).values([{ tenantId: T, nome: "A", precoCentavos: 1500 }, { tenantId: T, nome: "B", precoCentavos: null }]);
  assert.deepEqual(await trocarTipo(T, "produtos"), { ok: true });
  const fs = await db.select().from(formasVenda).where(eq(formasVenda.tenantId, T));
  assert.equal(fs.length, 2);
  assert.ok(fs.every((x) => x.nome === "Unidade" && x.ordem === 0));
  assert.deepEqual(fs.map((x) => x.precoCentavos).sort(), [1500, null]);
  // trocar de novo não duplica
  await trocarTipo(T, "servicos");
  await trocarTipo(T, "produtos");
  assert.equal((await db.select().from(formasVenda).where(eq(formasVenda.tenantId, T))).length, 2);
});

test("voltar para Produtos alinha o preço da principal ao preço do item", async () => {
  const [{ id: T }] = await db.insert(tenants).values({ slug: "sync", nome: "Sync", tipo: "servicos" }).returning({ id: tenants.id });
  const [item] = await db.insert(servicos).values({ tenantId: T, nome: "A", precoCentavos: 1500 }).returning({ id: servicos.id });
  await trocarTipo(T, "produtos");
  await db.insert(formasVenda).values({ tenantId: T, servicoId: item.id, nome: "Caixa", precoCentavos: 9000, ordem: 1 });
  await trocarTipo(T, "servicos");
  await db.update(servicos).set({ precoCentavos: 2000 }).where(eq(servicos.id, item.id));
  await trocarTipo(T, "produtos");
  const fs = await db.select().from(formasVenda).where(eq(formasVenda.servicoId, item.id));
  assert.equal(fs.find((x) => x.ordem === 0)!.precoCentavos, 2000);
  assert.equal(fs.find((x) => x.ordem === 1)!.precoCentavos, 9000); // só a principal muda
  await db.update(servicos).set({ precoCentavos: null }).where(eq(servicos.id, item.id));
  await trocarTipo(T, "servicos");
  await trocarTipo(T, "produtos");
  assert.equal((await db.select().from(formasVenda).where(and(eq(formasVenda.servicoId, item.id), eq(formasVenda.ordem, 0))))[0].precoCentavos, null);
});

test("voltar para Produtos zera o atacado que ficou >= ao novo preço da principal", async () => {
  const [{ id: T }] = await db.insert(tenants).values({ slug: "sync-atac", nome: "SyncAtac", tipo: "servicos" }).returning({ id: tenants.id });
  const [item] = await db.insert(servicos).values({ tenantId: T, nome: "A", precoCentavos: 1500 }).returning({ id: servicos.id });
  await trocarTipo(T, "produtos");
  await db.update(formasVenda).set({ atacadoCentavos: 1000 }).where(eq(formasVenda.servicoId, item.id));
  await trocarTipo(T, "servicos");
  await db.update(servicos).set({ precoCentavos: 800 }).where(eq(servicos.id, item.id));
  await trocarTipo(T, "produtos");
  const [f1] = await db.select().from(formasVenda).where(eq(formasVenda.servicoId, item.id));
  assert.equal(f1.precoCentavos, 800);
  assert.equal(f1.atacadoCentavos, null);
  // atacado menor que o preço novo fica
  await db.update(formasVenda).set({ atacadoCentavos: 500 }).where(eq(formasVenda.servicoId, item.id));
  await trocarTipo(T, "servicos");
  await trocarTipo(T, "produtos");
  assert.equal((await db.select().from(formasVenda).where(eq(formasVenda.servicoId, item.id)))[0].atacadoCentavos, 500);
});

test("gravar devolve os ids na ordem (formas novas ganham id)", async () => {
  const [s] = await db.select().from(servicos).where(eq(servicos.tenantId, P));
  const r = await cd.salvarServico(P, s.id, ent([f({ nome: "Pote", preco: "4" }), f({ nome: "Caixa", preco: "30" })]));
  assert.ok("ok" in r && r.formaIds?.length === 2);
  const fs = await fv.formasDoProduto(db, P, s.id);
  assert.deepEqual(r.formaIds, fs.map((x) => x.id));
});
