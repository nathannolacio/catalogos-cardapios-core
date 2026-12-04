import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { carregarCatalogo } from "@/lib/api";
import { ForaDoAr, Indisponivel } from "@/components/estados";

export const revalidate = 30;

const SEM_INDEXAR: Metadata["robots"] = { index: false, follow: false };

export async function generateMetadata(): Promise<Metadata> {
  const r = await carregarCatalogo();
  if (r.estado === "catalogo") {
    const nome = r.catalogo.negocio.nome;
    return {
      title: `${nome} · serviços e preços`,
      description: `Serviços e preços de ${nome}.`,
      robots: r.catalogo.noindex ? SEM_INDEXAR : undefined,
    };
  }
  return { title: "Catálogo", robots: SEM_INDEXAR };
}

export default async function Page() {
  const r = await carregarCatalogo();
  switch (r.estado) {
    case "nao-encontrado":
      notFound();
    case "suspenso":
      return <Indisponivel />;
    case "fora":
      return <ForaDoAr />;
    case "catalogo":
      // Marcador: a vitrine é a task seguinte (#15).
      return (
        <main className="px-5 py-12">
          <h1 className="text-[22px] font-semibold">{r.catalogo.negocio.nome}</h1>
          <p className="mt-2 text-texto-2">Serviços e preços</p>
        </main>
      );
  }
}
