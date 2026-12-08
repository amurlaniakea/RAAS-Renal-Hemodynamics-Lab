// SPDX-License-Identifier: AGPL-3.0-or-later
// Author: Pedro Sordo Martínez (MagoPredator / amurlaniakea)
export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
export function stepRaasModel(state, dt = 0.1) {
  const s = { ...state };
  const volDeficit = clamp((5.0 - s.bloodVolumeL) / 5.0, -0.35, 0.75);
  const naFactor = clamp((s.sodiumMMol - 140) / 15, -0.6, 0.6);
  const aceFactor = 1 - clamp(s.acei, 0, 1) * 0.85;
  const arbFactor = 1 - clamp(s.arb, 0, 1) * 0.85;
  const diureticEff = clamp(s.diuretic, 0, 1);
  const reninTarget = clamp(1.0 + volDeficit * 3.8 - naFactor * 0.45 + diureticEff * 1.2 + (1 - aceFactor * arbFactor) * 0.6, 0.15, 5.0);
  s.renin += (reninTarget - s.renin) * clamp(dt * 1.2, 0, 1);
  const angIITarget = clamp(s.renin * aceFactor * arbFactor, 0.08, 4.2);
  s.angII += (angIITarget - s.angII) * clamp(dt * 1.4, 0, 1);
  const aldoTarget = clamp(0.55 + s.angII * 0.75 + naFactor * 0.35, 0.15, 4.0);
  s.aldosterone += (aldoTarget - s.aldosterone) * clamp(dt * 0.9, 0, 1);
  const tpr = clamp(18.0 * (0.72 + s.angII * 0.36 + volDeficit * 0.25), 9.0, 40.0);
  const co = clamp(5.0 * (s.bloodVolumeL / 5.0) * (1 - diureticEff * 0.10), 1.8, 9.0);
  s.map = clamp(co * tpr * 1.033, 40, 175);
  const rAff = clamp(1.0 + (s.map - 93) * 0.0055, 0.5, 2.2);
  const rEff = clamp(0.65 + s.angII * 0.45, 0.45, 2.5);
  const rbf = clamp((s.map * 22.6) / (rAff + rEff), 250, 1750);
  const pgc = clamp(60.0 + (s.map - 93.0) * 0.24 - (rAff - 1.0) * 15.0 + (rEff - 1.0) * 18.5, 28, 92);
  const nfp = pgc - 28.0 - 14.0;
  s.gfr = clamp(125.0 * (nfp / 18.0), 8, 175);
  const naRetention = (s.aldosterone - 1.0) * 0.9 - diureticEff * 2.4;
  s.bloodVolumeL = clamp(s.bloodVolumeL + naRetention * 0.008 * dt, 2.5, 6.5);
  s.t += dt;
  return { ...s, tpr, co, rAff, rEff, rbf, pgc, nfp };
}
export function createInitialState() { return { t: 0, bloodVolumeL: 5.0, sodiumMMol: 140, renin: 1.0, angII: 1.0, aldosterone: 1.0, map: 93, gfr: 125, acei: 0, arb: 0, diuretic: 0 }; }
