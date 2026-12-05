import { test } from "node:test";
import assert from "node:assert/strict";

const { interpretarTermos, lerTermos } = await import("../src/lib/termos");

test("termos: lê versão, vigência e ignora as notas internas", () => {
  const t = interpretarTermos(`---
versao: 2
vigente_desde: "2027-01-10"
status: aprovado
---

<!-- notas -->
## Notas internas
- não pode aparecer
<!-- /notas -->

# Termos de uso

Versão 2 · vigente desde 2027-01-10

## 1. Primeira

Texto com **negrito** no meio.

- item um
- item **dois**
`);
  assert.equal(t.versao, 2);
  assert.equal(t.vigenteDesde, "2027-01-10");
  assert.equal(t.status, "aprovado");
  assert.deepEqual(t.blocos.map((b) => b.tipo), ["secao", "paragrafo", "lista"]);
  assert.deepEqual(t.blocos[1], { tipo: "paragrafo", trechos: [
    { texto: "Texto com ", negrito: false }, { texto: "negrito", negrito: true }, { texto: " no meio.", negrito: false },
  ] });
  assert.ok(!JSON.stringify(t).includes("não pode aparecer"));
});

test("termos: sem versão no frontmatter é erro", () => {
  assert.throws(() => interpretarTermos("---\nstatus: x\n---\n# Termos de uso\n"));
});

test("termos: o arquivo do repositório tem versão e seções, sem as notas", () => {
  const t = lerTermos();
  assert.ok(t.versao >= 1);
  assert.ok(t.blocos.filter((b) => b.tipo === "secao").length >= 10);
  assert.ok(!JSON.stringify(t).includes("Notas para o Nathan"));
});

test("termos: lacunas trocadas pelo ambiente, sem valor continuam entre colchetes", async () => {
  const { preencherLacunas, formatarWhatsapp } = await import("../src/lib/termos");
  assert.equal(
    preencherLacunas("CPF [CPF DO PRESTADOR], em [ENDEREÇO].", { "[CPF DO PRESTADOR]": "000.000.000-00", "[ENDEREÇO]": "" }),
    "CPF 000.000.000-00, em [ENDEREÇO].",
  );
  assert.equal(formatarWhatsapp("5511999998888"), "(11) 99999-8888");
  assert.equal(formatarWhatsapp("551133334444"), "(11) 3333-4444");
  assert.equal(formatarWhatsapp(""), "");
});
