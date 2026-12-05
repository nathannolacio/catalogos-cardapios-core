import type { ReactNode } from "react";

export function CartaoCategoria({
  id,
  titulo,
  total,
  children,
  rotulo = "Serviços",
  contagem,
}: {
  id: string;
  titulo: string | null;
  total: number;
  children: ReactNode;
  /** aria-label quando não há título (007: "Serviços" ou "Produtos"). */
  rotulo?: string;
  /** Texto da contagem (padrão: "N serviço(s)"). */
  contagem?: string;
}) {
  return (
    <section
      id={id}
      aria-label={titulo ?? rotulo}
      className="scroll-mt-16 [body:has([role=search])_&]:scroll-mt-[136px] rounded-cartao border border-borda bg-superficie px-4 md:px-6"
    >
      {titulo && (
        <div className="flex items-baseline justify-between gap-3 pt-[18px] pb-1.5 md:pt-[22px]">
          <h2 className="min-w-0 text-[17px] leading-[1.3] font-semibold tracking-[-0.01em] wrap-break-word md:text-[18px]">
            {titulo}
          </h2>
          <span className="shrink-0 text-[13px] text-texto-3">
            {contagem ?? `${total} ${total === 1 ? "serviço" : "serviços"}`}
          </span>
        </div>
      )}
      {children}
    </section>
  );
}
