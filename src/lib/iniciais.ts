export function iniciais(nome: string) {
  const p = nome.trim().split(/\s+/).filter(Boolean);
  return ((Array.from(p[0] ?? "")[0] ?? "") + (p.length > 1 ? Array.from(p[p.length - 1])[0] : "")).toUpperCase() || "?";
}
