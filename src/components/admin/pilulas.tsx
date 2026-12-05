const BASE =
  "inline-flex h-6 items-center whitespace-nowrap rounded-full border px-[9px] text-xs font-semibold";
const NEUTRA = "border-borda-forte bg-etiqueta text-texto-2";

export function PilulaTipo({ tipo }: { tipo: "servicos" | "produtos" }) {
  return <span className={`${BASE} ${NEUTRA}`}>{tipo === "produtos" ? "Produtos" : "Serviços"}</span>;
}

const SITUACAO = {
  previa: { texto: "Prévia", cor: "border-aviso-borda bg-aviso-fundo text-aviso" },
  ativo: { texto: "Ativa", cor: "border-destaque bg-destaque text-superficie" },
  suspenso: { texto: "Suspensa", cor: "border-erro-borda bg-erro-fundo text-erro" },
} as const;

export function PilulaSituacao({ status }: { status: keyof typeof SITUACAO }) {
  const s = SITUACAO[status];
  return <span className={`${BASE} ${s.cor}`}>{s.texto}</span>;
}

export function PilulaPlano({ plano }: { plano: "start" | "pro" }) {
  return <span className={`${BASE} ${NEUTRA}`}>{plano === "pro" ? "Pro" : "Start"}</span>;
}
