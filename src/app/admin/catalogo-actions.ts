"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin";
import { ERRO_CLIENTE, tenantDoAdmin } from "@/lib/admin-clientes";
import {
  apagarCategoria,
  apagarServico,
  ativarCategoria,
  ativarServico,
  criarCategoria,
  criarServico,
  moverItem,
  renomearCategoria,
  salvarServico,
  type ResultadoDados,
} from "@/lib/catalogo-dados";

type Direcao = "cima" | "baixo";

/** exigirAdmin → cliente existente → regra de catalogo-dados → revalida a cliente. Sem checar suspensão (004 r4). */
async function comAdmin(tenantId: string, fn: (id: string) => Promise<ResultadoDados>): Promise<ResultadoDados> {
  await exigirAdmin();
  const id = await tenantDoAdmin(tenantId);
  if (!id) return { erro: ERRO_CLIENTE };
  const r = await fn(id);
  if ("ok" in r) revalidatePath(`/admin/clientes/${id}`, "layout");
  return r;
}

const entrada = (fd: FormData) => Object.fromEntries(fd);

const ERRO_ENTRADA = "Pedido inválido. Atualize a página e tente de novo.";

/** Os argumentos chegam do navegador: confere antes de chegar ao banco. */
async function mover(tenantId: string, tabela: "categorias" | "servicos", id: string, direcao: Direcao) {
  if (direcao !== "cima" && direcao !== "baixo") return { erro: ERRO_ENTRADA } satisfies ResultadoDados;
  return comAdmin(tenantId, async (t) => ((await moverItem(t, tabela, id, direcao)) ? { ok: true } : { erro: "Não encontrado." }));
}

export async function criarCategoriaAdmin(tenantId: string, nome: string) {
  return comAdmin(tenantId, (t) => criarCategoria(t, nome));
}
export async function renomearCategoriaAdmin(tenantId: string, id: string, nome: string) {
  return comAdmin(tenantId, (t) => renomearCategoria(t, id, nome));
}
export async function moverCategoriaAdmin(tenantId: string, id: string, direcao: Direcao) {
  return mover(tenantId, "categorias", id, direcao);
}
export async function alternarCategoriaAdmin(tenantId: string, id: string, ativo: boolean) {
  if (typeof ativo !== "boolean") return { erro: ERRO_ENTRADA } satisfies ResultadoDados;
  return comAdmin(tenantId, (t) => ativarCategoria(t, id, ativo));
}
export async function apagarCategoriaAdmin(tenantId: string, id: string) {
  return comAdmin(tenantId, (t) => apagarCategoria(t, id));
}
export async function criarProdutoAdmin(tenantId: string, fd: FormData) {
  return comAdmin(tenantId, (t) => criarServico(t, entrada(fd)));
}
export async function salvarProdutoAdmin(tenantId: string, id: string, fd: FormData) {
  return comAdmin(tenantId, (t) => salvarServico(t, id, entrada(fd)));
}
export async function moverProdutoAdmin(tenantId: string, id: string, direcao: Direcao) {
  return mover(tenantId, "servicos", id, direcao);
}
export async function alternarProdutoAdmin(tenantId: string, id: string, ativo: boolean) {
  if (typeof ativo !== "boolean") return { erro: ERRO_ENTRADA } satisfies ResultadoDados;
  return comAdmin(tenantId, (t) => ativarServico(t, id, ativo));
}
export async function apagarProdutoAdmin(tenantId: string, id: string) {
  return comAdmin(tenantId, (t) => apagarServico(t, id));
}
