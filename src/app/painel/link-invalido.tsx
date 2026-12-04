import Link from "next/link";

/** Tela única para link de convite ou de redefinição que não vale mais. */
export function LinkInvalido() {
  return (
    <div className="bg-[#F6F6F7]"><main className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col items-center justify-center bg-[#F6F6F7] px-7 text-center text-[#18181B]">
      <div aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-[14px] border border-[#EBEBED] bg-white shadow-sm">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 15 15 9" /><path d="M11 6.5 12.5 5a4.6 4.6 0 0 1 6.5 6.5L17.5 13M13 17.5 11.5 19A4.6 4.6 0 0 1 5 12.5L6.5 11" /></svg>
      </div>
      <h1 className="m-0 mt-5 text-[22px] font-[650] leading-[1.3] tracking-tight">Este link não vale mais.</h1>
      <p className="m-0 mt-2.5 max-w-[300px] text-[15px] leading-relaxed text-[#52525B]">Ele já foi usado, passou do prazo ou foi trocado por um mais novo.</p>
      <div className="mt-7 flex w-full flex-col gap-2">
        <Link href="/painel/esqueci" className="flex h-12 items-center justify-center rounded-xl bg-[#18181B] text-[15px] font-semibold text-white">Pedir um link novo</Link>
        <Link href="/painel/entrar" className="flex h-12 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[15px] font-medium shadow-sm">Entrar</Link>
      </div>
    </main></div>
  );
}
