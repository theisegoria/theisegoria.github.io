// Diophantine equations. (1) The chord through (-1, 0) gives points of the unit circle and triples with a^2 + b^2 = c^2 for
// every slope m/n; the Berggren matrices preserve a^2 + b^2 - c^2; the tree from (3, 4, 5) lists every primitive triple with
// hypotenuse up to 1000 exactly once (compared with a brute-force search; 16 up to 100 and 158 up to 1000 are the published
// counts), and the descent formula walks every one of them back to the root with strictly falling hypotenuse.
// (2) The continued fractions of sqrt d have the published periods, the convergent at the end of the period gives the
// fundamental solution (compared with brute force for d <= 30 and with the published values for 61 and 109), and the
// elements of small norm repeat under multiplication by the unit with the norm preserved. (3) The Markov tree holds only
// solutions, its numbers up to 1325 are exactly OEIS A002559, a brute-force search finds no solution outside it, and the
// descent by jumping the largest coordinate reaches (1, 1, 1) in as many steps as the depth.
module.exports = (M, { ok, near, values }) => {
  // 1. the chord construction
  for (let n = 1; n <= 12; n++) for (let m = 1; m <= 12; m++) {
    const t = m / n, [x, y] = M.ptOnCircle(t);
    near(x * x + y * y, 1, 1e-12); near(M.slopeOf(x, y), t, 1e-9);
    const [a, b, c] = M.tripleMN(m, n); ok(a * a + b * b === c * c && M.gcd(M.gcd(a, b), c) === 1, `m/n = ${m}/${n} gives a primitive solution`);
    near(a / c, x, 1e-12); near(b / c, y, 1e-12);
  }
  for (const k of 'ABC') for (const v of [[3, 4, 5], [5, 12, 13], [20, 21, 29], [7, 3, 11]]) ok(M.lorentz(M.mul3(M.BERG[k], v)) === M.lorentz(v), `Berggren ${k} preserves a^2 + b^2 - c^2`);
  values(M.mul3(M.BERG.A, [3, 4, 5]), [5, 12, 13]); values(M.mul3(M.BERG.B, [3, 4, 5]), [21, 20, 29]); values(M.mul3(M.BERG.C, [3, 4, 5]), [15, 8, 17]);
  const brute = (N) => { const out = []; for (let c = 1; c <= N; c++) for (let a = 1; a < c; a += 2) { const b2 = c * c - a * a, b = Math.round(Math.sqrt(b2)); if (b > 0 && b * b === b2 && M.gcd(a, b) === 1) out.push(`${a},${b},${c}`); } return out.sort(); };
  const tree = M.primitives(1000), keys = tree.map((v) => v.join(',')).sort();
  ok(new Set(keys).size === keys.length, 'the tree lists no triple twice');
  values(keys, brute(1000));
  ok(M.primitives(100).length === 16 && tree.length === 158, '16 primitive triples with c <= 100 and 158 with c <= 1000');
  for (const v of tree) {
    const p = M.bergPath(v); ok(p.ok, `${v} descends to (3, 4, 5)`);
    for (let i = 0; i + 1 < p.chain.length; i++) ok(p.chain[i][2] < p.chain[i + 1][2], 'the hypotenuse falls at every step of the descent');
    let w = [3, 4, 5]; for (const L of p.letters) w = M.mul3(M.BERG[L], w); values(w, [...v]);
  }
  { const p = M.bergPath([20, 21, 29]); values(p.chain[0], [4, 3, 5]); ok(p.letters === 'B', 'the even-first triple uses the mirrored tree'); }
  ok(M.bestFrac(M.angleOf(5, 7))[0] === 5 && M.bestFrac(M.angleOf(5, 7))[1] === 7, 'dragging to the angle of 5/7 picks 5/7');

  // 2. Pell
  values(M.cfSqrt(13).period, [1, 1, 1, 1, 6]); values(M.cfSqrt(19).period, [2, 1, 3, 1, 2, 8]); values(M.cfSqrt(61).period, [1, 4, 3, 1, 2, 2, 1, 3, 4, 1, 14]);
  for (let d = 2; d <= 30; d++) {
    const s = Math.round(Math.sqrt(d)); if (s * s === d) continue;
    let x = 0, y = 0; for (let yy = 1; yy < 5000 && !x; yy++) { const x2 = d * yy * yy + 1, xx = Math.round(Math.sqrt(x2)); if (xx * xx === x2) { x = xx; y = yy; } }
    const f = M.pellFund(d); ok(Number(f.x) === x && Number(f.y) === y, `fundamental solution for d = ${d} is (${x}, ${y})`);
    let neg = null; for (let yy = 1; yy <= y && !neg; yy++) { const x2 = d * yy * yy - 1, xx = Math.round(Math.sqrt(x2)); if (xx * xx === x2) neg = [xx, yy]; }
    ok(!!neg === !!f.neg && (f.r % 2 === 1) === !!neg, `x^2 - ${d} y^2 = -1 is solvable exactly when the period is odd`);
    for (const c of M.convergents(d, 2 * f.r)) ok(Math.abs(Number(c.N)) < 2 * Math.sqrt(d) + 1, 'convergents have |N| < 2 sqrt d + 1');
  }
  { const f = M.pellFund(61); ok(f.x === 1766319049n && f.y === 226153980n, 'd = 61: (1766319049, 226153980)'); }
  { const f = M.pellFund(109); ok(f.x === 158070671986249n && f.y === 15140424455100n, 'd = 109: Fermat\'s challenge value'); }
  { const [x, y] = M.unitPower(13, 2); ok(x * x - 13n * y * y === 1n && x === 842401n && y === 233640n, 'eps^2 for d = 13'); }
  for (const d of M.DS) {
    const K = M.normK(d), np = M.normPoints(d, K), f = M.pellFund(d), s = Math.sqrt(d);
    near(np.le, Math.log(Number(f.x) + Number(f.y) * s), 1e-12);
    ok(np.pts.filter((p) => p.N === 1).length === 1 && np.pts.filter((p) => p.N === -1).length === (f.neg ? 1 : 0), `one fundamental domain holds 1 (and eta when it exists) for d = ${d}`);
    // multiplying by eps preserves the norm and moves the point by log eps
    for (const p of np.pts) { const B = BigInt, P0 = B(p.p), Q0 = B(p.q), dd = B(d), p2 = P0 * f.x + dd * Q0 * f.y, q2 = P0 * f.y + Q0 * f.x; ok(p2 * p2 - dd * q2 * q2 === B(p.N), 'the norm is multiplicative'); near(Math.log(Number(p2) + Number(q2) * s), p.la + np.le, 1e-7); }
    ok(np.pts.every((p) => p.la >= -1e-9 && p.la < np.le), 'the points lie in one period');
  }

  // 3. Markov
  const T = M.markovTree(6), T7 = M.markovTree(7), Bg = BigInt;
  ok(T.every((nd) => M.isMarkov(nd.t)), 'every node of the tree is a solution');
  ok(T7.every(({ t: [x, y, z] }) => Bg(x) ** 2n + Bg(y) ** 2n + Bg(z) ** 2n === 3n * Bg(x) * Bg(y) * Bg(z) || z > 2 ** 40), 'depth 7 nodes are solutions where doubles are exact');
  const nums = [...new Set(T7.flatMap((nd) => nd.t))].filter((x) => x <= 1325).sort((a, b) => a - b);
  values(nums, [1, 2, 5, 13, 29, 34, 89, 169, 194, 233, 433, 610, 985, 1325]);
  const inTree = new Set(T.map((nd) => nd.t.join(',')));
  let found = 0;
  for (let z = 1; z <= 450; z++) for (let y = 1; y <= z; y++) for (let x = 1; x <= y; x++) if (x * x + y * y + z * z === 3 * x * y * z) { found++; ok(inTree.has(`${x},${y},${z}`), `${x},${y},${z} is in the tree`); }
  ok(found === 11, 'eleven sorted solutions with largest coordinate at most 450');
  for (const nd of T) { const ch = M.descend(nd.t); ok(ch.length - 1 === nd.depth && ch[ch.length - 1].join() === '1,1,1', `descent from ${nd.t} takes ${nd.depth} jumps`); }
  for (const nd of T.filter((n) => n.depth <= 4)) for (let j = 0; j < 3; j++) { const u = M.jumpAt(nd.t, j); ok(M.isMarkov(u), 'a Vieta jump gives a solution'); }
  near(M.lagrange(1), Math.sqrt(5), 1e-12); near(M.lagrange(2), Math.sqrt(8), 1e-12);
  ok(M.lagrange(1325) < 3 && M.lagrange(1325) > M.lagrange(985), 'Markov constants increase towards 3');
};
