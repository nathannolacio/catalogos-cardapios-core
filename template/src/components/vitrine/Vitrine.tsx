"use client";

import { useCallback, useMemo, useState } from "react";
import type { Catalogo, ServicoPublico } from "@/lib/tipos";
import { montarAtalhos, montarGrupos } from "@/lib/vitrine";
import { MSG } from "@/lib/solicitacao";
import { Indisponivel } from "@/components/estados";
import { AvisoFlutuante } from "@/components/solicitar/AvisoFlutuante";
import { Folha } from "@/components/solicitar/Folha";
import { FormularioSolicitacao } from "@/components/solicitar/FormularioSolicitacao";
import { SolicitacaoCriada, type Criada } from "@/components/solicitar/SolicitacaoCriada";
import { Atalhos } from "./Atalhos";
import { Cabecalho } from "./Cabecalho";
import { CartaoCategoria } from "./CartaoCategoria";
import { Contato } from "./Contato";
import { ItemServico } from "./ItemServico";

/** Vitrine + solicitação: guarda o serviço escolhido, os serviços removidos e o estado "suspensa". */
export function Vitrine({ catalogo }: { catalogo: Catalogo }) {
  const { negocio } = catalogo;
  const [escolhido, setEscolhido] = useState<ServicoPublico | null>(null);
  const [criada, setCriada] = useState<Criada | null>(null);
  const [removidos, setRemovidos] = useState<string[]>([]);
  const [suspensa, setSuspensa] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const visivel = useMemo<Catalogo>(
    () => ({
      ...catalogo,
      categorias: catalogo.categorias.map((c) => ({ ...c, servicos: c.servicos.filter((s) => !removidos.includes(s.id)) })),
      semCategoria: catalogo.semCategoria.filter((s) => !removidos.includes(s.id)),
    }),
    [catalogo, removidos],
  );
  const grupos = montarGrupos(visivel);
  const atalhos = montarAtalhos(grupos);
  const podeSolicitar = !!negocio.whatsapp;

  const fechar = useCallback(() => {
    setEscolhido(null);
    setCriada(null);
  }, []);
  const fecharAviso = useCallback(() => setAviso(null), []);

  if (suspensa) return <Indisponivel />;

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
                <ItemServico
                  key={s.id}
                  servico={s}
                  podeSolicitar={podeSolicitar}
                  onSolicitar={(sv) => {
                    setAviso(null);
                    setCriada(null);
                    setEscolhido(sv);
                  }}
                />
              ))}
            </CartaoCategoria>
          ))}
        </main>
        <div className="mt-3 md:sticky md:top-[76px] md:mt-0 md:w-[340px] md:shrink-0">
          <Contato negocio={negocio} />
        </div>
      </div>

      <Folha aberta={!!escolhido} onFechar={fechar} titulo={criada ? undefined : "Solicitar serviço"}>
        {escolhido &&
          (criada ? (
            <SolicitacaoCriada criada={criada} negocio={negocio.nome} whatsapp={negocio.whatsapp} />
          ) : (
            <FormularioSolicitacao
              servico={escolhido}
              slug={catalogo.slug}
              negocio={negocio.nome}
              onFechar={fechar}
              onCriada={setCriada}
              onSuspenso={() => setSuspensa(true)}
              onServicoIndisponivel={() => {
                setRemovidos((r) => [...r, escolhido.id]);
                fechar();
                setAviso(MSG.servicoIndisponivel);
              }}
            />
          ))}
      </Folha>
      <AvisoFlutuante mensagem={aviso} onFechar={fecharAviso} />
    </div>
  );
}
