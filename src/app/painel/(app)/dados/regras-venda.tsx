"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RegrasVendaCampo, type RegrasForm } from "@/components/painel/regras-venda-campo";
import { salvarRegrasVenda } from "../actions/dados";
import { RegrasPendentesContext } from "./dados-form";

/** 008: Regras de venda no fim de Dados do negócio (só Produtos); salva por conta própria. */
export function RegrasVenda({ inicial, somenteLeitura }: { inicial: RegrasForm; somenteLeitura: boolean }) {
  const router = useRouter();
  const [v, setV] = useState(inicial);
  const [base, setBase] = useState(inicial);
  const avisarPendente = useContext(RegrasPendentesContext);
  const pendente = JSON.stringify(v) !== JSON.stringify(base);
  useEffect(() => {
    avisarPendente(pendente);
  }, [pendente, avisarPendente]);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (salvando || somenteLeitura) return;
    setSalvando(true);
    setMsg(null);
    const fd = new FormData();
    fd.set("atacadoModo", v.modo);
    fd.set("atacadoValor", v.valor);
    fd.set("pedidoMinimo", v.minimo);
    try {
      const r = await salvarRegrasVenda(fd);
      if ("erro" in r) {
        setErros(r.campos ?? {});
        if (!r.campos || !Object.values(r.campos).some(Boolean)) setMsg({ ok: false, texto: r.erro });
        return;
      }
      setErros({});
      setBase(v);
      setMsg({ ok: true, texto: "Regras salvas. No site em até 1 minuto." });
      router.refresh();
    } catch {
      setMsg({ ok: false, texto: "Não foi possível salvar. Tente de novo." });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="flex flex-col gap-3"
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
          e.preventDefault();
          void salvar();
        }
      }}
    >
      <RegrasVendaCampo valor={v} onChange={(n) => { setV(n); setErros({}); }} erros={erros} desativado={somenteLeitura} />
      {msg && <p role={msg.ok ? "status" : "alert"} className={`m-0 text-sm ${msg.ok ? "text-[#15803D]" : "text-[#B91C1C]"}`}>{msg.texto}</p>}
      <button type="button" onClick={salvar} disabled={salvando || somenteLeitura} className="h-[46px] w-full rounded-xl border border-[#18181B] bg-white text-base font-semibold text-[#18181B] disabled:opacity-60">
        {salvando ? "Salvando…" : "Salvar regras de venda"}
      </button>
    </div>
  );
}
