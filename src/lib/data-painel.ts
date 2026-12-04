const FUSO = "America/Sao_Paulo";

function partes(d: Date) {
  const f = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value])) as Record<string, string>;
}

/** "Hoje, 14:32" · "Ontem, 19:48" · "02/12, 16:20" (com o ano se for de outro ano). */
export function dataCurta(d: Date, agora = new Date()) {
  const p = partes(d);
  const hora = `${p.hour}:${p.minute}`;
  const dia = `${p.day}/${p.month}/${p.year}`;
  const hoje = partes(agora);
  if (dia === `${hoje.day}/${hoje.month}/${hoje.year}`) return `Hoje, ${hora}`;
  const ont = partes(new Date(agora.getTime() - 24 * 3600 * 1000));
  if (dia === `${ont.day}/${ont.month}/${ont.year}`) return `Ontem, ${hora}`;
  return `${p.day}/${p.month}${p.year === hoje.year ? "" : "/" + p.year}, ${hora}`;
}

/** "04/12/2026 14:32" */
export function dataHora(d: Date) {
  const p = partes(d);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** "(31) 99876-5432" quando dá; senão devolve como veio. */
export function telefoneBonito(t: string) {
  const d = t.replace(/\D/g, "");
  const n = (d.length === 12 || d.length === 13) && d.startsWith("55") ? d.slice(2) : d;
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return t;
}
