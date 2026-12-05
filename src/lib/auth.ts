import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { config } from "@/lib/config";
import { origensConfiaveis } from "@/lib/origens";
import { enviarEmail } from "@/lib/email";
import { redefinirSenha } from "@/lib/emails";
import {
  MENSAGEM_MUITAS_TENTATIVAS,
  REDEFINIR_JANELA_MS,
  apagarOutrosTokensDeRedefinicao,
  apagarToken,
  contarEnvios,
  contarFalhasDeLogin,
  gravarUltimoAcesso,
  loginBloqueado,
  redefinicaoBloqueada,
  registrarEnvio,
  registrarFalhaDeLogin,
  temContaCredential,
} from "@/lib/limites";

/**
 * Produção usa BETTER_AUTH_URL. Nos deploys de Preview a URL muda a cada deploy,
 * então caímos no VERCEL_URL que a própria Vercel injeta.
 */
const baseURL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.BETTER_AUTH_URL;

export const auth = betterAuth({
  baseURL,
  trustedOrigins: origensConfiaveis(),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    // Ninguém se cadastra sozinho: contas são criadas pelo script (admin)
    // e, na fase 2, pelo painel (clientes).
    disableSignUp: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      // Borda: 3 envios na última hora para o e-mail (vale para convite e redefinição);
      // bloqueado não envia (a resposta da API é igual).
      if (redefinicaoBloqueada(await contarEnvios(user.email, "redefinir", REDEFINIR_JANELA_MS))) {
        await apagarToken(token);
        return;
      }
      // Convite ainda não aceito: manda convite novo em vez do link de redefinição.
      if (!(await temContaCredential(user.id))) {
        const { enviarConvitePorRecuperacao } = await import("@/lib/acesso");
        await enviarConvitePorRecuperacao(user.id);
        await registrarEnvio(user.email, "redefinir");
        return;
      }
      // Pedir de novo invalida os pedidos anteriores.
      await apagarOutrosTokensDeRedefinicao(user.id, token);
      const link = `${config.urlPublica}/painel/redefinir?token=${encodeURIComponent(token)}`;
      const modelo = redefinirSenha({ link });
      await enviarEmail({ para: user.email, ...modelo, tipo: "redefinir" });
      await registrarEnvio(user.email, "redefinir");
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;
      const email = (ctx.body as { email?: unknown } | undefined)?.email;
      if (typeof email !== "string") return;
      if (loginBloqueado(await contarFalhasDeLogin(email))) {
        throw new APIError("TOO_MANY_REQUESTS", { message: MENSAGEM_MUITAS_TENTATIVAS });
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;
      const email = (ctx.body as { email?: unknown } | undefined)?.email;
      if (typeof email !== "string") return;
      const retorno = ctx.context.returned;
      // Só conta erro de credencial, não o próprio 429.
      if (isAPIError(retorno) && retorno.statusCode !== 429) await registrarFalhaDeLogin(email);
    }),
  },
  databaseHooks: {
    session: {
      create: {
        after: async (sessao) => {
          await gravarUltimoAcesso(sessao.userId);
        },
      },
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "cliente", input: false },
      tenantId: { type: "string", required: false, input: false },
      termosAceitosEm: { type: "date", required: false, input: false },
      ultimoAcessoEm: { type: "date", required: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 dias
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
