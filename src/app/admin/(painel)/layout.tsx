import { exigirAdmin } from "@/lib/admin";

/** Só confere o admin; cada área escolhe a própria casca (lista: CascaAdmin; cliente: CascaCliente). */
export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return children;
}
