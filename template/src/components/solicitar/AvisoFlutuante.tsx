"use client";

import { useEffect } from "react";

/** Faixa escura no rodapé da página; some sozinha depois de alguns segundos. */
export function AvisoFlutuante({ mensagem, onFechar }: { mensagem: string | null; onFechar: () => void }) {
  useEffect(() => {
    if (!mensagem) return;
    const t = setTimeout(onFechar, 6000);
    return () => clearTimeout(t);
  }, [mensagem, onFechar]);

  if (!mensagem) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-7 z-40 mx-auto flex max-w-[480px] items-center gap-3 rounded-[14px] bg-destaque px-4 py-3.5 text-superficie shadow-aviso"
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16h.01" />
      </svg>
      <p className="text-sm leading-[1.4]">{mensagem}</p>
    </div>
  );
}
