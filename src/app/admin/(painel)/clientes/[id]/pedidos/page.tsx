import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { solicitacoes } from "@/db/schema";
import { BadgeSolicitacao } from "@/components/badges";
import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { mudarStatusSolicitacao } from "@/app/admin/actions";
import { vocabulario } from "@/lib/vocabulario";

/** Adapta action que devolve Resultado para `<form action>` (a tela atual ignora o retorno). */
const sem = (fn: (fd: FormData) => Promise<unknown>) => async (fd: FormData) => {
  "use server";
  await fn(fd);
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const sols = await db
    .select()
    .from(solicitacoes)
    .where(and(eq(solicitacoes.tenantId, t.id)))
    .orderBy(desc(solicitacoes.createdAt))
    .limit(50);
  const v = vocabulario(t.tipo);

  return (
    <div className="space-y-6">
      <section className="cartao space-y-4">
        <h2 className="font-semibold">{v.Pedidos} recentes</h2>
        {sols.length === 0 ? (
          <p className="text-sm text-stone-500">{v.nenhumPedidoAinda}</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {sols.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    <span className="font-mono text-stone-500">#{s.codigo}</span> {s.nome}
                  </p>
                  <p className="text-xs text-stone-500">
                    {s.servicoNome ?? v.semPedidoItem} · {s.telefone} ·{" "}
                    {s.createdAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                    {" · "}
                    {s.aceiteOrigem === "lembrado" ? "Concordo lembrado" : "Concordo marcado"}
                  </p>
                  {s.observacao && <p className="mt-1 text-xs text-stone-600">“{s.observacao}”</p>}
                </div>
                <div className="flex items-center gap-2">
                  <BadgeSolicitacao status={s.status} />
                  <form action={sem(mudarStatusSolicitacao)} className="flex gap-1">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="tenantId" value={t.id} />
                    {s.status !== "confirmado" && (
                      <button name="status" value="confirmado" className="botao-sec">Confirmar</button>
                    )}
                    {s.status !== "nao_enviou" && (
                      <button name="status" value="nao_enviou" className="botao-sec">Não enviou</button>
                    )}
                    {s.status !== "pendente" && (
                      <button name="status" value="pendente" className="botao-sec">Pendente</button>
                    )}
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

    </div>
  );
}
