"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Alterações não salvas (010 r22): com `sujo`, avisa o navegador ao fechar/recarregar a aba e, ao fechar o painel,
 * trocar de seção (qualquer link interno) ou voltar do navegador, devolve o destino em `pendente` para a tela abrir
 * a folha "Sair sem salvar?". `confirmar` segue para o destino; `cancelar` fica na tela.
 */
export function useSairSemSalvar(sujo: boolean, aoVoltar: string) {
  const router = useRouter();
  const [pendente, setPendente] = useState<string | null>(null);
  const [saindo, setSaindo] = useState(false);
  const ativo = sujo && !saindo;
  const ativoRef = useRef(ativo);
  const aoVoltarRef = useRef(aoVoltar);
  const empilhado = useRef(false);

  useEffect(() => {
    ativoRef.current = ativo;
    aoVoltarRef.current = aoVoltar;
  }, [ativo, aoVoltar]);

  // Entrada extra no histórico enquanto há alteração: "voltar" cai nela e a folha decide.
  useEffect(() => {
    if (ativo && !empilhado.current) {
      window.history.pushState(window.history.state, "", window.location.href);
      empilhado.current = true;
    }
  }, [ativo]);

  useEffect(() => {
    const antes = (e: BeforeUnloadEvent) => {
      if (ativoRef.current) e.preventDefault();
    };
    const clique = (e: MouseEvent) => {
      if (!ativoRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      const destino = a.pathname + a.search;
      if (destino === location.pathname + location.search) return;
      e.preventDefault();
      e.stopPropagation();
      setPendente(destino);
    };
    const voltar = () => {
      if (!empilhado.current) return;
      empilhado.current = false;
      if (ativoRef.current) {
        // A entrada extra foi consumida: recoloca e pergunta.
        window.history.pushState(window.history.state, "", window.location.href);
        empilhado.current = true;
        setPendente(aoVoltarRef.current);
      } else {
        window.history.back();
      }
    };
    window.addEventListener("beforeunload", antes);
    window.addEventListener("popstate", voltar);
    document.addEventListener("click", clique, true);
    return () => {
      window.removeEventListener("beforeunload", antes);
      window.removeEventListener("popstate", voltar);
      document.removeEventListener("click", clique, true);
    };
  }, []);

  const cancelar = useCallback(() => setPendente(null), []);
  const confirmar = useCallback(() => {
    const destino = pendente;
    setSaindo(true);
    setPendente(null);
    if (destino) router.push(destino, { scroll: false });
  }, [pendente, router]);
  /** Depois de salvar/apagar: o próximo fechamento não pergunta nada. */
  const liberar = useCallback(() => {
    ativoRef.current = false;
    setSaindo(true);
  }, []);

  return { pendente, cancelar, confirmar, liberar };
}
