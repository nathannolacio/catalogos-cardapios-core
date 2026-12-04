import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";

const { enviarEmail } = await import("../src/lib/email");
const { convite, redefinirSenha, trocaDeEmail } = await import("../src/lib/emails");

const original = globalThis.fetch;
const base = { para: "a@b.com", assunto: "Oi", html: "<p>x</p>", texto: "x https://l.test/1", tipo: "convite" as const };
let chamadas: { url: string; init: RequestInit }[] = [];

beforeEach(() => {
  chamadas = [];
  delete process.env.RESEND_API_KEY;
  process.env.EMAIL_REMETENTE = "Teste <nao-responda@exemplo.test>";
  process.env.EMAIL_RESPOSTA = "suporte@exemplo.test";
});
afterEach(() => {
  globalThis.fetch = original;
});

function simular(status: number) {
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    chamadas.push({ url, init });
    return new Response("{}", { status });
  }) as typeof fetch;
}

test("sem chave: não usa rede e devolve ok em modo log", async () => {
  simular(200);
  const r = await enviarEmail(base);
  assert.deepEqual(r, { ok: true, modo: "log" });
  assert.equal(chamadas.length, 0);
});

test("sem chave: o log não traz link nem token, só o domínio do destinatário", async () => {
  const logs: string[] = [];
  const orig = console.info;
  console.info = (m: string) => logs.push(m);
  try {
    await enviarEmail({ ...base, texto: "abra https://l.test/painel/convite/SEGREDO" });
  } finally {
    console.info = orig;
  }
  assert.equal(logs.length, 1);
  assert.ok(!logs[0].includes("SEGREDO") && !logs[0].includes("http") && !logs[0].includes("a@b.com"));
  assert.match(logs[0], /@b\.com/);
});

test("sem chave em produção: falha explícita, sem rede e sem vazar o link", async () => {
  simular(200);
  const env = process.env as Record<string, string | undefined>;
  const antes = env.NODE_ENV;
  env.NODE_ENV = "production";
  const erros: string[] = [];
  const orig = console.error;
  console.error = (m: string) => erros.push(m);
  try {
    assert.deepEqual(await enviarEmail({ ...base, texto: "https://l.test/painel/convite/SEGREDO" }), { ok: false });
  } finally {
    console.error = orig;
    env.NODE_ENV = antes;
  }
  assert.equal(chamadas.length, 0);
  assert.ok(erros.length === 1 && !erros[0].includes("SEGREDO"));
});

test("com chave: envia os campos certos", async () => {
  process.env.RESEND_API_KEY = "chave-de-teste";
  simular(200);
  const r = await enviarEmail(base);
  assert.equal(r.ok, true);
  assert.equal(chamadas[0].url, "https://api.resend.com/emails");
  const h = chamadas[0].init.headers as Record<string, string>;
  assert.equal(h.Authorization, "Bearer chave-de-teste");
  assert.deepEqual(JSON.parse(chamadas[0].init.body as string), {
    from: "Teste <nao-responda@exemplo.test>",
    to: ["a@b.com"],
    reply_to: "suporte@exemplo.test",
    subject: "Oi",
    html: "<p>x</p>",
    text: "x https://l.test/1",
  });
});

test("resposta 4xx/5xx e falha de rede viram ok:false sem lançar", async () => {
  process.env.RESEND_API_KEY = "chave-de-teste";
  for (const s of [400, 422, 500]) {
    simular(s);
    assert.deepEqual(await enviarEmail(base), { ok: false });
  }
  globalThis.fetch = (async () => {
    throw new Error("rede");
  }) as typeof fetch;
  assert.deepEqual(await enviarEmail(base), { ok: false });
});

test("modelos trazem assunto, link e validade", () => {
  const c = convite({ negocio: "Studio Ana", link: "https://x.test/painel/convite/abc", validoAte: new Date("2026-12-11T15:00:00Z") });
  assert.equal(c.assunto, "Seu painel do Studio Ana está pronto");
  for (const t of [c.html, c.texto]) {
    assert.match(t, /https:\/\/x\.test\/painel\/convite\/abc/);
    assert.match(t, /7 dias/);
    assert.match(t, /11\/12\/2026/);
    assert.match(t, /Dúvidas\? É só responder este e-mail/);
  }
  const r = redefinirSenha({ link: "https://x.test/painel/redefinir?token=t" });
  assert.equal(r.assunto, "Redefinir sua senha");
  for (const t of [r.html, r.texto]) {
    assert.match(t, /token=t/);
    assert.match(t, /1 hora/);
  }
  assert.match(r.texto, /senha do seu painel\./);
  const rn = redefinirSenha({ link: "https://x.test/r?token=t", negocio: "Studio Ana" });
  for (const x of [rn.html, rn.texto]) assert.match(x, /senha do painel do Studio Ana\./);
  const t = trocaDeEmail({ negocio: "Studio Ana", emailNovo: "novo@x.test" });
  assert.equal(t.assunto, "Seu e-mail de acesso mudou");
  assert.match(t.texto, /novo@x\.test/);
  assert.match(t.html, /Studio Ana/);
});
