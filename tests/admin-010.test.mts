import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const { filtrarClientes, enderecoDaCliente } = await import("../src/lib/admin-catalogo");

const base = { id: "x", tipo: "produtos" as const, status: "ativo" as const, plano: "start" as const };
const lista = [
  { ...base, id: "1", nome: "Padaria São João", endereco: "padariasaojoao.com.br" },
  { ...base, id: "2", nome: "Studio Ana", endereco: "studioana.com.br" },
];

test("filtrarClientes ignora maiúsculas e acentos, por nome ou endereço", () => {
  assert.deepEqual(filtrarClientes(lista, "padaria").map((c) => c.id), ["1"]);
  assert.deepEqual(filtrarClientes(lista, "PADARÍA").map((c) => c.id), ["1"]);
  assert.deepEqual(filtrarClientes(lista, "sao joao").map((c) => c.id), ["1"]);
  assert.deepEqual(filtrarClientes(lista, "studioana").map((c) => c.id), ["2"]);
  assert.deepEqual(filtrarClientes(lista, "   ").length, 2);
  assert.equal(filtrarClientes(lista, "zzz").length, 0);
});

test("enderecoDaCliente tira o protocolo ou cai no slug", () => {
  assert.equal(enderecoDaCliente("ana", "https://ana.exemplo.com.br/"), "ana.exemplo.com.br");
  assert.equal(enderecoDaCliente("ana", undefined), "ana");
});

// Arquivos antigos do admin ainda não reescritos (esvaziar até a última issue do 010).
const EXCECOES: string[] = ["src/app/admin/(painel)/clientes/[id]/publicacao-card.tsx"];

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : /\.(tsx?|css)$/.test(n) ? [p] : [];
  });
}

test("código do admin não usa cor hex (só tokens)", () => {
  const achados: string[] = [];
  for (const dir of ["src/components/admin", "src/app/admin"]) {
    for (const f of arquivos(dir)) {
      if (EXCECOES.includes(f)) continue;
      if (/#[0-9a-fA-F]{3,8}\b/.test(readFileSync(f, "utf8"))) achados.push(f);
    }
  }
  assert.deepEqual(achados, []);
});

test("nova cliente: página própria com exigirAdmin e a lista sem formulário", () => {
  const pagina = readFileSync("src/app/admin/(painel)/clientes/nova/page.tsx", "utf8");
  assert.match(pagina, /exigirAdmin\(\)/);
  assert.match(pagina, /CascaAdmin/);
  assert.match(pagina, /Voltar para clientes/);
  assert.doesNotMatch(readFileSync("src/app/admin/(painel)/lista-clientes.tsx", "utf8"), /NovaClienteForm/);
  assert.doesNotMatch(readFileSync("src/app/admin/(painel)/nova-cliente-form.tsx", "utf8"), /type="email"|name="email"/);
});
