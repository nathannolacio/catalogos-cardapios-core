import { exigirAdmin } from "@/lib/admin";
import { CascaAdmin } from "@/components/admin/casca-admin";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const s = await exigirAdmin();
  return <CascaAdmin email={s.user.email}>{children}</CascaAdmin>;
}
