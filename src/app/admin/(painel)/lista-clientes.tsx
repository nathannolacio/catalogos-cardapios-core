"use client";

import { useState } from "react";
import Link from "next/link";
import { CampoBusca } from "@/components/admin/campo-busca";
import { EstadoVazio } from "@/components/admin/estado-vazio";
import { PilulaPlano, PilulaSituacao, PilulaTipo } from "@/components/admin/pilulas";
import { filtrarClientes, type ClienteLista } from "@/lib/admin-catalogo";

const NOVA = "/admin/clientes/nova";

function IconeMais() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function ListaClientes({ clientes }: { clientes: ClienteLista[] }) {
  const [busca, setBusca] = useState("");
  const total = clientes.length;
  const visiveis = filtrarClientes(clientes, busca);
  const textoBusca = busca.trim();

  return (
    <div className="px-4 pb-8 pt-6 md:px-10 md:py-7">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold tracking-tight">Clientes</h1>
          <p className="mt-0.5 text-[13px] text-texto-2">
            {total === 0 ? "Nenhuma cliente" : total === 1 ? "1 cliente" : `${total} clientes`}
          </p>
        </div>
        {total > 0 && (
          <Link
            href={NOVA}
            className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-principal border border-destaque bg-destaque px-4 text-sm font-semibold text-superficie"
          >
            <IconeMais />
            Nova cliente
          </Link>
        )}
      </header>

      {total === 0 ? (
        <div className="mt-6">
          <EstadoVazio
            titulo="Nenhuma cliente ainda"
            texto="Cadastre a primeira para montar o catálogo dela."
            href={NOVA}
            acao="Nova cliente"
            icone={
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
                <path d="M17 5v6M14 8h6" />
              </svg>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4">
            <CampoBusca
              valor={busca}
              onChange={setBusca}
              rotulo="Buscar cliente pelo nome ou endereço"
              placeholder="Buscar por nome ou endereço"
              pilula
            />
          </div>

          {visiveis.length === 0 ? (
            <div className="mt-4">
              <EstadoVazio
                titulo={`Nada encontrado para “${textoBusca}”`}
                texto="Confira o nome ou o endereço e tente de novo."
                acao="Limpar busca"
                onAcao={() => setBusca("")}
              />
            </div>
          ) : (
            <ul className="mt-4 overflow-hidden rounded-cartao border border-borda bg-superficie">
              <li aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_130px_110px_90px_18px] items-center gap-4 border-b border-divisor bg-fundo px-5 py-2.5 text-xs font-semibold text-texto-2 md:grid">
                <span>Cliente</span>
                <span>Tipo</span>
                <span>Situação</span>
                <span>Plano</span>
                <span />
              </li>
              {visiveis.map((c) => (
                <li key={c.id} className="border-b border-divisor last:border-b-0">
                  <Link
                    href={`/admin/clientes/${c.id}`}
                    className="flex items-center gap-3 px-4 py-3.5 text-texto md:grid md:grid-cols-[minmax(0,1fr)_130px_110px_90px_18px] md:gap-4 md:px-5 md:hover:bg-fundo"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                      <span className="truncate text-[15px] font-semibold">{c.nome}</span>
                      <span className="truncate text-[13px] text-texto-2">{c.endereco}</span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5 md:hidden">
                        <PilulaTipo tipo={c.tipo} />
                        <PilulaSituacao status={c.status} />
                        <PilulaPlano plano={c.plano} />
                      </span>
                    </span>
                    <span className="hidden md:flex"><PilulaTipo tipo={c.tipo} /></span>
                    <span className="hidden md:flex"><PilulaSituacao status={c.status} /></span>
                    <span className="hidden md:flex"><PilulaPlano plano={c.plano} /></span>
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-texto-3">
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
