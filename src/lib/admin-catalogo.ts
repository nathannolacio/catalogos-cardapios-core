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
