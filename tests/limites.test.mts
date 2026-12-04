import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.BETTER_AUTH_SECRET = "segredo-de-teste-com-mais-de-32-caracteres!!";

const { db } = await import("../src/db");
const schema = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { eq, like } = await import("drizzle-orm");
const L = await import("../src/lib/limites");
const { auth } = await import("../src/lib/auth");

before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
});

test("funções puras de limite", () => {
  assert.equal(L.loginBloqueado(4), false);
  assert.equal(L.loginBloqueado(5), true);
  assert.equal(L.redefinicaoBloqueada(2), false);
  assert.equal(L.redefinicaoBloqueada(3), true);
  assert.equal(L.normalizarEmail("  Ana@X.COM "), "ana@x.com");
});

test("falhas com maiúsculas/espaços contam como o mesmo e-mail", async () => {
  await L.registrarFalhaDeLogin(" Z@Exemplo.com");
  await L.registrarFalhaDeLogin("z@exemplo.COM ");
  assert.equal(await L.contarFalhasDeLogin("z@exemplo.com"), 2);
  assert.equal(await L.contarFalhasDeLogin("z@exemplo.com", new Date(Date.now() + 16 * 60_000)), 0);
});

async function criarUsuario(email: string, senha = "senha-correta-1") {
  const ctx = await auth.$context;
  const [u] = await db
    .insert(schema.user)
    .values({ id: crypto.randomUUID(), email, name: "Teste", emailVerified: true })
    .returning();
  await ctx.internalAdapter.createAccount({
    userId: u.id,
    providerId: "credential",
    accountId: u.id,
    password: await ctx.password.hash(senha),
  });
  return u;
}

test("6ª senha errada em 15 min recebe 429 com a mensagem", async () => {
  await criarUsuario("login@exemplo.com");
  for (let i = 0; i < 5; i++) {
    await assert.rejects(auth.api.signInEmail({ body: { email: "Login@Exemplo.com ", password: "errada-123" } }));
  }
  await assert.rejects(
    auth.api.signInEmail({ body: { email: "login@exemplo.com", password: "senha-correta-1" } }),
    (e: { statusCode?: number; message?: string }) =>
      e.statusCode === 429 && /Muitas tentativas. Tente de novo em 15 minutos/.test(e.message ?? ""),
  );
});

test("login grava ultimo_acesso_em", async () => {
  const u = await criarUsuario("acesso@exemplo.com");
  await auth.api.signInEmail({ body: { email: "acesso@exemplo.com", password: "senha-correta-1" } });
  const [r] = await db.select().from(schema.user).where(eq(schema.user.id, u.id));
  assert.ok(r.ultimoAcessoEm);
});

test("redefinição: só o último token vale, 4º pedido não envia, sessões são revogadas", async () => {
  const u = await criarUsuario("redef@exemplo.com");
  await auth.api.signInEmail({ body: { email: "redef@exemplo.com", password: "senha-correta-1" } });
  const tokens = () => db.select().from(schema.verification).where(like(schema.verification.identifier, "reset-password:%"));

  await auth.api.requestPasswordReset({ body: { email: "redef@exemplo.com" } });
  await auth.api.requestPasswordReset({ body: { email: "redef@exemplo.com" } });
  const ts = (await tokens()).filter((t) => t.value === u.id);
  assert.equal(ts.length, 1);
  await auth.api.requestPasswordReset({ body: { email: "redef@exemplo.com" } });
  const r4 = await auth.api.requestPasswordReset({ body: { email: "redef@exemplo.com" } });
  assert.equal(r4.status, true);
  assert.equal(await L.contarEnvios("redef@exemplo.com", "redefinir", 3600_000), 3);

  const token = (await tokens()).find((t) => t.value === u.id)!.identifier.replace("reset-password:", "");
  await auth.api.resetPassword({ body: { newPassword: "nova-senha-123", token } });
  const sessoes = await db.select().from(schema.session).where(eq(schema.session.userId, u.id));
  assert.equal(sessoes.length, 0);
});

test("convite por recuperação (sem senha): 4º pedido em 1h não envia convite e conta nos envios", async () => {
  const [u] = await db
    .insert(schema.user)
    .values({ id: crypto.randomUUID(), email: "semsenha@exemplo.com", name: "Sem senha", emailVerified: true })
    .returning();
  for (let i = 0; i < 4; i++) await auth.api.requestPasswordReset({ body: { email: "semsenha@exemplo.com" } });
  assert.equal(await L.contarEnvios("semsenha@exemplo.com", "redefinir", 3600_000), 3);
  const tokens = await db.select().from(schema.verification).where(like(schema.verification.identifier, "reset-password:%"));
  assert.equal(tokens.filter((t) => t.value === u.id).length, 3);
});
