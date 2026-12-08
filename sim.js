// SPDX-License-Identifier: AGPL-3.0-or-later
// Author: Pedro Sordo Martínez (MagoPredator / amurlaniakea)
export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
export function stepRaasModel(state, dt = 0.1) {
  const s = { ...state };
  const volDeficit = clamp((5.0 - s.bloodVolumeL) / 5.0, -0.3, 0.7);
  const naFactor = clamp((s.sodiumMMol - 140) / 15, -0.6, 0.6);
  const aceFactor = 1 - clamp(s.acei, 0, 1) * 0.85;
  const arbFactor = 1 - clamp(s.arb, 0, 1) * 0.85;
  const diureticEff = clamp(s.diuretic, 0, 1);
  const angIITarget = clamp(s.renin * aceFactor * arbFactor, 0.05, 4.0);
  s.angII += (angIITarget - s.angII) * clamp(dt * 1.1, 0, 1);
  const aldoTarget = clamp(0.6 + s.angII * 0.8 + naFactor * 0.4, 0.1, 4.0);
  s.aldosterone += (aldoTarget - s.aldosterone) * clamp(dt * 0.6, 0, 1);
  const tpr = clamp(18.0 * (0.75 + s.angII * 0.35 + volDeficit * 0.2), 8, 42);
  const co = clamp(5.0 * (s.bloodVolumeL / 5.0) * (1 - diureticEff * 0.12), 1.5, 9.5);
  s.map = clamp(co * tpr * 0.96, 35, 180);
  const rAff = clamp(1.0 * (1 + clamp(s.map - 95, -40, 60) * 0.004) * (1 - clamp(s.map - 95, -50, 0) * 0.005), 0.4, 2.5);
  const rEff = clamp(1.0 * (0.7 + s.angII * 0.45 * arbFactor), 0.35, 2.6);
  const rbf = clamp((s.map * 10) / ((rAff + rEff) * 12), 200, 1800);
  const pgc = clamp(60 + (s.map - 93) * 0.22 - (rAff - 1) * 14 + (rEff - 1) * 16, 25, 95);
  const nfp = pgc - 28 - 14;
  s.gfr = clamp(125 * (nfp / 18), 5, 180);
  const naRetention = (s.aldosterone - 1.0) * 1.4 - diureticEff * 3.2;
  s.bloodVolumeL = clamp(s.bloodVolumeL + naRetention * 0.015 * dt, 2.5, 6.5);
  s.t += dt;
  return { ...s, tpr, co, rAff, rEff, rbf, pgc, nfp };
}
export function createInitialState() {
  return { t: 0, bloodVolumeL: 5.0, sodiumMMol: 140, renin: 1.0, angII: 1.0, aldosterone: 1.0, map: 93, gfr: 125, acei: 0, arb: 0, diuretic: 0 };
}
