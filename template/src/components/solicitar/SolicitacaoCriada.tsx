"use client";

import { useState } from "react";
import { formatarTelefone } from "@/lib/formato";
import { IconeWhatsapp } from "@/components/vitrine/Contato";

export type Criada = { codigo: string; texto: string; url: string | null };

export function SolicitacaoCriada({ criada, negocio, whatsapp, titulo = "Solicitação criada" }: { criada: Criada; negocio: string; whatsapp: string | null; titulo?: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(criada.texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      /* sem permissão da área de transferência: a mensagem segue visível na tela */
    }
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto pb-6 md:pb-7">
      <div className="flex flex-col items-center text-center">
        <div aria-hidden="true" className="flex size-[52px] items-center justify-center rounded-full bg-etiqueta">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h2 id="folha-titulo" className="mt-4 text-xl font-[650] tracking-[-0.01em]">
          {titulo}
        </h2>
        <p className="mt-2.5 inline-flex h-9 items-center gap-2 rounded-controle border border-borda-forte px-3.5 text-sm text-texto-2">
          Código{" "}
          <strong className="text-[17px] font-bold tracking-[0.04em] text-texto tabular-nums">#{criada.codigo}</strong>
        </p>
        {criada.url && (
          <p role="status" className="mt-3.5 flex items-center gap-2 text-[15px] text-texto-2">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M21 12a9 9 0 1 1-6.2-8.6" />
            </svg>
            Abrindo o WhatsApp…
          </p>
        )}
      </div>

      <div className="mt-5 rounded-principal bg-fundo px-3.5 py-3">
        <p className="mb-1 text-xs text-texto-3">Mensagem</p>
        <p className="text-sm leading-normal whitespace-pre-line wrap-break-word">{criada.texto}</p>
      </div>

      <p className="mt-4 text-center text-[13px] leading-normal text-texto-2">Se o WhatsApp não abrir, use os botões abaixo.</p>
      <div className="mt-2.5 flex flex-col gap-2">
        {criada.url && (
          <a
            href={criada.url}
            className="flex h-[50px] items-center justify-center gap-2.5 rounded-principal bg-destaque text-base font-semibold text-superficie no-underline"
          >
            <IconeWhatsapp />
            Abrir o WhatsApp
          </a>
        )}
        <button
          type="button"
          onClick={copiar}
          className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-principal border border-borda-forte bg-superficie text-[15px] font-medium text-texto shadow-controle"
        >
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
          </svg>
          {copiado ? "Mensagem copiada" : "Copiar mensagem"}
        </button>
      </div>
      {whatsapp && (
        <p className="mt-3.5 text-center text-[13px] text-texto-2">
          WhatsApp de {negocio}:{" "}
          <span className="font-semibold text-texto tabular-nums">{formatarTelefone(whatsapp)}</span>
        </p>
      )}
    </div>
  );
}
