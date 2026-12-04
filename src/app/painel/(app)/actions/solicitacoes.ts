"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { exigirClienteEscrita } from "@/lib/cliente";
import { apagar, mudarStatus, STATUS } from "@/lib/solicitacoes-painel";

const entrada = z.object({ id: z.uuid(), status: z.enum(STATUS as [string, ...string[]]) });

/** Suspensa: exigirClienteEscrita lança e nada é gravado. O tenant vem da sessão. */
export async function mudarStatusAction(id: string, status: string) {
  const { tenant } = await exigirClienteEscrita();
  const v = entrada.safeParse({ id, status });
  if (!v.success) return { ok: false as const, erro: "Pedido inválido." };
  const ok = await mudarStatus(tenant.id, v.data.id, v.data.status as (typeof STATUS)[number]);
  if (!ok) return { ok: false as const, erro: "Pedido não encontrado." };
  revalidatePath("/painel/solicitacoes");
  return { ok: true as const };
}

export async function apagarAction(id: string) {
  const { tenant } = await exigirClienteEscrita();
  if (!z.uuid().safeParse(id).success) return { ok: false as const, erro: "Pedido inválido." };
  const ok = await apagar(tenant.id, id);
  if (!ok) return { ok: false as const, erro: "Pedido não encontrado." };
  revalidatePath("/painel/solicitacoes");
  return { ok: true as const };
}
