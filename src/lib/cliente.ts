import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { tenants, user } from "@/db/schema";
import { decidirAcesso } from "@/lib/cliente-regras";

/** Resultado de uma action que pode ser recusada. */
export class ErroDeAcesso extends Error {}

async function carregar(escrita: boolean) {
  const sessao = await auth.api.getSession({ headers: await headers() });
  // O tenant sai sempre do usuário da sessão, lido do banco (ADR-006).
  const [u] = sessao
    ? await db.select().from(user).where(eq(user.id, sessao.user.id)).limit(1)
    : [];
  const [tenant] = u?.tenantId
    ? await db.select().from(tenants).where(eq(tenants.id, u.tenantId)).limit(1)
    : [];
  const decisao = decidirAcesso({
    temSessao: !!sessao && !!u,
    role: u?.role,
    tenantId: u?.tenantId,
    tenantStatus: tenant?.status,
    termosAceitos: !!u?.termosAceitosEm,
    escrita,
  });
  return { sessao, tenant, decisao };
}

/** Páginas do painel da cliente. Redireciona quando não pode entrar. */
export async function exigirCliente() {
  const { sessao, tenant, decisao } = await carregar(false);
  if (decisao.tipo === "redirecionar") redirect(decisao.para);
  if (decisao.tipo === "erro" || !sessao || !tenant) redirect("/painel/entrar");
  return { sessao, tenant, somenteLeitura: decisao.somenteLeitura };
}

/** Toda server action do painel que altera dados. Suspensa: lança ErroDeAcesso sem gravar. */
export async function exigirClienteEscrita() {
  const { sessao, tenant, decisao } = await carregar(true);
  if (decisao.tipo === "redirecionar") redirect(decisao.para);
  if (decisao.tipo === "erro") throw new ErroDeAcesso(decisao.mensagem);
  if (!sessao || !tenant) redirect("/painel/entrar");
  return { sessao, tenant, somenteLeitura: decisao.somenteLeitura };
}

/** Para as telas que não exigem prévia/termos (indisponível): só sessão de cliente. */
export async function sessaoDaCliente() {
  const sessao = await auth.api.getSession({ headers: await headers() });
  if (!sessao) redirect("/painel/entrar");
  if ((sessao.user as { role?: string }).role === "admin") redirect("/admin");
  return sessao;
}
