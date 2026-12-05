import { test } from "node:test";
import assert from "node:assert/strict";
const { mensagemDeErro, MSG_SLUG_REPETIDO, MSG_ERRO_GENERICO } = await import("../src/lib/erro-banco");

const sql = 'Failed query: insert into "tenants" (...) params: qa107-a,QA107 Dup,start';
const embrulhado = (cause: unknown) => Object.assign(new Error(sql), { cause });

test("unicidade embrulhada pelo Drizzle (code 23505 em cause) vira a mensagem do slug", () => {
  const m = mensagemDeErro(embrulhado(Object.assign(new Error("x"), { code: "23505" })));
  assert.equal(m, MSG_SLUG_REPETIDO);
});

test("unicidade embrulhada só com texto na cause", () => {
  const m = mensagemDeErro(embrulhado(new Error('duplicate key value violates unique constraint "tenants_slug_unique"')));
  assert.equal(m, MSG_SLUG_REPETIDO);
});

test("erro de banco desconhecido não vaza SQL", () => {
  const orig = console.error;
  console.error = () => {};
  try {
    const m = mensagemDeErro(embrulhado(new Error("connection refused")));
    assert.equal(m, MSG_ERRO_GENERICO);
    assert.ok(!/Failed query|insert into/i.test(m));
    assert.equal(mensagemDeErro(new Error(sql)), MSG_ERRO_GENERICO);
    assert.equal(mensagemDeErro("qualquer coisa"), MSG_ERRO_GENERICO);
  } finally {
    console.error = orig;
  }
});

test("erro de validação nosso mantém a mensagem", () => {
  assert.equal(mensagemDeErro(new Error("Plano inválido")), "Plano inválido");
});
