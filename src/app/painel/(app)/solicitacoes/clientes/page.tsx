import { exigirCliente } from "@/lib/cliente";
import { AbasTopo } from "../abas-topo";

/** Provisório até a issue da 006 (Clientes). */
export default async function Pagina() {
  await exigirCliente();
  return (
    <>
      <h1 className="m-0 text-2xl font-bold tracking-tight">Solicitações</h1>
      <AbasTopo ativa="clientes" />
      <div className="mt-4 rounded-2xl border border-[#EBEBED] bg-white px-5 py-8 text-center">
        <span className="inline-flex h-[26px] items-center rounded-full bg-[#F4F4F5] px-2.5 text-xs font-semibold text-[#52525B]">Em breve</span>
        <p className="m-0 mt-3 text-[15px] leading-normal text-[#52525B]">Aqui você vai ver o histórico de cada cliente.</p>
      </div>
    </>
  );
}
