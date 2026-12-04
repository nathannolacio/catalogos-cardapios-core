"use client";

import { useActionState } from "react";
import { Erro, classeBotao } from "@/components/painel/acesso-ui";
import { aceitarTermos } from "../acesso-actions";

export function FormTermos() {
  const [estado, enviar, pendente] = useActionState(aceitarTermos, null);
  return (
    <form action={enviar} noValidate className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#EBEBED] bg-white px-4 py-5">
      {estado?.erro && <Erro>{estado.erro}</Erro>}
      <a href="/termos" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-[#EBEBED] p-3.5 no-underline">
        <span className="flex items-center gap-3">
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F4F4F5]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>
          </span>
          <span>
            <span className="block text-[15px] font-semibold text-[#18181B]">Ler os termos de uso</span>
            <span className="block text-[13px] text-[#71717A]">Abre em outra aba</span>
          </span>
        </span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg>
      </a>
      <label className="flex min-h-11 items-center gap-3 text-[15px] font-medium">
        <input type="checkbox" name="aceito" required className="m-0 h-[22px] w-[22px] accent-[#18181B]" />
        Li e aceito os termos de uso
      </label>
      <button type="submit" disabled={pendente} className={classeBotao}>{pendente ? "Salvando..." : "Aceitar e entrar no painel"}</button>
    </form>
  );
}
