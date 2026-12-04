import { sessaoDaCliente } from "@/lib/cliente";
import { config } from "@/lib/config";
import { BotaoSairPainel } from "@/components/painel/menu-conta";

export default async function PainelIndisponivel() {
  await sessaoDaCliente();
  const suporte = config.suporte.email;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F6F6F7] px-7 text-center text-[#18181B]">
      <div aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-[14px] border border-[#EBEBED] bg-white shadow-sm">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
      </div>
      <h1 className="m-0 mt-5 max-w-[300px] text-xl font-semibold leading-snug tracking-tight">Seu painel está temporariamente indisponível.</h1>
      {suporte && (
        <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-[#52525B]">
          Fale com o suporte: <a href={`mailto:${suporte}`} className="font-medium text-[#18181B]">{suporte}</a>.
        </p>
      )}
      <BotaoSairPainel className="botao-sec mt-7 h-11 px-5" />
    </main>
  );
}
