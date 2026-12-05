"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PEDIDOS = "Solicitações";
const ITENS = [
  { href: "/painel/catalogo", rotulo: "Catálogo", lateral: "Catálogo", icone: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></> },
  { href: "/painel/solicitacoes", rotulo: PEDIDOS, lateral: PEDIDOS, icone: <><path d="M4 13h4l2 3h4l2-3h4" /><path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z" /></> },
  { href: "/painel/dados", rotulo: "Dados", lateral: "Dados do negócio", icone: <><path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9" /><path d="M3 10 5 4h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" /></> },
];

function Icone({ children, tamanho }: { children: React.ReactNode; tamanho: number }) {
  return (
    <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export function rotuloSelo(n: number) {
  return n > 99 ? "99+" : String(n);
}

/** Menu do painel: 3 abas embaixo no celular, menu lateral no computador. */
export function Abas({ variante, pendentes = 0, pedidos = PEDIDOS }: { variante: "embaixo" | "lateral"; pendentes?: number; /** 007: "Pedidos" no tipo Produtos. */ pedidos?: string }) {
  const caminho = usePathname();
  const itens = ITENS.map((i) => (i.rotulo === PEDIDOS ? { ...i, rotulo: pedidos, lateral: pedidos } : i));
  const ativo = (href: string) => caminho === href || caminho.startsWith(href + "/");

  if (variante === "embaixo") {
    return (
      <nav aria-label="Menu" className="fixed inset-x-0 bottom-0 z-20 grid h-[76px] grid-cols-3 border-t border-[#EBEBED] bg-white pb-3 md:hidden">
        {itens.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo(i.href) ? "page" : undefined}
            aria-label={i.href.endsWith("solicitacoes") && pendentes > 0 ? `${i.rotulo}, ${pendentes} pendentes` : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 text-xs ${ativo(i.href) ? "font-semibold text-[#18181B]" : "font-medium text-[#71717A]"}`}
          >
            <Icone tamanho={22}>{i.icone}</Icone>
            {i.rotulo}
            {i.href.endsWith("solicitacoes") && pendentes > 0 && (
              <span data-testid="selo" className="absolute left-1/2 top-2 ml-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#DC2626] px-[5px] text-[11px] font-bold text-white">{rotuloSelo(pendentes)}</span>
            )}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Menu" className="mt-6 flex flex-col gap-0.5">
      {itens.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={ativo(i.href) ? "page" : undefined}
          className={`flex h-10 items-center gap-2.5 rounded-[10px] px-2.5 text-sm ${ativo(i.href) ? "bg-[#F4F4F5] font-semibold text-[#18181B]" : "font-medium text-[#52525B]"}`}
        >
          <Icone tamanho={18}>{i.icone}</Icone>
          <span className="flex-1">{i.lateral}</span>
          {i.href.endsWith("solicitacoes") && pendentes > 0 && (
            <span data-testid="selo" className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1.5 text-[11px] font-bold text-white">{rotuloSelo(pendentes)}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
