"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { tenants, categorias, servicos, solicitacoes, user } from "@/db/schema";
import { exigirAdmin } from "@/lib/admin";
import { apagarFotos, enviarFoto } from "@/lib/fotos";
import {
  linkDoConvite,
  mudarStatus,
  publicar,
  reenviarConvite,
  transicaoPermitida,
  trocarEmail,
  normalizarEmail,
} from "@/lib/acesso";
import { gravarFormas, prepararFormas, salvarRegrasVenda as gravarRegrasVenda } from "@/lib/formas-venda";
import { lerInteiro, lerPreco, slugify, texto } from "@/lib/formato";
import { nomeConfere } from "@/lib/admin-clientes";
import { lerTipo, MSG_ESCOLHA_TIPO, trocarTipo } from "@/lib/tipo-catalogo";

export type Resultado = { ok?: boolean; formaIds?: string[]; erro?: string; campos?: Record<string, string> } | undefined;

const ehUuid = (v: string) => z.uuid().safeParse(v).success;

const STATUS_TENANT = ["previa", "ativo", "suspenso"] as const;
const PLANOS = ["start", "pro"] as const;
const STATUS_SOL = ["pendente", "confirmado", "nao_enviou"] as const;

function umDe<T extends readonly string[]>(lista: T, v: FormDataEntryValue | null, campo: string): T[number] {
  const s = String(v ?? "");
  if (!(lista as readonly string[]).includes(s)) throw new Error(`${campo} inválido`);
  return s as T[number];
}

function msg(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (/unique|duplicate/i.test(m)) return "Já existe uma cliente com esse endereço (slug).";
  return m;
}

function soDigitos(v: FormDataEntryValue | null) {
  const s = texto(v);
  return s ? s.replace(/\D/g, "") || null : null;
}

function instagram(v: FormDataEntryValue | null) {
  const s = texto(v);
  if (!s) return null;
  return s.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, "");
}

// ---------- Clientes ----------

export async function criarCliente(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  let id: string;
  try {
    const nome = texto(fd.get("nome"));
    if (!nome) return { erro: "Informe o nome." };
    const slug = slugify(texto(fd.get("slug")) ?? nome);
    if (!slug) return { erro: "Endereço (slug) inválido." };
    const tipo = lerTipo(fd.get("tipo"));
    if (!tipo) return { erro: MSG_ESCOLHA_TIPO };
    const [t] = await db
      .insert(tenants)
      .values({
        nome,
        slug,
        plano: umDe(PLANOS, fd.get("plano") ?? "start", "Plano"),
        status: "previa",
        tipo,
      })
      .returning({ id: tenants.id });
    id = t.id;
  } catch (e) {
    return { erro: msg(e) };
  }
  revalidatePath("/admin");
  redirect(`/admin/clientes/${id}/catalogo`);
}

export async function salvarCliente(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  try {
    const id = String(fd.get("id"));
    const nome = texto(fd.get("nome"));
    const slug = slugify(texto(fd.get("slug")) ?? "");
    if (!nome || !slug) return { erro: "Nome e endereço são obrigatórios." };
    const [atual] = await db.select().from(tenants).where(eq(tenants.id, id));
    if (!atual) return { erro: "Cliente não encontrado." };

    // E-mail: normalizado; se mudou, passa por trocarEmail (003 r5, r11, r12).
    const email = normalizarEmail(texto(fd.get("email")));
    let emailNovo: string | null = atual.email;
    if (email !== normalizarEmail(atual.email)) {
      if (email) {
        const r = await trocarEmail(id, email);
        if ("erro" in r) return { erro: r.erro };
        emailNovo = email;
      } else {
        const [u] = await db
          .select({ id: user.id })
          .from(user)
          .where(and(eq(user.tenantId, id), eq(user.role, "cliente")))
          .limit(1);
        if (u) return { erro: "Cadastre um e-mail válido para a cliente." };
        emailNovo = null;
      }
    }

    await db
      .update(tenants)
      .set({
        nome,
        slug,
        whatsapp: soDigitos(fd.get("whatsapp")),
        instagram: instagram(fd.get("instagram")),
        email: emailNovo,
        endereco: texto(fd.get("endereco")),
        mapsUrl: texto(fd.get("mapsUrl")),
        horario: texto(fd.get("horario")),
      })
      .where(eq(tenants.id, id));
    revalidatePath(`/admin/clientes/${id}`, "layout");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return { erro: msg(e) };
  }
}

export async function mudarPlanoCliente(fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const plano = umDe(PLANOS, fd.get("plano"), "Plano");
  const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
  if (!t) return { erro: "Cliente não encontrada." };
  if (t.plano === plano) return { ok: true };
  await db.update(tenants).set({ plano, planoAlteradoEm: new Date() }).where(eq(tenants.id, id));
  revalidatePath("/admin");
  revalidatePath(`/admin/clientes/${id}`, "layout");
  return { ok: true };
}

/** 007 r3: troca o tipo do catálogo; o servidor recusa fora de prévia. */
export async function mudarTipoCliente(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const r = await trocarTipo(id, fd.get("tipo"));
  if ("erro" in r) return { erro: r.erro };
  revalidatePath("/admin");
  revalidatePath(`/admin/clientes/${id}`, "layout");
  return { ok: true };
}

/** 008: regras de venda (atacado e pedido mínimo) da cliente de Produtos. */
export async function salvarRegrasVendaCliente(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const r = await gravarRegrasVenda(id, Object.fromEntries(fd));
  if ("erro" in r) return { erro: r.erro, campos: r.campos };
  revalidatePath(`/admin/clientes/${id}`, "layout");
  return { ok: true };
}

/** Suspender / Voltar para prévia / Reativar. `previa → ativo` é só pela publicação. */
export async function mudarStatusCliente(fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const status = umDe(STATUS_TENANT, fd.get("status"), "Status");
  const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
  if (!t) return { erro: "Cliente não encontrada." };
  if (!transicaoPermitida(t.status, status)) return { erro: "Essa mudança de status não é permitida." };
  await mudarStatus(id, status);
  revalidatePath("/admin");
  revalidatePath(`/admin/clientes/${id}`, "layout");
  return { ok: true };
}

// ---------- Publicação e convite ----------

export async function publicarCliente(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const r = await publicar(id);
  if ("erro" in r) return { erro: r.erro };
  revalidatePath("/admin");
  redirect(`/admin/clientes/${id}/publicacao`);
}

export async function reenviarConviteCliente(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const r = await reenviarConvite(id);
  revalidatePath(`/admin/clientes/${id}`, "layout");
  if ("erro" in r) return { erro: r.erro };
  return r.enviado ? { ok: true } : { erro: "Não foi possível enviar o e-mail." };
}

export async function linkDoConviteCliente(id: string): Promise<{ link: string } | { erro: string }> {
  await exigirAdmin();
  const link = await linkDoConvite(id);
  return link ? { link } : { erro: "Não há convite válido. Reenvie o convite." };
}

export async function excluirCliente(fd: FormData) {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const confirmacao = String(fd.get("confirmacao") ?? "");
  const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
  if (!t || !nomeConfere(confirmacao, t.nome)) return;
  const fotos = await db.select({ url: servicos.fotoUrl }).from(servicos).where(eq(servicos.tenantId, id));
  await apagarFotos(fotos.map((f) => f.url));
  await db.delete(tenants).where(eq(tenants.id, id));
  revalidatePath("/admin");
  redirect("/admin");
}

// ---------- Categorias ----------

export async function criarCategoria(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  try {
    const tenantId = String(fd.get("tenantId"));
    const nome = texto(fd.get("nome"));
    if (!nome) return { erro: "Informe o nome da categoria." };
    await db.insert(categorias).values({ tenantId, nome, ordem: lerInteiro(fd.get("ordem")) ?? 0 });
    revalidatePath(`/admin/clientes/${tenantId}`, "layout");
    return { ok: true };
  } catch (e) {
    return { erro: msg(e) };
  }
}

export async function salvarCategoria(fd: FormData) {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const tenantId = String(fd.get("tenantId"));
  const nome = texto(fd.get("nome"));
  if (!nome) return;
  await db
    .update(categorias)
    .set({ nome, ordem: lerInteiro(fd.get("ordem")) ?? 0, ativo: fd.get("ativo") === "on" })
    .where(and(eq(categorias.id, id), eq(categorias.tenantId, tenantId)));
  revalidatePath(`/admin/clientes/${tenantId}`, "layout");
}

export async function excluirCategoria(fd: FormData) {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const tenantId = String(fd.get("tenantId"));
  await db.delete(categorias).where(and(eq(categorias.id, id), eq(categorias.tenantId, tenantId)));
  revalidatePath(`/admin/clientes/${tenantId}`, "layout");
}

// ---------- Serviços ----------

function dadosServico(fd: FormData) {
  const nome = texto(fd.get("nome"));
  if (!nome) throw new Error("Informe o nome.");
  return {
    nome,
    descricao: texto(fd.get("descricao")),
    categoriaId: texto(fd.get("categoriaId")),
    precoCentavos: lerPreco(fd.get("preco")),
    duracaoMin: lerInteiro(fd.get("duracaoMin")),
    ordem: lerInteiro(fd.get("ordem")) ?? 0,
  };
}

async function validarCategoria(tenantId: string, categoriaId: string | null) {
  if (!categoriaId) return;
  const [c] = await db
    .select({ id: categorias.id })
    .from(categorias)
    .where(and(eq(categorias.id, categoriaId), eq(categorias.tenantId, tenantId)));
  if (!c) throw new Error("Categoria inválida.");
}

/** Formas do produto (só Produtos); erro de validação vira exceção, como no resto deste arquivo. */
async function formasDoFormulario(tenantId: string, servicoId: string | null, fd: FormData, precoLegado: number | null) {
  const [dono] = await db.select({ tipo: tenants.tipo }).from(tenants).where(eq(tenants.id, tenantId));
  if (dono?.tipo !== "produtos") return null;
  const r = await prepararFormas(tenantId, servicoId, Object.fromEntries(fd), precoLegado);
  if ("erro" in r) throw new Error(r.erro);
  return r;
}

export async function criarServico(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  try {
    const tenantId = String(fd.get("tenantId"));
    const dados = dadosServico(fd);
    await validarCategoria(tenantId, dados.categoriaId);
    // 008: em Produtos o preço do item é o da forma principal (sem o campo `formas`, o preço do formulário vira a "Unidade").
    const formas = await formasDoFormulario(tenantId, null, fd, dados.precoCentavos);
    const fotoUrl = await enviarFoto(tenantId, fd.get("foto"));
    await db.transaction(async (tx) => {
      const [novo] = await tx
        .insert(servicos)
        .values({ tenantId, ...dados, ...(formas ? { precoCentavos: formas.precoCentavos } : {}), fotoUrl: fotoUrl ?? null })
        .returning({ id: servicos.id });
      if (formas) await gravarFormas(tx, tenantId, novo.id, formas.formas);
    });
    revalidatePath(`/admin/clientes/${tenantId}`, "layout");
    return { ok: true };
  } catch (e) {
    return { erro: msg(e) };
  }
}

export async function salvarServico(_prev: Resultado, fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  try {
    const id = String(fd.get("id"));
    const tenantId = String(fd.get("tenantId"));
    const dados = dadosServico(fd);
    await validarCategoria(tenantId, dados.categoriaId);
    const [atual] = await db
      .select()
      .from(servicos)
      .where(and(eq(servicos.id, id), eq(servicos.tenantId, tenantId)));
    if (!atual) return { erro: "Item não encontrado." };
    // 007 r4/r7: em Produtos o formulário não manda a duração; o valor gravado fica guardado.
    const [dono] = await db.select({ tipo: tenants.tipo }).from(tenants).where(eq(tenants.id, tenantId));
    if (!fd.has("duracaoMin") || dono?.tipo === "produtos") dados.duracaoMin = atual.duracaoMin;

    const formas = await formasDoFormulario(tenantId, id, fd, dados.precoCentavos);
    const novaFoto = await enviarFoto(tenantId, fd.get("foto"));
    const removerFoto = fd.get("removerFoto") === "on";
    let fotoUrl = atual.fotoUrl;
    if (novaFoto) fotoUrl = novaFoto;
    else if (removerFoto) fotoUrl = null;

    let formaIds: string[] | undefined;
    await db.transaction(async (tx) => {
      await tx
        .update(servicos)
        .set({ ...dados, ...(formas ? { precoCentavos: formas.precoCentavos } : {}), ativo: fd.get("ativo") === "on", fotoUrl })
        .where(and(eq(servicos.id, id), eq(servicos.tenantId, tenantId)));
      if (formas) formaIds = await gravarFormas(tx, tenantId, id, formas.formas);
    });
    if (atual.fotoUrl && atual.fotoUrl !== fotoUrl) await apagarFotos([atual.fotoUrl]);
    revalidatePath(`/admin/clientes/${tenantId}`, "layout");
    return formaIds ? { ok: true, formaIds } : { ok: true };
  } catch (e) {
    return { erro: msg(e) };
  }
}

export async function excluirServico(fd: FormData) {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const tenantId = String(fd.get("tenantId"));
  const [s] = await db
    .delete(servicos)
    .where(and(eq(servicos.id, id), eq(servicos.tenantId, tenantId)))
    .returning({ fotoUrl: servicos.fotoUrl });
  if (s) await apagarFotos([s.fotoUrl]);
  revalidatePath(`/admin/clientes/${tenantId}`, "layout");
}

// ---------- Solicitações ----------

export async function mudarStatusSolicitacao(fd: FormData): Promise<Resultado> {
  await exigirAdmin();
  const id = String(fd.get("id"));
  const tenantId = String(fd.get("tenantId"));
  if (!ehUuid(id) || !ehUuid(tenantId)) return { erro: "Solicitação não encontrada." };
  const r = await db
    .update(solicitacoes)
    .set({ status: umDe(STATUS_SOL, fd.get("status"), "Status") })
    .where(and(eq(solicitacoes.id, id), eq(solicitacoes.tenantId, tenantId)))
    .returning({ id: solicitacoes.id });
  if (!r.length) return { erro: "Solicitação não encontrada." };
  revalidatePath(`/admin/clientes/${tenantId}`, "layout");
  return { ok: true };
}
