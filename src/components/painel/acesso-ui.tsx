/** Peças visuais comuns das telas de acesso (fora do layout autenticado). */
export const classeBotao = "flex h-12 w-full items-center justify-center rounded-xl border-0 bg-[#18181B] text-[15px] font-semibold text-white disabled:opacity-60";
export const classeCampo = "box-border h-[46px] w-full rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-base text-[#18181B] outline-none focus:border-[#A1A1AA] focus:shadow-[0_0_0_3px_rgba(24,24,27,0.08)]";

export function Pagina({ children, topo = "pt-14" }: { children: React.ReactNode; topo?: string }) {
  return (
    <div className="min-h-screen bg-[#F6F6F7]">
      <main className={`mx-auto flex min-h-screen w-full max-w-[440px] flex-col px-4 pb-8 text-[#18181B] ${topo}`}>
        {children}
      </main>
    </div>
  );
}

export function Cartao({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-[#EBEBED] bg-white px-4 py-5">{children}</div>;
}

export function Erro({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-center gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5">
      <svg aria-hidden="true" className="shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></svg>
      <p className="m-0 text-sm text-[#7F1D1D]">{children}</p>
    </div>
  );
}
