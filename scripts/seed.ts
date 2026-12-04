/**
 * Cria clientes de exemplo para testar a API localmente.
 *   npm run seed             -> demo-beleza
 *   npm run seed -- --volume -> demo-volume (20 categorias, 150 serviços; para o QA de volume)
 * Rodar de novo não duplica: se o slug já existe, nada é criado.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { tenants, categorias, servicos } from "../src/db/schema";

async function demoBeleza() {
  const [existe] = await db.select().from(tenants).where(eq(tenants.slug, "demo-beleza"));
  if (existe) {
    console.log("demo-beleza já existe:", existe.id);
    return;
  }
  const [t] = await db
    .insert(tenants)
    .values({
      slug: "demo-beleza",
      nome: "Studio Demo Beleza",
      plano: "pro",
      status: "previa",
      whatsapp: "5511999999999",
      instagram: "studiodemo",
      horario: "Ter a sáb, 9h às 19h",
    })
    .returning();
  const [cabelo, unhas] = await db
    .insert(categorias)
    .values([
      { tenantId: t.id, nome: "Cabelo", ordem: 1 },
      { tenantId: t.id, nome: "Unhas", ordem: 2 },
    ])
    .returning();
  await db.insert(servicos).values([
    { tenantId: t.id, categoriaId: cabelo.id, nome: "Corte feminino", precoCentavos: 8000, duracaoMin: 60, ordem: 1 },
    { tenantId: t.id, categoriaId: cabelo.id, nome: "Escova", precoCentavos: 5000, duracaoMin: 45, ordem: 2 },
    { tenantId: t.id, categoriaId: unhas.id, nome: "Pé e mão", precoCentavos: 6000, duracaoMin: 90, ordem: 1 },
    { tenantId: t.id, nome: "Avaliação", precoCentavos: null, duracaoMin: 20 },
  ]);
  console.log("Criada demo-beleza:", t.id);
}

async function demoVolume() {
  const [existe] = await db.select().from(tenants).where(eq(tenants.slug, "demo-volume"));
  if (existe) {
    console.log("demo-volume já existe:", existe.id);
    return;
  }
  const [t] = await db
    .insert(tenants)
    .values({
      slug: "demo-volume",
      nome: "Studio Demo Volume",
      plano: "pro",
      status: "previa",
      whatsapp: "5511999999999",
      instagram: "studiodemovolume",
      horario: "Seg a sáb, 8h às 20h",
    })
    .returning();

  // 20 categorias: a 19ª é inativa e a 20ª fica vazia (sem serviços).
  const cats = await db
    .insert(categorias)
    .values(
      Array.from({ length: 20 }, (_, i) => ({
        tenantId: t.id,
        nome: i === 5 ? "Categoria com nome bem comprido para testar o atalho" : `Categoria ${i + 1}`,
        ordem: i + 1,
        ativo: i !== 18,
      })),
    )
    .returning();
  cats.sort((a, b) => a.ordem - b.ordem);

  // 150 serviços nas 18 primeiras categorias + a inativa (19ª); a 20ª fica vazia.
  const comItens = cats.slice(0, 19);
  const lista = Array.from({ length: 150 }, (_, i) => {
    const n = i + 1;
    const cat = comItens[i % comItens.length];
    const nomeLongo = n % 15 === 0; // 80 caracteres
    const descLonga = n % 10 === 0; // 500 caracteres
    const nome = nomeLongo
      ? `Serviço ${n} `.padEnd(80, "com nome muito comprido ").slice(0, 80)
      : `Serviço ${n}`;
    return {
      tenantId: t.id,
      categoriaId: cat.id,
      nome,
      descricao: descLonga
        ? `Descrição ${n} `.padEnd(500, "texto longo para testar quebra de linha. ").slice(0, 500)
        : n % 3 === 0
          ? `Descrição curta do serviço ${n}.`
          : null,
      precoCentavos: n % 7 === 0 ? null : 2000 + n * 100,
      duracaoMin: n % 5 === 0 ? null : 15 + (n % 8) * 15,
      // Placeholder público e estável (mesma semente = mesma imagem).
      fotoUrl: `https://picsum.photos/seed/demo-volume-${n}/400/300`,
      ordem: Math.floor(i / comItens.length) + 1,
      ativo: n !== 7, // um serviço inativo
    };
  });
  await db.insert(servicos).values(lista);
  console.log("Criada demo-volume:", t.id);
}

async function main() {
  if (process.argv.includes("--volume")) await demoVolume();
  else await demoBeleza();
}

main().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
