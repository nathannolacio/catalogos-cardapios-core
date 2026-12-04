import { config } from "@/lib/config";
import { Pagina } from "@/components/painel/acesso-ui";
import { FormEntrar } from "./form";

export const metadata = { title: "Entrar no painel" };

export default function Entrar() {
  const suporte = config.suporte.email;
  return (
    <Pagina topo="pt-[72px]">
      <div className="px-1">
        <div aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EBEBED] bg-white shadow-sm">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>
        </div>
        <h1 className="m-0 mt-5 text-[26px] font-bold leading-[1.2] tracking-tight">Entrar no painel</h1>
        <p className="m-0 mt-1.5 text-[15px] text-[#52525B]">Use o e-mail em que você recebeu o convite.</p>
      </div>
      <FormEntrar />
      {suporte && (
        <p className="m-0 mt-auto px-1 pt-8 text-center text-[13px] leading-normal text-[#71717A]">
          Precisa de ajuda? <a href={`mailto:${suporte}`} className="font-medium text-[#18181B]">{suporte}</a>
        </p>
      )}
    </Pagina>
  );
}
