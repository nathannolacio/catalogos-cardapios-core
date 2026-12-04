import { emailDoTokenDeRedefinicao } from "@/lib/redefinicao";
import { Pagina } from "@/components/painel/acesso-ui";
import { redefinirSenha } from "../acesso-actions";
import { FormSenha } from "../form-senha";
import { LinkInvalido } from "../link-invalido";

export const metadata = { title: "Redefinir senha" };

export default async function Redefinir({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const email = token ? await emailDoTokenDeRedefinicao(token) : null;
  if (!token || !email) return <LinkInvalido />;
  return (
    <Pagina>
      <div className="px-1">
        <h1 className="m-0 text-[26px] font-bold leading-[1.2] tracking-tight">Redefinir senha</h1>
        <p className="m-0 mt-2 text-[15px] leading-normal text-[#52525B]">Crie uma senha nova para entrar no painel.</p>
      </div>
      <FormSenha acao={redefinirSenha.bind(null, token)} email={email} botao="Salvar senha e entrar" />
    </Pagina>
  );
}
