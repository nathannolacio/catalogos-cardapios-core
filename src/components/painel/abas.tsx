"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/painel/catalogo", rotulo: "Catálogo", lateral: "Catálogo", icone: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></> },
  { href: "/painel/solicitacoes", rotulo: "Solicitações", lateral: "Solicitações", icone: <><path d="M4 13h4l2 3h4l2-3h4" /><path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z" /></> },
  { href: "/painel/dados", rotulo: "Dados", lateral: "Dados do negócio", icone: <><path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9" /><path d="M3 10 5 4h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" /></> },
];

function Icone({ children, tamanho }: { children: React.ReactNode; tamanho: number }) {
  return (
    <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

/** Menu do painel: 3 abas embaixo no celular, menu lateral no computador. */
export function Abas({ variante }: { variante: "embaixo" | "lateral" }) {
  const caminho = usePathname();
  const ativo = (href: string) => caminho === href || caminho.startsWith(href + "/");

  if (variante === "embaixo") {
    return (
      <nav aria-label="Menu" className="fixed inset-x-0 bottom-0 z-20 grid h-[76px] grid-cols-3 border-t border-[#EBEBED] bg-white pb-3 md:hidden">
        {ITENS.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo(i.href) ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-xs ${ativo(i.href) ? "font-semibold text-[#18181B]" : "font-medium text-[#71717A]"}`}
          >
            <Icone tamanho={22}>{i.icone}</Icone>
            {i.rotulo}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Menu" className="mt-6 flex flex-col gap-0.5">
      {ITENS.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={ativo(i.href) ? "page" : undefined}
          className={`flex h-10 items-center gap-2.5 rounded-[10px] px-2.5 text-sm ${ativo(i.href) ? "bg-[#F4F4F5] font-semibold text-[#18181B]" : "font-medium text-[#52525B]"}`}
        >
          <Icone tamanho={18}>{i.icone}</Icone>
          {i.lateral}
        </Link>
      ))}
    </nav>
  );
}
