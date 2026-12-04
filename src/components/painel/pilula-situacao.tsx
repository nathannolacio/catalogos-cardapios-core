import type { StatusSolicitacao } from "@/lib/solicitacoes-painel";
import { ROTULO_STATUS_SOLICITACAO } from "@/lib/formato";

const ESTILO: Record<StatusSolicitacao, string> = {
  pendente: "bg-white text-[#18181B] border-[#D4D4D8]",
  confirmado: "bg-[#18181B] text-white border-[#18181B]",
  nao_enviou: "bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]",
};

/** Pílula de situação do pedido (a situação nunca depende só da cor: tem texto). */
export function PilulaSituacao({ status }: { status: StatusSolicitacao }) {
  return (
    <span className={`inline-flex h-6 shrink-0 items-center rounded-full border px-[9px] text-xs font-semibold ${ESTILO[status]}`}>
      {ROTULO_STATUS_SOLICITACAO[status]}
    </span>
  );
}
