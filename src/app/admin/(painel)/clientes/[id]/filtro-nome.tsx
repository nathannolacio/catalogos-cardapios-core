"use client";

import { useEffect, useRef, useState } from "react";
import { casa } from "@/lib/busca";

/**
 * 007 r12: busca por nome na lista do catálogo do admin. Os itens (renderizados no servidor, com os formulários)
 * marcam `data-nome`; o filtro só esconde e mostra. Itens desativados também aparecem.
 */
export function FiltroNome({ rotulo, item, children }: { rotulo: string; /** "serviço" ou "produto" */ item: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [nenhum, setNenhum] = useState(false);

  useEffect(() => {
    const itens = ref.current?.querySelectorAll<HTMLElement>("[data-nome]") ?? [];
    let visiveis = 0;
    itens.forEach((el) => {
      const ok = casa(q, el.dataset.nome);
      el.hidden = !ok;
      if (ok) visiveis++;
    });
    setNenhum(itens.length > 0 && visiveis === 0);
  }, [q, children]);

  return (
    <div className="space-y-3">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={rotulo} aria-label={rotulo} className="campo" />
      <div ref={ref}>{children}</div>
      {nenhum && (
        <p className="text-sm text-stone-500">
          Nenhum {item} encontrado para “{q.trim()}”.{" "}
          <button type="button" className="underline" onClick={() => setQ("")}>Limpar busca</button>
        </p>
      )}
    </div>
  );
}
