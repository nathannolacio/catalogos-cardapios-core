import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { tenants } from "@/db/schema";

export const ERRO_CLIENTE = "Cliente não encontrada.";

/** Devolve o id se for um uuid de cliente existente; senão null. */
export async function tenantDoAdmin(id: string): Promise<string | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const [t] = await db.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, id)).limit(1);
  return t?.id ?? null;
}

/** A confirmação de exclusão confere com o nome da cliente (sem espaços nas pontas). */
export function nomeConfere(digitado: string, nome: string): boolean {
  return digitado.trim() === nome.trim();
}
