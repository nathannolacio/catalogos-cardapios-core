"use client";

import { useActionState } from "react";
import { CampoSenha } from "@/components/painel/campo-senha";
import { Erro, classeBotao } from "@/components/painel/acesso-ui";
import type { Estado } from "./acesso-actions";

type Props = {
  acao: (estado: Estado, fd: FormData) => Promise<Estado>;
  email: string;
  botao: string;
};

/** Formulário de senha nova (convite e redefinição): e-mail só leitura + senha. */
export function FormSenha({ acao, email, botao }: Props) {
  const [estado, enviar, pendente] = useActionState(acao, null);
  return (
    <>
      <form action={enviar} noValidate className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#EBEBED] bg-white px-4 py-5">
        {estado?.erro && <Erro>{estado.erro}</Erro>}
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-sm font-medium">E-mail de acesso</p>
          <p className="m-0 flex h-[46px] items-center break-all rounded-[10px] bg-[#F6F6F7] px-3.5 text-base text-[#52525B]">{email}</p>
        </div>
        <CampoSenha id="senha" name="senha" label="Nova senha" autoComplete="new-password" comDica />
        <button type="submit" disabled={pendente} className={classeBotao}>{pendente ? "Salvando..." : botao}</button>
      </form>
      <p className="m-0 mt-4 px-1 text-[13px] leading-normal text-[#71717A]">A senha não pode ser igual ao seu e-mail.</p>
    </>
  );
}
