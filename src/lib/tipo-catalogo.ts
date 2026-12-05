import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { tenants, type TipoCatalogo } from "@/db/schema";
import { criarUnidadeParaItensSemForma } from "@/lib/formas-venda";

export const TIPOS_CATALOGO = ["servicos", "produtos"] as const satisfies readonly TipoCatalogo[];

import { MSG_ESCOLHA_TIPO, MSG_TIPO_TRAVADO } from "@/lib/tipo-catalogo-textos";

export { MSG_ESCOLHA_TIPO, MSG_TIPO_TRAVADO };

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
  if (t.tipo === tipo) return { ok: true };
  // A condição de prévia vai no próprio UPDATE: se o status mudou no meio, nada é gravado.
  // 008: virar Produtos cria a forma "Unidade" dos itens que ainda não têm forma, na mesma transação.
  const r = await db.transaction(async (tx) => {
    const feito = await tx
      .update(tenants)
      .set({ tipo })
      .where(and(eq(tenants.id, tenantId), eq(tenants.status, "previa")))
      .returning({ id: tenants.id });
    if (feito.length && tipo === "produtos") await criarUnidadeParaItensSemForma(tx, tenantId);
    return feito;
  });
  return r.length ? { ok: true } : { erro: MSG_TIPO_TRAVADO };
}
