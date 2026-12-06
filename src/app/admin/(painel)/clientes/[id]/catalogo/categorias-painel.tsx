"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  alternarCategoriaAdmin,
  apagarCategoriaAdmin,
  criarCategoriaAdmin,
  moverCategoriaAdmin,
  renomearCategoriaAdmin,
} from "@/app/admin/catalogo-actions";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import { Interruptor } from "@/components/painel/interruptor";
import { useToast } from "@/components/painel/toast";
import { contarItens, type Vocabulario } from "@/lib/vocabulario";

export type CategoriaPainel = { id: string; nome: string; ativo: boolean; itens: number };

type Resultado = { ok: true } | { erro: string; campos?: Record<string, string> };

const MSG_FALHA = "Não foi possível salvar. Tente de novo.";

function Icone({ d, tam = 17, cor = "currentColor" }: { d: string; tam?: number; cor?: string }) {
  return (
    <svg aria-hidden="true" width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const BOTAO_ICONE =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-controle border border-borda-forte bg-superficie text-texto disabled:text-texto-3 disabled:opacity-40";
const BOTAO = "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-controle border px-4 text-sm font-medium disabled:opacity-60";

export function CategoriasPainel({ tenantId, categorias, vocab: v }: { tenantId: string; categorias: CategoriaPainel[]; vocab: Vocabulario }) {
  const router = useRouter();
  const { toast, mostrar } = useToast();
  const [ocupado, setOcupado] = useState(false);
  const [novo, setNovo] = useState("");
  const [erroNovo, setErroNovo] = useState("");
  const [edicao, setEdicao] = useState<{ id: string; valor: string; erro: string } | null>(null);
  const [apagar, setApagar] = useState<CategoriaPainel | null>(null);
  // Interruptor otimista: vale até a página trazer dados novos.
  const [otimista, setOtimista] = useState<{ base: CategoriaPainel[]; ativos: Record<string, boolean> }>({ base: categorias, ativos: {} });
  const ativos = otimista.base === categorias ? otimista.ativos : {};
  const trava = useRef(false);

  const fecharFolha = useCallback(() => setApagar(null), []);
  const voltar = `/admin/clientes/${tenantId}/catalogo`;
  const outros = `“Outros ${v.itens}”`;

  /** Uma ação por vez; devolve o resultado (ou null se falhou/ocupado). */
  async function rodar(fn: () => Promise<Resultado>): Promise<Resultado | null> {
    if (trava.current) return null;
    trava.current = true;
    setOcupado(true);
    try {
      const r = await fn();
      if ("ok" in r) router.refresh();
      return r;
    } catch {
      return { erro: MSG_FALHA };
    } finally {
      trava.current = false;
      setOcupado(false);
    }
  }

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setErroNovo("");
    const r = await rodar(() => criarCategoriaAdmin(tenantId, novo));
    if (!r) return;
    if ("erro" in r) setErroNovo(r.campos?.nome ?? r.erro);
    else {
      setNovo("");
      mostrar("Categoria criada. No site em até 1 minuto.");
    }
  }

  async function salvarNome(c: CategoriaPainel) {
    if (!edicao) return;
    const r = await rodar(() => renomearCategoriaAdmin(tenantId, c.id, edicao.valor));
    if (!r) return;
    if ("erro" in r) setEdicao({ ...edicao, erro: r.campos?.nome ?? r.erro });
    else {
      setEdicao(null);
      mostrar("Salvo. No site em até 1 minuto.");
    }
  }

  async function mover(c: CategoriaPainel, direcao: "cima" | "baixo") {
    const r = await rodar(() => moverCategoriaAdmin(tenantId, c.id, direcao));
    if (r && "erro" in r) mostrar(r.erro);
  }

  async function alternar(c: CategoriaPainel, ativo: boolean) {
    const definir = (x: boolean) => setOtimista((o) => ({ base: categorias, ativos: { ...(o.base === categorias ? o.ativos : {}), [c.id]: x } }));
    definir(ativo);
    const r = await rodar(() => alternarCategoriaAdmin(tenantId, c.id, ativo));
    if (!r || "erro" in r) {
      definir(!ativo);
      mostrar(r && "erro" in r ? r.erro : MSG_FALHA);
    }
  }

  async function confirmarApagar() {
    if (!apagar) return;
    const alvo = apagar;
    const r = await rodar(() => apagarCategoriaAdmin(tenantId, alvo.id));
    setApagar(null);
    if (!r) return;
    mostrar("erro" in r ? r.erro : "Categoria apagada. No site em até 1 minuto.");
  }

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-fundo md:sticky md:inset-auto md:top-0 md:z-auto md:h-screen md:w-[480px] md:shrink-0 md:border-l md:border-borda">
      <header className="sticky top-0 z-10 flex h-[60px] items-center justify-between gap-1 border-b border-borda bg-superficie pl-1 pr-3">
        <div className="flex items-center gap-1">
          <Link href={voltar} scroll={false} aria-label="Voltar para o catálogo" className="flex h-11 w-11 items-center justify-center text-texto">
            <Icone d="M15 18l-6-6 6-6" tam={20} />
          </Link>
          <h1 className="m-0 text-[17px] font-semibold">Categorias</h1>
        </div>
        <Link href={voltar} scroll={false} className="flex h-11 items-center px-2.5 text-sm font-semibold text-texto">
          Fechar
        </Link>
      </header>

      <div className="flex flex-col gap-3 px-3 pb-24 pt-4">
        <form onSubmit={criar} noValidate className="rounded-cartao border border-borda bg-superficie p-3">
          <div className="flex gap-2">
            <label htmlFor="cat-nova" className="sr-only">Nome da nova categoria</label>
            <input
              id="cat-nova"
              type="text"
              value={novo}
              maxLength={60}
              placeholder="Nova categoria"
              autoComplete="off"
              aria-invalid={!!erroNovo}
              aria-describedby={erroNovo ? "cat-nova-erro" : undefined}
              onChange={(e) => {
                setNovo(e.target.value);
                setErroNovo("");
              }}
              className={`h-[46px] min-w-0 flex-1 rounded-controle border bg-superficie px-3.5 text-base text-texto outline-none focus:border-destaque ${erroNovo ? "border-erro" : "border-borda-forte"}`}
            />
            <button type="submit" disabled={ocupado} className={`${BOTAO} h-[46px] rounded-principal border-destaque bg-destaque font-semibold text-superficie`}>
              Criar
            </button>
          </div>
          {erroNovo && (
            <p id="cat-nova-erro" role="alert" className="m-0 mt-2 text-[13px] text-erro">
              {erroNovo}
            </p>
          )}
        </form>

        {categorias.length === 0 ? (
          <p className="m-0 px-1 text-sm text-texto-2">Nenhuma categoria ainda. Crie a primeira acima.</p>
        ) : (
          <>
            <p className="m-0 mx-1 mt-1 text-[13px] text-texto-2">Na ordem do site. Use as setas para mudar.</p>
            <ul className="m-0 list-none overflow-hidden rounded-cartao border border-borda bg-superficie p-0">
              {categorias.map((c, i) => {
                const ativo = ativos[c.id] ?? c.ativo;
                const editando = edicao?.id === c.id ? edicao : null;
                return (
                  <li key={c.id} className={`flex flex-col gap-1.5 px-3 pb-3 pt-2.5 ${i < categorias.length - 1 ? "border-b border-divisor" : ""} ${editando ? "bg-fundo" : ""}`}>
                    <div className="flex items-center gap-2">
                      <label htmlFor={`cat-${c.id}`} className="sr-only">Nome da categoria {c.nome}</label>
                      <input
                        id={`cat-${c.id}`}
                        type="text"
                        value={editando ? editando.valor : c.nome}
                        maxLength={60}
                        autoComplete="off"
                        aria-invalid={!!editando?.erro}
                        aria-describedby={editando?.erro ? `cat-${c.id}-erro` : undefined}
                        onFocus={() => !editando && setEdicao({ id: c.id, valor: c.nome, erro: "" })}
                        onChange={(e) => setEdicao({ id: c.id, valor: e.target.value, erro: "" })}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") setEdicao(null);
                        }}
                        className={`h-11 min-w-0 flex-1 rounded-controle border px-3 text-base font-semibold outline-none ${
                          editando ? (editando.erro ? "border-2 border-erro bg-superficie" : "border-2 border-destaque bg-superficie") : `border-transparent bg-transparent ${ativo ? "text-texto" : "text-texto-2"}`
                        }`}
                      />
                    </div>
                    {!editando && (
                      <div className="flex flex-wrap items-center gap-2 px-1">
                        <span className="inline-flex h-6 items-center whitespace-nowrap rounded-full border border-borda-forte bg-etiqueta px-[9px] text-xs font-semibold text-texto-2">
                          {c.itens === 0 ? v.nenhumNaCategoria : contarItens(v, c.itens)}
                        </span>
                        {!ativo && (
                          <span className="inline-flex h-6 items-center rounded-full border border-aviso-borda bg-aviso-fundo px-[9px] text-xs font-semibold text-aviso">Desativada</span>
                        )}
                      </div>
                    )}
                    {editando ? (
                      <>
                        {editando.erro && (
                          <p id={`cat-${c.id}-erro`} role="alert" className="m-0 px-1 text-[13px] text-erro">
                            {editando.erro}
                          </p>
                        )}
                        <div className="flex justify-end gap-2">
                          <button type="button" disabled={ocupado} onClick={() => setEdicao(null)} className={`${BOTAO} border-borda-forte bg-superficie text-texto`}>
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => salvarNome(c)}
                            className={`${BOTAO} rounded-principal border-destaque bg-destaque font-semibold text-superficie`}
                          >
                            Salvar nome
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button type="button" aria-label={`Subir ${c.nome}`} disabled={ocupado || i === 0} onClick={() => mover(c, "cima")} className={BOTAO_ICONE}>
                          <Icone d="M12 19V5M6 11l6-6 6 6" />
                        </button>
                        <button type="button" aria-label={`Descer ${c.nome}`} disabled={ocupado || i === categorias.length - 1} onClick={() => mover(c, "baixo")} className={BOTAO_ICONE}>
                          <Icone d="M12 5v14M6 13l6 6 6-6" />
                        </button>
                        <span className="flex-1" />
                        <span className="text-[13px] text-texto-2">No site</span>
                        <Interruptor rotulo={`No site: ${c.nome}`} marcado={ativo} desativado={ocupado} onChange={(x) => alternar(c, x)} />
                        <button type="button" aria-label={`Apagar ${c.nome}`} disabled={ocupado} onClick={() => setApagar(c)} className={`${BOTAO_ICONE} ml-1 text-erro`}>
                          <Icone d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <p className="m-0 px-1 text-[13px] leading-normal text-texto-3">{v.Itens} sem categoria aparecem no fim do site, em {outros}.</p>
      </div>

      {toast}
      {apagar && (
        <FolhaConfirmacao
          titulo={`Apagar a categoria ${apagar.nome}?`}
          texto={
            apagar.itens === 0
              ? `Esta categoria não tem ${v.itens}.`
              : apagar.itens === 1
                ? `O 1 ${v.item} desta categoria ficará sem categoria e aparecerá em ${outros}.`
                : `Os ${apagar.itens} ${v.itens} desta categoria ficarão sem categoria e aparecerão em ${outros}.`
          }
          aviso={`Nenhum ${v.item} é apagado.`}
          confirmar="Apagar categoria"
          ocupado={ocupado}
          onConfirmar={confirmarApagar}
          onCancelar={fecharFolha}
        />
      )}
    </div>
  );
}
