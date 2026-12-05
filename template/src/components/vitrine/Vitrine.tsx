"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import type { Catalogo, ServicoPublico } from "@/lib/tipos";
import { buscarNosGrupos, MINIMO_BUSCA, montarAtalhos, montarGrupos, totalServicos } from "@/lib/vitrine";
import { termos } from "@/lib/busca";
import { contar, vocabulario } from "@/lib/vocabulario";
import { Indisponivel } from "@/components/estados";
import { AvisoFlutuante } from "@/components/solicitar/AvisoFlutuante";
import { Folha } from "@/components/solicitar/Folha";
import { FormularioSolicitacao } from "@/components/solicitar/FormularioSolicitacao";
import { SolicitacaoCriada, type Criada } from "@/components/solicitar/SolicitacaoCriada";
import { Atalhos } from "./Atalhos";
import { Busca } from "./Busca";
import { Destaque } from "./Destaque";
import { Cabecalho } from "./Cabecalho";
import { CartaoCategoria } from "./CartaoCategoria";
import { Contato } from "./Contato";
import { FaixaTopo } from "./FaixaTopo";
import { ItemServico } from "./ItemServico";

/** Vitrine + solicitação: guarda o serviço escolhido, os serviços removidos e o estado "suspensa". */
export function Vitrine({ catalogo }: { catalogo: Catalogo }) {
  const { negocio } = catalogo;
  const [escolhido, setEscolhido] = useState<ServicoPublico | null>(null);
  const [criada, setCriada] = useState<Criada | null>(null);
  const [removidos, setRemovidos] = useState<string[]>([]);
  const [suspensa, setSuspensa] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  // 500 itens: a digitação não espera o filtro (007, borda "Muitos itens").
  const consulta = useDeferredValue(busca);
  const v = vocabulario(catalogo.tipo);

  const visivel = useMemo<Catalogo>(
    () => ({
      ...catalogo,
      categorias: catalogo.categorias.map((c) => ({
        ...c,
        servicos: c.servicos.filter((s) => !removidos.includes(s.id)),
      })),
      semCategoria: catalogo.semCategoria.filter((s) => !removidos.includes(s.id)),
    }),
    [catalogo, removidos],
  );
  const grupos = montarGrupos(visivel, v.outros);
  const atalhos = montarAtalhos(grupos);
  const modoAtacado = catalogo.regrasVenda?.atacado ?? "nao";
  const podeSolicitar = !!negocio.whatsapp;
  // 007 r9: busca só com 15 ou mais itens visíveis; r11: atalhos somem enquanto há texto.
  const comBusca = totalServicos(grupos) >= MINIMO_BUSCA;
  const buscando = comBusca && termos(consulta).length > 0;
  const resultados = buscando ? buscarNosGrupos(grupos, consulta) : [];
  const escolher = (sv: ServicoPublico) => {
    setAviso(null);
    setCriada(null);
    setEscolhido(sv);
  };

  const fechar = useCallback(() => {
    setEscolhido(null);
    setCriada(null);
  }, []);
  const fecharAviso = useCallback(() => setAviso(null), []);

  if (suspensa) return <Indisponivel />;

  return (
    <div className="pb-10 md:pb-24">
      <div className="mx-auto max-w-[1128px]">
        <Cabecalho nome={negocio.nome} subtitulo={v.subtitulo} />
      </div>
      <FaixaTopo regras={catalogo.regrasVenda} />
      <Atalhos
        atalhos={comBusca && busca.trim() ? [] : atalhos}
        topo={comBusca ? <Busca valor={busca} onMudar={setBusca} rotulo={v.buscar} /> : undefined}
      />
      <div className="mx-auto flex max-w-[1128px] flex-col gap-3 px-3 pt-1 md:flex-row md:items-start md:gap-6 md:px-6 md:pt-4 xl:px-0">
        <main className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
          <p role="status" aria-live="polite" className="sr-only">
            {buscando && resultados.length > 0 ? contar(v, resultados.length) : ""}
          </p>
          {buscando ? (
            resultados.length > 0 ? (
              <CartaoCategoria id="resultados" titulo="Resultados" total={resultados.length} contagem={contar(v, resultados.length)}>
                {resultados.map(({ servico: s, categoria }) => (
                  <ItemServico
                    key={s.id}
                    servico={s}
                    nome={<Destaque texto={s.nome} consulta={consulta} />}
                    categoria={categoria}
                    rotuloBotao={v.botao}
                    modoAtacado={modoAtacado}
                    podeSolicitar={podeSolicitar}
                    onSolicitar={escolher}
                  />
                ))}
              </CartaoCategoria>
            ) : (
              <section role="status" className="flex flex-col items-center rounded-cartao border border-borda bg-superficie px-6 py-9 text-center">
                <p className="max-w-[300px] text-[15px] leading-normal wrap-break-word text-texto-2">{v.nenhumEncontrado(consulta.trim())}</p>
                <button
                  type="button"
                  onClick={() => setBusca("")}
                  className="mt-4 h-11 cursor-pointer rounded-controle border border-borda-forte bg-superficie px-4 text-sm font-medium text-texto shadow-controle"
                >
                  Limpar busca
                </button>
              </section>
            )
          ) : (
            grupos.map((g) => (
              <CartaoCategoria
                key={g.id}
                id={g.id}
                titulo={g.titulo}
                total={g.servicos.length}
                rotulo={v.rotuloLista}
                contagem={contar(v, g.servicos.length)}
              >
                {g.servicos.map((s) => (
                  <ItemServico
                    key={s.id}
                    servico={s}
                    modoAtacado={modoAtacado}
                    rotuloBotao={v.botao}
                    podeSolicitar={podeSolicitar}
                    onSolicitar={escolher}
                  />
                ))}
              </CartaoCategoria>
            ))
          )}
        </main>
        <div className="mt-3 md:sticky md:top-[76px] md:mt-0 md:w-[340px] md:shrink-0">
          <Contato negocio={negocio} />
        </div>
      </div>

      <Folha aberta={!!escolhido} onFechar={fechar} titulo={criada ? undefined : v.tituloFolha}>
        {escolhido &&
          (criada ? (
            <SolicitacaoCriada criada={criada} negocio={negocio.nome} whatsapp={negocio.whatsapp} titulo={v.criada} />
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
                setAviso(v.itemIndisponivel);
              }}
            />
          ))}
      </Folha>
      <AvisoFlutuante mensagem={aviso} onFechar={fecharAviso} />
    </div>
  );
}
