export type FormaVendaPublica = {
  id: string;
  nome: string;
  detalhe: string | null;
  precoCentavos: number | null;
  atacadoCentavos: number | null;
  atacadoQtd: number | null;
};

export type RegrasVenda = {
  atacado: "nao" | "quantidade" | "valor";
  atacadoAPartirDeCentavos: number | null;
  pedidoMinimoCentavos: number | null;
};

export type ServicoPublico = {
  id: string;
  nome: string;
  descricao: string | null;
  precoCentavos: number | null;
  duracaoMin: number | null;
  fotoUrl: string | null;
  /** 008, só Produtos. Ausente em Serviços e em versões antigas do core. */
  formas?: FormaVendaPublica[];
};

export type CategoriaPublica = {
  id: string;
  nome: string;
  servicos: ServicoPublico[];
};

export type NegocioPublico = {
  nome: string;
  whatsapp: string | null;
  instagram: string | null;
  endereco: string | null;
  mapsUrl: string | null;
  horario: string | null;
};

export type TipoCatalogo = "servicos" | "produtos";

export type Catalogo = {
  id: string;
  slug: string;
  status: string;
  /** 007. Ausente em versões antigas do core: tratar como "servicos". */
  tipo?: TipoCatalogo;
  disponivel: true;
  noindex: boolean;
  /** 008, só Produtos. */
  regrasVenda?: RegrasVenda;
  negocio: NegocioPublico;
  categorias: CategoriaPublica[];
  semCategoria: ServicoPublico[];
  atualizadoEm: string;
};

export type ResultadoCatalogo =
  | { estado: "catalogo"; catalogo: Catalogo }
  | { estado: "suspenso" }
  | { estado: "nao-encontrado" }
  | { estado: "fora" };
