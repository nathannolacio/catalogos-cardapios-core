import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirCliente } from "@/lib/cliente";
import { recursosDoPlano } from "@/lib/tenant";
import { chaveTelefone, historico, linkWhatsapp } from "@/lib/solicitacoes-painel";
import { dataCurta, telefoneBonito } from "@/lib/data-painel";
import { PilulaSituacao } from "@/components/painel/pilula-situacao";
import { BloqueioPro } from "../bloqueio-pro";
import { vocabulario } from "@/lib/vocabulario";

export default async function Pagina({ params }: { params: Promise<{ chave: string }> }) {
  const { tenant } = await exigirCliente();
  // Plano checado no servidor antes de qualquer consulta (Start não vê dados do Pro nem pelo endereço).
  if (!recursosDoPlano(tenant.plano).historicoClientes) return <BloqueioPro negocio={tenant.nome} pedidos={vocabulario(tenant.tipo).Pedidos} />;

  const { chave } = await params;
  if (!/^\d{8,13}$/.test(chave) || chaveTelefone(chave) !== chave) notFound();
  const pedidos = await historico(tenant.id, chave); // sempre filtrado pelo tenant da sessão
  if (pedidos.length === 0) notFound();

  const atual = pedidos[0];
  const confirmados = pedidos.filter((p) => p.status === "confirmado").length;
  const naoEnviou = pedidos.filter((p) => p.status === "nao_enviou").length;
  const caixas: [string, number][] = [["Pedidos", pedidos.length], ["Confirmados", confirmados], ["Não enviou", naoEnviou]];

  return (
    <div className="md:max-w-[640px]">
      <div className="mb-3 flex items-center gap-1">
        <Link href="/painel/solicitacoes/clientes" aria-label="Voltar para clientes" className="-ml-3 flex h-11 w-11 items-center justify-center">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </Link>
        <h1 className="m-0 min-w-0 truncate text-[17px] font-semibold md:text-2xl md:font-bold md:tracking-tight">{atual.nome}</h1>
      </div>

      <section className="rounded-2xl border border-[#EBEBED] bg-white p-4">
        <p className="m-0 text-[15px] text-[#3F3F46]">{telefoneBonito(atual.telefone)}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {caixas.map(([rotulo, n]) => (
            <div key={rotulo} className="rounded-xl border border-[#EBEBED] p-2.5">
              <p className="m-0 text-xs text-[#52525B]">{rotulo}</p>
              <p className="m-0 mt-0.5 text-base font-bold">{n}</p>
            </div>
          ))}
        </div>
        <a href={linkWhatsapp(atual.telefone)} target="_blank" rel="noopener noreferrer" className="mt-3 flex h-[46px] items-center justify-center rounded-xl bg-[#18181B] text-[15px] font-semibold text-white">Conversar no WhatsApp</a>
      </section>

      <p className="m-0 mx-1 mb-0 mt-4 text-sm font-semibold">Pedidos</p>
      <ul className="m-0 mt-3 list-none rounded-2xl border border-[#EBEBED] bg-white px-3.5 py-0">
        {pedidos.map((p) => (
          <li key={p.id} className="border-b border-[#F0F0F1] last:border-b-0">
            <Link href={`/painel/solicitacoes/${p.id}`} className="flex min-h-[60px] items-center gap-3 px-0.5 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{p.servicoNome ?? vocabulario(tenant.tipo).itemRemovido}</span>
                <span className="mt-0.5 block text-xs text-[#71717A]">#{p.codigo} · {dataCurta(p.createdAt)}</span>
              </span>
              <PilulaSituacao status={p.status} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
