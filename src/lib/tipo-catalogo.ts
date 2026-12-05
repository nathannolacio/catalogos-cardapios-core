import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenants, type TipoCatalogo } from "@/db/schema";

export const TIPOS_CATALOGO = ["servicos", "produtos"] as const satisfies readonly TipoCatalogo[];

export const MSG_ESCOLHA_TIPO = "Escolha o tipo do catálogo.";
export const MSG_TIPO_TRAVADO = "O tipo só muda em prévia. Volte para prévia para trocar.";

/** Valor do formulário -> tipo; qualquer outra coisa (inclusive vazio) = undefined. */
export function lerTipo(v: unknown): TipoCatalogo | undefined {
  const s = typeof v === "string" ? v : "";
  return (TIPOS_CATALOGO as readonly string[]).includes(s) ? (s as TipoCatalogo) : undefined;
}

/** 007 r3: o tipo só muda com a cliente em prévia. Nada é apagado (r4). */
export async function trocarTipo(tenantId: string, valor: unknown): Promise<{ ok: true } | { erro: string }> {
  const tipo = lerTipo(valor);
  if (!tipo) return { erro: MSG_ESCOLHA_TIPO };
  const [t] = await db.select({ status: tenants.status, tipo: tenants.tipo }).from(tenants).where(eq(tenants.id, tenantId));
  if (!t) return { erro: "Cliente não encontrada." };
  if (t.status !== "previa") return { erro: MSG_TIPO_TRAVADO };
  if (t.tipo !== tipo) await db.update(tenants).set({ tipo }).where(eq(tenants.id, tenantId));
  return { ok: true };
}
