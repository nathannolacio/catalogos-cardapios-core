export type ServicoPublico = {
  id: string;
  nome: string;
  descricao: string | null;
  precoCentavos: number | null;
  duracaoMin: number | null;
  fotoUrl: string | null;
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
