import { and, eq, gte, ne, like, count } from "drizzle-orm";
import { db } from "@/db";
import { account, enviosEmail, tentativasLogin, user, verification } from "@/db/schema";
import type { TipoEmail } from "@/lib/email";

export const LOGIN_MAX_FALHAS = 5;
export const LOGIN_JANELA_MS = 15 * 60 * 1000;
export const REDEFINIR_MAX_ENVIOS = 3;
export const REDEFINIR_JANELA_MS = 60 * 60 * 1000;
export const MENSAGEM_MUITAS_TENTATIVAS =
  "Muitas tentativas. Tente de novo em 15 minutos ou redefina a senha.";

/** Minúsculas e sem espaços nas pontas: "  Ana@X.com " e "ana@x.com" contam como o mesmo. */
export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Puras: recebem a contagem já feita na janela. */
export function loginBloqueado(falhasNaJanela: number): boolean {
  return falhasNaJanela >= LOGIN_MAX_FALHAS;
}
export function redefinicaoBloqueada(enviosNaJanela: number): boolean {
  return enviosNaJanela >= REDEFINIR_MAX_ENVIOS;
}
export function inicioDaJanela(janelaMs: number, agora = new Date()): Date {
  return new Date(agora.getTime() - janelaMs);
}

export async function contarFalhasDeLogin(email: string, agora = new Date()): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(tentativasLogin)
    .where(
      and(
        eq(tentativasLogin.email, normalizarEmail(email)),
        gte(tentativasLogin.criadoEm, inicioDaJanela(LOGIN_JANELA_MS, agora)),
      ),
    );
  return r?.n ?? 0;
}

export async function registrarFalhaDeLogin(email: string): Promise<void> {
  await db.insert(tentativasLogin).values({ email: normalizarEmail(email) });
}

export async function contarEnvios(
  email: string,
  tipo: TipoEmail,
  janelaMs: number,
  agora = new Date(),
): Promise<number> {
  const [r] = await db
    .select({ n: count() })
    .from(enviosEmail)
    .where(
      and(
        eq(enviosEmail.email, normalizarEmail(email)),
        eq(enviosEmail.tipo, tipo),
        gte(enviosEmail.criadoEm, inicioDaJanela(janelaMs, agora)),
      ),
    );
  return r?.n ?? 0;
}

export async function registrarEnvio(email: string, tipo: TipoEmail): Promise<void> {
  await db.insert(enviosEmail).values({ email: normalizarEmail(email), tipo });
}

/** "Pedir de novo invalida": apaga os outros tokens de redefinição do mesmo usuário. */
export async function apagarOutrosTokensDeRedefinicao(userId: string, tokenAtual: string): Promise<void> {
  await db
    .delete(verification)
    .where(
      and(
        like(verification.identifier, "reset-password:%"),
        eq(verification.value, userId),
        ne(verification.identifier, `reset-password:${tokenAtual}`),
      ),
    );
}

/** Token que não foi enviado a ninguém não deve ficar válido no banco. */
export async function apagarToken(token: string): Promise<void> {
  await db.delete(verification).where(eq(verification.identifier, `reset-password:${token}`));
}

export async function temContaCredential(userId: string): Promise<boolean> {
  const [r] = await db
    .select({ n: count() })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
  return (r?.n ?? 0) > 0;
}

export async function gravarUltimoAcesso(userId: string): Promise<void> {
  await db.update(user).set({ ultimoAcessoEm: new Date() }).where(eq(user.id, userId));
}
