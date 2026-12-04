"use server";

import { salvarDadosNegocio, type ResultadoDados } from "@/lib/catalogo-dados";
import { comEscrita } from "./_comum";

export async function salvarDados(formData: FormData): Promise<ResultadoDados> {
  const entrada = Object.fromEntries(formData.entries());
  return comEscrita((tenantId) => salvarDadosNegocio(tenantId, entrada), ["/painel/dados", "/painel/catalogo"]);
}
