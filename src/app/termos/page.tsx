import { lerTermos, type Trecho } from "@/lib/termos";

export const metadata = { title: "Termos de uso" };

function Texto({ trechos }: { trechos: Trecho[] }) {
  return trechos.map((t, i) => (t.negrito ? <strong key={i} className="font-semibold text-[#18181B]">{t.texto}</strong> : t.texto));
}

function dataBr(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export default function TermosPublicos() {
  const termos = lerTermos();
  return (
    <div className="bg-[#F6F6F7]"><main className="mx-auto min-h-screen w-full max-w-[680px] px-4 py-10 text-[#18181B]">
      {termos.status !== "aprovado" && (
        <p className="m-0 mb-4 inline-block rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-medium text-[#52525B]">Em revisão</p>
      )}
      <h1 className="m-0 text-[26px] font-bold leading-[1.2] tracking-tight">{termos.titulo}</h1>
      <p className="m-0 mt-2 text-sm text-[#71717A]">Versão {termos.versao} · vigente desde {dataBr(termos.vigenteDesde)}</p>
      <div className="mt-5 flex flex-col gap-4 text-[15px] leading-relaxed text-[#3F3F46]">
        {termos.blocos.map((b, i) => {
          if (b.tipo === "secao") return <h2 key={i} className="m-0 mt-3 text-lg font-semibold text-[#18181B]">{b.titulo}</h2>;
          if (b.tipo === "lista") {
            return (
              <ul key={i} className="m-0 flex list-disc flex-col gap-1.5 pl-5">
                {b.itens.map((item, j) => <li key={j}><Texto trechos={item} /></li>)}
              </ul>
            );
          }
          return <p key={i} className="m-0"><Texto trechos={b.trechos} /></p>;
        })}
      </div>
    </main></div>
  );
}
