"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Folha por cima da página (celular) / janela de 480 px (computador).
 * Com o teclado aberto a folha ocupa a área visível inteira; o conteúdo rola e o rodapé do formulário fica preso.
 */
export function Folha({
  aberta,
  onFechar,
  titulo,
  children,
}: {
  aberta: boolean;
  onFechar: () => void;
  /** Sem título, o conteúdo traz o próprio `<h2 id="folha-titulo">`. */
  titulo?: string;
  children: ReactNode;
}) {
  const painel = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<{ top: number; height: number } | null>(null);
  const [teclado, setTeclado] = useState(false);

  useEffect(() => {
    if (!aberta) return;
    const anterior = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    painel.current?.focus({ preventScroll: true });
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    document.addEventListener("keydown", aoTeclar);
    const vv = window.visualViewport;
    const medir = () => {
      if (!vv) return;
      setArea({ top: vv.offsetTop, height: vv.height });
      setTeclado(window.innerHeight - vv.height > 120);
    };
    medir();
    vv?.addEventListener("resize", medir);
    vv?.addEventListener("scroll", medir);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", aoTeclar);
      vv?.removeEventListener("resize", medir);
      vv?.removeEventListener("scroll", medir);
      anterior?.focus?.({ preventScroll: true });
    };
  }, [aberta, onFechar]);

  if (!aberta) return null;

  return (
    <div
      className="fixed inset-x-0 z-50 flex items-end justify-center md:items-start md:pt-16"
      style={area ? { top: area.top, height: area.height } : { top: 0, bottom: 0 }}
    >
      <div aria-hidden="true" onClick={onFechar} className="absolute inset-0 bg-fundo-escuro" />
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="folha-titulo"
        tabIndex={-1}
        className={`relative flex w-full min-h-0 flex-col bg-superficie px-5 pt-2 outline-none md:max-h-[calc(100%-96px)] md:w-[480px] md:rounded-folha md:px-7 md:pt-5 md:shadow-janela ${
          teclado ? "h-full max-h-full rounded-t-folha" : "max-h-full rounded-t-folha"
        }`}
      >
        <div aria-hidden="true" className="mx-auto mb-1.5 h-1 w-9 shrink-0 rounded bg-borda-forte md:hidden" />
        <div className={`flex shrink-0 items-center ${titulo ? "justify-between" : "justify-end"}`}>
          {titulo && (
            <h2 id="folha-titulo" className="text-lg font-semibold tracking-[-0.01em] md:text-xl">
              {titulo}
            </h2>
          )}
          <button
            type="button"
            aria-label="Fechar"
            onClick={onFechar}
            className="-mr-2.5 flex size-11 cursor-pointer items-center justify-center rounded-controle border-0 bg-transparent text-texto-2 md:-mr-2 md:size-10"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
