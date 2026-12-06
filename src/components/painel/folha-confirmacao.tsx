"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/** Folha de confirmação embaixo da tela (padrão de "Apagar categoria"). */
export function FolhaConfirmacao({
  titulo,
  texto,
  aviso,
  confirmar,
  cancelar = "Cancelar",
  perigo = true,
  ocupado = false,
  confirmarDesativado = false,
  children,
  onConfirmar,
  onCancelar,
}: {
  titulo: string;
  texto: string;
  aviso?: string;
  confirmar: string;
  cancelar?: string;
  perigo?: boolean;
  ocupado?: boolean;
  /** Mantém o botão de confirmar desativado (ex.: até digitar o nome). */
  confirmarDesativado?: boolean;
  /** Conteúdo extra entre o texto e os botões (ex.: campo de confirmação). */
  children?: ReactNode;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const id = useId();
  const cancelarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelarRef.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancelar();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [onCancelar]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div aria-hidden="true" className="absolute inset-0 bg-[rgba(9,9,11,0.48)]" onClick={onCancelar} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="relative w-full max-w-[440px] rounded-t-[20px] bg-white px-5 pb-7 pt-2.5 md:rounded-[20px]"
      >
        <div aria-hidden="true" className="mx-auto mb-[18px] h-1 w-9 rounded-full bg-[#E4E4E7] md:hidden" />
        <h2 id={id} className="m-0 text-xl font-[650] tracking-tight">{titulo}</h2>
        <p className="m-0 mt-2.5 text-[15px] leading-[1.55] text-[#3F3F46]">{texto}</p>
        {aviso && <p className="m-0 mt-2 text-sm leading-normal text-[#71717A]">{aviso}</p>}
        {children}
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            disabled={ocupado || confirmarDesativado}
            onClick={onConfirmar}
            className={`h-[50px] rounded-xl border-0 text-base font-semibold text-white disabled:opacity-60 ${perigo ? "bg-[#DC2626]" : "bg-[#18181B]"}`}
          >
            {ocupado ? "Aguarde…" : confirmar}
          </button>
          <button
            ref={cancelarRef}
            type="button"
            disabled={ocupado}
            onClick={onCancelar}
            className="h-[50px] rounded-xl border border-[#E4E4E7] bg-white text-base font-medium text-[#18181B]"
          >
            {cancelar}
          </button>
        </div>
      </div>
    </div>
  );
}
