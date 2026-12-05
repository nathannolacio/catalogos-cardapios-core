import { casa } from "@/lib/busca";

/** 007 r12: filtra os grupos do catálogo do painel pelo nome do item (grupos que ficam vazios saem). */
export function filtrarGrupos<G extends { itens: { nome: string }[] }>(grupos: G[], consulta: string): G[] {
  return grupos.map((g) => ({ ...g, itens: g.itens.filter((it) => casa(consulta, it.nome)) })).filter((g) => g.itens.length > 0);
}
