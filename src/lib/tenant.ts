import { eq, or, and, asc } from "drizzle-orm";
import { db } from "@/db";
import { tenants, categorias, servicos, formasVenda, type Tenant } from "@/db/schema";
import { usaDuracao } from "@/lib/vocabulario";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Busca o tenant pelo slug ou pelo id. */
export async function buscarTenant(slugOuId: string): Promise<Tenant | undefined> {
  const cond = UUID_RE.test(slugOuId)
    ? or(eq(tenants.id, slugOuId), eq(tenants.slug, slugOuId))
    : eq(tenants.slug, slugOuId.toLowerCase());
  const [t] = await db.select().from(tenants).where(cond).limit(1);
  return t;
}

/** Recursos liberados por plano. O front completo é o mesmo; o Start só tem os do Pro bloqueados. */
export function recursosDoPlano(plano: Tenant["plano"]) {
  const pro = plano === "pro";
  return {
    promocoes: pro,
    destaques: pro,
    faixaAviso: pro,
    historicoClientes: pro,
    numeros: pro,
  };
}

export function statusPublico(t: Tenant) {
  return {
    id: t.id,
    slug: t.slug,
    status: t.status,
    tipo: t.tipo,
    plano: t.plano,
    disponivel: t.status !== "suspenso",
    noindex: t.status === "previa",
    recursos: recursosDoPlano(t.plano),
  };
}

export async function montarCatalogo(t: Tenant) {
  const [cats, servs] = await Promise.all([
    db
      .select()
      .from(categorias)
      .where(and(eq(categorias.tenantId, t.id), eq(categorias.ativo, true)))
      .orderBy(asc(categorias.ordem), asc(categorias.nome)),
    db
      .select()
      .from(servicos)
      .where(and(eq(servicos.tenantId, t.id), eq(servicos.ativo, true)))
      .orderBy(asc(servicos.ordem), asc(servicos.nome)),
  ]);

  const produtos = t.tipo === "produtos";
  // 008: uma query por tenant, agrupada em memória (só Produtos).
  const formasPorItem = new Map<string, (typeof formasVenda.$inferSelect)[]>();
  if (produtos) {
    const todas = await db
      .select()
      .from(formasVenda)
      .where(eq(formasVenda.tenantId, t.id))
      .orderBy(asc(formasVenda.ordem), asc(formasVenda.createdAt));
    for (const f of todas) formasPorItem.set(f.servicoId, [...(formasPorItem.get(f.servicoId) ?? []), f]);
  }
  const modo = t.atacadoModo;

  const comDuracao = usaDuracao(t.tipo);
  const servicoPublico = (s: (typeof servs)[number]) => ({
    id: s.id,
    nome: s.nome,
    descricao: s.descricao,
    precoCentavos: s.precoCentavos,
    duracaoMin: comDuracao ? s.duracaoMin : null, // 007 r7: Produtos não mostra duração
    fotoUrl: s.fotoUrl,
    ...(produtos
      ? {
          formas: (formasPorItem.get(s.id) ?? []).map((f) => ({
            id: f.id,
            nome: f.nome,
            detalhe: f.detalhe,
            precoCentavos: f.precoCentavos,
            atacadoCentavos: modo === "nao" ? null : f.atacadoCentavos,
            atacadoQtd: modo === "quantidade" ? f.atacadoQtd : null,
          })),
        }
      : {}),
  });

  return {
    ...statusPublico(t),
    ...(produtos
      ? {
          regrasVenda: {
            atacado: modo,
            atacadoAPartirDeCentavos: modo === "valor" ? t.atacadoValorCentavos : null,
            pedidoMinimoCentavos: t.pedidoMinimoCentavos,
          },
        }
      : {}),
    negocio: {
      nome: t.nome,
      whatsapp: t.whatsapp,
      instagram: t.instagram,
      endereco: t.endereco,
      mapsUrl: t.mapsUrl,
      horario: t.horario,
    },
    // Categorias sem nenhum serviço ativo são omitidas.
    categorias: cats
      .map((c) => ({
        id: c.id,
        nome: c.nome,
        servicos: servs.filter((s) => s.categoriaId === c.id).map(servicoPublico),
      }))
      .filter((c) => c.servicos.length > 0),
    // Serviços sem categoria. Os de categoria inativa ficam de fora.
    semCategoria: servs.filter((s) => !s.categoriaId).map(servicoPublico),
    atualizadoEm: new Date().toISOString(),
  };
}
