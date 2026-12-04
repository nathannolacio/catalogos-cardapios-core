import { and, count, desc, eq, ilike, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { solicitacoes } from "@/db/schema";

export const POR_PAGINA = 30;
export type StatusSolicitacao = (typeof solicitacoes.$inferSelect)["status"];
export const STATUS: StatusSolicitacao[] = ["pendente", "confirmado", "nao_enviou"];

/** Chave de agrupamento do celular: só dígitos, sem o 55 inicial quando tiver 12 ou 13 dígitos. */
export function chaveTelefone(tel: string) {
  const d = tel.replace(/\D/g, "");
  return (d.length === 12 || d.length === 13) && d.startsWith("55") ? d.slice(2) : d;
}

/** Link do WhatsApp (sem mensagem). Sem 55 no começo, acrescenta. */
export function linkWhatsapp(tel: string) {
  return `https://wa.me/55${chaveTelefone(tel)}`;
}

function filtroBusca(q?: string): SQL | undefined {
  const t = (q ?? "").trim().replace(/^#/, "").trim();
  if (!t) return undefined;
  const curinga = t.replace(/[\\%_]/g, "\\$&");
  return sql`(upper(${solicitacoes.codigo}) = ${t.toUpperCase()} or ${ilike(solicitacoes.nome, `%${curinga}%`)})`;
}

/** Mais novos primeiro, 30 por página. `temMais` vem de buscar 1 a mais. */
export async function listar(
  tenantId: string,
  { status, q, pagina = 1 }: { status?: StatusSolicitacao; q?: string; pagina?: number } = {},
) {
  const p = Math.max(1, Math.floor(pagina) || 1);
  const where = and(
    eq(solicitacoes.tenantId, tenantId),
    status ? eq(solicitacoes.status, status) : undefined,
    filtroBusca(q),
  );
  const linhas = await db
    .select()
    .from(solicitacoes)
    .where(where)
    .orderBy(desc(solicitacoes.createdAt), desc(solicitacoes.id))
    .limit(POR_PAGINA + 1)
    .offset((p - 1) * POR_PAGINA);
  return { itens: linhas.slice(0, POR_PAGINA), temMais: linhas.length > POR_PAGINA, pagina: p };
}

/** Contagem por status e total (considera a busca, não o filtro de status). */
export async function contagens(tenantId: string, q?: string) {
  const linhas = await db
    .select({ status: solicitacoes.status, n: count() })
    .from(solicitacoes)
    .where(and(eq(solicitacoes.tenantId, tenantId), filtroBusca(q)))
    .groupBy(solicitacoes.status);
  const r = { total: 0, pendente: 0, confirmado: 0, nao_enviou: 0 };
  for (const l of linhas) {
    r[l.status] = l.n;
    r.total += l.n;
  }
  return r;
}

export async function pendentes(tenantId: string) {
  const [r] = await db
    .select({ n: count() })
    .from(solicitacoes)
    .where(and(eq(solicitacoes.tenantId, tenantId), eq(solicitacoes.status, "pendente")));
  return r?.n ?? 0;
}

export async function detalhe(tenantId: string, id: string) {
  const [s] = await db
    .select()
    .from(solicitacoes)
    .where(and(eq(solicitacoes.tenantId, tenantId), eq(solicitacoes.id, id)))
    .limit(1);
  return s;
}

/** Devolve true se o pedido é do tenant e foi alterado. */
export async function mudarStatus(tenantId: string, id: string, status: StatusSolicitacao) {
  const r = await db
    .update(solicitacoes)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(solicitacoes.tenantId, tenantId), eq(solicitacoes.id, id)))
    .returning({ id: solicitacoes.id });
  return r.length > 0;
}

export async function apagar(tenantId: string, id: string) {
  const r = await db
    .delete(solicitacoes)
    .where(and(eq(solicitacoes.tenantId, tenantId), eq(solicitacoes.id, id)))
    .returning({ id: solicitacoes.id });
  return r.length > 0;
}

/** Mesma regra de `chaveTelefone`, em SQL (só dígitos, sem o 55 inicial com 12 ou 13 dígitos). */
const digitosSql = sql`regexp_replace(${solicitacoes.telefone}, '\\D', '', 'g')`;
const chaveSql = sql<string>`case when length(${digitosSql}) in (12, 13) and ${digitosSql} like '55%' then substr(${digitosSql}, 3) else ${digitosSql} end`;

/**
 * Clientes finais agrupados pelo celular (006 r1, r2). Nome do pedido mais recente; ordem pelo último pedido.
 * `temMais` vem de buscar 1 a mais.
 */
export async function listarClientes(
  tenantId: string,
  { naoEnviou, pagina = 1 }: { naoEnviou?: boolean; pagina?: number } = {},
) {
  const p = Math.max(1, Math.floor(pagina) || 1);
  const naoEnviouN = sql<number>`count(*) filter (where ${solicitacoes.status} = 'nao_enviou')::int`;
  const linhas = await db
    .select({
      chave: chaveSql.as("chave"),
      // array_agg ordenado: o primeiro é o pedido mais recente
      nome: sql<string>`(array_agg(${solicitacoes.nome} order by ${solicitacoes.createdAt} desc, ${solicitacoes.id} desc))[1]`,
      telefone: sql<string>`(array_agg(${solicitacoes.telefone} order by ${solicitacoes.createdAt} desc, ${solicitacoes.id} desc))[1]`,
      total: sql<number>`count(*)::int`,
      confirmados: sql<number>`count(*) filter (where ${solicitacoes.status} = 'confirmado')::int`,
      naoEnviou: naoEnviouN,
      ultimoPedidoEm: sql<Date>`max(${solicitacoes.createdAt})`.mapWith(solicitacoes.createdAt),
    })
    .from(solicitacoes)
    .where(eq(solicitacoes.tenantId, tenantId))
    .groupBy(chaveSql)
    .having(naoEnviou ? sql`count(*) filter (where ${solicitacoes.status} = 'nao_enviou') > 0` : undefined)
    .orderBy(sql`max(${solicitacoes.createdAt}) desc`, chaveSql)
    .limit(POR_PAGINA + 1)
    .offset((p - 1) * POR_PAGINA);
  return { itens: linhas.slice(0, POR_PAGINA), temMais: linhas.length > POR_PAGINA, pagina: p };
}

/** Pedidos de um cliente (chave do celular), mais novos primeiro (006 r3). */
export async function historico(tenantId: string, chave: string) {
  const k = chaveTelefone(chave);
  if (!k) return [];
  return db
    .select()
    .from(solicitacoes)
    .where(and(eq(solicitacoes.tenantId, tenantId), sql`${chaveSql} = ${k}`))
    .orderBy(desc(solicitacoes.createdAt), desc(solicitacoes.id));
}
