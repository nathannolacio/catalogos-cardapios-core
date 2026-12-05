import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { carregarCatalogo } from "@/lib/api";
import { EmMontagem, ForaDoAr, Indisponivel } from "@/components/estados";
import { Vitrine } from "@/components/vitrine/Vitrine";
import { montarGrupos } from "@/lib/vitrine";
import { vocabulario } from "@/lib/vocabulario";

export const revalidate = 30;

const SEM_INDEXAR: Metadata["robots"] = { index: false, follow: false };

export async function generateMetadata(): Promise<Metadata> {
  const r = await carregarCatalogo();
  if (r.estado === "catalogo") {
    const nome = r.catalogo.negocio.nome;
    const v = vocabulario(r.catalogo.tipo);
    return {
      title: v.metaTitulo(nome),
      description: v.metaDescricao(nome),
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
      return montarGrupos(r.catalogo).length === 0 ? (
        <EmMontagem catalogo={r.catalogo} />
      ) : (
        <Vitrine catalogo={r.catalogo} />
      );
  }
}
