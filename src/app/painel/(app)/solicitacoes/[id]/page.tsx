import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { exigirCliente } from "@/lib/cliente";
import { urlDoSite } from "@/lib/config";
import { recursosDoPlano } from "@/lib/tenant";
import { detalhe } from "@/lib/solicitacoes-painel";
import { vocabulario } from "@/lib/vocabulario";
import { AbasTopo } from "../abas-topo";
import { carregarLista, consulta, lerFiltros, Lista } from "../lista";
import { Detalhe } from "../detalhe";

export default async function Pagina({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { tenant, somenteLeitura } = await exigirCliente();
  const v = vocabulario(tenant.tipo);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const pedido = await detalhe(tenant.id, id); // sempre filtrado pelo tenant da sessão
  if (!pedido) notFound();
  const filtros = lerFiltros(await searchParams);
  const dados = await carregarLista(tenant.id, filtros);
  return (
    <div className="md:flex md:items-start">
      <section className="hidden md:block md:w-[480px] md:shrink-0 md:pr-6">
        <h1 className="m-0 text-2xl font-bold tracking-tight">{v.Pedidos}</h1>
        <AbasTopo pedidos={v.Pedidos} ativa="solicitacoes" bloqueada={!recursosDoPlano(tenant.plano).historicoClientes} />
        <Lista dados={dados} filtros={filtros} selecionadoId={pedido.id} siteUrl={urlDoSite(tenant.slug)} vocab={v} />
      </section>
      <section className="min-w-0 flex-1 md:border-l md:border-[#EBEBED] md:pl-8">
        <div className="mb-3 flex items-center gap-1 md:hidden">
          <Link href={`/painel/solicitacoes${consulta({ status: filtros.status, q: filtros.q })}`} aria-label={v.voltarPedidos} className="-ml-3 flex h-11 w-11 items-center justify-center">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </Link>
          <h1 className="m-0 text-[17px] font-semibold">{v.Pedido} #{pedido.codigo}</h1>
        </div>
        <Detalhe pedido={pedido} somenteLeitura={somenteLeitura} vocab={v} />
      </section>
    </div>
  );
}
