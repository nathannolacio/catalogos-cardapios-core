"use server";

import {
  apagarCategoria as apagar,
  ativarCategoria,
  criarCategoria as criar,
  moverItem,
  renomearCategoria as renomear,
  type ResultadoDados,
} from "@/lib/catalogo-dados";
import { comEscrita } from "./_comum";

export async function criarCategoria(nome: string): Promise<ResultadoDados> {
  return comEscrita((t) => criar(t, String(nome ?? "")));
}

export async function renomearCategoria(id: string, nome: string): Promise<ResultadoDados> {
  return comEscrita((t) => renomear(t, String(id), String(nome ?? "")));
}

export async function moverCategoria(id: string, direcao: "cima" | "baixo"): Promise<ResultadoDados> {
  return comEscrita(async (t) =>
    direcao !== "cima" && direcao !== "baixo"
      ? { erro: "Movimento inválido." }
      : (await moverItem(t, "categorias", String(id), direcao))
        ? { ok: true }
        : { erro: "Não foi possível mover." },
  );
}

export async function alternarCategoria(id: string, ativo: boolean): Promise<ResultadoDados> {
  return comEscrita((t) => ativarCategoria(t, String(id), !!ativo));
}

export async function apagarCategoria(id: string): Promise<ResultadoDados> {
  return comEscrita((t) => apagar(t, String(id)));
}
