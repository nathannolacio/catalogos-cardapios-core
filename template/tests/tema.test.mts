import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const raiz = join(import.meta.dirname, "..", "src");

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : [p];
  });
}

test("nenhuma cor hex fora de tema.css", () => {
  const achados = arquivos(raiz)
    .filter((p) => !p.endsWith("tema.css"))
    .filter((p) => /#[0-9a-fA-F]{3,8}\b/.test(readFileSync(p, "utf8")));
  assert.deepEqual(achados, []);
});
