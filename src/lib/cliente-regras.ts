/** Regras de decisão de acesso do painel da cliente (ADR-006). Função pura, sem `next/*`, testável. */

export const MSG_SUSPENSA = "Disponível quando o pagamento for regularizado.";

export type EntradaAcesso = {
  temSessao: boolean;
  role?: string | null;
  tenantId?: string | null;
  tenantStatus?: "previa" | "ativo" | "suspenso" | null;
  termosAceitos: boolean;
  escrita: boolean;
};

export type DecisaoAcesso =
  | { tipo: "redirecionar"; para: string }
  | { tipo: "erro"; mensagem: string }
  | { tipo: "ok"; somenteLeitura: boolean };

export function decidirAcesso(e: EntradaAcesso): DecisaoAcesso {
  if (!e.temSessao) return { tipo: "redirecionar", para: "/painel/entrar" };
  if (e.role === "admin") return { tipo: "redirecionar", para: "/admin" };
  if (e.role !== "cliente" || !e.tenantId || !e.tenantStatus) {
    return { tipo: "redirecionar", para: "/painel/indisponivel" };
  }
  if (e.tenantStatus === "previa") return { tipo: "redirecionar", para: "/painel/indisponivel" };
  if (!e.termosAceitos) return { tipo: "redirecionar", para: "/painel/termos" };
  const somenteLeitura = e.tenantStatus === "suspenso";
  if (e.escrita && somenteLeitura) return { tipo: "erro", mensagem: MSG_SUSPENSA };
  return { tipo: "ok", somenteLeitura };
}
