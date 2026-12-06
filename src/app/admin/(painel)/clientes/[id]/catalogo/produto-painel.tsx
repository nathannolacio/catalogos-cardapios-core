"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apagarProdutoAdmin, criarCategoriaAdmin, criarProdutoAdmin, salvarProdutoAdmin } from "@/app/admin/catalogo-actions";
import { useSairSemSalvar } from "@/components/admin/use-sair-sem-salvar";
import { CampoCategoria } from "./campo-categoria";
import { CampoFoto } from "@/components/painel/campo-foto";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import { FormasVendaCampo } from "@/components/painel/formas-venda-campo";
import { Interruptor } from "@/components/painel/interruptor";
import { Segmentado } from "@/components/painel/segmentado";
import { useToast } from "@/components/painel/toast";
import type { AtacadoModo } from "@/db/schema";
import { aprenderIds, formasDoFormulario, formasDoProdutoNovo, semErrosDeFormas, serializarFormas, type FormaForm, type FormaSalva } from "@/lib/formas-form";
import type { Vocabulario } from "@/lib/vocabulario";

export type ProdutoPainel = {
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
const CAIXA = "rounded-cartao border border-borda bg-superficie p-4";
const ENTRADA = "h-[46px] w-full min-w-0 rounded-controle border bg-superficie px-3.5 text-base text-texto outline-none focus:border-destaque";
const SELETOR = "h-[46px] w-full min-w-0 rounded-controle border border-borda-forte bg-superficie px-3 text-base text-texto outline-none focus:border-destaque";

const reais = (c: number | null) => (c === null ? "" : (c / 100).toFixed(2).replace(".", ","));

export function ProdutoPainel({
  tenantId,
  categorias: categoriasDaLista,
  produto,
  categoriaInicial,
  vocab,
  produtos,
  duracao,
  formas,
  atacadoModo,
}: {
  tenantId: string;
  categorias: { id: string; nome: string }[];
  /** Ausente = produto novo. */
  produto?: ProdutoPainel;
  /** Categoria sugerida num produto novo (vem de `?categoria=`). */
  categoriaInicial?: string;
  vocab: Vocabulario;
  /** Tipo Produtos: formas de venda no lugar do preço único (008). */
  produtos: boolean;
  /** Tipo Serviços: campo de duração (007 r7). */
  duracao: boolean;
  formas: FormaSalva[];
  atacadoModo: AtacadoModo;
}) {
  const router = useRouter();
  const { toast, mostrar } = useToast();
  const editando = !!produto;
  const lista = `/admin/clientes/${tenantId}/catalogo`;

  const inicial = useMemo(
    () => ({
      nome: produto?.nome ?? "",
      descricao: produto?.descricao ?? "",
      sobConsulta: produto ? produto.precoCentavos === null : false,
      preco: reais(produto?.precoCentavos ?? null),
      horas: Math.floor((produto?.duracaoMin ?? 0) / 60),
      minutos: (produto?.duracaoMin ?? 0) % 60,
      categoriaId: produto ? (produto.categoriaId ?? "") : (categoriaInicial ?? ""),
      ativo: produto?.ativo ?? true,
      formas: (!produtos ? [] : produto ? formasDoFormulario(formas, produto.precoCentavos) : formasDoProdutoNovo()) as FormaForm[],
    }),
    [produto, formas, produtos, categoriaInicial],
  );
  // Categorias criadas aqui entram no fim da lista até a página trazer a lista nova.
  const [criadas, setCriadas] = useState<{ id: string; nome: string }[]>([]);
  const categorias = useMemo(
    () => [...categoriasDaLista, ...criadas.filter((c) => !categoriasDaLista.some((x) => x.id === c.id))],
    [categoriasDaLista, criadas],
  );
  const [v, setV] = useState(inicial);
  const [base, setBase] = useState(inicial);
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoRemovida, setFotoRemovida] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [rolar, setRolar] = useState(0);
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [apagarAberto, setApagarAberto] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [preparandoFoto, setPreparandoFoto] = useState(false);
  const [criandoCategoria, setCriandoCategoria] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const ocupado = salvando || preparandoFoto || criandoCategoria;
  const raiz = useRef<HTMLDivElement>(null);
  const nomeRef = useRef<HTMLInputElement>(null);

  const sujo = JSON.stringify(v) !== JSON.stringify(base) || !!foto || fotoRemovida;
  const saida = useSairSemSalvar(sujo, lista);

  useEffect(() => {
    if (!editando) nomeRef.current?.focus();
  }, [editando]);

  // Erro de validação: rola até o primeiro campo com problema.
  useEffect(() => {
    if (!rolar) return;
    const alvo = raiz.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
    alvo?.scrollIntoView({ block: "center", behavior: "smooth" });
    if (alvo && alvo.tagName !== "P") alvo.focus({ preventScroll: true });
  }, [rolar]);

  const mudar = <K extends keyof typeof v>(k: K, valor: (typeof v)[K]) => {
    setV((a) => ({ ...a, [k]: valor }));
    setErros((e) => (e[k] || e.duracaoMin ? { ...e, [k]: "", ...(k === "horas" || k === "minutos" ? { duracaoMin: "" } : {}) } : e));
  };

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

  async function enviar(e: React.FormEvent, outro = false) {
    e.preventDefault();
    if (ocupado) return;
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
      const r = editando ? await salvarProdutoAdmin(tenantId, produto.id, fd) : await criarProdutoAdmin(tenantId, fd);
      if ("erro" in r) {
        const campos = r.campos ?? {};
        setErros(campos);
        if (Object.values(campos).some(Boolean)) setRolar((n) => n + 1);
        else setErroGeral(r.erro);
        return;
      }
      setErros({});
      mostrar(r.aviso ? `Salvo. ${vocab.itemSalvoSemFoto}` : "Salvo. No site em até 1 minuto.");
      if (editando) {
        const enviadas = v.formas;
        const ids = r.formaIds;
        const salvo = ids ? { ...v, formas: aprenderIds(v.formas, enviadas, ids) } : v;
        setBase(salvo);
        if (ids) setV((a) => ({ ...a, formas: aprenderIds(a.formas, enviadas, ids) }));
        setFoto(null);
        setFotoRemovida(false);
        router.refresh();
      } else if (outro) {
        // Só a categoria fica; formas voltam ao padrão, foto vazia, Visível ligado e foco em Nome.
        const limpo = { ...inicial, categoriaId: v.categoriaId, formas: produtos ? formasDoProdutoNovo() : [] };
        setV(limpo);
        setBase(limpo);
        setFoto(null);
        setFotoRemovida(false);
        setPreparandoFoto(false);
        setCriandoCategoria(false);
        setFormKey((n) => n + 1);
        router.refresh();
        nomeRef.current?.focus();
      } else {
        saida.liberar();
        setTimeout(() => router.push(lista, { scroll: false }), 1400);
      }
    } catch {
      setErroGeral(ERRO_GERAL);
    } finally {
      setSalvando(false);
    }
  }

  async function apagar() {
    if (!produto) return;
    setApagando(true);
    try {
      const r = await apagarProdutoAdmin(tenantId, produto.id);
      if ("erro" in r) {
        setApagarAberto(false);
        setErroGeral(r.erro);
        return;
      }
      saida.liberar();
      router.push(lista, { scroll: false });
    } catch {
      setApagarAberto(false);
      setErroGeral("Não foi possível apagar. Tente de novo.");
    } finally {
      setApagando(false);
    }
  }

  const campoErro = (k: string) =>
    erros[k] ? (
      <p role="alert" id={`pe-${k}`} className="m-0 text-[13px] text-erro">
        {erros[k]}
      </p>
    ) : null;
  const borda = (k: string) => (erros[k] ? "border-2 border-erro" : "border-borda-forte");
  const minutosExtra = v.minutos % 5 !== 0;

  return (
    <div
      ref={raiz}
      className="fixed inset-0 z-40 overflow-y-auto overflow-x-hidden bg-fundo md:sticky md:inset-auto md:top-0 md:z-auto md:flex md:h-screen md:w-[480px] md:shrink-0 md:flex-col md:overflow-hidden md:border-l md:border-borda"
    >
      <form onSubmit={enviar} noValidate className="md:flex md:min-h-0 md:flex-1 md:flex-col">
        <header className="sticky top-0 z-10 flex h-[60px] shrink-0 items-center justify-between gap-1 border-b border-borda bg-superficie pl-1 pr-3">
          <div className="flex min-w-0 items-center gap-1">
            <Link href={lista} scroll={false} aria-label="Voltar para o catálogo" className="flex h-11 w-11 shrink-0 md:hidden items-center justify-center text-texto">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
            </Link>
            <h1 className="m-0 truncate text-[17px] font-semibold">{editando ? vocab.editarItem : vocab.novoItem}</h1>
          </div>
          <Link href={lista} scroll={false} className="flex h-11 items-center px-2.5 text-sm font-semibold text-texto md:hidden">
            Fechar
          </Link>
        </header>

        <div className="flex flex-col gap-3 px-3 pb-32 pt-4 md:min-h-0 md:flex-1 md:overflow-y-auto md:px-5 md:pb-6">
          <CampoFoto
            key={`foto-${formKey}`}
            onPreparando={setPreparandoFoto}
            variante="grande"
            urlAtual={produto?.fotoUrl ?? null}
            arquivo={foto}
            removida={fotoRemovida}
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

          <section className={`${CAIXA} flex flex-col gap-3.5`}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pn" className="text-sm font-medium">Nome</label>
              <input
                id="pn"
                ref={nomeRef}
                type="text"
                value={v.nome}
                maxLength={80}
                autoComplete="off"
                aria-invalid={!!erros.nome}
                aria-describedby={erros.nome ? "pe-nome" : undefined}
                onChange={(e) => mudar("nome", e.target.value)}
                className={`${ENTRADA} ${borda("nome")}`}
              />
              {campoErro("nome")}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between">
                <label htmlFor="pd" className="text-sm font-medium">Descrição <span className="font-normal text-texto-3">(opcional)</span></label>
                <span className={`text-xs ${v.descricao.length > 500 ? "text-erro" : "text-texto-3"}`}>{v.descricao.length}/500</span>
              </div>
              <textarea
                id="pd"
                rows={3}
                value={v.descricao}
                aria-invalid={!!erros.descricao}
                aria-describedby={erros.descricao ? "pe-descricao" : undefined}
                onChange={(e) => mudar("descricao", e.target.value)}
                className={`w-full resize-none rounded-controle border bg-superficie px-3.5 py-[11px] text-base leading-[1.45] text-texto outline-none focus:border-destaque ${borda("descricao")}`}
              />
              {campoErro("descricao")}
            </div>
          </section>

          {!produtos && (
            <section className={`${CAIXA} flex flex-col gap-2`}>
              <p className="m-0 text-sm font-medium">Preço</p>
              <Segmentado
                rotulo="Tipo de preço"
                valor={v.sobConsulta ? "consulta" : "valor"}
                onChange={(x) => mudar("sobConsulta", x === "consulta")}
                opcoes={[
                  { valor: "valor", rotulo: "Valor" },
                  { valor: "consulta", rotulo: "Sob consulta" },
                ]}
              />
              {!v.sobConsulta && (
                <>
                  <label htmlFor="pp" className="sr-only">Valor em reais</label>
                  <div className={`flex h-[46px] items-center overflow-hidden rounded-controle border bg-superficie focus-within:border-destaque ${borda("preco")}`}>
                    <span className="pl-3.5 pr-1 text-base text-texto-2">R$</span>
                    <input
                      id="pp"
                      type="text"
                      inputMode="decimal"
                      value={v.preco}
                      placeholder="0,00"
                      aria-invalid={!!erros.preco}
                      aria-describedby={erros.preco ? "pe-preco" : undefined}
                      onChange={(e) => mudar("preco", e.target.value)}
                      className="h-11 min-w-0 flex-1 border-0 bg-transparent pl-1 pr-3.5 text-base text-texto outline-none"
                    />
                  </div>
                  {campoErro("preco")}
                  <p className="m-0 text-[13px] text-texto-3">Com R$ 0,00, o site mostra “Gratuito”.</p>
                </>
              )}
              {v.sobConsulta && <p className="m-0 text-[13px] text-texto-3">O site mostra “Sob consulta” no lugar do valor.</p>}
            </section>
          )}

          {produtos && <FormasVendaCampo formas={v.formas} onChange={mudarFormas} modo={atacadoModo} erros={erros} />}

          <section className={`${CAIXA} flex flex-col gap-3.5`}>
            <CampoCategoria
              key={`cat-${formKey}`}
              onCriando={setCriandoCategoria}
              categorias={categorias}
              valor={v.categoriaId}
              erro={erros.categoriaId}
              onChange={(id) => mudar("categoriaId", id)}
              onCriar={async (nome) => {
                const r = await criarCategoriaAdmin(tenantId, nome);
                if ("erro" in r) return { erro: r.campos?.nome ?? r.erro };
                if (!r.id) return { erro: ERRO_GERAL };
                setCriadas((c) => [...c, { id: r.id as string, nome: nome.trim() }]);
                mudar("categoriaId", r.id);
                router.refresh();
                return { id: r.id };
              }}
            />
            {duracao && (
              <div className="flex flex-col gap-1.5">
                <p className="m-0 text-sm font-medium">Duração <span className="font-normal text-texto-3">(opcional)</span></p>
                <div className="grid grid-cols-2 gap-2">
                  <select aria-label="Horas" value={v.horas} onChange={(e) => mudar("horas", Number(e.target.value))} className={SELETOR}>
                    {Array.from({ length: 13 }, (_, h) => (
                      <option key={h} value={h}>{h} h</option>
                    ))}
                  </select>
                  <select aria-label="Minutos" value={v.minutos} onChange={(e) => mudar("minutos", Number(e.target.value))} className={SELETOR}>
                    {Array.from({ length: 12 }, (_, i) => i * 5).concat(minutosExtra ? [v.minutos] : []).sort((a, b) => a - b).map((m) => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                </div>
                <p className="m-0 text-[13px] text-texto-3">Deixe em 0 h 0 min para não mostrar a duração.</p>
                {campoErro("duracaoMin")}
              </div>
            )}
          </section>

          <section className={`${CAIXA} flex items-center justify-between gap-3 !py-3.5`}>
            <div>
              <p className="m-0 text-[15px] font-semibold">Visível</p>
              <p className="m-0 mt-0.5 text-[13px] text-texto-2">Desligado, o {vocab.item} fica só no painel.</p>
            </div>
            <Interruptor rotulo="Visível" marcado={v.ativo} onChange={(x) => mudar("ativo", x)} />
          </section>

          {erroGeral && (
            <p role="alert" className="m-0 rounded-principal border border-erro-borda bg-erro-fundo px-3.5 py-2.5 text-sm text-erro">
              {erroGeral}
            </p>
          )}

          {editando && (
            <button type="button" onClick={() => setApagarAberto(true)} className="mx-auto mt-2 flex h-11 items-center px-3 text-sm font-medium text-erro md:mx-0 md:mt-4 md:self-start md:px-1">
              {vocab.excluirItem}
            </button>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-borda bg-superficie px-4 pb-6 pt-3 md:static md:shrink-0 md:pb-4">
          <Link href={lista} scroll={false} className="hidden h-[50px] items-center justify-center rounded-principal border border-borda-forte bg-superficie px-5 text-sm font-semibold text-texto md:flex">
            Fechar
          </Link>
          {!editando && (
            <button
              type="button"
              disabled={ocupado}
              onClick={(e) => enviar(e, true)}
              className="h-[50px] min-w-0 flex-1 rounded-principal border border-borda-forte bg-superficie text-sm font-semibold text-texto disabled:opacity-60"
            >
              Salvar e cadastrar outro
            </button>
          )}
          <button
            type="submit"
            disabled={ocupado}
            className={`h-[50px] rounded-principal border-0 bg-destaque text-base font-semibold text-superficie disabled:opacity-60 ${editando ? "w-full" : "w-28"}`}
          >
            {salvando ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </form>

      {toast}

      {apagarAberto && (
        <FolhaConfirmacao
          titulo={`Apagar o ${vocab.item} ${produto?.nome ?? ""}?`}
          texto={`O ${vocab.item} e a foto saem do site. Os pedidos já recebidos continuam como estavam.`}
          aviso="Esta ação não pode ser desfeita."
          confirmar={`Apagar ${vocab.item}`}
          ocupado={apagando}
          onConfirmar={apagar}
          onCancelar={() => setApagarAberto(false)}
        />
      )}
      {saida.pendente && (
        <FolhaConfirmacao
          titulo="Sair sem salvar?"
          texto="Você fez alterações que ainda não foram salvas. Se sair agora, elas serão perdidas."
          confirmar="Sair sem salvar"
          cancelar="Continuar editando"
          onConfirmar={saida.confirmar}
          onCancelar={saida.cancelar}
        />
      )}
    </div>
  );
}
