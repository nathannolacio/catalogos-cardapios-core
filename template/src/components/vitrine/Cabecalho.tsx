export function Cabecalho({ nome, subtitulo = "Serviços e preços" }: { nome: string; subtitulo?: string }) {
  return (
    <header className="px-5 pt-11 pb-5 md:px-6 md:pt-14 xl:px-0">
      <h1 className="text-[28px] leading-[1.15] font-bold tracking-[-0.02em] wrap-break-word md:text-[40px] md:leading-[1.1] md:tracking-[-0.025em]">
        {nome}
      </h1>
      <p className="mt-1.5 text-[15px] text-texto-2 md:mt-2.5 md:text-[17px]">{subtitulo}</p>
    </header>
  );
}
