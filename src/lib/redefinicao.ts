import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { user, verification } from "@/db/schema";

/** E-mail da conta dona de um token de redefinição ainda válido; null se não valer. */
export async function emailDoTokenDeRedefinicao(token: string): Promise<string | null> {
  if (!token) return null;
  const [v] = await db
    .select()
    .from(verification)
    .where(and(eq(verification.identifier, `reset-password:${token}`), gt(verification.expiresAt, new Date())))
    .limit(1);
  if (!v) return null;
  const [u] = await db.select().from(user).where(eq(user.id, v.value)).limit(1);
  return u?.email ?? null;
}
