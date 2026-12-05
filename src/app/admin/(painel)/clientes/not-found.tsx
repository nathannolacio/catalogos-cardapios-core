import Link from "next/link";

export default function ClienteNaoEncontrada() {
  return (
    <div className="min-h-screen bg-fundo text-texto">
      <header className="flex h-[60px] items-center gap-1 border-b border-borda bg-superficie pl-1 pr-4">
        <Link href="/admin" aria-label="Voltar para clientes" className="flex h-11 w-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <p className="text-[17px] font-semibold">Clientes</p>
      </header>
      <section className="mx-4 mt-6 flex flex-col items-center gap-2 rounded-cartao border border-borda bg-superficie px-6 pb-10 pt-12 text-center md:mx-auto md:max-w-[480px]">
        <span aria-hidden="true" className="mb-2 flex h-14 w-14 items-center justify-center rounded-cartao border border-borda-forte">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
            <path d="M16 6l5 5M21 6l-5 5" />
          </svg>
        </span>
        <h1 className="text-lg font-semibold">Cliente não encontrada</h1>
        <p className="max-w-[270px] text-sm leading-relaxed text-texto-2">O endereço não existe ou a cliente foi apagada.</p>
        <Link
          href="/admin"
          className="mt-4 inline-flex h-12 items-center justify-center rounded-principal border border-destaque bg-destaque px-[22px] text-sm font-semibold text-superficie"
        >
          Voltar para clientes
        </Link>
      </section>
    </div>
  );
}
