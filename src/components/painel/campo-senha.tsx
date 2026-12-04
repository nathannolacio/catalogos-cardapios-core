"use client";

import { useState } from "react";

type Props = {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  /** Mostra a dica "Pelo menos 8 caracteres" enquanto digita (criar/redefinir). */
  comDica?: boolean;
  /** Elemento à direita do rótulo (ex.: "Esqueci a senha"). */
  extra?: React.ReactNode;
};

const olho = (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);
const olhoCortado = (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
);

/** Campo de senha com "Mostrar". Dica de 8 caracteres opcional. */
export function CampoSenha({ id, name, label, autoComplete, comDica, extra }: Props) {
  const [visivel, setVisivel] = useState(false);
  const [valor, setValor] = useState("");
  const ok = valor.length >= 8;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {extra}
      </div>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visivel ? "text" : "password"}
          autoComplete={autoComplete}
          required
          maxLength={128}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          aria-describedby={comDica ? `${id}-dica` : undefined}
          className="box-border h-[46px] w-full rounded-[10px] border border-[#E4E4E7] bg-white pl-3.5 pr-[52px] text-base text-[#18181B] outline-none focus:border-[#A1A1AA] focus:shadow-[0_0_0_3px_rgba(24,24,27,0.08)]"
        />
        <button
          type="button"
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visivel}
          onClick={() => setVisivel((v) => !v)}
          className="absolute right-0.5 top-px flex h-11 w-11 items-center justify-center bg-transparent"
        >
          {visivel ? olhoCortado : olho}
        </button>
      </div>
      {comDica && (
        <p id={`${id}-dica`} className={`m-0 flex items-center gap-1.5 text-[13px] ${ok ? "text-[#15803D]" : "text-[#71717A]"}`}>
          {ok && (
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          )}
          Pelo menos 8 caracteres
        </p>
      )}
    </div>
  );
}
