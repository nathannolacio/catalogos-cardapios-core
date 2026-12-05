import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos } from "@/db/schema";
import { exigirCliente } from "@/lib/cliente";
import { vocabulario } from "@/lib/vocabulario";
import { CategoriasLista } from "./categorias-lista";

export default async function Pagina() {
  const { tenant, somenteLeitura } = await exigirCliente();
  const cats = await db
    .select({ id: categorias.id, nome: categorias.nome, ativo: categorias.ativo })
    .from(categorias)
    .where(eq(categorias.tenantId, tenant.id))
    .orderBy(asc(categorias.ordem), asc(categorias.createdAt), asc(categorias.id));
  const contagens = await db
    .select({ id: servicos.categoriaId, total: count() })
    .from(servicos)
    .where(eq(servicos.tenantId, tenant.id))
    .groupBy(servicos.categoriaId);
  const total = new Map(contagens.map((c) => [c.id, c.total]));
  return (
    <CategoriasLista
      somenteLeitura={somenteLeitura}
      vocab={vocabulario(tenant.tipo)}
      categorias={cats.map((c) => ({ ...c, servicos: total.get(c.id) ?? 0 }))}
    />
  );
}
