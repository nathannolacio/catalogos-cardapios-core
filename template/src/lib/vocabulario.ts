import type { TipoCatalogo } from "./tipos";

/**
 * 007 r6: textos do site conforme o tipo do catálogo. Frases com artigo ficam inteiras (nunca montadas),
 * porque "solicitação" é feminino e "pedido" é masculino. O conjunto "servicos" é igual aos textos de antes (r2).
 */
const SERVICOS = {
  item: "serviço",
  itens: "serviços",
  subtitulo: "Serviços e preços",
  outros: "Outros serviços",
  /** Rótulo da lista única, sem categoria (acessibilidade). */
  rotuloLista: "Serviços",
  botao: "Solicitar",
  tituloFolha: "Solicitar serviço",
  criada: "Solicitação criada",
  buscar: "Buscar serviços",
  nenhumEncontrado: (q: string) => `Nenhum serviço encontrado para “${q}”.`,
  emBreve: "Os serviços e preços aparecem aqui em breve.",
  metaTitulo: (nome: string) => `${nome} · serviços e preços`,
  metaDescricao: (nome: string) => `Serviços e preços de ${nome}.`,
  itemIndisponivel: "Este serviço não está mais disponível.",
};

export type VocabularioSite = typeof SERVICOS;

const PRODUTOS: VocabularioSite = {
  item: "produto",
  itens: "produtos",
  subtitulo: "Produtos e preços",
  outros: "Outros produtos",
  rotuloLista: "Produtos",
  // Até a spec 009 (carrinho), "Adicionar" abre a mesma folha de um item só.
  botao: "Adicionar",
  tituloFolha: "Fazer pedido",
  criada: "Pedido criado",
  buscar: "Buscar produtos",
  nenhumEncontrado: (q: string) => `Nenhum produto encontrado para “${q}”.`,
  emBreve: "Os produtos e preços aparecem aqui em breve.",
  metaTitulo: (nome: string) => `${nome} · produtos e preços`,
  metaDescricao: (nome: string) => `Produtos e preços de ${nome}.`,
  itemIndisponivel: "Este produto não está mais disponível.",
};

/** Sem `tipo` (core antigo) = Serviços. */
export function vocabulario(tipo: TipoCatalogo | undefined | null): VocabularioSite {
  return tipo === "produtos" ? PRODUTOS : SERVICOS;
}

export function contar(v: VocabularioSite, n: number): string {
  return `${n} ${n === 1 ? v.item : v.itens}`;
}
