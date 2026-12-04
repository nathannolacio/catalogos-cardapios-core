import type { ReactNode } from "react";

export function CartaoCategoria({
  id,
  titulo,
  total,
  children,
}: {
  id: string;
  titulo: string | null;
  total: number;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={titulo ?? "Serviços"}
      className="scroll-mt-16 rounded-cartao border border-borda bg-superficie px-4 md:px-6"
    >
      {titulo && (
        <div className="flex items-baseline justify-between gap-3 pt-[18px] pb-1.5 md:pt-[22px]">
          <h2 className="min-w-0 text-[17px] leading-[1.3] font-semibold tracking-[-0.01em] wrap-break-word md:text-[18px]">
            {titulo}
          </h2>
          <span className="shrink-0 text-[13px] text-texto-3">
            {total} {total === 1 ? "serviço" : "serviços"}
          </span>
        </div>
      )}
      {children}
    </section>
  );
}
