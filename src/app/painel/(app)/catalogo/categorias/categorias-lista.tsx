"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import { Interruptor } from "@/components/painel/interruptor";
import { MSG_SUSPENSA } from "@/lib/cliente-regras";
import { contarItens, type Vocabulario } from "@/lib/vocabulario";
import { alternarCategoria, apagarCategoria, criarCategoria, moverCategoria, renomearCategoria } from "../../actions/categorias";

type Cat = { id: string; nome: string; ativo: boolean; servicos: number };

const ERRO_GERAL = "Não foi possível concluir. Tente de novo.";

function meta(c: Cat, v: Vocabulario) {
  const n = c.servicos === 0 ? v.nenhumNaCategoria : contarItens(v, c.servicos);
  return c.ativo || c.servicos === 0 ? n : `${n} · desativada`;
}

export function CategoriasLista({ categorias, somenteLeitura, vocab: v }: { categorias: Cat[]; somenteLeitura: boolean; vocab: Vocabulario }) {
  const outros = `“Outros ${v.itens}”`;
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [renomeando, setRenomeando] = useState<string | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [erroEdicao, setErroEdicao] = useState("");
  const [novo, setNovo] = useState("");
  const [erroNovo, setErroNovo] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const [apagar, setApagar] = useState<Cat | null>(null);
  const [apagando, setApagando] = useState(false);
  const [toast, setToast] = useState("");
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!menu) return;
    const fora = (e: MouseEvent) => {
      if (!(e.target as Element).closest("[data-menu]")) setMenu(null);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("click", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("click", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [menu]);

  const fecharFolha = useCallback(() => setApagar(null), []);

  async function rodar(fn: () => Promise<{ ok: true; aviso?: string } | { erro: string; campos?: Record<string, string> }>) {
    if (ocupado) return null;
    setOcupado(true);
    setErroGeral("");
    try {
      const r = await fn();
      if ("erro" in r) {
        setErroGeral(r.erro);
        return r;
      }
      router.refresh();
      return r;
    } catch {
      setErroGeral(ERRO_GERAL);
      return null;
    } finally {
      setOcupado(false);
    }
  }

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    if (ocupado || somenteLeitura) return;
    setErroNovo("");
    setOcupado(true);
    try {
      const r = await criarCategoria(novo);
      if ("erro" in r) {
        setErroNovo(r.campos?.nome ?? r.erro);
        return;
      }
      setNovo("");
      setToast("Categoria criada. No site em até 1 minuto.");
      router.refresh();
    } catch {
      setErroNovo(ERRO_GERAL);
    } finally {
      setOcupado(false);
    }
  }

  async function salvarNome(c: Cat) {
    if (ocupado) return;
    setErroEdicao("");
    setOcupado(true);
    try {
      const r = await renomearCategoria(c.id, nomeEdicao);
      if ("erro" in r) {
        setErroEdicao(r.campos?.nome ?? r.erro);
        return;
      }
      setRenomeando(null);
      setToast("Salvo. No site em até 1 minuto.");
      router.refresh();
    } catch {
      setErroEdicao(ERRO_GERAL);
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarApagar() {
    if (!apagar) return;
    setApagando(true);
    try {
      const r = await apagarCategoria(apagar.id);
      if ("erro" in r) {
        setApagar(null);
        setErroGeral(r.erro);
        return;
      }
      setApagar(null);
      setToast("Categoria apagada. No site em até 1 minuto.");
      router.refresh();
    } catch {
      setApagar(null);
      setErroGeral(ERRO_GERAL);
    } finally {
      setApagando(false);
    }
  }

  const bloq = somenteLeitura;
  const seta = "flex h-[26px] w-9 items-center justify-center border-0 bg-transparent p-0 text-[#52525B] disabled:text-[#D4D4D8]";

  return (
    <section ref={raiz} className="mx-auto w-full max-w-[640px] pb-24">
      <div className="-ml-2 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Link href="/painel/catalogo" aria-label="Voltar para o catálogo" className="flex h-11 w-11 items-center justify-center">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </Link>
          <h1 className="m-0 text-[17px] font-semibold">Categorias</h1>
        </div>
        <Link href="/painel/catalogo" className="flex h-10 items-center rounded-[10px] bg-[#F4F4F5] px-3 text-sm font-semibold text-[#18181B] no-underline">Concluir</Link>
      </div>

      {bloq && <p className="m-0 mt-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-sm text-[#92400E]">{MSG_SUSPENSA}</p>}

      <div className="mt-3 flex flex-col gap-3">
        <p className="m-0 px-1 text-sm leading-normal text-[#52525B]">A ordem daqui é a ordem do seu site. Use as setas para mudar.</p>

        {categorias.length > 0 && (
          <ul className="m-0 list-none rounded-2xl border border-[#EBEBED] bg-white px-3 py-0">
            {categorias.map((c, i) => (
              <li key={c.id} className={`relative flex min-h-[68px] items-center gap-1.5 py-1.5 ${i < categorias.length - 1 ? "border-b border-[#F0F0F1]" : ""}`}>
                <div className="flex flex-col">
                  <button type="button" aria-label={`Subir ${c.nome}`} disabled={bloq || ocupado || i === 0} onClick={() => rodar(() => moverCategoria(c.id, "cima"))} className={seta}>
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 15 6-6 6 6" /></svg>
                  </button>
                  <button type="button" aria-label={`Descer ${c.nome}`} disabled={bloq || ocupado || i === categorias.length - 1} onClick={() => rodar(() => moverCategoria(c.id, "baixo"))} className={seta}>
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                  </button>
                </div>

                {renomeando === c.id ? (
                  <form
                    className="flex min-w-0 flex-1 flex-col gap-1"
                    onSubmit={(e) => {
                      e.preventDefault();
                      salvarNome(c);
                    }}
                  >
                    <div className="flex gap-1.5">
                      <input
                        aria-label={`Novo nome de ${c.nome}`}
                        autoFocus
                        value={nomeEdicao}
                        maxLength={60}
                        aria-invalid={!!erroEdicao}
                        aria-describedby={erroEdicao ? "e-renomear" : undefined}
                        onChange={(e) => {
                          setNomeEdicao(e.target.value);
                          setErroEdicao("");
                        }}
                        className={`h-11 min-w-0 flex-1 rounded-[10px] border bg-white px-3 text-base outline-none focus:border-[#18181B] ${erroEdicao ? "border-[#DC2626]" : "border-[#E4E4E7]"}`}
                      />
                      <button type="submit" disabled={ocupado} className="h-11 rounded-[10px] border-0 bg-[#18181B] px-3 text-sm font-semibold text-white disabled:opacity-60">Salvar</button>
                      <button type="button" onClick={() => setRenomeando(null)} className="h-11 rounded-[10px] border border-[#E4E4E7] bg-white px-3 text-sm font-medium">Cancelar</button>
                    </div>
                    {erroEdicao && <p id="e-renomear" role="alert" className="m-0 text-[13px] text-[#B91C1C]">{erroEdicao}</p>}
                  </form>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className={`m-0 truncate text-[15px] font-semibold ${c.ativo ? "" : "text-[#71717A]"}`}>{c.nome}</p>
                      <p className="m-0 mt-0.5 text-[13px] text-[#52525B]">{meta(c, v)}</p>
                    </div>
                    <Interruptor rotulo={`Mostrar ${c.nome} no site`} marcado={c.ativo} desativado={bloq || ocupado} onChange={(v) => rodar(() => alternarCategoria(c.id, v))} />
                    <div data-menu className="relative">
                      <button
                        type="button"
                        aria-label={`Mais ações de ${c.nome}`}
                        aria-haspopup="menu"
                        aria-expanded={menu === c.id}
                        onClick={() => setMenu(menu === c.id ? null : c.id)}
                        className="flex h-11 w-9 items-center justify-center border-0 bg-transparent"
                      >
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="#52525B"><circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" /></svg>
                      </button>
                      {menu === c.id && (
                        <div role="menu" className="absolute right-0 top-11 z-30 w-[200px] rounded-xl border border-[#EBEBED] bg-white p-1.5 shadow-[0_12px_32px_rgba(9,9,11,0.14)]">
                          <button
                            type="button"
                            role="menuitem"
                            disabled={bloq}
                            onClick={() => {
                              setMenu(null);
                              setNomeEdicao(c.nome);
                              setErroEdicao("");
                              setRenomeando(c.id);
                            }}
                            className="h-11 w-full rounded-lg border-0 bg-transparent px-2.5 text-left text-sm font-medium text-[#18181B] disabled:opacity-50"
                          >
                            Renomear
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            disabled={bloq}
                            onClick={() => {
                              setMenu(null);
                              setApagar(c);
                            }}
                            className="h-11 w-full rounded-lg border-0 bg-transparent px-2.5 text-left text-sm font-medium text-[#B91C1C] disabled:opacity-50"
                          >
                            Apagar categoria
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={criar} noValidate className="rounded-2xl border border-[#EBEBED] bg-white p-3">
          <div className="flex gap-2">
            <label htmlFor="nc" className="sr-only">Nome da nova categoria</label>
            <input
              id="nc"
              type="text"
              value={novo}
              maxLength={60}
              placeholder="Nova categoria"
              disabled={bloq}
              autoComplete="off"
              aria-invalid={!!erroNovo}
              aria-describedby={erroNovo ? "e-nova" : undefined}
              onChange={(e) => {
                setNovo(e.target.value);
                setErroNovo("");
              }}
              className={`h-11 min-w-0 flex-1 rounded-[10px] border bg-white px-3.5 text-base outline-none focus:border-[#18181B] disabled:opacity-60 ${erroNovo ? "border-[#DC2626]" : "border-[#E4E4E7]"}`}
            />
            <button type="submit" disabled={bloq || ocupado} className="h-11 rounded-[10px] border-0 bg-[#18181B] px-4 text-sm font-semibold text-white disabled:opacity-60">Criar</button>
          </div>
          {erroNovo && <p id="e-nova" role="alert" className="m-0 mt-2 text-[13px] text-[#B91C1C]">{erroNovo}</p>}
        </form>

        {erroGeral && <p role="alert" className="m-0 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">{erroGeral}</p>}
        <p className="m-0 px-1 text-[13px] leading-normal text-[#71717A]">{v.Itens} sem categoria aparecem no fim do site, em {outros}.</p>
      </div>

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-[60] mx-auto max-w-[420px] rounded-xl bg-[#18181B] px-4 py-3 text-center text-sm font-medium text-white shadow-lg md:left-[calc(248px+1rem)]">
          {toast}
        </div>
      )}

      {apagar && (
        <FolhaConfirmacao
          titulo={`Apagar a categoria ${apagar.nome}?`}
          texto={
            apagar.servicos === 0
              ? `Esta categoria não tem ${v.itens}.`
              : apagar.servicos === 1
                ? `O 1 ${v.item} desta categoria ficará sem categoria e aparecerá em ${outros}.`
                : `Os ${apagar.servicos} ${v.itens} desta categoria ficarão sem categoria e aparecerão em ${outros}.`
          }
          aviso={`Nenhum ${v.item} é apagado.`}
          confirmar="Apagar categoria"
          ocupado={apagando}
          onConfirmar={confirmarApagar}
          onCancelar={fecharFolha}
        />
      )}
    </section>
  );
}
