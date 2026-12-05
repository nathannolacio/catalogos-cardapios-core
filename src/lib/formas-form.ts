import type { AtacadoModo } from "@/db/schema";
import { MAX_FORMAS } from "@/lib/formas-venda";
import { precoParaInput } from "@/lib/formato";

// 008: estado do formulário das formas de venda (puro, sem React). O servidor valida em validarFormas.

export { MAX_FORMAS };
export const SUGESTOES_FORMA = ["Unidade", "Pacote", "Caixa", "Fardo", "Display", "Kg"] as const;

/** Forma como o formulário a guarda: tudo em texto, como o usuário digita. `chave` só serve de key no React. */
export type FormaForm = {
  chave: string;
  id?: string;
  nome: string;
  detalhe: string;
  preco: string;
  sobConsulta: boolean;
  atacado: string;
  atacadoQtd: string;
};

export type FormaSalva = {
  id: string;
  nome: string;
  detalhe: string | null;
  precoCentavos: number | null;
  atacadoCentavos: number | null;
  atacadoQtd: number | null;
};

let sequencia = 0;
const novaChave = () => `f${++sequencia}`;

export function formaNova(nome = ""): FormaForm {
  return { chave: novaChave(), nome, detalhe: "", preco: "", sobConsulta: false, atacado: "", atacadoQtd: "" };
}

/** Produto novo já vem com a forma "Unidade". */
export const formasDoProdutoNovo = (): FormaForm[] => [formaNova("Unidade")];

/**
 * Formas gravadas -> estado do formulário. A principal reflete `servicos.preco_centavos` (`precoItem`) quando
 * divergir, que é o preço que o resto do sistema lê. Sem formas gravadas, cria a "Unidade" com o preço do item.
 */
export function formasDoFormulario(salvas: FormaSalva[], precoItem: number | null): FormaForm[] {
  if (!salvas.length) return [{ ...formaNova("Unidade"), preco: precoParaInput(precoItem), sobConsulta: precoItem === null }];
  return salvas.map((f, i) => {
    const preco = i === 0 ? precoItem : f.precoCentavos;
    return {
      chave: novaChave(),
      id: f.id,
      nome: f.nome,
      detalhe: f.detalhe ?? "",
      preco: precoParaInput(preco),
      sobConsulta: preco === null,
      atacado: precoParaInput(f.atacadoCentavos),
      atacadoQtd: f.atacadoQtd === null ? "" : String(f.atacadoQtd),
    };
  });
}

/**
 * Depois de salvar: dá o id gravado às formas novas. `enviadas` é a lista como foi enviada e `ids` o que o servidor
 * gravou, na mesma ordem. Casa pela `chave`, então edições feitas depois do envio (inclusive reordenar) não se perdem.
 */
export function aprenderIds(atual: FormaForm[], enviadas: FormaForm[], ids: string[]): FormaForm[] {
  const porChave = new Map(enviadas.map((f, i) => [f.chave, ids[i]] as const));
  return atual.map((f) => (f.id || !porChave.get(f.chave) ? f : { ...f, id: porChave.get(f.chave) }));
}

/** JSON do campo `formas` (campos lidos por validarFormas). Em "Sob consulta" não vai preço nem atacado. */
export function serializarFormas(formas: FormaForm[], modo: AtacadoModo): string {
  return JSON.stringify(
    formas.map((f) => ({
      ...(f.id ? { id: f.id } : {}),
      nome: f.nome,
      detalhe: f.detalhe,
      preco: f.sobConsulta ? "" : f.preco,
      sobConsulta: f.sobConsulta,
      atacado: f.sobConsulta || modo === "nao" ? "" : f.atacado,
      atacadoQtd: f.sobConsulta || modo !== "quantidade" ? "" : f.atacadoQtd,
    })),
  );
}

export const podeAdicionar = (formas: FormaForm[]) => formas.length < MAX_FORMAS;
export const podeApagar = (formas: FormaForm[]) => formas.length > 1;

export function adicionarForma(formas: FormaForm[]): FormaForm[] {
  return podeAdicionar(formas) ? [...formas, formaNova()] : formas;
}

export function removerForma(formas: FormaForm[], i: number): FormaForm[] {
  return podeApagar(formas) && i >= 0 && i < formas.length ? formas.filter((_, j) => j !== i) : formas;
}

export function moverForma(formas: FormaForm[], i: number, direcao: "cima" | "baixo"): FormaForm[] {
  const j = direcao === "cima" ? i - 1 : i + 1;
  if (i < 0 || i >= formas.length || j < 0 || j >= formas.length) return formas;
  const copia = [...formas];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return copia;
}

/** Nome sugerido já escolhido (sem maiúsculas) -> destaca a pílula. */
export const pilulaAtiva = (nome: string, sugestao: string) => nome.trim().toLowerCase() === sugestao.toLowerCase();

/** Resumo para a lista do catálogo: "3 formas" quando há mais de uma. */
export const rotuloFormas = (n: number) => (n > 1 ? `${n} formas` : null);

/** Tira de `erros` as chaves `formas...` (depois de mexer na lista, os índices dos erros deixam de valer). */
export function semErrosDeFormas(erros: Record<string, string>, prefixo = "formas"): Record<string, string> {
  return Object.fromEntries(Object.entries(erros).filter(([k]) => k !== prefixo && !k.startsWith(`${prefixo}.`)));
}
