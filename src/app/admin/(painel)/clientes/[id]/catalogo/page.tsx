import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos } from "@/db/schema";
import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { montarGrupos } from "@/lib/admin-catalogo";
import { formatarPreco } from "@/lib/formato";
import { vocabulario } from "@/lib/vocabulario";
import { CatalogoLista } from "./catalogo-lista";
import { CategoriasPainel } from "./categorias-painel";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ categorias?: string }> }) {
  await exigirAdmin();
  const [{ id }, { categorias: abrirCategorias }] = await Promise.all([params, searchParams]);
  const t = await clienteOuNotFound(id);
  // Mesma ordem do painel da cliente (ordem, created_at, id); sempre filtrado pela cliente da rota.
  const [cats, itens] = await Promise.all([
    db
      .select({ id: categorias.id, nome: categorias.nome, ativo: categorias.ativo })
      .from(categorias)
      .where(eq(categorias.tenantId, t.id))
      .orderBy(asc(categorias.ordem), asc(categorias.createdAt), asc(categorias.id)),
    db
      .select({
        id: servicos.id,
        nome: servicos.nome,
        precoCentavos: servicos.precoCentavos,
        fotoUrl: servicos.fotoUrl,
        ativo: servicos.ativo,
        categoriaId: servicos.categoriaId,
      })
      .from(servicos)
      .where(eq(servicos.tenantId, t.id))
      .orderBy(asc(servicos.ordem), asc(servicos.createdAt), asc(servicos.id)),
  ]);
  const grupos = montarGrupos(
    cats,
    itens.map((i) => ({ id: i.id, nome: i.nome, preco: formatarPreco(i.precoCentavos), fotoUrl: i.fotoUrl, ativo: i.ativo, categoriaId: i.categoriaId })),
  );
  const vocab = vocabulario(t.tipo);
  const painel = cats.map((c) => ({ ...c, itens: itens.filter((i) => i.categoriaId === c.id).length }));
  return (
    <>
      <CatalogoLista tenantId={t.id} grupos={grupos} totalItens={itens.length} totalCategorias={cats.length} vocab={vocab} />
      {abrirCategorias === "1" && <CategoriasPainel tenantId={t.id} categorias={painel} vocab={vocab} />}
    </>
  );
}
