import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos } from "@/db/schema";
import { exigirCliente } from "@/lib/cliente";
import { formasDoProduto } from "@/lib/formas-venda";
import { usaDuracao, vocabulario } from "@/lib/vocabulario";
import { ServicoForm } from "../servico-form";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { tenant, somenteLeitura } = await exigirCliente();
  if (!UUID.test(id)) notFound();
  // Sempre filtra pelo tenant da sessão: serviço de outro negócio é igual a inexistente.
  const [s] = await db
    .select()
    .from(servicos)
    .where(and(eq(servicos.tenantId, tenant.id), eq(servicos.id, id)))
    .limit(1);
  if (!s) notFound();
  const cats = await db
    .select({ id: categorias.id, nome: categorias.nome })
    .from(categorias)
    .where(eq(categorias.tenantId, tenant.id))
    .orderBy(asc(categorias.ordem), asc(categorias.createdAt));
  const produtos = tenant.tipo === "produtos";
  const formas = produtos ? await formasDoProduto(db, tenant.id, s.id) : null;
  return (
    <ServicoForm
      categorias={cats}
      somenteLeitura={somenteLeitura}
      vocab={vocabulario(tenant.tipo)}
      duracao={usaDuracao(tenant.tipo)}
      {...(formas ? { formas, atacadoModo: tenant.atacadoModo } : {})}
      servico={{
        id: s.id,
        nome: s.nome,
        descricao: s.descricao ?? "",
        precoCentavos: s.precoCentavos,
        duracaoMin: s.duracaoMin,
        categoriaId: s.categoriaId,
        fotoUrl: s.fotoUrl,
        ativo: s.ativo,
      }}
    />
  );
}
