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
