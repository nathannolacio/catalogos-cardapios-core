"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { user } from "@/db/schema";
import { ERRO_CONVITE, usarConvite, validarSenha } from "@/lib/acesso";
import { emailDoTokenDeRedefinicao } from "@/lib/redefinicao";
import { sessaoDaCliente } from "@/lib/cliente";

export type Estado = { erro?: string } | null;

const ERRO_GENERICO = "Não foi possível concluir. Tente de novo.";

async function entrarComSenha(email: string, senha: string) {
  await auth.api.signInEmail({ body: { email, password: senha } });
}

/** Passo 1 do convite: cria a senha, entra e segue para os termos. */
export async function criarSenhaPeloConvite(token: string, _: Estado, fd: FormData): Promise<Estado> {
  const senha = String(fd.get("senha") ?? "");
  const r = await usarConvite(token, senha);
  if ("erro" in r) {
    // Link que deixou de valer: recarrega a página, que mostra a tela de link inválido.
    if (r.erro === ERRO_CONVITE) redirect(`/painel/convite/${encodeURIComponent(token)}`);
    return { erro: r.erro };
  }
  try {
    await entrarComSenha(r.email, senha);
  } catch {
    return { erro: ERRO_GENERICO };
  }
  redirect("/painel/termos");
}

/** Redefinir senha: troca a senha (encerra as outras sessões), entra e vai para o painel. */
export async function redefinirSenha(token: string, _: Estado, fd: FormData): Promise<Estado> {
  const senha = String(fd.get("senha") ?? "");
  const email = await emailDoTokenDeRedefinicao(token);
  if (!email) redirect(`/painel/redefinir?token=${encodeURIComponent(token)}`);
  const erroSenha = validarSenha(senha, email);
  if (erroSenha) return { erro: erroSenha };
  try {
    await auth.api.resetPassword({ body: { newPassword: senha, token } });
  } catch {
    redirect(`/painel/redefinir?token=${encodeURIComponent(token)}`);
  }
  try {
    await entrarComSenha(email, senha);
  } catch {
    redirect("/painel/entrar");
  }
  redirect("/painel");
}

/** Passo 2: grava o aceite dos termos. */
export async function aceitarTermos(_: Estado, fd: FormData): Promise<Estado> {
  const sessao = await sessaoDaCliente();
  if (fd.get("aceito") !== "on") return { erro: "Marque a caixa para aceitar os termos." };
  await db.update(user).set({ termosAceitosEm: new Date() }).where(eq(user.id, sessao.user.id));
  redirect("/painel");
}
