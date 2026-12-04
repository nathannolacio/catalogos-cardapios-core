"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export const MSG_FOTO = "Use uma foto JPG, PNG ou HEIC de até 10 MB.";
export const FOTO_ENTRADA_MAX = 10 * 1024 * 1024;
const LADO_MAX = 1600;
const QUALIDADE = 0.8;

const TIPOS = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const EXTENSOES = /\.(jpe?g|png|webp|heic|heif)$/i;

/** Aceita pelo tipo ou, quando o navegador não informa (HEIC), pela extensão. */
export function tipoAceito(f: { type: string; name: string }) {
  return f.type ? TIPOS.includes(f.type.toLowerCase()) : EXTENSOES.test(f.name);
}

/** Reduz no canvas: lado maior 1600 px, JPEG 0,8 (ADR-008). Lança se o navegador não decodifica. */
export async function reduzirFoto(arquivo: File): Promise<File> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  try {
    const escala = Math.min(1, LADO_MAX / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * escala));
    const h = Math.max(1, Math.round(bmp.height * escala));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("sem canvas");
    ctx.fillStyle = "#fff"; // PNG com transparência vira fundo branco no JPEG
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", QUALIDADE));
    if (!blob) throw new Error("sem blob");
    return new File([blob], "foto.jpg", { type: "image/jpeg" });
  } finally {
    bmp.close();
  }
}

type Props = {
  /** Foto já salva (URL), se houver. */
  urlAtual: string | null;
  /** Foto nova, já reduzida (null = nenhuma escolhida). */
  arquivo: File | null;
  /** Marcada para remover (só vale quando há foto salva). */
  removida: boolean;
  onEscolher: (f: File) => void;
  onRemover: () => void;
  erro?: string;
  desativado?: boolean;
};

/** Foto do serviço: um botão abre câmera ou galeria; a imagem é reduzida antes de ir para o servidor. */
export function CampoFoto({ urlAtual, arquivo, removida, onEscolher, onRemover, erro, desativado }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [lendo, setLendo] = useState(false);

  const previa = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : null), [arquivo]);
  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);

  async function escolher(f: File | undefined) {
    if (!f) return;
    setMsg("");
    if (f.size > FOTO_ENTRADA_MAX || !tipoAceito(f)) {
      setMsg(MSG_FOTO);
      return;
    }
    setLendo(true);
    try {
      onEscolher(await reduzirFoto(f));
    } catch {
      setMsg(MSG_FOTO);
    } finally {
      setLendo(false);
    }
  }

  const imagem = previa ?? (removida ? null : urlAtual);
  const temFoto = !!imagem;
  const aviso = msg || erro;

  return (
    <section className="rounded-2xl border border-[#EBEBED] bg-white p-4">
      <div className="flex items-center gap-3.5">
        <div
          role="img"
          aria-label={temFoto ? "Foto do serviço" : "Serviço sem foto"}
          className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-xl bg-[#ECE7E1] bg-cover bg-center"
          style={imagem ? { backgroundImage: `url("${imagem}")` } : undefined}
        >
          {!temFoto && (
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#A8A29E" strokeWidth="1.6" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle cx="12" cy="13" r="3.5" /></svg>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <input
            ref={entrada}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
            className="sr-only"
            tabIndex={-1}
            aria-label="Escolher foto"
            onChange={(e) => {
              void escolher(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={desativado || lendo}
            onClick={() => entrada.current?.click()}
            className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-[#E4E4E7] bg-white text-sm font-medium text-[#18181B] disabled:opacity-50"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle cx="12" cy="13" r="3.5" /></svg>
            {lendo ? "Preparando…" : temFoto ? "Trocar foto" : "Escolher foto"}
          </button>
          {temFoto && (
            <button
              type="button"
              disabled={desativado || lendo}
              onClick={() => {
                setMsg("");
                onRemover();
              }}
              className="h-9 border-0 bg-transparent text-[13px] font-medium text-[#B91C1C] disabled:opacity-50"
            >
              Remover foto
            </button>
          )}
        </div>
      </div>
      {aviso && (
        <p role="alert" className="m-0 mt-3 text-[13px] leading-snug text-[#B91C1C]">{aviso}</p>
      )}
    </section>
  );
}
