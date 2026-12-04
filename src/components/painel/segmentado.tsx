"use client";

type Opcao<T extends string> = { valor: T; rotulo: string };

/** Controle segmentado (rádio): uma opção marcada por vez. */
export function Segmentado<T extends string>({
  rotulo,
  opcoes,
  valor,
  onChange,
  desativado = false,
}: {
  rotulo: string;
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (v: T) => void;
  desativado?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={rotulo}
      className="grid gap-1 rounded-xl bg-[#F4F4F5] p-1"
      style={{ gridTemplateColumns: `repeat(${opcoes.length}, minmax(0, 1fr))` }}
    >
      {opcoes.map((o) => {
        const marcada = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={marcada}
            disabled={desativado}
            onClick={() => onChange(o.valor)}
            className={`h-[38px] rounded-[9px] border text-sm disabled:opacity-50 ${
              marcada
                ? "border-[#E4E4E7] bg-white font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.06)]"
                : "border-transparent bg-transparent font-medium text-[#52525B]"
            }`}
          >
            {o.rotulo}
          </button>
        );
      })}
    </div>
  );
}
