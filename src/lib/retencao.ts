import { timingSafeEqual } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { enviosEmail, solicitacoes, tentativasLogin } from "@/db/schema";

/** Apaga pedidos com mais de 12 meses e registros de limite de uso com mais de 1 dia (ADR-007). */
export async function limparRetencao() {
  const pedidos = await db
    .delete(solicitacoes)
    .where(lt(solicitacoes.createdAt, sql`now() - interval '12 months'`))
    .returning({ id: solicitacoes.id });
  const tentativas = await db
    .delete(tentativasLogin)
    .where(lt(tentativasLogin.criadoEm, sql`now() - interval '1 day'`))
    .returning({ id: tentativasLogin.id });
  const envios = await db
    .delete(enviosEmail)
    .where(lt(enviosEmail.criadoEm, sql`now() - interval '1 day'`))
    .returning({ id: enviosEmail.id });
  return { apagadas: pedidos.length + tentativas.length + envios.length };
}

function igual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Valida o segredo e, se correto, executa a limpeza. Sem segredo configurado: 500; cabeçalho errado: 401. */
export async function executarCron(authorization: string | null) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo) return { status: 500, corpo: { erro: "CRON_SECRET não configurado" } };
  if (!authorization || !igual(authorization, `Bearer ${segredo}`)) {
    return { status: 401, corpo: { erro: "Não autorizado" } };
  }
  return { status: 200, corpo: await limparRetencao() };
}
