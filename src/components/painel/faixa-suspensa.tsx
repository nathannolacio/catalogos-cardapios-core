/** Aviso fixo (sem fechar) para a cliente com o site suspenso por falta de pagamento (006 r11). */
export function FaixaSuspensa({ suporte, whatsapp }: { suporte: string; whatsapp?: string }) {
  return (
    <div role="alert" data-testid="faixa-suspensa" className="mx-3 mt-3 rounded-[14px] border border-[#FECACA] bg-[#FEF2F2] p-3.5 md:mx-10 md:mt-6 md:max-w-[640px]">
      <p className="m-0 text-sm font-semibold leading-normal text-[#7F1D1D]">Seu site está fora do ar por falta de pagamento.</p>
      <p className="m-0 mt-0.5 text-sm leading-normal text-[#7F1D1D]">Fale com o Nathan para regularizar.</p>
      {(whatsapp || suporte) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-[10px] bg-[#B91C1C] px-3.5 text-sm font-semibold text-white">Falar no WhatsApp</a>
          )}
          {suporte && <a href={`mailto:${suporte}`} className="text-[13px] text-[#7F1D1D] underline">{suporte}</a>}
        </div>
      )}
    </div>
  );
}
