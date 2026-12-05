import { readFileSync } from "node:fs";
import path from "node:path";
import { config } from "./config";

/**
 * Termos de uso do painel da cliente.
 * O texto vive em docs/produto/termos-de-uso.md (dono: produto) e a página /termos é gerada a partir dele no build.
 * O frontmatter traz a versão e a data de vigência, para o novo aceite quando os termos mudarem (issue #76).
 * Os dados pessoais do prestador não ficam no repositório (público): as lacunas são trocadas pelas variáveis de ambiente.
 */

export type Trecho = { texto: string; negrito: boolean };
export type Bloco =
  | { tipo: "secao"; titulo: string }
  | { tipo: "paragrafo"; trechos: Trecho[] }
  | { tipo: "lista"; itens: Trecho[][] };

export type Termos = {
  versao: number;
  vigenteDesde: string;
  status: string;
  titulo: string;
  blocos: Bloco[];
};

const ARQUIVO = path.join(process.cwd(), "docs/produto/termos-de-uso.md");

export function lerTermos(): Termos {
  return interpretarTermos(preencherLacunas(readFileSync(ARQUIVO, "utf8"), lacunasDoAmbiente()));
}

/** Lacuna do texto → valor da variável de ambiente. Sem valor, a lacuna continua entre colchetes. */
export function lacunasDoAmbiente(): Record<string, string> {
  return {
    "[NOME DO PRESTADOR]": process.env.PRESTADOR_NOME?.trim() || "",
    "[CPF DO PRESTADOR]": process.env.PRESTADOR_DOCUMENTO?.trim() || "",
    "[ENDEREÇO]": process.env.PRESTADOR_ENDERECO?.trim() || "",
    "[E-MAIL DE SUPORTE]": config.suporte.email.trim(),
    "[WHATSAPP DE SUPORTE]": formatarWhatsapp(config.suporte.whatsapp),
  };
}

/** Troca só o corpo: as notas internas, que citam as lacunas, são descartadas depois. */
export function preencherLacunas(md: string, valores: Record<string, string>): string {
  let texto = md;
  for (const [lacuna, valor] of Object.entries(valores)) if (valor) texto = texto.replaceAll(lacuna, valor);
  return texto;
}

/** "5511999998888" → "(11) 99999-8888". Outro formato volta como veio. */
export function formatarWhatsapp(numero: string): string {
  const d = numero.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return numero.trim();
}

export function interpretarTermos(md: string): Termos {
  const texto = md.replace(/\r\n/g, "\n");
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(texto);
  const meta: Record<string, string> = {};
  for (const linha of fm?.[1].split("\n") ?? []) {
    const m = /^(\w+):\s*(.*)$/.exec(linha);
    if (m) meta[m[1]] = m[2].trim().replace(/^"(.*)"$/, "$1");
  }
  const versao = Number(meta.versao);
  if (!Number.isInteger(versao) || versao < 1) throw new Error("Termos de uso sem versão válida no frontmatter.");

  // Corpo sem o frontmatter e sem as notas internas.
  const corpo = texto.slice(fm?.[0].length ?? 0).replace(/<!-- notas -->[\s\S]*?<!-- \/notas -->/g, "");

  let titulo = "Termos de uso";
  const blocos: Bloco[] = [];
  for (const parte of corpo.split(/\n{2,}/)) {
    const linhas = parte.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!linhas.length) continue;
    const [primeira] = linhas;
    if (primeira.startsWith("# ")) { titulo = primeira.slice(2).trim(); continue; }
    if (/^Versão \d+ · vigente desde/.test(primeira)) continue; // a página monta essa linha a partir do frontmatter
    if (primeira.startsWith("## ")) { blocos.push({ tipo: "secao", titulo: primeira.slice(3).trim() }); continue; }
    if (linhas.every((l) => l.startsWith("- "))) {
      blocos.push({ tipo: "lista", itens: linhas.map((l) => trechos(l.slice(2))) });
      continue;
    }
    blocos.push({ tipo: "paragrafo", trechos: trechos(linhas.join(" ")) });
  }

  return { versao, vigenteDesde: meta.vigente_desde ?? "", status: meta.status ?? "", titulo, blocos };
}

function trechos(linha: string): Trecho[] {
  return linha.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((t) =>
    t.startsWith("**") && t.endsWith("**") ? { texto: t.slice(2, -2), negrito: true } : { texto: t, negrito: false },
  );
}
