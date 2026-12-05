"use client";

import Link from "next/link";
import { useState } from "react";
import { termos } from "@/lib/busca";
import { filtrarGrupos } from "@/lib/busca-painel";
import type { Vocabulario } from "@/lib/vocabulario";
import { ListaServicos, type GrupoServicos } from "./lista-servicos";

type Chip = { chave: string; titulo: string };

/** 007 r12: busca por nome sempre visível; enquanto há texto, o filtro de categorias some e a busca vale para todas. */
export function CatalogoBusca({
  grupos,
  visiveis,
  chips,
  ativo,
  somenteLeitura,
  vocab,
  comDuracao,
}: {
  grupos: GrupoServicos[];
  visiveis: GrupoServicos[];
  chips: Chip[];
  ativo?: string;
  somenteLeitura: boolean;
  vocab: Vocabulario;
  comDuracao: boolean;
}) {
  const [busca, setBusca] = useState("");
  const buscando = termos(busca).length > 0;
  const resultado = buscando ? filtrarGrupos(grupos, busca) : visiveis;

  return (
    <>
      <div role="search" className={`mt-3 flex h-11 items-center gap-2 rounded-[10px] border bg-white pl-3 ${busca ? "border-[#18181B]" : "border-[#E4E4E7]"} focus-within:border-[#18181B] focus-within:shadow-[0_0_0_3px_rgba(24,24,27,0.08)]`}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#71717A" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          maxLength={80}
          aria-label={`Buscar ${vocab.itens}`}
          placeholder={`Buscar ${vocab.itens}`}
          className="min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {busca && (
          <button type="button" onClick={() => setBusca("")} aria-label="Limpar busca" className="flex h-11 w-11 shrink-0 items-center justify-center text-[#52525B]">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        )}
      </div>

      {!busca && chips.length > 1 && (
        <nav aria-label="Filtrar por categoria" className="-mx-4 flex gap-1 overflow-x-auto whitespace-nowrap px-4 py-3 md:mx-0 md:px-0">
          {chips.map((c) => {
            const on = (ativo ?? "") === c.chave;
            return (
              <Link
                key={c.chave || "todas"}
                href={c.chave ? `/painel/catalogo?categoria=${c.chave}` : "/painel/catalogo"}
                aria-current={on ? "true" : undefined}
                className={`inline-flex h-9 shrink-0 items-center rounded-[10px] px-3 text-[13px] no-underline ${on ? "border border-[#E4E4E7] bg-white font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.06)]" : "font-medium text-[#52525B]"}`}
              >
                {c.titulo}
              </Link>
            );
          })}
        </nav>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {buscando ? (resultado.length === 0 ? `Nenhum ${vocab.item} encontrado.` : `${resultado.reduce((n, g) => n + g.itens.length, 0)} encontrados.`) : ""}
      </p>
      <div className={!busca && chips.length > 1 ? "" : "mt-3"}>
        {buscando && resultado.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-[#EBEBED] bg-white px-5 py-8 text-center">
            <p className="m-0 max-w-[300px] text-sm text-[#52525B] [overflow-wrap:anywhere]">Nenhum {vocab.item} encontrado para “{busca.trim()}”.</p>
            <button type="button" onClick={() => setBusca("")} className="mt-4 h-11 rounded-[10px] border border-[#E4E4E7] px-4 text-sm font-medium">Limpar busca</button>
          </div>
        ) : (
          <ListaServicos grupos={resultado} somenteLeitura={somenteLeitura} vocab={vocab} comDuracao={comDuracao} />
        )}
      </div>
    </>
  );
}
