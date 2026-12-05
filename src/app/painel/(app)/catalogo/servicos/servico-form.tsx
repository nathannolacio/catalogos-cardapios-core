"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CampoFoto } from "@/components/painel/campo-foto";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import { Interruptor } from "@/components/painel/interruptor";
import { FormasVendaCampo } from "@/components/painel/formas-venda-campo";
import { Segmentado } from "@/components/painel/segmentado";
import type { AtacadoModo } from "@/db/schema";
import { aprenderIds, formasDoFormulario, formasDoProdutoNovo, semErrosDeFormas, serializarFormas, type FormaForm, type FormaSalva } from "@/lib/formas-form";
import { MSG_SUSPENSA } from "@/lib/cliente-regras";
import type { Vocabulario } from "@/lib/vocabulario";
import { apagarServico, criarServico, salvarServico } from "../../actions/servicos";

type Servico = {
  id: string;
  nome: string;
  descricao: string;
  precoCentavos: number | null;
  duracaoMin: number | null;
  categoriaId: string | null;
  fotoUrl: string | null;
  ativo: boolean;
};

const ERRO_GERAL = "Não foi possível salvar. Tente de novo.";
const caixa = "rounded-2xl border border-[#EBEBED] bg-white p-4";
const entrada = "h-[46px] w-full rounded-[10px] border bg-white px-3.5 text-base text-[#18181B] outline-none focus:border-[#18181B]";
const seletor = "h-[46px] w-full rounded-[10px] border border-[#E4E4E7] bg-white px-3 text-base text-[#18181B] outline-none focus:border-[#18181B]";

function reais(c: number | null) {
  return c === null ? "" : (c / 100).toFixed(2).replace(".", ",");
}

export function ServicoForm({
  categorias,
  servico,
  somenteLeitura,
  vocab,
  duracao = true,
  formas,
  atacadoModo = "nao",
}: {
  categorias: { id: string; nome: string }[];
  servico?: Servico;
  somenteLeitura: boolean;
  vocab: Vocabulario;
  /** 007 r7: false no tipo Produtos (campo some e o valor gravado fica guardado). */
  duracao?: boolean;
  /** 008: só no tipo Produtos. Formas gravadas do produto ([] se novo); o preço único sai do formulário. */
  formas?: FormaSalva[];
  atacadoModo?: AtacadoModo;
}) {
  const produtos = formas !== undefined;
  const router = useRouter();
  const editando = !!servico;
  const inicial = useMemo(
    () => ({
      nome: servico?.nome ?? "",
      descricao: servico?.descricao ?? "",
      sobConsulta: servico ? servico.precoCentavos === null : false,
      preco: reais(servico?.precoCentavos ?? null),
      horas: Math.floor((servico?.duracaoMin ?? 0) / 60),
      minutos: (servico?.duracaoMin ?? 0) % 60,
      categoriaId: servico?.categoriaId ?? "",
      ativo: servico?.ativo ?? true,
      formas: (!produtos ? [] : servico ? formasDoFormulario(formas, servico.precoCentavos) : formasDoProdutoNovo()) as FormaForm[],
    }),
    [servico, formas, produtos],
  );
  const [v, setV] = useState(inicial);
  const [base, setBase] = useState(inicial);
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoRemovida, setFotoRemovida] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState("");
  const [folha, setFolha] = useState<null | { tipo: "apagar" } | { tipo: "sair"; destino: string }>(null);
  const [apagando, setApagando] = useState(false);
  const [saindo, setSaindo] = useState(false);

  const sujo = !saindo && (JSON.stringify(v) !== JSON.stringify(base) || !!foto || fotoRemovida);
  const sujoRef = useRef(sujo);
  useEffect(() => {
    sujoRef.current = sujo;
  }, [sujo]);

  const mudar = <K extends keyof typeof v>(k: K, valor: (typeof v)[K]) => {
    setV((a) => ({ ...a, [k]: valor }));
    setErros((e) => (e[k] || e.duracaoMin ? { ...e, [k]: "", ...(k === "horas" || k === "minutos" ? { duracaoMin: "" } : {}) } : e));
  };

  // Alterações não salvas: aviso do navegador ao fechar/recarregar e folha ao tocar em qualquer link interno.
  useEffect(() => {
    const antes = (e: BeforeUnloadEvent) => {
      if (sujoRef.current) e.preventDefault();
    };
    const clique = (e: MouseEvent) => {
      if (!sujoRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      e.preventDefault();
      e.stopPropagation();
      setFolha({ tipo: "sair", destino: a.pathname + a.search });
    };
    window.addEventListener("beforeunload", antes);
    document.addEventListener("click", clique, true);
    return () => {
      window.removeEventListener("beforeunload", antes);
      document.removeEventListener("click", clique, true);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const fecharFolha = useCallback(() => setFolha(null), []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (salvando || somenteLeitura) return;
    setSalvando(true);
    setErroGeral("");
    const fd = new FormData();
    fd.set("nome", v.nome);
    fd.set("descricao", v.descricao);
    if (produtos) fd.set("formas", serializarFormas(v.formas, atacadoModo));
    else {
      if (v.sobConsulta) fd.set("sobConsulta", "on");
      fd.set("preco", v.sobConsulta ? "" : v.preco);
    }
    const total = v.horas * 60 + v.minutos;
    if (duracao) fd.set("duracaoMin", total ? String(total) : "");
    fd.set("categoriaId", v.categoriaId);
    fd.set("ativo", v.ativo ? "on" : "");
    if (foto) fd.set("foto", foto);
    if (fotoRemovida && !foto) fd.set("removerFoto", "on");
    try {
      const r = editando ? await salvarServico(servico.id, fd) : await criarServico(fd);
      if ("erro" in r) {
        setErros(r.campos ?? {});
        if (!r.campos || !Object.keys(r.campos).length) setErroGeral(r.erro);
        else if (!Object.values(r.campos).some(Boolean)) setErroGeral(r.erro);
        return;
      }
      setErros({});
      setToast(r.aviso ? `Salvo. ${vocab.itemSalvoSemFoto}` : "Salvo. No site em até 1 minuto.");
      if (editando) {
        const ids = r.formaIds;
        const enviadas = v.formas;
        setBase(ids ? { ...v, formas: aprenderIds(v.formas, enviadas, ids) } : v);
        if (ids) setV((a) => ({ ...a, formas: aprenderIds(a.formas, enviadas, ids) }));
        setFoto(null);
        setFotoRemovida(false);
        router.refresh();
      } else {
        setSaindo(true);
        setTimeout(() => router.push("/painel/catalogo"), 1400);
      }
    } catch {
      setErroGeral(ERRO_GERAL);
    } finally {
      setSalvando(false);
    }
  }

  async function apagar() {
    if (!servico) return;
    setApagando(true);
    try {
      const r = await apagarServico(servico.id);
      if ("erro" in r) {
        setFolha(null);
        setErroGeral(r.erro);
        return;
      }
      setSaindo(true);
      router.push("/painel/catalogo");
    } catch {
      setFolha(null);
      setErroGeral("Não foi possível apagar. Tente de novo.");
    } finally {
      setApagando(false);
    }
  }

  const bloqueado = somenteLeitura;
  const campoErro = (k: string) => (erros[k] ? <p role="alert" id={`e-${k}`} className="m-0 text-[13px] text-[#B91C1C]">{erros[k]}</p> : null);
  const borda = (k: string) => (erros[k] ? "border-[#DC2626]" : "border-[#E4E4E7]");
  const mudarFormas = (novas: FormaForm[], estrutura: boolean) => {
    const antigas = v.formas;
    setV((a) => ({ ...a, formas: novas }));
    // Mexer na lista muda os índices dos erros (limpa todos); digitar limpa só o erro do campo editado.
    setErros((e) => {
      if (estrutura) return semErrosDeFormas(e);
      const r = { ...e };
      novas.forEach((f, i) => {
        for (const c of Object.keys(f) as (keyof FormaForm)[]) if (f[c] !== antigas[i]?.[c]) delete r[`formas.${i}.${c}`];
      });
      return r;
    });
  };
  const minutosExtra = v.minutos % 5 !== 0;

  return (
    <form onSubmit={enviar} noValidate className="mx-auto w-full max-w-[640px] pb-24">
      <div className="-ml-2 flex items-center gap-1">
        <Link href="/painel/catalogo" aria-label="Voltar para o catálogo" className="flex h-11 w-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </Link>
        <h1 className="m-0 text-[17px] font-semibold">{editando ? vocab.editarItem : vocab.novoItem}</h1>
      </div>

      {bloqueado && (
        <p className="m-0 mt-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-sm text-[#92400E]">{MSG_SUSPENSA}</p>
      )}

      <div className="mt-3 flex flex-col gap-3">
        <CampoFoto
          urlAtual={servico?.fotoUrl ?? null}
          arquivo={foto}
          removida={fotoRemovida}
          desativado={bloqueado}
          erro={erros.foto}
          onEscolher={(f) => {
            setFoto(f);
            setFotoRemovida(false);
            setErros((e) => ({ ...e, foto: "" }));
          }}
          onRemover={() => {
            setFoto(null);
            setFotoRemovida(true);
          }}
        />

        <section className={`${caixa} flex flex-col gap-3.5`}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sn" className="text-sm font-medium">Nome</label>
            <input
              id="sn"
              type="text"
              value={v.nome}
              maxLength={80}
              autoComplete="off"
              disabled={bloqueado}
              aria-invalid={!!erros.nome}
              aria-describedby={erros.nome ? "e-nome" : undefined}
              onChange={(e) => mudar("nome", e.target.value)}
              className={`${entrada} ${borda("nome")}`}
            />
            {campoErro("nome")}
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <label htmlFor="sd" className="text-sm font-medium">Descrição <span className="font-normal text-[#71717A]">(opcional)</span></label>
              <span className={`text-xs ${v.descricao.length > 500 ? "text-[#B91C1C]" : "text-[#71717A]"}`}>{v.descricao.length}/500</span>
            </div>
            <textarea
              id="sd"
              rows={3}
              value={v.descricao}
              disabled={bloqueado}
              aria-invalid={!!erros.descricao}
              aria-describedby={erros.descricao ? "e-descricao" : undefined}
              onChange={(e) => mudar("descricao", e.target.value)}
              className={`w-full resize-none rounded-[10px] border bg-white px-3.5 py-[11px] text-base leading-[1.45] text-[#18181B] outline-none focus:border-[#18181B] ${borda("descricao")}`}
            />
            {campoErro("descricao")}
          </div>
        </section>

        <section className={`${caixa} flex flex-col gap-3.5`}>
          {!produtos && (
          <div className="flex flex-col gap-2">
            <p className="m-0 text-sm font-medium">Preço</p>
            <Segmentado
              rotulo="Tipo de preço"
              valor={v.sobConsulta ? "consulta" : "valor"}
              desativado={bloqueado}
              onChange={(x) => mudar("sobConsulta", x === "consulta")}
              opcoes={[
                { valor: "valor", rotulo: "Valor" },
                { valor: "consulta", rotulo: "Sob consulta" },
              ]}
            />
            {!v.sobConsulta && (
              <>
                <label htmlFor="sp" className="sr-only">Valor em reais</label>
                <div className={`flex h-[46px] items-center overflow-hidden rounded-[10px] border bg-white focus-within:border-[#18181B] ${borda("preco")}`}>
                  <span className="pl-3.5 pr-1 text-base text-[#52525B]">R$</span>
                  <input
                    id="sp"
                    type="text"
                    inputMode="decimal"
                    value={v.preco}
                    placeholder="0,00"
                    disabled={bloqueado}
                    aria-invalid={!!erros.preco}
                    aria-describedby={erros.preco ? "e-preco" : undefined}
                    onChange={(e) => mudar("preco", e.target.value)}
                    className="h-11 min-w-0 flex-1 border-0 bg-transparent pl-1 pr-3.5 text-base text-[#18181B] outline-none"
                  />
                </div>
                {campoErro("preco")}
                <p className="m-0 text-[13px] text-[#71717A]">Com R$ 0,00, o site mostra “Gratuito”.</p>
              </>
            )}
            {v.sobConsulta && <p className="m-0 text-[13px] text-[#71717A]">O site mostra “Sob consulta” no lugar do valor.</p>}
          </div>
          )}
          {duracao && <div className="flex flex-col gap-1.5">
            <p className="m-0 text-sm font-medium">Duração <span className="font-normal text-[#71717A]">(opcional)</span></p>
            <div className="grid grid-cols-2 gap-2">
              <select aria-label="Horas" value={v.horas} disabled={bloqueado} onChange={(e) => mudar("horas", Number(e.target.value))} className={seletor}>
                {Array.from({ length: 13 }, (_, h) => (
                  <option key={h} value={h}>{h} h</option>
                ))}
              </select>
              <select aria-label="Minutos" value={v.minutos} disabled={bloqueado} onChange={(e) => mudar("minutos", Number(e.target.value))} className={seletor}>
                {Array.from({ length: 12 }, (_, i) => i * 5).concat(minutosExtra ? [v.minutos] : []).sort((a, b) => a - b).map((m) => (
                  <option key={m} value={m}>{m} min</option>
                ))}
              </select>
            </div>
            <p className="m-0 text-[13px] text-[#71717A]">Deixe em 0 h 0 min para não mostrar a duração.</p>
            {campoErro("duracaoMin")}
          </div>}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sc" className="text-sm font-medium">Categoria</label>
            <select
              id="sc"
              value={v.categoriaId}
              disabled={bloqueado}
              aria-invalid={!!erros.categoriaId}
              aria-describedby={erros.categoriaId ? "e-categoriaId" : undefined}
              onChange={(e) => mudar("categoriaId", e.target.value)}
              className={`${seletor} ${erros.categoriaId ? "border-[#DC2626]" : ""}`}
            >
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
              <option value="">Sem categoria</option>
            </select>
            {campoErro("categoriaId")}
          </div>
        </section>

        {produtos && <FormasVendaCampo formas={v.formas} onChange={mudarFormas} modo={atacadoModo} erros={erros} desativado={bloqueado} />}

        <section className={`${caixa} flex items-center justify-between gap-3 !py-3.5`}>
          <div>
            <p className="m-0 text-[15px] font-semibold">Mostrar no site</p>
            <p className="m-0 mt-0.5 text-[13px] text-[#52525B]">Desligado, o {vocab.item} fica só no painel.</p>
          </div>
          <Interruptor rotulo="Mostrar no site" marcado={v.ativo} desativado={bloqueado} onChange={(x) => mudar("ativo", x)} />
        </section>

        {editando && (
          <button
            type="button"
            disabled={bloqueado}
            onClick={() => setFolha({ tipo: "apagar" })}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-white text-sm font-medium text-[#B91C1C] disabled:opacity-50"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
            Apagar {vocab.item}
          </button>
        )}

        {erroGeral && <p role="alert" className="m-0 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">{erroGeral}</p>}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EBEBED] bg-white px-4 pb-6 pt-3 md:left-[248px] md:pb-4">
        <div className="mx-auto max-w-[640px]">
          <button
            type="submit"
            disabled={salvando || bloqueado}
            className="h-[50px] w-full rounded-xl border-0 bg-[#18181B] text-base font-semibold text-white disabled:opacity-60"
          >
            {salvando ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-[60] mx-auto max-w-[420px] rounded-xl bg-[#18181B] px-4 py-3 text-center text-sm font-medium text-white shadow-lg md:left-[calc(248px+1rem)]">
          {toast}
        </div>
      )}

      {folha?.tipo === "apagar" && (
        <FolhaConfirmacao
          titulo={`Apagar o ${vocab.item} ${servico?.nome ?? ""}?`}
          texto={`O ${vocab.item} e a foto saem do site. Os pedidos já recebidos continuam como estavam.`}
          aviso="Esta ação não pode ser desfeita."
          confirmar={`Apagar ${vocab.item}`}
          ocupado={apagando}
          onConfirmar={apagar}
          onCancelar={fecharFolha}
        />
      )}
      {folha?.tipo === "sair" && (
        <FolhaConfirmacao
          titulo="Sair sem salvar?"
          texto="Você fez alterações que ainda não foram salvas. Se sair agora, elas serão perdidas."
          confirmar="Sair sem salvar"
          cancelar="Continuar editando"
          onConfirmar={() => {
            setSaindo(true);
            const d = folha.destino;
            setFolha(null);
            router.push(d);
          }}
          onCancelar={fecharFolha}
        />
      )}
    </form>
  );
}
