"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { apagarAction, mudarStatusAction } from "../actions/solicitacoes";
import { MSG_SUSPENSA } from "@/lib/cliente-regras";
import { ROTULO_STATUS_SOLICITACAO } from "@/lib/formato";

type Status = keyof typeof ROTULO_STATUS_SOLICITACAO;
const ORDEM: Status[] = ["pendente", "confirmado", "nao_enviou"];

/** Situação (atualização otimista, volta e avisa se falhar) e "Apagar solicitação" com folha. */
export function AcoesDetalhe({ id, status, somenteLeitura, textos = { apagar: "Apagar solicitação", confirmar: "Apagar esta solicitação?", corpo: "Ela some da lista e das contagens. Não dá para desfazer." } }: { id: string; status: Status; somenteLeitura: boolean; textos?: { apagar: string; confirmar: string; corpo: string } }) {
  const router = useRouter();
  const [atual, setAtual] = useState<Status>(status);
  const [ultimoProp, setUltimoProp] = useState<Status>(status);
  const [toast, setToast] = useState<string | null>(null);
  const [folha, setFolha] = useState(false);
  const [apagando, iniciarApagar] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Se o servidor mandar outro valor (atualização de fundo), ele vale.
  if (status !== ultimoProp) {
    setUltimoProp(status);
    setAtual(status);
  }

  function avisar(msg: string) {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }

  async function mudar(novo: Status) {
    if (novo === atual || somenteLeitura) return;
    const anterior = atual;
    setAtual(novo);
    try {
      const r = await mudarStatusAction(id, novo);
      if (!r.ok) throw new Error(r.erro);
    } catch {
      setAtual(anterior);
      avisar("Não foi possível salvar. Tente de novo.");
    }
  }

  function apagar() {
    iniciarApagar(async () => {
      try {
        const r = await apagarAction(id);
        if (!r.ok) throw new Error(r.erro);
        router.push("/painel/solicitacoes");
      } catch {
        setFolha(false);
        avisar("Não foi possível apagar. Tente de novo.");
      }
    });
  }

  return (
    <>
      <section className="rounded-2xl border border-[#EBEBED] bg-white px-4 py-3.5 md:border-0 md:bg-transparent md:p-0">
        <p className="m-0 mb-2 text-sm font-medium">Situação</p>
        <div role="radiogroup" aria-label="Situação" className="grid grid-cols-3 gap-1 rounded-xl bg-[#F4F4F5] p-1 md:bg-[#EDEDEF]">
          {ORDEM.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={atual === s}
              disabled={somenteLeitura}
              onClick={() => mudar(s)}
              className={`h-[38px] rounded-[9px] border text-[13px] disabled:cursor-not-allowed ${atual === s ? "border-[#E4E4E7] bg-white font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.06)]" : "border-transparent font-medium text-[#52525B]"}`}
            >
              {ROTULO_STATUS_SOLICITACAO[s]}
            </button>
          ))}
        </div>
        {somenteLeitura && <p className="m-0 mt-2 text-xs text-[#71717A]">{MSG_SUSPENSA}</p>}
      </section>

      <button type="button" disabled={somenteLeitura} onClick={() => setFolha(true)} className="h-11 self-start border-0 bg-transparent px-1 text-sm font-medium text-[#B91C1C] disabled:opacity-50 max-md:self-stretch">
        {textos.apagar}
      </button>

      {folha && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 md:items-center" onClick={() => !apagando && setFolha(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="titulo-apagar" onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] rounded-t-2xl bg-white p-5 md:rounded-2xl">
            <p id="titulo-apagar" className="m-0 text-[17px] font-semibold">{textos.confirmar}</p>
            <p className="m-0 mt-1.5 text-sm leading-normal text-[#52525B]">{textos.corpo}</p>
            <div className="mt-5 flex flex-col gap-2">
              <button type="button" onClick={apagar} disabled={apagando} className="h-12 rounded-xl bg-[#B91C1C] text-[15px] font-semibold text-white disabled:opacity-60">{apagando ? "Apagando…" : "Apagar"}</button>
              <button type="button" onClick={() => setFolha(false)} disabled={apagando} className="h-12 rounded-xl border border-[#E4E4E7] text-[15px] font-medium">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-[92px] z-50 mx-auto max-w-[420px] rounded-xl bg-[#18181B] px-4 py-3 text-sm text-white md:bottom-6">{toast}</div>
      )}
    </>
  );
}
