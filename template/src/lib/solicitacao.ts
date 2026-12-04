/** Lógica pura da solicitação (sem React). As regras espelham a API do core (a API é a autoridade). */
import { soDigitos } from "./formato";

export const LIMITE_OBSERVACAO = 300;

export type CamposSolicitacao = "nome" | "telefone" | "observacao" | "concordo" | "servicoId";
export type ErrosSolicitacao = Partial<Record<CamposSolicitacao, string>>;

export const MSG = {
  nome: "Informe seu nome",
  telefone: "Informe o celular com DDD.",
  observacao: `Use até ${LIMITE_OBSERVACAO} caracteres.`,
  concordo: 'Marque "Concordo" para continuar.',
  servicoId: "Escolha um serviço",
  limite: "Muitas solicitações em pouco tempo. Tente de novo em alguns minutos.",
  falha: "Não foi possível enviar agora. Seus dados foram mantidos; tente de novo.",
  servicoIndisponivel: "Este serviço não está mais disponível.",
} as const;

export type DadosFormulario = {
  nome: string;
  telefone: string;
  observacao?: string | null;
  concordo: boolean;
  /** Aceite lembrado, já conferido com a versão do aviso (ver `aceiteValido`). */
  aceiteLembrado: boolean;
};

export function validar(d: DadosFormulario): { ok: boolean; erros: ErrosSolicitacao } {
  const erros: ErrosSolicitacao = {};
  const nome = (d.nome ?? "").trim();
  if (nome.length < 2 || nome.length > 80) erros.nome = MSG.nome;
  const dig = soDigitos(d.telefone ?? "").length;
  if (dig < 10 || dig > 13) erros.telefone = MSG.telefone;
  if ((d.observacao ?? "").trim().length > LIMITE_OBSERVACAO) erros.observacao = MSG.observacao;
  if (!d.aceiteLembrado && !d.concordo) erros.concordo = MSG.concordo;
  return { ok: Object.keys(erros).length === 0, erros };
}

/** Texto da regra 3 (sem formatação), com o nome do negócio. */
export function textoAviso(negocio: string): string {
  return `Seu nome e celular vão para ${negocio}, que é responsável por eles e só os usa para falar com você sobre este pedido. Também ficam salvos neste aparelho para o próximo pedido.`;
}

/** Hash simples (FNV-1a, 32 bits) do texto do aviso já com o nome. */
export function versaoAviso(negocio: string): string {
  let h = 0x811c9dc5;
  const t = textoAviso(negocio);
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

// ---- Memória no aparelho ----

export type ArmazenamentoLeve = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Lembrado = { nome: string; telefone: string; versaoAviso: string };

const chaveStorage = (slug: string) => `solicitacao:${slug}`;

function padrao(): ArmazenamentoLeve | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function lerLembrado(slug: string, storage: ArmazenamentoLeve | null = padrao()): Lembrado | null {
  try {
    const bruto = storage?.getItem(chaveStorage(slug));
    if (!bruto) return null;
    const o = JSON.parse(bruto) as Partial<Lembrado> | null;
    if (!o || typeof o.nome !== "string" || typeof o.telefone !== "string" || typeof o.versaoAviso !== "string") {
      return null;
    }
    return { nome: o.nome, telefone: o.telefone, versaoAviso: o.versaoAviso };
  } catch {
    return null;
  }
}

/** Só chamar depois do pedido criado. A observação nunca é salva. */
export function salvarLembrado(slug: string, l: Lembrado, storage: ArmazenamentoLeve | null = padrao()): void {
  try {
    storage?.setItem(
      chaveStorage(slug),
      JSON.stringify({ nome: l.nome, telefone: l.telefone, versaoAviso: l.versaoAviso }),
    );
  } catch {
    /* modo anônimo ou cota cheia: o fluxo segue sem lembrar */
  }
}

export function limparLembrado(slug: string, storage: ArmazenamentoLeve | null = padrao()): void {
  try {
    storage?.removeItem(chaveStorage(slug));
  } catch {
    /* ignorado */
  }
}

/** O aceite lembrado só vale se a versão do aviso atual (texto + nome do negócio) for a mesma. */
export function aceiteValido(l: Lembrado | null, negocio: string): boolean {
  return !!l && l.versaoAviso === versaoAviso(negocio);
}

// ---- Envio ----

export type PayloadSolicitacao = {
  /** Slug do cliente; se omitido, usa NEXT_PUBLIC_CLIENTE. */
  cliente?: string;
  servicoId: string;
  nome: string;
  telefone: string;
  observacao?: string | null;
  aceite: "marcado" | "lembrado";
  /** UUID gerado ao abrir o formulário (idempotência). */
  chave: string;
  /** Campo isca (anti-bot): deve ir vazio. */
  site?: string;
};

export type ResultadoEnvio =
  | { tipo: "criada"; codigo: string; servico: string | null; whatsapp: { texto: string; url: string | null } }
  | { tipo: "suspenso" }
  | { tipo: "servico_indisponivel" }
  | { tipo: "limite"; mensagem: string }
  | { tipo: "validacao"; campos: CamposSolicitacao[]; mensagem: string }
  | { tipo: "falha"; mensagem: string };

type FetchLike = (input: string, init?: RequestInit) => Promise<Pick<Response, "status" | "text">>;

const CAMPOS: CamposSolicitacao[] = ["nome", "telefone", "observacao", "concordo", "servicoId"];

export async function enviarSolicitacao(
  payload: PayloadSolicitacao,
  fetcher: FetchLike = (u, i) => fetch(u, i),
): Promise<ResultadoEnvio> {
  const falha: ResultadoEnvio = { tipo: "falha", mensagem: MSG.falha };
  try {
    const base = (process.env.NEXT_PUBLIC_CORE_API_URL ?? "").replace(/\/$/, "");
    const cliente = payload.cliente ?? process.env.NEXT_PUBLIC_CLIENTE ?? "";
    const res = await fetcher(`${base}/api/solicitacoes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente,
        servicoId: payload.servicoId,
        nome: payload.nome,
        telefone: payload.telefone,
        observacao: payload.observacao ?? "",
        concordo: true,
        aceite: payload.aceite,
        chave: payload.chave,
        site: payload.site ?? "",
      }),
    });
    const texto = await res.text();
    let corpo: Record<string, unknown> | null = null;
    try {
      const j = JSON.parse(texto);
      corpo = j && typeof j === "object" ? (j as Record<string, unknown>) : null;
    } catch {
      corpo = null;
    }
    if (res.status === 200 || res.status === 201) {
      const w = corpo?.whatsapp as { texto?: unknown; url?: unknown } | undefined;
      if (corpo && typeof corpo.codigo === "string" && w && typeof w.texto === "string") {
        return {
          tipo: "criada",
          codigo: corpo.codigo,
          servico: typeof corpo.servico === "string" ? corpo.servico : null,
          whatsapp: { texto: w.texto, url: typeof w.url === "string" ? w.url : null },
        };
      }
      return falha;
    }
    if (res.status >= 500 || !corpo) return falha;
    const motivo = corpo.motivo;
    const msg = typeof corpo.erro === "string" ? corpo.erro : "";
    if (motivo === "suspenso") return { tipo: "suspenso" };
    if (motivo === "servico_indisponivel") return { tipo: "servico_indisponivel" };
    if (motivo === "limite") return { tipo: "limite", mensagem: MSG.limite };
    if (motivo === "validacao") {
      const campos = (Array.isArray(corpo.campos) ? corpo.campos : []).filter((c): c is CamposSolicitacao =>
        CAMPOS.includes(c as CamposSolicitacao),
      );
      return { tipo: "validacao", campos, mensagem: msg };
    }
    return falha;
  } catch {
    return falha;
  }
}

/** "5511999999999" → "+55 (11) 99999-9999". Fora do padrão volta como veio. */
export function formatarNumero(whatsapp: string): string {
  const d = soDigitos(whatsapp);
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) {
    const n = d.slice(2);
    const resto = n.length === 11 ? `${n.slice(2, 7)}-${n.slice(7)}` : `${n.slice(2, 6)}-${n.slice(6)}`;
    return `+55 (${n.slice(0, 2)}) ${resto}`;
  }
  return whatsapp;
}
