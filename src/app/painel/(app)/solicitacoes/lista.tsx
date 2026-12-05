import Link from "next/link";
import type { Vocabulario } from "@/lib/vocabulario";
import { contagens, listar, STATUS, type StatusSolicitacao } from "@/lib/solicitacoes-painel";
import { dataCurta } from "@/lib/data-painel";
import { PilulaSituacao } from "@/components/painel/pilula-situacao";

export type Filtros = { status?: StatusSolicitacao; q: string; pagina: number };
type SP = Record<string, string | string[] | undefined>;

const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function lerFiltros(sp: SP): Filtros {
  const status = STATUS.find((s) => s === um(sp.status));
  const pagina = Math.min(40, Math.max(1, parseInt(um(sp.pagina), 10) || 1));
  return { status, q: um(sp.q).trim().slice(0, 80), pagina };
}

export function consulta(f: Partial<Filtros>) {
  const p = new URLSearchParams();
  if (f.status) p.set("status", f.status);
  if (f.q) p.set("q", f.q);
  if (f.pagina && f.pagina > 1) p.set("pagina", String(f.pagina));
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Carrega as páginas 1..N (o "Ver mais" acumula) e as contagens. Tudo filtrado pelo tenant. */
export async function carregarLista(tenantId: string, f: Filtros) {
  const paginas = await Promise.all(Array.from({ length: f.pagina }, (_, i) => listar(tenantId, { status: f.status, q: f.q, pagina: i + 1 })));
  const cont = await contagens(tenantId, f.q);
  const itens = paginas.flatMap((p) => p.itens);
  return { itens, temMais: paginas[paginas.length - 1].temMais, cont, vazioTotal: cont.total === 0 && !f.q && !f.status };
}

type Carregada = Awaited<ReturnType<typeof carregarLista>>;

export function Lista({ dados, filtros, selecionadoId, siteUrl, vocab: v }: { dados: Carregada; filtros: Filtros; selecionadoId?: string; siteUrl?: string; vocab: Vocabulario }) {
  const { itens, temMais, cont, vazioTotal } = dados;
  const manter = { status: filtros.status, q: filtros.q };

  if (vazioTotal) {
    return (
      <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#EBEBED] bg-white px-5 pb-6 pt-9 text-center">
        <div aria-hidden="true" className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border border-[#EBEBED]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13h4l2 3h4l2-3h4" /><path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z" /></svg>
        </div>
        <p className="m-0 mt-4 text-[17px] font-semibold">{v.nenhumPedidoAinda}</p>
        <p className="m-0 mt-1.5 max-w-[290px] text-sm leading-normal text-[#52525B]">{v.quandoPedir}</p>
        {siteUrl && (
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="mt-[22px] flex h-12 items-center justify-center self-stretch rounded-xl border border-[#E4E4E7] text-[15px] font-medium">Ver meu site</a>
        )}
      </div>
    );
  }

  const chips: [string, StatusSolicitacao | undefined, number][] = [
    ["Todos", undefined, cont.total],
    ["Pendentes", "pendente", cont.pendente],
    ["Confirmados", "confirmado", cont.confirmado],
    ["Não enviou", "nao_enviou", cont.nao_enviou],
  ];

  return (
    <>
      <form method="get" action="/painel/solicitacoes" role="search" className="mt-3 flex h-11 items-center gap-2 rounded-[10px] border border-[#E4E4E7] bg-white px-3">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#71717A" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        {filtros.status && <input type="hidden" name="status" value={filtros.status} />}
        <input type="search" name="q" defaultValue={filtros.q} maxLength={80} aria-label="Buscar" placeholder="Buscar por nome ou código" className="min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none" />
      </form>

      <nav aria-label="Filtrar" className="-mx-4 flex gap-1 overflow-x-auto whitespace-nowrap px-4 py-2.5 md:mx-0 md:px-0">
        {chips.map(([rotulo, st, n]) => {
          const ativo = filtros.status === st;
          return (
            <Link
              key={rotulo}
              href={`/painel/solicitacoes${consulta({ q: filtros.q, status: st })}`}
              aria-current={ativo ? "true" : undefined}
              className={`inline-flex h-[34px] shrink-0 items-center rounded-[10px] px-3 text-[13px] ${ativo ? "border border-[#E4E4E7] bg-white font-semibold shadow-[0_1px_2px_rgba(24,24,27,0.06)]" : "font-medium text-[#52525B]"}`}
            >
              {rotulo} {n}
            </Link>
          );
        })}
      </nav>

      {itens.length === 0 ? (
        <div className="rounded-2xl border border-[#EBEBED] bg-white px-5 py-8 text-center">
          <p className="m-0 text-[17px] font-semibold">Nada encontrado.</p>
          <p className="m-0 mt-1.5 text-sm text-[#52525B]">Tente outro nome ou código, ou mude o filtro.</p>
          <Link href="/painel/solicitacoes" className="mt-5 inline-flex h-11 items-center justify-center rounded-[10px] border border-[#E4E4E7] px-5 text-sm font-medium">Limpar filtros</Link>
        </div>
      ) : (
        <ul className="m-0 list-none rounded-2xl border border-[#EBEBED] bg-white p-0">
          {itens.map((s) => (
            <li key={s.id} className="border-b border-[#F0F0F1] last:border-b-0">
              <Link
                href={`/painel/solicitacoes/${s.id}${consulta(manter)}`}
                aria-current={s.id === selecionadoId ? "page" : undefined}
                className={`flex min-h-[68px] items-center gap-3 px-3.5 py-3 first:rounded-t-2xl last:rounded-b-2xl ${s.id === selecionadoId ? "bg-[#F4F4F5]" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-1.5">
                    <span className="truncate text-[15px] font-semibold">{s.nome}</span>
                    <span className="shrink-0 text-[13px] text-[#71717A]">#{s.codigo}</span>
                  </span>
                  <span className="mt-[3px] block truncate text-[13px] text-[#52525B]">{s.servicoNome ?? v.itemRemovido}</span>
                  <span className="mt-0.5 block text-xs text-[#71717A]">{dataCurta(s.createdAt)}</span>
                </span>
                <PilulaSituacao status={s.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {temMais && (
        <Link href={`/painel/solicitacoes${consulta({ ...manter, pagina: filtros.pagina + 1 })}`} scroll={false} className="mt-2.5 flex h-11 w-full items-center justify-center rounded-[10px] border border-[#E4E4E7] bg-white text-sm font-medium">Ver mais</Link>
      )}
      <p className="mx-1 mb-0 mt-3 text-center text-xs leading-normal text-[#71717A]">Pedidos com mais de 12 meses são apagados automaticamente.</p>
    </>
  );
}
