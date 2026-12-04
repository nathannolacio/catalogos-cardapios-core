"use client";

import { useActionState } from "react";
import { publicarCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";

export function ConfirmarPublicacaoForm({ id, voltar }: { id: string; voltar: string }) {
  const [estado, acao, pendente] = useActionState(publicarCliente, undefined);
  return (
    <form action={acao} className="mt-6 space-y-3">
      <input type="hidden" name="id" value={id} />
      <Aviso estado={estado} />
      <div className="flex justify-end gap-2">
        <a href={voltar} className="botao-sec inline-flex h-11 items-center">Cancelar</a>
        <button className="botao h-11" disabled={pendente}>
          {pendente ? "Publicando..." : "Publicar e enviar convite"}
        </button>
      </div>
    </form>
  );
}
