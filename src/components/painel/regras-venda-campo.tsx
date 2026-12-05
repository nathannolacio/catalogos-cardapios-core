"use client";

import type { AtacadoModo } from "@/db/schema";

export type RegrasForm = { modo: AtacadoModo; valor: string; minimo: string };

const OPCOES: { v: AtacadoModo; titulo: string; texto: string }[] = [
  { v: "nao", titulo: "Não", texto: "Só o preço normal." },
  { v: "quantidade", titulo: "Pela quantidade de cada produto", texto: "Ex.: a partir de 10 unidades, o preço cai. Você define em cada produto." },
  { v: "valor", titulo: "Pelo valor do pedido", texto: "Ex.: pedidos a partir de R$ 300,00 pagam o preço de atacado." },
];

function Reais({ id, rotulo, ajuda, valor, onChange, erro, desativado }: {
  id: string; rotulo: string; ajuda?: string; valor: string; onChange: (v: string) => void; erro?: string; desativado: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <div className={`flex h-[46px] items-center overflow-hidden rounded-[10px] border bg-white focus-within:border-[#18181B] ${erro ? "border-[#DC2626]" : "border-[#E4E4E7]"}`}>
        <span className="pl-3.5 pr-1 text-base text-[#52525B]">R$</span>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          value={valor}
          placeholder="0,00"
          disabled={desativado}
          autoComplete="off"
          aria-invalid={!!erro}
          aria-describedby={erro ? `${id}-erro` : undefined}
          onChange={(e) => onChange(e.target.value)}
          className="h-full min-w-0 flex-1 border-0 bg-transparent pr-3.5 text-base text-[#18181B] outline-none disabled:opacity-60"
        />
      </div>
      {erro ? <p id={`${id}-erro`} role="alert" className="m-0 text-[13px] text-[#B91C1C]">{erro}</p> : ajuda ? <p className="m-0 text-[13px] text-[#71717A]">{ajuda}</p> : null}
    </div>
  );
}

/** 008: seção "Regras de venda" (painel e admin). Controlada; os ids dos campos são os nomes do FormData. */
export function RegrasVendaCampo({ valor, onChange, erros, desativado = false }: {
  valor: RegrasForm;
  onChange: (v: RegrasForm) => void;
  erros: Record<string, string>;
  desativado?: boolean;
}) {
  const set = (p: Partial<RegrasForm>) => onChange({ ...valor, ...p });
  return (
    <section className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-[#EBEBED] bg-white p-4">
      <h2 className="m-0 text-base font-semibold">Regras de venda</h2>
      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 text-sm font-medium">Vende no atacado?</legend>
        {OPCOES.map((o) => {
          const marcada = valor.modo === o.v;
          return (
            <div key={o.v} className={`rounded-xl border p-3 ${marcada ? "border-[#18181B] bg-[#FAFAFA]" : "border-[#E4E4E7]"}`}>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="radio" name="atacadoModo" value={o.v} checked={marcada} disabled={desativado} onChange={() => set({ modo: o.v })} className="mt-1 h-4 w-4 accent-[#18181B]" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{o.titulo}</span>
                  <span className="block text-[13px] text-[#71717A]">{o.texto}</span>
                </span>
              </label>
              {marcada && o.v === "valor" && (
                <div className="mt-3">
                  <Reais id="atacadoValor" rotulo="A partir de quanto vale o atacado?" valor={valor.valor} onChange={(v) => set({ valor: v })} erro={erros.atacadoValor} desativado={desativado} />
                </div>
              )}
            </div>
          );
        })}
        {erros.atacadoModo && <p role="alert" className="m-0 text-[13px] text-[#B91C1C]">{erros.atacadoModo}</p>}
      </fieldset>
      <Reais
        id="pedidoMinimo"
        rotulo="Pedido mínimo (opcional)"
        ajuda="Deixe vazio se não há valor mínimo."
        valor={valor.minimo}
        onChange={(v) => set({ minimo: v })}
        erro={erros.pedidoMinimo}
        desativado={desativado}
      />
    </section>
  );
}
