import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, formasVenda, servicos } from "@/db/schema";
import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { formatarPreco } from "@/lib/formato";
import { excluirCategoria, excluirServico, salvarCategoria } from "@/app/admin/actions";
import { NovaCategoriaForm } from "../nova-categoria-form";
import { ServicoForm } from "../servico-form";
import { FiltroNome } from "../filtro-nome";
import { rotuloFormas } from "@/lib/formas-form";
import { usaDuracao, vocabulario } from "@/lib/vocabulario";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const produtos = t.tipo === "produtos";
  const [cats, servs, todasFormas] = await Promise.all([
    db.select().from(categorias).where(eq(categorias.tenantId, t.id)).orderBy(asc(categorias.ordem), asc(categorias.nome)),
    db.select().from(servicos).where(eq(servicos.tenantId, t.id)).orderBy(asc(servicos.ordem), asc(servicos.nome)),
    // 008: uma query por cliente, agrupada em memória.
    produtos
      ? db.select().from(formasVenda).where(eq(formasVenda.tenantId, t.id)).orderBy(asc(formasVenda.ordem), asc(formasVenda.createdAt))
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
    </div>
  );
}
