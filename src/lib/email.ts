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

/** Envia por fetch na API do Resend. Sem chave, só registra no log. Nunca lança. */
export async function enviarEmail(e: EnvioEmail): Promise<ResultadoEnvio> {
  const chave = config.resendApiKey;
  if (!chave) {
    const link = e.texto.match(/https?:\/\/\S+/)?.[0] ?? "";
    console.info(`[email:${e.tipo}] para=${e.para} assunto="${e.assunto}" link=${link}`);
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
