"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { rotuloSelo } from "@/components/painel/abas";

const ICONES = {
  catalogo: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  pedidos: (
    <>
      <path d="M4 13h4l2 3h4l2-3h4" />
      <path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z" />
    </>
  ),
  dados: (
    <>
      <path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9" />
      <path d="M3 10 5 4h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" />
    </>
  ),
  publicacao: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
};

function Icone({ nome }: { nome: keyof typeof ICONES }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {ICONES[nome]}
    </svg>
  );
}

/** As 4 seções da cliente: abas embaixo no celular (rótulos curtos), menu lateral no computador (nomes completos). */
export function AbasCliente({
  clienteId,
  variante,
  rotuloPedidos,
  pendentes,
}: {
  clienteId: string;
  variante: "embaixo" | "lateral";
  rotuloPedidos: string;
  pendentes: number;
}) {
  const caminho = usePathname().toLowerCase();
  const base = `/admin/clientes/${clienteId}`;
  const baseMin = base.toLowerCase();
  const itens = [
    { slug: "catalogo", curto: "Catálogo", completo: "Catálogo" },
    { slug: "pedidos", curto: rotuloPedidos, completo: rotuloPedidos },
    { slug: "dados", curto: "Dados", completo: "Dados e regras" },
    { slug: "publicacao", curto: "Publicação", completo: "Publicação e plano" },
  ] as const;
  const ativo = (slug: string) => caminho === `${baseMin}/${slug}` || caminho.startsWith(`${baseMin}/${slug}/`);
  const aria = (slug: string, rotulo: string) =>
    slug === "pedidos" && pendentes > 0 ? `${rotulo}, ${pendentes} pendentes` : undefined;

  if (variante === "embaixo") {
    return (
      <nav
        aria-label="Seções da cliente"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 gap-1 border-t border-borda bg-superficie px-2 pb-5 pt-2 md:hidden"
      >
        {itens.map((i) => (
          <Link
            key={i.slug}
            href={`${base}/${i.slug}`}
            aria-current={ativo(i.slug) ? "page" : undefined}
            aria-label={aria(i.slug, i.curto)}
            className={`flex h-14 min-w-0 flex-col items-center justify-center gap-[3px] rounded-principal text-[11px] ${
              ativo(i.slug) ? "bg-etiqueta font-semibold text-texto" : "font-medium text-texto-2"
            }`}
          >
            <span className="relative flex">
              <Icone nome={i.slug} />
              {i.slug === "pedidos" && pendentes > 0 && (
                <span
                  data-testid="selo"
                  className="absolute -top-1.5 left-3 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-erro px-[5px] text-[11px] font-bold text-superficie"
                >
                  {rotuloSelo(pendentes)}
                </span>
              )}
            </span>
            <span className="max-w-full truncate">{i.curto}</span>
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Seções da cliente" className="mt-5 flex flex-col gap-1">
      {itens.map((i) => (
        <Link
          key={i.slug}
          href={`${base}/${i.slug}`}
          aria-current={ativo(i.slug) ? "page" : undefined}
          aria-label={aria(i.slug, i.completo)}
          className={`flex h-11 items-center gap-3 rounded-principal px-3 text-sm ${
            ativo(i.slug) ? "bg-etiqueta font-semibold text-texto" : "font-medium text-texto-2"
          }`}
        >
          <Icone nome={i.slug} />
          <span className="flex-1">{i.completo}</span>
          {i.slug === "pedidos" && pendentes > 0 && (
            <span
              data-testid="selo"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-erro px-1.5 text-[11px] font-bold text-superficie"
            >
              {rotuloSelo(pendentes)}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
