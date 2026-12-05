import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { situacaoDoAcesso } from "@/lib/acesso";
import { excluirCliente, mudarPlanoCliente, mudarStatusCliente } from "@/app/admin/actions";
import { vocabulario } from "@/lib/vocabulario";
import { PublicacaoCard } from "../publicacao-card";
import { TipoForm } from "../tipo-form";

/** Adapta action que devolve Resultado para `<form action>` (a tela atual ignora o retorno). */
const sem = (fn: (fd: FormData) => Promise<unknown>) => async (fd: FormData) => {
  "use server";
  await fn(fd);
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const acesso = await situacaoDoAcesso(t);
  const v = vocabulario(t.tipo);

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <PublicacaoCard
          clienteId={t.id}
          status={t.status}
          acesso={{
            ...acesso,
            conviteEnviadoEm: acesso.conviteEnviadoEm?.toISOString() ?? null,
            conviteValidoAte: acesso.conviteValidoAte?.toISOString() ?? null,
            termosAceitosEm: acesso.termosAceitosEm?.toISOString() ?? null,
            ultimoAcessoEm: acesso.ultimoAcessoEm?.toISOString() ?? null,
          }}
        />
        <section className="cartao space-y-4">
          <h2 className="text-lg font-semibold">Plano e status</h2>
          <div>
            <p className="mb-2 text-sm font-medium">Tipo do catálogo</p>
            <TipoForm id={t.id} tipo={t.tipo} status={t.status} />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Plano</p>
            <form action={sem(mudarPlanoCliente)} className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
              <input type="hidden" name="id" value={t.id} />
              {(["start", "pro"] as const).map((p) => (
                <button
                  key={p}
                  name="plano"
                  value={p}
                  role="radio"
                  aria-checked={t.plano === p}
                  className={`h-10 rounded-[9px] border text-sm ${
                    t.plano === p
                      ? "border-stone-200 bg-white font-semibold shadow-sm"
                      : "border-transparent font-medium text-stone-600"
                  }`}
                >
                  {p === "start" ? "Start · R$ 29,90" : "Pro · R$ 39,90"}
                </button>
              ))}
            </form>
            {t.planoAlteradoEm && (
              <p className="mt-2 text-[13px] text-stone-500">
                Plano alterado em {t.planoAlteradoEm.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}
              </p>
            )}
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Status</p>
            <div className="space-y-2">
              <div className={`rounded-xl border p-3 ${t.status === "previa" ? "border-stone-900" : "border-stone-200"}`}>
                <p className="text-sm font-semibold">Prévia</p>
                {t.status === "previa" && (
                  <p className="mt-0.5 text-[13px] text-stone-600">Para passar a ativo, use “Publicar”.</p>
                )}
                {t.status === "ativo" && (
                  <form action={sem(mudarStatusCliente)} className="mt-2">
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="previa" className="botao-sec">Voltar para prévia</button>
                  </form>
                )}
              </div>
              <div className={`rounded-xl border p-3 ${t.status === "ativo" ? "border-stone-900" : "border-stone-200"}`}>
                <p className="text-sm font-semibold">Ativo</p>
                {t.status === "suspenso" && (
                  <form action={sem(mudarStatusCliente)} className="mt-2">
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="ativo" className="botao-sec">Reativar</button>
                  </form>
                )}
              </div>
              <div
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                  t.status === "suspenso" ? "border-stone-900" : "border-stone-200"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">Suspensa</p>
                  <p className="mt-0.5 text-[13px] text-stone-600">Site fora do ar e painel só para leitura.</p>
                </div>
                {t.status === "ativo" && (
                  <form action={sem(mudarStatusCliente)}>
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="suspenso" className="botao-sec text-red-700">Suspender</button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>


      <section className="cartao space-y-3 border-red-200">
        <h2 className="font-semibold text-red-800">Excluir cliente</h2>
        <p className="text-sm text-stone-600">
          Apaga a cliente, categorias, {v.itens}, fotos e {v.pedidos}. Não tem volta. Para confirmar, digite{" "}
          <span className="font-mono">{t.nome}</span>.
        </p>
        <form action={excluirCliente} className="flex gap-2">
          <input type="hidden" name="id" value={t.id} />
          <input name="confirmacao" className="campo max-w-xs" placeholder={t.nome} autoComplete="off" />
          <button className="botao-perigo">Excluir</button>
        </form>
      </section>
    </div>
  );
}
