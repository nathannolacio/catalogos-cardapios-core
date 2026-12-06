import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { listar } from "@/lib/solicitacoes-painel";
import { vocabulario } from "@/lib/vocabulario";
import { ListaPedidos } from "./lista-pedidos";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; pagina?: string }>;
}) {
  await exigirAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const t = await clienteOuNotFound(id);
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 80);
  const pagina = Math.min(100, Math.max(1, Math.floor(Number(sp.pagina)) || 1));

  // "Ver mais" acumula: a página N mostra as páginas 1..N
  const itens = [];
  let temMais = false;
  for (let p = 1; p <= pagina; p++) {
    const r = await listar(t.id, { q, pagina: p });
    itens.push(...r.itens);
    temMais = r.temMais;
    if (!r.temMais) break;
  }
  const v = vocabulario(t.tipo);
  const dados = itens.map((s) => ({
    id: s.id,
    codigo: s.codigo,
    nome: s.nome,
    item: s.servicoNome ?? v.semPedidoItem,
    telefone: s.telefone,
    quando: s.createdAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
    aceite: s.aceiteOrigem === "lembrado" ? "Concordo lembrado" : "Concordo marcado",
    observacao: s.observacao,
    status: s.status,
  }));

  return (
    <ListaPedidos
      tenantId={t.id}
      titulo={v.Pedidos}
      vazio={v.nenhumPedidoAinda}
      vazioTexto={
        t.tipo === "servicos"
          ? "Quando alguém solicitar um serviço pelo site, aparece aqui."
          : "Quando alguém fizer um pedido pelo site, aparece aqui."
      }
      q={q}
      pagina={pagina}
      temMais={temMais}
      pedidos={dados}
    />
  );
}
