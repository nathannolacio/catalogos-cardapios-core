import { exigirCliente } from "@/lib/cliente";
import { config, urlDoSite } from "@/lib/config";
import { Casca } from "@/components/painel/casca";

export default async function PainelClienteLayout({ children }: { children: React.ReactNode }) {
  const { sessao, tenant } = await exigirCliente();
  return (
    <Casca nome={tenant.nome} email={sessao.user.email} suporte={config.suporte.email} siteUrl={urlDoSite(tenant.slug)}>
      {children}
    </Casca>
  );
}
