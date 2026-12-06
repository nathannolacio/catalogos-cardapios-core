"use client";

import { useState, useTransition } from "react";
import { mudarPlanoCliente, mudarStatusCliente, type Resultado } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import type { Tenant } from "@/db/schema";
import { CONFIRMACAO } from "./textos-confirmacao";

type Pendente = { tipo: "plano"; plano: "start" | "pro" } | { tipo: "suspender" };

const BTN = "h-11 shrink-0 rounded-controle border border-borda-forte bg-superficie px-4 text-sm font-medium disabled:opacity-60";
const H3 = "m-0 text-[17px] font-semibold";

/** Cartões Plano e Status; suspender e trocar plano pedem confirmação (010 r27). */
export function PlanoStatus({
  id,
  nome,
  plano,
  status,
  planoAlteradoEm,
}: {
  id: string;
  nome: string;
  plano: Tenant["plano"];
  status: Tenant["status"];
  planoAlteradoEm: string | null;
}) {
  const [pendente, setPendente] = useState<Pendente | null>(null);
  const [ocupado, iniciar] = useTransition();
  const [estadoPlano, setEstadoPlano] = useState<Resultado>();
  const [estadoStatus, setEstadoStatus] = useState<Resultado>();

  const fd = (campos: Record<string, string>) => {
    const f = new FormData();
    f.set("id", id);
    for (const [k, v] of Object.entries(campos)) f.set(k, v);
    return f;
  };
  const mudarStatus = (status: "previa" | "ativo" | "suspenso") =>
    iniciar(async () => {
      setEstadoStatus(await mudarStatusCliente(fd({ status })));
      setPendente(null);
    });

  function confirmar() {
    if (!pendente) return;
    if (pendente.tipo === "suspender") return mudarStatus("suspenso");
    const { plano } = pendente;
    iniciar(async () => {
      setEstadoPlano(await mudarPlanoCliente(fd({ plano })));
      setPendente(null);
    });
  }

  const caixa = (ativo: boolean) => `rounded-principal border p-3 ${ativo ? "border-[1.5px] border-destaque" : "border-borda"}`;
  const conf = pendente?.tipo === "plano" ? CONFIRMACAO.plano(pendente.plano) : pendente ? CONFIRMACAO.suspender(nome) : null;

  return (
    <>
      <section className="cartao space-y-2.5">
        <h3 className={H3}>Plano</h3>
        <div role="radiogroup" aria-label="Plano" className="grid grid-cols-2 gap-1 rounded-principal bg-etiqueta p-1">
          {(["start", "pro"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={plano === p}
              disabled={ocupado}
              onClick={() => p !== plano && setPendente({ tipo: "plano", plano: p })}
              className={`h-10 rounded-[9px] border text-sm ${
                plano === p ? "border-borda-forte bg-superficie font-semibold shadow-sm" : "border-transparent font-medium text-texto-2"
              }`}
            >
              {p === "start" ? "Start · R$ 29,90" : "Pro · R$ 39,90"}
            </button>
          ))}
        </div>
        {planoAlteradoEm && <p className="text-[13px] text-texto-3">Plano alterado em {planoAlteradoEm}</p>}
        <Aviso estado={estadoPlano} okTexto="Plano alterado." />
      </section>

      <section className="cartao space-y-2.5">
        <h3 className={H3}>Status</h3>
        <div className={caixa(status === "previa")}>
          <p className="text-sm font-semibold">Prévia</p>
          {status === "previa" && <p className="mt-0.5 text-[13px] text-texto-2">Para passar a ativo, use “Publicar”.</p>}
          {status === "ativo" && (
            <button type="button" className={`${BTN} mt-2`} disabled={ocupado} onClick={() => mudarStatus("previa")}>
              Voltar para prévia
            </button>
          )}
        </div>
        <div className={caixa(status === "ativo")}>
          <p className="text-sm font-semibold">Ativo</p>
          {status === "suspenso" && (
            <button type="button" className={`${BTN} mt-2`} disabled={ocupado} onClick={() => mudarStatus("ativo")}>
              Reativar
            </button>
          )}
        </div>
        <div className={`flex items-center justify-between gap-3 ${caixa(status === "suspenso")}`}>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Suspensa</p>
            <p className="mt-0.5 text-[13px] text-texto-2">Site fora do ar e painel só para leitura.</p>
          </div>
          {status === "ativo" && (
            <button type="button" className={`${BTN} text-erro`} disabled={ocupado} onClick={() => setPendente({ tipo: "suspender" })}>
              Suspender
            </button>
          )}
        </div>
        <Aviso estado={estadoStatus} okTexto="Status alterado." />
      </section>

      {conf && (
        <FolhaConfirmacao
          {...conf}
          perigo={pendente?.tipo === "suspender"}
          ocupado={ocupado}
          onConfirmar={confirmar}
          onCancelar={() => setPendente(null)}
        />
      )}
    </>
  );
}
