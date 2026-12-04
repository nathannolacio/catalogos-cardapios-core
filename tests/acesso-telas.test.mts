import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";
process.env.BETTER_AUTH_URL = "http://localhost:3000";

const { db } = await import("../src/db");
const { user, verification } = await import("../src/db/schema");
const { migrate } = await import("drizzle-orm/pglite/migrator");
const { emailDoTokenDeRedefinicao } = await import("../src/lib/redefinicao");
const { validarSenha } = await import("../src/lib/acesso");
const { iniciais } = await import("../src/components/painel/iniciais");

before(async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
});

test("token de redefinição: válido devolve o e-mail; expirado, inexistente ou vazio devolvem null", async () => {
  await db.insert(user).values({ id: "u1", name: "Ana", email: "ana@ex.com", emailVerified: false });
  const agora = Date.now();
  await db.insert(verification).values([
    { id: "v1", identifier: "reset-password:bom", value: "u1", expiresAt: new Date(agora + 3600_000) },
    { id: "v2", identifier: "reset-password:velho", value: "u1", expiresAt: new Date(agora - 1000) },
  ]);
  assert.equal(await emailDoTokenDeRedefinicao("bom"), "ana@ex.com");
  assert.equal(await emailDoTokenDeRedefinicao("velho"), null);
  assert.equal(await emailDoTokenDeRedefinicao("nao-existe"), null);
  assert.equal(await emailDoTokenDeRedefinicao(""), null);
});

test("senha curta ou igual ao e-mail é recusada", () => {
  assert.ok(validarSenha("curta", "a@ex.com"));
  assert.ok(validarSenha("ANA@EX.COM", "ana@ex.com"));
  assert.equal(validarSenha("uma-senha-boa", "ana@ex.com"), null);
});

test("iniciais roda no servidor (bug #57)", () => {
  assert.equal(iniciais("Studio Ana"), "SA");
  assert.equal(iniciais("  "), "?");
});
