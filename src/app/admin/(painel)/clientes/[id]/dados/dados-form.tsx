"use client";

import { startTransition, useActionState, useEffect } from "react";
import { salvarCliente } from "@/app/admin/actions";
import { useToast } from "@/components/painel/toast";
import type { Tenant } from "@/db/schema";

const AVISO_OK = "Salvo. No site em até 1 minuto.";

/** 010 (tela 13): cartão "Dados do negócio". Mantém os 8 campos de hoje, inclusive slug e e-mail (r25). */
export function DadosClienteForm({ cliente: t }: { cliente: Tenant }) {
  const [estado, acao, pendente] = useActionState(salvarCliente, undefined);
  const { toast, mostrar } = useToast();

  useEffect(() => {
    if (estado?.ok) mostrar(AVISO_OK);
  }, [estado, mostrar]);

  return (
    <>
      <form
        className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-borda bg-superficie p-4"
        onSubmit={(e) => {
          // Sem `action`, o React 19 não zera os campos depois de salvar (nem em erro): o digitado fica.
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(() => acao(fd));
        }}
      >
        <h2 className="m-0 text-[17px] font-semibold">Dados do negócio</h2>
        <input type="hidden" name="id" value={t.id} />
        <Campo nome="nome" rotulo="Nome do negócio" valor={t.nome} obrigatorio />
        <Campo nome="slug" rotulo="Endereço (slug)" valor={t.slug} obrigatorio />
        <Campo nome="whatsapp" rotulo="WhatsApp (com DDD)" valor={t.whatsapp} placeholder="55 11 99999-9999" />
        <Campo nome="instagram" rotulo="Instagram" valor={t.instagram} placeholder="@perfil" />
        <Campo nome="email" rotulo="E-mail" valor={t.email} tipo="email" />
        <Campo nome="horario" rotulo="Horário de atendimento" valor={t.horario} placeholder="Seg a sex, 9h às 18h" />
        <Campo nome="endereco" rotulo="Endereço" valor={t.endereco} />
        <Campo nome="mapsUrl" rotulo="Link do Google Maps" valor={t.mapsUrl} tipo="url" />
        {estado?.erro && <p role="alert" className="m-0 text-[13px] text-erro">{estado.erro}</p>}
        <button
          type="submit"
          disabled={pendente}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-destaque px-4 text-sm font-semibold text-superficie disabled:opacity-60"
        >
          {pendente ? "Salvando..." : "Salvar dados"}
        </button>
      </form>
      {toast}
    </>
  );
}

function Campo(p: {
  nome: string;
  rotulo: string;
  valor: string | null;
  tipo?: string;
  placeholder?: string;
  obrigatorio?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label className="text-sm font-medium" htmlFor={p.nome}>{p.rotulo}</label>
      <input
        id={p.nome}
        name={p.nome}
        type={p.tipo ?? "text"}
        defaultValue={p.valor ?? ""}
        placeholder={p.placeholder}
        required={p.obrigatorio}
        className="h-[46px] w-full min-w-0 rounded-[10px] border border-borda-forte bg-superficie px-3.5 text-base text-texto outline-none focus:border-texto"
      />
    </div>
  );
}
