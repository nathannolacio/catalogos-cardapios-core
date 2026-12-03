import { redirect } from "next/navigation";
import { existeAdmin } from "./actions";
import { PrimeiroAdminForm } from "./form";

export const dynamic = "force-dynamic";

export default async function PrimeiroAcessoPage() {
  if (await existeAdmin()) redirect("/admin/login");
  if (!process.env.ADMIN_SETUP_TOKEN || process.env.ADMIN_SETUP_TOKEN.length < 16) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="cartao max-w-sm text-sm">
          Primeiro acesso desativado: configure a variável <code>ADMIN_SETUP_TOKEN</code> (16+ caracteres) na Vercel e
          faça o redeploy.
        </p>
      </main>
    );
  }
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <PrimeiroAdminForm />
    </main>
  );
}
