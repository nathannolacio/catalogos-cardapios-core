type Env = Record<string, string | undefined>;

/**
 * Endereços em que o login confia. No Preview o mesmo deploy abre por dois links:
 * o do deploy (VERCEL_URL) e o da branch (VERCEL_BRANCH_URL, "...-git-<branch>-...").
 * Sem os dois, o Better Auth recusa o login com "Invalid origin".
 */
export function origensConfiaveis(env: Env = process.env): string[] {
  const origens = new Set<string>();
  if (env.BETTER_AUTH_URL) origens.add(env.BETTER_AUTH_URL.replace(/\/$/, ""));
  if (env.VERCEL_ENV === "preview") {
    for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL]) {
      if (host) origens.add(`https://${host}`);
    }
  }
  return [...origens];
}
