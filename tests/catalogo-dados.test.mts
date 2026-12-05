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
  const cab = await c.criarCategoria(A, "Cabelo");
  assert.ok("ok" in cab && typeof cab.id === "string");
  const [linha] = await db.select().from(categorias).where(eq(categorias.id, cab.id as string));
  assert.equal(linha.nome, "Cabelo");
  assert.equal(linha.tenantId, A);
  assert.ok("erro" in (await c.criarCategoria(A, "CABELO")));
  assert.ok("ok" in (await c.criarCategoria(B, "cabelo"))); // outro negócio pode
  const unh = await c.criarCategoria(A, "Unhas");
  assert.ok("ok" in unh && typeof unh.id === "string");
  const [fim] = await db.select().from(categorias).where(eq(categorias.id, unh.id as string));
  assert.equal(fim.ordem, linha.ordem + 1); // no fim da ordem
  assert.deepEqual(await c.criarCategoria(A, "unhas"), { erro: "Você já tem uma categoria com esse nome.", campos: { nome: "Você já tem uma categoria com esse nome." } });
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
  assert.equal(await c.moverItem(A, "servicos", "xx", "cima"), false); // id não-uuid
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

// ---------- Serviços (#33) ----------

const sv = (o: Record<string, string> = {}) => ({ nome: "Corte", preco: "45,90", duracaoMin: "30", ...o });
const lista = async (t: string, cat: string | null) =>
  (await db.select().from(servicos).where(eq(servicos.tenantId, t))).filter((s) => s.categoriaId === cat).sort((a, b) => a.ordem - b.ordem);

test("serviço: limites da r13", () => {
  const r = (o: Record<string, string | boolean> = {}) =>
    c.servicoSchema.safeParse({ nome: "Corte", descricao: "", sobConsulta: false, preco: "10", duracaoMin: "", categoriaId: "", ativo: true, ...o });
  assert.equal(r({ nome: "A" }).success, false);
  assert.equal(r({ nome: "x".repeat(81) }).success, false);
  assert.equal(r({ descricao: "x".repeat(501) }).success, false);
  assert.equal(r({ preco: "0" }).data?.precoCentavos, 0); // zero aceito
  assert.equal(r({ preco: "45,90" }).data?.precoCentavos, 4590);
  assert.equal(r({ preco: "1.234" }).data?.precoCentavos, 123400); // milhar
  assert.equal(r({ preco: "1.234,50" }).data?.precoCentavos, 123450);
  assert.equal(r({ preco: "45.90" }).data?.precoCentavos, 4590);
  assert.equal(r({ preco: "R$ 12.345" }).data?.precoCentavos, 1234500);
  assert.equal(r({ preco: "99999,99" }).data?.precoCentavos, 9999999);
  assert.equal(r({ preco: "100000" }).success, false);
  assert.equal(r({ preco: "" }).success, false);
  assert.equal(r({ preco: "", sobConsulta: true }).data?.precoCentavos, null); // sob consulta
  assert.equal(r({ duracaoMin: "" }).data?.duracaoMin, null);
  assert.equal(r({ duracaoMin: "3" }).success, false);
  assert.equal(r({ duracaoMin: "7" }).success, false);
  assert.equal(r({ duracaoMin: "725" }).success, false);
  assert.equal(r({ duracaoMin: "5" }).data?.duracaoMin, 5);
  assert.equal(r({ duracaoMin: "720" }).data?.duracaoMin, 720);
});

test("serviço: categoria de outro tenant é recusada; novo entra no fim", async () => {
  const [catA] = await db.insert(categorias).values({ tenantId: A, nome: "SvA" }).returning();
  const [catB] = await db.insert(categorias).values({ tenantId: B, nome: "SvB" }).returning();
  const ruim = await c.criarServico(A, sv({ categoriaId: catB.id }));
  assert.ok("erro" in ruim && ruim.campos?.categoriaId);
  assert.ok("ok" in (await c.criarServico(A, sv({ nome: "Um", categoriaId: catA.id }))));
  assert.ok("ok" in (await c.criarServico(A, sv({ nome: "Dois", categoriaId: catA.id }))));
  assert.deepEqual((await lista(A, catA.id)).map((s) => [s.nome, s.ordem]), [["Um", 0], ["Dois", 1]]);
});

test("serviço: id ou categoria que não é uuid responde erro sem lançar", async () => {
  assert.deepEqual(await c.apagarServico(A, "xx"), { erro: "Não encontrado." });
  assert.deepEqual(await c.ativarServico(A, "xx", true), { erro: "Não encontrado." });
  assert.deepEqual(await c.salvarServico(A, "xx", sv({})), { erro: "Não encontrado." });
  const r = await c.criarServico(A, sv({ categoriaId: "nao-uuid" }));
  assert.ok("erro" in r && r.campos?.categoriaId);
});

test("serviço: mudar de categoria vai para o fim da nova; outro tenant não altera nada", async () => {
  const [x] = await db.insert(categorias).values({ tenantId: A, nome: "SvX" }).returning();
  const [y] = await db.insert(categorias).values({ tenantId: A, nome: "SvY" }).returning();
  await c.criarServico(A, sv({ nome: "X1", categoriaId: x.id }));
  await c.criarServico(A, sv({ nome: "Y1", categoriaId: y.id }));
  await c.criarServico(A, sv({ nome: "Y2", categoriaId: y.id }));
  const [x1] = await lista(A, x.id);
  assert.ok("ok" in (await c.salvarServico(A, x1.id, sv({ nome: "X1", categoriaId: y.id }))));
  assert.deepEqual((await lista(A, y.id)).map((s) => s.nome), ["Y1", "Y2", "X1"]);
  // sem trocar de categoria mantém a posição
  const [y1] = await lista(A, y.id);
  await c.salvarServico(A, y1.id, sv({ nome: "Y1b", categoriaId: y.id }));
  assert.deepEqual((await lista(A, y.id)).map((s) => s.nome), ["Y1b", "Y2", "X1"]);
  // mover
  assert.equal(await c.moverItem(A, "servicos", y1.id, "baixo"), true);
  assert.deepEqual((await lista(A, y.id)).map((s) => s.nome), ["Y2", "Y1b", "X1"]);

  // tenant B tentando mexer em serviço de A
  assert.ok("erro" in (await c.salvarServico(B, y1.id, sv({ nome: "Hack" }))));
  assert.ok("erro" in (await c.ativarServico(B, y1.id, false)));
  assert.ok("erro" in (await c.apagarServico(B, y1.id)));
  const [depois] = await db.select().from(servicos).where(eq(servicos.id, y1.id));
  assert.equal(depois.nome, "Y1b");
  assert.equal(depois.ativo, true);
});

test("serviço: ativar/desativar e apagar", async () => {
  await c.criarServico(A, sv({ nome: "Temp" }));
  const [s] = (await db.select().from(servicos).where(eq(servicos.nome, "Temp")));
  await c.ativarServico(A, s.id, false);
  assert.equal((await db.select().from(servicos).where(eq(servicos.id, s.id)))[0].ativo, false);
  assert.deepEqual(await c.apagarServico(A, s.id), { ok: true });
  assert.equal((await db.select().from(servicos).where(eq(servicos.id, s.id))).length, 0);
});

test("foto: não imagem e acima de 2 MB são recusadas no servidor; falha de upload salva sem foto", async () => {
  const grande = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "a.jpg", { type: "image/jpeg" });
  const pdf = new File(["x"], "a.pdf", { type: "application/pdf" });
  const gif = new File(["x"], "a.gif", { type: "image/gif" });
  for (const f of [grande, pdf, gif]) {
    const r = await c.criarServico(A, { ...sv({ nome: "ComFoto" }), foto: f });
    assert.ok("erro" in r && r.campos?.foto);
  }
  assert.equal((await db.select().from(servicos).where(eq(servicos.nome, "ComFoto"))).length, 0);
  // arquivo válido, mas sem Blob configurado: salva sem foto e avisa
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_DEV_READ_WRITE_TOKEN;
  const ok = new File(["x"], "a.png", { type: "image/png" });
  const r = await c.criarServico(A, { ...sv({ nome: "SemBlob" }), foto: ok });
  assert.deepEqual(r, { ok: true, aviso: "O serviço foi salvo sem a foto." });
  assert.equal((await db.select().from(servicos).where(eq(servicos.nome, "SemBlob")))[0].fotoUrl, null);
});

test("007 r4/r7: salvar sem o campo duração (tipo Produtos) mantém a duração gravada", async () => {
  const [t] = await db.insert(tenants).values({ slug: "doces-duracao", nome: "Doces", tipo: "produtos" }).returning();
  assert.ok("ok" in (await c.criarServico(t.id, sv({ nome: "Brigadeiro", duracaoMin: "30" }))));
  const [item] = await db.select().from(servicos).where(eq(servicos.tenantId, t.id));
  const semDuracao: Record<string, string> = { nome: "Brigadeiro gourmet", preco: "3,50" };
  assert.ok("ok" in (await c.salvarServico(t.id, item.id, semDuracao)));
  const [depois] = await db.select().from(servicos).where(eq(servicos.id, item.id));
  assert.equal(depois.nome, "Brigadeiro gourmet");
  assert.equal(depois.duracaoMin, 30);
  // Com o campo (tipo Serviços), vazio continua apagando a duração, como antes.
  await db.update(tenants).set({ tipo: "servicos" }).where(eq(tenants.id, t.id));
  assert.ok("ok" in (await c.salvarServico(t.id, item.id, { ...semDuracao, duracaoMin: "" })));
  const [limpo] = await db.select().from(servicos).where(eq(servicos.id, item.id));
  assert.equal(limpo.duracaoMin, null);
});

test("007: em Produtos a duração fica guardada mesmo se o formulário mandar vazio", async () => {
  const [t] = await db.insert(tenants).values({ slug: "doces-duracao-2", nome: "Doces", tipo: "produtos" }).returning();
  const [item] = await db.insert(servicos).values({ tenantId: t.id, nome: "Bolo", duracaoMin: 45 }).returning();
  assert.ok("ok" in (await c.salvarServico(t.id, item.id, { nome: "Bolo", preco: "10", duracaoMin: "" })));
  const [depois] = await db.select().from(servicos).where(eq(servicos.id, item.id));
  assert.equal(depois.duracaoMin, 45);
});
