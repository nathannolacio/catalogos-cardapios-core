"use client";

import { useActionState, useState } from "react";
import { linkDoConviteCliente, reenviarConviteCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";

export type AcessoInfo = {
  situacao: "sem_email" | "sem_acesso" | "convite_enviado" | "convite_expirado" | "falha_envio" | "ativo";
  email: string | null;
  conviteEnviadoEm: string | null;
  conviteValidoAte: string | null;
  termosAceitosEm: string | null;
  ultimoAcessoEm: string | null;
};

const TZ = "America/Sao_Paulo";
const dm = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" });
const dma = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
const dmahm = (iso: string) =>
  `${dma(iso)} ${new Date(iso).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })}`;

const BTN = "h-9 rounded-[10px] border border-stone-200 bg-white px-3 text-[13px] font-medium disabled:opacity-60";

export function PublicacaoCard({
  clienteId,
  status,
  acesso,
}: {
  clienteId: string;
  status: "previa" | "ativo" | "suspenso";
  acesso: AcessoInfo;
}) {
  const a = acesso;
  const emPrevia = status === "previa";
  return (
    <section className="cartao space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Publicação e acesso</h2>
          {emPrevia && (
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Publicar deixa o site visível no Google e manda o convite do painel
              {a.email ? (
                <>
                  {" "}para <strong className="font-semibold text-stone-900">{a.email}</strong>.
                </>
              ) : (
                "."
              )}
            </p>
          )}
        </div>
        {emPrevia && a.email && (
          <a
            href={`/admin/clientes/${clienteId}/publicar`}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[10px] bg-stone-900 px-4 text-sm font-semibold text-white"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            Publicar
          </a>
        )}
      </div>
      <Situacao clienteId={clienteId} a={a} emPrevia={emPrevia} />
    </section>
  );
}

function Ponto({ cor }: { cor: string }) {
  return <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${cor}`} />;
}

function Situacao({ clienteId, a, emPrevia }: { clienteId: string; a: AcessoInfo; emPrevia: boolean }) {
  switch (a.situacao) {
    case "sem_email":
      return (
        <div className="rounded-xl border border-stone-200 p-3.5">
          <p className="text-sm font-semibold">Sem e-mail cadastrado</p>
          <p className="mt-1 text-[13px] text-red-700">Cadastre o e-mail da cliente para enviar o convite.</p>
        </div>
      );
    case "sem_acesso":
      return (
        <div className="flex items-center gap-2.5 rounded-xl bg-stone-100 px-3.5 py-3">
          <Ponto cor="bg-zinc-400" />
          <p className="text-sm">
            <strong className="font-semibold">Sem acesso</strong>{" "}
            <span className="text-stone-600">· a cliente ainda não tem painel</span>
          </p>
        </div>
      );
    case "ativo":
      return (
        <div className="rounded-xl border border-stone-200 p-3.5">
          <p className="flex items-center gap-2.5 text-sm">
            <Ponto cor="bg-green-600" />
            <strong className="font-semibold">Acesso ativo</strong>
          </p>
          <p className="ml-[18px] mt-1.5 text-[13px] text-stone-600">
            {a.termosAceitosEm ? `Termos aceitos em ${dmahm(a.termosAceitosEm)}` : "Termos ainda não aceitos"}
            {" · "}
            {a.ultimoAcessoEm ? `último acesso em ${dm(a.ultimoAcessoEm)}` : "ainda não entrou"}
          </p>
        </div>
      );
    case "convite_enviado":
      return (
        <div className="space-y-2 rounded-xl border border-stone-200 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2.5 text-sm">
              <Ponto cor="bg-blue-600" />
              <span>
                <strong className="font-semibold">Convite enviado em {a.conviteEnviadoEm ? dm(a.conviteEnviadoEm) : "—"}</strong>{" "}
                <span className="text-stone-600">· vale até {a.conviteValidoAte ? dm(a.conviteValidoAte) : "—"}</span>
              </span>
            </p>
            <Botoes clienteId={clienteId} copiar />
          </div>
        </div>
      );
    case "convite_expirado":
      return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-3.5">
          <p className="flex items-center gap-2.5 text-sm">
            <Ponto cor="bg-amber-600" />
            <strong className="font-semibold">Convite expirado</strong>
          </p>
          <Botoes clienteId={clienteId} />
        </div>
      );
    case "falha_envio":
      return (
        <div className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2.5 text-sm text-red-900">
              <svg aria-hidden="true" className="text-erro" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16h.01" />
              </svg>
              Não foi possível enviar o e-mail.{emPrevia ? "" : " O site já foi publicado."}
            </p>
            <Botoes clienteId={clienteId} copiar />
          </div>
        </div>
      );
  }
}

function Botoes({ clienteId, copiar }: { clienteId: string; copiar?: boolean }) {
  const [estado, acao, pendente] = useActionState(reenviarConviteCliente, undefined);
  const [msg, setMsg] = useState<{ ok?: boolean; erro?: string } | undefined>();

  async function copiarLink() {
    const r = await linkDoConviteCliente(clienteId);
    if ("erro" in r) return setMsg({ erro: r.erro });
    try {
      await navigator.clipboard.writeText(r.link);
      setMsg({ ok: true });
    } catch {
      setMsg({ erro: "Não consegui copiar. Link: " + r.link });
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        {copiar && (
          <button type="button" className={BTN} onClick={copiarLink}>
            Copiar link do convite
          </button>
        )}
        <form action={acao}>
          <input type="hidden" name="id" value={clienteId} />
          <button className={BTN} disabled={pendente}>
            {pendente ? "Enviando..." : "Reenviar convite"}
          </button>
        </form>
      </div>
      <Aviso estado={msg ?? estado} okTexto={msg?.ok ? "Link copiado." : "Convite reenviado."} />
    </div>
  );
}
