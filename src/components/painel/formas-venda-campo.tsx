"use client";

import { useCallback, useState } from "react";
import type { AtacadoModo } from "@/db/schema";
import { FolhaConfirmacao } from "@/components/painel/folha-confirmacao";
import { Segmentado } from "@/components/painel/segmentado";
import {
  MAX_FORMAS,
  SUGESTOES_FORMA,
  adicionarForma,
  moverForma,
  pilulaAtiva,
  podeAdicionar,
  podeApagar,
  removerForma,
  type FormaForm,
} from "@/lib/formas-form";

const entrada = "h-[46px] w-full rounded-[10px] border bg-white px-3.5 text-base text-[#18181B] outline-none focus:border-[#18181B]";
const botaoIcone = "flex h-11 w-11 items-center justify-center rounded-[10px] text-[#52525B] hover:bg-[#F4F4F5] disabled:opacity-30 disabled:hover:bg-transparent";
const svg = { "aria-hidden": true, width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Seção "Formas de venda" do formulário do produto (painel e admin): um cartão por forma. */
export function FormasVendaCampo({
  formas,
  onChange,
  modo,
  erros,
  desativado = false,
  idBase = "fv",
}: {
  formas: FormaForm[];
  /** `estrutura` = adicionou, apagou ou moveu (os erros por índice deixam de valer). */
  onChange: (formas: FormaForm[], estrutura: boolean) => void;
  modo: AtacadoModo;
  /** Erros por campo, com chaves `formas` e `formas.N.campo`. */
  erros: Record<string, string>;
  desativado?: boolean;
  idBase?: string;
}) {
  const [apagar, setApagar] = useState<number | null>(null);
  const fechar = useCallback(() => setApagar(null), []);

  const mudar = (i: number, p: Partial<FormaForm>) => onChange(formas.map((f, j) => (j === i ? { ...f, ...p } : f)), false);
  const erro = (i: number, c: string) => erros[`formas.${i}.${c}`];
  const msg = (i: number, c: string) =>
    erro(i, c) ? <p role="alert" id={`${idBase}-e-${i}-${c}`} className="m-0 text-[13px] text-[#B91C1C]">{erro(i, c)}</p> : null;
  const borda = (i: number, c: string) => (erro(i, c) ? "border-[#DC2626]" : "border-[#E4E4E7]");
  const campoReais = (i: number, c: "preco" | "atacado", rotulo: string, valor: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${idBase}-${i}-${c}`} className="text-sm font-medium">{rotulo}</label>
      <div className={`flex h-[46px] items-center overflow-hidden rounded-[10px] border bg-white focus-within:border-[#18181B] ${borda(i, c)}`}>
        <span className="pl-3.5 pr-1 text-base text-[#52525B]">R$</span>
        <input
          id={`${idBase}-${i}-${c}`}
          type="text"
          inputMode="decimal"
          value={valor}
          placeholder="0,00"
          disabled={desativado}
          aria-invalid={!!erro(i, c)}
          aria-describedby={erro(i, c) ? `${idBase}-e-${i}-${c}` : undefined}
          onChange={(e) => mudar(i, { [c]: e.target.value })}
          className="h-11 min-w-0 flex-1 border-0 bg-transparent pl-1 pr-3.5 text-base text-[#18181B] outline-none"
        />
      </div>
      {msg(i, c)}
    </div>
  );

  return (
    <section aria-labelledby={`${idBase}-titulo`} className="flex min-w-0 flex-col gap-3">
      <div>
        <h2 id={`${idBase}-titulo`} className="m-0 text-base font-semibold">Formas de venda</h2>
        <p className="m-0 mt-0.5 text-[13px] text-[#71717A]">A primeira é a principal e dá o preço mostrado na lista.</p>
      </div>
      {erros.formas && <p role="alert" className="m-0 text-[13px] text-[#B91C1C]">{erros.formas}</p>}

      {formas.map((f, i) => (
        <div key={f.chave} role="group" aria-label={`Forma de venda ${i + 1}`} className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-[#EBEBED] bg-white p-4">
          <div className="flex items-center gap-1">
            <span className="text-sm font-semibold">Forma {i + 1}</span>
            {i === 0 && <span className="inline-flex h-5 items-center rounded-full bg-[#18181B] px-2 text-[11px] font-semibold text-white">Principal</span>}
            <span className="flex-1" />
            <button type="button" aria-label={`Subir forma ${i + 1}`} disabled={desativado || i === 0} onClick={() => onChange(moverForma(formas, i, "cima"), true)} className={botaoIcone}>
              <svg {...svg}><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </button>
            <button type="button" aria-label={`Descer forma ${i + 1}`} disabled={desativado || i === formas.length - 1} onClick={() => onChange(moverForma(formas, i, "baixo"), true)} className={botaoIcone}>
              <svg {...svg}><path d="M12 5v14M5 12l7 7 7-7" /></svg>
            </button>
            <button type="button" aria-label={`Apagar forma ${i + 1}`} disabled={desativado || !podeApagar(formas)} onClick={() => setApagar(i)} className={`${botaoIcone} !text-[#B91C1C]`}>
              <svg {...svg}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${idBase}-${i}-nome`} className="text-sm font-medium">Nome da forma</label>
            <input
              id={`${idBase}-${i}-nome`}
              type="text"
              value={f.nome}
              maxLength={40}
              autoComplete="off"
              disabled={desativado}
              aria-invalid={!!erro(i, "nome")}
              aria-describedby={erro(i, "nome") ? `${idBase}-e-${i}-nome` : undefined}
              onChange={(e) => mudar(i, { nome: e.target.value })}
              className={`${entrada} ${borda(i, "nome")}`}
            />
            {msg(i, "nome")}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sugestões de nome">
              {SUGESTOES_FORMA.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={desativado}
                  aria-pressed={pilulaAtiva(f.nome, s)}
                  onClick={() => mudar(i, { nome: s })}
                  className={`h-8 rounded-full border px-3 text-[13px] font-medium disabled:opacity-50 ${pilulaAtiva(f.nome, s) ? "border-[#18181B] bg-[#18181B] text-white" : "border-[#E4E4E7] bg-white text-[#52525B]"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${idBase}-${i}-detalhe`} className="text-sm font-medium">Detalhe <span className="font-normal text-[#71717A]">(opcional)</span></label>
            <input
              id={`${idBase}-${i}-detalhe`}
              type="text"
              value={f.detalhe}
              maxLength={40}
              autoComplete="off"
              placeholder="Ex.: com 12 unidades"
              disabled={desativado}
              aria-invalid={!!erro(i, "detalhe")}
              aria-describedby={erro(i, "detalhe") ? `${idBase}-e-${i}-detalhe` : undefined}
              onChange={(e) => mudar(i, { detalhe: e.target.value })}
              className={`${entrada} ${borda(i, "detalhe")}`}
            />
            {msg(i, "detalhe")}
          </div>

          <div className="flex flex-col gap-2">
            <p className="m-0 text-sm font-medium">Preço</p>
            <Segmentado
              rotulo={`Tipo de preço da forma ${i + 1}`}
              valor={f.sobConsulta ? "consulta" : "valor"}
              desativado={desativado}
              onChange={(x) => mudar(i, { sobConsulta: x === "consulta" })}
              opcoes={[
                { valor: "valor", rotulo: "Valor" },
                { valor: "consulta", rotulo: "Sob consulta" },
              ]}
            />
            {f.sobConsulta ? (
              <p className="m-0 text-[13px] text-[#71717A]">O site mostra “Sob consulta” no lugar do valor.</p>
            ) : (
              <>
                {campoReais(i, "preco", "Valor em reais", f.preco)}
                {modo !== "nao" && (
                  <div className="flex flex-col gap-3 rounded-xl bg-[#F4F4F5] p-3">
                    {campoReais(i, "atacado", "Preço de atacado (opcional)", f.atacado)}
                    {modo === "quantidade" && (
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`${idBase}-${i}-atacadoQtd`} className="text-sm font-medium">A partir de</label>
                        <div className={`flex h-[46px] items-center overflow-hidden rounded-[10px] border bg-white focus-within:border-[#18181B] ${borda(i, "atacadoQtd")}`}>
                          <input
                            id={`${idBase}-${i}-atacadoQtd`}
                            type="text"
                            inputMode="numeric"
                            value={f.atacadoQtd}
                            placeholder="10"
                            disabled={desativado}
                            aria-invalid={!!erro(i, "atacadoQtd")}
                            aria-describedby={erro(i, "atacadoQtd") ? `${idBase}-e-${i}-atacadoQtd` : undefined}
                            onChange={(e) => mudar(i, { atacadoQtd: e.target.value })}
                            className="h-11 min-w-0 flex-1 border-0 bg-transparent pl-3.5 pr-1 text-base text-[#18181B] outline-none"
                          />
                          <span className="pl-1 pr-3.5 text-base text-[#52525B]">unidades</span>
                        </div>
                        {msg(i, "atacadoQtd")}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ))}

      {podeAdicionar(formas) && (
        <button
          type="button"
          disabled={desativado}
          onClick={() => onChange(adicionarForma(formas), true)}
          className="flex h-12 items-center justify-center rounded-xl border border-dashed border-[#D4D4D8] bg-white text-sm font-medium text-[#18181B] disabled:opacity-50"
        >
          Adicionar forma de venda ({formas.length} de {MAX_FORMAS})
        </button>
      )}

      {apagar !== null && formas[apagar] && (
        <FolhaConfirmacao
          titulo={`Apagar a forma ${formas[apagar].nome.trim() ? `“${formas[apagar].nome.trim()}”` : apagar + 1}?`}
          texto="Ela sai do produto quando você salvar. Os pedidos já recebidos continuam como estavam."
          confirmar="Apagar forma"
          onConfirmar={() => {
            onChange(removerForma(formas, apagar), true);
            setApagar(null);
          }}
          onCancelar={fechar}
        />
      )}
    </section>
  );
}
