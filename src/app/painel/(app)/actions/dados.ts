"use server";

import { salvarDadosNegocio, type ResultadoDados } from "@/lib/catalogo-dados";
import { salvarRegrasVenda as gravarRegras } from "@/lib/formas-venda";
import { comEscrita } from "./_comum";

export async function salvarDados(formData: FormData): Promise<ResultadoDados> {
  const entrada = Object.fromEntries(formData.entries());
  return comEscrita((tenantId) => salvarDadosNegocio(tenantId, entrada), ["/painel/dados", "/painel/catalogo"]);
}

/** 008: regras de venda (atacado e pedido mínimo). Recusa clientes de Serviços. */
export async function salvarRegrasVenda(formData: FormData): Promise<ResultadoDados> {
  const entrada = Object.fromEntries(formData.entries());
  return comEscrita((tenantId) => gravarRegras(tenantId, entrada), ["/painel/dados", "/painel/catalogo"]);
}
