"use client";

/** 007: campo de busca (46 px, ícone, "×" de 44 px; borda escura quando tem texto). */
export function Busca({ valor, onMudar, rotulo }: { valor: string; onMudar: (v: string) => void; rotulo: string }) {
  const comTexto = valor.length > 0;
  return (
    <div
      role="search"
      className={`flex h-[46px] items-center rounded-controle border bg-superficie pl-3.5 shadow-controle ${
        comTexto ? "border-destaque" : "border-borda-forte"
      } focus-within:border-destaque focus-within:ring-3 focus-within:ring-destaque/10`}
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0 text-texto-3">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        type="search"
        value={valor}
        onChange={(e) => onMudar(e.target.value)}
        placeholder={rotulo}
        aria-label={rotulo}
        autoComplete="off"
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-base text-texto outline-none placeholder:text-placeholder [&::-webkit-search-cancel-button]:hidden"
      />
      {comTexto && (
        <button
          type="button"
          onClick={() => onMudar("")}
          aria-label="Limpar busca"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-texto-2"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}
