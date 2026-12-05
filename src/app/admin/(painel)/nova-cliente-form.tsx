"use client";

import { useActionState, useState } from "react";
import { criarCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";
import { OpcoesTipo } from "./opcoes-tipo";
import { MSG_ESCOLHA_TIPO } from "@/lib/tipo-catalogo-textos";

export function NovaClienteForm() {
  const [estado, acao, pendente] = useActionState(criarCliente, undefined);
  const [semTipo, setSemTipo] = useState(false);
  return (
    <form
      action={acao}
      // Confere antes de enviar, para o formulário não ser limpo (o servidor confere de novo).
      onSubmit={(e) => {
        const falta = !new FormData(e.currentTarget).get("tipo");
        setSemTipo(falta);
        if (falta) e.preventDefault();
      }}
      onChange={() => setSemTipo(false)}
      className="cartao grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
      <div>
        <label className="rotulo" htmlFor="nome">Nova cliente</label>
        <input id="nome" name="nome" required placeholder="Studio Ana Lima" className="campo" />
      </div>
      <div>
        <label className="rotulo" htmlFor="slug">Endereço (slug)</label>
        <input id="slug" name="slug" placeholder="gerado a partir do nome" className="campo" />
      </div>
      <div>
        <label className="rotulo" htmlFor="plano">Plano</label>
        <select id="plano" name="plano" className="campo" defaultValue="start">
          <option value="start">Start</option>
          <option value="pro">Pro</option>
        </select>
      </div>
      <button className="botao" disabled={pendente}>
        {pendente ? "Criando..." : "Criar"}
      </button>
      {/* 007 r1: obrigatório e sem valor pré-marcado. */}
      <fieldset role="radiogroup" aria-required="true" aria-label="Tipo do catálogo" className="sm:col-span-4">
        <legend className="rotulo">Tipo do catálogo</legend>
        <OpcoesTipo />
      </fieldset>
      <div className="sm:col-span-4">
        <Aviso estado={semTipo ? { erro: MSG_ESCOLHA_TIPO } : estado} />
      </div>
    </form>
  );
}
