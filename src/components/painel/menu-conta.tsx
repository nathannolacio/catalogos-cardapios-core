"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const ic = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "#52525B", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const item = "flex h-11 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-sm text-[#18181B] hover:bg-[#F4F4F5]";

export function iniciais(nome: string) {
  const p = nome.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase() || "?";
}

/** Botão Sair do painel da cliente (volta para Entrar). */
export function BotaoSairPainel({ className = "botao-sec" }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await authClient.signOut();
        router.replace("/painel/entrar");
        router.refresh();
      }}
    >
      Sair
    </button>
  );
}

/** Menu da conta (cabeçalho): e-mail, suporte, Ver meu site e Sair. */
export function MenuConta({ nome, email, suporte, siteUrl }: { nome: string; email: string; suporte: string; siteUrl?: string }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative">
      <button type="button" aria-label="Conta" aria-expanded={aberto} aria-haspopup="menu" onClick={() => setAberto((a) => !a)} className="flex h-11 w-11 items-center justify-center">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white">{iniciais(nome)}</span>
      </button>
      {aberto && (
        <div role="menu" aria-label="Conta" className="absolute right-0 top-[52px] z-30 w-[260px] rounded-[14px] border border-[#EBEBED] bg-white p-1.5 shadow-[0_12px_32px_rgba(9,9,11,0.12)]">
          <div className="border-b border-[#F0F0F1] px-2.5 pb-3 pt-2.5">
            <p className="m-0 truncate text-sm font-semibold">{nome}</p>
            <p className="m-0 mt-0.5 truncate text-[13px] text-[#71717A]">{email}</p>
          </div>
          {siteUrl && (
            <a role="menuitem" href={siteUrl} target="_blank" rel="noopener noreferrer" className={item}>
              <svg {...ic}><path d="M7 17 17 7M9 7h8v8" /></svg>
              Ver meu site
            </a>
          )}
          {suporte && (
            <a role="menuitem" href={`mailto:${suporte}`} className={item}>
              <svg {...ic}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
              <span className="truncate">Suporte: {suporte}</span>
            </a>
          )}
          <button
            role="menuitem"
            type="button"
            className={item}
            onClick={async () => {
              await authClient.signOut();
              router.replace("/painel/entrar");
              router.refresh();
            }}
          >
            <svg {...ic}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" /></svg>
            Sair
          </button>
        </div>
      )}
    </div>
  );
}
