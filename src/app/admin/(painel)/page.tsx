import { asc } from "drizzle-orm";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { exigirAdmin } from "@/lib/admin";
import { urlDoSite } from "@/lib/config";
import { enderecoDaCliente } from "@/lib/admin-catalogo";
import { CascaAdmin } from "@/components/admin/casca-admin";
import { ListaClientes } from "./lista-clientes";

export default async function AdminHome() {
  const s = await exigirAdmin();
  const lista = await db
    .select({
      id: tenants.id,
      nome: tenants.nome,
      slug: tenants.slug,
      tipo: tenants.tipo,
      plano: tenants.plano,
      status: tenants.status,
    })
    .from(tenants)
    .orderBy(asc(tenants.nome));

  const clientes = lista.map((t) => ({
    id: t.id,
    nome: t.nome,
    endereco: enderecoDaCliente(t.slug, urlDoSite(t.slug)),
    tipo: t.tipo,
    status: t.status,
    plano: t.plano,
  }));

  return (
    <CascaAdmin email={s.user.email}>
      <ListaClientes clientes={clientes} />
    </CascaAdmin>
  );
}
