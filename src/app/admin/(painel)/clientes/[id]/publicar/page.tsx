import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tenants } from "@/db/schema";
import { vocabulario } from "@/lib/vocabulario";
import { exigirAdmin } from "@/lib/admin";
import { resumoPublicacao } from "@/lib/acesso";
import { ConfirmarPublicacaoForm } from "../confirmar-form";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function Item({ rotulo, n }: { rotulo: string; n: number }) {
  return (
    <div className="rounded-xl border border-stone-200 p-3.5">
      <p className="text-[13px] text-stone-600">{rotulo}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{n}</p>
    </div>
  );
}

export default async function PublicarPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const [t] = await db.select().from(tenants).where(eq(tenants.id, id));
  if (!t) notFound();
  const voltar = `/admin/clientes/${id}/publicacao`;
  const r = await resumoPublicacao(id);
  const v = vocabulario(t.tipo);
  if (t.status !== "previa" || !r || !r.email) redirect(voltar);

  return (
    <div className="mx-auto max-w-[520px] rounded-[20px] bg-white p-7 shadow-lg">
      <h1 className="text-xl font-semibold">Publicar o {t.nome}?</h1>
      <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
        Confira o que ainda está cadastrado antes de liberar para a cliente.
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <Item rotulo={v.Itens} n={r.servicos} />
        <Item rotulo="Categorias" n={r.categorias} />
        <Item rotulo="Pedidos da prévia" n={r.pedidos} />
      </div>
      <div className="mt-3.5 flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
        <p className="text-sm leading-snug text-amber-900">
          Confira se os exemplos foram apagados. {v.Itens} e categorias continuam como estão.
        </p>
      </div>
      <p className="mb-2 mt-5 text-sm font-semibold">Ao publicar:</p>
      <ul className="space-y-2 text-sm leading-snug text-stone-700">
        <li>• {r.pedidos === 1 ? "o 1 pedido feito" : `os ${r.pedidos} pedidos feitos`} na prévia {r.pedidos === 1 ? "é apagado" : "são apagados"};</li>
        <li>• o site passa a aparecer no Google;</li>
        <li>
          • o convite do painel vai para <strong className="font-semibold text-stone-900">{r.email}</strong>.
        </li>
      </ul>
      <ConfirmarPublicacaoForm id={id} voltar={voltar} />
    </div>
  );
}
