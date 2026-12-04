import type { Catalogo } from "@/lib/tipos";
import { montarAtalhos, montarGrupos } from "@/lib/vitrine";
import { Atalhos } from "./Atalhos";
import { Cabecalho } from "./Cabecalho";
import { CartaoCategoria } from "./CartaoCategoria";
import { Contato } from "./Contato";
import { ItemServico } from "./ItemServico";

export function Vitrine({ catalogo }: { catalogo: Catalogo }) {
  const { negocio } = catalogo;
  const grupos = montarGrupos(catalogo);
  const atalhos = montarAtalhos(grupos);
  const podeSolicitar = !!negocio.whatsapp;

  return (
    <div className="pb-10 md:pb-24">
      <div className="mx-auto max-w-[1128px]">
        <Cabecalho nome={negocio.nome} />
      </div>
      <Atalhos atalhos={atalhos} />
      <div className="mx-auto flex max-w-[1128px] flex-col gap-3 px-3 pt-1 md:flex-row md:items-start md:gap-6 md:px-6 md:pt-4 xl:px-0">
        <main className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
          {grupos.map((g) => (
            <CartaoCategoria key={g.id} id={g.id} titulo={g.titulo} total={g.servicos.length}>
              {g.servicos.map((s) => (
                <ItemServico key={s.id} servico={s} podeSolicitar={podeSolicitar} />
              ))}
            </CartaoCategoria>
          ))}
        </main>
        <div className="mt-3 md:sticky md:top-[76px] md:mt-0 md:w-[340px] md:shrink-0">
          <Contato negocio={negocio} />
        </div>
      </div>
    </div>
  );
}
