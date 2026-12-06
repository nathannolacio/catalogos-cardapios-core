"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { alternarProdutoAdmin, moverProdutoAdmin } from "@/app/admin/catalogo-actions";
import { CampoBusca } from "@/components/admin/campo-busca";
import { EstadoVazio } from "@/components/admin/estado-vazio";
import { Interruptor } from "@/components/painel/interruptor";
import { useToast } from "@/components/painel/toast";
import { filtrarGrupos, type GrupoCatalogo, type ItemCatalogo } from "@/lib/admin-catalogo";
import { contarItens, type Vocabulario } from "@/lib/vocabulario";

const MSG_FALHA = "Não foi possível salvar. Tente de novo.";

function Icone({ d, tam = 16, traco = 1.8 }: { d: string; tam?: number; traco?: number }) {
  return (
    <svg aria-hidden="true" width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const BOTAO_SETA =
  "flex h-11 w-11 items-center justify-center rounded-controle text-texto-2 hover:bg-fundo disabled:opacity-30 disabled:hover:bg-transparent";

export function CatalogoLista({
  tenantId,
  grupos,
  totalItens,
  totalCategorias,
  vocab,
  abertoId,
}: {
  tenantId: string;
  grupos: GrupoCatalogo[];
  totalItens: number;
  totalCategorias: number;
  vocab: Vocabulario;
  /** Produto aberto no painel ao lado (computador): fica destacado. */
  abertoId?: string;
}) {
  const [busca, setBusca] = useState("");
  const [ordenar, setOrdenar] = useState(false);
  // Visível otimista: vale até a página trazer dados novos.
  const [otimista, setOtimista] = useState<{ base: GrupoCatalogo[]; ativos: Record<string, boolean> }>({ base: grupos, ativos: {} });
  const ativos = otimista.base === grupos ? otimista.ativos : {};
  const [movendo, mover] = useTransition();
  const { toast, mostrar } = useToast();

  const base = `/admin/clientes/${tenantId}/catalogo`;
  const novo = `${base}?produto=novo`;
  const texto = busca.trim();
  const comEstado = grupos.map((g) => ({ ...g, itens: g.itens.map((i) => ({ ...i, ativo: ativos[i.id] ?? i.ativo })) }));
  const visiveis = filtrarGrupos(comEstado, busca);

  async function alternar(item: ItemCatalogo, ativo: boolean) {
    const definir = (v: boolean) => setOtimista((o) => ({ base: grupos, ativos: { ...(o.base === grupos ? o.ativos : {}), [item.id]: v } }));
    definir(ativo);
    try {
      const r = await alternarProdutoAdmin(tenantId, item.id, ativo);
      if ("erro" in r) {
        definir(!ativo);
        mostrar(r.erro);
      } else {
        mostrar(ativo ? vocab.itemVisivel : vocab.itemOculto);
      }
    } catch {
      definir(!ativo);
      mostrar(MSG_FALHA);
    }
  }

  function mexer(id: string, direcao: "cima" | "baixo") {
    mover(async () => {
      try {
        const r = await moverProdutoAdmin(tenantId, id, direcao);
        if ("erro" in r) mostrar(r.erro);
      } catch {
        mostrar(MSG_FALHA);
      }
    });
  }

  const resumo =
    totalCategorias > 0
      ? `${contarItens(vocab, totalItens)} · ${totalCategorias} ${totalCategorias === 1 ? "categoria" : "categorias"}`
      : contarItens(vocab, totalItens);

  return (
    <div className="pb-8">
      <div className="sticky top-0 z-10 flex gap-2 border-b border-borda bg-superficie px-4 pb-3 pt-3">
        <div className="min-w-0 flex-1">
          <CampoBusca valor={busca} onChange={setBusca} rotulo={`Buscar ${vocab.item} pelo nome`} placeholder={`Buscar ${vocab.item}`} />
        </div>
        <Link
          href={novo}
          scroll={false}
          className="inline-flex h-[46px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-principal border border-destaque bg-destaque px-3 text-sm font-semibold text-superficie"
        >
          <Icone d="M12 5v14M5 12h14" traco={2} />
          {vocab.novoItem}
        </Link>
      </div>

      {totalItens === 0 ? (
        <div className="px-4 pt-4">
          <EstadoVazio titulo={vocab.nenhumItemAinda} href={novo} acao={vocab.cadastrarPrimeiro} />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 pt-1">
            <p className="whitespace-nowrap text-[13px] text-texto-2">{resumo}</p>
            <span className="flex">
              <Link href={`${base}?categorias=1`} scroll={false} className="flex h-11 items-center gap-1.5 px-2 text-sm font-semibold">
                <Icone d="M4 7h16M4 12h16M4 17h10" />
                Categorias
              </Link>
              <button
                type="button"
                aria-pressed={ordenar}
                onClick={() => setOrdenar((o) => !o)}
                className="flex h-11 items-center gap-1.5 px-2 text-sm font-semibold md:hidden"
              >
                <Icone d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4" />
                {ordenar ? "Concluir" : "Ordenar"}
              </button>
            </span>
          </div>

          {visiveis.length === 0 ? (
            <div className="px-4 pt-4">
              <EstadoVazio
                titulo={`Nada encontrado para “${texto}”`}
                texto={`A busca inclui os ${vocab.itens} ocultos.`}
                acao="Limpar busca"
                onAcao={() => setBusca("")}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3.5 px-4 pt-1">
              {visiveis.map((g) => (
                <section key={g.chave} aria-label={g.titulo || vocab.Itens} className="overflow-hidden rounded-cartao border border-borda bg-superficie">
                  {!g.unica && (
                    <div className="flex items-center justify-between gap-2 border-b border-divisor py-1.5 pl-4 pr-2">
                      <h2 className="min-w-0 truncate text-base font-semibold">
                        {g.titulo} <span className="text-[13px] font-medium text-texto-3">{g.itens.length}</span>
                      </h2>
                      {g.categoriaId && (
                        <Link
                          href={`${novo}&categoria=${g.categoriaId}`}
                          scroll={false}
                          className="flex h-11 shrink-0 items-center px-2 text-[13px] font-semibold"
                        >
                          {vocab.itemAqui}
                        </Link>
                      )}
                    </div>
                  )}
                  {!g.ativa && (
                    <p className="border-b border-aviso-borda bg-aviso-fundo px-4 py-2.5 text-[13px] font-medium text-aviso">
                      {vocab.categoriaDesativada}
                    </p>
                  )}
                  {g.itens.length === 0 && <p className="px-4 py-3 text-[13px] text-texto-2">{vocab.nenhumNaCategoria}</p>}
                  {g.itens.map((it) => (
                    <div
                      key={it.id}
                      aria-current={abertoId === it.id ? "true" : undefined}
                      className={`flex items-center gap-3 border-b border-divisor px-4 py-2.5 last:border-b-0 ${abertoId === it.id ? "bg-etiqueta" : ""}`}
                    >
                      <Link
                        href={`${base}?produto=${it.id}`}
                        scroll={false}
                        className="flex min-w-0 flex-1 items-center gap-3 text-texto"
                      >
                        {it.fotoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={it.fotoUrl} alt="" loading="lazy" className={`h-12 w-12 shrink-0 rounded-controle bg-fundo object-cover ${it.ativo ? "" : "opacity-55"}`} />
                        ) : (
                          <span aria-hidden="true" className="h-12 w-12 shrink-0 rounded-controle border border-dashed border-borda-forte bg-fundo" />
                        )}
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className={`truncate text-[15px] font-medium ${it.ativo ? "" : "text-texto-2"}`}>{it.nome}</span>
                          <span className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold">{it.preco}</span>
                            {!it.ativo && (
                              <span className="inline-flex h-6 items-center rounded-full border border-borda-forte bg-fundo px-[9px] text-xs font-semibold text-texto-2">
                                Oculto
                              </span>
                            )}
                          </span>
                        </span>
                      </Link>
                      {/* Setas: no celular só no modo Ordenar; no computador sempre. Com busca a ordem não muda. */}
                      {!texto && (
                        <span className={`${ordenar ? "flex" : "hidden"} shrink-0 md:flex`}>
                          <button type="button" aria-label={`Subir ${it.nome}`} disabled={movendo || it.primeiro} onClick={() => mexer(it.id, "cima")} className={BOTAO_SETA}>
                            <Icone d="M12 19V5M5 12l7-7 7 7" tam={18} />
                          </button>
                          <button type="button" aria-label={`Descer ${it.nome}`} disabled={movendo || it.ultimo} onClick={() => mexer(it.id, "baixo")} className={BOTAO_SETA}>
                            <Icone d="M12 5v14M5 12l7 7 7-7" tam={18} />
                          </button>
                        </span>
                      )}
                      <span className={ordenar && !texto ? "hidden md:block" : ""}>
                        <Interruptor rotulo={`Visível: ${it.nome}`} marcado={it.ativo} onChange={(v) => alternar(it, v)} />
                      </span>
                    </div>
                  ))}
                </section>
              ))}
            </div>
          )}
        </>
      )}
      {toast}
    </div>
  );
}
