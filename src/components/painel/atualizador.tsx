"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Atualiza os dados da tela a cada 60 s, só com a aba visível (e ao voltar para ela). */
export function Atualizador({ intervaloMs = 60_000 }: { intervaloMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    let ultimo = Date.now();
    const atualizar = () => {
      if (document.visibilityState !== "visible") return;
      ultimo = Date.now();
      router.refresh();
    };
    const timer = setInterval(atualizar, intervaloMs);
    const aoVoltar = () => {
      if (document.visibilityState === "visible" && Date.now() - ultimo >= intervaloMs) atualizar();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [router, intervaloMs]);
  return null;
}
