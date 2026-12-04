import { validarConvite } from "@/lib/acesso";
import { Pagina } from "@/components/painel/acesso-ui";
import { criarSenhaPeloConvite } from "../../acesso-actions";
import { FormSenha } from "../../form-senha";
import { LinkInvalido } from "../../link-invalido";

export const metadata = { title: "Criar senha" };

export default async function Convite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const v = await validarConvite(token);
  if (!v) return <LinkInvalido />;
  return (
    <Pagina>
      <div className="px-1">
        <p className="m-0 text-[13px] font-medium text-[#71717A]">Passo 1 de 2</p>
        <h1 className="m-0 mt-2 text-[26px] font-bold leading-[1.2] tracking-tight">Bem-vinda ao painel do {v.negocio}</h1>
        <p className="m-0 mt-2 text-[15px] leading-normal text-[#52525B]">Crie uma senha para entrar sempre que quiser cuidar do seu catálogo.</p>
      </div>
      <FormSenha acao={criarSenhaPeloConvite.bind(null, token)} email={v.email} botao="Criar senha e continuar" />
    </Pagina>
  );
}
