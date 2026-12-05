export const MSG_SLUG_REPETIDO = "Já existe uma cliente com esse endereço (slug).";
export const MSG_ERRO_GENERICO = "Não foi possível concluir a operação. Tente novamente.";

function cadeia(e: unknown): unknown[] {
  const out: unknown[] = [];
  for (let x = e, i = 0; x != null && i < 5; i++) {
    out.push(x);
    x = typeof x === "object" ? (x as { cause?: unknown }).cause : undefined;
  }
  return out;
}

/**
 * Mensagem segura para o admin. O Drizzle embrulha o erro do banco em "Failed query: ..."
 * (com SQL e parâmetros) e deixa o erro original em `cause`: nada disso chega à tela.
 */
export function mensagemDeErro(e: unknown): string {
  const nos = cadeia(e);
  const unico = nos.some((n) => {
    const o = n as { code?: unknown; message?: unknown };
    return o?.code === "23505" || (typeof o?.message === "string" && /unique|duplicate/i.test(o.message));
  });
  if (unico) return MSG_SLUG_REPETIDO;
  const doBanco = nos.length > 1 || nos.some((n) => {
    const o = n as { code?: unknown; message?: unknown };
    return typeof o?.code === "string" || (typeof o?.message === "string" && /^Failed query/i.test(o.message));
  });
  if (e instanceof Error && !doBanco) return e.message; // erros de validação lançados por nós
  console.error("Erro na action do admin", e);
  return MSG_ERRO_GENERICO;
}
