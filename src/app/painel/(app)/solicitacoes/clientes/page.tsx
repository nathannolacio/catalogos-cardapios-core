import Link from "next/link";
import { exigirCliente } from "@/lib/cliente";
import { recursosDoPlano } from "@/lib/tenant";
import { listarClientes } from "@/lib/solicitacoes-painel";
import { dataCurta, telefoneBonito } from "@/lib/data-painel";
import { AbasTopo } from "../abas-topo";
import { BloqueioPro } from "./bloqueio-pro";
import { vocabulario } from "@/lib/vocabulario";

type SP = Record<string, string | string[] | undefined>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function href(naoEnviou: boolean, pagina = 1) {
  const p = new URLSearchParams();
  if (naoEnviou) p.set("filtro", "nao-enviou");
  if (pagina > 1) p.set("pagina", String(pagina));
  const s = p.toString();
  return `/painel/solicitacoes/clientes${s ? `?${s}` : ""}`;
}

function resumo(c: { total: number; confirmados: number; naoEnviou: number }) {
  const partes = [`${c.total} ${c.total === 1 ? "pedido" : "pedidos"}`];
  if (c.confirmados) partes.push(`${c.confirmados} ${c.confirmados === 1 ? "confirmado" : "confirmados"}`);
  if (c.naoEnviou) partes.push(`${c.naoEnviou} não enviou`);
  return partes.join(" · ");
}

export default async function Pagina({ searchParams }: { searchParams: Promise<SP> }) {
  const { tenant } = await exigirCliente();
  // O plano é checado aqui, no servidor, antes de qualquer consulta de dados.
  if (!recursosDoPlano(tenant.plano).historicoClientes) return <BloqueioPro negocio={tenant.nome} pedidos={vocabulario(tenant.tipo).Pedidos} />;

  const sp = await searchParams;
  const naoEnviou = um(sp.filtro) === "nao-enviou";
  const pagina = Math.min(40, Math.max(1, parseInt(um(sp.pagina), 10) || 1));
  const paginas = await Promise.all(Array.from({ length: pagina }, (_, i) => listarClientes(tenant.id, { naoEnviou, pagina: i + 1 })));
  const itens = paginas.flatMap((p) => p.itens);
  const temMais = paginas[paginas.length - 1].temMais;
  const vazioTotal = !naoEnviou && itens.length === 0;

  const chips: [string, boolean][] = [["Todos", false], ["Quem não enviou", true]];
  return (
    <div className="md:max-w-[640px]">
      <h1 className="m-0 text-2xl font-bold tracking-tight">{vocabulario(tenant.tipo).Pedidos}</h1>
      <AbasTopo pedidos={vocabulario(tenant.tipo).Pedidos} ativa="clientes" />
      {vazioTotal ? (
        <div className="mt-4 rounded-2xl border border-[#EBEBED] bg-white px-5 py-8 text-center">
          <p className="m-0 text-[17px] font-semibold">Nenhum cliente ainda.</p>
          <p className="m-0 mt-1.5 text-sm leading-normal text-[#52525B]">Quem pedir pelo site aparece aqui.</p>
        </div>
      ) : (
        <>
          <nav aria-label="Filtrar" className="flex gap-1 py-2.5">
            {chips.map(([rotulo, valor]) => (
              <Link
                key={rotulo}
                href={href(valor)}
                aria-current={naoEnviou === valor ? "true" : undefined}
                className={`inline-flex h-[34px] items-center rounded-[10px] px-3 text-[13px] ${naoEnviou === valor ? "border border-[#E4E4E7] bg-white font-semibold shadow-[0_1px_2px_rgba(24,24,27,0.06)]" : "font-medium text-[#52525B]"}`}
              >
                {rotulo}
              </Link>
            ))}
          </nav>
          {itens.length === 0 ? (
            <div className="rounded-2xl border border-[#EBEBED] bg-white px-5 py-8 text-center">
              <p className="m-0 text-[17px] font-semibold">Ninguém em &ldquo;Quem não enviou&rdquo;.</p>
              <Link href={href(false)} className="mt-5 inline-flex h-11 items-center justify-center rounded-[10px] border border-[#E4E4E7] px-5 text-sm font-medium">Ver todos</Link>
            </div>
          ) : (
            <ul className="m-0 list-none rounded-2xl border border-[#EBEBED] bg-white px-3.5 py-0">
              {itens.map((c) => (
                <li key={c.chave} className="border-b border-[#F0F0F1] last:border-b-0">
                  <Link href={`/painel/solicitacoes/clientes/${c.chave}`} className="flex min-h-[68px] items-center gap-3 px-0.5 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{c.nome}</span>
                      <span className="mt-0.5 block text-[13px] text-[#52525B]">{telefoneBonito(c.telefone)}</span>
                      <span className="mt-1 block text-xs text-[#71717A]">{resumo(c)}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs text-[#71717A]">Último pedido</span>
                      <span className="mt-0.5 block text-[13px] font-medium">{dataCurta(c.ultimoPedidoEm)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {temMais && (
            <Link href={href(naoEnviou, pagina + 1)} scroll={false} className="mt-2.5 flex h-11 w-full items-center justify-center rounded-[10px] border border-[#E4E4E7] bg-white text-sm font-medium">Ver mais</Link>
          )}
        </>
      )}
    </div>
  );
}
