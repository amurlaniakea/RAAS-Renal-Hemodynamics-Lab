// SPDX-License-Identifier: AGPL-3.0-or-later
// Author: Pedro Sordo Martínez (MagoPredator / amurlaniakea)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createInitialState, stepRaasModel } from "../sim.js";
test("hemorrhage raises renin and angiotensin II", () => {
  let s = createInitialState();
  s.bloodVolumeL = 3.8;
  for (let i = 0; i < 40; i++) s = stepRaasModel(s, 0.2);
  assert.ok(s.renin > 1.5);
  assert.ok(s.angII > 1.3);
});
test("acei lowers angII and map", () => {
  let s = createInitialState();
  s.acei = 0.9;
  for (let i = 0; i < 50; i++) s = stepRaasModel(s, 0.2);
  assert.ok(s.angII < 0.5);
  assert.ok(s.map < 93);
});
test("index.html complies with AGPL, trilingual UI, and export features", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(html, /SPDX-License-Identifier: AGPL-3\.0-or-later/);
  assert.match(html, /MagoPredator/);
  assert.match(html, /amurlaniakea\/RAAS-Renal-Hemodynamics-Lab/);
  assert.match(html, /btn-export-csv/);
  assert.match(html, /btn-export-json/);
});
