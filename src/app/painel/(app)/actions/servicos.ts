"use server";

import {
  apagarServico as apagar,
  ativarServico,
  criarServico as criar,
  moverItem,
  salvarServico as salvar,
  type ResultadoDados,
} from "@/lib/catalogo-dados";
import { comEscrita } from "./_comum";

const CAMINHOS = ["/painel/catalogo", "/painel/catalogo/categorias"];

export async function criarServico(fd: FormData): Promise<ResultadoDados> {
  return comEscrita((t) => criar(t, Object.fromEntries(fd)), CAMINHOS);
}

export async function salvarServico(id: string, fd: FormData): Promise<ResultadoDados> {
  return comEscrita((t) => salvar(t, String(id), Object.fromEntries(fd)), CAMINHOS);
}

export async function moverServico(id: string, direcao: "cima" | "baixo"): Promise<ResultadoDados> {
  return comEscrita(
    async (t) =>
      direcao !== "cima" && direcao !== "baixo"
        ? { erro: "Movimento inválido." }
        : (await moverItem(t, "servicos", String(id), direcao))
          ? { ok: true }
          : { erro: "Não foi possível mover." },
    CAMINHOS,
  );
}

export async function alternarServico(id: string, ativo: boolean): Promise<ResultadoDados> {
  return comEscrita((t) => ativarServico(t, String(id), !!ativo), CAMINHOS);
}

export async function apagarServico(id: string): Promise<ResultadoDados> {
  return comEscrita((t) => apagar(t, String(id)), CAMINHOS);
}
