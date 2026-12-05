import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// O template é copiado para repositórios de clientes, então esta conferência fica no core.
test("a busca do core é a mesma do template", () => {
  const core = readFileSync(new URL("../src/lib/busca.ts", import.meta.url), "utf8");
  const tpl = readFileSync(new URL("../template/src/lib/busca.ts", import.meta.url), "utf8");
  assert.equal(core, tpl);
});
