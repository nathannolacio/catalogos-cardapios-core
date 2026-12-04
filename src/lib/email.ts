import { config } from "@/lib/config";

export type TipoEmail = "convite" | "redefinir" | "troca_email";

export type EnvioEmail = {
  para: string;
  assunto: string;
  html: string;
  texto: string;
  tipo: TipoEmail;
};

export type ResultadoEnvio = { ok: true; modo: "log" | "resend" } | { ok: false };

/**
 * Envia por fetch na API do Resend. Nunca lança.
 * Sem chave: em produção falha de forma explícita (`ok: false`); fora dela só registra no log
 * que a mensagem seria enviada. O log nunca traz o link nem o corpo (têm token).
 */
export async function enviarEmail(e: EnvioEmail): Promise<ResultadoEnvio> {
  const chave = config.resendApiKey;
  if (!chave) {
    if (process.env.NODE_ENV === "production") {
      console.error(`[email:${e.tipo}] RESEND_API_KEY ausente em produção: e-mail não enviado`);
      return { ok: false };
    }
    const dominio = e.para.split("@")[1] ?? "?";
    console.info(`[email:${e.tipo}] sem RESEND_API_KEY: seria enviado para @${dominio}`);
    return { ok: true, modo: "log" };
  }
  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.emailRemetente,
        to: [e.para],
        reply_to: config.suporte.email || undefined,
        subject: e.assunto,
        html: e.html,
        text: e.texto,
      }),
    });
    if (!resposta.ok) {
      console.error(`[email:${e.tipo}] Resend respondeu ${resposta.status}`);
      return { ok: false };
    }
    return { ok: true, modo: "resend" };
  } catch (erro) {
    console.error(`[email:${e.tipo}] falha de rede`, erro instanceof Error ? erro.message : erro);
    return { ok: false };
  }
}
