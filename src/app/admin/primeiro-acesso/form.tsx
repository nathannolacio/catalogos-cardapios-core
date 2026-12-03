"use client";

import { useActionState } from "react";
import { criarPrimeiroAdmin } from "./actions";

export function PrimeiroAdminForm() {
  const [estado, acao, pendente] = useActionState(criarPrimeiroAdmin, undefined);
  return (
    <form action={acao} className="cartao w-full max-w-sm space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Criar o primeiro admin</h1>
        <p className="text-sm text-stone-500">Esta tela só funciona uma vez, enquanto não existe nenhum admin.</p>
      </div>
      <div>
        <label className="rotulo" htmlFor="codigo">Código de configuração</label>
        <input id="codigo" name="codigo" type="password" required className="campo" autoComplete="off" />
      </div>
      <div>
        <label className="rotulo" htmlFor="nome">Nome</label>
        <input id="nome" name="nome" className="campo" />
      </div>
      <div>
        <label className="rotulo" htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" required className="campo" autoComplete="email" />
      </div>
      <div>
        <label className="rotulo" htmlFor="senha">Senha (mínimo 8 caracteres)</label>
        <input id="senha" name="senha" type="password" required minLength={8} className="campo" autoComplete="new-password" />
      </div>
      {estado?.erro && <p className="text-sm text-red-700">{estado.erro}</p>}
      <button className="botao w-full" disabled={pendente}>{pendente ? "Criando..." : "Criar admin"}</button>
    </form>
  );
}
