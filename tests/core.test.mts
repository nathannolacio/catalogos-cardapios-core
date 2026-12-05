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
  const ok = sol.solicitacaoInput.safeParse({ cliente: "x", servicoId: "3f1c1c1e-6d0b-4a53-9a55-0a1d6c1b2f11", nome: "Ana", telefone: "(11) 98888-7777", concordo: true });
  assert.ok(ok.success);
  assert.equal(ok.data.telefone, "11988887777");
  assert.equal(sol.solicitacaoInput.safeParse({ cliente: "x", nome: "Ana", telefone: "11988887777" }).success, false);
  assert.equal(sol.solicitacaoInput.safeParse({ cliente: "x", nome: "Ana", telefone: "123", concordo: true }).success, false);
});

let servicoTeste = "";

test("cria solicitações com códigos únicos e aplica o limite por IP", async () => {
  const { servicos } = await import("../src/db/schema");
  const [t] = await db.insert(tenants).values({ slug: "teste", nome: "Teste", whatsapp: "5511900000000" }).returning();
  const [sv] = await db.insert(servicos).values({ tenantId: t.id, nome: "Corte" }).returning();
  servicoTeste = sv.id;
  const input = { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true as const, servicoId: servicoTeste };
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
  assert.equal((r as { motivo: string }).motivo, "servico_indisponivel");
  const cat = await montarCatalogo(outra!);
  assert.ok(!cat.semCategoria.some((x) => x.nome === "X"));
});

test("grava a origem do aceite (padrão marcado)", async () => {
  const t = (await buscarTenant("teste"))!;
  const base = { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true as const, servicoId: servicoTeste };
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

const dados = { cliente: "teste", nome: "Ana", telefone: "11988887777", concordo: true as const };

test("servicoId é obrigatório e mensagens de validação seguem a spec", () => {
  const r = sol.solicitacaoInput.safeParse(dados);
  assert.ok(!r.success);
  assert.ok(r.error.issues.some((i) => i.path[0] === "servicoId"));
  const sid = "3f1c1c1e-6d0b-4a53-9a55-0a1d6c1b2f11";
  const msg = (o: object) => {
    const x = sol.solicitacaoInput.safeParse({ ...dados, servicoId: sid, ...o });
    return x.success ? null : x.error.issues[0].message;
  };
  assert.equal(msg({ nome: "" }), "Informe seu nome");
  assert.equal(msg({ telefone: "123" }), "Informe o celular com DDD.");
  assert.equal(msg({ observacao: "x".repeat(301) }), "Use até 300 caracteres.");
});

test("serviço inativo ou de categoria inativa é recusado", async () => {
  const { servicos, categorias } = await import("../src/db/schema");
  const t = (await buscarTenant("teste"))!;
  const [inativo] = await db.insert(servicos).values({ tenantId: t.id, nome: "Off", ativo: false }).returning();
  const [cat] = await db.insert(categorias).values({ tenantId: t.id, nome: "Cat", ativo: false }).returning();
  const [emCat] = await db.insert(servicos).values({ tenantId: t.id, nome: "Em cat", categoriaId: cat.id }).returning();
  for (const s of [inativo, emCat]) {
    const r = await sol.criarSolicitacao(t, { ...dados, servicoId: s.id }, "ip6");
    assert.equal((r as { motivo?: string }).motivo, "servico_indisponivel");
    assert.equal((r as { erro?: string }).erro, "Este serviço não está mais disponível.");
  }
});

test("mensagem: 2 linhas sem observação, 3ª linha Obs. com observação", () => {
  const t = { whatsapp: "5511900000000" } as Parameters<typeof sol.mensagemWhatsapp>[0];
  assert.equal(
    sol.mensagemWhatsapp(t, "A12", "Ana", "Corte").texto,
    "Olá! Sou Ana e quero agendar: Corte\nCódigo da solicitação: #A12",
  );
  assert.equal(
    sol.mensagemWhatsapp(t, "A12", "Ana", "Corte", "prefiro sábado").texto,
    "Olá! Sou Ana e quero agendar: Corte\nCódigo da solicitação: #A12\nObs.: prefiro sábado",
  );
});

test("POST: mesma chave cria um pedido só e não conta no limite; erros com motivo", async () => {
  const { solicitacoes } = await import("../src/db/schema");
  const { eq } = await import("drizzle-orm");
  const { POST } = await import("../src/app/api/solicitacoes/route");
  const [t] = await db.insert(tenants).values({ slug: "idem", nome: "Idem", whatsapp: "5511900000001" }).returning();
  const { servicos } = await import("../src/db/schema");
  const [sv] = await db.insert(servicos).values({ tenantId: t.id, nome: "Corte" }).returning();
  const chamar = (o: object, ip = "9.9.9.9") =>
    POST(
      new Request("http://x/api/solicitacoes", {
        method: "POST",
        headers: { "x-forwarded-for": ip },
        body: JSON.stringify({ ...dados, cliente: "idem", servicoId: sv.id, ...o }),
      }),
    );
  const chave = "4f1c1c1e-6d0b-4a53-9a55-0a1d6c1b2f22";
  const a = await chamar({ chave, observacao: "sábado" });
  const b = await chamar({ chave, observacao: "sábado" });
  assert.equal(a.status, 201);
  assert.equal(b.status, 200);
  const ja = await a.json();
  assert.deepEqual(await b.json(), ja);
  assert.match(ja.whatsapp.texto, /\nObs\.: sábado$/);
  assert.equal((await db.select().from(solicitacoes).where(eq(solicitacoes.tenantId, t.id))).length, 1);

  // Limite: 5 por negócio; a repetição da chave continua passando depois.
  for (let i = 0; i < 4; i++) assert.equal((await chamar({})).status, 201);
  const l = await chamar({});
  assert.equal(l.status, 429);
  assert.equal((await l.json()).motivo, "limite");
  assert.equal((await chamar({ chave })).status, 200);

  const v = await chamar({ nome: "" }, "8.8.8.8");
  assert.equal(v.status, 422);
  assert.equal((await v.json()).motivo, "validacao");
  const n = await chamar({ cliente: "nao-existe" }, "8.8.8.8");
  assert.equal(n.status, 404);
  assert.equal((await n.json()).motivo, "nao_encontrado");
  const ind = await chamar({ servicoId: "5f1c1c1e-6d0b-4a53-9a55-0a1d6c1b2f33" }, "8.8.8.8");
  assert.equal(ind.status, 409);
  assert.equal((await ind.json()).motivo, "servico_indisponivel");

  await db.update(tenants).set({ whatsapp: null }).where(eq(tenants.id, t.id));
  const sw = await chamar({}, "7.7.7.7");
  assert.equal(sw.status, 409);
  assert.equal((await sw.json()).motivo, "sem_whatsapp");
  await db.update(tenants).set({ whatsapp: "5511900000001", status: "suspenso" }).where(eq(tenants.id, t.id));
  const su = await chamar({}, "7.7.7.7");
  assert.equal(su.status, 403);
  assert.deepEqual(await su.json(), { erro: "Este catálogo está temporariamente indisponível.", motivo: "suspenso" });
});

test("limite global: o 16º pedido por rede é recusado", async () => {
  const { servicos } = await import("../src/db/schema");
  const vals = [];
  for (let i = 0; i < 3; i++) {
    const [t] = await db.insert(tenants).values({ slug: `rede${i}`, nome: `R${i}` }).returning();
    const [s] = await db.insert(servicos).values({ tenantId: t.id, nome: "S" }).returning();
    vals.push({ t, s });
  }
  for (let i = 0; i < 15; i++) {
    const { t, s } = vals[i % 3];
    await sol.criarSolicitacao(t, { ...dados, servicoId: s.id }, "ip-rede");
  }
  assert.equal(await sol.excedeuLimite(vals[0].t.id, "ip-rede"), true);
  assert.equal(await sol.excedeuLimite(vals[0].t.id, "outra-rede"), false);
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

test("catálogo omite categorias vazias e inativas, respeitando a ordem", async () => {
  const { categorias, servicos } = await import("../src/db/schema");
  const { statusPublico } = await import("../src/lib/tenant");
  const [t] = await db.insert(tenants).values({ slug: "cat", nome: "Cat", status: "ativo" }).returning();
  const [b] = await db.insert(categorias).values({ tenantId: t.id, nome: "B", ordem: 2 }).returning();
  const [a] = await db.insert(categorias).values({ tenantId: t.id, nome: "A", ordem: 1 }).returning();
  const [vazia] = await db.insert(categorias).values({ tenantId: t.id, nome: "Vazia", ordem: 0 }).returning();
  const [inativa] = await db.insert(categorias).values({ tenantId: t.id, nome: "Inativa", ordem: 0, ativo: false }).returning();
  const [soInativo] = await db.insert(categorias).values({ tenantId: t.id, nome: "SoInativo", ordem: 0 }).returning();
  await db.insert(servicos).values([
    { tenantId: t.id, nome: "sb", categoriaId: b.id },
    { tenantId: t.id, nome: "sa", categoriaId: a.id },
    { tenantId: t.id, nome: "si", categoriaId: inativa.id },
    { tenantId: t.id, nome: "off", categoriaId: soInativo.id, ativo: false },
  ]);
  void vazia;
  const cat = await montarCatalogo(t);
  assert.deepEqual(cat.categorias.map((c) => c.nome), ["A", "B"]);
  assert.equal(cat.semCategoria.length, 0);
  assert.equal(cat.noindex, false);
  assert.equal(statusPublico({ ...t, status: "previa" }).noindex, true);
  const susp = statusPublico({ ...t, status: "suspenso" });
  assert.equal(susp.disponivel, false);
  for (const k of ["negocio", "categorias", "semCategoria"]) assert.ok(!(k in susp));
});

test("CACHE_PUBLICO segue o ADR-003", async () => {
  const { CACHE_PUBLICO } = await import("../src/lib/http");
  assert.equal(CACHE_PUBLICO, "public, s-maxage=30, stale-while-revalidate=30, stale-if-error=604800");
});

test("007: tipo do catálogo (atuais = serviços, troca só em prévia, API devolve o tipo)", async () => {
  const { trocarTipo, lerTipo, MSG_TIPO_TRAVADO, MSG_ESCOLHA_TIPO } = await import("../src/lib/tipo-catalogo");
  const { eq } = await import("drizzle-orm");
  assert.equal(lerTipo(""), undefined);
  assert.equal(lerTipo("produtos"), "produtos");
  const [t] = await db.insert(tenants).values({ slug: "doces-tipo", nome: "Doces" }).returning();
  assert.equal(t.tipo, "servicos");
  assert.deepEqual(await trocarTipo(t.id, ""), { erro: MSG_ESCOLHA_TIPO });
  assert.deepEqual(await trocarTipo(t.id, "produtos"), { ok: true });
  const atual = (await buscarTenant("doces-tipo"))!;
  assert.equal(atual.tipo, "produtos");
  assert.equal((await montarCatalogo(atual)).tipo, "produtos");
  await db.update(tenants).set({ status: "ativo" }).where(eq(tenants.id, t.id));
  assert.deepEqual(await trocarTipo(t.id, "servicos"), { erro: MSG_TIPO_TRAVADO });
  assert.equal((await buscarTenant("doces-tipo"))!.tipo, "produtos");
});

test("007: mensagem do WhatsApp e duração na API conforme o tipo", async () => {
  const { servicos } = await import("../src/db/schema");
  const p = { whatsapp: "5511900000000", tipo: "produtos" } as Parameters<typeof sol.mensagemWhatsapp>[0];
  assert.equal(sol.mensagemWhatsapp(p, "B34", "Bia", "Caixa de brigadeiros").texto, "Olá! Sou Bia e quero pedir: Caixa de brigadeiros\nCódigo do pedido: #B34");
  const [t] = await db.insert(tenants).values({ slug: "doces-api", nome: "Doces", tipo: "produtos" }).returning();
  await db.insert(servicos).values({ tenantId: t.id, nome: "Bolo", duracaoMin: 60 });
  const cat = await montarCatalogo(t);
  assert.equal(cat.semCategoria[0].duracaoMin, null);
});
