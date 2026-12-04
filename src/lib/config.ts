/** Única leitura das variáveis de ambiente de e-mail e suporte. Nenhum valor real no código. */
export function baseUrl(): string | undefined {
  return process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.BETTER_AUTH_URL;
}

/** Lida a cada acesso (e não na importação), para os testes poderem trocar o ambiente. */
export const config = {
  get resendApiKey() {
    return process.env.RESEND_API_KEY || "";
  },
  get emailRemetente() {
    return process.env.EMAIL_REMETENTE || "";
  },
  get cronSecret() {
    return process.env.CRON_SECRET || "";
  },
  /** Modelo da URL do front da cliente, ex.: https://{slug}.exemplo.com. Vazio = link escondido. */
  get siteUrlModelo() {
    return process.env.SITE_URL_MODELO || "";
  },
  get urlPublica() {
    return baseUrl();
  },
  suporte: {
    get email() {
      return process.env.EMAIL_RESPOSTA || "";
    },
    get whatsapp() {
      return process.env.SUPORTE_WHATSAPP || "";
    },
  },
};

/** URL do site da cliente a partir do modelo; undefined se o modelo não estiver configurado. */
export function urlDoSite(slug: string): string | undefined {
  const modelo = config.siteUrlModelo.trim();
  if (!modelo) return undefined;
  return modelo.replaceAll("{slug}", encodeURIComponent(slug));
}

/** Link do WhatsApp do suporte (Nathan) com a mensagem; undefined sem `SUPORTE_WHATSAPP`. */
export function linkWhatsappSuporte(mensagem: string): string | undefined {
  const d = config.suporte.whatsapp.replace(/\D/g, "");
  if (!d) return undefined;
  return `https://wa.me/${d}?text=${encodeURIComponent(mensagem)}`;
}
