'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, mat } = P.util;
  const PI = Math.PI;
  const r2 = (x) => Math.round(x * 100) / 100;
  const onGrid = (x, step, lo, hi) => Math.abs(x / step - Math.round(x / step)) < 1e-9 && x >= lo - 1e-9 && x <= hi + 1e-9;
  // complex numbers [re, im]
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cTeX = (z, d = 4) => { const re = n(z[0], d), im = n(Math.abs(z[1]), d); if (Math.abs(z[1]) < 1e-12) return re; const ip = im === '1' ? 'i' : `${im}i`; return Math.abs(z[0]) < 1e-12 ? (z[1] < 0 ? '-' : '') + ip : `${re} ${z[1] < 0 ? '-' : '+'} ${ip}`; };
  const mob = (g, z) => cdiv([g[0] * z[0] + g[1], g[0] * z[1]], [g[2] * z[0] + g[3], g[2] * z[1]]);
  // the reduction algorithm: T^n into |Re| <= 1/2, then S if |z| < 1, repeat
  function reduce(z) {
    let x = z[0], y = z[1], g = [1, 0, 0, 1], nS = 0, nT = 0;
    for (let it = 0; it < 500; it++) {
      const k = -Math.round(x);
      if (k !== 0) { x += k; g = [g[0] + k * g[2], g[1] + k * g[3], g[2], g[3]]; nT++; }
      const rr = x * x + y * y;
      if (rr >= 1 - 1e-12) break;
      x = -x / rr; y = y / rr; g = [-g[2], -g[3], g[0], g[1]]; nS++;
    }
    return { tau: [x, y], g, nS, nT };
  }
  const nearEdge = (z) => { const r = reduce(z).tau; return Math.abs(Math.abs(r[0]) - 0.5) < 0.01 || Math.abs(Math.hypot(r[0], r[1]) - 1) < 0.01; };
  const sigma = (k, m) => { let s = 0; for (let d = 1; d <= m; d++) if (m % d === 0) s += d ** k; return s; };
  // q-series on the imaginary axis, q = e^{-2 pi y}
  const e4iy = (y) => { const q = Math.exp(-2 * PI * y); let s = 1, qn = 1; for (let m = 1; m < 400 && qn > 1e-30; m++) { qn *= q; s += 240 * sigma(3, m) * qn; } return s; };
  const e6iy = (y) => { const q = Math.exp(-2 * PI * y); let s = 1, qn = 1; for (let m = 1; m < 400 && qn > 1e-30; m++) { qn *= q; s -= 504 * sigma(5, m) * qn; } return s; };
  const dliy = (y) => { const q = Math.exp(-2 * PI * y); let p = 1, qn = 1; for (let m = 1; m < 400 && qn > 1e-30; m++) { qn *= q; p *= 1 - qn; } return q * p ** 24; };
  // power series up to q^N
  const pmul = (a, b, N) => { const o = new Array(N + 1).fill(0); for (let i = 0; i <= N; i++) for (let j = 0; i + j <= N; j++) o[i + j] += (a[i] || 0) * (b[j] || 0); return o; };
  const rtau = (N) => { let P1 = [1].concat(new Array(N).fill(0)); for (let m = 1; m <= N; m++) { const f = new Array(N + 1).fill(0); f[0] = 1; f[m] = -1; P1 = pmul(P1, f, N); } let P24 = [1]; for (let i = 0; i < 24; i++) P24 = pmul(P24, P1, N); return [0].concat(P24.slice(0, N)); };
  const E4c = (N) => Array.from({ length: N + 1 }, (_, m) => (m ? 240 * sigma(3, m) : 1));
  const E6c = (N) => Array.from({ length: N + 1 }, (_, m) => (m ? -504 * sigma(5, m) : 1));
  const G14 = 3.6256099082219083119;   // Gamma(1/4)
  const G4sq = G14 ** 8 / (960 * PI * PI);   // G4 of the square lattice Z + Z i
  const yesno = [['Yes', 'はい'], ['No', 'いいえ']];

  /* ---------------- 1. modform-reduction ---------------- */
  Q['modform-reduction'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([-1.5, -1, -0.5, 0, 0.5, 1, 1.5]), b = r.pick([0.5, 1, 1.5, 2]), d = a * a + b * b, w = [-a / d, b / d];
        return {
          q: [`Apply $S:\\tau\\mapsto-1/\\tau$ to $\\tau = ${cTeX([a, b])}$. Give $-1/\\tau$ as (real part, imaginary part).`, `$\\tau = ${cTeX([a, b])}$ に $S:\\tau\\mapsto-1/\\tau$ を施してください。$-1/\\tau$ を（実部, 虚部）で答えてください。`],
          a: { type: 'tuple', v: w, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'], tol: 1e-3 },
          hint: ['Multiply top and bottom by $\\bar\\tau$: $-1/\\tau = -\\bar\\tau/|\\tau|^2$.', '分子と分母に $\\bar\\tau$ を掛けます。$-1/\\tau = -\\bar\\tau/|\\tau|^2$ です。'],
          sol: [[`$|\\tau|^2 = ${n(a * a)} + ${n(b * b)} = ${n(d)}$ and $-\\bar\\tau = ${cTeX([-a, b])}$.`, `$|\\tau|^2 = ${n(a * a)} + ${n(b * b)} = ${n(d)}$、$-\\bar\\tau = ${cTeX([-a, b])}$ です。`],
            [`So $-1/\\tau = ${cTeX(w)}$. The imaginary part is $\\operatorname{Im}\\tau/|\\tau|^2$: $S$ raises the point exactly when $|\\tau| < 1$${d < 1 ? ', as here' : `, and here $|\\tau| ${d === 1 ? '= 1' : '> 1'}$`}.`, `したがって $-1/\\tau = ${cTeX(w)}$ です。虚部は $\\operatorname{Im}\\tau/|\\tau|^2$ なので、$S$ が点を持ち上げるのはちょうど $|\\tau| < 1$ のときです${d < 1 ? '。ここはその場合です' : `。ここでは $|\\tau| ${d === 1 ? '= 1' : '> 1'}$ です`}。`]],
          set: { tx: a, ty: b },
        };
      }
      if (form === 1) {
        const x = r.pick([-0.7, -0.6, -0.4, -0.3, -0.2, 0, 0.1, 0.3, 0.45, 0.6]), y = r.pick([0.6, 0.8, 0.9, 1, 1.1, 1.3]), rr = x * x + y * y;
        const inside = Math.abs(x) <= 0.5 && rr >= 1;
        return {
          q: [`Is $\\tau = ${cTeX([x, y])}$ in the fundamental domain $F = \\{|\\operatorname{Re}\\tau| \\le \\tfrac12,\\ |\\tau| \\ge 1\\}$?`, `$\\tau = ${cTeX([x, y])}$ は基本領域 $F = \\{|\\operatorname{Re}\\tau| \\le \\tfrac12,\\ |\\tau| \\ge 1\\}$ に入っていますか。`],
          a: { type: 'choice', opts: yesno, v: inside ? 0 : 1, fixed: true },
          hint: ['Check both conditions: the real part and the modulus.', '実部と絶対値の二つの条件を確かめます。'],
          sol: [[`$|\\operatorname{Re}\\tau| = ${n(Math.abs(x))}$, ${Math.abs(x) <= 0.5 ? 'which is at most' : 'which is more than'} $\\tfrac12$.`, `$|\\operatorname{Re}\\tau| = ${n(Math.abs(x))}$ で、$\\tfrac12$ ${Math.abs(x) <= 0.5 ? '以下です' : 'より大きいです'}。`],
            [`$|\\tau|^2 = ${n(rr)}$, ${rr >= 1 ? 'at least' : 'less than'} $1$. ${inside ? 'Both hold, so $\\tau \\in F$.' : 'One condition fails, so $\\tau \\notin F$: a translation or an inversion still moves it.'}`, `$|\\tau|^2 = ${n(rr)}$ で、$1$ ${rr >= 1 ? '以上です' : 'より小さいです'}。${inside ? '両方成り立つので $\\tau \\in F$ です。' : '条件の一方が成り立たないので $\\tau \\notin F$ です。平行移動か反転でまだ動かせます。'}`]],
          set: { tx: x, ty: y },
        };
      }
      const x = r.pick([-0.4, -0.3, -0.2, 0.2, 0.3, 0.4]), y = r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), rr = x * x + y * y;
      return {
        q: [`What is $\\operatorname{Im}(-1/\\tau)$ for $\\tau = ${cTeX([x, y])}$? Three decimals.`, `$\\tau = ${cTeX([x, y])}$ のとき、$\\operatorname{Im}(-1/\\tau)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: y / rr, tol: 0.0015 },
        hint: ['$\\operatorname{Im}(-1/\\tau) = \\operatorname{Im}\\tau / |\\tau|^2$.', '$\\operatorname{Im}(-1/\\tau) = \\operatorname{Im}\\tau / |\\tau|^2$ です。'],
        sol: [[`$|\\tau|^2 = ${n(x * x)} + ${n(y * y)} = ${n(rr)}$.`, `$|\\tau|^2 = ${n(x * x)} + ${n(y * y)} = ${n(rr)}$ です。`],
          [`$\\operatorname{Im}(-1/\\tau) = ${n(y)}/${n(rr)} = ${n(y / rr, 3)}$, larger than $${n(y)}$ because $|\\tau| < 1$: this is the step that drives the reduction upward.`, `$\\operatorname{Im}(-1/\\tau) = ${n(y)}/${n(rr)} = ${n(y / rr, 3)}$ です。$|\\tau| < 1$ なので $${n(y)}$ より大きくなります。簡約を上へ押し上げるのはこの段階です。`]],
        set: { tx: x, ty: y },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        let z = null;
        for (let k = 0; k < 40; k++) { const c = [r.int(-150, 150) / 100, r.int(8, 60) / 100]; if (!nearEdge(c) && reduce(c).nS >= 1) { z = c; break; } }
        if (!z) z = [0.38, 0.12];
        const red = reduce(z), w = red.tau, g = red.g;
        if (form === 0) {
          return {
            q: [`Reduce $\\tau = ${cTeX(z, 2)}$ into the fundamental domain $F$ with translations $T$ and inversions $S$. Give $\\gamma\\tau$ as (real part, imaginary part), three decimals.`, `平行移動 $T$ と反転 $S$ を使って $\\tau = ${cTeX(z, 2)}$ を基本領域 $F$ へ簡約してください。$\\gamma\\tau$ を（実部, 虚部）で、小数第 3 位まで答えてください。`],
            a: { type: 'tuple', v: w, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'], tol: 0.0015 },
            hint: ['Translate so that $|\\operatorname{Re}\\tau| \\le \\tfrac12$; if then $|\\tau| < 1$, apply $\\tau \\mapsto -1/\\tau$ and repeat.', '$|\\operatorname{Re}\\tau| \\le \\tfrac12$ となるように平行移動し、そのとき $|\\tau| < 1$ なら $\\tau \\mapsto -1/\\tau$ を施して繰り返します。'],
            sol: [[`The algorithm uses ${red.nS} inversion${red.nS === 1 ? '' : 's'} and ends with $\\gamma = ${mat([g.map((x) => x + 0).slice(0, 2), g.map((x) => x + 0).slice(2)])}$.`, `アルゴリズムは反転を ${red.nS} 回使い、最後に $\\gamma = ${mat([g.map((x) => x + 0).slice(0, 2), g.map((x) => x + 0).slice(2)])}$ となります。`],
              [`Check: $\\gamma\\tau = \\dfrac{${g[0] + 0}\\tau ${g[1] < 0 ? '-' : '+'} ${Math.abs(g[1])}}{${g[2] + 0}\\tau ${g[3] < 0 ? '-' : '+'} ${Math.abs(g[3])}} = ${cTeX(w, 3)}$, with $|\\operatorname{Re}| \\le \\tfrac12$ and $|\\gamma\\tau|^2 = ${n(w[0] * w[0] + w[1] * w[1], 3)} \\ge 1$.`, `確かめると $\\gamma\\tau = \\dfrac{${g[0] + 0}\\tau ${g[1] < 0 ? '-' : '+'} ${Math.abs(g[1])}}{${g[2] + 0}\\tau ${g[3] < 0 ? '-' : '+'} ${Math.abs(g[3])}} = ${cTeX(w, 3)}$ で、$|\\operatorname{Re}| \\le \\tfrac12$、$|\\gamma\\tau|^2 = ${n(w[0] * w[0] + w[1] * w[1], 3)} \\ge 1$ です。`],
              ['The point of $F$ is unique for this orbit, since $\\tau$ was not on an edge: every modular function, $j$ above all, is decided by its value there.', '$\\tau$ は辺の上になかったので、この軌道の $F$ の点はただ一つです。モジュラー関数、とくに $j$ は、そこでの値で決まります。']],
            set: { tx: z[0], ty: z[1] },
          };
        }
        return {
          q: [`How many inversions $S$ does the reduction algorithm use to bring $\\tau = ${cTeX(z, 2)}$ into $F$?`, `簡約アルゴリズムが $\\tau = ${cTeX(z, 2)}$ を $F$ に入れるまでに使う反転 $S$ は何回ですか。`],
          a: { type: 'int', v: red.nS },
          hint: ['Run it by hand: translate into the strip, invert if inside the unit circle, repeat. Count the inversions.', '手で実行します。帯の中へ平行移動し、単位円の内側なら反転し、繰り返します。反転の回数を数えます。'],
          sol: [[`Running the algorithm gives the word with ${red.nS} letter${red.nS === 1 ? '' : 's'} $S$ and ${red.nT} translation${red.nT === 1 ? '' : 's'}, ending at $\\gamma\\tau = ${cTeX(w, 3)}$.`, `アルゴリズムを実行すると、$S$ が ${red.nS} 個、平行移動が ${red.nT} 個の語になり、$\\gamma\\tau = ${cTeX(w, 3)}$ で終わります。`],
            [`Each inversion multiplies the height by $1/|\\tau|^2 > 1$, from $${n(z[1], 2)}$ up to $${n(w[1], 3)}$ in all; points close to the real axis need more of them.`, `反転のたびに高さは $1/|\\tau|^2 > 1$ 倍になり、全体で $${n(z[1], 2)}$ から $${n(w[1], 3)}$ まで上がります。実軸に近い点ほど多くの反転が必要です。`]],
          set: { tx: z[0], ty: z[1] },
        };
      }
      const G = r.pick([[1, 1, 1, 2], [2, 1, 1, 1], [1, 0, 2, 1], [1, -1, 1, 0], [0, -1, 1, 3], [2, -1, 3, -1], [1, 0, -3, 1], [3, 1, 2, 1]]), y = r.pick([0.5, 1, 1.5, 2, 2.5]);
      const im = y / (G[2] * G[2] * y * y + G[3] * G[3]);
      return {
        q: [`Let $\\gamma = ${mat([G.slice(0, 2), G.slice(2)])}$ and $\\tau = ${n(y)}i$. What is $\\operatorname{Im}\\gamma\\tau$? Four decimals.`, `$\\gamma = ${mat([G.slice(0, 2), G.slice(2)])}$、$\\tau = ${n(y)}i$ とします。$\\operatorname{Im}\\gamma\\tau$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: im, tol: 6e-5 },
        hint: ['For $\\gamma \\in \\mathrm{SL}_2(\\mathbb R)$, $\\operatorname{Im}\\gamma\\tau = \\operatorname{Im}\\tau / |c\\tau + d|^2$.', '$\\gamma \\in \\mathrm{SL}_2(\\mathbb R)$ なら $\\operatorname{Im}\\gamma\\tau = \\operatorname{Im}\\tau / |c\\tau + d|^2$ です。'],
        sol: [[`$c\\tau + d = ${cTeX([G[3], G[2] * y])}$, so $|c\\tau + d|^2 = ${n(G[3] * G[3])} + ${n(G[2] * G[2] * y * y)} = ${n(G[2] * G[2] * y * y + G[3] * G[3])}$.`, `$c\\tau + d = ${cTeX([G[3], G[2] * y])}$ なので、$|c\\tau + d|^2 = ${n(G[3] * G[3])} + ${n(G[2] * G[2] * y * y)} = ${n(G[2] * G[2] * y * y + G[3] * G[3])}$ です。`],
          [`$\\operatorname{Im}\\gamma\\tau = ${n(y)}/${n(G[2] * G[2] * y * y + G[3] * G[3])} = ${n(im, 4)}$. The formula uses only $\\det\\gamma = 1$: $\\operatorname{Im}\\dfrac{a\\tau+b}{c\\tau+d} = \\dfrac{(ad-bc)\\operatorname{Im}\\tau}{|c\\tau+d|^2}$.`, `$\\operatorname{Im}\\gamma\\tau = ${n(y)}/${n(G[2] * G[2] * y * y + G[3] * G[3])} = ${n(im, 4)}$ です。この公式は $\\det\\gamma = 1$ だけを使います。$\\operatorname{Im}\\dfrac{a\\tau+b}{c\\tau+d} = \\dfrac{(ad-bc)\\operatorname{Im}\\tau}{|c\\tau+d|^2}$ です。`]],
        set: { tx: 0, ty: y },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([1, 2, 3, -2]), d = r.pick([-3, -2, -1, 1, 2, 3]);
        return {
          q: [`For $\\gamma = \\begin{pmatrix}a & b\\\\ ${c} & ${d}\\end{pmatrix} \\in \\mathrm{SL}_2(\\mathbb Z)$ and $\\tau = iy$ with $y > 0$, write $\\operatorname{Im}\\gamma\\tau$ as a function of $y$.`, `$\\gamma = \\begin{pmatrix}a & b\\\\ ${c} & ${d}\\end{pmatrix} \\in \\mathrm{SL}_2(\\mathbb Z)$、$\\tau = iy$（$y > 0$）のとき、$\\operatorname{Im}\\gamma\\tau$ を $y$ の関数として表してください。`],
          a: { type: 'expr', v: `y/(${c * c}*y^2+${d * d})`, vars: ['y'], dom: { y: [0.3, 3] }, lhs: ['$\\operatorname{Im}\\gamma\\tau =$', '$\\operatorname{Im}\\gamma\\tau =$'] },
          hint: ['Only the bottom row matters: $\\operatorname{Im}\\gamma\\tau = \\operatorname{Im}\\tau/|c\\tau+d|^2$.', '下の行だけが効きます。$\\operatorname{Im}\\gamma\\tau = \\operatorname{Im}\\tau/|c\\tau+d|^2$ です。'],
          sol: [[`$c\\tau + d = ${d} + ${c}iy$, so $|c\\tau+d|^2 = ${c * c}y^2 + ${d * d}$.`, `$c\\tau + d = ${d} + ${c}iy$ なので $|c\\tau+d|^2 = ${c * c}y^2 + ${d * d}$ です。`],
            [`Hence $\\operatorname{Im}\\gamma\\tau = \\dfrac{y}{${c * c}y^2 + ${d * d}}$. Its largest value, at $y = ${n(Math.abs(d / c), 4)}$, is $\\dfrac{1}{${2 * Math.abs(c * d)}}$: the images of the imaginary axis under $\\gamma$ never climb higher, which is why only finitely many tiles reach above any given height.`, `よって $\\operatorname{Im}\\gamma\\tau = \\dfrac{y}{${c * c}y^2 + ${d * d}}$ です。最大値は $y = ${n(Math.abs(d / c), 4)}$ でとる $\\dfrac{1}{${2 * Math.abs(c * d)}}$ で、$\\gamma$ による虚軸の像はそれより高く上がりません。どんな高さを決めても、それより上に届くタイルが有限個しかないのはこのためです。`]],
        };
      }
      if (form === 1) {
        // an elliptic element: trace 0 or +-1, so a fixed point in the upper half-plane
        let G = null;
        for (let k = 0; k < 60 && !G; k++) {
          const c = r.pick([1, 2, 3]), t = r.pick([0, 1, -1]), a = r.int(-3, 3), d = t - a, num = a * d - 1;
          if (num % c === 0) G = [a, num / c, c, d];
        }
        if (!G) G = [0, -1, 1, 0];
        const [a, b, c, d] = G, t = a + d, z = [(a - d) / (2 * c), Math.sqrt(4 - t * t) / (2 * c)];
        const ok = onGrid(r2(z[0]), 0.01, -2.5, 2.5);
        return {
          q: [`The matrix $\\gamma = ${mat([[a, b + 0], [c, d]])}$ has trace $${t}$. Find its fixed point $\\tau$ in the upper half-plane, as (real part, imaginary part), four decimals.`, `行列 $\\gamma = ${mat([[a, b + 0], [c, d]])}$ のトレースは $${t}$ です。上半平面にあるその固定点 $\\tau$ を（実部, 虚部）で、小数第 4 位まで求めてください。`],
          a: { type: 'tuple', v: z, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'], tol: 6e-5 },
          hint: ['$\\gamma\\tau = \\tau$ means $c\\tau^2 + (d - a)\\tau - b = 0$; take the root with positive imaginary part.', '$\\gamma\\tau = \\tau$ は $c\\tau^2 + (d - a)\\tau - b = 0$ という意味です。虚部が正の根をとります。'],
          sol: [[`$(a\\tau + b) = \\tau(c\\tau + d)$ gives $${c}\\tau^2 ${d - a < 0 ? '-' : '+'} ${Math.abs(d - a)}\\tau ${-b < 0 ? '-' : '+'} ${Math.abs(b)} = 0$, with discriminant $(a+d)^2 - 4 = ${t * t - 4}$.`, `$(a\\tau + b) = \\tau(c\\tau + d)$ から $${c}\\tau^2 ${d - a < 0 ? '-' : '+'} ${Math.abs(d - a)}\\tau ${-b < 0 ? '-' : '+'} ${Math.abs(b)} = 0$ で、判別式は $(a+d)^2 - 4 = ${t * t - 4}$ です。`],
            [`$\\tau = \\dfrac{${a - d} + i\\sqrt{${4 - t * t}}}{${2 * c}} = ${cTeX(z, 4)}$.`, `$\\tau = \\dfrac{${a - d} + i\\sqrt{${4 - t * t}}}{${2 * c}} = ${cTeX(z, 4)}$ です。`],
            [`A trace of absolute value less than $2$ makes $\\gamma$ elliptic, of order ${t === 0 ? '4 (2 in the group acting)' : '6 or 3 (3 acting)'}; its fixed point lies in the orbit of ${t === 0 ? '$i$' : '$\\rho$'}, one of the corners of $F$ where the tiling is not locally a grid.`, `トレースの絶対値が $2$ より小さいので $\\gamma$ は楕円型で、位数は ${t === 0 ? '4（作用としては 2）' : '6 または 3（作用としては 3）'}です。その固定点は ${t === 0 ? '$i$' : '$\\rho$'} の軌道にあり、そこはタイル張りが局所的に格子状でない $F$ の角の一つです。`]],
          ...(ok && z[1] >= 0.05 && z[1] <= 2.8 ? { set: { tx: r2(z[0]), ty: r2(z[1]) } } : {}),
        };
      }
      const Y = r.pick([1, 1.25, 1.5, 2, 2.5, 4]), above = r.chance(0.5), v = above ? 1 / Y : PI / 3 - 1 / Y;
      return {
        q: [`With the hyperbolic area $dA = dx\\,dy/y^2$, what is the area of the part of $F$ ${above ? 'above' : 'below'} the line $\\operatorname{Im}\\tau = ${n(Y)}$?`, `双曲的な面積 $dA = dx\\,dy/y^2$ で測るとき、$F$ のうち直線 $\\operatorname{Im}\\tau = ${n(Y)}$ より${above ? '上' : '下'}の部分の面積はいくらですか。`],
        a: { type: 'num', v, tol: 1e-3, show: above ? `\\tfrac{1}{${n(Y)}}` : `\\tfrac{\\pi}{3} - \\tfrac{1}{${n(Y)}}` },
        hint: ['Above height $1$ the domain is the strip $|x| \\le \\tfrac12$, and $\\int_Y^\\infty dy/y^2 = 1/Y$. The whole of $F$ has area $\\pi/3$ (Gauss and Bonnet: a triangle with angles $\\pi/3, \\pi/3, 0$).', '高さ $1$ より上では領域は帯 $|x| \\le \\tfrac12$ で、$\\int_Y^\\infty dy/y^2 = 1/Y$ です。$F$ 全体の面積は $\\pi/3$ です（ガウス・ボンネ：角が $\\pi/3, \\pi/3, 0$ の三角形）。'],
        sol: [[`The part above $\\operatorname{Im}\\tau = ${n(Y)}$ has area $\\int_{-1/2}^{1/2}\\int_{${n(Y)}}^{\\infty} \\dfrac{dy\\,dx}{y^2} = \\dfrac{1}{${n(Y)}} = ${n(1 / Y, 4)}$.`, `$\\operatorname{Im}\\tau = ${n(Y)}$ より上の部分の面積は $\\int_{-1/2}^{1/2}\\int_{${n(Y)}}^{\\infty} \\dfrac{dy\\,dx}{y^2} = \\dfrac{1}{${n(Y)}} = ${n(1 / Y, 4)}$ です。`],
          [above ? `So the answer is $${n(v, 4)}$: the cusp has finite area although it reaches to infinity.` : `All of $F$ has area $\\pi - \\tfrac{\\pi}{3} - \\tfrac{\\pi}{3} - 0 = \\tfrac{\\pi}{3}$, so the part below is $\\tfrac{\\pi}{3} - ${n(1 / Y, 4)} = ${n(v, 4)}$.`, above ? `したがって答えは $${n(v, 4)}$ です。尖点は無限遠まで続きますが、面積は有限です。` : `$F$ 全体の面積は $\\pi - \\tfrac{\\pi}{3} - \\tfrac{\\pi}{3} - 0 = \\tfrac{\\pi}{3}$ なので、下の部分は $\\tfrac{\\pi}{3} - ${n(1 / Y, 4)} = ${n(v, 4)}$ です。`]],
        set: { tx: 0, ty: Math.min(2.8, Y) },
      };
    },
  ];

  /* ---------------- 2. modform-lattice-torus ---------------- */
  const basisSet = (w1, w2) => ([w1[0], w1[1], w2[0], w2[1]].every((x) => onGrid(x, 0.05, -3, 3)) ? { set: { ax: w1[0], ay: w1[1], bx: w2[0], by: w2[1] } } : {});
  Q['modform-lattice-torus'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w1 = [r.int(1, 2), r.int(-1, 1)], w2 = [r.int(-1, 1), r.int(1, 2)];
        const t = cdiv(w2, w1);
        return {
          q: [`A lattice has basis $\\omega_1 = ${cTeX(w1)}$, $\\omega_2 = ${cTeX(w2)}$. Compute $\\tau = \\omega_2/\\omega_1$ as (real part, imaginary part).`, `格子の基底が $\\omega_1 = ${cTeX(w1)}$、$\\omega_2 = ${cTeX(w2)}$ です。$\\tau = \\omega_2/\\omega_1$ を（実部, 虚部）で求めてください。`],
          a: { type: 'tuple', v: t, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'], tol: 1e-3 },
          hint: ['Multiply top and bottom by $\\bar\\omega_1$.', '分子と分母に $\\bar\\omega_1$ を掛けます。'],
          sol: [[`$\\tau = \\dfrac{\\omega_2\\bar\\omega_1}{|\\omega_1|^2} = \\dfrac{(${cTeX(w2)})(${cTeX([w1[0], -w1[1]])})}{${w1[0] ** 2 + w1[1] ** 2}}$.`, `$\\tau = \\dfrac{\\omega_2\\bar\\omega_1}{|\\omega_1|^2} = \\dfrac{(${cTeX(w2)})(${cTeX([w1[0], -w1[1]])})}{${w1[0] ** 2 + w1[1] ** 2}}$ です。`],
            [`That is $\\tau = ${cTeX(t)}$, with positive imaginary part, so the basis is positively oriented. Rescaling and rotating the lattice by $\\omega_1^{-1}$ turns it into $\\mathbb Z + \\mathbb Z\\tau$.`, `つまり $\\tau = ${cTeX(t)}$ で、虚部が正なので基底は正の向きです。格子を $\\omega_1^{-1}$ 倍して拡大と回転をすると $\\mathbb Z + \\mathbb Z\\tau$ になります。`]],
          ...basisSet(w1, w2),
        };
      }
      if (form === 1) {
        const w1 = [r.pick([0.5, 1, 1.5, 2]), r.pick([-0.5, 0, 0.5])], w2 = [r.pick([-1, -0.5, 0, 0.5]), r.pick([1, 1.5, 2])], A = Math.abs(w1[0] * w2[1] - w1[1] * w2[0]);
        return {
          q: [`What is the area of a fundamental parallelogram of the lattice spanned by $\\omega_1 = ${cTeX(w1)}$ and $\\omega_2 = ${cTeX(w2)}$?`, `$\\omega_1 = ${cTeX(w1)}$ と $\\omega_2 = ${cTeX(w2)}$ が張る格子の基本平行四辺形の面積はいくらですか。`],
          a: { type: 'num', v: A, tol: 1e-3 },
          hint: ['The area is $|\\operatorname{Im}(\\bar\\omega_1\\omega_2)|$, the absolute value of a $2\\times2$ determinant.', '面積は $|\\operatorname{Im}(\\bar\\omega_1\\omega_2)|$、つまり $2\\times2$ 行列式の絶対値です。'],
          sol: [[`$\\det\\begin{pmatrix}${n(w1[0])} & ${n(w2[0])}\\\\ ${n(w1[1])} & ${n(w2[1])}\\end{pmatrix} = ${n(w1[0] * w2[1] - w1[1] * w2[0])}$.`, `$\\det\\begin{pmatrix}${n(w1[0])} & ${n(w2[0])}\\\\ ${n(w1[1])} & ${n(w2[1])}\\end{pmatrix} = ${n(w1[0] * w2[1] - w1[1] * w2[0])}$ です。`],
            [`The area is $${n(A)}$. Any other basis of the same lattice differs by a matrix of determinant $\\pm1$, so it gives the same area: it is an invariant of the lattice, not of the basis.`, `面積は $${n(A)}$ です。同じ格子の別の基底は行列式 $\\pm1$ の行列だけ異なるので、面積は同じです。これは基底ではなく格子の不変量です。`]],
          ...basisSet(w1, w2),
        };
      }
      const M2 = r.pick([[2, 1, 1, 1], [1, 2, 0, 1], [3, 1, 2, 1], [1, 1, 1, 0], [2, 0, 0, 1], [1, 1, 1, 1], [2, 1, 3, 2], [1, 2, 2, 1], [0, 1, -1, 3], [3, 2, 1, 1]]), det = M2[0] * M2[3] - M2[1] * M2[2];
      return {
        q: [`Is $\\omega_1' = ${M2[0]}\\omega_1 + ${M2[1]}\\omega_2$, $\\omega_2' = ${M2[2]}\\omega_1 + ${M2[3]}\\omega_2$ again a basis of the lattice $\\mathbb Z\\omega_1 + \\mathbb Z\\omega_2$?`, `$\\omega_1' = ${M2[0]}\\omega_1 + ${M2[1]}\\omega_2$、$\\omega_2' = ${M2[2]}\\omega_1 + ${M2[3]}\\omega_2$ は、ふたたび格子 $\\mathbb Z\\omega_1 + \\mathbb Z\\omega_2$ の基底になりますか。`],
        a: { type: 'choice', opts: yesno, v: Math.abs(det) === 1 ? 0 : 1, fixed: true },
        hint: ['The new vectors lie in the lattice; they generate all of it exactly when the integer matrix has an integer inverse.', '新しいベクトルは格子に入っています。それが格子全体を生成するのは、整数行列が整数の逆行列をもつときです。'],
        sol: [[`The matrix is $${mat([M2.slice(0, 2), M2.slice(2)])}$, with determinant $${det}$.`, `行列は $${mat([M2.slice(0, 2), M2.slice(2)])}$ で、行列式は $${det}$ です。`],
          [Math.abs(det) === 1 ? 'A determinant of $\\pm1$ means the inverse matrix has integer entries, so $\\omega_1, \\omega_2$ are integer combinations of the new vectors: yes, same lattice, same torus.' : `The new parallelogram has $${Math.abs(det)}$ times the area, so the new vectors span a sublattice of index $${Math.abs(det)}$: no.`, Math.abs(det) === 1 ? '行列式が $\\pm1$ なので逆行列の成分は整数で、$\\omega_1, \\omega_2$ は新しいベクトルの整数結合になります。はい、同じ格子、同じトーラスです。' : `新しい平行四辺形の面積は $${Math.abs(det)}$ 倍なので、新しいベクトルが張るのは指数 $${Math.abs(det)}$ の部分格子です。いいえ。`]],
        ...(Math.abs(det) === 1 ? basisSet([M2[0], M2[1]], [M2[2], M2[3]]) : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        // a known j value hidden behind a rotation, a scaling and a change of basis
        const T0 = r.pick([{ z: [0, 1], j: 1728, tex: 'i' }, { z: [0, 2], j: 287496, tex: '2i' }, { z: [0, Math.SQRT2], j: 8000, tex: 'i\\sqrt2' }, { z: [-0.5, Math.sqrt(3) / 2], j: 0, tex: '\\rho' }, { z: [0.5, Math.sqrt(7) / 2], j: -3375, tex: '\\tfrac{1+\\sqrt{-7}}{2}' }]);
        const lam = r.pick([[1, 0], [1, 1], [0, 1], [2, 0], [1, -1]]), G = r.pick([[1, 1, 0, 1], [1, 0, 1, 1], [2, 1, 1, 1], [1, -1, 0, 1], [1, 2, 0, 1]]);
        const w2 = cmul(lam, [G[0] * T0.z[0] + G[1], G[0] * T0.z[1]]), w1 = cmul(lam, [G[2] * T0.z[0] + G[3], G[2] * T0.z[1]]);
        const nice = (w) => w.every((x) => Math.abs(2 * x - Math.round(2 * x)) < 1e-9);
        const lt = lam[0] === 1 && lam[1] === 0 ? '' : `(${cTeX(lam)})`, cf = (c) => (c === 1 ? '' : String(c));
        const s1 = nice(w1), s2 = nice(w2), tz = cdiv(w2, w1);
        const show1 = s1 ? cTeX(w1) : `${lt}(${cf(G[2])}${T0.tex} + ${G[3]})`, show2 = s2 ? cTeX(w2) : G[1] === 0 ? `${lt}${lt ? '\\,' : ''}${cf(G[0])}${T0.tex}` : `${lt}(${cf(G[0])}${T0.tex} ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])})`;
        return {
          q: [`The lattice $\\Lambda$ has basis $\\omega_1 = ${show1}$, $\\omega_2 = ${show2}$. What is $j(\\Lambda)$?`, `格子 $\\Lambda$ の基底は $\\omega_1 = ${show1}$、$\\omega_2 = ${show2}$ です。$j(\\Lambda)$ はいくらですか。`],
          a: { type: 'int', v: T0.j },
          hint: ['$j$ ignores both the scale and the choice of basis, so reduce $\\tau = \\omega_2/\\omega_1$ to $F$ and recognise the point. Useful values: $j(i) = 1728$, $j(\\rho) = 0$, $j(i\\sqrt2) = 20^3$, $j(2i) = 66^3$, $j\\bigl(\\tfrac{1+\\sqrt{-7}}{2}\\bigr) = -15^3$.', '$j$ はスケールにも基底の選び方にもよらないので、$\\tau = \\omega_2/\\omega_1$ を $F$ へ簡約して点を見分けます。役に立つ値は $j(i) = 1728$、$j(\\rho) = 0$、$j(i\\sqrt2) = 20^3$、$j(2i) = 66^3$、$j\\bigl(\\tfrac{1+\\sqrt{-7}}{2}\\bigr) = -15^3$ です。'],
          sol: [[`$\\tau = \\omega_2/\\omega_1 = ${cTeX(tz, 4)}$, and the common factor $${cTeX(lam)}$ cancels.`, `$\\tau = \\omega_2/\\omega_1 = ${cTeX(tz, 4)}$ で、共通因子 $${cTeX(lam)}$ は約分されます。`],
            [`$\\tau = \\dfrac{${G[0]}\\tau_0 ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])}}{${G[2]}\\tau_0 + ${G[3]}}$ with $\\tau_0 = ${T0.tex}$, a matrix of determinant $1$, so $\\tau$ reduces to $\\tau_0$.`, `$\\tau_0 = ${T0.tex}$ として $\\tau = \\dfrac{${G[0]}\\tau_0 ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])}}{${G[2]}\\tau_0 + ${G[3]}}$ で、行列式は $1$ なので $\\tau$ は $\\tau_0$ に簡約されます。`],
            [`Hence $j(\\Lambda) = j(${T0.tex}) = ${T0.j}$, the same for every basis and every scaling of this lattice.`, `よって $j(\\Lambda) = j(${T0.tex}) = ${T0.j}$ で、この格子のどの基底、どの拡大でも同じです。`]],
          ...(s1 && s2 ? basisSet(w1, w2) : {}),
        };
      }
      if (form === 1) {
        const which = r.pick([4, 6]), v0 = r.real(2, 40, 2), lam = r.pick([0.5, 2, 3, 1.5, 0.8]), v = v0 * lam ** -which;
        return {
          q: [`A lattice has $G_${which}(\\Lambda) = ${n(v0)}$. What is $G_${which}(${n(lam)}\\Lambda)$?`, `ある格子で $G_${which}(\\Lambda) = ${n(v0)}$ です。$G_${which}(${n(lam)}\\Lambda)$ はいくらですか。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: [`$G_k(\\Lambda) = \\sum'\\omega^{-k}$: every term picks up the factor $\\lambda^{-k}$.`, `$G_k(\\Lambda) = \\sum'\\omega^{-k}$ なので、各項に因子 $\\lambda^{-k}$ がつきます。`],
          sol: [[`$G_${which}(\\lambda\\Lambda) = \\sum'(\\lambda\\omega)^{-${which}} = \\lambda^{-${which}}G_${which}(\\Lambda)$.`, `$G_${which}(\\lambda\\Lambda) = \\sum'(\\lambda\\omega)^{-${which}} = \\lambda^{-${which}}G_${which}(\\Lambda)$ です。`],
            [`$${n(lam)}^{-${which}} \\cdot ${n(v0)} = ${n(v, 5)}$. This is the meaning of weight ${which}: on lattices it is homogeneity of degree $-${which}$, and on $\\tau$ it becomes the factor $(c\\tau+d)^{${which}}$.`, `$${n(lam)}^{-${which}} \\cdot ${n(v0)} = ${n(v, 5)}$ です。これが重さ ${which} の意味です。格子の上では $-${which}$ 次の斉次性で、$\\tau$ の上では因子 $(c\\tau+d)^{${which}}$ になります。`]],
        };
      }
      const a = r.pick([0.5, 1, 1.5, 2, 2.5]), g2 = (60 * G4sq) / a ** 4;
      return {
        q: [`For the square lattice $\\Lambda = a\\mathbb Z + a i\\mathbb Z$ with $a = ${n(a)}$, compute $g_2 = 60\\,G_4(\\Lambda)$, given $G_4(\\mathbb Z + i\\mathbb Z) = \\Gamma(\\tfrac14)^8/(960\\pi^2) \\approx ${n(G4sq, 4)}$.`, `正方格子 $\\Lambda = a\\mathbb Z + a i\\mathbb Z$（$a = ${n(a)}$）について、$g_2 = 60\\,G_4(\\Lambda)$ を求めてください。$G_4(\\mathbb Z + i\\mathbb Z) = \\Gamma(\\tfrac14)^8/(960\\pi^2) \\approx ${n(G4sq, 4)}$ とします。`],
        a: { type: 'num', v: g2, rel: 0.002 },
        hint: ['Scale from the unit square lattice: $G_4(a\\Lambda) = a^{-4}G_4(\\Lambda)$.', '単位正方格子から拡大します。$G_4(a\\Lambda) = a^{-4}G_4(\\Lambda)$ です。'],
        sol: [[`$G_4(\\Lambda) = ${n(a)}^{-4} \\cdot ${n(G4sq, 4)} = ${n(G4sq / a ** 4, 4)}$.`, `$G_4(\\Lambda) = ${n(a)}^{-4} \\cdot ${n(G4sq, 4)} = ${n(G4sq / a ** 4, 4)}$ です。`],
          [`$g_2 = 60 \\cdot ${n(G4sq / a ** 4, 4)} = ${n(g2, 4)}$, while $g_3 = 0$ because $i\\Lambda = \\Lambda$ forces $G_6 = i^{-6}G_6 = -G_6$. Then $j = 1728\\,g_2^3/(g_2^3 - 0) = 1728$.`, `$g_2 = 60 \\cdot ${n(G4sq / a ** 4, 4)} = ${n(g2, 4)}$ です。一方 $i\\Lambda = \\Lambda$ から $G_6 = i^{-6}G_6 = -G_6$ となるので $g_3 = 0$ です。すると $j = 1728\\,g_2^3/(g_2^3 - 0) = 1728$ です。`]],
        set: { ax: a, ay: 0, bx: 0, by: a },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const W = r.pick([['g_2', -4], ['g_3', -6], ['\\Delta', -12], ['G_4', -4], ['G_6', -6]]);
        return {
          q: [`Let $\\Lambda$ be a lattice and $t > 0$. Write $${W[0]}(t\\Lambda)/${W[0]}(\\Lambda)$ as a function of $t$.`, `$\\Lambda$ を格子、$t > 0$ とします。$${W[0]}(t\\Lambda)/${W[0]}(\\Lambda)$ を $t$ の関数として表してください。`],
          a: { type: 'expr', v: `t^(${W[1]})`, vars: ['t'], dom: { t: [0.5, 2] } },
          hint: ['$G_k$ is a sum of $\\omega^{-k}$; $g_2 = 60G_4$, $g_3 = 140G_6$, $\\Delta = g_2^3 - 27g_3^2$.', '$G_k$ は $\\omega^{-k}$ の和で、$g_2 = 60G_4$、$g_3 = 140G_6$、$\\Delta = g_2^3 - 27g_3^2$ です。'],
          sol: [['Each $G_k$ scales as $t^{-k}$, so $g_2$ as $t^{-4}$ and $g_3$ as $t^{-6}$; both terms of $\\Delta$ scale as $t^{-12}$.', '各 $G_k$ は $t^{-k}$ 倍になるので、$g_2$ は $t^{-4}$ 倍、$g_3$ は $t^{-6}$ 倍で、$\\Delta$ の二つの項はどちらも $t^{-12}$ 倍になります。'],
            [`So the ratio is $t^{${W[1]}}$. In $j = 1728\\,g_2^3/\\Delta$ the powers $t^{-12}$ cancel, which is why $j$ depends only on the shape of the lattice.`, `したがって比は $t^{${W[1]}}$ です。$j = 1728\\,g_2^3/\\Delta$ では $t^{-12}$ が打ち消し合うので、$j$ は格子の形だけで決まります。`]],
        };
      }
      if (form === 1) {
        const sq = r.chance(0.5);
        return {
          q: [sq ? 'Why is $G_6(\\mathbb Z + i\\mathbb Z) = 0$?' : 'Why is $G_4(\\mathbb Z + \\rho\\mathbb Z) = 0$, where $\\rho = e^{2\\pi i/3}$?', sq ? '$G_6(\\mathbb Z + i\\mathbb Z) = 0$ となるのはなぜですか。' : '$\\rho = e^{2\\pi i/3}$ のとき、$G_4(\\mathbb Z + \\rho\\mathbb Z) = 0$ となるのはなぜですか。'],
          a: { type: 'choice', opts: sq
            ? [['Multiplying by $i$ maps the lattice to itself, so $G_6 = i^{-6}G_6 = -G_6$', '$i$ 倍すると格子は自分自身に移るので、$G_6 = i^{-6}G_6 = -G_6$'], ['The terms $\\omega^{-6}$ and $(-\\omega)^{-6}$ cancel in pairs', '項 $\\omega^{-6}$ と $(-\\omega)^{-6}$ が対ごとに打ち消し合う'], ['The series for $G_6$ does not converge for this lattice', 'この格子では $G_6$ の級数が収束しない'], ['$G_6$ vanishes for every lattice', '$G_6$ はどの格子でも 0']]
            : [['Multiplying by $\\rho$ maps the lattice to itself, so $G_4 = \\rho^{-4}G_4$ with $\\rho^{-4} \\ne 1$', '$\\rho$ 倍すると格子は自分自身に移るので、$G_4 = \\rho^{-4}G_4$ で $\\rho^{-4} \\ne 1$'], ['The terms $\\omega^{-4}$ and $(-\\omega)^{-4}$ cancel in pairs', '項 $\\omega^{-4}$ と $(-\\omega)^{-4}$ が対ごとに打ち消し合う'], ['The lattice is not closed under complex conjugation', 'この格子は複素共役で閉じていない'], ['$G_4$ vanishes for every lattice with $|\\omega_1| = |\\omega_2|$', '$|\\omega_1| = |\\omega_2|$ のどの格子でも $G_4$ は 0']], v: 0 },
          hint: ['Look for a rotation that maps the lattice onto itself, and see what it does to $\\omega^{-k}$.', '格子を自分自身に移す回転を探し、それが $\\omega^{-k}$ に何をするかを見ます。'],
          sol: [[sq ? '$i(m + ni) = -n + mi$ is again in the lattice, and multiplication by $i$ is a bijection of it, so $G_6(\\Lambda) = G_6(i\\Lambda) = i^{-6}G_6(\\Lambda)$.' : '$\\rho^2 = -1 - \\rho$, so $\\rho\\Lambda = \\Lambda$, and $G_4(\\Lambda) = G_4(\\rho\\Lambda) = \\rho^{-4}G_4(\\Lambda) = \\rho^{2}G_4(\\Lambda)$.', sq ? '$i(m + ni) = -n + mi$ もふたたび格子に入り、$i$ 倍は格子の全単射なので、$G_6(\\Lambda) = G_6(i\\Lambda) = i^{-6}G_6(\\Lambda)$ です。' : '$\\rho^2 = -1 - \\rho$ なので $\\rho\\Lambda = \\Lambda$ で、$G_4(\\Lambda) = G_4(\\rho\\Lambda) = \\rho^{-4}G_4(\\Lambda) = \\rho^{2}G_4(\\Lambda)$ です。'],
            [sq ? 'Since $i^{-6} = -1$, $G_6 = -G_6 = 0$. The pairing $\\omega, -\\omega$ cannot do this: even powers do not cancel. So $g_3 = 0$ and $j = 1728$ for the square lattice.' : 'Since $\\rho^2 \\ne 1$, $G_4 = 0$. Even powers of $\\pm\\omega$ do not cancel, so it is the extra rotation that matters. Then $g_2 = 0$ and $j = 0$ for the hexagonal lattice.', sq ? '$i^{-6} = -1$ なので $G_6 = -G_6 = 0$ です。$\\omega$ と $-\\omega$ の対ではこうはなりません。偶数乗は打ち消し合わないからです。よって正方格子では $g_3 = 0$、$j = 1728$ です。' : '$\\rho^2 \\ne 1$ なので $G_4 = 0$ です。$\\pm\\omega$ の偶数乗は打ち消し合わないので、効いているのは余分の回転です。よって六角格子では $g_2 = 0$、$j = 0$ です。']],
          ...(sq ? { set: { ax: 1, ay: 0, bx: 0, by: 1 } } : {}),
        };
      }
      const t = [r.pick([-0.4, -0.3, -0.2, 0, 0.1, 0.25, 0.35]), r.pick([0.9, 1, 1.2, 1.5])], G = r.pick([[1, 1, 0, 1], [0, -1, 1, 0], [1, 0, 1, 1], [2, 1, 1, 1], [1, -1, 1, 0], [1, 2, 1, 3]]);
      const tn = mob(G, t);
      return {
        q: [`A lattice has basis $\\omega_1 = 1$, $\\omega_2 = \\tau = ${cTeX(t)}$. Take the new basis $\\omega_2' = ${G[0]}\\omega_2 ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])}\\omega_1$, $\\omega_1' = ${G[2]}\\omega_2 + ${G[3]}\\omega_1$. Give $\\tau' = \\omega_2'/\\omega_1'$ as (real part, imaginary part), four decimals.`, `格子の基底を $\\omega_1 = 1$、$\\omega_2 = \\tau = ${cTeX(t)}$ とします。新しい基底 $\\omega_2' = ${G[0]}\\omega_2 ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])}\\omega_1$、$\\omega_1' = ${G[2]}\\omega_2 + ${G[3]}\\omega_1$ をとります。$\\tau' = \\omega_2'/\\omega_1'$ を（実部, 虚部）で、小数第 4 位まで答えてください。`],
        a: { type: 'tuple', v: tn, labels: ['$\\operatorname{Re}$', '$\\operatorname{Im}$'], tol: 6e-5 },
        hint: ['$\\tau\' = \\dfrac{a\\tau + b}{c\\tau + d}$: a change of basis acts on $\\tau$ by a Möbius map.', '$\\tau\' = \\dfrac{a\\tau + b}{c\\tau + d}$ です。基底の取りかえは $\\tau$ にメビウス変換として作用します。'],
        sol: [[`Divide both by $\\omega_1 = 1$: $\\tau' = \\dfrac{${G[0]}\\tau ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])}}{${G[2]}\\tau + ${G[3]}}$, and the matrix has determinant $1$.`, `両方を $\\omega_1 = 1$ で割ると $\\tau' = \\dfrac{${G[0]}\\tau ${G[1] < 0 ? '-' : '+'} ${Math.abs(G[1])}}{${G[2]}\\tau + ${G[3]}}$ で、行列の行列式は $1$ です。`],
          [`Substituting gives $\\tau' = ${cTeX(tn, 4)}$. The lattice, the torus and $j$ are unchanged; only the name $\\tau$ moved within its orbit.`, `代入すると $\\tau' = ${cTeX(tn, 4)}$ です。格子もトーラスも $j$ も変わりません。$\\tau$ という名前が軌道の中で動いただけです。`]],
        set: { ax: 1, ay: 0, bx: t[0], by: t[1] },
      };
    },
  ];

  /* ---------------- 3. modform-q-expansions ---------------- */
  const FT = ['E_4', 'E_6', '\\Delta', 'j'], WTS = [4, 6, 12, 0];
  Q['modform-q-expansions'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 9), s3 = sigma(3, m), divs = []; for (let d = 1; d <= m; d++) if (m % d === 0) divs.push(d);
        return {
          q: [`$E_4(\\tau) = 1 + 240\\sum_{n\\ge1}\\sigma_3(n)q^n$. What is the coefficient of $q^{${m}}$?`, `$E_4(\\tau) = 1 + 240\\sum_{n\\ge1}\\sigma_3(n)q^n$ です。$q^{${m}}$ の係数はいくらですか。`],
          a: { type: 'int', v: 240 * s3 },
          hint: ['$\\sigma_3(n)$ is the sum of the cubes of the divisors of $n$.', '$\\sigma_3(n)$ は $n$ の約数の 3 乗の和です。'],
          sol: [[`The divisors of $${m}$ are $${divs.join(', ')}$, so $\\sigma_3(${m}) = ${divs.map((d) => `${d}^3`).join(' + ')} = ${s3}$.`, `$${m}$ の約数は $${divs.join(', ')}$ なので、$\\sigma_3(${m}) = ${divs.map((d) => `${d}^3`).join(' + ')} = ${s3}$ です。`],
            [`The coefficient is $240 \\cdot ${s3} = ${240 * s3}$. The constant $240 = -8/B_4$ is what makes the constant term exactly $1$.`, `係数は $240 \\cdot ${s3} = ${240 * s3}$ です。定数 $240 = -8/B_4$ は、定数項をちょうど $1$ にするための値です。`]],
          set: { fn: 0 },
        };
      }
      if (form === 1) {
        const m = r.int(2, 6), s5 = sigma(5, m), divs = []; for (let d = 1; d <= m; d++) if (m % d === 0) divs.push(d);
        return {
          q: [`$E_6(\\tau) = 1 - 504\\sum_{n\\ge1}\\sigma_5(n)q^n$. What is the coefficient of $q^{${m}}$?`, `$E_6(\\tau) = 1 - 504\\sum_{n\\ge1}\\sigma_5(n)q^n$ です。$q^{${m}}$ の係数はいくらですか。`],
          a: { type: 'int', v: -504 * s5 },
          hint: ['$\\sigma_5(n)$ is the sum of the fifth powers of the divisors of $n$; mind the sign.', '$\\sigma_5(n)$ は $n$ の約数の 5 乗の和です。符号に注意してください。'],
          sol: [[`$\\sigma_5(${m}) = ${divs.map((d) => `${d}^5`).join(' + ')} = ${s5}$.`, `$\\sigma_5(${m}) = ${divs.map((d) => `${d}^5`).join(' + ')} = ${s5}$ です。`],
            [`The coefficient is $-504 \\cdot ${s5} = ${-504 * s5}$. All coefficients after the first are negative, which is why $E_6$ falls through $0$ on the imaginary axis, at $\\tau = i$.`, `係数は $-504 \\cdot ${s5} = ${-504 * s5}$ です。最初の項より後の係数はすべて負なので、$E_6$ は虚軸の上で $\\tau = i$ において $0$ を通って下がります。`]],
          set: { fn: 1 },
        };
      }
      const c = r.pick([{ f: 3, at: 'i', v: 1728, why: ['$E_6(i) = 0$, so $j(i) = 1728E_4^3/(E_4^3 - E_6^2) = 1728$.', '$E_6(i) = 0$ なので $j(i) = 1728E_4^3/(E_4^3 - E_6^2) = 1728$ です。'], tx: 0, ty: 1 },
        { f: 3, at: '\\rho', v: 0, why: ['$E_4(\\rho) = 0$ and $j = E_4^3/\\Delta$ with $\\Delta(\\rho) \\ne 0$.', '$E_4(\\rho) = 0$ で、$j = E_4^3/\\Delta$、$\\Delta(\\rho) \\ne 0$ です。'], tx: -0.5, ty: 0.87 },
        { f: 1, at: 'i', v: 0, why: ['$S$ fixes $i$, so $E_6(i) = i^6E_6(i) = -E_6(i)$.', '$S$ は $i$ を固定するので $E_6(i) = i^6E_6(i) = -E_6(i)$ です。'], tx: 0, ty: 1 },
        { f: 0, at: '\\rho', v: 0, why: ['$ST$ fixes $\\rho$, and the weight-4 law there gives $E_4(\\rho) = (\\rho+1)^4E_4(\\rho)$ with $(\\rho+1)^4 = e^{4\\pi i/3} \\ne 1$.', '$ST$ は $\\rho$ を固定し、そこでの重さ 4 の変換則から $E_4(\\rho) = (\\rho+1)^4E_4(\\rho)$、$(\\rho+1)^4 = e^{4\\pi i/3} \\ne 1$ となります。'], tx: -0.5, ty: 0.87 }]);
      const ff = r.pick([c, c, { f: 3, at: '\\rho + ' + r.int(1, 3), v: 0, why: ['$j$ is invariant under $T$, so $j(\\rho + n) = j(\\rho) = 0$.', '$j$ は $T$ で不変なので $j(\\rho + n) = j(\\rho) = 0$ です。'], tx: 0.5, ty: 0.87 }]);
      return {
        q: [`What is $${FT[ff.f]}(${ff.at})$, where $\\rho = e^{2\\pi i/3}$?`, `$\\rho = e^{2\\pi i/3}$ とするとき、$${FT[ff.f]}(${ff.at})$ はいくらですか。`],
        a: { type: 'int', v: ff.v },
        hint: ['Use a matrix of $\\mathrm{SL}_2(\\mathbb Z)$ that fixes the point, together with the weight.', 'その点を固定する $\\mathrm{SL}_2(\\mathbb Z)$ の行列と、重さを使います。'],
        sol: [ff.why, [`So $${FT[ff.f]}(${ff.at}) = ${ff.v}$. The special points $i$ and $\\rho$ are where the forms are forced to take these values; the readout confirms them from the $q$-series.`, `したがって $${FT[ff.f]}(${ff.at}) = ${ff.v}$ です。特別な点 $i$ と $\\rho$ では、形式はこの値をとるよう強いられます。読み取り欄で $q$ 級数から確かめられます。`]],
        set: { fn: ff.f, view: 0, tx: ff.tx, ty: ff.ty },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const f = r.int(0, 2), y = r.pick([1.25, 1.5, 1.75, 2]), k = WTS[f], fy = f === 0 ? e4iy(y) : f === 1 ? e6iy(y) : dliy(y), sg = k % 4 === 0 ? 1 : -1, v = sg * y ** k * fy;
        return {
          q: [`Summing the $q$-series gives $${FT[f]}(${n(y)}i) = ${n(fy, 6)}$${f === 2 ? '' : ''}. Use the weight-${k} law to find $${FT[f]}(i/${n(y)})$.`, `$q$ 級数を足すと $${FT[f]}(${n(y)}i) = ${n(fy, 6)}$ です。重さ ${k} の変換則を使って $${FT[f]}(i/${n(y)})$ を求めてください。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: [`$S$ maps $iy$ to $i/y$, and $${FT[f]}(-1/\\tau) = \\tau^{${k}}${FT[f]}(\\tau)$.`, `$S$ は $iy$ を $i/y$ に移し、$${FT[f]}(-1/\\tau) = \\tau^{${k}}${FT[f]}(\\tau)$ です。`],
          sol: [[`$-1/(${n(y)}i) = i/${n(y)}$, so $${FT[f]}(i/${n(y)}) = (${n(y)}i)^{${k}}\\,${FT[f]}(${n(y)}i)$.`, `$-1/(${n(y)}i) = i/${n(y)}$ なので、$${FT[f]}(i/${n(y)}) = (${n(y)}i)^{${k}}\\,${FT[f]}(${n(y)}i)$ です。`],
            [`$i^{${k}} = ${sg}$ and $${n(y)}^{${k}} = ${n(y ** k, 4)}$, so the value is $${n(v, 5)}$. Near the real axis the forms grow like $(\\operatorname{Im}\\tau)^{-k}$, which is exactly what the domain colouring shows there.`, `$i^{${k}} = ${sg}$、$${n(y)}^{${k}} = ${n(y ** k, 4)}$ なので、値は $${n(v, 5)}$ です。実軸の近くでは形式は $(\\operatorname{Im}\\tau)^{-k}$ のように大きくなり、領域彩色でもちょうどそう見えます。`]],
          set: { fn: f, view: 0, tx: 0, ty: y },
        };
      }
      if (form === 1) {
        const m = r.int(1, 3), pick6 = r.chance(0.5), a = E4c(m), b = pick6 ? E6c(m) : E4c(m), prod = pmul(a, b, m)[m];
        const tgt = pick6 ? `-264\\,\\sigma_9(${m}) = ${-264 * sigma(9, m)}` : `480\\,\\sigma_7(${m}) = ${480 * sigma(7, m)}`;
        return {
          q: [`Multiply the $q$-expansions: what is the coefficient of $q^{${m}}$ in $${pick6 ? 'E_4E_6' : 'E_4^2'}$?`, `$q$ 展開を掛け合わせてください。$${pick6 ? 'E_4E_6' : 'E_4^2'}$ の $q^{${m}}$ の係数はいくらですか。`],
          a: { type: 'int', v: prod },
          hint: ['Collect the products $a_ib_j$ with $i + j = n$, using $E_4 = 1 + 240q + 2160q^2 + 6720q^3 + \\cdots$ and $E_6 = 1 - 504q - 16632q^2 - 122976q^3 - \\cdots$.', '$i + j = n$ となる積 $a_ib_j$ を集めます。$E_4 = 1 + 240q + 2160q^2 + 6720q^3 + \\cdots$、$E_6 = 1 - 504q - 16632q^2 - 122976q^3 - \\cdots$ を使います。'],
          sol: [[`$${Array.from({ length: m + 1 }, (_, i) => `(${a[i]})(${b[m - i]})`).join(' + ')} = ${prod}$.`, `$${Array.from({ length: m + 1 }, (_, i) => `(${a[i]})(${b[m - i]})`).join(' + ')} = ${prod}$ です。`],
            [`It equals $${tgt}$: the forms of weight ${pick6 ? 10 : 8} make a space of dimension $1$, so $${pick6 ? 'E_4E_6 = E_{10}' : 'E_4^2 = E_8'}$ and the product's coefficients are divisor sums again.`, `これは $${tgt}$ に等しくなります。重さ ${pick6 ? 10 : 8} の形式の空間は 1 次元なので $${pick6 ? 'E_4E_6 = E_{10}' : 'E_4^2 = E_8'}$ となり、積の係数もまた約数和になります。`]],
          set: { fn: pick6 ? 1 : 0 },
        };
      }
      const m = r.int(2, 4), tt = rtau(m + 1);
      return {
        q: [`Expand $\\Delta = q\\prod_{n\\ge1}(1 - q^n)^{24}$. What is $\\tau(${m})$, the coefficient of $q^{${m}}$?`, `$\\Delta = q\\prod_{n\\ge1}(1 - q^n)^{24}$ を展開してください。$q^{${m}}$ の係数 $\\tau(${m})$ はいくらですか。`],
        a: { type: 'int', v: tt[m] },
        hint: [`Only the factors with $n \\le ${m - 1}$ matter up to $q^{${m}}$; expand $(1 - q)^{24}${m > 2 ? `(1 - q^2)^{24}${m > 3 ? '(1 - q^3)^{24}' : ''}` : ''}$ to order $q^{${m - 1}}$.`, `$q^{${m}}$ までなら $n \\le ${m - 1}$ の因子だけが効きます。$(1 - q)^{24}${m > 2 ? `(1 - q^2)^{24}${m > 3 ? '(1 - q^3)^{24}' : ''}` : ''}$ を $q^{${m - 1}}$ の次数まで展開します。`],
        sol: [[`$(1-q)^{24} = 1 - 24q + 276q^2 - 2024q^3 + \\cdots$ and $(1-q^2)^{24} = 1 - 24q^2 + \\cdots$, $(1-q^3)^{24} = 1 - 24q^3 + \\cdots$.`, `$(1-q)^{24} = 1 - 24q + 276q^2 - 2024q^3 + \\cdots$、$(1-q^2)^{24} = 1 - 24q^2 + \\cdots$、$(1-q^3)^{24} = 1 - 24q^3 + \\cdots$ です。`],
          [m === 2 ? 'The coefficient of $q^1$ in the product is $-24$, so $\\tau(2) = -24$.' : m === 3 ? 'The coefficient of $q^2$ in the product is $276 - 24 = 252$, so $\\tau(3) = 252$.' : 'The coefficient of $q^3$ is $-2024 + (-24)(-24) - 24 = -1472$, so $\\tau(4) = -1472$.', m === 2 ? '積の $q^1$ の係数は $-24$ なので $\\tau(2) = -24$ です。' : m === 3 ? '積の $q^2$ の係数は $276 - 24 = 252$ なので $\\tau(3) = 252$ です。' : '$q^3$ の係数は $-2024 + (-24)(-24) - 24 = -1472$ なので $\\tau(4) = -1472$ です。'],
          [`Multiplying by $q$ shifts by one: $\\tau(${m}) = ${tt[m]}$, as in the readout's list.`, `$q$ を掛けると一つずれて $\\tau(${m}) = ${tt[m]}$ となり、読み取り欄の一覧と一致します。`]],
        set: { fn: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const six = r.chance(0.5);
        return {
          q: [`For a prime $p$, write the coefficient of $q^p$ in $${six ? 'E_6' : 'E_4'}$ as a function of $p$.`, `素数 $p$ に対して、$${six ? 'E_6' : 'E_4'}$ の $q^p$ の係数を $p$ の関数として表してください。`],
          a: { type: 'expr', v: six ? '-504*(1+p^5)' : '240*(1+p^3)', vars: ['p'], dom: { p: [1, 5] } },
          hint: ['A prime has exactly two divisors.', '素数の約数はちょうど二つです。'],
          sol: [[`The divisors of $p$ are $1$ and $p$, so $\\sigma_${six ? 5 : 3}(p) = 1 + p^${six ? 5 : 3}$.`, `$p$ の約数は $1$ と $p$ なので $\\sigma_${six ? 5 : 3}(p) = 1 + p^${six ? 5 : 3}$ です。`],
            [`The coefficient is $${six ? '-504' : '240'}\\,(1 + p^${six ? 5 : 3})$; for $p = 5$ that is $${six ? -504 * 3126 : 240 * 126}$. Such formulas are the eigenvalue equations of the Hecke operators $T_p$, of which $E_k$ is an eigenform.`, `係数は $${six ? '-504' : '240'}\\,(1 + p^${six ? 5 : 3})$ で、$p = 5$ なら $${six ? -504 * 3126 : 240 * 126}$ です。こうした式は、$E_k$ を固有形式とするヘッケ作用素 $T_p$ の固有値の式です。`]],
          set: { fn: six ? 1 : 0 },
        };
      }
      if (form === 1) {
        const tt = rtau(30), mode = r.int(0, 2);
        if (mode < 2) {
          const pairs = [[2, 3], [2, 5], [3, 4], [2, 7], [3, 5], [4, 5], [3, 7], [2, 9], [4, 7], [3, 8], [5, 4]], [a, b] = r.pick(pairs);
          return {
            q: [`Given $\\tau(${a}) = ${tt[a]}$ and $\\tau(${b}) = ${tt[b]}$, find $\\tau(${a * b})$.`, `$\\tau(${a}) = ${tt[a]}$、$\\tau(${b}) = ${tt[b]}$ のとき、$\\tau(${a * b})$ を求めてください。`],
            a: { type: 'int', v: tt[a * b] },
            hint: ['Ramanujan conjectured, and Mordell proved, that $\\tau(mn) = \\tau(m)\\tau(n)$ whenever $\\gcd(m, n) = 1$.', 'ラマヌジャンが予想しモーデルが証明したように、$\\gcd(m, n) = 1$ なら $\\tau(mn) = \\tau(m)\\tau(n)$ です。'],
            sol: [[`$\\gcd(${a}, ${b}) = 1$, so $\\tau(${a * b}) = \\tau(${a})\\tau(${b}) = (${tt[a]})(${tt[b]})$.`, `$\\gcd(${a}, ${b}) = 1$ なので $\\tau(${a * b}) = \\tau(${a})\\tau(${b}) = (${tt[a]})(${tt[b]})$ です。`],
              [`$\\tau(${a * b}) = ${tt[a * b]}$. Multiplicativity holds because $\\Delta$ spans the one-dimensional space of cusp forms of weight $12$, so it is an eigenform of every Hecke operator.`, `$\\tau(${a * b}) = ${tt[a * b]}$ です。乗法性が成り立つのは、$\\Delta$ が重さ $12$ の尖点形式の 1 次元空間を張り、したがってすべてのヘッケ作用素の固有形式だからです。`]],
            set: { fn: 2 },
          };
        }
        const p = r.pick([2, 3, 5]);
        return {
          q: [`Given $\\tau(${p}) = ${tt[p]}$, use $\\tau(p^2) = \\tau(p)^2 - p^{11}$ to find $\\tau(${p * p})$.`, `$\\tau(${p}) = ${tt[p]}$ のとき、$\\tau(p^2) = \\tau(p)^2 - p^{11}$ を使って $\\tau(${p * p})$ を求めてください。`],
          a: { type: 'int', v: tt[p * p] },
          hint: ['Square, then subtract $p^{11}$.', '2 乗してから $p^{11}$ を引きます。'],
          sol: [[`$\\tau(${p})^2 = ${tt[p] ** 2}$ and $${p}^{11} = ${p ** 11}$.`, `$\\tau(${p})^2 = ${tt[p] ** 2}$、$${p}^{11} = ${p ** 11}$ です。`],
            [`$\\tau(${p * p}) = ${tt[p] ** 2} - ${p ** 11} = ${tt[p * p]}$. The term $p^{11} = p^{k-1}$ with $k = 12$ is the weight showing up in the Hecke recursion.`, `$\\tau(${p * p}) = ${tt[p] ** 2} - ${p ** 11} = ${tt[p * p]}$ です。$p^{11} = p^{k-1}$（$k = 12$）は、ヘッケの漸化式に現れる重さです。`]],
          set: { fn: 2 },
        };
      }
      const K = r.pick([4, 6, 8, 10, 14, 12]);
      const ans = { 4: 0, 6: 1, 8: 2, 10: 3, 14: 4, 12: 5 }[K], nm = K === 12 ? '\\Delta' : `E_{${K}}`;
      const ord = { 4: [1, 0], 6: [0, 1], 8: [2, 0], 10: [1, 1], 14: [2, 1], 12: [0, 0] }[K];
      return {
        q: [`Use the valence formula $\\tfrac13\\operatorname{ord}_\\rho f + \\tfrac12\\operatorname{ord}_i f + \\operatorname{ord}_\\infty f + \\sum_{\\text{other } \\tau \\in F}\\operatorname{ord}_\\tau f = \\tfrac{k}{12}$ to locate the zeros of $${nm}$ in $F$${K === 12 ? ' (it has weight 12 and $\\Delta = q + \\cdots$)' : ` (weight ${K}, value $1$ at the cusp)`}.`, `価数公式 $\\tfrac13\\operatorname{ord}_\\rho f + \\tfrac12\\operatorname{ord}_i f + \\operatorname{ord}_\\infty f + \\sum_{\\text{ほかの } \\tau \\in F}\\operatorname{ord}_\\tau f = \\tfrac{k}{12}$ を使って、$F$ における $${nm}$ の零点の位置を求めてください${K === 12 ? '（重さは 12 で、$\\Delta = q + \\cdots$ です）' : `（重さ ${K}、尖点での値は $1$ です）`}。`],
        a: { type: 'choice', fixed: true, v: ans, opts: [['Only at $\\rho$, of order $1$', '$\\rho$ だけで、位数 $1$'], ['Only at $i$, of order $1$', '$i$ だけで、位数 $1$'], ['Only at $\\rho$, of order $2$', '$\\rho$ だけで、位数 $2$'], ['At $\\rho$ and at $i$, each of order $1$', '$\\rho$ と $i$ で、それぞれ位数 $1$'], ['At $\\rho$ of order $2$ and at $i$ of order $1$', '$\\rho$ で位数 $2$、$i$ で位数 $1$'], ['Nowhere in the upper half-plane', '上半平面のどこにもない']] },
        hint: [`Write $\\tfrac{${K}}{12}$ as $\\tfrac{a}{3} + \\tfrac{b}{2} + c$ with non-negative integers $a, b, c$; ${K === 12 ? 'here the cusp already contributes $1$' : 'here $\\operatorname{ord}_\\infty = 0$'}.`, `$\\tfrac{${K}}{12}$ を、非負の整数 $a, b, c$ を使って $\\tfrac{a}{3} + \\tfrac{b}{2} + c$ と書きます。${K === 12 ? 'ここでは尖点がすでに $1$ をまかないます' : 'ここでは $\\operatorname{ord}_\\infty = 0$ です'}。`],
        sol: [[K === 12 ? '$\\Delta = q + \\cdots$ has $\\operatorname{ord}_\\infty = 1$, which is all of $\\tfrac{12}{12}$.' : `$\\tfrac{${K}}{12} = ${K === 4 ? '\\tfrac13' : K === 6 ? '\\tfrac12' : K === 8 ? '\\tfrac23' : K === 10 ? '\\tfrac13 + \\tfrac12' : '\\tfrac23 + \\tfrac12'}$, and this is the only way to write it as $\\tfrac{a}{3} + \\tfrac{b}{2} + c$ with $c = 0$.`, K === 12 ? '$\\Delta = q + \\cdots$ なので $\\operatorname{ord}_\\infty = 1$ で、これで $\\tfrac{12}{12}$ がすべてです。' : `$\\tfrac{${K}}{12} = ${K === 4 ? '\\tfrac13' : K === 6 ? '\\tfrac12' : K === 8 ? '\\tfrac23' : K === 10 ? '\\tfrac13 + \\tfrac12' : '\\tfrac23 + \\tfrac12'}$ で、$c = 0$ のもとで $\\tfrac{a}{3} + \\tfrac{b}{2} + c$ と書く方法はこれだけです。`],
          [K === 12 ? 'Nothing is left for the half-plane, so $\\Delta$ has no zeros there, which is what makes $j = E_4^3/\\Delta$ holomorphic on it.' : `So $\\operatorname{ord}_\\rho = ${ord[0]}$ and $\\operatorname{ord}_i = ${ord[1]}$, with no other zeros in $F$.${K === 8 ? ' Indeed $E_8 = E_4^2$.' : K === 10 ? ' Indeed $E_{10} = E_4E_6$.' : K === 14 ? ' Indeed $E_{14} = E_4^2E_6$.' : ''}`, K === 12 ? '上半平面に残る分はないので $\\Delta$ はそこに零点をもたず、そのため $j = E_4^3/\\Delta$ はそこで正則です。' : `したがって $\\operatorname{ord}_\\rho = ${ord[0]}$、$\\operatorname{ord}_i = ${ord[1]}$ で、$F$ にほかの零点はありません。${K === 8 ? '実際 $E_8 = E_4^2$ です。' : K === 10 ? '実際 $E_{10} = E_4E_6$ です。' : K === 14 ? '実際 $E_{14} = E_4^2E_6$ です。' : ''}`]],
        ...(K <= 6 || K === 12 ? { set: { fn: K === 4 ? 0 : K === 6 ? 1 : 2, view: 0 } } : {}),
      };
    },
  ];
})();
