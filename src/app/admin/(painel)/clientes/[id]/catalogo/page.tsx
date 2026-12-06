import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos } from "@/db/schema";
import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { montarGrupos } from "@/lib/admin-catalogo";
import { formatarPreco } from "@/lib/formato";
import { formasDoProduto } from "@/lib/formas-venda";
import { usaDuracao, vocabulario } from "@/lib/vocabulario";
import { CatalogoLista } from "./catalogo-lista";
import { CategoriasPainel } from "./categorias-painel";
import { ProdutoPainel } from "./produto-painel";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ categorias?: string; produto?: string; categoria?: string }> }) {
  await exigirAdmin();
  const [{ id }, { categorias: abrirCategorias, produto: pedido, categoria }] = await Promise.all([params, searchParams]);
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
  const produtos = t.tipo === "produtos";
  // ?produto=<uuid> abre o produto desta cliente; id de outra cliente ou inexistente não abre nada.
  const atual = typeof pedido === "string" && UUID.test(pedido) ? itens.find((i) => i.id === pedido) : undefined;
  const abrirNovo = pedido === "novo";
  const [completo] = atual
    ? await db
        .select()
        .from(servicos)
        .where(and(eq(servicos.tenantId, t.id), eq(servicos.id, atual.id)))
        .limit(1)
    : [];
  const formas = completo && produtos ? await formasDoProduto(db, t.id, completo.id) : [];
  const catSugerida = abrirNovo && categoria && cats.some((c) => c.id === categoria) ? categoria : undefined;
  return (
    // Computador: lista à esquerda, painel fixo à direita (rolagem própria); celular: o painel cobre a tela.
    <div className="md:-mx-10 md:-mb-10 md:-mt-7 md:flex md:items-start">
      <div className="min-w-0 flex-1 md:px-10 md:pb-10 md:pt-7">
        <CatalogoLista tenantId={t.id} grupos={grupos} totalItens={itens.length} totalCategorias={cats.length} vocab={vocab} abertoId={completo?.id} />
      </div>
      {abrirCategorias === "1" && <CategoriasPainel tenantId={t.id} categorias={painel} vocab={vocab} />}
      {(completo || abrirNovo) && (
        <ProdutoPainel
          key={completo?.id ?? "novo"}
          tenantId={t.id}
          categorias={cats.map((c) => ({ id: c.id, nome: c.nome }))}
          categoriaInicial={catSugerida}
          vocab={vocab}
          produtos={produtos}
          duracao={usaDuracao(t.tipo)}
          formas={formas}
          atacadoModo={t.atacadoModo}
          produto={
            completo && {
              id: completo.id,
              nome: completo.nome,
              descricao: completo.descricao ?? "",
              precoCentavos: completo.precoCentavos,
              duracaoMin: completo.duracaoMin,
              categoriaId: completo.categoriaId,
              fotoUrl: completo.fotoUrl,
              ativo: completo.ativo,
            }
          }
        />
      )}
    </div>
  );
}
