import type { TipoCatalogo } from "@/db/schema";

const OPCOES: { valor: TipoCatalogo; titulo: string; explicacao: string }[] = [
  { valor: "servicos", titulo: "Serviços", explicacao: "Quem atende com hora marcada: cílios, unhas, estética. Mostra duração e recebe solicitações." },
  { valor: "produtos", titulo: "Produtos", explicacao: "Quem vende itens: doceria, distribuidora, loja. Recebe pedidos." },
];

/** Cartões de opção (rádio grande com título e explicação) do tipo do catálogo. */
export function OpcoesTipo({
  atual,
  travado = false,
  onEscolher,
}: {
  atual?: TipoCatalogo;
  travado?: boolean;
  onEscolher?: (v: TipoCatalogo) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {OPCOES.map((o) => (
        <label
          key={o.valor}
          className={`flex items-start gap-3 rounded-principal border border-borda-forte bg-superficie p-3.5 has-[:checked]:border-destaque ${travado ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
        >
          <input
            type="radio"
            name="tipo"
            value={o.valor}
            defaultChecked={atual === o.valor}
            disabled={travado}
            onChange={() => onEscolher?.(o.valor)}
            className="mt-1 h-5 w-5 shrink-0 accent-destaque"
          />
          <span>
            <span className="block text-sm font-semibold">{o.titulo}</span>
            <span className="mt-0.5 block text-[13px] text-texto-2">{o.explicacao}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
