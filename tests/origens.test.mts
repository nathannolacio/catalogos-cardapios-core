import { test } from "node:test";
import assert from "node:assert/strict";

const { origensConfiaveis } = await import("../src/lib/origens");

test("preview confia no link do deploy e no link da branch", () => {
  assert.deepEqual(
    origensConfiaveis({ VERCEL_ENV: "preview", VERCEL_URL: "app-abc123.vercel.app", VERCEL_BRANCH_URL: "app-git-main.vercel.app" }),
    ["https://app-abc123.vercel.app", "https://app-git-main.vercel.app"],
  );
});

test("produção confia só no BETTER_AUTH_URL", () => {
  assert.deepEqual(
    origensConfiaveis({ VERCEL_ENV: "production", BETTER_AUTH_URL: "https://site.test/", VERCEL_URL: "x.vercel.app", VERCEL_BRANCH_URL: "y.vercel.app" }),
    ["https://site.test"],
  );
});

test("sem variáveis não confia em nada extra", () => {
  assert.deepEqual(origensConfiaveis({}), []);
});
