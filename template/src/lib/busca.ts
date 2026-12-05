/**
 * Busca da 007 (função pura). Esta regra existe igual em `src/lib/busca.ts` (core) e em
 * `template/src/lib/busca.ts`; um teste garante que os dois arquivos são idênticos.
 * Ignora maiúsculas, acentos e a ordem das palavras: "choc bran" acha "Chocolate Branco".
 */

/** Um caractere sem acento e em minúsculas (pode virar "" para marcas soltas). */
function base(ch: string): string {
  return ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Texto normalizado + mapa de cada posição normalizada para a posição no texto original. */
function normalizarComMapa(texto: string): { norm: string; mapa: number[] } {
  let norm = "";
  const mapa: number[] = [];
  let i = 0;
  for (const ch of texto) {
    const b = base(ch);
    for (let k = 0; k < b.length; k++) {
      norm += b[k];
      mapa.push(i);
    }
    i += ch.length;
  }
  return { norm, mapa };
}

export function normalizar(texto: string): string {
  return normalizarComMapa(texto).norm.replace(/\s+/g, " ").trim();
}

/** Palavras da consulta, já normalizadas. Consulta só com espaços = []. */
export function termos(consulta: string): string[] {
  const n = normalizar(consulta);
  return n ? n.split(" ") : [];
}

/** Cada palavra da consulta aparece em algum dos textos, em qualquer ordem. Sem palavras = casa sempre. */
export function casa(consulta: string, ...textos: (string | null | undefined)[]): boolean {
  const ts = termos(consulta);
  if (ts.length === 0) return true;
  const alvo = normalizar(textos.filter(Boolean).join(" "));
  return ts.every((t) => alvo.includes(t));
}

export type Trecho = { texto: string; destaque: boolean };

/** Divide o texto original em trechos, marcando onde as palavras da consulta foram achadas. */
export function trechos(texto: string, consulta: string): Trecho[] {
  const ts = termos(consulta);
  if (ts.length === 0 || !texto) return [{ texto, destaque: false }];
  const { norm, mapa } = normalizarComMapa(texto);
  const marcado = new Array<boolean>(texto.length).fill(false);
  for (const t of ts) {
    let de = norm.indexOf(t);
    while (de >= 0) {
      const ini = mapa[de];
      const fimNorm = de + t.length - 1;
      // Fim no original: até o começo do próximo caractere original.
      const proximo = fimNorm + 1 < mapa.length ? mapa[fimNorm + 1] : texto.length;
      const fim = Math.max(proximo, mapa[fimNorm] + 1);
      for (let k = ini; k < fim; k++) marcado[k] = true;
      de = norm.indexOf(t, de + 1);
    }
  }
  const out: Trecho[] = [];
  for (let k = 0; k < texto.length; k++) {
    const ultimo = out[out.length - 1];
    if (ultimo && ultimo.destaque === marcado[k]) ultimo.texto += texto[k];
    else out.push({ texto: texto[k], destaque: marcado[k] });
  }
  return out;
}
