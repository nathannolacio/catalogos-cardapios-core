import { and, asc, eq, sql } from "drizzle-orm";
import { db, type DB } from "@/db";
import { formasVenda, tenants, type AtacadoModo, type FormaVenda } from "@/db/schema";
import { normalizar } from "@/lib/busca";

// 008: formas de venda (1 a 5 por produto), atacado e pedido mínimo. Só vale para tenants.tipo = 'produtos'.

export const PRECO_MAX_CENTAVOS = 9_999_999;
export const MAX_FORMAS = 5;
export const MSG_ATACADO_MAIOR = "O preço de atacado precisa ser menor que o preço normal.";
export const MSG_FORMA_SEM_NOME = "Dê um nome para a forma de venda.";
export const MSG_ATACADO_SEM_VALOR = "Informe a partir de quanto vale o atacado.";
const MSG_PRECO = 'Informe um preço entre R$ 0,00 e R$ 99.999,99, ou marque "Sob consulta".';

export const MODOS_ATACADO = ["nao", "quantidade", "valor"] as const satisfies readonly AtacadoModo[];

/** "45,90" | "45.90" | "1.234,50" | "0" -> centavos; vazio/inválido -> undefined. */
export function lerReais(v: string): number | undefined {
  const s = v.replace(/[R$\s]/g, "");
  if (!s || !/^\d+([.,]\d{1,2})?$|^\d{1,3}(\.\d{3})*(,\d{1,2})?$/.test(s)) return undefined;
  // Sem vírgula, "1.234" é milhar (1234); "45.90" é decimal. Com vírgula, os pontos são milhar.
  const milhar = s.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(s);
  const n = Number(milhar ? s.replace(/\./g, "").replace(",", ".") : s);
  return Number.isFinite(n) ? Math.round(n * 100) : undefined;
}

type Executor = Pick<DB, "select" | "insert" | "delete" | "update" | "execute">;

export type FormaGravar = {
  /** Só quando a forma já existe neste produto (mantém o id e, no modo "nao", o atacado gravado). */
  id?: string;
  nome: string;
  detalhe: string | null;
  precoCentavos: number | null;
  atacadoCentavos: number | null;
  atacadoQtd: number | null;
};

export type ResultadoFormas =
  | { formas: FormaGravar[]; precoCentavos: number | null }
  | { erro: string; campos: Record<string, string> };

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const verdade = (v: unknown) => v === true || v === "true" || v === "on";

function falha(campos: Record<string, string>): { erro: string; campos: Record<string, string> } {
  return { erro: Object.values(campos)[0], campos };
}

/**
 * Valida a lista de formas (JSON do formulário, já lido). Pura: `atuais` são as formas já gravadas do produto.
 * Campos de cada forma: id?, nome, detalhe, preco, sobConsulta, atacado, atacadoQtd.
 */
export function validarFormas(modo: AtacadoModo, brutas: unknown, atuais: FormaVenda[] = []): ResultadoFormas {
  if (!Array.isArray(brutas) || brutas.length < 1) {
    return falha({ formas: "Cadastre ao menos uma forma de venda." });
  }
  if (brutas.length > MAX_FORMAS) return falha({ formas: `Cada produto pode ter até ${MAX_FORMAS} formas de venda.` });

  const campos: Record<string, string> = {};
  const formas: FormaGravar[] = [];
  const nomes = new Set<string>();
  const ids = new Set<string>();

  brutas.forEach((raw, i) => {
    const f = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const k = (c: string) => `formas.${i}.${c}`;
    const nome = texto(f.nome);
    const detalhe = texto(f.detalhe);
    if (!nome) campos[k("nome")] = MSG_FORMA_SEM_NOME;
    else if (nome.length > 40) campos[k("nome")] = "O nome pode ter até 40 caracteres.";
    else {
      const n = normalizar(nome);
      if (nomes.has(n)) campos[k("nome")] = "Este produto já tem uma forma de venda com esse nome.";
      nomes.add(n);
    }
    if (detalhe.length > 40) campos[k("detalhe")] = "O detalhe pode ter até 40 caracteres.";

    // O id só vale se for de uma forma deste produto, e uma vez só.
    const idEnviado = texto(f.id);
    const atual = idEnviado && !ids.has(idEnviado) ? atuais.find((a) => a.id === idEnviado) : undefined;
    if (atual) ids.add(atual.id);

    let preco: number | null = null;
    const sobConsulta = verdade(f.sobConsulta);
    if (!sobConsulta) {
      const c = lerReais(texto(f.preco));
      if (c === undefined || c > PRECO_MAX_CENTAVOS) campos[k("preco")] = MSG_PRECO;
      else preco = c;
    }

    let atacadoCentavos: number | null = null;
    let atacadoQtd: number | null = null;
    if (modo === "nao") {
      // r10: o modo "Não" ignora o que chegou e mantém o que está gravado.
      atacadoCentavos = atual?.atacadoCentavos ?? null;
      atacadoQtd = atual?.atacadoQtd ?? null;
    } else {
      if (modo === "valor") atacadoQtd = atual?.atacadoQtd ?? null; // fica guardada, não é usada
      const txtAtacado = sobConsulta ? "" : texto(f.atacado);
      if (txtAtacado) {
        const a = lerReais(txtAtacado);
        if (a === undefined || a > PRECO_MAX_CENTAVOS) campos[k("atacado")] = "Informe um preço de atacado válido, ex.: 2,00.";
        else if (preco !== null && a >= preco) campos[k("atacado")] = MSG_ATACADO_MAIOR;
        else atacadoCentavos = a;
        if (modo === "quantidade") {
          const q = texto(f.atacadoQtd);
          const n = /^\d+$/.test(q) ? Number(q) : NaN;
          if (!(n >= 2 && n <= 9999)) campos[k("atacadoQtd")] = "A quantidade para o atacado vai de 2 a 9.999.";
          else atacadoQtd = n;
        }
      } else if (modo === "quantidade") atacadoQtd = null;
    }

    formas.push({
      ...(atual ? { id: atual.id } : {}),
      nome,
      detalhe: detalhe || null,
      precoCentavos: preco,
      atacadoCentavos,
      atacadoQtd,
    });
  });

  if (Object.keys(campos).length) return falha(campos);
  return { formas, precoCentavos: formas[0].precoCentavos };
}

/** Formas já gravadas do produto, na ordem. Sempre filtra por tenant. */
export async function formasDoProduto(ex: Executor, tenantId: string, servicoId: string): Promise<FormaVenda[]> {
  return ex
    .select()
    .from(formasVenda)
    .where(and(eq(formasVenda.tenantId, tenantId), eq(formasVenda.servicoId, servicoId)))
    .orderBy(asc(formasVenda.ordem), asc(formasVenda.createdAt));
}

/**
 * Lê e valida as formas de um produto a partir da entrada do formulário (FormData como objeto).
 * Com o campo `formas` (JSON): valida a lista. Sem ele (formulário antigo): o preço do formulário
 * (`precoLegado`) vira o preço da forma principal; sem formas gravadas, cria a "Unidade".
 * `servicoId` null = produto novo. O `precoCentavos` do resultado é o que vai para `servicos.preco_centavos`.
 */
export async function prepararFormas(
  tenantId: string,
  servicoId: string | null,
  entrada: Record<string, FormDataEntryValue | null | undefined>,
  precoLegado: number | null,
): Promise<ResultadoFormas> {
  const [t] = await db.select({ modo: tenants.atacadoModo }).from(tenants).where(eq(tenants.id, tenantId));
  if (!t) return falha({ formas: "Cliente não encontrada." });
  const atuais = servicoId ? await formasDoProduto(db, tenantId, servicoId) : [];

  const bruto = entrada.formas;
  if (bruto === undefined || bruto === null || bruto === "") {
    if (atuais.length) {
      const formas = atuais.map<FormaGravar>((a, i) => ({
        id: a.id,
        nome: a.nome,
        detalhe: a.detalhe,
        precoCentavos: i === 0 ? precoLegado : a.precoCentavos,
        atacadoCentavos: a.atacadoCentavos,
        atacadoQtd: a.atacadoQtd,
      }));
      return { formas, precoCentavos: precoLegado };
    }
    return {
      formas: [{ nome: "Unidade", detalhe: null, precoCentavos: precoLegado, atacadoCentavos: null, atacadoQtd: null }],
      precoCentavos: precoLegado,
    };
  }

  let lista: unknown;
  try {
    lista = typeof bruto === "string" ? JSON.parse(bruto) : null;
  } catch {
    lista = null;
  }
  return validarFormas(t.modo, lista, atuais);
}

/** Troca as formas do produto pela lista nova, na ordem recebida. Chamar dentro da transação do salvamento. */
export async function gravarFormas(ex: Executor, tenantId: string, servicoId: string, formas: FormaGravar[]) {
  await ex.delete(formasVenda).where(and(eq(formasVenda.tenantId, tenantId), eq(formasVenda.servicoId, servicoId)));
  const gravadas = await ex
    .insert(formasVenda)
    .values(formas.map((f, ordem) => ({ ...f, tenantId, servicoId, ordem })))
    .returning({ id: formasVenda.id, ordem: formasVenda.ordem });
  // Ids na ordem enviada, para o formulário aprender os das formas novas.
  return gravadas.sort((a, b) => a.ordem - b.ordem).map((g) => g.id);
}

/**
 * Ao virar Produtos: cria a forma "Unidade" (com o preço atual) dos itens que ainda não têm forma e alinha o preço
 * da forma principal ao `servicos.preco_centavos` (o preço pode ter mudado enquanto a cliente era de Serviços).
 */
export async function criarUnidadeParaItensSemForma(ex: Executor, tenantId: string) {
  await ex.execute(sql`
    UPDATE formas_venda f
    SET preco_centavos = s.preco_centavos, updated_at = now(),
      atacado_centavos = CASE WHEN f.atacado_centavos >= s.preco_centavos THEN NULL ELSE f.atacado_centavos END
    FROM servicos s
    WHERE f.tenant_id = ${tenantId} AND s.tenant_id = f.tenant_id AND s.id = f.servico_id AND f.ordem = 0
      AND (f.preco_centavos IS DISTINCT FROM s.preco_centavos OR f.atacado_centavos >= s.preco_centavos)
  `);
  await ex.execute(sql`
    INSERT INTO formas_venda (tenant_id, servico_id, nome, preco_centavos, ordem)
    SELECT s.tenant_id, s.id, 'Unidade', s.preco_centavos, 0
    FROM servicos s
    WHERE s.tenant_id = ${tenantId}
      AND NOT EXISTS (SELECT 1 FROM formas_venda f WHERE f.tenant_id = s.tenant_id AND f.servico_id = s.id)
  `);
}

// ---------- Regras de venda ----------

export type ResultadoRegras = { ok: true } | { erro: string; campos?: Record<string, string> };

/** Modo de atacado, valor do atacado pelo pedido e pedido mínimo. Recusa clientes de Serviços. */
export async function salvarRegrasVenda(
  tenantId: string,
  entrada: Record<string, FormDataEntryValue | null | undefined>,
): Promise<ResultadoRegras> {
  const [t] = await db.select({ tipo: tenants.tipo }).from(tenants).where(eq(tenants.id, tenantId));
  if (!t) return { erro: "Cliente não encontrada." };
  if (t.tipo !== "produtos") return { erro: "Regras de venda só existem em catálogos de Produtos." };

  const txt = (k: string) => String(entrada[k] ?? "").trim();
  const modo = txt("atacadoModo");
  if (!(MODOS_ATACADO as readonly string[]).includes(modo)) {
    const m = "Escolha se você vende no atacado.";
    return { erro: m, campos: { atacadoModo: m } };
  }
  const faixa = "Informe um valor entre R$ 1,00 e R$ 99.999,99.";
  const campos: Record<string, string> = {};
  const set: Partial<typeof tenants.$inferInsert> = { atacadoModo: modo as AtacadoModo };

  // O valor só muda no modo "valor"; nos outros fica guardado (r10).
  if (modo === "valor") {
    if (!txt("atacadoValor")) campos.atacadoValor = MSG_ATACADO_SEM_VALOR;
    else {
      const v = lerReais(txt("atacadoValor"));
      if (v === undefined || v < 100 || v > PRECO_MAX_CENTAVOS) campos.atacadoValor = faixa;
      else set.atacadoValorCentavos = v;
    }
  }

  if (!txt("pedidoMinimo")) set.pedidoMinimoCentavos = null;
  else {
    const v = lerReais(txt("pedidoMinimo"));
    if (v === undefined || v < 100 || v > PRECO_MAX_CENTAVOS) campos.pedidoMinimo = faixa;
    else set.pedidoMinimoCentavos = v;
  }

  if (Object.keys(campos).length) return { erro: Object.values(campos)[0], campos };
  await db.update(tenants).set(set).where(and(eq(tenants.id, tenantId), eq(tenants.tipo, "produtos")));
  return { ok: true };
}
