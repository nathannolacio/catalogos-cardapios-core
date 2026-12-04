"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { mensagem429 } from "@/lib/erro-entrar";
import { authClient } from "@/lib/auth-client";
import { CampoSenha } from "@/components/painel/campo-senha";
import { Erro, classeBotao, classeCampo } from "@/components/painel/acesso-ui";

export function FormEntrar() {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    const fd = new FormData(e.currentTarget);
    try {
      const { error } = await authClient.signIn.email({
        email: String(fd.get("email")).trim().toLowerCase(),
        password: String(fd.get("senha")),
      });
      if (error) {
        setErro(
          error.status === 429
            ? mensagem429(error.message)
            : error.status === 0 || !error.status
              ? "Não foi possível conectar. Tente de novo."
              : "E-mail ou senha incorretos.",
        );
        return;
      }
      router.replace("/painel");
      router.refresh();
    } catch {
      setErro("Não foi possível conectar. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={entrar} noValidate className="mt-7 flex flex-col gap-3.5 rounded-2xl border border-[#EBEBED] bg-white px-4 py-5">
      {erro && <Erro>{erro}</Erro>}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={classeCampo} />
      </div>
      <CampoSenha
        id="senha"
        name="senha"
        label="Senha"
        autoComplete="current-password"
        extra={<Link href="/painel/esqueci" className="text-sm font-medium">Esqueci a senha</Link>}
      />
      <button type="submit" disabled={carregando} className={`${classeBotao} mt-1`}>
        {carregando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
