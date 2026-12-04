import { test } from "node:test";
import assert from "node:assert/strict";

const { decidirAcesso, MSG_SUSPENSA } = await import("../src/lib/cliente-regras");

const ok = { temSessao: true, role: "cliente", tenantId: "t1", tenantStatus: "ativo" as const, termosAceitos: true, escrita: false };

test("sem sessão vai para Entrar", () => {
  assert.deepEqual(decidirAcesso({ ...ok, temSessao: false }), { tipo: "redirecionar", para: "/painel/entrar" });
});
test("admin vai para /admin", () => {
  assert.deepEqual(decidirAcesso({ ...ok, role: "admin" }), { tipo: "redirecionar", para: "/admin" });
});
test("prévia vai para indisponível (antes dos termos)", () => {
  const d = decidirAcesso({ ...ok, tenantStatus: "previa", termosAceitos: false });
  assert.deepEqual(d, { tipo: "redirecionar", para: "/painel/indisponivel" });
});
test("sem termos vai para /painel/termos", () => {
  assert.deepEqual(decidirAcesso({ ...ok, termosAceitos: false }), { tipo: "redirecionar", para: "/painel/termos" });
});
test("cliente sem tenant não entra", () => {
  assert.deepEqual(decidirAcesso({ ...ok, tenantId: null, tenantStatus: null }), { tipo: "redirecionar", para: "/painel/indisponivel" });
});
test("ativa entra com escrita", () => {
  assert.deepEqual(decidirAcesso(ok), { tipo: "ok", somenteLeitura: false });
  assert.deepEqual(decidirAcesso({ ...ok, escrita: true }), { tipo: "ok", somenteLeitura: false });
});
test("suspensa entra só leitura e a escrita é recusada", () => {
  const s = { ...ok, tenantStatus: "suspenso" as const };
  assert.deepEqual(decidirAcesso(s), { tipo: "ok", somenteLeitura: true });
  assert.deepEqual(decidirAcesso({ ...s, escrita: true }), { tipo: "erro", mensagem: MSG_SUSPENSA });
});
