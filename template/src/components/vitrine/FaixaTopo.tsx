import { frasesDaFaixa } from "@/lib/formas";
import type { RegrasVenda } from "@/lib/tipos";

/** 008 r14: faixa discreta com pedido mínimo e regra de atacado. Sem nada a dizer, não renderiza. */
export function FaixaTopo({ regras }: { regras?: RegrasVenda }) {
  const frases = frasesDaFaixa(regras);
  if (frases.length === 0) return null;
  return (
    <div className="mx-auto max-w-[1128px] px-3 pb-3 md:px-6 xl:px-0">
      <ul className="flex flex-col gap-1 rounded-controle border border-borda bg-etiqueta px-3.5 py-2.5 text-sm leading-snug text-texto-2 md:flex-row md:flex-wrap md:gap-x-6">
        {frases.map((f) => (
          <li key={f} className="wrap-break-word">
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}
