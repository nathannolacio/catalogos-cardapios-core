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

/** Primeiro arquivo de uma lista (`DataTransfer.files` ou `input.files`); vários arquivos usam só o primeiro. */
export function primeiroArquivo<T>(lista: ArrayLike<T> | null | undefined): T | undefined {
  return lista && lista.length > 0 ? lista[0] : undefined;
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
  /** "padrao" (painel da cliente) ou "grande" (admin: área grande com arrastar e soltar). */
  variante?: "padrao" | "grande";
  /** Avisa quando começa/termina a preparação da foto (para bloquear o salvar). */
  onPreparando?: (preparando: boolean) => void;
};

/** Foto do serviço: um botão abre câmera ou galeria; a imagem é reduzida antes de ir para o servidor. */
export function CampoFoto({ urlAtual, arquivo, removida, onEscolher, onRemover, erro, desativado, variante = "padrao", onPreparando }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [lendo, setLendo] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    return () => { vivo.current = false; };
  }, []);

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
    onPreparando?.(true);
    try {
      const r = await reduzirFoto(f);
      // Formulário descartado enquanto reduzia: não entrega a foto ao próximo.
      if (vivo.current) onEscolher(r);
    } catch {
      if (vivo.current) setMsg(MSG_FOTO);
    } finally {
      if (vivo.current) {
        setLendo(false);
        onPreparando?.(false);
      }
    }
  }

  const imagem = previa ?? (removida ? null : urlAtual);
  const temFoto = !!imagem;
  const aviso = msg || erro;

  if (variante === "grande") {
    const bloqueado = !!desativado || lendo;
    const comErro = !!aviso;
    const abrir = () => { if (!bloqueado) entrada.current?.click(); };
    const iconeFoto = (
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-9 9" /></svg>
    );
    const borda = comErro
      ? "border-2 border-dashed border-erro bg-erro-fundo"
      : arrastando
        ? "border-2 border-dashed border-destaque bg-etiqueta"
        : "border-[1.5px] border-dashed border-texto-3 bg-fundo";
    return (
      <section
        className="flex flex-col gap-2.5 rounded-2xl border border-borda bg-superficie p-3"
        onDragOver={(e) => {
          e.preventDefault();
          if (!bloqueado) setArrastando(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastando(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setArrastando(false);
          if (!bloqueado) void escolher(primeiroArquivo(e.dataTransfer.files));
        }}
      >
        <input
          ref={entrada}
          type="file"
          accept="image/*,.heic,.heif"
          className="sr-only"
          tabIndex={-1}
          aria-label="Escolher foto"
          onChange={(e) => {
            void escolher(primeiroArquivo(e.target.files));
            e.target.value = "";
          }}
        />
        {temFoto ? (
          <>
            <div
              role="img"
              aria-label="Foto do serviço"
              className={`h-52 rounded-xl bg-etiqueta bg-cover bg-center ${arrastando ? "outline-2 outline-dashed outline-destaque" : ""} ${comErro ? "outline-2 outline-erro" : ""}`}
              style={{ backgroundImage: `url("${imagem}")` }}
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={bloqueado}
                onClick={abrir}
                className="flex h-10 flex-1 items-center justify-center rounded-controle border border-borda-forte bg-superficie text-sm font-medium text-texto disabled:opacity-50"
              >
                {lendo ? "Preparando…" : "Trocar foto"}
              </button>
              <button
                type="button"
                disabled={bloqueado}
                onClick={() => {
                  setMsg("");
                  onRemover();
                }}
                className="flex h-10 flex-1 items-center justify-center rounded-controle border border-borda-forte bg-superficie text-sm font-medium text-erro disabled:opacity-50"
              >
                Remover foto
              </button>
            </div>
            <p className="m-0 text-center text-[13px] text-texto-2">Ou arraste outra foto para cá</p>
          </>
        ) : (
          <button
            type="button"
            disabled={bloqueado}
            onClick={abrir}
            aria-label={lendo ? "Preparando foto" : "Adicionar foto"}
            className={`flex h-52 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl px-5 text-center disabled:opacity-50 ${borda}`}
          >
            <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-xl border bg-superficie ${comErro ? "border-erro-borda text-erro" : "border-borda-forte text-texto"}`}>{iconeFoto}</span>
            <span className="text-[15px] font-semibold text-texto">{lendo ? "Preparando…" : comErro ? "Tentar outra foto" : "Adicionar foto"}</span>
            <span className="text-[13px] text-texto-2">Tire uma foto agora ou escolha da galeria</span>
          </button>
        )}
        {aviso && (
          <p role="alert" className="m-0 flex items-start gap-1.5 text-[13px] leading-snug text-erro">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="mt-px shrink-0"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.01" /></svg>
            {aviso}
          </p>
        )}
      </section>
    );
  }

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
