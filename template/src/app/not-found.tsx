import type { Metadata } from "next";
import { EstadoMensagem } from "@/components/estados";

export const metadata: Metadata = {
  title: "Catálogo não encontrado",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <EstadoMensagem
      sobretitulo="ERRO 404"
      titulo="Catálogo não encontrado"
      frase="Confira se o link está completo ou peça um novo a quem enviou."
    />
  );
}
