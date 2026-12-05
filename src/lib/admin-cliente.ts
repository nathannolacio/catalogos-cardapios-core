import { cache } from "react";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenants } from "@/db/schema";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Cliente da rota do admin: id inválido ou inexistente cai em "Cliente não encontrada" (notFound). */
export const clienteOuNotFound = cache(async (id: string) => {
  if (!UUID_RE.test(id)) notFound();
  const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
  if (!t) notFound();
  return t;
});
