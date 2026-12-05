import Link from "next/link";
import { BotaoSair } from "@/components/sair";

function IconeClientes({ tamanho = 20 }: { tamanho?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" />
    </svg>
  );
}

const ITEM_ATIVO =
  "flex h-11 items-center gap-3 rounded-controle border border-borda bg-superficie px-3 text-sm font-semibold text-texto shadow-[0_1px_2px_rgba(24,24,27,.05)]";

/** Casca da lista e da nova cliente: topo no celular, menu lateral no computador. */
export function CascaAdmin({ email, children }: { email: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-fundo text-texto md:flex">
      <header className="flex items-center justify-between gap-3 border-b border-borda bg-superficie px-4 py-2.5 md:hidden">
        <Link href="/admin" className="text-base font-bold tracking-tight">
          Cardápios <span className="font-medium text-texto-3">· Admin</span>
        </Link>
        <BotaoSair />
      </header>

      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-borda bg-superficie px-4 py-6 md:flex">
        <p className="mx-3 text-lg font-bold tracking-tight">
          Cardápios <span className="font-medium text-texto-3">· Admin</span>
        </p>
        <nav aria-label="Menu" className="mt-7 flex flex-col gap-1">
          <Link href="/admin" aria-current="page" className={ITEM_ATIVO}>
            <IconeClientes />
            Clientes
          </Link>
        </nav>
        <div className="mt-auto flex items-center gap-2.5 border-t border-divisor px-3 pt-3.5">
          <span className="min-w-0 flex-1 truncate text-[13px] text-texto-2" title={email}>
            {email}
          </span>
          <BotaoSair />
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
