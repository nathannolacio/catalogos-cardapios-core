import { exigirCliente } from "@/lib/cliente";
import { config, linkWhatsappSuporte, urlDoSite } from "@/lib/config";
import { pendentes } from "@/lib/solicitacoes-painel";
import { Atualizador } from "@/components/painel/atualizador";
import { Casca } from "@/components/painel/casca";

export default async function PainelClienteLayout({ children }: { children: React.ReactNode }) {
  const { sessao, tenant, somenteLeitura } = await exigirCliente();
  const totalPendentes = await pendentes(tenant.id);
  return (
    <Casca nome={tenant.nome} email={sessao.user.email} suporte={config.suporte.email} siteUrl={urlDoSite(tenant.slug)} pendentes={totalPendentes} suspensa={somenteLeitura} whatsappSuporte={linkWhatsappSuporte(`Olá! Quero regularizar o pagamento do ${tenant.nome}.`)}>
      <Atualizador />
      {children}
    </Casca>
  );
}
