import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.RESEND_API_KEY = "k";
process.env.EMAIL_REMETENTE = "x <x@ex.com>";

// Só o hash do token fica no banco: o token em claro é lido do e-mail enviado (fetch simulado).
const enviados: { para: string; texto: string }[] = [];
globalThis.fetch = (async (_url: string, init: RequestInit) => {
  const b = JSON.parse(init.body as string);
  enviados.push({ para: b.to[0], texto: b.text });
  return new Response("{}", { status: 200 });
}) as typeof fetch;
const tokenPara = (email: string) => {
  const e = [...enviados].reverse().find((m) => m.para === email);
  return e!.texto.match(/\/painel\/convite\/([\w-]+)/)![1];
};
const tokenDe = (c: { email: string }) => tokenPara(c.email);

const { db } = await import("../src/db");
const { tenants, user, account, convites, solicitacoes } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { eq, and } = await import("drizzle-orm");
const a = await import("../src/lib/acesso");

before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
});

let n = 0;
async function novo(email: string | null = `c${++n}@ex.com`, extra: Record<string, unknown> = {}) {
  const [t] = await db.insert(tenants).values({ slug: `t${++n}`, nome: `Negócio ${n}`, email, ...extra }).returning();
  return t;
}
const pedido = (tenantId: string, createdAt: Date) =>
  db.insert(solicitacoes).values({
    tenantId, codigo: `A${String(++n).padStart(3, "0")}`, nome: "x", telefone: "11999999999", consentimentoEm: new Date(), createdAt,
  });
const conv = (tenantId: string) => db.select().from(convites).where(eq(convites.tenantId, tenantId));
const ontem = () => new Date(Date.now() - 86_400_000);

test("publicar apaga só pedidos desde previa_desde e ativa", async () => {
  const t = await novo(null, { previaDesde: new Date() });
  await db.update(tenants).set({ email: "p1@ex.com", previaDesde: new Date(Date.now() - 3600_000) }).where(eq(tenants.id, t.id));
  await pedido(t.id, new Date(Date.now() - 7200_000)); // antes da prévia: fica
  await pedido(t.id, new Date());
  const r = await a.publicar(t.id);
  assert.ok("ok" in r);
  const [t2] = await db.select().from(tenants).where(eq(tenants.id, t.id));
  assert.equal(t2.status, "ativo");
  assert.equal((await db.select().from(solicitacoes).where(eq(solicitacoes.tenantId, t.id))).length, 1);
  const [u] = await db.select().from(user).where(eq(user.tenantId, t.id));
  assert.equal(u.role, "cliente");
  assert.equal((await conv(t.id)).length, 1);
});

test("sem e-mail ou e-mail de outra conta, nada muda", async () => {
  const sem = await novo(null);
  await pedido(sem.id, new Date());
  assert.ok("erro" in (await a.publicar(sem.id)));
  assert.equal((await db.select().from(tenants).where(eq(tenants.id, sem.id)))[0].status, "previa");
  assert.equal((await db.select().from(solicitacoes).where(eq(solicitacoes.tenantId, sem.id))).length, 1);

  await db.insert(user).values({ id: "adm", name: "Adm", email: "adm@ex.com", role: "admin" });
  const t = await novo("ADM@ex.com ");
  const r = await a.publicar(t.id);
  assert.deepEqual(r, { erro: a.ERRO_EMAIL_EM_USO });
  assert.equal((await db.select().from(tenants).where(eq(tenants.id, t.id)))[0].status, "previa");
  assert.equal((await db.select().from(user).where(eq(user.tenantId, t.id))).length, 0);
  assert.equal((await conv(t.id)).length, 0);
  assert.equal((await a.situacaoDoAcesso(sem)).situacao, "sem_email");
});

test("convite: uma vez, reenviar invalida, copiar não invalida, corrida", async () => {
  const t = await novo();
  await a.publicar(t.id);
  const [c1] = await conv(t.id);
  assert.ok(Math.abs(c1.expiraEm.getTime() - Date.now() - 7 * 86_400_000) < 5000);
  assert.equal((await a.situacaoDoAcesso(t)).situacao, "convite_enviado");
  const tk1 = tokenDe(c1);
  assert.notEqual(c1.tokenHash, tk1); // o banco não guarda o token
  assert.equal(c1.tokenHash, a.hashToken(tk1));
  assert.ok(await a.validarConvite(tk1));

  await a.reenviarConvite(t.id);
  assert.equal(await a.validarConvite(tk1), null);
  const c2 = (await conv(t.id)).find((c) => !c.invalidadoEm)!;
  const tk2 = tokenDe(c2);
  assert.ok(await a.validarConvite(tk2));

  // copiar o link gera um convite novo (o token antigo não é recuperável) e invalida o anterior
  const l1 = await a.linkDoConvite(t.id);
  assert.match(l1!, /^http:\/\/localhost:3000\/painel\/convite\/[\w-]+$/);
  const tk3 = l1!.split("/").pop()!;
  assert.equal(await a.validarConvite(tk2), null);
  assert.ok(await a.validarConvite(tk3));

  assert.ok("erro" in (await a.usarConvite(tk3, "curta")));
  assert.ok("erro" in (await a.usarConvite(tk3, t.email!)));
  const rs = await Promise.all([a.usarConvite(tk3, "senha-boa-1"), a.usarConvite(tk3, "senha-boa-2")]);
  assert.equal(rs.filter((r) => "ok" in r).length, 1);
  const [u] = await db.select().from(user).where(eq(user.tenantId, t.id));
  const contas = await db.select().from(account).where(and(eq(account.userId, u.id), eq(account.providerId, "credential")));
  assert.equal(contas.length, 1);
  assert.equal((await a.situacaoDoAcesso(t)).situacao, "ativo");
  assert.ok("erro" in (await a.usarConvite(tk3, "outra-senha-3")));
});

test("convite expirado", async () => {
  const t = await novo();
  await a.publicar(t.id);
  const [c] = await conv(t.id);
  await db.update(convites).set({ expiraEm: ontem() }).where(eq(convites.id, c.id));
  assert.equal(await a.validarConvite(tokenDe(c)), null);
  assert.equal(await a.linkDoConvite(t.id), null);
  assert.equal((await a.situacaoDoAcesso(t)).situacao, "convite_expirado");
});

test("republicar: com senha não manda convite; sem senha manda novo", async () => {
  const t = await novo();
  await a.publicar(t.id);
  await a.mudarStatus(t.id, "previa");
  const [t2] = await db.select().from(tenants).where(eq(tenants.id, t.id));
  assert.equal(t2.status, "previa");
  assert.ok(t2.previaDesde.getTime() > Date.now() - 5000);
  const antigo = (await conv(t.id))[0];
  const r = await a.publicar(t.id);
  assert.ok("ok" in r);
  const todos = await conv(t.id);
  assert.equal(todos.length, 2);
  assert.ok(todos.find((c) => c.id === antigo.id)!.invalidadoEm);

  const s = await novo();
  await a.publicar(s.id);
  const [c] = await conv(s.id);
  await a.usarConvite(tokenDe(c), "senha-boa-1");
  await a.mudarStatus(s.id, "previa");
  const r2 = await a.publicar(s.id);
  assert.deepEqual(r2, { ok: true, enviado: null });
  assert.equal((await conv(s.id)).length, 1);
});

test("troca de e-mail antes da senha: atualiza, invalida e manda novo", async () => {
  const t = await novo();
  await a.publicar(t.id);
  const [c1] = await conv(t.id);
  const tk1 = tokenDe(c1);
  assert.deepEqual(await a.trocarEmail(t.id, " Novo1@Ex.com "), { ok: true });
  assert.equal(await a.validarConvite(tk1), null);
  const c2 = (await conv(t.id)).find((c) => !c.invalidadoEm)!;
  assert.equal(c2.email, "novo1@ex.com");
  assert.equal((await db.select().from(tenants).where(eq(tenants.id, t.id)))[0].email, "novo1@ex.com");
  assert.equal((await db.select().from(user).where(eq(user.tenantId, t.id)))[0].email, "novo1@ex.com");
});

test("troca de e-mail depois da senha: mantém senha e avisa o antigo; recusa e-mail de outra conta", async () => {
  const t = await novo();
  await a.publicar(t.id);
  await a.usarConvite(tokenDe((await conv(t.id))[0]), "senha-boa-1");
  const outro = await novo();
  await a.publicar(outro.id);
  assert.deepEqual(await a.trocarEmail(t.id, outro.email!), { erro: a.ERRO_EMAIL_EM_USO });

  const antes = enviados.length;
  assert.deepEqual(await a.trocarEmail(t.id, "novo2@ex.com"), { ok: true });
  assert.ok(enviados.slice(antes).some((m) => m.para === t.email));
  assert.equal((await conv(t.id)).length, 1);
  assert.equal((await db.select().from(user).where(eq(user.tenantId, t.id)))[0].email, "novo2@ex.com");
  assert.equal((await a.situacaoDoAcesso({ id: t.id, email: "novo2@ex.com" })).situacao, "ativo");
});

test("falha no envio não desfaz a publicação e aparece na situação", async () => {
  const orig = globalThis.fetch;
  const origErr = console.error;
  globalThis.fetch = (async () => new Response("{}", { status: 500 })) as typeof fetch;
  console.error = () => {};
  try {
    const t = await novo();
    const r = await a.publicar(t.id);
    assert.deepEqual(r, { ok: true, enviado: false });
    assert.equal((await db.select().from(tenants).where(eq(tenants.id, t.id)))[0].status, "ativo");
    assert.equal((await a.situacaoDoAcesso(t)).situacao, "falha_envio");
    globalThis.fetch = (async () => new Response("{}", { status: 200 })) as typeof fetch;
    assert.deepEqual(await a.reenviarConvite(t.id), { ok: true, enviado: true });
    const s = await a.situacaoDoAcesso(t);
    assert.equal(s.situacao, "convite_enviado");
    assert.ok(s.conviteEnviadoEm && s.conviteValidoAte);
  } finally {
    globalThis.fetch = orig;
    console.error = origErr;
  }
});

test("resumoPublicacao conta serviços, categorias e pedidos da prévia", async () => {
  const t = await novo();
  await pedido(t.id, new Date());
  const r = await a.resumoPublicacao(t.id);
  assert.deepEqual(r, { servicos: 0, categorias: 0, pedidos: 1, email: t.email });
});

test("enviarConvitePorRecuperacao só para quem nunca criou a senha", async () => {
  const t = await novo();
  await a.publicar(t.id);
  const [u] = await db.select().from(user).where(eq(user.tenantId, t.id));
  assert.equal(await a.enviarConvitePorRecuperacao(u.id), true);
  assert.equal((await conv(t.id)).length, 2);
  await a.usarConvite(tokenDe((await conv(t.id)).find((c) => !c.invalidadoEm)!), "senha-boa-1");
  assert.equal(await a.enviarConvitePorRecuperacao(u.id), false);
});

test("transicaoPermitida: previa → ativo só pela publicação", () => {
  assert.equal(a.transicaoPermitida("previa", "ativo"), false);
  assert.equal(a.transicaoPermitida("previa", "suspenso"), false);
  assert.equal(a.transicaoPermitida("ativo", "suspenso"), true);
  assert.equal(a.transicaoPermitida("ativo", "previa"), true);
  assert.equal(a.transicaoPermitida("suspenso", "ativo"), true);
  assert.equal(a.transicaoPermitida("suspenso", "previa"), false);
});
