"use server";

import { randomUUID, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/db";
import { user, account } from "@/db/schema";

export type Estado = { erro?: string } | undefined;

export async function existeAdmin() {
  const [u] = await db.select({ id: user.id }).from(user).where(eq(user.role, "admin")).limit(1);
  return !!u;
}

function codigoConfere(informado: string) {
  const esperado = process.env.ADMIN_SETUP_TOKEN ?? "";
  if (esperado.length < 16) return false;
  const a = Buffer.from(informado);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Cria o primeiro admin. Só funciona enquanto não existe nenhum admin e com o ADMIN_SETUP_TOKEN certo. */
export async function criarPrimeiroAdmin(_prev: Estado, fd: FormData): Promise<Estado> {
  if (await existeAdmin()) return { erro: "Já existe um admin. Use a tela de login." };
  if (!codigoConfere(String(fd.get("codigo") ?? ""))) return { erro: "Código de configuração inválido." };

  const nome = String(fd.get("nome") ?? "").trim() || "Admin";
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const senha = String(fd.get("senha") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erro: "E-mail inválido." };
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };

  const [existente] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
  if (existente) return { erro: "Esse e-mail já tem conta." };

  const id = randomUUID();
  await db.insert(user).values({ id, name: nome, email, emailVerified: true, role: "admin" });
  await db.insert(account).values({
    id: randomUUID(),
    accountId: id,
    providerId: "credential",
    userId: id,
    password: await hashPassword(senha),
  });
  redirect("/admin/login?criado=1");
}
