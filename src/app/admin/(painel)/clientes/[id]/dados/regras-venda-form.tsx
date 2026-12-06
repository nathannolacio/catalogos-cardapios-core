"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { salvarRegrasVendaCliente } from "@/app/admin/actions";
import { RegrasVendaCampo, type RegrasForm } from "@/components/painel/regras-venda-campo";
import { useToast } from "@/components/painel/toast";

/** 008/010: Regras de venda da cliente de Produtos (admin). Usa os mesmos campos do painel. */
export function RegrasVendaForm({ id, inicial }: { id: string; inicial: RegrasForm }) {
  const [estado, acao, pendente] = useActionState(salvarRegrasVendaCliente, undefined);
  const [v, setV] = useState(inicial);
  const { toast, mostrar } = useToast();
  const erros = estado?.campos ?? {};
  const temErroCampo = Object.keys(erros).length > 0;

  useEffect(() => {
    if (estado?.ok) mostrar("Salvo. No site em até 1 minuto.");
  }, [estado, mostrar]);

  return (
    <>
      <form
        className="flex min-w-0 flex-col gap-3"
        onSubmit={(e) => {
          // Sem `action`, o React 19 não zera os campos controlados depois de salvar.
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(() => acao(fd));
        }}
      >
        <input type="hidden" name="id" value={id} />
        <RegrasVendaCampo valor={v} onChange={setV} erros={erros} />
        {estado?.erro && !temErroCampo && <p role="alert" className="m-0 text-[13px] text-erro">{estado.erro}</p>}
        <button
          type="submit"
          disabled={pendente}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-destaque px-4 text-sm font-semibold text-superficie disabled:opacity-60"
        >
          {pendente ? "Salvando..." : "Salvar regras"}
        </button>
      </form>
      {toast}
    </>
  );
}
