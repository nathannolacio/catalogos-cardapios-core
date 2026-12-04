import Link from "next/link";
import { Pagina } from "@/components/painel/acesso-ui";
import { FormEsqueci } from "./form";

export const metadata = { title: "Esqueci a senha" };

export default function Esqueci() {
  return (
    <Pagina topo="pt-6">
      <Link href="/painel/entrar" className="inline-flex h-11 items-center gap-1.5 self-start px-1 text-sm font-medium no-underline">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        Voltar para Entrar
      </Link>
      <div className="mt-3 px-1">
        <h1 className="m-0 text-[26px] font-bold leading-[1.2] tracking-tight">Esqueci a senha</h1>
        <p className="m-0 mt-1.5 text-[15px] leading-normal text-[#52525B]">Informe seu e-mail. Mandamos um link para você criar uma senha nova.</p>
      </div>
      <FormEsqueci />
    </Pagina>
  );
}
