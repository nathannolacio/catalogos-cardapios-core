import { test } from "node:test";
import assert from "node:assert/strict";
import { dataCurta, dataHora, telefoneBonito } from "../src/lib/data-painel";

const agora = new Date("2026-12-04T18:00:00Z"); // 15:00 em São Paulo

test("dataCurta: hoje, ontem e data (fuso de São Paulo)", () => {
  assert.equal(dataCurta(new Date("2026-12-04T17:32:00Z"), agora), "Hoje, 14:32");
  assert.equal(dataCurta(new Date("2026-12-03T22:48:00Z"), agora), "Ontem, 19:48");
  assert.equal(dataCurta(new Date("2026-12-02T19:20:00Z"), agora), "02/12, 16:20");
  assert.equal(dataCurta(new Date("2025-12-02T19:20:00Z"), agora), "02/12/2025, 16:20");
});

test("dataHora e telefoneBonito", () => {
  assert.equal(dataHora(new Date("2026-12-04T17:32:00Z")), "04/12/2026 14:32");
  assert.equal(telefoneBonito("31998765432"), "(31) 99876-5432");
  assert.equal(telefoneBonito("+55 (31) 99876-5432"), "(31) 99876-5432");
  assert.equal(telefoneBonito("123"), "123");
});
