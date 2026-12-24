// Piano: the action is moved by contact alone, so the checks look for gaps and overlaps over the whole stroke and for the published
// regulation values; the string model against its wave speed, harmonics, momentum and node rule; tuning against closed forms.
module.exports = (M, { ok, near }) => {
  near(M.PK.h, M.BLOW - M.LETOFF, 0.02); near(M.slow(10).h, M.BLOW - M.LETOFF - M.DROP, 0.05); ok(M.PK.y > 7.8 && M.PK.y < 9, `let-off at ${M.PK.y.toFixed(1)} mm of key travel`);
  near(M.crownZ(M.AL0), M.STRING - 47, 1e-6); near(M.crownZ(0), M.STRING, 1e-9);
  // slow press: nothing overlaps, and the hammer always rests on the jack or the lever
  for (let y = 0; y <= 10; y += 0.1) {
    const s = M.slow(y), c = M.knuckleAt(s.al), a = M.polyDist(s.jt, c) - 5, b = M.polyDist(s.lt, c) - 5;
    ok(a > -1e-6 && b > -1e-6, `y = ${y.toFixed(1)}: roller clear of jack and lever`); ok(y < 0.05 || Math.min(a, b) < 1e-3, `y = ${y.toFixed(1)}: hammer is supported`);
    ok(s.J(M.TOE)[1] < M.ZD + 1e-6, 'the toe never passes through the let-off button'); ok(s.Lv([M.DRX, 106.9])[1] < M.ZS + 1e-6, 'the lever never passes through the drop screw'); ok(s.h < M.BLOW - 1.4, 'a slow press never touches the string');
    const cap = M.rot(s.cap, -s.ph, M.W); near(cap[1] + 5, M.W[1] + M.HEEL, 1e-6);
  }
  ok(M.slow(5).js < 1e-9 && M.slow(9.5).js > 0.05, 'the jack stands upright until it meets the button, then tips out'); ok(M.damperLift(2) === 0 && M.damperLift(10) > 4, 'the damper rises from half blow on');
  for (const h of [32, 38, 44]) { const p = M.pose(10, h), c = M.knuckleAt(p.al); ok(M.polyDist(p.jt, c) > 5 - 1e-4 && M.polyDist(p.lt, c) > 5 - 1e-4, 'caught hammer: roller clear of jack and lever'); }
  // blows: hammer about five times the key's speed; 5 m/s at the loudest; silent below a threshold; caught 15 mm below the string
  { const b = M.blow(1), c = M.blow(0.4); ok(b.vs / 1 > 4 && b.vs < 5.5 && c.vs / 0.4 > 4 && c.vs / 0.4 < 5.5, 'hammer speed about five times key speed'); near(b.h(b.end), 32, 1e-6); ok(M.blow(0.04).hs === null && M.blow(0.12).hs !== null, 'too soft a touch is silent'); ok(b.free < b.hs, 'the hammer flies free before it strikes'); }
  near(M.vMin, 0.1716, 1e-3);
  // string and hammer: middle C, contact near 2 ms falling with loudness, momentum balance, energy never grows, a node takes no energy
  near(M.f1(), 263, 0.5); near(M.inharm(), 3.76e-4, 2e-6);
  { const s = M.strike(2), l = M.strike(0.5), f = M.strike(6); ok(l.tContact > s.tContact && s.tContact > f.tContact && s.tContact > 1.5e-3 && s.tContact < 3e-3, 'contact gets shorter as the blow gets harder'); near(s.imp, M.C4.M * (2 - s.vOut), 2e-4); ok(f.peakF / s.peakF > 3, 'force grows faster than speed');
    const E = (r) => r.modes.reduce((a, m) => a + m.e, 0); ok(E(s) + 0.5 * M.C4.M * s.vOut ** 2 < 0.5 * M.C4.M * 4 && E(s) > 0.1 * 0.5 * M.C4.M * 4, 'string energy below the hammer energy lost'); const hi = (r) => r.modes.slice(5, 20).reduce((a, m) => a + m.e, 0) / E(r); ok(hi(f) > 2 * hi(l), 'harder blow, larger share of high partials');
    const q = M.strike(2, 0.2); ok(q.modes[4].e < 1e-3 * q.modes[0].e, 'struck at one fifth: no fifth partial'); near(s.modes[1].f / s.modes[0].f, 2 * Math.sqrt((1 + 4 * M.inharm()) / (1 + M.inharm())), 1e-9); }
  // tuning
  near(M.EA, 1.5708e5, 20); near(M.pinT(1) - 670, 12.3, 0.05); near(M.pinCents(1), 15.75, 0.05); near(M.C4F, 261.6256, 1e-3); near(Math.abs(M.beats(1, 0)), 0.886, 0.002); near(M.beats(2, 0), 10.382, 0.003); near(M.beats(0, 0.21), 0.504, 0.01);
  { const t = M.totals(); ok(t.n > 225 && t.n < 245 && t.T > 1.9e5 && t.T < 2.2e5, 'about 230 strings and 21 tonnes'); }
};
