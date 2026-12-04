import type { Catalogo, ResultadoCatalogo } from "./tipos";

/**
 * Interpreta a resposta da API (função pura, testável).
 * 200 disponível → catalogo; 200 indisponível → suspenso; 404 → nao-encontrado.
 * Qualquer outra coisa (5xx, JSON inválido) lança erro, para a revalidação manter
 * a última versão boa; no build não há versão boa, então devolve "fora".
 */
export function interpretarResposta(
  status: number,
  texto: string,
  opcoes: { noBuild?: boolean } = {},
): ResultadoCatalogo {
  try {
    if (status === 404) return { estado: "nao-encontrado" };
    if (status !== 200) throw new Error(`API respondeu ${status}`);
    const corpo = JSON.parse(texto) as { disponivel?: boolean; negocio?: unknown } | null;
    if (!corpo || typeof corpo !== "object") throw new Error("Resposta inválida da API");
    if (corpo.disponivel === false) return { estado: "suspenso" };
    if (corpo.disponivel !== true || !corpo.negocio) throw new Error("Resposta inválida da API");
    return { estado: "catalogo", catalogo: corpo as unknown as Catalogo };
  } catch (e) {
    if (opcoes.noBuild) return { estado: "fora" };
    throw e;
  }
}

export async function carregarCatalogo(): Promise<ResultadoCatalogo> {
  const noBuild = process.env.NEXT_PHASE === "phase-production-build";
  try {
    const base = process.env.NEXT_PUBLIC_CORE_API_URL;
    const cliente = process.env.NEXT_PUBLIC_CLIENTE;
    if (!base || !cliente) throw new Error("NEXT_PUBLIC_CORE_API_URL e NEXT_PUBLIC_CLIENTE são obrigatórias");
    const res = await fetch(`${base.replace(/\/$/, "")}/api/catalogo/${encodeURIComponent(cliente)}`, {
      next: { revalidate: 30 },
    });
    return interpretarResposta(res.status, await res.text(), { noBuild });
  } catch (e) {
    if (noBuild) return { estado: "fora" };
    throw e;
  }
}
