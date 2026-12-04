import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { sessaoDaCliente } from "@/lib/cliente";
import { Pagina } from "@/components/painel/acesso-ui";
import { BotaoSairPainel } from "@/components/painel/menu-conta";
import { FormTermos } from "./form";

export const metadata = { title: "Termos de uso" };

export default async function Termos() {
  const sessao = await sessaoDaCliente();
  const [u] = await db.select().from(user).where(eq(user.id, sessao.user.id)).limit(1);
  if (u?.termosAceitosEm) redirect("/painel");
  return (
    <Pagina>
      <div className="px-1">
        <p className="m-0 text-[13px] font-medium text-[#71717A]">Passo 2 de 2</p>
        <h1 className="m-0 mt-2 text-[26px] font-bold leading-[1.2] tracking-tight">Termos de uso</h1>
        <p className="m-0 mt-2 text-[15px] leading-normal text-[#52525B]">Antes de começar, leia e aceite os termos de uso do painel.</p>
      </div>
      <FormTermos />
      <BotaoSairPainel className="mx-auto mt-auto h-11 border-0 bg-transparent px-4 text-sm font-medium text-[#52525B]" />
    </Pagina>
  );
}
