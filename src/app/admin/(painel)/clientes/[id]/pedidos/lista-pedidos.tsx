"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { mudarStatusSolicitacao } from "@/app/admin/actions";
import { CampoBusca } from "@/components/admin/campo-busca";
import { EstadoVazio } from "@/components/admin/estado-vazio";
import { PilulaSituacao } from "@/components/painel/pilula-situacao";
import { useToast } from "@/components/painel/toast";
import { ROTULO_STATUS_SOLICITACAO } from "@/lib/formato";
import type { StatusSolicitacao } from "@/lib/solicitacoes-painel";

export type PedidoLinha = {
  id: string;
  codigo: string;
  nome: string;
  item: string;
  telefone: string;
  quando: string;
  aceite: string;
  observacao: string | null;
  status: StatusSolicitacao;
};

const ACAO: Record<StatusSolicitacao, string> = {
  pendente: "Pendente",
  confirmado: "Confirmar",
  nao_enviou: "Não enviou",
};
const TODOS: StatusSolicitacao[] = ["pendente", "confirmado", "nao_enviou"];

export function ListaPedidos({
  tenantId,
  titulo,
  vazio,
  vazioTexto,
  q,
  pagina,
  temMais,
  pedidos,
}: {
  tenantId: string;
  titulo: string;
  vazio: string;
  vazioTexto: string;
  q: string;
  pagina: number;
  temMais: boolean;
  pedidos: PedidoLinha[];
}) {
  const router = useRouter();
  const { toast, mostrar } = useToast();
  const [busca, setBusca] = useState(q);
  const [ocupado, iniciar] = useTransition();
  const primeira = useRef(true);

  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    const t = setTimeout(() => {
      const termo = busca.trim();
      router.replace(termo ? `?q=${encodeURIComponent(termo)}` : "?", { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [busca, router]);

  function mudar(id: string, status: StatusSolicitacao) {
    const fd = new FormData();
    fd.set("id", id);
    fd.set("tenantId", tenantId);
    fd.set("status", status);
    iniciar(async () => {
      const r = await mudarStatusSolicitacao(fd);
      mostrar(r?.erro ?? `Marcado como ${ROTULO_STATUS_SOLICITACAO[status].toLowerCase()}.`);
    });
  }

  const termo = q.trim();
  const semNada = pedidos.length === 0 && !termo;

  return (
    <div className="space-y-4">
      <h2 className="text-[22px] font-bold tracking-tight">{titulo}</h2>

      {semNada ? (
        <EstadoVazio titulo={vazio} texto={vazioTexto} />
      ) : (
        <>
          <CampoBusca
            valor={busca}
            onChange={setBusca}
            rotulo="Buscar por código ou nome"
            placeholder="Buscar por código ou nome"
          />

          {pedidos.length === 0 ? (
            <EstadoVazio
              titulo={`Nada encontrado para “${termo}”`}
              texto="Confira o código ou o nome e tente de novo."
              acao="Limpar busca"
              onAcao={() => setBusca("")}
            />
          ) : (
            <ul className="overflow-hidden rounded-cartao border border-borda bg-superficie">
              {pedidos.map((s) => (
                <li key={s.id} className="flex flex-col gap-1.5 border-b border-divisor px-4 py-3.5 last:border-b-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-[15px] font-semibold">
                      <span className="font-mono text-texto-2">#{s.codigo}</span> · {s.nome}
                    </p>
                    <PilulaSituacao status={s.status} />
                  </div>
                  <p className="break-words text-[13px] text-texto-2">
                    {s.item} · {s.telefone} · {s.quando} · {s.aceite}
                  </p>
                  {s.observacao && <p className="break-words text-[13px] text-texto-2">“{s.observacao}”</p>}
                  <div className="mt-1 flex flex-wrap gap-2">
                    {TODOS.filter((o) => o !== s.status).map((o) => (
                      <button
                        key={o}
                        type="button"
                        disabled={ocupado}
                        onClick={() => mudar(s.id, o)}
                        className="h-10 rounded-principal border border-borda-forte bg-superficie px-3.5 text-sm font-medium text-texto disabled:opacity-60"
                      >
                        {ACAO[o]}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {temMais && (
            <button
              type="button"
              onClick={() =>
                router.replace(`?${termo ? `q=${encodeURIComponent(termo)}&` : ""}pagina=${pagina + 1}`, { scroll: false })
              }
              className="h-11 w-full rounded-principal border border-borda-forte bg-superficie text-sm font-medium text-texto"
            >
              Ver mais
            </button>
          )}
          <p className="px-1 text-[13px] leading-snug text-texto-2">
            Pedidos com mais de 12 meses são apagados automaticamente.
          </p>
        </>
      )}
      {toast}
    </div>
  );
}
