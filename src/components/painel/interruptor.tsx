"use client";

/** Interruptor (switch) de 52 x 32 px. */
export function Interruptor({
  rotulo,
  marcado,
  onChange,
  desativado = false,
}: {
  rotulo: string;
  marcado: boolean;
  onChange: (v: boolean) => void;
  desativado?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={marcado}
      aria-label={rotulo}
      disabled={desativado}
      onClick={() => onChange(!marcado)}
      className={`relative h-8 w-[52px] shrink-0 rounded-full border-0 p-0 transition-colors disabled:opacity-50 ${marcado ? "bg-[#18181B]" : "bg-[#D4D4D8]"}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-[3px] h-[26px] w-[26px] rounded-full bg-white transition-[left]"
        style={{ left: marcado ? 23 : 3 }}
      />
    </button>
  );
}
