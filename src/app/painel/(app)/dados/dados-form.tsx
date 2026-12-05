"use client";

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import { MSG_SUSPENSA } from "@/lib/cliente-regras";
import { salvarDados } from "../actions/dados";

type Dados = { nome: string; whatsapp: string; instagram: string; endereco: string; mapsUrl: string; horario: string };

const ERRO_GERAL = "Não foi possível salvar. Tente de novo.";
const CAMPOS: { k: keyof Dados; rotulo: string; opcional?: boolean; ph?: string; tipo?: string; modo?: "tel" | "url"; max: number }[] = [
  { k: "nome", rotulo: "Nome do negócio", max: 80 },
  { k: "whatsapp", rotulo: "WhatsApp", tipo: "tel", modo: "tel", ph: "(11) 98888-7777", max: 30 },
  { k: "instagram", rotulo: "Instagram", opcional: true, ph: "@seuperfil", max: 100 },
  { k: "endereco", rotulo: "Endereço", opcional: true, max: 200 },
  { k: "mapsUrl", rotulo: "Link do mapa", opcional: true, ph: "Cole o link do Google Maps", modo: "url", max: 500 },
  { k: "horario", rotulo: "Horário", opcional: true, max: 200 },
];

/** Regras de venda (salvam à parte) avisam aqui quando têm edição pendente, para valer o aviso de sair sem salvar. */
export const RegrasPendentesContext = createContext<(pendente: boolean) => void>(() => {});

export function DadosForm({
  dados,
  fixos,
  suporte,
  somenteLeitura,
  regras,
  textos = {
    ajudaWhatsapp: "É para este número que chegam os pedidos pelo botão Solicitar.",
    avisoSemWhatsapp: "Sem WhatsApp, o botão Solicitar some do seu site.",
  },
}: {
  dados: Dados;
  fixos: [string, string][];
  suporte: string;
  somenteLeitura: boolean;
  /** 008: seção Regras de venda (só Produtos), com salvar próprio. */
  regras?: React.ReactNode;
  /** 007: textos conforme o tipo do catálogo. */
  textos?: { ajudaWhatsapp: string; avisoSemWhatsapp: string };
}) {
  const router = useRouter();
  const inicial = useMemo(() => dados, [dados]);
  const [v, setV] = useState<Dados>(inicial);
  const [base, setBase] = useState<Dados>(inicial);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState("");
  const [folha, setFolha] = useState<null | { tipo: "whatsapp" } | { tipo: "sair"; destino: string }>(null);

  const [regrasPendentes, setRegrasPendentes] = useState(false);
  const sujo = JSON.stringify(v) !== JSON.stringify(base) || regrasPendentes;
  const sujoRef = useRef(sujo);
  useEffect(() => {
    sujoRef.current = sujo;
  }, [sujo]);

  useEffect(() => {
    const antes = (e: BeforeUnloadEvent) => {
      if (sujoRef.current) e.preventDefault();
    };
    const clique = (e: MouseEvent) => {
      if (!sujoRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      e.preventDefault();
      e.stopPropagation();
      setFolha({ tipo: "sair", destino: a.pathname + a.search });
    };
    window.addEventListener("beforeunload", antes);
    document.addEventListener("click", clique, true);
    return () => {
      window.removeEventListener("beforeunload", antes);
      document.removeEventListener("click", clique, true);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const fecharFolha = useCallback(() => setFolha(null), []);

  function mudar(k: keyof Dados, valor: string) {
    setV((a) => ({ ...a, [k]: valor }));
    setErros((e) => (e[k] ? { ...e, [k]: "" } : e));
  }

  async function gravar() {
    setFolha(null);
    setSalvando(true);
    setErroGeral("");
    const fd = new FormData();
    for (const c of CAMPOS) fd.set(c.k, v[c.k]);
    try {
      const r = await salvarDados(fd);
      if ("erro" in r) {
        setErros(r.campos ?? {});
        if (!r.campos || !Object.values(r.campos).some(Boolean)) setErroGeral(r.erro);
        return;
      }
      setErros({});
      setBase(v);
      setToast("Salvo. No site em até 1 minuto.");
      router.refresh();
    } catch {
      setErroGeral(ERRO_GERAL);
    } finally {
      setSalvando(false);
    }
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (salvando || somenteLeitura) return;
    // Apagar o WhatsApp que existia pede confirmação (o botão Solicitar some do site).
    if (!v.whatsapp.trim() && base.whatsapp.trim()) {
      setFolha({ tipo: "whatsapp" });
      return;
    }
    void gravar();
  }

  return (
    <form onSubmit={enviar} noValidate className="mx-auto w-full max-w-[640px] pb-24">
      <h1 className="m-0 px-1 text-2xl font-bold tracking-tight">Dados do negócio</h1>

      {somenteLeitura && (
        <p className="m-0 mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-sm text-[#92400E]">{MSG_SUSPENSA}</p>
      )}

      <div className="mt-3 flex flex-col gap-3">
        <section className="flex flex-col gap-3.5 rounded-2xl border border-[#EBEBED] bg-white p-4">
          {CAMPOS.map((c) => (
            <div key={c.k} className="flex flex-col gap-1.5">
              <label htmlFor={`d-${c.k}`} className="text-sm font-medium">
                {c.rotulo}
                {c.opcional && <span className="font-normal text-[#71717A]"> (opcional)</span>}
              </label>
              <input
                id={`d-${c.k}`}
                type="text"
                inputMode={c.modo}
                value={v[c.k]}
                maxLength={c.max}
                placeholder={c.ph}
                autoComplete="off"
                disabled={somenteLeitura}
                aria-invalid={!!erros[c.k]}
                aria-describedby={erros[c.k] ? `e-${c.k}` : undefined}
                onChange={(e) => mudar(c.k, e.target.value)}
                className={`h-[46px] w-full rounded-[10px] border bg-white px-3.5 text-base text-[#18181B] outline-none focus:border-[#18181B] disabled:opacity-60 ${erros[c.k] ? "border-[#DC2626]" : "border-[#E4E4E7]"}`}
              />
              {erros[c.k] && <p id={`e-${c.k}`} role="alert" className="m-0 text-[13px] text-[#B91C1C]">{erros[c.k]}</p>}
              {c.k === "whatsapp" && !erros.whatsapp && <p className="m-0 text-[13px] text-[#71717A]">{textos.ajudaWhatsapp}</p>}
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-[#EBEBED] bg-white px-4 py-1">
          <dl className="m-0">
            {fixos.map(([rotulo, valor]) => (
              <div key={rotulo} className="flex justify-between gap-3 border-b border-[#F0F0F1] py-[13px]">
                <dt className="text-sm text-[#52525B]">{rotulo}</dt>
                <dd className="m-0 break-all text-right text-sm font-medium">{valor}</dd>
              </div>
            ))}
          </dl>
          <p className="m-0 py-3.5 text-[13px] text-[#71717A]">Para mudar, fale com o suporte{suporte ? `: ${suporte}` : "."}</p>
        </section>

        <RegrasPendentesContext.Provider value={setRegrasPendentes}>{regras}</RegrasPendentesContext.Provider>

        {erroGeral && <p role="alert" className="m-0 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#B91C1C]">{erroGeral}</p>}
      </div>

      <div className="fixed inset-x-0 bottom-[76px] z-40 border-t border-[#EBEBED] bg-white px-4 py-3 md:bottom-0 md:left-[248px] md:pb-4">
        <div className="mx-auto max-w-[640px]">
          <button type="submit" disabled={salvando || somenteLeitura} className="h-[50px] w-full rounded-xl border-0 bg-[#18181B] text-base font-semibold text-white disabled:opacity-60">
            {salvando ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-[158px] z-[60] mx-auto flex max-w-[420px] items-center justify-center gap-2.5 rounded-xl bg-[#18181B] px-3.5 py-3 text-sm text-white shadow-lg md:bottom-24 md:left-[calc(248px+1rem)]">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
          {toast}
        </div>
      )}

      {folha?.tipo === "whatsapp" && (
        <FolhaConfirmacao
          titulo="Apagar o WhatsApp?"
          texto={textos.avisoSemWhatsapp}
          confirmar="Apagar e salvar"
          onConfirmar={gravar}
          onCancelar={fecharFolha}
        />
      )}
      {folha?.tipo === "sair" && (
        <FolhaConfirmacao
          titulo="Sair sem salvar?"
          texto="Você fez alterações que ainda não foram salvas. Se sair agora, elas serão perdidas."
          confirmar="Sair sem salvar"
          cancelar="Continuar editando"
          onConfirmar={() => {
            sujoRef.current = false;
            const d = folha.destino;
            setFolha(null);
            router.push(d);
          }}
          onCancelar={fecharFolha}
        />
      )}
    </form>
  );
}
