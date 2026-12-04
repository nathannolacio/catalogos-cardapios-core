// Mensagem do 429 na tela Entrar: só mostra o texto do servidor se for o nosso
// (em português); o limite embutido do Better Auth vem em inglês.
export const MUITAS_TENTATIVAS = "Muitas tentativas. Tente de novo em alguns minutos.";

export function mensagem429(mensagem?: string | null): string {
  return mensagem && mensagem.startsWith("Muitas tentativas") ? mensagem : MUITAS_TENTATIVAS;
}
