"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Aviso flutuante escuro. Uso: `const { toast, mostrar } = useToast();` e renderize `{toast}`. */
export function useToast(duracaoMs = 4000) {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  const mostrar = useCallback(
    (m: string) => {
      setMsg(m);
      if (t.current) clearTimeout(t.current);
      t.current = setTimeout(() => setMsg(null), duracaoMs);
    },
    [duracaoMs],
  );
  const toast = msg ? (
    <div role="status" aria-live="polite" className="fixed inset-x-4 bottom-[96px] z-30 mx-auto max-w-sm rounded-xl bg-[#18181B] px-4 py-3 text-center text-sm font-medium text-white shadow-lg md:bottom-6">
      {msg}
    </div>
  ) : null;
  return { toast, mostrar };
}
