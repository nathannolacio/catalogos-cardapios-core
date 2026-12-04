import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Garante que quem chama é admin. Usar em toda página e server action do painel admin. */
export async function exigirAdmin() {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) redirect("/admin/login");
  const role = (s.user as { role?: string }).role;
  if (role === "cliente") redirect("/painel");
  if (role !== "admin") redirect("/admin/login?erro=sem-permissao");
  return s;
}
