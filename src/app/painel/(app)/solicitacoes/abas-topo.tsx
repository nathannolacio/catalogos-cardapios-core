import Link from "next/link";

/** Abas "Solicitações" | "Clientes" no topo da tela. `bloqueada` (plano Start) mostra o cadeado. */
export function AbasTopo({ ativa, bloqueada = false, pedidos = "Solicitações" }: { ativa: "solicitacoes" | "clientes"; bloqueada?: boolean; pedidos?: string }) {
  const base = "flex h-9 items-center justify-center gap-1.5 rounded-[9px] text-sm";
  const on = "bg-white font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.06)]";
  const off = "font-medium text-[#52525B]";
  return (
    <div role="tablist" className="mt-3.5 grid grid-cols-2 gap-1 rounded-xl bg-[#EDEDEF] p-1">
      <Link href="/painel/solicitacoes" role="tab" aria-selected={ativa === "solicitacoes"} className={`${base} ${ativa === "solicitacoes" ? on : off}`}>{pedidos}</Link>
      <Link href="/painel/solicitacoes/clientes" role="tab" aria-selected={ativa === "clientes"} className={`${base} ${ativa === "clientes" ? on : off}`}>
        Clientes
        {bloqueada && <svg aria-label="Disponível no Pro" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>}
      </Link>
    </div>
  );
}
