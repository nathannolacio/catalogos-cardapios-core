import Link from "next/link";

const BOTAO =
  "mt-4 inline-flex h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-principal border border-destaque bg-destaque px-[22px] text-sm font-semibold text-superficie";

export function EstadoVazio({
  titulo,
  texto,
  href,
  acao,
  onAcao,
  icone,
}: {
  titulo: string;
  texto?: string;
  /** Botão como link (ex.: "Nova cliente"). */
  href?: string;
  /** Botão como ação (ex.: "Limpar busca"). */
  onAcao?: () => void;
  acao?: string;
  icone?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col items-center gap-2 rounded-cartao border border-borda bg-superficie px-6 pb-10 pt-12 text-center">
      {icone && (
        <span
          aria-hidden="true"
          className="mb-2 flex h-14 w-14 items-center justify-center rounded-cartao border border-borda-forte text-texto-2"
        >
          {icone}
        </span>
      )}
      <h2 className="break-words text-lg font-semibold text-texto [overflow-wrap:anywhere]">{titulo}</h2>
      {texto && <p className="max-w-[260px] text-sm leading-normal text-texto-2">{texto}</p>}
      {!acao ? null : href ? (
        <Link href={href} className={BOTAO}>
          {acao}
        </Link>
      ) : (
        <button type="button" onClick={onAcao} className={BOTAO}>
          {acao}
        </button>
      )}
    </section>
  );
}
