/** Textos PROVISÓRIOS das confirmações (plano 010, "Dúvidas que só o produto decide", item 1). Trocar só aqui. */
export const MSG_TROCA_TIPO = "Trocar o tipo não apaga nada: categorias, itens, fotos e pedidos ficam.";

export const CONFIRMACAO = {
  suspender: (nome: string) => ({
    titulo: `Suspender ${nome}?`,
    texto: "O site sai do ar em até 1 minuto e o painel da cliente fica só para leitura.",
    confirmar: "Suspender",
  }),
  plano: (plano: "start" | "pro") => ({
    titulo: `Mudar para o plano ${plano === "pro" ? "Pro" : "Start"}?`,
    texto: "Vale na hora para o painel da cliente.",
    confirmar: "Mudar plano",
  }),
  tipo: (tipo: "servicos" | "produtos") => ({
    titulo: `Mudar o tipo para ${tipo === "produtos" ? "Produtos" : "Serviços"}?`,
    texto: MSG_TROCA_TIPO,
    confirmar: "Mudar tipo",
  }),
};
