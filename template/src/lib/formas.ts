import { formatarPreco } from "./formato";
import type { FormaVendaPublica, RegrasVenda } from "./tipos";

/** Textos de formas de venda, atacado e faixa do topo (008). Só Produtos. */

type Modo = RegrasVenda["atacado"];

function semAcento(t: string): string {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
}

/** "Caixa" + "com 50" → "Caixa com 50". */
export function nomeDaForma(
  f: Pick<FormaVendaPublica, "nome" | "detalhe">,
): string {
  return f.detalhe ? `${f.nome} ${f.detalhe}` : f.nome;
}

/** r12: uma forma só, chamada "Unidade" e sem detalhe, mostra só o preço. */
export function soPreco(formas: FormaVendaPublica[]): boolean {
  return (
    formas.length === 1 &&
    !formas[0].detalhe &&
    semAcento(formas[0].nome) === "unidade"
  );
}

/** r13 e decisão do Nathan: "Atacado: R$ 2,00 a partir de 10" (quantidade) ou "Atacado: R$ 20,00" (valor). */
export function textoAtacado(f: FormaVendaPublica, modo: Modo): string | null {
  if (modo === "nao" || f.precoCentavos == null || f.atacadoCentavos == null)
    return null;
  const preco = formatarPreco(f.atacadoCentavos);
  if (modo === "valor") return `Atacado: ${preco}`;
  return f.atacadoQtd != null
    ? `Atacado: ${preco} a partir de ${f.atacadoQtd}`
    : null;
}

export type LinhaForma = {
  /** Texto principal da linha. Na forma principal, é o preço. */
  preco: string;
  /** Nome da forma (vazio quando só o preço aparece). */
  nome: string;
  atacado: string | null;
};

/**
 * Linhas do item: a primeira é a principal ("R$ 2,50 · Unidade"), as demais "Caixa com 50 · R$ 95,00".
 * `principal` guarda o preço em destaque; `outras` vêm abaixo, sem botão.
 */
export function linhasDeFormas(
  formas: FormaVendaPublica[],
  modo: Modo,
): { principal: LinhaForma; outras: LinhaForma[] } | null {
  if (formas.length === 0) return null;
  const linha = (f: FormaVendaPublica, mostrarNome: boolean): LinhaForma => ({
    preco: formatarPreco(f.precoCentavos),
    nome: mostrarNome ? nomeDaForma(f) : "",
    atacado: textoAtacado(f, modo),
  });
  return {
    principal: linha(formas[0], !soPreco(formas)),
    outras: formas.slice(1).map((f) => linha(f, true)),
  };
}

/** r14: frases da faixa do topo, na ordem; vazio = faixa não aparece. */
export function frasesDaFaixa(regras: RegrasVenda | undefined): string[] {
  if (!regras) return [];
  const frases: string[] = [];
  if (regras.pedidoMinimoCentavos != null && regras.pedidoMinimoCentavos > 0) {
    frases.push(`Pedido mínimo: ${formatarPreco(regras.pedidoMinimoCentavos)}`);
  }
  if (regras.atacado === "valor" && regras.atacadoAPartirDeCentavos != null) {
    frases.push(
      `Preço de atacado em pedidos a partir de ${formatarPreco(regras.atacadoAPartirDeCentavos)}`,
    );
  }
  return frases;
}
