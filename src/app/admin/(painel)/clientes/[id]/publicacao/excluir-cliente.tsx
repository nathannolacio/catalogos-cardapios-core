"use client";

import { useState, useTransition } from "react";
import { excluirCliente } from "@/app/admin/actions";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";

/** Cartão "Excluir cliente": a folha só habilita com o nome igual; o servidor confere de novo. */
export function ExcluirCliente({ id, nome, itens, pedidos }: { id: string; nome: string; itens: string; pedidos: string }) {
  const [aberta, setAberta] = useState(false);
  const [digitado, setDigitado] = useState("");
  const [ocupado, iniciar] = useTransition();
  const texto = `Apaga a cliente, categorias, ${itens}, fotos e ${pedidos}. Não tem volta.`;

  function fechar() {
    setAberta(false);
    setDigitado("");
  }
  function excluir() {
    const fd = new FormData();
    fd.set("id", id);
    fd.set("confirmacao", digitado);
    iniciar(() => excluirCliente(fd));
  }

  return (
    <section className="cartao space-y-2.5 border-erro-borda">
      <h3 className="m-0 text-[17px] font-semibold text-erro">Excluir cliente</h3>
      <p className="text-[13px] leading-snug text-texto-2">{texto}</p>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="flex h-12 w-full items-center justify-center gap-1.5 rounded-controle border border-erro-borda bg-superficie text-sm font-medium text-erro"
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
        Excluir cliente
      </button>
      {aberta && (
        <FolhaConfirmacao
          titulo={`Excluir “${nome}”?`}
          texto={texto}
          confirmar="Excluir cliente"
          ocupado={ocupado}
          confirmarDesativado={digitado.trim() !== nome.trim()}
          onConfirmar={excluir}
          onCancelar={fechar}
        >
          <div className="mt-4 flex flex-col gap-1.5">
            <label htmlFor="confirmar-nome" className="text-sm font-medium">
              Digite o nome da cliente para confirmar
            </label>
            <input
              id="confirmar-nome"
              value={digitado}
              onChange={(e) => setDigitado(e.target.value)}
              autoComplete="off"
              className="h-[46px] w-full rounded-controle border-2 border-destaque px-3 text-base"
            />
            <p className="text-[13px] text-texto-2">
              Tem que ser igual: <strong className="font-semibold text-texto">{nome}</strong>
            </p>
          </div>
        </FolhaConfirmacao>
      )}
    </section>
  );
}
