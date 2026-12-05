"use client";

import { useEffect, useState } from "react";
import type { Atalho } from "@/lib/vitrine";

/** `topo`: a busca (007), presa junto com os atalhos. Com `topo`, a faixa aparece mesmo sem atalhos. */
export function Atalhos({ atalhos, topo }: { atalhos: Atalho[]; topo?: React.ReactNode }) {
  const [ativo, setAtivo] = useState(atalhos[0]?.id);

  useEffect(() => {
    const secoes = atalhos.map((a) => document.getElementById(a.id)).filter((e): e is HTMLElement => !!e);
    if (secoes.length === 0 || typeof IntersectionObserver === "undefined") return;
    const visiveis = new Set<string>();
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) visiveis.add(e.target.id);
          else visiveis.delete(e.target.id);
        }
        const primeiro = atalhos.find((a) => visiveis.has(a.id));
        if (primeiro) setAtivo(primeiro.id);
      },
      { rootMargin: "-72px 0px -55% 0px" },
    );
    secoes.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [atalhos]);

  if (atalhos.length === 0 && !topo) return null;
  return (
    <div className="sticky top-0 z-10 bg-fundo">
      {topo && <div className="mx-auto max-w-[1128px] px-3 pt-2 pb-1 md:px-6 xl:px-0">{topo}</div>}
      {atalhos.length > 0 && (
    <nav aria-label="Categorias">
      <div className="mx-auto flex max-w-[1128px] gap-1 overflow-x-auto px-5 pt-2 pb-3 whitespace-nowrap md:px-6 md:pt-1 md:pb-2 xl:px-0">
        {atalhos.map((a) => {
          const ligado = a.id === ativo;
          return (
            <a
              key={a.id}
              href={`#${a.id}`}
              aria-current={ligado ? "true" : undefined}
              onClick={() => setAtivo(a.id)}
              className={`inline-flex h-11 shrink-0 items-center rounded-controle border px-3.5 text-sm md:h-10 ${
                ligado
                  ? "border-borda-forte bg-superficie font-semibold text-texto shadow-controle"
                  : "border-transparent font-medium text-texto-2"
              }`}
            >
              {a.rotulo}
            </a>
          );
        })}
      </div>
    </nav>
      )}
      {topo && atalhos.length === 0 && <div className="pb-2" />}
    </div>
  );
}
