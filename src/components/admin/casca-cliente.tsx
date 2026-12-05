import Link from "next/link";
import { BotaoSair } from "@/components/sair";
import { PilulaPlano, PilulaSituacao, PilulaTipo } from "@/components/admin/pilulas";
import { AbasCliente } from "@/components/admin/abas-cliente";

type Cliente = {
  id: string;
  nome: string;
  tipo: "servicos" | "produtos";
  status: "previa" | "ativo" | "suspenso";
  plano: "start" | "pro";
};

function Seta() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function IconeSite({ tamanho }: { tamanho: number }) {
  return (
    <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5" />
    </svg>
  );
}

/** Casca da cliente: cabeçalho + abas embaixo (celular) ou menu lateral (computador). */
export function CascaCliente({
  cliente,
  email,
  urlSite,
  rotuloPedidos,
  pendentes,
  children,
}: {
  cliente: Cliente;
  email: string;
  urlSite: string | undefined;
  rotuloPedidos: string;
  pendentes: number;
  children: React.ReactNode;
}) {
  const pilulas = (
    <div className="flex flex-wrap gap-1.5">
      <PilulaTipo tipo={cliente.tipo} />
      <PilulaSituacao status={cliente.status} />
      <PilulaPlano plano={cliente.plano} />
    </div>
  );

  return (
    <div className="min-h-screen bg-fundo text-texto md:flex">
      <header className="border-b border-borda bg-superficie px-4 pb-3 pt-1 md:hidden">
        <div className="-ml-2 flex items-center justify-between gap-2">
          <Link href="/admin" className="flex h-11 min-w-0 items-center gap-1 px-2 text-sm font-medium">
            <Seta />
            <span className="truncate">Voltar para clientes</span>
          </Link>
          {urlSite && (
            <a
              href={urlSite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-controle border border-borda-forte bg-superficie px-4 text-sm font-medium"
            >
              Ver site
              <IconeSite tamanho={15} />
            </a>
          )}
        </div>
        <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight" title={cliente.nome}>
          {cliente.nome}
        </h1>
        <div className="mt-2">{pilulas}</div>
      </header>

      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-borda bg-superficie px-4 pb-6 pt-5 md:flex">
        <Link href="/admin" className="-ml-1 flex h-11 items-center gap-1 px-2 text-sm font-medium text-texto-2">
          <Seta />
          Voltar para clientes
        </Link>
        <div className="mt-3 rounded-cartao bg-fundo p-3.5">
          <p className="truncate text-base font-bold tracking-tight" title={cliente.nome}>
            {cliente.nome}
          </p>
          <div className="mt-2">{pilulas}</div>
        </div>
        <AbasCliente clienteId={cliente.id} variante="lateral" rotuloPedidos={rotuloPedidos} pendentes={pendentes} />
        <div className="mt-auto flex flex-col gap-1">
          {urlSite && (
            <a
              href={urlSite}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center gap-3 rounded-principal px-3 text-sm font-medium text-texto-2"
            >
              <IconeSite tamanho={20} />
              Ver site
            </a>
          )}
          <div className="mt-2 flex items-center gap-2.5 border-t border-divisor px-3 pt-3.5">
            <span className="min-w-0 flex-1 truncate text-[13px] text-texto-2" title={email}>
              {email}
            </span>
            <BotaoSair />
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-32 pt-5 md:px-10 md:pb-10 md:pt-7">{children}</main>
      <AbasCliente clienteId={cliente.id} variante="embaixo" rotuloPedidos={rotuloPedidos} pendentes={pendentes} />
    </div>
  );
}
