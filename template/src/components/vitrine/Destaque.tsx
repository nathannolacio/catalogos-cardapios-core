import { trechos } from "@/lib/busca";

/** 007: trecho achado pela busca com fundo cinza. */
export function Destaque({ texto, consulta }: { texto: string; consulta: string }) {
  return (
    <>
      {trechos(texto, consulta).map((t, i) =>
        t.destaque ? (
          <mark key={i} className="rounded-[3px] bg-etiqueta px-px text-inherit">
            {t.texto}
          </mark>
        ) : (
          <span key={i}>{t.texto}</span>
        ),
      )}
    </>
  );
}
