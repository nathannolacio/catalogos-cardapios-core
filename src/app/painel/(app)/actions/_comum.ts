import "server-only";
import { revalidatePath } from "next/cache";
import { ErroDeAcesso, exigirClienteEscrita } from "@/lib/cliente";
import type { ResultadoDados } from "@/lib/catalogo-dados";

/** Roda a action com a checagem da cliente (tenant da sessão). Suspensa: devolve o erro de só leitura. */
export async function comEscrita(
  fn: (tenantId: string) => Promise<ResultadoDados>,
  caminhos: string[] = ["/painel/catalogo", "/painel/catalogo/categorias"],
): Promise<ResultadoDados> {
  try {
    const { tenant } = await exigirClienteEscrita();
    const r = await fn(tenant.id);
    if ("ok" in r) for (const c of caminhos) revalidatePath(c);
    return r;
  } catch (e) {
    if (e instanceof ErroDeAcesso) return { erro: e.message, campos: {} };
    throw e;
  }
}
