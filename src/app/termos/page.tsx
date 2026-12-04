export const metadata = { title: "Termos de uso" };

export default function TermosPublicos() {
  return (
    <div className="bg-[#F6F6F7]"><main className="mx-auto min-h-screen w-full max-w-[680px] px-4 py-10 text-[#18181B]">
      <p className="m-0 inline-block rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-medium text-[#52525B]">Texto provisório</p>
      <h1 className="m-0 mt-4 text-[26px] font-bold leading-[1.2] tracking-tight">Termos de uso</h1>
      <div className="mt-5 flex flex-col gap-4 text-[15px] leading-relaxed text-[#3F3F46]">
        <p className="m-0">Este é um texto provisório. Os termos de uso definitivos do painel serão publicados aqui.</p>
        <h2 className="m-0 text-lg font-semibold text-[#18181B]">1. O serviço</h2>
        <p className="m-0">O painel permite que você cuide do catálogo e dos dados do seu negócio e acompanhe as solicitações recebidas pelo seu site.</p>
        <h2 className="m-0 text-lg font-semibold text-[#18181B]">2. Sua conta</h2>
        <p className="m-0">O acesso é pessoal. Guarde sua senha e avise o suporte se suspeitar de uso indevido.</p>
        <h2 className="m-0 text-lg font-semibold text-[#18181B]">3. Seus dados</h2>
        <p className="m-0">Os pedidos recebidos ficam guardados por 12 meses e depois são apagados.</p>
      </div>
    </main></div>
  );
}
