/** Preço em centavos → "R$ 80,00"; nulo → "Sob consulta"; zero → "Gratuito". */
export function formatarPreco(centavos: number | null | undefined): string {
  if (centavos == null) return "Sob consulta";
  if (centavos === 0) return "Gratuito";
  const reais = Math.trunc(centavos / 100);
  const cents = String(centavos % 100).padStart(2, "0");
  const milhares = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${milhares},${cents}`;
}

/** Minutos → "40 min", "1 h", "1 h 30 min". Sem duração válida → null. */
export function formatarDuracao(min: number | null | undefined): string | null {
  if (min == null || !Number.isFinite(min) || min <= 0) return null;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Só os dígitos (para links wa.me e tel). */
export function soDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** "5531999998888" → "(31) 99999-8888". Número fora do padrão volta como veio. */
export function formatarTelefone(valor: string): string {
  let d = soDigitos(valor);
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return valor;
}
