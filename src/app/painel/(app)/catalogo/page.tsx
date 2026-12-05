import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, servicos } from "@/db/schema";
import { exigirCliente } from "@/lib/cliente";
import { formatarDuracao, formatarPreco } from "@/lib/formato";
import { BotaoAcao } from "@/components/painel/botao-acao";
import { contarItens, usaDuracao, vocabulario, type Vocabulario } from "@/lib/vocabulario";
import { ListaServicos, type GrupoServicos } from "./lista-servicos";

export const dynamic = "force-dynamic";

const SEM = "sem";

export default async function Pagina({ searchParams }: { searchParams: Promise<{ categoria?: string | string[] }> }) {
  const { tenant, somenteLeitura } = await exigirCliente();
  const sp = await searchParams;
  const filtro = typeof sp.categoria === "string" ? sp.categoria : undefined;
  const v = vocabulario(tenant.tipo);
  const comDuracao = usaDuracao(tenant.tipo);

  // Mesma ordem usada por moverItem (ordem, criação, id).
  const [cats, servs] = await Promise.all([
    db.select().from(categorias).where(eq(categorias.tenantId, tenant.id)).orderBy(asc(categorias.ordem), asc(categorias.createdAt), asc(categorias.id)),
    db.select().from(servicos).where(eq(servicos.tenantId, tenant.id)).orderBy(asc(servicos.ordem), asc(servicos.createdAt), asc(servicos.id)),
  ]);

  const titulo = <h1 className="m-0 text-2xl font-bold tracking-tight md:text-[26px]">Catálogo</h1>;

  if (servs.length === 0) {
    return (
      <>
        {titulo}
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#EBEBED] bg-white px-5 pb-6 pt-9 text-center md:mx-auto md:max-w-md">
          <div aria-hidden="true" className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border border-[#EBEBED]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="1.7" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M17.5 14v7M14 17.5h7" strokeLinecap="round" /></svg>
          </div>
          <p className="m-0 mt-4 text-[17px] font-semibold">{v.semItens}</p>
          <p className="m-0 mt-1.5 max-w-[290px] text-sm leading-normal text-[#52525B]">Enquanto isso, seu site mostra Catálogo em montagem.</p>
          <div className="mt-[22px] flex flex-col self-stretch">
            <NovoServico v={v} somenteLeitura={somenteLeitura} className="h-12 w-full rounded-xl text-[15px]" />
          </div>
          <Link href="/painel/catalogo/categorias" className="mt-2 flex h-11 items-center justify-center self-stretch rounded-xl text-sm font-medium text-[#18181B] no-underline">
            Organizar em categorias (opcional)
          </Link>
        </div>
      </>
    );
  }

  const nomeCat = new Map(cats.map((c) => [c.id, c]));
  type Linha = (typeof servs)[number];
  const porCat = new Map<string, Linha[]>();
  for (const s of servs) {
    const k = s.categoriaId && nomeCat.has(s.categoriaId) ? s.categoriaId : SEM;
    porCat.set(k, [...(porCat.get(k) ?? []), s]);
  }

  const todos: GrupoServicos[] = cats.map((c) => ({ chave: c.id, titulo: c.nome, ativa: c.ativo, itens: [] }));
  const semCat: GrupoServicos = { chave: SEM, titulo: "Sem categoria", ativa: true, itens: [] };
  for (const g of [...todos, semCat]) {
    const lista = porCat.get(g.chave) ?? [];
    g.itens = lista.map((s, i) => ({
      id: s.id,
      nome: s.nome,
      preco: formatarPreco(s.precoCentavos),
      duracao: comDuracao ? formatarDuracao(s.duracaoMin) : null,
      fotoUrl: s.fotoUrl,
      ativo: s.ativo,
      categoria: g.titulo,
      categoriaAtiva: g.ativa,
      primeiro: i === 0,
      ultimo: i === lista.length - 1,
    }));
  }
  // "Sem categoria" só aparece se houver serviços sem categoria.
  const grupos = semCat.itens.length ? [...todos, semCat] : todos;
  const chaves = grupos.map((g) => g.chave);
  const ativo = filtro && chaves.includes(filtro) ? filtro : undefined;
  const visiveis = ativo ? grupos.filter((g) => g.chave === ativo) : grupos;

  const chips = [{ chave: "", titulo: "Todas" }, ...grupos.map((g) => ({ chave: g.chave, titulo: g.titulo }))];
  const ncat = cats.length;

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {titulo}
          <p className="m-0 mt-1 hidden text-sm text-[#52525B] md:block">
            {contarItens(v, servs.length)} em {ncat} {ncat === 1 ? "categoria" : "categorias"}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link href="/painel/catalogo/categorias" className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium text-[#18181B] no-underline shadow-[0_1px_2px_rgba(24,24,27,0.05)]">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
            Categorias
          </Link>
          <div className="hidden md:block">
            <NovoServico v={v} somenteLeitura={somenteLeitura} className="h-10 rounded-[10px] px-4 text-sm" tamanho={16} />
          </div>
        </div>
      </div>

      {ncat > 0 && (
        <nav aria-label="Filtrar por categoria" className="-mx-4 flex gap-1 overflow-x-auto whitespace-nowrap px-4 py-3 md:mx-0 md:px-0">
          {chips.map((c) => {
            const on = (ativo ?? "") === c.chave;
            return (
              <Link
                key={c.chave || "todas"}
                href={c.chave ? `/painel/catalogo?categoria=${c.chave}` : "/painel/catalogo"}
                aria-current={on ? "true" : undefined}
                className={`inline-flex h-9 shrink-0 items-center rounded-[10px] px-3 text-[13px] no-underline ${on ? "border border-[#E4E4E7] bg-white font-semibold text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.06)]" : "font-medium text-[#52525B]"}`}
              >
                {c.titulo}
              </Link>
            );
          })}
        </nav>
      )}

      <div className={ncat > 0 ? "" : "mt-4"}>
        <ListaServicos grupos={visiveis} somenteLeitura={somenteLeitura} vocab={v} comDuracao={comDuracao} />
      </div>

      <div className="fixed bottom-[92px] right-4 z-10 md:hidden">
        <NovoServico v={v} somenteLeitura={somenteLeitura} className="h-[50px] rounded-full px-5 text-[15px] shadow-[0_8px_24px_rgba(9,9,11,0.2)]" />
      </div>
    </>
  );
}

function IconeMais({ tamanho = 18 }: { tamanho?: number }) {
  return (
    <svg aria-hidden="true" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
  );
}

/** "Novo serviço" / "Novo produto": link normal; na suspensão vira botão desativado com a dica (botao-acao). */
function NovoServico({ v, somenteLeitura, className, tamanho = 18 }: { v: Vocabulario; somenteLeitura: boolean; className: string; tamanho?: number }) {
  if (somenteLeitura) {
    return (
      <BotaoAcao somenteLeitura variante="nenhuma" className={`inline-flex items-center justify-center gap-2 bg-[#18181B] font-semibold text-white disabled:opacity-50 ${className}`}>
        <IconeMais tamanho={tamanho} /> {v.novoItem}
      </BotaoAcao>
    );
  }
  return (
    <Link href="/painel/catalogo/servicos/novo" className={`inline-flex items-center justify-center gap-2 bg-[#18181B] font-semibold text-white no-underline ${className}`}>
      <IconeMais tamanho={tamanho} /> {v.novoItem}
    </Link>
  );
}
