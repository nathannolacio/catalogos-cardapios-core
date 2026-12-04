import { test } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL = "pglite:memory";
const { recursosDoPlano } = await import("../src/lib/tenant");
const { linkWhatsappSuporte, config } = await import("../src/lib/config");

test("histórico de clientes só no Pro", () => {
  assert.equal(recursosDoPlano("start").historicoClientes, false);
  assert.equal(recursosDoPlano("pro").historicoClientes, true);
});

test("WhatsApp do suporte: mensagem codificada; sem variável, o botão some", () => {
  const antes = process.env.SUPORTE_WHATSAPP;
  process.env.SUPORTE_WHATSAPP = "+55 (31) 98888-7777";
  assert.equal(config.suporte.whatsapp, "+55 (31) 98888-7777");
  assert.equal(linkWhatsappSuporte("Olá! Quero regularizar o pagamento do Studio Ana."), "https://wa.me/5531988887777?text=Ol%C3%A1!%20Quero%20regularizar%20o%20pagamento%20do%20Studio%20Ana.");
  process.env.SUPORTE_WHATSAPP = "";
  assert.equal(linkWhatsappSuporte("x"), undefined);
  if (antes === undefined) delete process.env.SUPORTE_WHATSAPP; else process.env.SUPORTE_WHATSAPP = antes;
});
