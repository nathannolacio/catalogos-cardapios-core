"use client";

import Link from "next/link";
import { useTransition } from "react";
import { moverServico } from "../actions/servicos";
import { BotaoAcao } from "@/components/painel/botao-acao";
import { useToast } from "@/components/painel/toast";
import { MSG_SUSPENSA } from "@/lib/cliente-regras";
import { contarItens, type Vocabulario } from "@/lib/vocabulario";

export type ItemServico = {
  id: string;
  nome: string;
  preco: string;
  /** 008: "N formas" quando o produto tem mais de uma. */
  formas?: string | null;
  duracao: string | null;
  fotoUrl: string | null;
  ativo: boolean;
  categoria: string;
  categoriaAtiva: boolean;
  primeiro: boolean;
  ultimo: boolean;
};
export type GrupoServicos = { chave: string; titulo: string; ativa: boolean; itens: ItemServico[] };

function Miniatura({ item, lado }: { item: ItemServico; lado: number }) {
  const estilo = { width: lado, height: lado };
  return item.fotoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.fotoUrl} alt="" loading="lazy" style={estilo} className="shrink-0 rounded-[10px] bg-[#F4F4F5] object-cover" />
  ) : (
    <span aria-hidden="true" style={estilo} className="shrink-0 rounded-[10px] border border-dashed border-[#D4D4D8] bg-[#F4F4F5]" />
  );
}

const seta = "flex h-10 w-10 items-center justify-center rounded-[10px] text-[#52525B] hover:bg-[#F4F4F5] disabled:opacity-30 disabled:hover:bg-transparent";

export function ListaServicos({
  grupos,
  somenteLeitura,
  vocab,
  comDuracao = true,
}: {
  grupos: GrupoServicos[];
  somenteLeitura: boolean;
  vocab: Vocabulario;
  /** 007 r7: sem a coluna Duração no tipo Produtos. */
  comDuracao?: boolean;
}) {
  const colunas = comDuracao
    ? "grid-cols-[minmax(0,2.4fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.4fr)_88px]"
    : "grid-cols-[minmax(0,2.4fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1.4fr)_88px]";
  const [pendente, iniciar] = useTransition();
  const { toast, mostrar } = useToast();

  function mover(id: string, direcao: "cima" | "baixo") {
    iniciar(async () => {
      const r = await moverServico(id, direcao);
      if ("erro" in r) mostrar(r.erro);
    });
  }

  function Setas({ item }: { item: ItemServico }) {
    return (
      <div className="flex shrink-0 items-center">
        <BotaoAcao variante="nenhuma" semDica somenteLeitura={somenteLeitura} disabled={pendente || item.primeiro} onClick={() => mover(item.id, "cima")} aria-label={`Subir ${item.nome}`} className={seta}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </BotaoAcao>
        <BotaoAcao variante="nenhuma" semDica somenteLeitura={somenteLeitura} disabled={pendente || item.ultimo} onClick={() => mover(item.id, "baixo")} aria-label={`Descer ${item.nome}`} className={seta}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
        </BotaoAcao>
      </div>
    );
  }

  return (
    <>
      {somenteLeitura && <p className="m-0 mb-3 text-[13px] text-[#71717A]">{MSG_SUSPENSA}</p>}

      {/* Celular: cartões por categoria */}
      <div className="flex flex-col gap-3 md:hidden">
        {grupos.map((g) => (
          <section key={g.chave} aria-label={g.titulo} className="rounded-2xl border border-[#EBEBED] bg-white px-3.5">
            <div className="flex items-baseline justify-between gap-3 pb-1.5 pt-3.5">
              <h2 className="m-0 min-w-0 truncate text-base font-semibold">{g.titulo}</h2>
              <span className="shrink-0 text-[13px] text-[#71717A]">{contarItens(vocab, g.itens.length)}</span>
            </div>
            {!g.ativa && <p className="m-0 mb-2 rounded-[10px] bg-[#F4F4F5] px-2.5 py-2 text-[13px] text-[#52525B]">{vocab.categoriaDesativada}</p>}
            {g.itens.length === 0 && <p className="m-0 pb-4 pt-1 text-[13px] text-[#71717A]">{vocab.nenhumNaCategoria}</p>}
            {g.itens.map((it, i) => (
              <div key={it.id} className={`flex min-h-16 items-center gap-1 py-2 ${i < g.itens.length - 1 ? "border-b border-[#F0F0F1]" : ""}`}>
                <Link href={`/painel/catalogo/servicos/${it.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-1 text-[#18181B] no-underline">
                  <Miniatura item={it} lado={44} />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[15px] font-semibold ${it.ativo ? "" : "text-[#71717A]"}`}>{it.nome}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-[#52525B]">
                      <span className="whitespace-nowrap">{[it.preco, it.formas, it.duracao].filter(Boolean).join(" · ")}</span>
                      {!it.ativo && <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-[7px] text-[11px] font-semibold text-[#52525B]">Desativado</span>}
                    </span>
                  </span>
                </Link>
                <Setas item={it} />
              </div>
            ))}
          </section>
        ))}
      </div>

      {/* Computador: tabela */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#EBEBED] bg-white md:block">
        <div className={`grid ${colunas} gap-4 border-b border-[#F0F0F1] bg-[#FAFAFA] px-5 py-3 text-xs font-semibold text-[#71717A]`}>
          <span>{vocab.Item}</span><span>Categoria</span><span>Preço</span>{comDuracao && <span>Duração</span>}<span>Situação</span><span className="sr-only">Ordem</span>
        </div>
        {grupos.every((g) => g.itens.length === 0) && <p className="m-0 px-5 py-6 text-sm text-[#71717A]">{vocab.nenhumNaCategoria}</p>}
        {grupos.flatMap((g) => g.itens).map((it, i, todos) => {
          const situacao = !it.ativo ? "Desativado" : !it.categoriaAtiva ? "Categoria desativada" : "No site";
          return (
            <div key={it.id} className={`grid ${colunas} items-center gap-4 px-5 py-2.5 ${i < todos.length - 1 ? "border-b border-[#F0F0F1]" : ""}`}>
              <Link href={`/painel/catalogo/servicos/${it.id}`} className="flex min-w-0 items-center gap-3 text-[#18181B] no-underline">
                <Miniatura item={it} lado={36} />
                <span className={`truncate text-sm font-semibold ${it.ativo ? "" : "text-[#71717A]"}`}>{it.nome}</span>
              </Link>
              <span className="truncate text-sm text-[#52525B]">{it.categoria}</span>
              <span className="text-sm">{it.preco}{it.formas && <span className="text-[#71717A]"> · {it.formas}</span>}</span>
              {comDuracao && <span className="text-sm text-[#52525B]">{it.duracao ?? "—"}</span>}
              <span>
                <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-[9px] text-xs font-semibold ${situacao === "No site" ? "bg-[#18181B] text-white" : "border border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B]"}`}>{situacao}</span>
              </span>
              <Setas item={it} />
            </div>
          );
        })}
      </div>
      {toast}
    </>
  );
}
