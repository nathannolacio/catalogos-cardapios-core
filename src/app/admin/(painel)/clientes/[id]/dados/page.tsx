import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { precoParaInput } from "@/lib/formato";
import { DadosClienteForm } from "./dados-form";
import { RegrasVendaForm } from "./regras-venda-form";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const produtos = t.tipo === "produtos";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <h1 className="m-0 px-1 text-[22px] font-bold tracking-tight">Dados e regras</h1>
      <DadosClienteForm cliente={t} />
      {produtos && (
        <RegrasVendaForm
          id={t.id}
          inicial={{ modo: t.atacadoModo, valor: precoParaInput(t.atacadoValorCentavos), minimo: precoParaInput(t.pedidoMinimoCentavos) }}
        />
      )}
    </div>
  );
}
