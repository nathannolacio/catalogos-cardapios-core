import { casa } from "@/lib/busca";

export type ClienteLista = {
  id: string;
  nome: string;
  /** Endereço do site sem protocolo (ou o slug, sem modelo de URL configurado). */
  endereco: string;
  tipo: "servicos" | "produtos";
  status: "previa" | "ativo" | "suspenso";
  plano: "start" | "pro";
};

/** Endereço mostrado na lista: URL do site sem protocolo e sem barra final; sem URL, o slug. */
export function enderecoDaCliente(slug: string, url: string | undefined): string {
  if (!url) return slug;
  return url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").replace(/\/+$/, "") || slug;
}

/** Filtra clientes por nome ou endereço (ignora maiúsculas, acentos e ordem das palavras). */
export function filtrarClientes<T extends { nome: string; endereco: string }>(lista: T[], consulta: string): T[] {
  return lista.filter((c) => casa(consulta, c.nome, c.endereco));
}

export type ItemCatalogo = {
  id: string;
  nome: string;
  /** Já formatado ("R$ 12,00" ou "Sob consulta"). */
  preco: string;
  fotoUrl: string | null;
  ativo: boolean;
  primeiro: boolean;
  ultimo: boolean;
};

export type GrupoCatalogo = {
  chave: string;
  titulo: string;
  /** null = "Sem categoria" ou lista única. */
  categoriaId: string | null;
  ativa: boolean;
  /** Cliente sem categorias: um só grupo, sem título nem "+ Produto aqui" por categoria. */
  unica: boolean;
  itens: ItemCatalogo[];
};

type CategoriaEntrada = { id: string; nome: string; ativo: boolean };
type ItemEntrada = { id: string; nome: string; preco: string; fotoUrl: string | null; ativo: boolean; categoriaId: string | null };

/**
 * Monta os grupos do Catálogo. `categorias` e `itens` já chegam na ordem (ordem, created_at, id).
 * "Sem categoria" vai no fim e só existe se houver itens; sem categorias é uma lista única.
 * Categorias vazias aparecem (para o "+ Produto aqui"). Item de categoria desconhecida cai em "Sem categoria".
 */
export function montarGrupos(categorias: CategoriaEntrada[], itens: ItemEntrada[]): GrupoCatalogo[] {
  const marcar = (lista: ItemEntrada[]): ItemCatalogo[] =>
    lista.map((i, k) => ({
      id: i.id,
      nome: i.nome,
      preco: i.preco,
      fotoUrl: i.fotoUrl,
      ativo: i.ativo,
      primeiro: k === 0,
      ultimo: k === lista.length - 1,
    }));
  if (categorias.length === 0) {
    return itens.length === 0
      ? []
      : [{ chave: "todos", titulo: "", categoriaId: null, ativa: true, unica: true, itens: marcar(itens) }];
  }
  const ids = new Set(categorias.map((c) => c.id));
  const grupos: GrupoCatalogo[] = categorias.map((c) => ({
    chave: c.id,
    titulo: c.nome,
    categoriaId: c.id,
    ativa: c.ativo,
    unica: false,
    itens: marcar(itens.filter((i) => i.categoriaId === c.id)),
  }));
  const sem = itens.filter((i) => !i.categoriaId || !ids.has(i.categoriaId));
  if (sem.length > 0) {
    grupos.push({ chave: "sem", titulo: "Sem categoria", categoriaId: null, ativa: true, unica: false, itens: marcar(sem) });
  }
  return grupos;
}

/** Busca por nome (inclui ocultos); grupos sem resultado somem. Sem texto, devolve tudo. */
export function filtrarGrupos(grupos: GrupoCatalogo[], consulta: string): GrupoCatalogo[] {
  if (!consulta.trim()) return grupos;
  return grupos
    .map((g) => ({ ...g, itens: g.itens.filter((i) => casa(consulta, i.nome)) }))
    .filter((g) => g.itens.length > 0);
}
