'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const fig = (host, o) => { const f = L.fig(host, o); f.svg.setAttribute('data-ig-tex', 'off'); return f; };
  const noStroke = (t) => { t.style.stroke = 'none'; return t; };
  const mod = (a, n) => ((a % n) + n) % n;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const powmod = (b, e, m) => { let r = 1 % m; b = mod(b, m); while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e >>= 1; } return r; };
  const sup = (n) => String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
  const tx0 = String.raw;
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

  D.modular = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const n = Math.round(v.n), a = Math.round(v.a), b = Math.round(v.b), top = Math.max(a, b, n);
      const ang = (m) => Math.PI / 2 - L.TAU * m / n; // clockwise, 0 at the top, like a clock
      const R0 = 0.5, dR = 0.75 / Math.max(1, Math.ceil((top + 1) / n)), rad = (m) => R0 + dR * (m / n) + 0.05;
      const P = (m, r = rad(m)) => [r * Math.cos(ang(m)), r * Math.sin(ang(m))];
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(`The integers wound onto a clock with ${n} hours: one turn of the spiral per ${n} integers.`, `整数を ${n} 時間の時計に巻き付けたもの。${n} 個ごとに螺旋が1周します。`));
      const f = fig(c1, { axes: false, x: [-1.62, 1.62], y: [-1.62, 1.62], equal: true, maxH: 380 });
      const ra = mod(a, n), rb = mod(b, n), same = ra === rb;
      for (let r = 0; r < n; r++) { const q = P(r, 1.42); f.seg([0, 0], q, { c: r === ra || r === rb ? (same || r === ra ? 'c1' : 'c2') : 'muted', w: r === ra || r === rb ? 1.8 : 0.7, op: r === ra || r === rb ? 0.8 : 0.25, layer: 'under' }); noStroke(f.text(...P(r, 1.56), String(r), { small: n > 14, dy: 4, c: r === ra || r === rb ? 'ink' : 'muted' })); }
      f.line(L.sample(0, top, top * 12, (m) => P(m)), { c: 'muted', w: 1, op: 0.55 });
      for (let m = 0; m <= top; m++) {
        const q = P(m), hot = m === a || m === b;
        f.dot(q[0], q[1], { c: m === a ? 'c1' : m === b ? (same ? 'c1' : 'c2') : 'muted', r: hot ? 7 : 2.4, op: hot ? 1 : 0.7 });
      }
      [[a, 'c1'], [b, same ? 'c1' : 'c2']].forEach(([m, c], i) => { if (a === b && i) return; const q = P(m); f.text(q[0], q[1], String(m), { c, dx: i ? -10 : 10, anchor: i ? 'end' : 'start', dy: 4 }); });
      // right: repeated addition vs multiplication
      L.h('p', 'lab-cap', c2, T(tx0`\(ab \bmod n\) as repeated addition: \(${b}\) steps of size \(${a}\) from \(0\) land on the same hour as \(${b}\) steps of size \(${ra}\).`, tx0`繰り返しの足し算としての \(ab \bmod n\)：\(0\) から大きさ \(${a}\) の歩幅で \(${b}\) 歩進むと、大きさ \(${ra}\) の歩幅で \(${b}\) 歩進むのと同じ時刻に着きます。`));
      const g = fig(c2, { axes: false, x: [-1.4, 1.4], y: [-1.6, 1.4], equal: true, maxH: 400 });
      const Q = (r, s = 1) => [s * Math.cos(ang(r)), s * Math.sin(ang(r))];
      g.circle(0, 0, 1, { c: 'muted', w: 1, op: 0.5, layer: 'under' });
      for (let r = 0; r < n; r++) { g.dot(...Q(r), { c: 'muted', r: 3, layer: 'under' }); noStroke(g.text(...Q(r, 1.2), String(r), { small: true, dy: 4, c: 'muted', layer: 'under' })); }
      const ab = mod(a * b, n);
      const hops = L.seq(b + 1, (j) => mod(j * ra, n));
      const draw = (t) => {
        g.clear('main'); g.clear('over');
        const k = Math.min(b, Math.floor(t));
        for (let j = 0; j < k; j++) {
          const p = Q(hops[j], 0.97), q = Q(hops[j + 1], 0.97);
          if (hops[j] === hops[j + 1]) continue;
          g.arrow(p, q, { c: 'c3', w: 1.8, op: 0.35 + 0.65 * (j + 1) / Math.max(1, k) });
        }
        g.dot(0, 1, { c: 'ink', r: 4 });
        const end = Q(hops[k]);
        g.dot(end[0], end[1], { c: k === b ? 'hl' : 'c3', r: 8 });
        if (k === b) g.text(0, -1.47, tx0`\(ab\equiv ${ab}\pmod{${n}}\)`, { dy: 4, c: 'ink' });
        return k;
      };
      const DUR = b + 0.6;
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => { const k = draw(t / 0.45); L.setText(label, t / 0.45 < DUR ? tx0`\(${k}\times${ra}\equiv ${mod(k * ra, n)}\pmod{${n}}\)` : ''); return t / 0.45 < DUR; }, { autoplay: false, once: true, duration: DUR * 0.45, initialT: 1e6, playLabel: T('Walk the steps', '歩みを再生') });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: tx0`\(a=${a}\)` }, { kind: 'dot', c: same ? 'c1' : 'c2', label: tx0`\(b=${b}\)` }, { c: 'c3', label: T(tx0`steps of size \(a \bmod n=${ra}\)`, tx0`歩幅 \(a \bmod n=${ra}\)`) }, { kind: 'dot', c: 'hl', label: T(tx0`landing hour \(ab \bmod n\)`, tx0`到着する時刻 \(ab \bmod n\)`) }]);
      ctx.readout([
        { k: tx0`\(a \bmod n,\ b \bmod n\)`, v: `${ra}, ${rb}` },
        { k: tx0`\(a-b\)`, v: tx0`\(${a - b}=${n}\times(${(a - b - mod(a - b, n)) / n})+${mod(a - b, n)}\)` },
        { k: tx0`\(a\equiv b\pmod{${n}}\)`, v: same ? T('yes', 'はい') : T('no', 'いいえ'), tone: same ? 'good' : 'warn' },
        { k: tx0`\(a+b,\ ab \bmod n\)`, v: `${mod(a + b, n)}, ${ab}`, tone: 'key' },
      ], same ? T('Congruent integers sit on the same ray of the spiral, so they are the same residue class.', '合同な整数は螺旋の同じ半直線上にあり、同じ剰余類に属します。') : T(tx0`Different rays: \(n\) does not divide \(a-b\).`, tx0`半直線が異なるので、\(n\) は \(a-b\) を割り切りません。`));
    },
  };

  D.sieve = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const N = Math.round(v.limit), COLS = 10, rows = Math.ceil(N / COLS);
      const primesUsed = [2, 3, 5, 7].filter((p) => p * p <= N);
      const PC = { 2: 'c1', 3: 'c2', 5: 'c3', 7: 'c4' };
      const spf = L.seq(N + 1, (x) => { for (const p of [2, 3, 5, 7]) if (x % p === 0 && x > p) return p; return 0; });
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx0`The numbers \(1\) to \(${N}\). Each prime \(p\le\sqrt{${N}}\) crosses out its multiples from \(p^2\) on, in its own color.`, tx0`\(1\) から \(${N}\) までの数。\(\sqrt{${N}}\) 以下の各素数 \(p\) が \(p^2\) 以降の倍数を自分の色で消します。`));
      const f = fig(c1, { axes: false, x: [0, COLS], y: [0, rows], equal: true, maxH: 460, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const cp = f.X(1) - f.X(0);
      const cell = (x) => [(x - 1) % COLS, rows - 1 - Math.floor((x - 1) / COLS)];
      const draw = (stage, frac) => {
        // stage: how many sieving primes are finished; frac: progress within the current one
        f.clear('main'); f.clear('over');
        for (let x = 1; x <= N; x++) {
          const [cx, cy] = cell(x), p = spf[x], pi = primesUsed.indexOf(p);
          const struck = p && (pi < stage || (pi === stage && x <= p * p + frac * (N - p * p)));
          const prime = isPrime(x), revealed = prime && (stage >= primesUsed.length || x <= primesUsed[stage]);
          f.rect(cx + 0.06, cy + 0.06, 0.88, 0.88, { c: struck ? PC[p] : revealed ? 'hl' : 'muted', fo: struck ? 0.18 : revealed ? 0.32 : 0.04, w: revealed ? 1.6 : 0.8, op: struck ? 0.55 : 1, rx: 3 });
          const t = noStroke(f.text(cx + 0.5, cy + 0.5, String(x), { dy: 4, small: cp < 36, c: struck ? 'muted' : 'ink' }));
          if (struck) { t.style.opacity = '0.55'; f.seg([cx + 0.2, cy + 0.2], [cx + 0.8, cy + 0.8], { c: PC[p], w: 1.6, layer: 'over' }); }
          else if (prime) t.style.fontWeight = '700';
        }
      };
      const NP = primesUsed.length, SEG = 1.1, DUR = NP * SEG + 0.3;
      // right: pi(x) against x / ln x and li(x)
      const primes = L.seq(N, (i) => i + 1).filter(isPrime);
      L.h('p', 'lab-cap', c2, T(tx0`The count \(\pi(x)\) of primes up to \(x\), with two classical approximations.`, tx0`\(x\) 以下の素数の個数 \(\pi(x)\) と、2つの古典的な近似。`));
      const li = (x) => { let s = 0; const h = (x - 2) / 400; for (let i = 0; i < 400; i++) { const t = 2 + (i + 0.5) * h; s += h / Math.log(t); } return s + 1.045; };
      const ymax = Math.max(primes.length, li(N)) * 1.1;
      const g = fig(c2, { x: [0, N * 1.32], y: [0, ymax], aspect: 0.8, maxH: 460, xlabel: tx0`\(x\)`, ylabel: tx0`\(\pi(x)\)` });
      const step = []; let c = 0; for (let x = 0; x <= N; x++) { if (isPrime(x)) { step.push([x, c]); c++; } step.push([x, c]); }
      g.line(step, { c: 'c1', w: 2.4 });
      g.line(L.sample(3, N, 200, (x) => x / Math.log(x)), { c: 'c2', w: 1.8, dash: '6 4' });
      g.line(L.sample(2, N, 200, li), { c: 'c3', w: 1.8, dash: '2 3' });
      g.dot(N, primes.length, { c: 'hl', r: 6 });
      g.text(N, primes.length, tx0`\(\pi(${N})=${primes.length}\)`, { anchor: 'start', dx: 10, dy: 4 });
      g.hover((x) => { const xi = Math.round(x); if (xi < 1 || xi > N) return null; const pc = primes.filter((p) => p <= xi).length; return { x: xi, y: pc, text: `π(${xi}) = ${pc}, x/ln x = ${fmt(xi / Math.log(Math.max(2, xi)), 1)}` }; });
      ctx.state.anim = L.animator(c1, (dt, t, label) => {
        const st = Math.min(NP, Math.floor(t / SEG)), fr = Math.min(1, (t - st * SEG) / (SEG * 0.8));
        draw(st, fr);
        L.setText(label, st < NP ? T(`crossing out multiples of ${primesUsed[st]}`, `${primesUsed[st]} の倍数を消しています`) : '');
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Run the sieve', '篩を実行') });
      L.legend(ctx.host, primesUsed.map((p) => ({ kind: 'fill', c: PC[p], label: T(`multiple of ${p}`, `${p} の倍数`) })).concat([{ kind: 'fill', c: 'hl', label: T('prime', '素数') }, { c: 'c1', label: tx0`\(\pi(x)\)` }, { c: 'c2', dash: true, label: tx0`\(x/\ln x\)` }, { c: 'c3', dash: true, label: tx0`\(\operatorname{li}(x)\)` }]));
      ctx.readout([
        { k: tx0`\(\pi(${N})\)`, v: String(primes.length), tone: 'key' },
        { k: tx0`\(\sqrt{${N}}\)`, v: fmt(Math.sqrt(N), 2) },
        { k: T('sieving primes', 'ふるいに使う素数'), v: primesUsed.join(', ') },
        { k: tx0`\(${N}/\ln ${N}\)`, v: fmt(N / Math.log(N), 1) },
        { k: tx0`\(\operatorname{li}(${N})\)`, v: fmt(li(N), 1) },
      ], T(tx0`Every composite up to \(${N}\) has a prime factor at most \(\sqrt{${N}}\approx${fmt(Math.sqrt(N), 2)}\), so after \(${primesUsed[primesUsed.length - 1]}\) nothing is left to cross out. Each composite is colored by its smallest prime factor.`, tx0`\(${N}\) 以下の合成数はすべて \(\sqrt{${N}}\approx${fmt(Math.sqrt(N), 2)}\) 以下の素因数をもつので、\(${primesUsed[primesUsed.length - 1]}\) の後には消すものが残りません。合成数は最小の素因数の色で塗っています。`));
    },
  };

  D.rsa = {
    render(ctx, v) {
      const PS = [3, 5, 7, 11, 13], QS = [5, 7, 11, 13, 17];
      const p = PS[L.clamp(Math.round(v.p), 0, 4)], q = QS[L.clamp(Math.round(v.q), 0, 4)];
      const row = L.h('div', 'lab-row', ctx.host);
      if (p === q) {
        L.h('p', 'lab-cap', ctx.host, T(tx0`Choose two different primes: with \(p=q\) the modulus is a square and decryption fails for multiples of \(p\).`, tx0`異なる2つの素数を選んでください。\(p=q\) では法が平方数になり、\(p\) の倍数で復号に失敗します。`));
        ctx.readout([{ k: tx0`\(p=q\)`, v: String(p), tone: 'warn' }]);
        return;
      }
      const N = p * q, phi = (p - 1) * (q - 1);
      let e = 3; while (gcd(e, phi) !== 1) e += 2;
      let d = 1; while ((e * d) % phi !== 1) d++;
      const m0 = Math.round(v.m), m = mod(m0, N), c = powmod(m, e, N), back = powmod(c, d, N);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx0`Encryption \(c=m^e \bmod ${N}\) for every message \(m\). One dot per column and per row: it is a permutation.`, tx0`すべてのメッセージ \(m\) に対する暗号化 \(c=m^e \bmod ${N}\)。各列・各行に点がちょうど1つあり、置換になっています。`));
      const f = fig(c1, { x: [-1, N], y: [-1, N], equal: true, maxH: 380, xlabel: T(tx0`message \(m\)`, tx0`メッセージ \(m\)`), ylabel: T(tx0`cipher \(c\)`, tx0`暗号 \(c\)`) });
      for (let x = 0; x < N; x++) { const y = powmod(x, e, N); f.dot(x, y, { c: gcd(x, N) === 1 ? 'c1' : 'c2', r: N > 100 ? 1.8 : 2.6, op: 0.8 }); }
      f.seg([m, -1], [m, c], { c: 'hl', w: 1.4, dash: '3 3' }); f.seg([-1, c], [m, c], { c: 'hl', w: 1.4, dash: '3 3' });
      f.dot(m, c, { c: 'hl', r: 7 });
      f.text(m, c, `(${m}, ${c})`, { dx: m > N * 0.7 ? -10 : 10, anchor: m > N * 0.7 ? 'end' : 'start', dy: -8 });
      // right: powers of m cycle, so m^(ed) returns to m. Show one period: from k = 1 the sequence repeats with period per.
      const K = e * d;
      const per = (() => { let x = m % N, k = 1; for (;;) { x = (x * m) % N; if (x === m % N) return k; k++; } })();
      const P = per + 1, ke = e <= P ? e : 1 + ((e - 1) % per);
      L.h('p', 'lab-cap', c2, T(tx0`One period of the powers \(m^k \bmod ${N}\): from \(k=1\) they repeat every \(${per}\) steps. Step \(e\) gives the cipher, and \(ed=${K}=1+${(K - 1) / phi}\,\varphi(N)\equiv1\pmod{${per}}\), so step \(ed\) lands on \(m\) again.`, tx0`べき \(m^k \bmod ${N}\) の1周期。\(k=1\) から \(${per}\) ステップごとに繰り返します。\(e\) 番目が暗号で、\(ed=${K}=1+${(K - 1) / phi}\,\varphi(N)\equiv1\pmod{${per}}\) なので \(ed\) 番目で再び \(m\) に戻ります。`));
      const g = fig(c2, { x: [-0.5, P + 0.5], y: [-1, N], aspect: 0.8, maxH: 380, xlabel: tx0`\(k\)`, ylabel: tx0`\(m^k \bmod N\)` });
      const pts = L.seq(P + 1, (k) => [k, powmod(m, k, N)]);
      g.line(pts, { c: 'c1', w: 1, op: 0.4 });
      pts.forEach(([k, y]) => g.dot(k, y, { c: 'c1', r: P > 30 ? 2.4 : 3.2, op: 0.85 }));
      g.vline(1, { c: 'muted', w: 0.8, dash: '2 4', op: 0.6 }); g.vline(P, { c: 'muted', w: 0.8, dash: '2 4', op: 0.6 });
      g.hline(m, { c: 'hl', w: 1, dash: '4 4' });
      // label placement: try four corners around the dot and keep the first one clear of the neighbouring segments and the frame
      const ux = 1 / (g.X(1) - g.X(0)), uy = 1 / (g.Y(0) - g.Y(1));
      const hit = (r, a, b) => { // does segment a-b cross rectangle r = [x0,x1,y0,y1]
        const [x0, x1, y0, y1] = r; let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [pp, qq] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) { if (pp === 0) { if (qq < 0) return false; } else { const t = qq / pp; if (pp < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); } }
        return t0 <= t1;
      };
      const label = (k, txt, o) => {
        const y = pts[k][1], w = (txt.length * 7 + 6) * ux, h = 14 * uy;
        const cands = [[10, -10, 'start'], [10, 16, 'start'], [-10, -10, 'end'], [-10, 16, 'end']];
        let best = cands[0], bs = 1e9;
        for (const [dx, dy, anchor] of cands) {
          const x0 = anchor === 'start' ? k + dx * ux : k + dx * ux - w, yc = y - dy * uy, r = [x0, x0 + w, yc - h / 2, yc + h / 2];
          if (r[0] < -0.5 || r[1] > P + 0.5 || r[2] < -1 || r[3] > N) continue;
          let sc = 0; for (let j = Math.max(0, k - 3); j < Math.min(P, k + 3); j++) if (hit(r, pts[j], pts[j + 1])) sc++;
          if (sc < bs) { bs = sc; best = [dx, dy, anchor]; if (!sc) break; }
        }
        g.text(k, y, txt, Object.assign({ dx: best[0], dy: best[1] + 4, anchor: best[2], small: true }, o));
      };
      g.dot(ke, c, { c: 'c2', r: 6.5 }); label(ke, e <= P ? tx0`\(k=e=${e}\)` : tx0`\(k=e\equiv ${ke}\)`, { c: 'c2' });
      g.dot(P, back, { c: 'hl', r: 7 }); label(P, tx0`\(k=ed\equiv ${P}\)`, {});
      g.dot(1, m, { c: 'hl', r: 5 }); label(1, tx0`\(k=1\)`, { c: 'muted' });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T(tx0`\(m\) coprime to \(N\)`, tx0`\(N\) と互いに素な \(m\)`) }, { kind: 'dot', c: 'c2', label: T(tx0`\(m\) sharing a factor with \(N\) (still decrypts)`, tx0`\(N\) と共通因数をもつ \(m\)（それでも復号できる）`) }, { kind: 'dot', c: 'hl', label: T('your message', '選んだメッセージ') }, { c: 'muted', dash: true, label: T(tx0`period \(${per}\): one full cycle of \(m^k\)`, tx0`周期 \(${per}\)：\(m^k\) の1周期`) }]);
      ctx.readout([
        { k: tx0`\(N=pq\)`, v: tx0`\(${p}\cdot${q}=${N}\)` }, { k: tx0`\(\varphi(N)\)`, v: tx0`\(${p - 1}\cdot${q - 1}=${phi}\)` },
        { k: T(tx0`public \(e\)`, tx0`公開指数 \(e\)`), v: String(e) }, { k: T(tx0`private \(d\)`, tx0`秘密指数 \(d\)`), v: tx0`\(${d}\ \ (ed=${K}\equiv1\pmod{${phi}})\)` },
        { k: tx0`\(c=m^e \bmod N\)`, v: tx0`\(${m}^{${e}}\equiv ${c}\)`, tone: 'key' },
        { k: tx0`\(c^d \bmod N\)`, v: String(back), tone: back === m ? 'good' : 'warn' },
        { k: T(tx0`period of \(m^k\)`, tx0`\(m^k\) の周期`), v: `${per}` + (gcd(m, N) === 1 ? T(tx0` (the order of \(m\))`, tx0`（\(m\) の位数）`) : '') },
      ], (m0 >= N ? T(tx0`The message must be smaller than \(N\), so \(m=${m0}\) is read as \(${m0} \bmod ${N}=${m}\). `, tx0`メッセージは \(N\) より小さくなければならないので、\(m=${m0}\) を \(${m0} \bmod ${N}=${m}\) として扱います。`) : '') + T(tx0`\(e\) is the smallest odd exponent coprime to \(\varphi(N)\), and \(d\) is its inverse modulo \(\varphi(N)\).`, tx0`\(e\) は \(\varphi(N)\) と互いに素な最小の奇数、\(d\) は \(\varphi(N)\) を法とする \(e\) の逆元です。`));
    },
  };

  /* ---------- models for the new experiments ---------- */
  const egcd = (a, b) => { // Euclid with the extended (Bezout) coefficients: x a + y b = g
    const rows = []; let r0 = a, r1 = b, s0 = 1, s1 = 0, t0 = 0, t1 = 1;
    while (r1 !== 0) { const q = Math.floor(r0 / r1), r2 = r0 - q * r1; rows.push({ a: r0, b: r1, q, r: r2 }); [r0, r1] = [r1, r2]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; }
    return { g: r0, x: s0, y: t0, rows };
  };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const crt = (r, m, s, n) => { const E = egcd(m, n), g = E.g, l = m / g * n; if (mod(s - r, g) !== 0) return null; const k = mod(((s - r) / g) * E.x, n / g); return { x: mod(r + m * k, l), l, g }; };
  const units = (n) => L.seq(n, (i) => i).filter((u) => gcd(u, n) === 1 && (n > 1 || u === 0));
  const phi = (n) => units(n).length;
  const ord = (a, n) => { if (gcd(a, n) !== 1) return 0; let x = mod(a, n), k = 1; while (x !== 1 % n) { x = (x * a) % n; k++; if (k > n) return 0; } return k; };
  const primRoots = (n) => { const f = phi(n); return units(n).filter((u) => ord(u, n) === f); };
  const cyclesOf = (a, n) => { // orbits of x -> a x on the units
    const U = units(n), seen = new Set(), out = [];
    for (const u of U) { if (seen.has(u)) continue; const c = []; let x = u; while (!seen.has(x)) { seen.add(x); c.push(x); x = mod(a * x, n); } out.push(c); }
    return out;
  };
  const rsaKeys = (p, q, e0 = 3) => { const N = p * q, f = (p - 1) * (q - 1); let e = e0; while (gcd(e, f) !== 1) e += 2; const d = mod(egcd(e, f).x, f); return { N, f, e, d }; };
  const tx = String.raw;
  const CYC = ['c1', 'c3', 'c4', 'c2'];

  /* ---------- 4. Euclid, Bezout and the Chinese remainder theorem ---------- */
  D['nt-euclid-crt'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const m = Math.round(v.m), n = Math.round(v.n), r = mod(Math.round(v.r), m), s = mod(Math.round(v.s), n);
      const big = Math.max(m, n), small = Math.min(m, n), E = egcd(big, small), B = egcd(m, n), g = B.g, l = lcm(m, n), sol = crt(r, m, s, n);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Euclid's algorithm on \(${big}\) and \(${small}\): each row \(a=qb+r\) cuts \(q\) copies of \(b\) out of \(a\), and the remainder \(r\) becomes the next divisor.`, tx`\(${big}\) と \(${small}\) に対するユークリッドの互除法。各行 \(a=qb+r\) は \(a\) から \(b\) を \(q\) 個切り取り、余り \(r\) が次の除数になります。`));
      const R = E.rows.length;
      const f = L.fig(c1, { axes: false, x: [0, big * 2.05], y: [-1.4, R + 0.2], aspect: 0.3 + 0.075 * R, maxH: 380 });
      const draw = (k) => {
        f.clear('main'); f.clear('over');
        E.rows.slice(0, k).forEach((w, i) => {
          const y = R - 1 - i, sc = big / w.a;
          for (let j = 0; j < w.q; j++) f.rect(j * w.b * sc, y + 0.15, w.b * sc, 0.7, { c: 'c1', fo: j % 2 ? 0.28 : 0.5, w: 1, layer: 'main' });
          if (w.r) f.rect(w.q * w.b * sc, y + 0.15, w.r * sc, 0.7, { c: 'c2', fo: 0.55, w: 1.2, layer: 'main' });
          f.text(big * 1.06, y + 0.5, tx`\(${w.a}=${w.q}\cdot${w.b}+${w.r}\)`, { anchor: 'start', dy: 4, small: true, layer: 'main', c: w.r ? 'ink' : 'muted' });
        });
        if (k >= R) {
          const sx = big === m ? B.x : B.y, sy = big === m ? B.y : B.x;
          f.text(big * 1.02, -0.75, tx`\(${g}=${sx}\cdot${big}${sy < 0 ? '-' : '+'}${Math.abs(sy)}\cdot${small}\)`, { anchor: 'middle', dy: 4, c: 'hl', layer: 'main' });
        }
      };
      ctx.state.anim = L.animator(c1, (dt, t, label) => { const k = Math.min(R, Math.floor(t / 0.7)); draw(k); L.setText(label, k < R ? T(`division ${k + 1} of ${R}`, `${R} 回中 ${k + 1} 回目の割り算`) : ''); return k < R; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Run the divisions', '割り算を実行') });
      // right: two combs on 0 .. lcm - 1
      L.h('p', 'lab-cap', c2, T(tx`Every \(x\) in \(0,\dots,${l - 1}\) with \(x\equiv ${r}\pmod{${m}}\) (top) and with \(x\equiv ${s}\pmod{${n}}\) (bottom). Drag the first tooth of either comb.`, tx`\(0,\dots,${l - 1}\) のうち \(x\equiv ${r}\pmod{${m}}\) を満たすもの（上）と \(x\equiv ${s}\pmod{${n}}\) を満たすもの（下）。どちらかの櫛の最初の歯をドラッグできます。`));
      const gfig = L.fig(c2, { x: [-0.5, l - 0.5], y: [-0.3, 3.1], aspect: 0.62, maxH: 340, xlabel: tx`\(x\)`, ticksY: [], ticksX: [[0, '0'], [Math.round(l / 2), String(Math.round(l / 2))], [l - 1, String(l - 1)]] });
      const rd = l > 150 ? 2 : 3.2;
      gfig.text(l - 0.5, 3.05, tx`\(\bmod ${m}\)`, { anchor: 'end', small: true, c: 'c1', dy: 4, layer: 'under' }); gfig.text(l - 0.5, -0.12, tx`\(\bmod ${n}\)`, { anchor: 'end', small: true, c: 'c3', dy: 4, layer: 'under' });
      for (let x = r; x < l; x += m) { gfig.seg([x, 2.2], [x, 2.75], { c: 'c1', w: 1.4, layer: 'under' }); gfig.dot(x, 2.2, { c: 'c1', r: rd }); }
      for (let x = s; x < l; x += n) { gfig.seg([x, 0.25], [x, 0.8], { c: 'c3', w: 1.4, layer: 'under' }); gfig.dot(x, 0.8, { c: 'c3', r: rd }); }
      if (sol) { gfig.seg([sol.x, 0.15], [sol.x, 2.85], { c: 'hl', w: 2.4 }); gfig.dot(sol.x, 1.5, { c: 'hl', r: 7 }); gfig.text(sol.x, 1.5, tx`\(x=${sol.x}\)`, { anchor: sol.x > l * 0.6 ? 'end' : 'start', dx: sol.x > l * 0.6 ? -10 : 10, dy: 4 }); }
      else gfig.text(l / 2, 1.5, T('the combs never meet', '2つの櫛は重なりません'), { dy: 4, c: 'c2' });
      gfig.handle(r, 2.95, { c: 'c1', axis: 'x', snap: 1, bounds: [0, m - 1, 0, 3], label: tx`\(r\)`, onDrag: (x) => ctx.set('r', Math.round(x)) });
      gfig.handle(s, 0.05, { c: 'c3', axis: 'x', snap: 1, bounds: [0, n - 1, 0, 3], label: tx`\(s\)`, onDrag: (x) => ctx.set('s', Math.round(x)) });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('copies of the divisor', '除数の写し') }, { kind: 'fill', c: 'c2', label: T('remainder', '余り') }, { kind: 'dot', c: 'c1', label: tx`\(x\equiv r\pmod m\)` }, { kind: 'dot', c: 'c3', label: tx`\(x\equiv s\pmod n\)` }, { c: 'hl', label: T('common solution', '共通の解') }]);
      ctx.readout([
        { k: tx`\(\gcd(${m},${n})\)`, v: String(g), tone: g === 1 ? 'good' : 'warn' },
        { k: T('Bézout', 'ベズー'), v: tx`\(${B.x}\cdot${m}${B.y < 0 ? '-' : '+'}${Math.abs(B.y)}\cdot${n}=${g}\)` },
        { k: tx`\(\operatorname{lcm}(m,n)\)`, v: String(l) },
        { k: T('solution', '解'), v: sol ? tx`\(x\equiv ${sol.x}\pmod{${l}}\)` : T('none', 'なし'), tone: sol ? 'key' : 'warn' },
      ], g === 1 ? T(tx`Since \(\gcd=1\), the solution is \(x\equiv r\cdot(${B.y})\cdot${n}+s\cdot${B.x}\cdot${m}\pmod{${m * n}}\): the first term is \(\equiv r\) mod \(${m}\) and \(\equiv0\) mod \(${n}\), the second the other way round.`, tx`\(\gcd=1\) なので解は \(x\equiv r\cdot(${B.y})\cdot${n}+s\cdot${B.x}\cdot${m}\pmod{${m * n}}\) です。第1項は \(${m}\) を法として \(\equiv r\)、\(${n}\) を法として \(\equiv0\) で、第2項はその逆です。`)
        : sol ? T(tx`The moduli share the factor \(${g}\), and \(r\equiv s\pmod{${g}}\), so there is exactly one solution modulo \(\operatorname{lcm}=${l}\).`, tx`法は共通因数 \(${g}\) をもち、\(r\equiv s\pmod{${g}}\) なので、\(\operatorname{lcm}=${l}\) を法としてちょうど1つの解があります。`)
          : T(tx`The moduli share the factor \(${g}\) but \(r\not\equiv s\pmod{${g}}\), so no integer satisfies both.`, tx`法は共通因数 \(${g}\) をもちますが \(r\not\equiv s\pmod{${g}}\) なので、両方を満たす整数はありません。`));
    },
  };

  /* ---------- 5. The Fermat-Euler theorem: multiplication by a permutes the units ---------- */
  D['nt-fermat-euler'] = {
    render(ctx, v) {
      const n = Math.round(v.n), a = mod(Math.round(v.a), n), U = units(n), f0 = U.length, cop = gcd(a, n) === 1;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The \(\varphi(${n})=${f0}\) units modulo \(${n}\) (large dots) and the map \(x\mapsto ${a}x \bmod ${n}\). ${cop ? 'Each color is one cycle.' : 'It sends units to non-units.'}`, tx`\(${n}\) を法とする \(\varphi(${n})=${f0}\) 個の単数（大きな点）と写像 \(x\mapsto ${a}x \bmod ${n}\)。${cop ? '色ごとに1つの巡回です。' : '単数を単数でないものへ送ります。'}`));
      const f = L.fig(c1, { axes: false, x: [-1.45, 1.45], y: [-1.45, 1.45], equal: true, maxH: 380 });
      const ang = (k) => Math.PI / 2 - L.TAU * k / n, P = (k, s = 1) => [s * Math.cos(ang(k)), s * Math.sin(ang(k))];
      f.circle(0, 0, 1, { c: 'muted', w: 0.8, op: 0.4, layer: 'under' });
      const cyc = cop ? cyclesOf(a, n) : [], colOf = new Map();
      cyc.forEach((c, i) => c.forEach((x) => colOf.set(x, CYC[i % 4])));
      for (let k = 0; k < n; k++) { const u = gcd(k, n) === 1; f.dot(...P(k), { c: u ? (colOf.get(k) || 'ink') : 'muted', r: u ? 6 : 2.4, op: u ? 1 : 0.6 }); if (n <= 24 || u) f.text(...P(k, 1.2), String(k), { small: true, dy: 4, c: u ? 'ink' : 'muted' }); }
      U.forEach((x) => {
        const y = mod(a * x, n); if (y === x) return;
        const p = P(x, 0.93), q = P(y, 0.93), mid = [(p[0] + q[0]) * 0.36, (p[1] + q[1]) * 0.36];
        const pts = L.seq(25, (j) => { const t = j / 24, u = 1 - t; return [u * u * p[0] + 2 * u * t * mid[0] + t * t * q[0], u * u * p[1] + 2 * u * t * mid[1] + t * t * q[1]]; });
        f.line(pts, { c: cop ? colOf.get(x) : 'c2', w: 1.6, op: 0.8, arrow: true });
      });
      // right: the powers a^k
      L.h('p', 'lab-cap', c2, T(tx`The powers \(${a}^k \bmod ${n}\) for \(k=0,\dots,${f0}\). ${cop ? tx`They return to \(1\) every \(\operatorname{ord}(${a})\) steps, and \(\operatorname{ord}(${a})\) divides \(\varphi(${n})\).` : ''}`, tx`\(k=0,\dots,${f0}\) に対するべき \(${a}^k \bmod ${n}\)。${cop ? tx`\(\operatorname{ord}(${a})\) ステップごとに \(1\) に戻り、\(\operatorname{ord}(${a})\) は \(\varphi(${n})\) を割り切ります。` : ''}`));
      const g = L.fig(c2, { x: [-0.5, f0 + 0.5], y: [-0.8, n], aspect: 0.8, maxH: 360, xlabel: tx`\(k\)`, ylabel: tx`\(${a}^k \bmod ${n}\)` });
      const pts = L.seq(f0 + 1, (k) => [k, powmod(a, k, n)]);
      g.line(pts, { c: 'muted', w: 1, op: 0.5 });
      g.hline(1, { c: 'hl', w: 1, dash: '4 4' });
      pts.forEach(([k, y]) => g.dot(k, y, { c: y === 1 % n ? 'hl' : 'c1', r: y === 1 % n ? 5.5 : 3.4 }));
      const o = ord(a, n), aphi = powmod(a, f0, n);
      g.text(f0, aphi, tx`\(${a}^{${f0}}\equiv ${aphi}\)`, { anchor: 'end', dx: -8, dy: aphi > n * 0.8 ? 16 : -8, small: true, c: aphi === 1 % n ? 'hl' : 'c2' });
      L.legend(ctx.host, (cop ? cyc.slice(0, 4).map((c, i) => ({ kind: 'dot', c: CYC[i], label: T(`cycle of length ${c.length}`, `長さ ${c.length} の巡回`) })) : [{ c: 'c2', label: T('map on the units (not a permutation)', '単数上の写像（置換ではない）') }]).concat([{ kind: 'dot', c: 'hl', label: tx`\(a^k\equiv1\)` }]));
      const prod = U.reduce((p, u) => (p * u) % n, 1 % n), prodA = U.reduce((p, u) => (p * mod(a * u, n)) % n, 1 % n);
      ctx.readout([
        { k: tx`\(\varphi(${n})\)`, v: String(f0) },
        { k: tx`\(\prod u \bmod ${n}\)`, v: String(prod) },
        { k: tx`\(\prod (${a}u) \bmod ${n}\)`, v: String(prodA), tone: prodA === prod ? 'good' : 'warn' },
        { k: tx`\(${a}^{\varphi(${n})} \bmod ${n}\)`, v: String(aphi), tone: aphi === 1 % n ? 'key' : 'warn' },
        { k: tx`\(\operatorname{ord}(${a})\)`, v: cop ? String(o) : T('undefined', '定義されない') },
      ], cop ? T(tx`Multiplying by \(${a}\) only reorders the units, so \(\prod(${a}u)=${a}^{${f0}}\prod u\) equals \(\prod u\); cancelling the unit \(\prod u\) gives \(${a}^{${f0}}\equiv1\). There are \(${cyc.length}\) cycles of length \(${o}\), the cosets of the powers of \(${a}\).`, tx`\(${a}\) を掛けても単数の順序が入れ替わるだけなので、\(\prod(${a}u)=${a}^{${f0}}\prod u\) は \(\prod u\) に等しくなります。単数 \(\prod u\) で割ると \(${a}^{${f0}}\equiv1\) です。長さ \(${o}\) の巡回が \(${cyc.length}\) 個あり、これは \(${a}\) のべきの剰余類です。`)
        : T(tx`\(\gcd(${a},${n})=${gcd(a, n)}\ne1\): the map is not a permutation of the units and \(${a}^k\) never returns to \(1\).`, tx`\(\gcd(${a},${n})=${gcd(a, n)}\ne1\) なので、写像は単数の置換ではなく、\(${a}^k\) が \(1\) に戻ることはありません。`));
    },
  };

  /* ---------- 6. Primitive roots and discrete logarithms ---------- */
  D['nt-primitive-roots'] = {
    render(ctx, v) {
      const n = Math.round(v.n), g = mod(Math.round(v.g), n), U = units(n), f0 = U.length, o = ord(g, n), PR = primRoots(n);
      const lam = Math.max(...U.map((u) => ord(u, n)));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The powers \(${g}^0,${g}^1,${g}^2,\dots\) modulo \(${n}\) joined in order. Small numbers give the exponent \(k\) with \(${g}^k\equiv x\). Click a unit to use it as the base.`, tx`\(${n}\) を法とするべき \(${g}^0,${g}^1,${g}^2,\dots\) を順に結んだもの。小さな数は \(${g}^k\equiv x\) となる指数 \(k\) です。単数をクリックすると底になります。`));
      const f = L.fig(c1, { axes: false, x: [-1.5, 1.5], y: [-1.5, 1.5], equal: true, maxH: 390 });
      const ang = (k) => Math.PI / 2 - L.TAU * k / n, P = (k, s = 1) => [s * Math.cos(ang(k)), s * Math.sin(ang(k))];
      f.circle(0, 0, 1, { c: 'muted', w: 0.8, op: 0.35, layer: 'under' });
      const pw = o ? L.seq(o + 1, (k) => powmod(g, k, n)) : [];
      if (o) f.poly(pw.slice(0, o).map((x) => P(x, 0.98)), { c: o === f0 ? 'c1' : 'c4', fill: true, fo: 0.08, w: 1.8 });
      const logOf = new Map(); pw.slice(0, o).forEach((x, k) => logOf.set(x, k));
      for (let k = 0; k < n; k++) {
        const u = gcd(k, n) === 1, hit = logOf.has(k);
        const el = f.dot(...P(k), { c: k === g ? 'hl' : hit ? (o === f0 ? 'c1' : 'c4') : u ? 'c2' : 'muted', r: k === g ? 8 : u ? 5.5 : 2.2 });
        if (n <= 30 || u) f.text(...P(k, 1.2), String(k), { small: true, dy: 4, c: u ? 'ink' : 'muted' });
        if (hit && n <= 36) f.text(...P(k, 0.8), String(logOf.get(k)), { small: true, dy: 4, c: o === f0 ? 'c1' : 'c4' });
        if (u && el && el.style) { el.style.cursor = 'pointer'; el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', T(`use ${k} as the base`, `${k} を底にする`)); const go = () => ctx.set('g', k); el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }
      }
      // right: the order of every unit
      L.h('p', 'lab-cap', c2, T(tx`The order of every unit modulo \(${n}\). Bars that reach \(\varphi(${n})=${f0}\) are primitive roots.`, tx`\(${n}\) を法とする各単数の位数。\(\varphi(${n})=${f0}\) に届く棒が原始根です。`));
      const m = U.length;
      const gf = L.fig(c2, { x: [0.3, m + 0.7], y: [0, f0 * 1.16], aspect: 0.8, maxH: 360, ylabel: T('order', '位数'), ticksX: m <= 24 ? U.map((u, i) => [i + 1, String(u)]) : [[1, String(U[0])], [m, String(U[m - 1])]], ticksY: [[0, '0'], [f0, String(f0)]] });
      gf.hline(f0, { c: 'hl', w: 1.2, dash: '4 4' });
      U.forEach((u, i) => { const ou = ord(u, n); gf.rect(i + 0.62, 0, 0.76, ou, { c: u === g ? 'hl' : ou === f0 ? 'c1' : 'muted', fo: u === g ? 0.8 : ou === f0 ? 0.6 : 0.3, w: u === g ? 2 : 0.8 }); });
      gf.hover((x) => { const i = Math.round(x) - 1; if (i < 0 || i >= m) return null; return { x: i + 1, text: `ord(${U[i]}) = ${ord(U[i], n)}` }; });
      L.legend(ctx.host, [{ kind: 'dot', c: 'hl', label: T(tx`the base \(g\)`, tx`底 \(g\)`) }].concat(o === f0 ? [{ c: 'c1', label: T('powers of a primitive root: every unit', '原始根のべき：すべての単数') }] : o ? [{ c: 'c4', label: T('powers of a non-generator', '生成元でない元のべき') }, { kind: 'dot', c: 'c2', label: T('units the powers miss', 'べきが届かない単数') }] : []));
      ctx.readout([
        { k: tx`\(\varphi(${n})\)`, v: String(f0) },
        { k: tx`\(\operatorname{ord}_{${n}}(${g})\)`, v: o ? String(o) : T('not a unit', '単数でない'), tone: o === f0 ? 'good' : 'warn' },
        { k: T('primitive roots', '原始根'), v: PR.length ? (PR.length > 8 ? PR.slice(0, 8).join(', ') + ', …' : PR.join(', ')) : T('none', 'なし'), tone: 'key' },
        { k: T('how many', '個数'), v: PR.length ? tx`\(${PR.length}=\varphi(${f0})\)` : '0' },
      ], PR.length ? T(tx`Primitive roots exist modulo \(1,2,4,p^k\) and \(2p^k\) only. Here there are \(\varphi(\varphi(${n}))=${PR.length}\) of them, and each turns multiplication into addition of exponents modulo \(${f0}\).`, tx`原始根が存在するのは法が \(1,2,4,p^k,2p^k\) のときだけです。ここでは \(\varphi(\varphi(${n}))=${PR.length}\) 個あり、どれも乗法を \(${f0}\) を法とする指数の加法に変えます。`)
        : T(tx`No unit has order \(\varphi(${n})=${f0}\); the largest order is \(${lam}\), so the units modulo \(${n}\) do not form a cyclic group.`, tx`位数 \(\varphi(${n})=${f0}\) の単数はありません。最大の位数は \(${lam}\) で、\(${n}\) を法とする単数群は巡回群ではありません。`));
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['number-theory'] = { mod, gcd, lcm, powmod, isPrime, egcd, crt, units, phi, ord, primRoots, cyclesOf, rsaKeys };
})();
