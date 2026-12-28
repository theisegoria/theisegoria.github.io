'use strict';
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI;
  // solar eclipses 2021 to 2030 from NASA's catalog: date, type, gamma, and where greatest eclipse falls
  const NASA = [['2021-6-10', 'annular', 0.9152, 81, -67], ['2021-12-4', 'total', -0.9526, -77, -46], ['2022-4-30', 'partial', -1.1901], ['2022-10-25', 'partial', 1.0701], ['2023-4-20', 'hybrid', -0.3952, -10, 126], ['2023-10-14', 'annular', 0.3753, 11, -83], ['2024-4-8', 'total', 0.3431, 25, -104], ['2024-10-2', 'annular', -0.3509, -22, -114], ['2025-3-29', 'partial', 1.0405], ['2025-9-21', 'partial', -1.0651], ['2026-2-17', 'annular', -0.9743, -65, 87], ['2026-8-12', 'total', 0.8977, 65, -25], ['2027-2-6', 'annular', -0.2952, -31, -49], ['2027-8-2', 'total', 0.1421, 26, 33], ['2028-1-26', 'annular', 0.3901, 3, -52], ['2028-7-22', 'total', -0.6056, -16, 127], ['2029-1-14', 'partial', 1.0553], ['2029-6-12', 'partial', 1.2943], ['2029-7-11', 'partial', -1.4191], ['2029-12-5', 'partial', -1.0609], ['2030-6-1', 'annular', 0.5626, 57, 80], ['2030-11-25', 'total', -0.3867, -44, 71]];
  const got = []; for (let k = 255; k < 390; k++) { const N = M.newMoon(k), q = M.date(N.J), w = M.kind(N.gamma, N.u); if (q.y >= 2021 && q.y <= 2030 && w !== 'none') got.push({ k, w, N, s: `${q.y}-${q.m}-${q.d}` }); }
  near(got.length, NASA.length, 1e-9);
  NASA.forEach(([s, w, g, la, lo], i) => { const e = got[i]; ok(e.s === s && e.w === w, `${s} ${w}: got ${e.s} ${e.w}`); near(e.N.gamma, g, 0.003);
    if (la !== undefined) { const h = M.shadow(e.k), o = h.at(0), a = h.geo(o.p, 0), c = Math.sin(rad(a.lat)) * Math.sin(rad(la)) + Math.cos(rad(a.lat)) * Math.cos(rad(la)) * Math.cos(rad(a.lon - lo)); ok(deg(Math.acos(Math.min(1, c))) < 5, `${s}: greatest eclipse at ${a.lat}, ${a.lon}`); } });
  // the list in the figure runs from January 2026 to December 2030
  { const a = M.date(M.newMoon(M.K0).J), b = M.date(M.newMoon(M.K0 + M.NN - 1).J); ok(a.y === 2026 && a.m === 1 && b.y === 2030 && b.m === 12, 'months in the slider'); const q = M.date(M.newMoon(M.K0 + 19).J); ok(q.y === 2027 && q.m === 8 && q.d === 2, 'month 19 is August 2, 2027'); near(q.h, 10.09, 0.05); }
  // calendar: J2000.0
  { const q = M.date(2451545); ok(q.y === 2000 && q.m === 1 && q.d === 1, 'J2000'); near(q.h, 12, 1e-6); }
  // seasons
  const e = rad(23.4), mel = rad(-37.8); near(M.dayLen(mel, -e), 14.6154, 1e-3); near(M.dayLen(mel, e), 9.3846, 1e-3); near(deg(M.noonAlt(mel, -e)), 75.6, 1e-9); near(deg(M.noonAlt(mel, e)), 28.8, 1e-9);
  for (let d = 1; d < 366; d += 13) near(M.dayLen(0, M.decl(e, rad(M.dayLong(d)))), 12, 1e-12);
  near(M.dayLen(rad(80), e), 24, 1e-12); near(M.dayLen(rad(80), -e), 0, 1e-12);
  near(M.decl(rad(23.44), PI / 2), rad(23.44), 1e-12); { let b = 1; for (let d = 1; d < 366; d++) if (M.decl(e, rad(M.dayLong(d))) > M.decl(e, rad(M.dayLong(b)))) b = d; ok(b === 172, `June solstice on day ${b}`); }
  // mean sunlight against a direct sum over the day; the pole beats the equator at the solstice
  for (const [p, d] of [[-0.66, -0.4], [0.3, 0.2], [1.3, 0.35]]) { let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += Math.max(0, M.skyDir(p, d, -PI + ((i + 0.5) / n) * 2 * PI)[2]); near(M.daily(p, d), (1361 * s) / n, 0.01); }
  ok(M.daily(PI / 2, e) > M.daily(0, e), 'midsummer pole');
  // the edge of day: at the hour angle H the Sun stands on the horizon; direction vectors have length one
  { const H = (M.dayLen(mel, -e) / 24) * PI; near(M.skyDir(mel, -e, H)[2], 0, 1e-12); near(Math.hypot(...M.skyDir(mel, -e, 1.1)), 1, 1e-12); }
  // phases
  near(M.SYN, 29.5306, 5e-5); near(M.elong(7), 85.34, 0.01); near(M.lit(M.elong(7)), 0.4593, 1e-4); near(M.lit(180), 1, 1e-12);
  { let s = 0; for (let i = 0; i < 1000; i++) s += M.lit(M.elong((i / 1000) * M.SYN)); near(s / 1000, 0.5, 1e-9); }
  // shadows: the length from similar triangles, zero width at the tip, equal apparent sizes there; the saros
  near(M.umbraLen(384), 373.6, 0.05); near(M.umbraAt(M.umbraLen(370), 370), 0, 1e-9); near(M.size(M.RM, M.umbraLen(384)), M.size(M.RS, M.AU - 384 + M.umbraLen(384)), 1e-9);
  ok(Math.abs(223 * 29.530589 - 242 * 27.212221) * 24 < 1, 'the saros misses by less than an hour'); near(223 * 29.530589, 6585.32, 0.005); near(242 * 27.212221, 6585.36, 0.005);
  for (const k of [300, 341, 350]) { const a = M.newMoon(k), b = M.newMoon(k + 223); near(b.J - a.J, 6585.32, 0.4); near(a.gamma, b.gamma, 0.09); }
};
