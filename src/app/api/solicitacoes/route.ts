import { buscarTenant } from "@/lib/tenant";
import { json, erro, preflight } from "@/lib/http";
import {
  solicitacaoInput,
  criarSolicitacao,
  excedeuLimite,
  buscarPorChave,
  hashIp,
  ipDaRequisicao,
  mensagemWhatsapp,
  gerarCodigo,
} from "@/lib/solicitacao";

export const OPTIONS = preflight;

/**
 * POST /api/solicitacoes
 * Body: { cliente, servicoId, nome, telefone, observacao?, concordo: true, aceite?, chave?, site? }
 * Resposta 201 (200 se a chave já foi usada):  { codigo, servico, whatsapp: { texto, url } }
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return erro(400, "JSON inválido");
  }

  const parsed = solicitacaoInput.safeParse(body);
  if (!parsed.success) {
    return erro(422, parsed.error.issues[0]?.message ?? "Dados inválidos", {
      motivo: "validacao",
      campos: parsed.error.issues.map((i) => i.path.join(".")),
    });
  }
  const input = parsed.data;

  const t = await buscarTenant(input.cliente);
  if (!t) return erro(404, "Cliente não encontrada", { motivo: "nao_encontrado" });
  if (t.status === "suspenso") {
    return erro(403, "Este catálogo está temporariamente indisponível.", { motivo: "suspenso" });
  }
  if (!t.whatsapp) {
    return erro(409, "Este catálogo não está recebendo solicitações no momento.", { motivo: "sem_whatsapp" });
  }

  // Bot preencheu o campo isca: responde como sucesso, mas não grava nada.
  if (input.site) {
    const codigo = gerarCodigo();
    return json(
      { codigo, servico: null, whatsapp: mensagemWhatsapp(t, codigo, input.nome, null, input.observacao) },
      { status: 201 },
    );
  }

  const corpo = (c: { codigo: string; servicoNome: string | null; nome: string; observacao: string | null }) => ({
    codigo: c.codigo,
    servico: c.servicoNome,
    whatsapp: mensagemWhatsapp(t, c.codigo, c.nome, c.servicoNome, c.observacao),
  });

  // Toque repetido: devolve o pedido já criado, antes do limite.
  if (input.chave) {
    const ja = await buscarPorChave(t.id, input.chave);
    if (ja) return json(corpo(ja), { status: 200 });
  }

  const ipHash = hashIp(ipDaRequisicao(req));
  if (await excedeuLimite(t.id, ipHash)) {
    return erro(429, "Muitas solicitações em pouco tempo. Tente de novo em alguns minutos.", { motivo: "limite" });
  }

  const r = await criarSolicitacao(t, input, ipHash);
  if ("erro" in r) return erro(409, r.erro, { motivo: r.motivo });

  return json(corpo(r), { status: r.repetido ? 200 : 201 });
}
