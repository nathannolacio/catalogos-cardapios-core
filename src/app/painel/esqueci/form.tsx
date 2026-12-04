"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Erro, classeBotao, classeCampo } from "@/components/painel/acesso-ui";

export function FormEsqueci() {
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const email = String(new FormData(e.currentTarget).get("email")).trim().toLowerCase();
    if (!email) return setErro("Informe seu e-mail.");
    setCarregando(true);
    try {
      const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/painel/redefinir" });
      // A resposta é a mesma exista ou não a conta; só falha de rede/limite aparece.
      if (error && (!error.status || error.status >= 429)) setErro("Não foi possível enviar. Tente de novo.");
      else setEnviado(true);
    } catch {
      setErro("Não foi possível conectar. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="mt-6 flex flex-col gap-3.5 rounded-2xl border border-[#EBEBED] bg-white px-4 py-5">
      {erro && <Erro>{erro}</Erro>}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={classeCampo} />
      </div>
      <button type="submit" disabled={carregando} className={classeBotao}>
        {carregando ? "Enviando..." : "Enviar link"}
      </button>
      {enviado && (
        <div role="status" className="flex items-start gap-2.5 rounded-[10px] bg-[#F6F6F7] p-3">
          <svg aria-hidden="true" className="mt-px shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
          <div>
            <p className="m-0 text-sm font-medium leading-snug">Se houver uma conta com esse e-mail, enviamos um link.</p>
            <p className="m-0 mt-1 text-[13px] leading-snug text-[#52525B]">O link vale 1 hora. Confira também a caixa de spam.</p>
          </div>
        </div>
      )}
    </form>
  );
}
