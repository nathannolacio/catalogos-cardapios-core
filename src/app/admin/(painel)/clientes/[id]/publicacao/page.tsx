import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { situacaoDoAcesso } from "@/lib/acesso";
import { vocabulario } from "@/lib/vocabulario";
import { ExcluirCliente } from "./excluir-cliente";
import { PlanoStatus } from "./plano-status";
import { PublicacaoCard } from "./publicacao-card";
import { TipoForm } from "./tipo-form";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const acesso = await situacaoDoAcesso(t);
  const v = vocabulario(t.tipo);

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <h2 className="m-0 pb-1 text-[22px] font-bold tracking-tight">Publicação e plano</h2>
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
      <PlanoStatus
        id={t.id}
        nome={t.nome}
        plano={t.plano}
        status={t.status}
        planoAlteradoEm={t.planoAlteradoEm?.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) ?? null}
      />
      <section className="cartao space-y-2.5">
        <h3 className="m-0 text-[17px] font-semibold">Tipo do catálogo</h3>
        <TipoForm id={t.id} tipo={t.tipo} status={t.status} />
      </section>
      <div aria-hidden="true" className="flex h-7 items-center">
        <span className="h-px flex-1 bg-borda-forte" />
      </div>
      <ExcluirCliente id={t.id} nome={t.nome} itens={v.itens} pedidos={v.pedidos} />
    </div>
  );
}
