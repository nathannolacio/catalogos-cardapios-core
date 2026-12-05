import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { servicos } from "@/db/schema";
import { linkWhatsapp, type detalhe as detalheFn } from "@/lib/solicitacoes-painel";
import { dataCurta, dataHora, telefoneBonito } from "@/lib/data-painel";
import { formatarPreco } from "@/lib/formato";
import type { Vocabulario } from "@/lib/vocabulario";
import { AcoesDetalhe } from "./acoes-detalhe";

type Pedido = NonNullable<Awaited<ReturnType<typeof detalheFn>>>;

/** Detalhe do pedido. O preço é o atual do serviço (se ele ainda existir), sempre do mesmo tenant. */
export async function Detalhe({ pedido, somenteLeitura, vocab: v }: { pedido: Pedido; somenteLeitura: boolean; vocab: Vocabulario }) {
  let preco: string | null = null;
  if (pedido.servicoId) {
    const [s] = await db
      .select({ preco: servicos.precoCentavos })
      .from(servicos)
      .where(and(eq(servicos.tenantId, pedido.tenantId), eq(servicos.id, pedido.servicoId)))
      .limit(1);
    if (s) preco = formatarPreco(s.preco);
  }
  return (
    <div className="flex flex-col gap-3">
      <section className="rounded-2xl border border-[#EBEBED] bg-white p-4 md:border-0 md:bg-transparent md:p-0">
        <p className="m-0 hidden text-[13px] text-[#71717A] md:block">{v.Pedido} #{pedido.codigo} · {dataCurta(pedido.createdAt)}</p>
        <p className="m-0 text-xl font-bold tracking-tight md:mt-1.5 md:text-[22px]">{pedido.nome}</p>
        <p className="m-0 mt-1 text-[15px] text-[#3F3F46] md:mt-0.5">{telefoneBonito(pedido.telefone)}</p>
        <p className="m-0 mt-0.5 text-[13px] text-[#71717A] md:hidden">{dataCurta(pedido.createdAt)}</p>
        <a href={linkWhatsapp(pedido.telefone)} target="_blank" rel="noopener noreferrer" className="mt-3.5 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#18181B] text-[15px] font-semibold text-white md:mt-4 md:h-11 md:rounded-[10px] md:text-sm">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19Z" /></svg>
          Conversar no WhatsApp
        </a>
      </section>

      <section className="rounded-2xl border border-[#EBEBED] bg-white px-4 py-1">
        <div className="flex justify-between gap-3 py-3 text-[15px] md:text-sm">
          <span>{pedido.servicoNome ?? v.itemRemovido}</span>
          {preco && <span className="shrink-0">{preco}</span>}
        </div>
      </section>

      {pedido.observacao && (
        <section className="rounded-2xl border border-[#EBEBED] bg-white px-4 py-3.5 md:border-0 md:bg-transparent md:p-0">
          <p className="m-0 text-[13px] text-[#71717A]">Observação</p>
          <p className="m-0 mt-1 whitespace-pre-wrap break-words text-[15px] leading-normal md:text-sm">{pedido.observacao}</p>
        </section>
      )}

      <AcoesDetalhe key={pedido.id} id={pedido.id} status={pedido.status} somenteLeitura={somenteLeitura} textos={{ apagar: v.apagarPedido, confirmar: v.apagarEstePedido, corpo: v.apagarPedidoCorpo }} />

      <p className="m-0 mx-1 text-xs leading-normal text-[#71717A]">
        Concordou com o aviso de privacidade em {dataHora(pedido.consentimentoEm)} ({pedido.aceiteOrigem === "lembrado" ? "lembrado do aparelho" : "marcado na hora"}).
      </p>
    </div>
  );
}
