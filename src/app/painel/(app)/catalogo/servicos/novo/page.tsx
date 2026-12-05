import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias } from "@/db/schema";
import { exigirCliente } from "@/lib/cliente";
import { usaDuracao, vocabulario } from "@/lib/vocabulario";
import { ServicoForm } from "../servico-form";

export default async function Pagina() {
  const { tenant, somenteLeitura } = await exigirCliente();
  const cats = await db
    .select({ id: categorias.id, nome: categorias.nome })
    .from(categorias)
    .where(eq(categorias.tenantId, tenant.id))
    .orderBy(asc(categorias.ordem), asc(categorias.createdAt));
  const produtos = tenant.tipo === "produtos";
  return (
    <ServicoForm
      categorias={cats}
      somenteLeitura={somenteLeitura}
      vocab={vocabulario(tenant.tipo)}
      duracao={usaDuracao(tenant.tipo)}
      {...(produtos ? { formas: [], atacadoModo: tenant.atacadoModo } : {})}
    />
  );
}
