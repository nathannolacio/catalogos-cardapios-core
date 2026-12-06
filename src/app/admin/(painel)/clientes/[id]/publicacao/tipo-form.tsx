"use client";

import { startTransition, useActionState, useState } from "react";
import { mudarTipoCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import type { Tenant } from "@/db/schema";
import { MSG_TIPO_TRAVADO } from "@/lib/tipo-catalogo-textos";
import { CONFIRMACAO, MSG_TROCA_TIPO } from "./textos-confirmacao";

const ROTULO = { servicos: "Serviços", produtos: "Produtos" } as const;

/** 007 r3/r4: em prévia troca (com confirmação, 010 r27); fora de prévia fica travado. */
export function TipoForm({ id, tipo, status }: { id: string; tipo: Tenant["tipo"]; status: Tenant["status"] }) {
  const [estado, acao, pendente] = useActionState(mudarTipoCliente, undefined);
  const [novo, setNovo] = useState<Tenant["tipo"] | null>(null);
  const travado = status !== "previa";

  function confirmar() {
    if (!novo) return;
    const fd = new FormData();
    fd.set("id", id);
    fd.set("tipo", novo);
    startTransition(() => acao(fd));
    setNovo(null);
  }

  return (
    <div className="space-y-2">
      <div role="radiogroup" aria-label="Tipo do catálogo" className="grid grid-cols-2 gap-1 rounded-principal bg-etiqueta p-1">
        {(["produtos", "servicos"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={tipo === v}
            disabled={travado || pendente}
            onClick={() => v !== tipo && setNovo(v)}
            className={`flex h-10 items-center justify-center gap-1.5 rounded-[9px] border text-sm disabled:cursor-not-allowed ${
              tipo === v ? "border-borda-forte bg-superficie font-semibold shadow-sm" : "border-transparent font-medium text-texto-2"
            }`}
          >
            {travado && tipo === v && (
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            )}
            {ROTULO[v]}
          </button>
        ))}
      </div>
      <p className="text-[13px] leading-snug text-texto-2">{travado ? MSG_TIPO_TRAVADO : MSG_TROCA_TIPO}</p>
      <Aviso estado={estado} okTexto="Tipo alterado." />
      {novo && <FolhaConfirmacao {...CONFIRMACAO.tipo(novo)} perigo={false} onConfirmar={confirmar} onCancelar={() => setNovo(null)} />}
    </div>
  );
}
