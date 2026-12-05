"use client";

import type { ReactNode } from "react";
import type { Catalogo } from "@/lib/tipos";
import { BotaoWhatsapp, Contato } from "@/components/vitrine/Contato";
import { Cabecalho } from "@/components/vitrine/Cabecalho";
import { vocabulario } from "@/lib/vocabulario";

export function EstadoMensagem({
  icone,
  titulo,
  frase,
  acao,
  sobretitulo,
}: {
  icone?: ReactNode;
  titulo: string;
  frase?: string;
  acao?: ReactNode;
  sobretitulo?: string;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-fundo px-8 text-center text-texto">
      {icone && (
        <div
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-[14px] border border-borda bg-superficie text-texto-2 shadow-controle"
        >
          {icone}
        </div>
      )}
      {sobretitulo && <p className="text-[13px] font-semibold tracking-[0.08em] text-texto-3">{sobretitulo}</p>}
      <h1 className={`${icone ? "mt-5" : "mt-3"} max-w-[300px] text-[22px] leading-[1.3] font-semibold tracking-tight`}>
        {titulo}
      </h1>
      {frase && <p className="mt-2.5 max-w-[280px] text-[15px] leading-[1.55] text-texto-2">{frase}</p>}
      {acao}
    </main>
  );
}

const traco = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function Indisponivel() {
  return (
    <EstadoMensagem
      icone={
        <svg {...traco}>
          <circle cx="12" cy="12" r="9" />
          <path d="M10 9v6M14 9v6" />
        </svg>
      }
      titulo="Este catálogo está temporariamente indisponível."
    />
  );
}

export function ForaDoAr() {
  return (
    <EstadoMensagem
      icone={
        <svg {...traco}>
          <path d="M20 16.6A4.5 4.5 0 0 0 17.5 8h-1.3A7 7 0 1 0 4 14.9" />
          <path d="M12 13v3" />
          <path d="M12 20h.01" />
        </svg>
      }
      titulo="Não foi possível carregar o catálogo agora."
      frase="Tente de novo em instantes."
      acao={
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-7 flex h-11 cursor-pointer items-center gap-2 rounded-controle border border-borda-forte bg-superficie px-[18px] text-[15px] font-medium text-texto shadow-controle"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 11a8 8 0 1 0-2.3 5.7" />
            <path d="M20 4v7h-7" />
          </svg>
          Tentar de novo
        </button>
      }
    />
  );
}

/** Catálogo sem serviços visíveis. O WhatsApp vira botão central e não se repete no contato. */
export function EmMontagem({ catalogo }: { catalogo: Catalogo }) {
  const { negocio } = catalogo;
  const v = vocabulario(catalogo.tipo);
  return (
    <div className="mx-auto min-h-screen max-w-[480px] pb-10">
      <Cabecalho nome={negocio.nome} subtitulo={v.subtitulo} />
      <main className="mx-3 flex flex-col items-center rounded-cartao border border-borda bg-superficie px-6 pt-10 pb-7 text-center">
        <div
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-[14px] border border-borda bg-superficie text-texto-2 shadow-controle"
        >
          <svg {...traco}>
            <path d="M8 4h8M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
            <path d="M9 14h6" />
          </svg>
        </div>
        <h2 className="mt-5 text-[22px] leading-tight font-semibold tracking-[-0.01em]">Catálogo em montagem</h2>
        <p className="mt-2.5 max-w-[300px] text-[15px] leading-[1.55] text-texto-2">
          {negocio.whatsapp
            ? `${v.emBreve} Enquanto isso, chame no WhatsApp e tire suas dúvidas.`
            : `${v.emBreve} Enquanto isso, fale com a gente pelos contatos abaixo.`}
        </p>
        {negocio.whatsapp && <BotaoWhatsapp numero={negocio.whatsapp} grande />}
      </main>
      <div className="mx-3 mt-3">
        <Contato negocio={negocio} semWhatsapp simples />
      </div>
    </div>
  );
}
