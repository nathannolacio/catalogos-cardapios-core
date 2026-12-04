"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { ServicoPublico } from "@/lib/tipos";
import { formatarDuracao, formatarPreco, formatarTelefone } from "@/lib/formato";
import {
  LIMITE_OBSERVACAO,
  MSG,
  aceiteValido,
  enviarSolicitacao,
  lerLembrado,
  limparLembrado,
  salvarLembrado,
  textoAviso,
  validar,
  versaoAviso,
  type CamposSolicitacao,
  type ErrosSolicitacao,
} from "@/lib/solicitacao";
import { IconeWhatsapp } from "@/components/vitrine/Contato";
import type { Criada } from "./SolicitacaoCriada";

type Props = {
  servico: ServicoPublico;
  slug: string;
  negocio: string;
  onFechar: () => void;
  onCriada: (c: Criada) => void;
  onSuspenso: () => void;
  onServicoIndisponivel: () => void;
};

const campoBase =
  "w-full min-w-0 rounded-controle border bg-superficie px-3.5 text-base text-texto shadow-controle outline-none placeholder:text-placeholder md:px-3 md:text-[15px]";
const campoOk = "border-borda-forte focus:border-foco focus:ring-3 focus:ring-destaque/10";
const campoErro = "border-erro-borda ring-3 ring-erro-borda/12";

function Campo({
  id,
  rotulo,
  erro,
  extra,
  children,
}: {
  id: string;
  rotulo: ReactNode;
  erro?: string;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium">
          {rotulo}
        </label>
        {extra}
      </div>
      {children}
      {erro && (
        <p id={`${id}-erro`} className="flex items-center gap-1.5 text-[13px] text-erro">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16h.01" />
          </svg>
          {erro}
        </p>
      )}
    </div>
  );
}

export function FormularioSolicitacao({ servico, slug, negocio, onFechar, onCriada, onSuspenso, onServicoIndisponivel }: Props) {
  const [lembrado, setLembrado] = useState(() => lerLembrado(slug));
  const aceiteLembrado = aceiteValido(lembrado, negocio);
  const [nome, setNome] = useState(() => lembrado?.nome ?? "");
  const [telefone, setTelefone] = useState(() => (lembrado ? formatarTelefone(lembrado.telefone) : ""));
  const [observacao, setObservacao] = useState("");
  const [concordo, setConcordo] = useState(false);
  const [site, setSite] = useState("");
  const [verAviso, setVerAviso] = useState(false);
  const [tentou, setTentou] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [errosServidor, setErrosServidor] = useState<ErrosSolicitacao>({});
  const trava = useRef(false);
  const chave = useRef<string | null>(null);
  if (chave.current == null) chave.current = crypto.randomUUID();

  const local = validar({ nome, telefone, observacao, concordo, aceiteLembrado });
  const erros: ErrosSolicitacao = tentou ? { ...errosServidor, ...local.erros } : {};
  const primeiroNome = nome.trim().split(/\s+/)[0] ?? "";

  function limpar() {
    limparLembrado(slug);
    setLembrado(null);
    setNome("");
    setTelefone("");
    setConcordo(false);
    setVerAviso(false);
    setErrosServidor({});
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (trava.current) return;
    setTentou(true);
    setAviso(null);
    setErrosServidor({});
    if (!local.ok) {
      setTimeout(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(), 0);
      return;
    }
    trava.current = true;
    setEnviando(true);
    const r = await enviarSolicitacao({
      cliente: slug,
      servicoId: servico.id,
      nome: nome.trim(),
      telefone: telefone.trim(),
      observacao: observacao.trim(),
      aceite: aceiteLembrado ? "lembrado" : "marcado",
      chave: chave.current ?? crypto.randomUUID(),
      site,
    });
    switch (r.tipo) {
      case "criada":
        salvarLembrado(slug, { nome: nome.trim(), telefone: telefone.trim(), versaoAviso: versaoAviso(negocio) });
        chave.current = crypto.randomUUID();
        onCriada({ codigo: r.codigo, texto: r.whatsapp.texto, url: r.whatsapp.url });
        if (r.whatsapp.url) window.location.href = r.whatsapp.url;
        return;
      case "suspenso":
        onSuspenso();
        return;
      case "servico_indisponivel":
        onServicoIndisponivel();
        return;
      case "validacao": {
        const e2: ErrosSolicitacao = {};
        for (const c of r.campos) e2[c as CamposSolicitacao] = MSG[c] ?? r.mensagem;
        setErrosServidor(e2);
        if (r.campos.length === 0) setAviso(r.mensagem || MSG.falha);
        break;
      }
      case "limite":
      case "falha":
        setAviso(r.mensagem);
        break;
    }
    trava.current = false;
    setEnviando(false);
    setTimeout(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(), 0);
  }

  const duracao = formatarDuracao(servico.duracaoMin);
  const invalido = (c: CamposSolicitacao) => (erros[c] ? { "aria-invalid": true, "aria-describedby": `f-${c}-erro` } : {});

  return (
    <form onSubmit={enviar} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto pb-1">
        {aviso && (
          <div role="alert" className="mt-1 flex items-start gap-2.5 rounded-principal border border-erro-contorno bg-erro-fundo px-3.5 py-3">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="mt-px shrink-0 text-erro">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16h.01" />
            </svg>
            <p className="text-sm leading-[1.45] text-erro-escuro">{aviso}</p>
          </div>
        )}

        <div className={`${aviso ? "mt-3" : "mt-1 md:mt-3"} flex items-center justify-between gap-3 rounded-principal border border-borda px-3.5 py-3`}>
          <p className="min-w-0 text-[15px] font-semibold wrap-break-word">{servico.nome}</p>
          <p className="flex shrink-0 items-center gap-2">
            <span className="text-[15px] font-[650] tabular-nums">{formatarPreco(servico.precoCentavos)}</span>
            {duracao && (
              <span className="inline-flex h-6 items-center rounded-full bg-etiqueta px-2 text-xs font-medium text-texto-2">{duracao}</span>
            )}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3.5 md:mt-[18px]">
          {lembrado && primeiroNome && (
            <div className="flex items-center justify-between gap-3 rounded-principal bg-fundo py-2.5 pr-3 pl-3.5">
              <p className="min-w-0 text-sm text-texto-2 wrap-break-word">
                Olá, <strong className="font-semibold text-texto">{lembrado.nome.trim().split(/\s+/)[0]}</strong>
              </p>
              <button
                type="button"
                onClick={limpar}
                className="h-9 shrink-0 cursor-pointer rounded-controle border border-borda-forte bg-superficie px-3 text-[13px] font-medium text-texto"
              >
                Não é você? Limpar
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-3">
            <Campo id="f-nome" rotulo="Seu nome" erro={erros.nome}>
              <input
                id="f-nome"
                name="nome"
                type="text"
                autoComplete="name"
                placeholder="Ex.: Mariana Souza"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className={`${campoBase} h-[46px] md:h-11 ${erros.nome ? campoErro : campoOk}`}
                {...invalido("nome")}
              />
            </Campo>
            <Campo id="f-telefone" rotulo="Celular com DDD" erro={erros.telefone}>
              <input
                id="f-telefone"
                name="telefone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(31) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className={`${campoBase} h-[46px] md:h-11 ${erros.telefone ? campoErro : campoOk}`}
                {...invalido("telefone")}
              />
            </Campo>
          </div>

          <Campo
            id="f-observacao"
            rotulo={
              <>
                Observação <span className="font-normal text-texto-3">(opcional)</span>
              </>
            }
            extra={
              <span className={`text-xs tabular-nums ${observacao.length >= LIMITE_OBSERVACAO ? "text-erro" : "text-texto-3"}`}>
                {observacao.length}/{LIMITE_OBSERVACAO}
              </span>
            }
            erro={erros.observacao}
          >
            <textarea
              id="f-observacao"
              name="observacao"
              rows={2}
              placeholder="Ex.: prefiro sábado de manhã"
              maxLength={LIMITE_OBSERVACAO}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              className={`${campoBase} min-h-16 resize-none py-[11px] leading-[1.4] md:py-2.5 ${erros.observacao ? campoErro : campoOk}`}
              {...invalido("observacao")}
            />
          </Campo>

          {/* Isca para robôs: fora da tela, fora da ordem de tabulação. */}
          <input
            type="text"
            name="site"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={site}
            onChange={(e) => setSite(e.target.value)}
            className="pointer-events-none absolute -left-[9999px] size-px opacity-0"
          />

          {aceiteLembrado ? (
            <div>
              <p className="flex items-center gap-2 text-[13px] text-texto-2">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>
                  Você já concordou com o aviso de privacidade.{" "}
                  <button
                    type="button"
                    aria-expanded={verAviso}
                    onClick={() => setVerAviso((v) => !v)}
                    className="cursor-pointer font-medium text-texto underline"
                  >
                    {verAviso ? "esconder aviso" : "ver aviso"}
                  </button>
                </span>
              </p>
              {verAviso && <p className="mt-2 rounded-principal bg-fundo px-3.5 py-3 text-[13px] leading-normal text-texto-2">{textoAviso(negocio)}</p>}
            </div>
          ) : (
            <div className={`rounded-principal px-3.5 py-3 ${erros.concordo ? "border border-erro-contorno bg-erro-fundo" : "bg-fundo"}`}>
              <p className="text-[13px] leading-normal text-texto-2">
                Seu nome e celular vão para <strong className="font-semibold text-texto">{negocio}</strong>, que é responsável por eles e
                só os usa para falar com você sobre este pedido. Também ficam salvos neste aparelho para o próximo pedido.
              </p>
              <label className="mt-1.5 flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium md:min-h-9">
                <input
                  id="f-concordo"
                  type="checkbox"
                  checked={concordo}
                  onChange={(e) => setConcordo(e.target.checked)}
                  className="m-0 size-5 accent-destaque md:size-[18px]"
                  {...invalido("concordo")}
                />
                Concordo
              </label>
              {erros.concordo && (
                <p id="f-concordo-erro" className="text-[13px] text-erro">
                  {erros.concordo}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 gap-2 bg-superficie pt-3.5 pb-6 md:justify-end md:pb-7">
        <button
          type="button"
          onClick={onFechar}
          className="hidden h-11 cursor-pointer items-center rounded-controle border border-borda-forte bg-superficie px-[18px] text-sm font-medium text-texto md:flex"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="flex h-[50px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-principal bg-destaque text-base font-semibold text-superficie disabled:cursor-default disabled:opacity-70 md:h-11 md:flex-none md:gap-2 md:rounded-controle md:px-[18px] md:text-sm"
        >
          {enviando ? (
            "Enviando…"
          ) : (
            <>
              <IconeWhatsapp tamanho={18} />
              Enviar pelo WhatsApp
            </>
          )}
        </button>
      </div>
    </form>
  );
}
