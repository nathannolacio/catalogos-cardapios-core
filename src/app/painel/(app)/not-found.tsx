import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="mx-auto max-w-[440px] py-10 text-center">
      <h1 className="m-0 text-2xl font-bold tracking-tight">Não encontrado</h1>
      <p className="m-0 mt-2 text-[15px] text-[#52525B]">Este item não existe ou foi apagado.</p>
      <Link href="/painel/catalogo" className="mt-5 inline-flex h-11 items-center rounded-xl border border-[#E4E4E7] bg-white px-4 text-sm font-medium">
        Voltar para o catálogo
      </Link>
    </div>
  );
}
