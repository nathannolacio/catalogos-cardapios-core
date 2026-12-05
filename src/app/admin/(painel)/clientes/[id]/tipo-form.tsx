"use client";

import { useActionState } from "react";
import { mudarTipoCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";
import type { Tenant } from "@/db/schema";
import { MSG_TIPO_TRAVADO } from "@/lib/tipo-catalogo-textos";

const ROTULO = { servicos: "Serviços", produtos: "Produtos" } as const;

/** 007 r3/r4: em prévia troca na hora, sem confirmação; fora de prévia fica travado. */
export function TipoForm({ id, tipo, status }: { id: string; tipo: Tenant["tipo"]; status: Tenant["status"] }) {
  const [estado, acao, pendente] = useActionState(mudarTipoCliente, undefined);
  const travado = status !== "previa";
  return (
    <form action={acao} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <div role="radiogroup" aria-label="Tipo do catálogo" className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
        {(["servicos", "produtos"] as const).map((v) => (
          <button
            key={v}
            name="tipo"
            value={v}
            role="radio"
            aria-checked={tipo === v}
            disabled={travado || pendente}
            className={`flex h-10 items-center justify-center gap-1.5 rounded-[9px] border text-sm disabled:cursor-not-allowed ${
              tipo === v ? "border-stone-200 bg-white font-semibold shadow-sm" : "border-transparent font-medium text-stone-600"
            }`}
          >
            {travado && tipo === v && (
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            )}
            {ROTULO[v]}
          </button>
        ))}
      </div>
      <p className="text-[13px] text-stone-600">
        {travado ? MSG_TIPO_TRAVADO : "Trocar o tipo não apaga nada: categorias, itens, fotos e pedidos ficam."}
      </p>
      <Aviso estado={estado} okTexto="Tipo alterado." />
    </form>
  );
}
