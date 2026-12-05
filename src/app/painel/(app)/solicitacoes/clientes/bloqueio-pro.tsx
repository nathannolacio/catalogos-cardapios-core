import { linkWhatsappSuporte } from "@/lib/config";
import { AbasTopo } from "../abas-topo";

/** Tela do Start: "Disponível no Pro". Sem nenhum dado de cliente (006 r5). */
export function BloqueioPro({ negocio, pedidos = "Solicitações" }: { negocio: string; pedidos?: string }) {
  const link = linkWhatsappSuporte(`Olá! Quero passar o ${negocio} para o plano Pro.`);
  return (
    <>
      <h1 className="m-0 text-2xl font-bold tracking-tight">{pedidos}</h1>
      <AbasTopo pedidos={pedidos} ativa="clientes" bloqueada />
      <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#EBEBED] bg-white px-5 pb-6 pt-8 text-center md:max-w-[480px]">
        <div aria-hidden="true" className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border border-[#EBEBED]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        </div>
        <span className="mt-3.5 inline-flex h-6 items-center rounded-full bg-[#18181B] px-2.5 text-xs font-semibold text-white">Disponível no Pro</span>
        <p className="m-0 mt-3 text-[17px] font-semibold">Conheça quem pede com você</p>
        <p className="m-0 mt-1.5 max-w-[300px] text-sm leading-[1.55] text-[#52525B]">
          Veja cada cliente com o histórico de pedidos e quem pediu mas não enviou. Fica mais fácil chamar de volta pelo WhatsApp.
        </p>
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className="mt-[22px] flex h-12 items-center justify-center self-stretch rounded-xl bg-[#18181B] text-[15px] font-semibold text-white">
            Falar com o Nathan no WhatsApp
          </a>
        )}
      </div>
    </>
  );
}
