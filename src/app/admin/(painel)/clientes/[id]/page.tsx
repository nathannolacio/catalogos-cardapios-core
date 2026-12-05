import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";

export default async function ClienteIndex({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  redirect(`/admin/clientes/${encodeURIComponent(id)}/catalogo`);
}
