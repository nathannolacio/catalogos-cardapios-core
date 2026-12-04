import type { NegocioPublico } from "@/lib/tipos";
import { soDigitos } from "@/lib/formato";

const traco = {
  "aria-hidden": true,
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function IconeWhatsapp({ tamanho = 18 }: { tamanho?: number }) {
  return (
    <svg {...traco} width={tamanho} height={tamanho} strokeWidth={1.8}>
      <path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1Z" />
    </svg>
  );
}

export function urlWhatsapp(numero: string): string {
  return `https://wa.me/${soDigitos(numero)}`;
}

export function BotaoWhatsapp({ numero, grande = false }: { numero: string; grande?: boolean }) {
  return (
    <a
      href={urlWhatsapp(numero)}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex h-12 items-center justify-center gap-2.5 rounded-principal bg-destaque font-semibold text-superficie no-underline ${
        grande ? "mt-7 self-stretch text-base" : "text-[15px]"
      }`}
    >
      <IconeWhatsapp tamanho={grande ? 20 : 18} />
      Chamar no WhatsApp
    </a>
  );
}

function Linha({
  icone,
  rotulo,
  ultimo,
  simples,
  children,
}: {
  icone: React.ReactNode;
  rotulo: string;
  ultimo: boolean;
  simples: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={`flex py-3.5 ${simples ? "gap-3.5 md:py-4" : "gap-3 md:gap-3.5"} ${
        ultimo ? "" : simples ? "border-b border-borda-forte" : "border-b border-divisor md:border-borda-forte"
      }`}
    >
      <span
        aria-hidden="true"
        className={
          simples
            ? "mt-px flex size-5 shrink-0 items-center justify-center text-texto-2"
            : "flex size-9 shrink-0 items-center justify-center rounded-controle border border-borda text-texto-2 md:mt-px md:size-5 md:rounded-none md:border-0"
        }
      >
        {icone}
      </span>
      <div className="min-w-0">
        <p className={simples ? "text-[13px] text-texto-2" : "text-xs text-texto-3 md:text-[13px] md:text-texto-2"}>{rotulo}</p>
        {children}
      </div>
    </li>
  );
}

/** Só campos preenchidos. Com `semWhatsapp`, o botão não aparece (Em montagem já o mostra no centro). */
export function Contato({
  negocio,
  semWhatsapp = false,
  simples = false,
}: {
  negocio: NegocioPublico;
  semWhatsapp?: boolean;
  /** Ícones sem caixa e rótulo 13 px em qualquer largura (tela Em montagem). */
  simples?: boolean;
}) {
  const instagram = negocio.instagram?.trim();
  const endereco = negocio.endereco?.trim();
  const horario = negocio.horario?.trim();
  const whatsapp = semWhatsapp ? null : negocio.whatsapp;
  const linhas: { chave: string; rotulo: string; icone: React.ReactNode; conteudo: React.ReactNode }[] = [];

  if (instagram) {
    const usuario = instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "");
    linhas.push({
      chave: "instagram",
      rotulo: "Instagram",
      icone: (
        <svg {...traco}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="0.8" fill="currentColor" />
        </svg>
      ),
      conteudo: (
        <a href={`https://instagram.com/${usuario}`} target="_blank" rel="noopener noreferrer" className="underline text-[15px] font-medium wrap-break-word">
          @{usuario}
        </a>
      ),
    });
  }
  if (endereco) {
    linhas.push({
      chave: "endereco",
      rotulo: "Endereço",
      icone: (
        <svg {...traco}>
          <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
      ),
      conteudo: (
        <>
          <p className={`mt-0.5 text-[15px] leading-[1.45] wrap-break-word ${negocio.mapsUrl ? "mb-1 md:mb-1.5" : ""}`}>{endereco}</p>
          {negocio.mapsUrl && (
            <a href={negocio.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline text-sm font-medium">
              Ver no mapa
            </a>
          )}
        </>
      ),
    });
  }
  if (horario) {
    linhas.push({
      chave: "horario",
      rotulo: "Horário",
      icone: (
        <svg {...traco}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
      conteudo: <p className="mt-0.5 text-[15px] leading-[1.55] whitespace-pre-line wrap-break-word">{horario}</p>,
    });
  }

  if (!whatsapp && linhas.length === 0) return null;

  return (
    <section
      aria-labelledby="contato"
      className={`rounded-cartao border border-borda bg-superficie px-4 pt-[18px] ${simples ? "pb-1" : "pb-2 md:p-6 md:pb-4"}`}
    >
      <h2 id="contato" className="mb-3.5 text-[17px] font-semibold tracking-[-0.01em] md:mb-[18px] md:text-[18px]">
        Contato
      </h2>
      {whatsapp && <BotaoWhatsapp numero={whatsapp} />}
      {linhas.length > 0 && (
        <ul className={whatsapp ? "mt-2 md:mt-4" : ""}>
          {linhas.map((l, i) => (
            <Linha key={l.chave} icone={l.icone} rotulo={l.rotulo} ultimo={i === linhas.length - 1} simples={simples}>
              {l.conteudo}
            </Linha>
          ))}
        </ul>
      )}
    </section>
  );
}
