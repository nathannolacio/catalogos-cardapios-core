import type { TipoCatalogo } from "@/db/schema";

/**
 * 007 r6: textos do painel e do admin conforme o tipo. Frases com artigo ou concordância ficam inteiras
 * (nunca montadas), porque "solicitação" é feminino e "pedido" é masculino.
 * O conjunto "servicos" tem que continuar igual aos textos de antes da 007 (r2).
 */
const SERVICOS = {
  item: "serviço",
  itens: "serviços",
  Item: "Serviço",
  Itens: "Serviços",
  novoItem: "Novo serviço",
  editarItem: "Editar serviço",
  semItens: "Você ainda não cadastrou serviços.",
  nenhumNaCategoria: "Nenhum serviço nesta categoria",
  categoriaDesativada: "Categoria desativada: nenhum destes serviços aparece no site",
  itemSalvoSemFoto: "O serviço foi salvo sem a foto.",
  pedido: "solicitação",
  pedidos: "solicitações",
  Pedido: "Solicitação",
  Pedidos: "Solicitações",
  nenhumPedido: "Nenhuma solicitação",
  semPedidoItem: "Sem serviço",
  tipo: "Serviços",
} as const;

export type Vocabulario = { [K in keyof typeof SERVICOS]: string };

const PRODUTOS: Vocabulario = {
  item: "produto",
  itens: "produtos",
  Item: "Produto",
  Itens: "Produtos",
  novoItem: "Novo produto",
  editarItem: "Editar produto",
  semItens: "Você ainda não cadastrou produtos.",
  nenhumNaCategoria: "Nenhum produto nesta categoria",
  categoriaDesativada: "Categoria desativada: nenhum destes produtos aparece no site",
  itemSalvoSemFoto: "O produto foi salvo sem a foto.",
  pedido: "pedido",
  pedidos: "pedidos",
  Pedido: "Pedido",
  Pedidos: "Pedidos",
  nenhumPedido: "Nenhum pedido",
  semPedidoItem: "Sem produto",
  tipo: "Produtos",
};

export function vocabulario(tipo: TipoCatalogo | null | undefined): Vocabulario {
  return tipo === "produtos" ? PRODUTOS : SERVICOS;
}

/** "1 serviço" / "3 produtos". */
export function contarItens(v: Vocabulario, n: number): string {
  return `${n} ${n === 1 ? v.item : v.itens}`;
}

/** 007 r7: duração só existe no tipo Serviços. */
export const usaDuracao = (tipo: TipoCatalogo | null | undefined) => tipo !== "produtos";
