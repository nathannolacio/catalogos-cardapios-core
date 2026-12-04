import { z } from "zod";
import { and, asc, eq, isNull, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos, tenants } from "@/db/schema";

// ---------- Normalização (004 r5) ----------

/** Celular com DDD (aceita espaços, parênteses, traço e +55). Guarda só dígitos com 55. Vazio = null. */
export function normalizarWhatsapp(v: string): string | null {
  let d = v.replace(/\D/g, "");
  if (!d) return null;
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  if (!/^[1-9]\d9\d{8}$/.test(d)) return null; // DDD + 9 + 8 dígitos
  return `55${d}`;
}

/** "@ana", "ana" ou link do perfil -> "ana". Vazio = null; inválido = undefined. */
export function normalizarInstagram(v: string): string | null | undefined {
  let s = v.trim();
  if (!s) return null;
  s = s.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^instagram\.com\//i, "");
  s = s.replace(/[/?#].*$/, "").replace(/^@/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : undefined;
}

const opcional = (max: number, rotulo: string) =>
  z
    .string()
    .trim()
    .max(max, `${rotulo} pode ter até ${max} caracteres.`)
    .transform((s) => (s ? s : null));

export const dadosNegocioSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "O nome precisa ter pelo menos 2 caracteres.")
    .max(80, "O nome pode ter até 80 caracteres."),
  whatsapp: z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (!s) return null;
      const n = normalizarWhatsapp(s);
      if (!n) ctx.addIssue({ code: "custom", message: "Informe um celular com DDD, ex.: (11) 98888-7777." });
      return n;
    }),
  instagram: z
    .string()
    .trim()
    .transform((s, ctx) => {
      const n = normalizarInstagram(s);
      if (n === undefined) ctx.addIssue({ code: "custom", message: "Informe o usuário ou o link do perfil." });
      return n ?? null;
    }),
  endereco: opcional(200, "O endereço"),
  mapsUrl: z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (!s) return null;
      if (!/^https:\/\/\S+$/i.test(s)) ctx.addIssue({ code: "custom", message: "O link do mapa precisa começar com https://" });
      return s;
    }),
  horario: opcional(200, "O horário"),
});
export type DadosNegocio = z.infer<typeof dadosNegocioSchema>;

export const nomeCategoriaSchema = z
  .string()
  .trim()
  .min(1, "Dê um nome para a categoria.")
  .max(60, "O nome pode ter até 60 caracteres.");

/** Erros do zod -> { campo: mensagem }. */
export function errosPorCampo(e: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of e.issues) out[String(i.path[0] ?? "")] ??= i.message;
  return out;
}

// ---------- Dados (sempre filtrando por tenant) ----------

export async function proximaOrdem(
  tenantId: string,
  tabela: "categorias" | "servicos",
  categoriaId?: string | null,
): Promise<number> {
  if (tabela === "categorias") {
    const [r] = await db.select({ m: max(categorias.ordem) }).from(categorias).where(eq(categorias.tenantId, tenantId));
    return (r?.m ?? -1) + 1;
  }
  const [r] = await db
    .select({ m: max(servicos.ordem) })
    .from(servicos)
    .where(
      and(
        eq(servicos.tenantId, tenantId),
        categoriaId ? eq(servicos.categoriaId, categoriaId) : isNull(servicos.categoriaId),
      ),
    );
  return (r?.m ?? -1) + 1;
}

/** Já existe categoria com esse nome (sem diferenciar maiúsculas) no negócio? */
export async function nomeCategoriaRepetido(tenantId: string, nome: string, ignorarId?: string) {
  const rows = await db
    .select({ id: categorias.id })
    .from(categorias)
    .where(and(eq(categorias.tenantId, tenantId), sql`lower(${categorias.nome}) = lower(${nome.trim()})`));
  return rows.some((r) => r.id !== ignorarId);
}

/**
 * Troca a posição do item com o vizinho. Serviços: vizinho dentro da mesma categoria.
 * Devolve false se o item não é do tenant ou já está na ponta.
 */
export async function moverItem(
  tenantId: string,
  tabela: "categorias" | "servicos",
  id: string,
  direcao: "cima" | "baixo",
): Promise<boolean> {
  let irmaos: { id: string; ordem: number }[];
  if (tabela === "categorias") {
    irmaos = await db
      .select({ id: categorias.id, ordem: categorias.ordem })
      .from(categorias)
      .where(eq(categorias.tenantId, tenantId))
      .orderBy(asc(categorias.ordem), asc(categorias.createdAt), asc(categorias.id));
  } else {
    const [item] = await db
      .select({ categoriaId: servicos.categoriaId })
      .from(servicos)
      .where(and(eq(servicos.tenantId, tenantId), eq(servicos.id, id)))
      .limit(1);
    if (!item) return false;
    irmaos = await db
      .select({ id: servicos.id, ordem: servicos.ordem })
      .from(servicos)
      .where(
        and(
          eq(servicos.tenantId, tenantId),
          item.categoriaId ? eq(servicos.categoriaId, item.categoriaId) : isNull(servicos.categoriaId),
        ),
      )
      .orderBy(asc(servicos.ordem), asc(servicos.createdAt), asc(servicos.id));
  }
  const i = irmaos.findIndex((x) => x.id === id);
  const j = direcao === "cima" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= irmaos.length) return false;
  [irmaos[i], irmaos[j]] = [irmaos[j], irmaos[i]];
  // Renumera 0..n-1 (resolve também ordens repetidas).
  for (let k = 0; k < irmaos.length; k++) {
    const t = tabela === "categorias" ? categorias : servicos;
    await db
      .update(t)
      .set({ ordem: k })
      .where(and(eq(t.tenantId, tenantId), eq(t.id, irmaos[k].id)));
  }
  return true;
}

// ---------- Categorias ----------

export type ResultadoDados = { ok: true } | { erro: string; campos?: Record<string, string> };

export async function criarCategoria(tenantId: string, nomeBruto: string): Promise<ResultadoDados> {
  const p = nomeCategoriaSchema.safeParse(nomeBruto);
  if (!p.success) return { erro: p.error.issues[0].message, campos: { nome: p.error.issues[0].message } };
  if (await nomeCategoriaRepetido(tenantId, p.data)) return repetido();
  const ordem = await proximaOrdem(tenantId, "categorias");
  await db.insert(categorias).values({ tenantId, nome: p.data, ordem });
  return { ok: true };
}

export async function renomearCategoria(tenantId: string, id: string, nomeBruto: string): Promise<ResultadoDados> {
  const p = nomeCategoriaSchema.safeParse(nomeBruto);
  if (!p.success) return { erro: p.error.issues[0].message, campos: { nome: p.error.issues[0].message } };
  if (await nomeCategoriaRepetido(tenantId, p.data, id)) return repetido();
  const r = await db
    .update(categorias)
    .set({ nome: p.data })
    .where(and(eq(categorias.tenantId, tenantId), eq(categorias.id, id)))
    .returning({ id: categorias.id });
  return r.length ? { ok: true } : { erro: "Não encontrado." };
}

export async function ativarCategoria(tenantId: string, id: string, ativo: boolean): Promise<ResultadoDados> {
  const r = await db
    .update(categorias)
    .set({ ativo })
    .where(and(eq(categorias.tenantId, tenantId), eq(categorias.id, id)))
    .returning({ id: categorias.id });
  return r.length ? { ok: true } : { erro: "Não encontrado." };
}

/** Apaga a categoria; os serviços ficam sem categoria, no fim da lista dos sem categoria. */
export async function apagarCategoria(tenantId: string, id: string): Promise<ResultadoDados> {
  const [cat] = await db
    .select({ id: categorias.id })
    .from(categorias)
    .where(and(eq(categorias.tenantId, tenantId), eq(categorias.id, id)))
    .limit(1);
  if (!cat) return { erro: "Não encontrado." };
  const base = await proximaOrdem(tenantId, "servicos", null);
  const filhos = await db
    .select({ id: servicos.id })
    .from(servicos)
    .where(and(eq(servicos.tenantId, tenantId), eq(servicos.categoriaId, id)))
    .orderBy(asc(servicos.ordem), asc(servicos.createdAt), asc(servicos.id));
  for (let k = 0; k < filhos.length; k++) {
    await db
      .update(servicos)
      .set({ categoriaId: null, ordem: base + k })
      .where(and(eq(servicos.tenantId, tenantId), eq(servicos.id, filhos[k].id)));
  }
  await db.delete(categorias).where(and(eq(categorias.tenantId, tenantId), eq(categorias.id, id)));
  return { ok: true };
}

function repetido(): ResultadoDados {
  const m = "Você já tem uma categoria com esse nome.";
  return { erro: m, campos: { nome: m } };
}

// ---------- Dados do negócio ----------

export async function salvarDadosNegocio(
  tenantId: string,
  entrada: Record<string, FormDataEntryValue | null | undefined>,
): Promise<ResultadoDados> {
  const txt = (k: string) => String(entrada[k] ?? "");
  const p = dadosNegocioSchema.safeParse({
    nome: txt("nome"),
    whatsapp: txt("whatsapp"),
    instagram: txt("instagram"),
    endereco: txt("endereco"),
    mapsUrl: txt("mapsUrl"),
    horario: txt("horario"),
  });
  if (!p.success) {
    const campos = errosPorCampo(p.error);
    return { erro: Object.values(campos)[0], campos };
  }
  await db.update(tenants).set(p.data).where(eq(tenants.id, tenantId));
  return { ok: true };
}
