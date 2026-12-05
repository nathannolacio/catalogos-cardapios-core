import { Abas } from "@/components/painel/abas";
import { MenuConta, BotaoSairPainel } from "@/components/painel/menu-conta";
import { FaixaSuspensa } from "@/components/painel/faixa-suspensa";
import { iniciais } from "@/lib/iniciais";

type Props = {
  nome: string;
  email: string;
  suporte: string;
  siteUrl?: string;
  /** Site suspenso por falta de pagamento: mostra a faixa fixa. */
  suspensa?: boolean;
  /** Link do WhatsApp do suporte já com a mensagem (vazio = botão some). */
  whatsappSuporte?: string;
  /** Pedidos pendentes (selo da aba Solicitações). */
  pendentes?: number;
  /** Rótulo do menu dos pedidos (007: "Solicitações" ou "Pedidos"). */
  pedidos?: string;
  children: React.ReactNode;
};

/** Casca do painel da cliente: cabeçalho de 60 px + abas embaixo (celular) ou menu lateral (computador). */
export function Casca({ nome, email, suporte, siteUrl, suspensa = false, whatsappSuporte, pendentes = 0, pedidos, children }: Props) {
  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#18181B] md:flex">
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-[#EBEBED] bg-white px-3.5 py-5 md:sticky md:top-0 md:flex md:h-screen">
        <p className="mx-2.5 my-0 truncate text-[17px] font-[650] tracking-tight">{nome}</p>
        <Abas variante="lateral" pendentes={pendentes} pedidos={pedidos} />
        <div className="mt-auto flex flex-col gap-0.5">
          {siteUrl && (
            <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2.5 rounded-[10px] px-2.5 text-sm font-medium text-[#52525B]">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
              Ver meu site
            </a>
          )}
          {suporte && (
            <a href={`mailto:${suporte}`} className="truncate px-2.5 py-1 text-[13px] text-[#71717A]">Suporte: {suporte}</a>
          )}
          <div className="mt-2.5 flex items-center gap-2.5 border-t border-[#F0F0F1] px-2.5 pt-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white">{iniciais(nome)}</span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-[#52525B]">{email}</span>
            <BotaoSairPainel className="h-8 px-2 text-[13px] font-medium text-[#52525B]" />
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-[60px] items-center justify-between border-b border-[#EBEBED] bg-white pl-4 pr-2 md:hidden">
          <p className="m-0 truncate text-[17px] font-[650] tracking-tight">{nome}</p>
          <div className="flex items-center gap-0.5">
            {siteUrl && (
              <a href={siteUrl} target="_blank" rel="noopener noreferrer" aria-label="Ver meu site" className="flex h-11 w-11 items-center justify-center">
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
              </a>
            )}
            <MenuConta nome={nome} email={email} suporte={suporte} siteUrl={siteUrl} />
          </div>
        </header>
        {suspensa && <FaixaSuspensa suporte={suporte} whatsapp={whatsappSuporte} />}
        <main className="px-4 pb-[100px] pt-5 md:px-10 md:py-8">{children}</main>
      </div>
      <Abas variante="embaixo" pendentes={pendentes} pedidos={pedidos} />
    </div>
  );
}
