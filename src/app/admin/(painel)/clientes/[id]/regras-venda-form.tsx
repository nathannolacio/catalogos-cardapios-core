"use client";

import { startTransition, useActionState, useState } from "react";
import { salvarRegrasVendaCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";
import { RegrasVendaCampo, type RegrasForm } from "@/components/painel/regras-venda-campo";

/** 008: Regras de venda da cliente de Produtos (admin). Usa os mesmos campos do painel. */
export function RegrasVendaForm({ id, inicial }: { id: string; inicial: RegrasForm }) {
  const [estado, acao, pendente] = useActionState(salvarRegrasVendaCliente, undefined);
  const [v, setV] = useState(inicial);
  const erros = estado?.campos ?? {};
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        // Sem `action`, o React 19 não zera os campos controlados depois de salvar.
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => acao(fd));
      }}
    >
      <input type="hidden" name="id" value={id} />
      <RegrasVendaCampo valor={v} onChange={setV} erros={erros} />
      <div className="flex items-center gap-3">
        <button className="botao" disabled={pendente}>{pendente ? "Salvando..." : "Salvar regras de venda"}</button>
        <Aviso estado={estado?.campos && Object.keys(estado.campos).length ? { ok: false } : estado} />
      </div>
    </form>
  );
}
