import { notFound } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { tenants, categorias, formasVenda, servicos, solicitacoes } from "@/db/schema";
import { BadgePlano, BadgeSolicitacao, BadgeTenant } from "@/components/badges";
import { situacaoDoAcesso } from "@/lib/acesso";
import { formatarPreco } from "@/lib/formato";
import {
  excluirCategoria,
  excluirCliente,
  excluirServico,
  mudarPlanoCliente,
  mudarStatusCliente,
  mudarStatusSolicitacao,
  salvarCategoria,
} from "@/app/admin/actions";
import { PublicacaoCard } from "./publicacao-card";
import { DadosClienteForm } from "./dados-form";
import { NovaCategoriaForm } from "./nova-categoria-form";
import { ServicoForm } from "./servico-form";
import { RegrasVendaForm } from "./regras-venda-form";
import { precoParaInput } from "@/lib/formato";
import { TipoForm } from "./tipo-form";
import { FiltroNome } from "./filtro-nome";
import { rotuloFormas } from "@/lib/formas-form";
import { usaDuracao, vocabulario } from "@/lib/vocabulario";

/** Adapta action que devolve Resultado para `<form action>` (a tela atual ignora o retorno). */
const sem = (fn: (fd: FormData) => Promise<unknown>) => async (fd: FormData) => {
  "use server";
  await fn(fd);
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ClientePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
  if (!t) notFound();

  const acesso = await situacaoDoAcesso(t);
  const produtos = t.tipo === "produtos";
  const [cats, servs, sols, todasFormas] = await Promise.all([
    db.select().from(categorias).where(eq(categorias.tenantId, id)).orderBy(asc(categorias.ordem), asc(categorias.nome)),
    db.select().from(servicos).where(eq(servicos.tenantId, id)).orderBy(asc(servicos.ordem), asc(servicos.nome)),
    db
      .select()
      .from(solicitacoes)
      .where(and(eq(solicitacoes.tenantId, id)))
      .orderBy(desc(solicitacoes.createdAt))
      .limit(50),
    // 008: uma query por cliente, agrupada em memória.
    produtos
      ? db.select().from(formasVenda).where(eq(formasVenda.tenantId, id)).orderBy(asc(formasVenda.ordem), asc(formasVenda.createdAt))
      : Promise.resolve([]),
  ]);
  const formasPorItem = new Map<string, typeof todasFormas>();
  for (const f of todasFormas) formasPorItem.set(f.servicoId, [...(formasPorItem.get(f.servicoId) ?? []), f]);
  const propsProdutos = (servicoId?: string) =>
    produtos ? { formas: servicoId ? (formasPorItem.get(servicoId) ?? []) : [], atacadoModo: t.atacadoModo } : {};

  const v = vocabulario(t.tipo);
  const comDuracao = usaDuracao(t.tipo);
  const nomeCat = new Map(cats.map((c) => [c.id, c.nome]));
  const opcoesCat = cats.map((c) => ({ id: c.id, nome: c.nome }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">{t.nome}</h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-stone-500">
            <BadgePlano plano={t.plano} />
            <BadgeTenant status={t.status} />
            <a className="underline" href={`/api/catalogo/${t.slug}`} target="_blank">
              /api/catalogo/{t.slug}
            </a>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <PublicacaoCard
          clienteId={t.id}
          status={t.status}
          acesso={{
            ...acesso,
            conviteEnviadoEm: acesso.conviteEnviadoEm?.toISOString() ?? null,
            conviteValidoAte: acesso.conviteValidoAte?.toISOString() ?? null,
            termosAceitosEm: acesso.termosAceitosEm?.toISOString() ?? null,
            ultimoAcessoEm: acesso.ultimoAcessoEm?.toISOString() ?? null,
          }}
        />
        <section className="cartao space-y-4">
          <h2 className="text-lg font-semibold">Plano e status</h2>
          <div>
            <p className="mb-2 text-sm font-medium">Tipo do catálogo</p>
            <TipoForm id={t.id} tipo={t.tipo} status={t.status} />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Plano</p>
            <form action={sem(mudarPlanoCliente)} className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
              <input type="hidden" name="id" value={t.id} />
              {(["start", "pro"] as const).map((p) => (
                <button
                  key={p}
                  name="plano"
                  value={p}
                  role="radio"
                  aria-checked={t.plano === p}
                  className={`h-10 rounded-[9px] border text-sm ${
                    t.plano === p
                      ? "border-stone-200 bg-white font-semibold shadow-sm"
                      : "border-transparent font-medium text-stone-600"
                  }`}
                >
                  {p === "start" ? "Start · R$ 29,90" : "Pro · R$ 39,90"}
                </button>
              ))}
            </form>
            {t.planoAlteradoEm && (
              <p className="mt-2 text-[13px] text-stone-500">
                Plano alterado em {t.planoAlteradoEm.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
              </p>
            )}
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Status</p>
            <div className="space-y-2">
              <div className={`rounded-xl border p-3 ${t.status === "previa" ? "border-stone-900" : "border-stone-200"}`}>
                <p className="text-sm font-semibold">Prévia</p>
                {t.status === "previa" && (
                  <p className="mt-0.5 text-[13px] text-stone-600">Para passar a ativo, use “Publicar”.</p>
                )}
                {t.status === "ativo" && (
                  <form action={sem(mudarStatusCliente)} className="mt-2">
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="previa" className="botao-sec">Voltar para prévia</button>
                  </form>
                )}
              </div>
              <div className={`rounded-xl border p-3 ${t.status === "ativo" ? "border-stone-900" : "border-stone-200"}`}>
                <p className="text-sm font-semibold">Ativo</p>
                {t.status === "suspenso" && (
                  <form action={sem(mudarStatusCliente)} className="mt-2">
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="ativo" className="botao-sec">Reativar</button>
                  </form>
                )}
              </div>
              <div
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                  t.status === "suspenso" ? "border-stone-900" : "border-stone-200"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">Suspensa</p>
                  <p className="mt-0.5 text-[13px] text-stone-600">Site fora do ar e painel só para leitura.</p>
                </div>
                {t.status === "ativo" && (
                  <form action={sem(mudarStatusCliente)}>
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="suspenso" className="botao-sec text-red-700">Suspender</button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="cartao space-y-4">
        <h2 className="font-semibold">Dados do negócio</h2>
        <DadosClienteForm cliente={t} />
        {produtos && (
          <RegrasVendaForm
            id={t.id}
            inicial={{ modo: t.atacadoModo, valor: precoParaInput(t.atacadoValorCentavos), minimo: precoParaInput(t.pedidoMinimoCentavos) }}
          />
        )}
      </section>

      <section className="cartao space-y-4">
        <h2 className="font-semibold">Categorias</h2>
        {cats.length > 0 && (
          <ul className="space-y-2">
            {cats.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-2">
                <form action={salvarCategoria} className="flex flex-1 flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="tenantId" value={t.id} />
                  <input name="nome" defaultValue={c.nome} className="campo max-w-xs flex-1" />
                  <input name="ordem" type="number" min={0} defaultValue={c.ordem} className="campo w-20" title="Ordem" />
                  <label className="flex items-center gap-1 text-sm">
                    <input type="checkbox" name="ativo" defaultChecked={c.ativo} /> visível
                  </label>
                  <button className="botao-sec">Salvar</button>
                </form>
                <form action={excluirCategoria}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="tenantId" value={t.id} />
                  <button className="botao-perigo" title={`Os ${v.itens} dela ficam sem categoria`}>
                    Excluir
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <NovaCategoriaForm tenantId={t.id} />
      </section>

      <section className="cartao space-y-4">
        <h2 className="font-semibold">{v.Itens} ({servs.length})</h2>
        <FiltroNome rotulo={`Buscar ${v.itens}`} item={v.item}>
        <ul className="divide-y divide-stone-100">
          {servs.map((s) => (
            <li key={s.id} data-nome={s.nome} className="py-3">
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-3">
                  {s.fotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.fotoUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-stone-100" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={`truncate font-medium ${s.ativo ? "" : "text-stone-400 line-through"}`}>{s.nome}</p>
                    <p className="truncate text-xs text-stone-500">
                      {s.categoriaId ? nomeCat.get(s.categoriaId) : "Sem categoria"} · {formatarPreco(s.precoCentavos)}
                      {produtos && rotuloFormas(formasPorItem.get(s.id)?.length ?? 0) ? ` · ${rotuloFormas(formasPorItem.get(s.id)?.length ?? 0)}` : ""}
                      {comDuracao && s.duracaoMin ? ` · ${s.duracaoMin} min` : ""}
                    </p>
                  </div>
                  <span className="text-xs text-stone-400">editar</span>
                </summary>
                <div className="mt-4 space-y-3 rounded-lg bg-stone-50 p-4">
                  <ServicoForm key={`${s.id}-${t.tipo}`} tenantId={t.id} categorias={opcoesCat} servico={s} vocab={v} duracao={comDuracao} {...propsProdutos(s.id)} />
                  <form action={excluirServico}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="tenantId" value={t.id} />
                    <button className="botao-perigo">Excluir {v.item}</button>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ul>
        </FiltroNome>
        <details className="rounded-lg border border-dashed border-stone-300 p-4" open={servs.length === 0}>
          <summary className="cursor-pointer text-sm font-medium">+ {v.novoItem}</summary>
          <div className="mt-4">
            <ServicoForm key={`novo-${t.tipo}`} tenantId={t.id} categorias={opcoesCat} vocab={v} duracao={comDuracao} {...propsProdutos()} />
          </div>
        </details>
      </section>

      <section className="cartao space-y-4">
        <h2 className="font-semibold">{v.Pedidos} recentes</h2>
        {sols.length === 0 ? (
          <p className="text-sm text-stone-500">{v.nenhumPedidoAinda}</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {sols.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    <span className="font-mono text-stone-500">#{s.codigo}</span> {s.nome}
                  </p>
                  <p className="text-xs text-stone-500">
                    {s.servicoNome ?? v.semPedidoItem} · {s.telefone} ·{" "}
                    {s.createdAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                    {" · "}
                    {s.aceiteOrigem === "lembrado" ? "Concordo lembrado" : "Concordo marcado"}
                  </p>
                  {s.observacao && <p className="mt-1 text-xs text-stone-600">“{s.observacao}”</p>}
                </div>
                <div className="flex items-center gap-2">
                  <BadgeSolicitacao status={s.status} />
                  <form action={sem(mudarStatusSolicitacao)} className="flex gap-1">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="tenantId" value={t.id} />
                    {s.status !== "confirmado" && (
                      <button name="status" value="confirmado" className="botao-sec">Confirmar</button>
                    )}
                    {s.status !== "nao_enviou" && (
                      <button name="status" value="nao_enviou" className="botao-sec">Não enviou</button>
                    )}
                    {s.status !== "pendente" && (
                      <button name="status" value="pendente" className="botao-sec">Pendente</button>
                    )}
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cartao space-y-3 border-red-200">
        <h2 className="font-semibold text-red-800">Excluir cliente</h2>
        <p className="text-sm text-stone-600">
          Apaga a cliente, categorias, {v.itens}, fotos e {v.pedidos}. Não tem volta. Para confirmar, digite{" "}
          <span className="font-mono">{t.nome}</span>.
        </p>
        <form action={excluirCliente} className="flex gap-2">
          <input type="hidden" name="id" value={t.id} />
          <input name="confirmacao" className="campo max-w-xs" placeholder={t.nome} autoComplete="off" />
          <button className="botao-perigo">Excluir</button>
        </form>
      </section>
    </div>
  );
}
