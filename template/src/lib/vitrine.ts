import type { Catalogo, ServicoPublico } from "./tipos";

export const TITULO_OUTROS = "Outros serviços";

export type Grupo = {
  id: string;
  /** null = lista única, sem título. */
  titulo: string | null;
  /** true no grupo dos serviços sem categoria (quando há categorias). */
  outros: boolean;
  servicos: ServicoPublico[];
};

export type Atalho = { id: string; rotulo: string };

type Entrada = Pick<Catalogo, "categorias" | "semCategoria">;

/** Categorias na ordem da API (vazias ignoradas) + "Outros serviços" no fim; lista única se só houver sem categoria. */
export function montarGrupos({ categorias, semCategoria }: Entrada): Grupo[] {
  const comServicos = categorias.filter((c) => c.servicos.length > 0);
  const grupos: Grupo[] = comServicos.map((c, i) => ({
    id: `grupo-${i}`,
    titulo: c.nome,
    outros: false,
    servicos: c.servicos,
  }));
  if (semCategoria.length > 0) {
    const unica = comServicos.length === 0;
    grupos.push({
      id: `grupo-${grupos.length}`,
      titulo: unica ? null : TITULO_OUTROS,
      outros: !unica,
      servicos: semCategoria,
    });
  }
  return grupos;
}

/** Atalhos só com 2+ categorias de verdade; "Outros serviços" entra por último. */
export function montarAtalhos(grupos: Grupo[]): Atalho[] {
  const categorias = grupos.filter((g) => g.titulo !== null && !g.outros);
  if (categorias.length < 2) return [];
  return grupos.flatMap((g) => (g.titulo ? [{ id: g.id, rotulo: g.titulo }] : []));
}

export function totalServicos(grupos: Grupo[]): number {
  return grupos.reduce((n, g) => n + g.servicos.length, 0);
}
