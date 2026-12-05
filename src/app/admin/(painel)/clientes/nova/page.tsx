import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { CascaAdmin } from "@/components/admin/casca-admin";
import { NovaClienteForm } from "../../nova-cliente-form";

export default async function NovaCliente() {
  const s = await exigirAdmin();
  return (
    <CascaAdmin email={s.user.email}>
      <header className="flex h-[60px] items-center gap-1 border-b border-borda bg-superficie pl-1 pr-4 md:px-8">
        <Link href="/admin" aria-label="Voltar para clientes" className="flex h-11 items-center gap-1 pr-2 md:w-auto">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mx-3 md:ml-0 md:mr-1">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className="hidden text-sm text-texto-2 md:inline">Voltar para clientes</span>
        </Link>
        <h1 className="text-[17px] font-semibold">Nova cliente</h1>
      </header>
      <NovaClienteForm />
    </CascaAdmin>
  );
}
