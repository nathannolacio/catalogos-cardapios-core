import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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
const EXCECOES: string[] = [];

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

const { montarGrupos, filtrarGrupos } = await import("../src/lib/admin-catalogo");
const cat = (id: string, nome: string, ativo = true) => ({ id, nome, ativo });
const item = (id: string, nome: string, categoriaId: string | null, ativo = true) => ({ id, nome, preco: "R$ 1,00", fotoUrl: null, ativo, categoriaId });

test("montarGrupos: ordem das categorias, itens na ordem, primeiro/último por grupo", () => {
  const g = montarGrupos([cat("a", "Balas"), cat("b", "Bolos", false)], [item("1", "X", "a"), item("2", "Y", "b"), item("3", "Z", "a"), item("4", "W", "a")]);
  assert.deepEqual(g.map((x) => x.titulo), ["Balas", "Bolos"]);
  assert.deepEqual(g[0].itens.map((i) => [i.id, i.primeiro, i.ultimo]), [["1", true, false], ["3", false, false], ["4", false, true]]);
  assert.deepEqual(g[1].itens.map((i) => [i.primeiro, i.ultimo]), [[true, true]]);
  assert.equal(g[1].ativa, false);
});

test("montarGrupos: 'Sem categoria' no fim só se houver itens; categoria vazia aparece", () => {
  const sem = montarGrupos([cat("a", "Balas"), cat("b", "Vazia")], [item("1", "X", "a"), item("2", "Y", null), item("3", "Z", "apagada")]);
  assert.deepEqual(sem.map((x) => x.titulo), ["Balas", "Vazia", "Sem categoria"]);
  assert.deepEqual(sem[2].itens.map((i) => i.id), ["2", "3"]);
  assert.equal(sem[1].itens.length, 0);
  assert.deepEqual(montarGrupos([cat("a", "Balas")], [item("1", "X", "a")]).map((x) => x.titulo), ["Balas"]);
});

test("montarGrupos: sem categorias é lista única; sem itens e sem categorias, nenhum grupo", () => {
  const g = montarGrupos([], [item("1", "X", null), item("2", "Y", null)]);
  assert.equal(g.length, 1);
  assert.equal(g[0].unica, true);
  assert.equal(g[0].itens.length, 2);
  assert.deepEqual(montarGrupos([], []), []);
});

test("filtrarGrupos: busca por nome inclui ocultos, ignora acentos e some com grupos sem resultado", () => {
  const g = montarGrupos([cat("a", "Balas"), cat("b", "Bolos")], [item("1", "Pé de moleque", "a", false), item("2", "Bolo de açúcar", "b")]);
  assert.deepEqual(filtrarGrupos(g, "pe mol").map((x) => x.titulo), ["Balas"]);
  assert.deepEqual(filtrarGrupos(g, "ACUCAR").map((x) => x.itens[0].id), ["2"]);
  assert.equal(filtrarGrupos(g, "torta").length, 0);
  assert.equal(filtrarGrupos(g, "  ").length, 2);
});

test("catálogo do admin: página com exigirAdmin e tenant_id; ações validam direcao e ativo", () => {
  const pagina = readFileSync("src/app/admin/(painel)/clientes/[id]/catalogo/page.tsx", "utf8");
  assert.match(pagina, /exigirAdmin\(\)/);
  assert.equal((pagina.match(/tenantId, t\.id/g) ?? []).length, 3);
  const acoes = readFileSync("src/app/admin/catalogo-actions.ts", "utf8");
  assert.match(acoes, /direcao !== "cima" && direcao !== "baixo"/);
  assert.equal((acoes.match(/typeof ativo !== "boolean"/g) ?? []).length, 2);
});

test("painel do produto: abre só produto da cliente da rota; sem cor hex; sem restos do formulário antigo", () => {
  const pagina = readFileSync("src/app/admin/(painel)/clientes/[id]/catalogo/page.tsx", "utf8");
  assert.match(pagina, /UUID\.test\(pedido\)/);
  assert.match(pagina, /eq\(servicos\.tenantId, t\.id\), eq\(servicos\.id, atual\.id\)/);
  assert.match(pagina, /formasDoProduto\(db, t\.id/);
  const painel = readFileSync("src/app/admin/(painel)/clientes/[id]/catalogo/produto-painel.tsx", "utf8");
  assert.doesNotMatch(painel, /#[0-9a-fA-F]{3,8}\b/);
  assert.match(painel, /variante="grande"/);
  assert.match(painel, /criarProdutoAdmin/);
  assert.match(painel, /salvarProdutoAdmin/);
  assert.match(painel, /apagarProdutoAdmin/);
  assert.equal(existsSync("src/app/admin/(painel)/clientes/[id]/servico-form.tsx"), false);
  const antigas = readFileSync("src/app/admin/actions.ts", "utf8");
  assert.doesNotMatch(antigas, /export async function (criarServico|salvarServico|excluirServico)/);
});

test("publicação: folha com children/confirmarDesativado, excluir só com nome igual, sem adaptador sem()", () => {
  const dir = "src/app/admin/(painel)/clientes/[id]/publicacao/";
  const folha = readFileSync("src/components/painel/folha-confirmacao.tsx", "utf8");
  assert.match(folha, /confirmarDesativado/);
  assert.match(folha, /children/);
  const excluir = readFileSync(dir + "excluir-cliente.tsx", "utf8");
  assert.match(excluir, /confirmarDesativado=\{digitado\.trim\(\) !== nome\.trim\(\)\}/);
  assert.match(excluir, /Digite o nome da cliente para confirmar/);
  const pagina = readFileSync(dir + "page.tsx", "utf8");
  assert.match(pagina, /exigirAdmin\(\)/);
  assert.doesNotMatch(pagina, /const sem\b/);
  assert.equal(existsSync("src/app/admin/(painel)/clientes/[id]/publicacao-card.tsx"), false);
  for (const f of ["plano-status.tsx", "tipo-form.tsx"]) assert.match(readFileSync(dir + f, "utf8"), /FolhaConfirmacao/);
});

test("010 computador: painel ao lado da lista, Fechar no rodapé e setas na linha", () => {
  const d = "src/app/admin/(painel)/clientes/[id]/catalogo/";
  assert.match(readFileSync(d + "page.tsx", "utf8"), /md:flex md:items-start/);
  const painel = readFileSync(d + "produto-painel.tsx", "utf8");
  assert.match(painel, /md:sticky/);
  assert.doesNotMatch(painel, /md:left-auto/);
  assert.match(readFileSync(d + "categorias-painel.tsx", "utf8"), /md:sticky/);
  const lista = readFileSync(d + "catalogo-lista.tsx", "utf8");
  assert.match(lista, /shrink-0 md:flex/);
  assert.match(lista, /aria-current=\{abertoId === it\.id/);
  assert.match(readFileSync("src/components/admin/abas-cliente.tsx", "utf8").split('variante === "embaixo"')[1], /aria-label=\{aria\(i\.slug, i\.completo\)\}/);
});
