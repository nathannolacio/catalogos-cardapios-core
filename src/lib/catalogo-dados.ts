import { z } from "zod";
import { and, asc, eq, isNull, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos, tenants } from "@/db/schema";
import { gravarFormas, lerReais, prepararFormas, PRECO_MAX_CENTAVOS } from "@/lib/formas-venda";
import { apagarFotos, enviarFoto, erroDaFoto, temFoto } from "@/lib/fotos";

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
  if (!ehUuid(id)) return false;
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

export type ResultadoDados = { ok: true; id?: string; aviso?: string; formaIds?: string[] } | { erro: string; campos?: Record<string, string> };

export async function criarCategoria(tenantId: string, nomeBruto: string): Promise<ResultadoDados> {
  const p = nomeCategoriaSchema.safeParse(nomeBruto);
  if (!p.success) return { erro: p.error.issues[0].message, campos: { nome: p.error.issues[0].message } };
  if (await nomeCategoriaRepetido(tenantId, p.data)) return repetido();
  const ordem = await proximaOrdem(tenantId, "categorias");
  const [nova] = await db.insert(categorias).values({ tenantId, nome: p.data, ordem }).returning({ id: categorias.id });
  return { ok: true, id: nova.id };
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

// ---------- Serviços (004 r13) ----------

export { PRECO_MAX_CENTAVOS };

export const servicoSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(2, "O nome precisa ter pelo menos 2 caracteres.")
      .max(80, "O nome pode ter até 80 caracteres."),
    descricao: opcional(500, "A descrição"),
    sobConsulta: z.boolean(),
    preco: z.string().trim(),
    duracaoMin: z.string().trim(),
    categoriaId: z.string().trim(),
    ativo: z.boolean(),
  })
  .transform((d, ctx) => {
    let precoCentavos: number | null = null;
    if (!d.sobConsulta) {
      const c = lerReais(d.preco);
      if (c === undefined || c > PRECO_MAX_CENTAVOS) {
        ctx.addIssue({ code: "custom", path: ["preco"], message: "Informe um preço entre R$ 0,00 e R$ 99.999,99, ou marque \"Sob consulta\"." });
      } else precoCentavos = c;
    }
    let duracaoMin: number | null = null;
    if (d.duracaoMin) {
      const n = /^\d+$/.test(d.duracaoMin) ? Number(d.duracaoMin) : NaN;
      if (!(n >= 5 && n <= 720 && n % 5 === 0)) {
        ctx.addIssue({ code: "custom", path: ["duracaoMin"], message: "A duração vai de 5 a 720 minutos, de 5 em 5." });
      } else duracaoMin = n;
    }
    return {
      nome: d.nome,
      descricao: d.descricao,
      precoCentavos,
      duracaoMin,
      categoriaId: d.categoriaId || null,
      ativo: d.ativo,
    };
  });

type Entrada = Record<string, FormDataEntryValue | null | undefined>;

/** `precoPelasFormas`: Produtos com o campo `formas`; o preço vem da forma principal e o do formulário é ignorado. */
function lerServico(e: Entrada, precoPelasFormas = false) {
  const txt = (k: string) => String(e[k] ?? "");
  const p = servicoSchema.safeParse({
    nome: txt("nome"),
    descricao: txt("descricao"),
    sobConsulta: precoPelasFormas || txt("sobConsulta") === "on" || txt("sobConsulta") === "true",
    preco: txt("preco"),
    duracaoMin: txt("duracaoMin"),
    categoriaId: txt("categoriaId"),
    ativo: e.ativo === undefined ? true : txt("ativo") === "on" || txt("ativo") === "true",
  });
  if (!p.success) {
    const campos = errosPorCampo(p.error);
    return { erro: Object.values(campos)[0], campos } as const;
  }
  return { dados: p.data } as const;
}

const ehUuid = (v: string) => z.uuid().safeParse(v).success;

async function categoriaDoTenant(tenantId: string, categoriaId: string | null) {
  if (!categoriaId) return true;
  if (!ehUuid(categoriaId)) return false;
  const [c] = await db
    .select({ id: categorias.id })
    .from(categorias)
    .where(and(eq(categorias.tenantId, tenantId), eq(categorias.id, categoriaId)))
    .limit(1);
  return !!c;
}

const AVISO_SEM_FOTO = "O serviço foi salvo sem a foto."; // a tela troca pelo texto do tipo (vocabulario.itemSalvoSemFoto)
const ERRO_CATEGORIA = "Escolha uma categoria da sua lista.";

/** Sobe a foto; se falhar, devolve o aviso em vez de derrubar o salvamento. */
async function tentarEnviar(tenantId: string, foto: FormDataEntryValue | null) {
  try {
    return { url: (await enviarFoto(tenantId, foto)) ?? null };
  } catch (e) {
    console.error("Falha ao enviar foto do serviço", e);
    return { url: null, aviso: AVISO_SEM_FOTO };
  }
}

function validarArquivo(foto: FormDataEntryValue | null | undefined): ResultadoDados | null {
  if (!temFoto(foto)) return null;
  const erro = erroDaFoto(foto);
  return erro ? { erro, campos: { foto: erro } } : null;
}

async function tipoDoTenant(tenantId: string) {
  const [t] = await db.select({ tipo: tenants.tipo }).from(tenants).where(eq(tenants.id, tenantId));
  return t?.tipo;
}

export async function criarServico(tenantId: string, e: Entrada): Promise<ResultadoDados> {
  const produtos = (await tipoDoTenant(tenantId)) === "produtos";
  const l = lerServico(e, produtos && e.formas !== undefined);
  if (!l.dados) return { erro: l.erro, campos: l.campos };
  const recusada = validarArquivo(e.foto);
  if (recusada) return recusada;
  if (!(await categoriaDoTenant(tenantId, l.dados.categoriaId))) {
    return { erro: ERRO_CATEGORIA, campos: { categoriaId: ERRO_CATEGORIA } };
  }
  // 008: em Produtos o preço do item é o da forma principal, gravado junto com as formas.
  const formas = produtos ? await prepararFormas(tenantId, null, e, l.dados.precoCentavos) : null;
  if (formas && "erro" in formas) return formas;
  const envio = await tentarEnviar(tenantId, e.foto ?? null);
  const ordem = await proximaOrdem(tenantId, "servicos", l.dados.categoriaId);
  await db.transaction(async (tx) => {
    const [novo] = await tx
      .insert(servicos)
      .values({ tenantId, ...l.dados, ...(formas ? { precoCentavos: formas.precoCentavos } : {}), fotoUrl: envio.url, ordem })
      .returning({ id: servicos.id });
    if (formas) await gravarFormas(tx, tenantId, novo.id, formas.formas);
  });
  return envio.aviso ? { ok: true, aviso: envio.aviso } : { ok: true };
}

export async function salvarServico(tenantId: string, id: string, e: Entrada): Promise<ResultadoDados> {
  const [dono] = await db.select({ tipo: tenants.tipo }).from(tenants).where(eq(tenants.id, tenantId));
  const produtos = dono?.tipo === "produtos";
  const l = lerServico(e, produtos && e.formas !== undefined);
  if (!l.dados) return { erro: l.erro, campos: l.campos };
  const recusada = validarArquivo(e.foto);
  if (recusada) return recusada;
  if (!ehUuid(id)) return { erro: "Não encontrado." };
  const [atual] = await db
    .select()
    .from(servicos)
    .where(and(eq(servicos.tenantId, tenantId), eq(servicos.id, id)))
    .limit(1);
  if (!atual) return { erro: "Não encontrado." };
  // 007 r4/r7: no tipo Produtos o formulário não manda a duração; o valor gravado fica guardado.
  if (e.duracaoMin === undefined || dono?.tipo === "produtos") l.dados.duracaoMin = atual.duracaoMin;
  if (!(await categoriaDoTenant(tenantId, l.dados.categoriaId))) {
    return { erro: ERRO_CATEGORIA, campos: { categoriaId: ERRO_CATEGORIA } };
  }
  const formas = produtos ? await prepararFormas(tenantId, id, e, l.dados.precoCentavos) : null;
  if (formas && "erro" in formas) return formas;
  const envio = await tentarEnviar(tenantId, e.foto ?? null);
  let fotoUrl = atual.fotoUrl;
  if (envio.url) fotoUrl = envio.url;
  else if (String(e.removerFoto ?? "") === "on" || String(e.removerFoto ?? "") === "true") fotoUrl = null;
  const ordem =
    (l.dados.categoriaId ?? null) !== (atual.categoriaId ?? null)
      ? await proximaOrdem(tenantId, "servicos", l.dados.categoriaId)
      : atual.ordem;
  let formaIds: string[] | undefined;
  await db.transaction(async (tx) => {
    await tx
      .update(servicos)
      .set({
        ...l.dados,
        ...(formas ? { precoCentavos: formas.precoCentavos } : {}),
        ...(fotoUrl !== atual.fotoUrl ? { fotoUrl } : {}),
        ordem,
      })
      .where(and(eq(servicos.tenantId, tenantId), eq(servicos.id, id)));
    if (formas) formaIds = await gravarFormas(tx, tenantId, id, formas.formas);
  });
  if (atual.fotoUrl && atual.fotoUrl !== fotoUrl) await apagarFotos([atual.fotoUrl]);
  return { ok: true, ...(envio.aviso ? { aviso: envio.aviso } : {}), ...(formaIds ? { formaIds } : {}) };
}

export async function ativarServico(tenantId: string, id: string, ativo: boolean): Promise<ResultadoDados> {
  if (!ehUuid(id)) return { erro: "Não encontrado." };
  const r = await db
    .update(servicos)
    .set({ ativo })
    .where(and(eq(servicos.tenantId, tenantId), eq(servicos.id, id)))
    .returning({ id: servicos.id });
  return r.length ? { ok: true } : { erro: "Não encontrado." };
}

/** Apaga o serviço e a foto no Blob. Pedidos antigos não mudam (o nome está copiado neles). */
export async function apagarServico(tenantId: string, id: string): Promise<ResultadoDados> {
  if (!ehUuid(id)) return { erro: "Não encontrado." };
  const r = await db
    .delete(servicos)
    .where(and(eq(servicos.tenantId, tenantId), eq(servicos.id, id)))
    .returning({ fotoUrl: servicos.fotoUrl });
  if (!r.length) return { erro: "Não encontrado." };
  await apagarFotos([r[0].fotoUrl]);
  return { ok: true };
}
