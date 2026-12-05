"use client";

import { useActionState, useState } from "react";
import { criarCliente } from "@/app/admin/actions";
import { Aviso } from "@/components/aviso";
import { Segmentado } from "@/components/painel/segmentado";
import type { TipoCatalogo } from "@/db/schema";
import { OpcoesTipo } from "./opcoes-tipo";
import { MSG_ESCOLHA_TIPO } from "@/lib/tipo-catalogo-textos";

const CAMPO =
  "h-[46px] w-full min-w-0 rounded-controle border border-borda-forte bg-superficie px-3.5 text-base text-texto outline-none placeholder:text-texto-3 focus:border-destaque";
const CARTAO = "flex flex-col gap-3.5 rounded-cartao border border-borda bg-superficie p-4";

export function NovaClienteForm() {
  const [estado, acao, pendente] = useActionState(criarCliente, undefined);
  const [semTipo, setSemTipo] = useState(false);
  // Controlados: o React limpa o formulário depois da action, e o erro não pode apagar o que foi digitado.
  const [nome, setNome] = useState("");
  const [slug, setSlug] = useState("");
  const [plano, setPlano] = useState<"start" | "pro">("start");
  const [tipo, setTipo] = useState<TipoCatalogo | undefined>(undefined);
  return (
    <form
      action={acao}
      // Confere antes de enviar, para o formulário não ser limpo (o servidor confere de novo).
      onSubmit={(e) => {
        const falta = !new FormData(e.currentTarget).get("tipo");
        setSemTipo(falta);
        if (falta) e.preventDefault();
      }}
      onChange={() => setSemTipo(false)}
      className="flex flex-col gap-3 px-3 pb-28 pt-4 md:max-w-[640px] md:px-8 md:pb-10 md:pt-6">
      <section className={CARTAO}>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium" htmlFor="nome">Nome do negócio</label>
          <input id="nome" name="nome" required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Studio Ana Lima" className={CAMPO} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium" htmlFor="slug">Endereço (slug)</label>
          <input id="slug" name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="gerado a partir do nome" className={CAMPO} />
          <p className="text-[13px] text-texto-2">Opcional. Só letras minúsculas, números e hífen.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Plano</span>
          <Segmentado
            rotulo="Plano"
            valor={plano}
            onChange={setPlano}
            opcoes={[
              { valor: "start", rotulo: "Start" },
              { valor: "pro", rotulo: "Pro" },
            ]}
          />
          <input type="hidden" name="plano" value={plano} />
        </div>
      </section>

      {/* 007 r1: obrigatório e sem valor pré-marcado. */}
      <fieldset role="radiogroup" aria-required="true" aria-label="Tipo do catálogo" className={`${CARTAO} min-w-0`}>
        <legend className="sr-only">Tipo do catálogo</legend>
        <div>
          <h2 className="text-base font-semibold">Tipo do catálogo</h2>
          <p className="mt-1 text-[13px] leading-snug text-texto-2">Escolha obrigatória. Define os campos e as palavras do painel e do site.</p>
        </div>
        <OpcoesTipo atual={tipo} onEscolher={setTipo} />
      </fieldset>

      <p className="px-1 text-[13px] leading-snug text-texto-2">Ao criar, a cliente abre no Catálogo, ainda vazio e em prévia.</p>
      <div role="alert" aria-live="polite" className="px-1">
        <Aviso estado={semTipo ? { erro: MSG_ESCOLHA_TIPO } : estado} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-borda bg-superficie px-4 pb-6 pt-3 md:static md:border-0 md:bg-transparent md:p-0">
        <button
          disabled={pendente}
          className="h-[50px] w-full rounded-principal bg-destaque text-base font-semibold text-superficie disabled:opacity-50 md:w-auto md:px-8">
          {pendente ? "Criando..." : "Criar cliente"}
        </button>
      </div>
    </form>
  );
}
