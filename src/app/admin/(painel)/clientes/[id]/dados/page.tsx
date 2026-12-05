import { exigirAdmin } from "@/lib/admin";
import { clienteOuNotFound } from "@/lib/admin-cliente";
import { precoParaInput } from "@/lib/formato";
import { DadosClienteForm } from "../dados-form";
import { RegrasVendaForm } from "../regras-venda-form";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdmin();
  const { id } = await params;
  const t = await clienteOuNotFound(id);
  const produtos = t.tipo === "produtos";

  return (
    <div className="space-y-6">
      <section className="cartao space-y-4">
        <h2 className="font-semibold">Dados do negócio</h2>
        <DadosClienteForm cliente={t} />
        {produtos && (
          <RegrasVendaForm
            id={t.id}
            inicial={{ modo: t.atacadoModo, valor: precoParaInput(t.atacadoValorCentavos), minimo: precoParaInput(t.pedidoMinimoCentavos) }}
          />
        )}
      </section>

    </div>
  );
}
