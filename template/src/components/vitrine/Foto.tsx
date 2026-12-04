"use client";

import { useCallback, useState } from "react";

/** Miniatura do serviço. Se a imagem não carregar, some (o item vira "sem foto"). */
export function Foto({ url }: { url: string }) {
  const [quebrada, setQuebrada] = useState(false);
  // O erro pode acontecer antes da hidratação (o onError não dispara): confere ao montar.
  const conferir = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setQuebrada(true);
  }, []);
  if (quebrada) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sem next/image: as fotos vêm de domínios por cliente
    <img
      ref={conferir}
      src={url}
      alt=""
      loading="lazy"
      onError={() => setQuebrada(true)}
      className="size-20 shrink-0 rounded-principal object-cover md:size-22"
    />
  );
}
