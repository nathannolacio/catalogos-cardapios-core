import { exigirAdmin } from "@/lib/admin";
import { urlDoSite } from "@/lib/config";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { pendentes } from "@/lib/solicitacoes-painel";
import { vocabulario } from "@/lib/vocabulario";
import { CascaCliente } from "@/components/admin/casca-cliente";

export default async function ClienteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const s = await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const n = await pendentes(t.id);
  return (
    <CascaCliente
      email={s.user.email}
      cliente={{ id: t.id, nome: t.nome, tipo: t.tipo, status: t.status, plano: t.plano }}
      urlSite={urlDoSite(t.slug)}
      rotuloPedidos={vocabulario(t.tipo).Pedidos}
      pendentes={n}
    >
      {children}
    </CascaCliente>
  );
}
