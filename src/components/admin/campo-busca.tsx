"use client";

import { useId } from "react";

export function CampoBusca({
  valor,
  onChange,
  rotulo,
  placeholder,
}: {
  valor: string;
  onChange: (v: string) => void;
  rotulo: string;
  placeholder: string;
}) {
  const id = useId();
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {rotulo}
      </label>
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-texto-3"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
      <input
        id={id}
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-[46px] w-full min-w-0 rounded-principal border border-borda-forte bg-superficie pl-[42px] pr-3.5 text-base text-texto placeholder:text-texto-3"
      />
    </div>
  );
}
