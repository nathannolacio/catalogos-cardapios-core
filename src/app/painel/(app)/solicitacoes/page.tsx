import { exigirCliente } from "@/lib/cliente";
import { urlDoSite } from "@/lib/config";
import { recursosDoPlano } from "@/lib/tenant";
import { detalhe } from "@/lib/solicitacoes-painel";
import { vocabulario } from "@/lib/vocabulario";
import { AbasTopo } from "./abas-topo";
import { carregarLista, lerFiltros, Lista } from "./lista";
import { Detalhe } from "./detalhe";

export default async function Pagina({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { tenant, somenteLeitura } = await exigirCliente();
  const v = vocabulario(tenant.tipo);
  const filtros = lerFiltros(await searchParams);
  const dados = await carregarLista(tenant.id, filtros);
  // No computador o detalhe fica ao lado: mostra o primeiro pedido da lista.
  const primeiro = dados.itens[0] ? await detalhe(tenant.id, dados.itens[0].id) : undefined;
  return (
    <div className="md:flex md:items-start md:gap-0">
      <section className="md:w-[480px] md:shrink-0 md:pr-6">
        <h1 className="m-0 text-2xl font-bold tracking-tight">{v.Pedidos}</h1>
        <AbasTopo pedidos={v.Pedidos} ativa="solicitacoes" bloqueada={!recursosDoPlano(tenant.plano).historicoClientes} />
        <Lista dados={dados} filtros={filtros} selecionadoId={primeiro?.id} siteUrl={urlDoSite(tenant.slug)} vocab={v} />
      </section>
      {primeiro && (
        <section className="hidden min-w-0 flex-1 border-l border-[#EBEBED] pl-8 md:block">
          <Detalhe pedido={primeiro} somenteLeitura={somenteLeitura} vocab={v} />
        </section>
      )}
    </div>
  );
}
