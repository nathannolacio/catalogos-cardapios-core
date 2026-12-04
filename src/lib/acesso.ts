import { createHash, randomBytes, randomUUID } from "node:crypto";
import { and, count, desc, eq, gt, gte, isNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { account, convites, servicos, categorias, solicitacoes, tenants, user } from "@/db/schema";
import type { Tenant } from "@/db/schema";
import { auth } from "@/lib/auth";
import { baseUrl } from "@/lib/config";
import { enviarEmail } from "@/lib/email";
import { convite as modeloConvite, trocaDeEmail as modeloTrocaDeEmail } from "@/lib/emails";

/** Lógica de publicação, convite e troca de e-mail (003). Sem `next/*`, testável com PGlite. */

export const VALIDADE_CONVITE_DIAS = 7;
export const ERRO_EMAIL_EM_USO = "Este e-mail já é usado por outra conta.";
export const ERRO_SEM_EMAIL = "Cadastre um e-mail válido para a cliente.";
export const ERRO_CONVITE = "Este link não vale mais.";

type Erro = { erro: string };

export function normalizarEmail(e: string | null | undefined) {
  return (e ?? "").trim().toLowerCase();
}

export function emailValido(e: string) {
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

type Executor = Pick<typeof db, "select" | "insert" | "update" | "delete">;

// ---------- Situação ----------

export type SituacaoAcesso =
  | "sem_email"
  | "sem_acesso"
  | "convite_enviado"
  | "convite_expirado"
  | "falha_envio"
  | "ativo";

export type InfoAcesso = {
  situacao: SituacaoAcesso;
  email: string | null;
  conviteEnviadoEm: Date | null;
  conviteValidoAte: Date | null;
  termosAceitosEm: Date | null;
  ultimoAcessoEm: Date | null;
};

async function usuarioDoTenant(tenantId: string, ex: Executor = db) {
  const [u] = await ex
    .select()
    .from(user)
    .where(and(eq(user.tenantId, tenantId), eq(user.role, "cliente")))
    .limit(1);
  return u ?? null;
}

async function temSenha(userId: string, ex: Executor = db) {
  const [a] = await ex
    .select({ id: account.id })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "credential")))
    .limit(1);
  return !!a;
}

export async function situacaoDoAcesso(t: Pick<Tenant, "id" | "email">): Promise<InfoAcesso> {
  const email = normalizarEmail(t.email) || null;
  const vazio = { email, conviteEnviadoEm: null, conviteValidoAte: null, termosAceitosEm: null, ultimoAcessoEm: null };
  const u = await usuarioDoTenant(t.id);
  if (!email) return { ...vazio, situacao: "sem_email" };
  if (!u) return { ...vazio, situacao: "sem_acesso" };
  const datas = { termosAceitosEm: u.termosAceitosEm, ultimoAcessoEm: u.ultimoAcessoEm };
  if (await temSenha(u.id)) return { ...vazio, ...datas, situacao: "ativo" };

  const [c] = await db
    .select()
    .from(convites)
    .where(eq(convites.tenantId, t.id))
    .orderBy(desc(convites.createdAt))
    .limit(1);
  if (!c || c.invalidadoEm || c.usadoEm) return { ...vazio, ...datas, situacao: "sem_acesso" };
  const base = { ...vazio, ...datas, conviteEnviadoEm: c.enviadoEm, conviteValidoAte: c.expiraEm };
  if (c.falhaEnvioEm && !c.enviadoEm) return { ...base, situacao: "falha_envio" };
  if (c.expiraEm <= new Date()) return { ...base, situacao: "convite_expirado" };
  return { ...base, situacao: "convite_enviado" };
}

export async function resumoPublicacao(tenantId: string) {
  const [t] = await db.select().from(tenants).where(eq(tenants.id, tenantId));
  if (!t) return null;
  const [[s], [c], [p]] = await Promise.all([
    db.select({ n: count() }).from(servicos).where(eq(servicos.tenantId, tenantId)),
    db.select({ n: count() }).from(categorias).where(eq(categorias.tenantId, tenantId)),
    db
      .select({ n: count() })
      .from(solicitacoes)
      .where(and(eq(solicitacoes.tenantId, tenantId), gte(solicitacoes.createdAt, t.previaDesde))),
  ]);
  return { servicos: s.n, categorias: c.n, pedidos: p.n, email: normalizarEmail(t.email) || null };
}

// ---------- Status ----------

/** Único caminho para mudar o status: entrar em prévia reinicia `previa_desde`. */
export async function mudarStatus(tenantId: string, status: Tenant["status"], ex: Executor = db) {
  await ex
    .update(tenants)
    .set({ status, ...(status === "previa" ? { previaDesde: new Date() } : {}) })
    .where(eq(tenants.id, tenantId));
}

// ---------- Convites ----------

export function linkPorToken(token: string) {
  return `${baseUrl() ?? ""}/painel/convite/${token}`;
}

/** SHA-256 (hex): só o hash do token fica no banco. */
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Invalida os convites em aberto e cria um novo (7 dias). Devolve o token em claro (só existe aqui). */
async function novoConvite(ex: Executor, t: { id: string }, u: { id: string }, email: string) {
  await ex
    .update(convites)
    .set({ invalidadoEm: new Date() })
    .where(and(eq(convites.tenantId, t.id), isNull(convites.usadoEm), isNull(convites.invalidadoEm)));
  const token = randomBytes(32).toString("base64url");
  const [c] = await ex
    .insert(convites)
    .values({
      tenantId: t.id,
      userId: u.id,
      email,
      tokenHash: hashToken(token),
      expiraEm: new Date(Date.now() + VALIDADE_CONVITE_DIAS * 86_400_000),
    })
    .returning();
  return { ...c, token };
}

type ConviteNovo = Awaited<ReturnType<typeof novoConvite>>;

/** Envia o e-mail do convite. Falha grava `falha_envio_em` e não lança. */
async function enviarConvite(c: ConviteNovo, negocio: string) {
  const m = modeloConvite({ negocio, link: linkPorToken(c.token), validoAte: c.expiraEm });
  const r = await enviarEmail({ para: c.email, assunto: m.assunto, html: m.html, texto: m.texto, tipo: "convite" });
  await db
    .update(convites)
    .set(r.ok ? { enviadoEm: new Date(), falhaEnvioEm: null } : { falhaEnvioEm: new Date() })
    .where(eq(convites.id, c.id));
  return r.ok;
}

async function emailDeOutraConta(email: string, donoId: string | null, ex: Executor = db) {
  const [o] = await ex
    .select({ id: user.id })
    .from(user)
    .where(donoId ? and(eq(user.email, email), ne(user.id, donoId)) : eq(user.email, email))
    .limit(1);
  return !!o;
}

export async function publicar(tenantId: string): Promise<{ ok: true; enviado: boolean | null } | Erro> {
  const [t0] = await db.select().from(tenants).where(eq(tenants.id, tenantId));
  if (!t0) return { erro: "Cliente não encontrado." };
  if (t0.status !== "previa") return { erro: "Só é possível publicar quem está em prévia." };
  const email = normalizarEmail(t0.email);
  if (!emailValido(email)) return { erro: ERRO_SEM_EMAIL };

  const r = await db.transaction(async (tx) => {
    const [t] = await tx
      .update(tenants)
      .set({ status: "ativo" })
      .where(and(eq(tenants.id, tenantId), eq(tenants.status, "previa")))
      .returning();
    if (!t) return { erro: "Só é possível publicar quem está em prévia." } as Erro;

    let u = await usuarioDoTenant(tenantId, tx);
    if (await emailDeOutraConta(email, u?.id ?? null, tx)) {
      tx.rollback();
    }
    await tx
      .delete(solicitacoes)
      .where(and(eq(solicitacoes.tenantId, tenantId), gte(solicitacoes.createdAt, t.previaDesde)));
    if (!u) {
      [u] = await tx
        .insert(user)
        .values({ id: randomUUID(), name: t.nome, email, emailVerified: false, role: "cliente", tenantId })
        .returning();
    } else if (u.email !== email) {
      await tx.update(user).set({ email, updatedAt: new Date() }).where(eq(user.id, u.id));
    }
    if (await temSenha(u.id, tx)) return { convite: null, nome: t.nome };
    return { convite: await novoConvite(tx, t, u, email), nome: t.nome };
  }).catch((e: unknown) => {
    if (e instanceof Error && /rollback/i.test(e.message)) return { erro: ERRO_EMAIL_EM_USO } as Erro;
    throw e;
  });

  if ("erro" in r) return r;
  if (!r.convite) return { ok: true, enviado: null };
  return { ok: true, enviado: await enviarConvite(r.convite, r.nome) };
}

async function recriarConvite(t: Tenant, u: typeof user.$inferSelect) {
  const c = await db.transaction((tx) => novoConvite(tx, t, u, u.email));
  return enviarConvite(c, t.nome);
}

export async function reenviarConvite(tenantId: string): Promise<{ ok: true; enviado: boolean } | Erro> {
  const [t] = await db.select().from(tenants).where(eq(tenants.id, tenantId));
  const u = t ? await usuarioDoTenant(tenantId) : null;
  if (!t || !u) return { erro: "Esta cliente ainda não foi publicada." };
  if (await temSenha(u.id)) return { erro: "Esta cliente já criou a senha." };
  return { ok: true, enviado: await recriarConvite(t, u) };
}

/**
 * Link do convite em aberto, para copiar. Como só o hash do token fica no banco, o link antigo
 * não pode ser recuperado: gera um convite novo (invalida o anterior) sem enviar e-mail.
 * Null se não há convite em aberto.
 */
export async function linkDoConvite(tenantId: string): Promise<string | null> {
  const [c] = await db
    .select()
    .from(convites)
    .where(
      and(
        eq(convites.tenantId, tenantId),
        isNull(convites.usadoEm),
        isNull(convites.invalidadoEm),
        gt(convites.expiraEm, new Date()),
      ),
    )
    .orderBy(desc(convites.createdAt))
    .limit(1);
  if (!c) return null;
  const novo = await db.transaction((tx) => novoConvite(tx, { id: tenantId }, { id: c.userId }, c.email));
  return linkPorToken(novo.token);
}

export async function validarConvite(token: string) {
  const [c] = await db.select().from(convites).where(eq(convites.tokenHash, hashToken(token))).limit(1);
  if (!c || c.invalidadoEm || c.usadoEm || c.expiraEm <= new Date()) return null;
  const [t] = await db.select().from(tenants).where(eq(tenants.id, c.tenantId));
  return t ? { convite: c, negocio: t.nome, email: c.email } : null;
}

export function validarSenha(senha: string, email: string): string | null {
  if (senha.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
  if (senha.length > 128) return "A senha pode ter no máximo 128 caracteres.";
  if (senha.trim().toLowerCase() === email.trim().toLowerCase()) return "A senha não pode ser igual ao e-mail.";
  return null;
}

export async function usarConvite(token: string, senha: string): Promise<{ ok: true; email: string } | Erro> {
  const v = await validarConvite(token);
  if (!v) return { erro: ERRO_CONVITE };
  const erroSenha = validarSenha(senha, v.email);
  if (erroSenha) return { erro: erroSenha };
  const hash = await (await auth.$context).password.hash(senha);

  const ok = await db.transaction(async (tx) => {
    const [usado] = await tx
      .update(convites)
      .set({ usadoEm: new Date() })
      .where(
        and(
          eq(convites.id, v.convite.id),
          isNull(convites.usadoEm),
          isNull(convites.invalidadoEm),
          gt(convites.expiraEm, new Date()),
        ),
      )
      .returning({ id: convites.id });
    if (!usado) return false;
    if (await temSenha(v.convite.userId, tx)) return false;
    await tx.insert(account).values({
      id: randomUUID(),
      accountId: v.convite.userId,
      providerId: "credential",
      userId: v.convite.userId,
      password: hash,
    });
    return true;
  });
  return ok ? { ok: true, email: v.email } : { erro: ERRO_CONVITE };
}

/** Recuperação de senha de quem nunca criou a senha: manda convite novo (003 r20). */
export async function enviarConvitePorRecuperacao(userId: string): Promise<boolean> {
  const [u] = await db.select().from(user).where(eq(user.id, userId));
  if (!u || !u.tenantId || u.role !== "cliente" || (await temSenha(u.id))) return false;
  const [t] = await db.select().from(tenants).where(eq(tenants.id, u.tenantId));
  return t ? recriarConvite(t, u) : false;
}

// ---------- Troca de e-mail ----------

export async function trocarEmail(tenantId: string, novo: string): Promise<{ ok: true } | Erro> {
  const email = normalizarEmail(novo);
  if (!emailValido(email)) return { erro: ERRO_SEM_EMAIL };
  const [t] = await db.select().from(tenants).where(eq(tenants.id, tenantId));
  if (!t) return { erro: "Cliente não encontrado." };
  const u = await usuarioDoTenant(tenantId);
  if (await emailDeOutraConta(email, u?.id ?? null)) return { erro: ERRO_EMAIL_EM_USO };
  const antigo = u?.email ?? normalizarEmail(t.email);
  if (antigo === email) {
    if (normalizarEmail(t.email) !== email) await db.update(tenants).set({ email }).where(eq(tenants.id, tenantId));
    return { ok: true };
  }
  if (!u) {
    await db.update(tenants).set({ email }).where(eq(tenants.id, tenantId));
    return { ok: true };
  }
  const comSenha = await temSenha(u.id);
  const novoC = await db.transaction(async (tx) => {
    await tx.update(tenants).set({ email }).where(eq(tenants.id, tenantId));
    await tx.update(user).set({ email, updatedAt: new Date() }).where(eq(user.id, u.id));
    return comSenha ? null : await novoConvite(tx, t, u, email);
  });
  if (novoC) {
    await enviarConvite(novoC, t.nome);
  } else {
    const m = modeloTrocaDeEmail({ negocio: t.nome, emailNovo: email });
    await enviarEmail({ para: antigo, assunto: m.assunto, html: m.html, texto: m.texto, tipo: "troca_email" });
  }
  return { ok: true };
}

/** Transições manuais de status (003/006). `previa → ativo` só por `publicar`. */
export function transicaoPermitida(de: Tenant["status"], para: Tenant["status"]) {
  return (
    (de === "ativo" && (para === "suspenso" || para === "previa")) ||
    (de === "suspenso" && para === "ativo")
  );
}
