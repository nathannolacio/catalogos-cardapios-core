"use client";

import { useState } from "react";

const NOVA = "__nova__";
const SELETOR = "h-[46px] w-full min-w-0 rounded-controle border border-borda-forte bg-superficie px-3 text-base text-texto outline-none focus:border-destaque";

/** Select de categoria do produto, com "+ Nova categoria" que abre o campo de nome no mesmo cartão. */
export function CampoCategoria({
  categorias,
  valor,
  erro,
  onChange,
  onCriar,
  onCriando,
}: {
  categorias: { id: string; nome: string }[];
  valor: string;
  erro?: string;
  onChange: (id: string) => void;
  onCriar: (nome: string) => Promise<{ id: string } | { erro: string }>;
  /** Avisa quando começa/termina a criação (para bloquear o salvar). */
  onCriando?: (criando: boolean) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [erroNovo, setErroNovo] = useState("");
  const [criando, setCriando] = useState(false);

  function cancelar() {
    if (criando) return;
    setAberto(false);
    setNome("");
    setErroNovo("");
  }

  async function criar() {
    if (criando) return;
    setCriando(true);
    onCriando?.(true);
    setErroNovo("");
    try {
      const r = await onCriar(nome);
      if ("erro" in r) setErroNovo(r.erro);
      else {
        setAberto(false);
        setNome("");
        setErroNovo("");
      }
    } catch {
      setErroNovo("Não foi possível criar. Tente de novo.");
    } finally {
      setCriando(false);
      onCriando?.(false);
    }
  }

  const msg = erroNovo || erro;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="pc" className="text-sm font-medium">Categoria</label>
      <select
        id="pc"
        value={aberto ? NOVA : valor}
        aria-invalid={!!erro}
        disabled={criando}
        aria-describedby={erro && !aberto ? "pe-categoriaId" : undefined}
        onChange={(e) => (e.target.value === NOVA ? setAberto(true) : (cancelar(), onChange(e.target.value)))}
        className={`${SELETOR} ${erro ? "border-2 border-erro" : ""}`}
      >
        {categorias.map((c) => (
          <option key={c.id} value={c.id}>{c.nome}</option>
        ))}
        <option value="">Sem categoria</option>
        <option value={NOVA}>+ Nova categoria</option>
      </select>
      {erro && !aberto && (
        <p role="alert" id="pe-categoriaId" className="m-0 text-[13px] text-erro">{erro}</p>
      )}
      {aberto && (
        <div className="mt-1 flex flex-col gap-2">
          <label htmlFor="pcn" className="text-sm font-medium">Nome da nova categoria</label>
          <input
            id="pcn"
            type="text"
            value={nome}
            maxLength={80}
            autoFocus
            autoComplete="off"
            aria-invalid={!!erroNovo}
            aria-describedby={erroNovo ? "pe-categoria-nova" : undefined}
            onChange={(e) => {
              setNome(e.target.value);
              setErroNovo("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                criar();
              }
            }}
            className={`h-[46px] w-full min-w-0 rounded-controle border bg-superficie px-3.5 text-base text-texto outline-none focus:border-destaque ${erroNovo ? "border-2 border-erro" : "border-borda-forte"}`}
          />
          {msg && (
            <p role="alert" id="pe-categoria-nova" className="m-0 text-[13px] text-erro">{msg}</p>
          )}
          <div className="flex gap-2">
            <button type="button" disabled={criando} onClick={cancelar} className="h-11 flex-1 rounded-principal border border-borda-forte bg-superficie text-sm font-semibold text-texto disabled:opacity-60">
              Cancelar
            </button>
            <button type="button" disabled={criando} onClick={criar} className="h-11 flex-1 rounded-principal border-0 bg-destaque text-sm font-semibold text-superficie disabled:opacity-60">
              {criando ? "Criando…" : "Criar categoria"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
