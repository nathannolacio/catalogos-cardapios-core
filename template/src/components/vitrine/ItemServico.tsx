import type { ReactNode } from "react";
import type { ServicoPublico } from "@/lib/tipos";
import { formatarDuracao, formatarPreco } from "@/lib/formato";
import { Foto } from "./Foto";

/**
 * `podeSolicitar`: só quando o negócio tem WhatsApp. `acao` é o slot do botão "Solicitar":
 * `onSolicitar` liga o botão padrão.
 */
export function ItemServico({
  servico,
  podeSolicitar,
  onSolicitar,
  acao,
  rotuloBotao = "Solicitar",
  nome,
  categoria,
}: {
  servico: ServicoPublico;
  podeSolicitar: boolean;
  /** 007: "Solicitar" (Serviços) ou "Adicionar" (Produtos). */
  rotuloBotao?: string;
  /** Nome já com o destaque da busca (padrão: o nome puro). */
  nome?: ReactNode;
  /** Nos resultados da busca: nome da categoria acima do item. */
  categoria?: string | null;
  /** Toque em "Solicitar" (a vitrine abre a folha). */
  onSolicitar?: (servico: ServicoPublico) => void;
  acao?: ReactNode;
}) {
  const duracao = formatarDuracao(servico.duracaoMin);
  const botao =
    acao ??
    (podeSolicitar ? (
      <button
        type="button"
        onClick={() => onSolicitar?.(servico)}
        className="h-10 min-w-11 cursor-pointer rounded-controle border border-borda-forte bg-superficie px-4 text-sm font-medium text-texto shadow-controle"
      >
        {rotuloBotao}
      </button>
    ) : null);
  const foto = servico.fotoUrl;

  return (
    <article className="grid grid-cols-[1fr_auto] gap-y-3 border-b border-divisor py-4 pb-[18px] last:border-b-0 md:grid-cols-[1fr_auto_auto] md:py-[18px]">
      <div className={`min-w-0 md:col-span-1 md:row-start-1 ${foto ? "" : "col-span-2"}`}>
        {categoria && <p className="mb-0.5 text-xs font-medium text-texto-3">{categoria}</p>}
        <h3 className="text-[15px] leading-[1.4] font-semibold wrap-break-word md:text-[17px]">{nome ?? servico.nome}</h3>
        {servico.descricao && (
          <p className="mt-1 text-sm leading-normal wrap-break-word text-texto-2 md:mt-1.5 md:max-w-[520px] md:text-[15px] md:leading-[1.55]">
            {servico.descricao}
          </p>
        )}
      </div>
      {foto && (
        <div className="col-start-2 row-start-1 ml-3.5 md:row-span-2 md:mr-6 md:ml-6 md:self-center">
          <Foto url={foto} />
        </div>
      )}
      <p className="col-start-1 row-start-2 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 md:-mt-0.5">
        <span className="text-[17px] font-semibold tracking-[-0.01em] tabular-nums md:text-lg">
          {formatarPreco(servico.precoCentavos)}
        </span>
        {duracao && (
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-etiqueta px-2 text-xs font-medium text-texto-2">
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="md:hidden">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {duracao}
          </span>
        )}
      </p>
      {botao && (
        <div className="col-start-2 row-start-2 shrink-0 justify-self-end md:col-start-3 md:row-span-2 md:row-start-1 md:ml-6 md:self-center">
          {botao}
        </div>
      )}
    </article>
  );
}
