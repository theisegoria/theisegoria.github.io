'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const num = (x, d = 4) => { if (Math.abs(x) < 0.5 * 10 ** -d) x = 0; let s = x.toFixed(d); if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s === '-0' ? '0' : s; };
  const minus = (v, d = 4) => (num(v, d) === '0' ? '' : v < 0 ? `+${num(-v, d)}` : `-${num(v, d)}`);
  const x0Of = (a, c) => (4 - c * c) / (2 * a);
  const YOf = (a, c) => { const x = x0Of(a, c); return x * (2 * a - x); };
  const A_VALS = [0.5, 0.6, 0.8, 1, 1.2, 1.25, 1.5, 1.6];
  const kindOf = (Y) => (Math.abs(Y) < 1e-9 ? 1 : Y > 0 ? 2 : 0);
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const PR = Array.from({ length: 96 }, (_, i) => i + 2).filter(isPrime);
  const mod = (a, p) => ((a % p) + p) % p;
  function factorModP(f, p) {
    let g = f.map((c) => mod(c, p)); const out = [];
    const ev = (h, r) => h.reduceRight((s, c) => (s * r + c) % p, 0);
    const divLin = (h, r) => { const n = h.length - 1, q = Array(n).fill(0); q[n - 1] = h[n]; for (let k = n - 1; k >= 1; k--) q[k - 1] = (h[k] + r * q[k]) % p; return q; };
    for (let r = 0; r < p && g.length > 1; r++) { let e = 0; while (g.length > 1 && ev(g, r) === 0) { g = divLin(g, r); e++; } if (e) out.push({ g: [mod(-r, p), 1], e, deg: 1, root: r }); }
    if (g.length > 1) out.push({ g, e: 1, deg: g.length - 1 });
    return out;
  }
  const splitType = (fac, n) => (fac.some((q) => q.e > 1) ? 2 : fac.length === 1 && fac[0].deg === n ? 1 : fac.every((q) => q.deg === 1) ? 0 : 3); // 0 split, 1 inert, 2 ramified, 3 partial
  const RINGS = [
    { f: [1, 0, 1], R: '\\mathbb Z[i]', ftex: 'x^2+1', disc: -4 },
    { f: [1, 1, 1], R: '\\mathbb Z[\\omega]', ftex: 'x^2+x+1', disc: -3 },
    { f: [-2, 0, 1], R: '\\mathbb Z[\\sqrt2]', ftex: 'x^2-2', disc: 8 },
    { f: [5, 0, 1], R: '\\mathbb Z[\\sqrt{-5}]', ftex: 'x^2+5', disc: -20 },
    { f: [-2, 0, 0, 1], R: '\\mathbb Z[\\sqrt[3]2]', ftex: 'x^3-2', disc: -108 },
  ];
  const gTeX = (g) => { const out = []; for (let d = g.length - 1; d >= 0; d--) { const c = g[d]; if (!c) continue; const pw = d === 0 ? '' : d === 1 ? 'x' : `x^{${d}}`; out.push((out.length ? '+' : '') + (d === 0 ? `${c}` : c === 1 ? pw : `${c}${pw}`)); } return out.join('') || '0'; };
  const facTeX = (fac) => fac.map((q) => (fac.length === 1 && q.e === 1 ? gTeX(q.g) : `(${gTeX(q.g)})${q.e > 1 ? `^{${q.e}}` : ''}`)).join('');
  const TYPES = [['It splits into two primes', '2 つの素イデアルに分解する'], ['It stays prime (inert)', '素イデアルのまま（惰性）'], ['It ramifies', '分岐する']];
  const monoTeX = (i, j) => (i || j ? (i ? (i > 1 ? `x^{${i}}` : 'x') : '') + (j ? (j > 1 ? `y^{${j}}` : 'y') : '') : '1');
  const primeFactors = (n) => { n = Math.abs(n); const out = []; for (let p = 2; p * p <= n; p++) if (n % p === 0) { out.push(p); while (n % p === 0) n /= p; } if (n > 1) out.push(n); return out; };

  /* ---------------- ca-ideal-variety ---------------- */
  // pick (a, c) on the control grid with a clear answer: |Y| > 0.04 or exactly a double point
  const pickAC = (r, want) => {
    for (let t = 0; t < 200; t++) {
      const a = r.pick(A_VALS), c = r.int(-24, 24) / 10, Y = YOf(a, c);
      if ((Math.abs(Y) > 0.04 || Math.abs(Y) < 1e-9) && (want == null || kindOf(Y) === want)) return { a, c, Y, x: x0Of(a, c) };
    }
    return { a: 1, c: 1.2, Y: YOf(1, 1.2), x: x0Of(1, 1.2) };
  };
  const GEN = ['(f)', '(f,g)', '(f,g,h)'], SETUP = ['$f=x^2+y^2+z^2-4$', '$g=(x-a)^2+y^2-a^2$', '$h=z-c$'];
  const intro = (a, c) => [`Let $f=x^2+y^2+z^2-4$, $g=(x-${num(a)})^2+y^2-${num(a * a)}$ and $h=z${minus(c)}$ in $\\mathbb R[x,y,z]$.`, `$\\mathbb R[x,y,z]$ で $f=x^2+y^2+z^2-4$、$g=(x-${num(a)})^2+y^2-${num(a * a)}$、$h=z${minus(c)}$ とします。`];
  Q['ca-ideal-variety'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 3), a = r.pick([0.6, 1, 1.25]);
        return {
          q: [`The sphere ${SETUP[0]}, the cylinder ${SETUP[1].replace('a', num(a)).replace('a^2', num(a * a))} and the plane ${SETUP[2].replace('c', '1.2')} are in general position in $\\mathbb R^3$. What is the dimension of $V${GEN[k - 1]}$?`, `球面 ${SETUP[0]}、円柱 ${SETUP[1].replace('a', num(a)).replace('a^2', num(a * a))}、平面 ${SETUP[2].replace('c', '1.2')} は $\\mathbb R^3$ で一般の位置にあります。$V${GEN[k - 1]}$ の次元はいくつですか。`],
          a: { type: 'int', v: 3 - k },
          hint: ['Each independent equation cuts the dimension by one.', '独立な方程式が 1 つ増えるごとに次元は 1 つ下がります。'],
          sol: [[`$V${GEN[k - 1]}$ is cut out by ${k} equation${k > 1 ? 's' : ''} in 3 unknowns that meet transversally here.`, `$V${GEN[k - 1]}$ は、ここでは横断的に交わる 3 変数の ${k} 個の方程式で定まります。`], [`So its dimension is $3-${k}=${3 - k}$: ${['a surface', 'a curve', 'finitely many points'][k - 1]}.`, `したがって次元は $3-${k}=${3 - k}$ で、${['曲面', '曲線', '有限個の点'][k - 1]}です。`]],
          set: { gens: k - 1, a, c: 1.2 },
        };
      }
      if (form === 1) {
        const { a, c, x } = pickAC(r);
        return {
          q: [`${intro(a, c)[0]} Since $f-g\\in(f,g,h)$, every point of $V(f,g,h)$ has the same $x$-coordinate. Find it.`, `${intro(a, c)[1]} $f-g\\in(f,g,h)$ なので、$V(f,g,h)$ の点の $x$ 座標はすべて同じです。それを求めてください。`],
          a: { type: 'num', v: x, tol: 0.002 },
          hint: ['Expand $f-g$: the $x^2$ and $y^2$ terms cancel.', '$f-g$ を展開すると、$x^2$ と $y^2$ の項が消えます。'],
          sol: [[`$f-g=2\\cdot${num(a)}\\,x+z^2-4$, and on $V(h)$ we have $z=${num(c)}$.`, `$f-g=2\\cdot${num(a)}\\,x+z^2-4$ で、$V(h)$ 上では $z=${num(c)}$ です。`], [`So $x=\\dfrac{4-${num(c * c)}}{${num(2 * a)}}=${num(x)}$, the same for every point of the fiber.`, `したがって $x=\\dfrac{4-${num(c * c)}}{${num(2 * a)}}=${num(x)}$ で、ファイバーのどの点でも同じです。`]],
          set: { gens: 2, a, c },
        };
      }
      const d = r.int(1, 9), vars = r.pick([2, 3]);
      const fT = vars === 2 ? `x^2+y^2+${d}` : `x^2+y^2+z^2+${d}`;
      return {
        q: [`The real zero set of $I=(${fT})$ is empty. Is $1\\in I$?`, `$I=(${fT})$ の実零点集合は空です。$1\\in I$ ですか。`],
        a: { type: 'choice', opts: [[`No: $I$ has zeros over $\\mathbb C$, so it is a proper ideal`, `いいえ：$I$ は $\\mathbb C$ 上に零点をもつので真のイデアルです`], [`Yes: $V_{\\mathbb R}(I)=\\varnothing$, so the Nullstellensatz gives $1\\in I$`, `はい：$V_{\\mathbb R}(I)=\\varnothing$ なので零点定理から $1\\in I$ です`], [`Yes: $${fT}$ is never zero, so it is a unit`, `はい：$${fT}$ は 0 にならないので単元です`]], v: 0 },
        hint: ['Every element of $I$ is a multiple of the generator. Can a multiple of a nonconstant polynomial be the constant 1?', '$I$ の元はすべて生成元の倍数です。定数でない多項式の倍数が定数 1 になりえますか。'],
        sol: [[`Elements of $I$ are multiples $q\\cdot(${fT})$, of degree at least 2 unless $q=0$, so $1\\notin I$. Over $\\mathbb C$ the point $(i\\sqrt{${d}},0${vars === 3 ? ',0' : ''})$ is a zero.`, `$I$ の元は倍数 $q\\cdot(${fT})$ で、$q=0$ でなければ次数は 2 以上なので $1\\notin I$ です。$\\mathbb C$ 上では点 $(i\\sqrt{${d}},0${vars === 3 ? ',0' : ''})$ が零点です。`], ['The weak Nullstellensatz says $V(I)=\\varnothing$ forces $1\\in I$ only over an algebraically closed field; over $\\mathbb R$ it fails.', '弱い零点定理が $V(I)=\\varnothing$ から $1\\in I$ を導くのは代数閉体上だけで、$\\mathbb R$ 上では成り立ちません。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const { a, c, x, Y } = pickAC(r), k = kindOf(Y), v = [0, 1, 2][k];
        return {
          q: [`${intro(a, c)[0]} How many real points does $V(f,g,h)$ have?`, `${intro(a, c)[1]} $V(f,g,h)$ の実の点はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Find $x$ from $f-g$, then $y^2=x(2a-x)$ from $g$.', '$f-g$ から $x$ を、$g$ から $y^2=x(2a-x)$ を求めます。'],
          sol: [[`From $f-g$: $x=(4-c^2)/2a=${num(x)}$.`, `$f-g$ から $x=(4-c^2)/2a=${num(x)}$ です。`], [`From $g$: $y^2=x(2a-x)=${num(x)}\\cdot${num(2 * a - x)}=${num(Y)}$.`, `$g$ から $y^2=x(2a-x)=${num(x)}\\cdot${num(2 * a - x)}=${num(Y)}$ です。`], [k === 2 ? 'This is positive, so there are two real points $y=\\pm\\sqrt{y^2}$.' : k === 1 ? 'This is zero: one real point, a double point where the ideal is not radical.' : 'This is negative: no real points, but two complex conjugate ones.', k === 2 ? '正なので、実の点は $y=\\pm\\sqrt{y^2}$ の 2 つです。' : k === 1 ? '0 なので実の点は 1 つで、イデアルが根基でない重複点です。' : '負なので実の点はなく、複素共役な 2 点があります。']],
          set: { gens: 2, a, c },
        };
      }
      if (form === 1) {
        const { a, c, x, Y } = pickAC(r, 2), y = Math.sqrt(Y);
        return {
          q: [`${intro(a, c)[0]} Find the positive $y$-coordinate of the points of $V(f,g,h)$.`, `${intro(a, c)[1]} $V(f,g,h)$ の点の正の $y$ 座標を求めてください。`],
          a: { type: 'num', v: y, tol: 0.002 },
          hint: ['Use $f-g$ to find $x$ first.', 'まず $f-g$ を使って $x$ を求めます。'],
          sol: [[`$x=(4-${num(c * c)})/${num(2 * a)}=${num(x)}$.`, `$x=(4-${num(c * c)})/${num(2 * a)}=${num(x)}$ です。`], [`$y^2=x(2a-x)=${num(Y)}$, so $y=${num(y)}$: two real points $(${num(x)},\\pm${num(y)},${num(c)})$.`, `$y^2=x(2a-x)=${num(Y)}$ なので $y=${num(y)}$ で、実の点は $(${num(x)},\\pm${num(y)},${num(c)})$ の 2 つです。`]],
          set: { gens: 2, a, c },
        };
      }
      const { a, c, x, Y } = pickAC(r, 0);
      return {
        q: [`${intro(a, c)[0]} The real zero set $V(f,g,h)$ is empty. Find $|\\operatorname{Im} y|$ for its two complex points.`, `${intro(a, c)[1]} 実零点集合 $V(f,g,h)$ は空です。2 つの複素の点の $|\\operatorname{Im} y|$ を求めてください。`],
        a: { type: 'num', v: Math.sqrt(-Y), tol: 0.002 },
        hint: ['The reduced lex basis is $x-x_0$, $y^2-Y$, $z-c$; here $Y<0$.', '辞書式の被約基底は $x-x_0$、$y^2-Y$、$z-c$ で、ここでは $Y<0$ です。'],
        sol: [[`$x_0=${num(x)}$ and $Y=x_0(2a-x_0)=${num(Y)}<0$.`, `$x_0=${num(x)}$、$Y=x_0(2a-x_0)=${num(Y)}<0$ です。`], [`So $y=\\pm i\\sqrt{${num(-Y)}}=\\pm${num(Math.sqrt(-Y))}\\,i$: a conjugate pair, and $\\mathbb R[x,y,z]/I\\cong\\mathbb C$ is a field with no real points.`, `したがって $y=\\pm i\\sqrt{${num(-Y)}}=\\pm${num(Math.sqrt(-Y))}\\,i$ で、共役な組です。$\\mathbb R[x,y,z]/I\\cong\\mathbb C$ は実の点をもたない体です。`]],
        set: { gens: 2, a, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.5, 0.6, 0.8, 1, 1.25, 1.5]), A = num(4 * a * a);
        return {
          q: [`On the curve $V(f,g)$ with $f=x^2+y^2+z^2-4$ and $g=(x-${num(a)})^2+y^2-${num(a * a)}$, express $y^2$ as a function of $z$ (the generator of the elimination ideal).`, `$f=x^2+y^2+z^2-4$、$g=(x-${num(a)})^2+y^2-${num(a * a)}$ の曲線 $V(f,g)$ 上で、$y^2$ を $z$ の関数として表してください（消去イデアルの生成元です）。`],
          a: { type: 'expr', v: `(4-z^2)*(z^2+${A}-4)/${A}`, vars: ['z'], dom: { z: [0.2, 1.9] }, lhs: ['$y^2=$', '$y^2=$'] },
          hint: ['$f-g$ gives $x$ in terms of $z$; substitute into $y^2=2ax-x^2$.', '$f-g$ から $x$ を $z$ で表し、$y^2=2ax-x^2$ に代入します。'],
          sol: [[`$f-g=${num(2 * a)}x+z^2-4$, so $x=(4-z^2)/${num(2 * a)}$.`, `$f-g=${num(2 * a)}x+z^2-4$ なので $x=(4-z^2)/${num(2 * a)}$ です。`], [`Then $y^2=x(${num(2 * a)}-x)=\\dfrac{(4-z^2)(z^2+${A}-4)}{${A}}$.`, `すると $y^2=x(${num(2 * a)}-x)=\\dfrac{(4-z^2)(z^2+${A}-4)}{${A}}$ です。`], [`This polynomial relation between $y$ and $z$ alone is the projection of the space curve to the $(y,z)$-plane.`, `$y$ と $z$ だけのこの多項式の関係が、空間曲線の $(y,z)$ 平面への射影です。`]],
          set: { gens: 1, a, c: 1.2 },
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), cc = 2 * Math.sqrt(1 - a * a);
        return {
          q: [`With $f=x^2+y^2+z^2-4$, $g=(x-${num(a)})^2+y^2-${num(a * a)}$ and $h=z-c$, the curve $V(f,g)$ has two loops. Find the smallest $c>0$ for which $V(f,g,h)$ has a real point.`, `$f=x^2+y^2+z^2-4$、$g=(x-${num(a)})^2+y^2-${num(a * a)}$、$h=z-c$ とすると、曲線 $V(f,g)$ は 2 つの閉曲線からなります。$V(f,g,h)$ が実の点をもつ最小の $c>0$ を求めてください。`],
          a: { type: 'num', v: cc, tol: 0.002 },
          hint: ['Real points need $0\\le x\\le 2a$ with $x=(4-c^2)/2a$.', '実の点には $x=(4-c^2)/2a$ が $0\\le x\\le 2a$ を満たすことが必要です。'],
          sol: [[`$y^2=x(2a-x)\\ge0$ needs $x\\le 2a$, that is $4-c^2\\le4a^2=${num(4 * a * a)}$.`, `$y^2=x(2a-x)\\ge0$ には $x\\le 2a$、つまり $4-c^2\\le4a^2=${num(4 * a * a)}$ が必要です。`], [`So $c\\ge2\\sqrt{1-a^2}=${num(cc)}$. At that height the plane touches the lower edge of the upper loop and $I$ is not radical there.`, `したがって $c\\ge2\\sqrt{1-a^2}=${num(cc)}$ です。この高さで平面は上の閉曲線の下端に接し、そこで $I$ は根基イデアルではありません。`]],
          set: { gens: 2, a, c: Math.round(cc * 100) / 100 },
        };
      }
      const cs = r.pick([[1, 0], [1, 2], [1.25, 2], [1.5, -2], [0.6, 1.6], [0.8, -1.2], [0.6, -2]]), [a, c] = cs, x = x0Of(a, c);
      const right = `(x${minus(x)},\\,y,\\,z${minus(c)})`;
      return {
        q: [`${intro(a, c)[0]} Here $V(f,g,h)$ is a single real point. Which ideal is $\\sqrt{(f,g,h)}$?`, `${intro(a, c)[1]} ここでは $V(f,g,h)$ は実の 1 点です。$\\sqrt{(f,g,h)}$ はどのイデアルですか。`],
        a: { type: 'choice', opts: [[`$${right}$`, `$${right}$`], [`$(x${minus(x)},\\,y^2,\\,z${minus(c)})$`, `$(x${minus(x)},\\,y^2,\\,z${minus(c)})$`], [`$(x${minus(x)},\\,z${minus(c)})$`, `$(x${minus(x)},\\,z${minus(c)})$`], ['$(1)$', '$(1)$']], v: 0 },
        hint: ['Compute the reduced basis $x-x_0$, $y^2-Y$, $z-c$; here $Y=0$.', '被約基底 $x-x_0$、$y^2-Y$、$z-c$ を計算します。ここでは $Y=0$ です。'],
        sol: [[`$x_0=(4-c^2)/2a=${num(x)}$ and $Y=x_0(2a-x_0)=0$, so $I=(x${minus(x)},\\,y^2,\\,z${minus(c)})$.`, `$x_0=(4-c^2)/2a=${num(x)}$、$Y=x_0(2a-x_0)=0$ なので $I=(x${minus(x)},\\,y^2,\\,z${minus(c)})$ です。`], [`$y\\notin I$ but $y^2\\in I$, so $I$ is not radical; its radical is the maximal ideal $${right}$ of the point, which is what the Nullstellensatz pairs with the zero set.`, `$y\\notin I$ ですが $y^2\\in I$ なので $I$ は根基イデアルではありません。その根基は点の極大イデアル $${right}$ で、零点定理が零点集合に対応させるのはこちらです。`]],
        set: { gens: 2, a, c },
      };
    },
  ];

  /* ---------------- ca-buchberger ---------------- */
  const stdCount = (gens) => { // standard monomials of a monomial ideal containing pure powers of x and y
    const ax = Math.min(...gens.filter((m) => m[1] === 0).map((m) => m[0])), ay = Math.min(...gens.filter((m) => m[0] === 0).map((m) => m[1]));
    let n = 0; for (let i = 0; i < ax; i++) for (let j = 0; j < ay; j++) if (!gens.some((m) => m[0] <= i && m[1] <= j)) n++;
    return n;
  };
  const sgn = (c, first) => (c < 0 ? `-${Math.abs(c) === 1 ? '' : Math.abs(c)}` : `${first ? '' : '+'}${c === 1 ? '' : c}`);
  Q['ca-buchberger'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m1 = [r.int(0, 4), r.int(0, 4)], m2 = [r.int(0, 4), r.int(0, 4)];
        if (m1[0] === m2[0] && m1[1] === m2[1]) m2[0]++;
        const l = [Math.max(m1[0], m2[0]), Math.max(m1[1], m2[1])];
        return {
          q: [`Two polynomials have leading monomials $${monoTeX(...m1)}$ and $${monoTeX(...m2)}$. Their S-polynomial cancels the monomial $\\operatorname{lcm}$ of these. What is its total degree?`, `2 つの多項式の先頭単項式は $${monoTeX(...m1)}$ と $${monoTeX(...m2)}$ です。その S 多項式はこれらの $\\operatorname{lcm}$ である単項式を打ち消します。その全次数はいくつですか。`],
          a: { type: 'int', v: l[0] + l[1] },
          hint: ['The lcm of two monomials takes the larger exponent of each variable.', '2 つの単項式の lcm は、各変数について大きい方の指数をとります。'],
          sol: [[`$\\operatorname{lcm}(${monoTeX(...m1)},${monoTeX(...m2)})=${monoTeX(...l)}$, taking the maximum exponent of $x$ and of $y$.`, `$x$ と $y$ それぞれの指数の最大値をとって $\\operatorname{lcm}(${monoTeX(...m1)},${monoTeX(...m2)})=${monoTeX(...l)}$ です。`], [`Its degree is $${l[0]}+${l[1]}=${l[0] + l[1]}$: in the exponent diagram it is the corner where the two quadrants above the leading terms first overlap.`, `次数は $${l[0]}+${l[1]}=${l[0] + l[1]}$ です。指数の図では、2 つの先頭項の上にある象限が初めて重なる角です。`]],
        };
      }
      if (form === 1) {
        const g1 = [r.int(1, 4), r.int(0, 2)], g2 = [r.int(0, 2), r.int(1, 4)], m = [r.int(0, 5), r.int(0, 5)];
        const yes = [g1, g2].some((g) => g[0] <= m[0] && g[1] <= m[1]);
        return {
          q: [`Is $${monoTeX(...m)}$ in the monomial ideal $(${monoTeX(...g1)},\\,${monoTeX(...g2)})$?`, `$${monoTeX(...m)}$ は単項式イデアル $(${monoTeX(...g1)},\\,${monoTeX(...g2)})$ に入りますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
          hint: ['A monomial lies in a monomial ideal exactly when one of the generators divides it.', '単項式が単項式イデアルに入るのは、生成元のどれかで割り切れるときちょうどです。'],
          sol: [[yes ? `$${monoTeX(...[g1, g2].find((g) => g[0] <= m[0] && g[1] <= m[1]))}$ divides $${monoTeX(...m)}$: compare exponents coordinatewise.` : `Neither $${monoTeX(...g1)}$ nor $${monoTeX(...g2)}$ divides $${monoTeX(...m)}$: in each case some exponent is too large.`, yes ? `$${monoTeX(...[g1, g2].find((g) => g[0] <= m[0] && g[1] <= m[1]))}$ は $${monoTeX(...m)}$ を割り切ります。指数を座標ごとに比べます。` : `$${monoTeX(...g1)}$ も $${monoTeX(...g2)}$ も $${monoTeX(...m)}$ を割り切りません。どちらもある指数が大きすぎます。`], [`So the answer is ${yes ? 'yes' : 'no'}: in the exponent diagram the cell $(${m[0]},${m[1]})$ is ${yes ? 'inside' : 'outside'} the shaded staircase.`, `答えは「${yes ? 'はい' : 'いいえ'}」です。指数の図でマス $(${m[0]},${m[1]})$ は網かけの階段の${yes ? '内側' : '外側'}にあります。`]],
        };
      }
      const a = r.int(2, 6), b = r.int(2, 6);
      return {
        q: [`How many standard monomials (monomials not in the ideal) does $(x^{${a}},\\,y^{${b}})$ have, that is, what is $\\dim_k k[x,y]/(x^{${a}},y^{${b}})$?`, `$(x^{${a}},\\,y^{${b}})$ の標準単項式（イデアルに入らない単項式）はいくつありますか。つまり $\\dim_k k[x,y]/(x^{${a}},y^{${b}})$ はいくつですか。`],
        a: { type: 'int', v: a * b },
        hint: ['The standard monomials fill a rectangle in the exponent diagram.', '標準単項式は指数の図で長方形を埋めます。'],
        sol: [[`$x^iy^j$ is outside the ideal exactly when $i<${a}$ and $j<${b}$.`, `$x^iy^j$ がイデアルの外にあるのは、$i<${a}$ かつ $j<${b}$ のときちょうどです。`], [`That is a ${a} by ${b} rectangle, so the quotient has dimension $${a}\\cdot${b}=${a * b}$: the single point $(0,0)$ counted with multiplicity ${a * b}.`, `これは ${a} × ${b} の長方形なので、商環の次元は $${a}\\cdot${b}=${a * b}$ です。ただ 1 点 $(0,0)$ を重複度 ${a * b} で数えたものです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(3, 6), b = r.int(3, 6), c = r.int(1, a - 1), d = r.int(1, b - 1), v = stdCount([[a, 0], [0, b], [c, d]]);
        return {
          q: [`How many standard monomials does the monomial ideal $(x^{${a}},\\,${monoTeX(c, d)},\\,y^{${b}})$ have?`, `単項式イデアル $(x^{${a}},\\,${monoTeX(c, d)},\\,y^{${b}})$ の標準単項式はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Start from the rectangle cut out by the pure powers and remove the corner region above the middle generator.', '純粋なべきが切り出す長方形から、真ん中の生成元の右上の領域を取り除きます。'],
          sol: [[`The pure powers leave the ${a} by ${b} rectangle of $${a * b}$ monomials.`, `純粋なべきによって ${a} × ${b} の長方形、$${a * b}$ 個の単項式が残ります。`], [`$${monoTeX(c, d)}$ removes those with $i\\ge${c}$ and $j\\ge${d}$, a ${a - c} by ${b - d} block, leaving $${a * b}-${(a - c) * (b - d)}=${v}$.`, `$${monoTeX(c, d)}$ は $i\\ge${c}$ かつ $j\\ge${d}$ のもの、つまり ${a - c} × ${b - d} の区画を取り除くので、$${a * b}-${(a - c) * (b - d)}=${v}$ 個残ります。`]],
        };
      }
      if (form === 1) {
        const p = r.nz(-4, 4), s = r.int(-4, 4), q = r.nz(-4, 4);
        const fT = `x^2${sgn(p)}y${s ? (s < 0 ? s : `+${s}`) : ''}`, gT = `xy${q < 0 ? q : `+${q}`}`;
        const v = `${p}*y^2+(${s})*y-(${q})*x`;
        const ans = `${sgn(p, true)}y^2${s ? `${s < 0 ? '-' : '+'}${Math.abs(s) === 1 ? '' : Math.abs(s)}y` : ''}${q > 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}x`;
        return {
          q: [`In lex order with $x>y$, compute the S-polynomial $S(f,g)=y\\,f-x\\,g$ of $f=${fT}$ and $g=${gT}$.`, `$x>y$ の辞書式順序で、$f=${fT}$ と $g=${gT}$ の S 多項式 $S(f,g)=y\\,f-x\\,g$ を計算してください。`],
          a: { type: 'expr', v, vars: ['x', 'y'], lhs: ['$S(f,g)=$', '$S(f,g)=$'] },
          hint: ['The leading terms $x^2$ and $xy$ have lcm $x^2y$; multiply up to it and subtract.', '先頭項 $x^2$ と $xy$ の lcm は $x^2y$ です。そこまで掛けて引きます。'],
          sol: [[`$y\\,f=x^2y${sgn(p)}y^2${s ? `${s < 0 ? '-' : '+'}${Math.abs(s) === 1 ? '' : Math.abs(s)}y` : ''}$ and $x\\,g=x^2y${q < 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}x$.`, `$y\\,f=x^2y${sgn(p)}y^2${s ? `${s < 0 ? '-' : '+'}${Math.abs(s) === 1 ? '' : Math.abs(s)}y` : ''}$、$x\\,g=x^2y${q < 0 ? '-' : '+'}${Math.abs(q) === 1 ? '' : Math.abs(q)}x$ です。`], [`The $x^2y$ terms cancel: $S(f,g)=${ans}$. Its leading term in lex is $x$, which is not divisible by $x^2$ or $xy$ and joins the basis.`, `$x^2y$ の項が消えて $S(f,g)=${ans}$ です。辞書式での先頭項は $x$ で、$x^2$ でも $xy$ でも割り切れないので、基底に加わります。`]],
        };
      }
      const m1 = [r.int(1, 4), r.int(0, 3)], m2 = [m1[0] - r.int(1, m1[0]), 0];
      m2[1] = m1[1] + (m1[0] - m2[0]) + r.int(-1, 1);
      if (m2[0] + m2[1] === m1[0] + m1[1] && m2[0] === m1[0]) m2[1]++;
      const lexBig = m1[0] > m2[0] || (m1[0] === m2[0] && m1[1] > m2[1]) ? 0 : 1;
      const d1 = m1[0] + m1[1], d2 = m2[0] + m2[1], grBig = d1 !== d2 ? (d1 > d2 ? 0 : 1) : m1[0] > m2[0] ? 0 : 1;
      const ord = r.int(0, 1), sw = r.chance(0.5), mons = sw ? [m2, m1] : [m1, m2], win = (ord === 0 ? lexBig : grBig) ^ (sw ? 1 : 0);
      return {
        q: [`Which monomial is the leading term of $${monoTeX(...mons[0])}+${monoTeX(...mons[1])}$ in ${ord === 0 ? 'lex order with $x>y$' : 'grevlex order'}?`, `${ord === 0 ? '$x>y$ の辞書式順序' : 'grevlex 順序'}で、$${monoTeX(...mons[0])}+${monoTeX(...mons[1])}$ の先頭項はどちらの単項式ですか。`],
        a: { type: 'choice', opts: [[`$${monoTeX(...mons[win])}$`, `$${monoTeX(...mons[win])}$`], [`$${monoTeX(...mons[1 - win])}$`, `$${monoTeX(...mons[1 - win])}$`]], v: 0 },
        hint: [ord === 0 ? 'Lex compares the exponent of $x$ first, and only then the exponent of $y$.' : 'Grevlex compares total degree first; in two variables ties go to the larger power of $x$.', ord === 0 ? '辞書式ではまず $x$ の指数を比べ、等しいときだけ $y$ の指数を比べます。' : 'grevlex ではまず全次数を比べ、2 変数で等しいときは $x$ のべきが大きい方が大きくなります。'],
        sol: [[ord === 0 ? `The $x$-exponents are ${m1[0]} and ${m2[0]}${m1[0] === m2[0] ? `, equal, so the $y$-exponents ${m1[1]} and ${m2[1]} decide` : ''}.` : `The total degrees are ${d1} and ${d2}${d1 === d2 ? `, equal, so the larger power of $x$ wins` : ''}.`, ord === 0 ? `$x$ の指数は ${m1[0]} と ${m2[0]} です${m1[0] === m2[0] ? `。等しいので $y$ の指数 ${m1[1]} と ${m2[1]} で決まります` : ''}。` : `全次数は ${d1} と ${d2} です${d1 === d2 ? '。等しいので $x$ のべきが大きい方が勝ちます' : ''}。`], [`So the leading term is $${monoTeX(...mons[win])}$. Changing the order changes the leading terms, the staircase and the Gröbner basis, but not the number of standard monomials.`, `したがって先頭項は $${monoTeX(...mons[win])}$ です。順序を変えると先頭項、階段、グレブナー基底は変わりますが、標準単項式の個数は変わりません。`]],
        set: { ideal: 0, order: ord },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.int(2, 9), s = r.int(1, 4);
        return {
          q: [`In lex order with $x>y$, the reduced Gröbner basis of $(x^2+y^2-${R},\\ xy-${s})$ contains one polynomial in $y$ alone, monic of degree 4. Find it.`, `$x>y$ の辞書式順序で、$(x^2+y^2-${R},\\ xy-${s})$ の被約グレブナー基底には $y$ だけの多項式が 1 つあり、4 次でモニックです。それを求めてください。`],
          a: { type: 'expr', v: `y^4-${R}*y^2+${s * s}`, vars: ['y'], lhs: ['$g(y)=$', '$g(y)=$'] },
          hint: ['On the variety $x=' + s + '/y$; substitute into the circle and clear denominators.', '多様体上では $x=' + s + '/y$ です。円の式に代入して分母を払います。'],
          sol: [[`$y\\cdot(x^2+y^2-${R})-x\\cdot(xy-${s})=y^3-${R}y+${s}x$, and further reductions eliminate $x$.`, `$y\\cdot(x^2+y^2-${R})-x\\cdot(xy-${s})=y^3-${R}y+${s}x$ で、さらに簡約すると $x$ が消えます。`], [`Equivalently, $x=${s}/y$ gives $${s * s}/y^2+y^2-${R}=0$, so $y^4-${R}y^2+${s * s}\\in I$.`, `同じことですが、$x=${s}/y$ から $${s * s}/y^2+y^2-${R}=0$ なので $y^4-${R}y^2+${s * s}\\in I$ です。`], ['Its roots are the $y$-coordinates of the intersection points: lex order is elimination.', 'その根が交点の $y$ 座標です。辞書式順序は消去そのものです。']],
          ...(R === 4 && s === 1 ? { set: { ideal: 1, order: 0 } } : {}),
        };
      }
      if (form === 1) {
        const s = r.int(1, 4), R = r.pick([2 * s - 1, 2 * s, 2 * s + 1, 2 * s + 3, r.int(1, 12)].filter((x) => x > 0)), disc = R * R - 4 * s * s;
        const v = disc > 0 ? 4 : disc === 0 ? 2 : 0;
        return {
          q: [`How many distinct real points lie on both the circle $x^2+y^2=${R}$ and the hyperbola $xy=${s}$?`, `円 $x^2+y^2=${R}$ と双曲線 $xy=${s}$ の両方にある相異なる実の点はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Use the elimination polynomial $y^4-Ry^2+s^2$ and solve for $y^2$.', '消去多項式 $y^4-Ry^2+s^2$ を使い、$y^2$ について解きます。'],
          sol: [[`$y^2=\\dfrac{${R}\\pm\\sqrt{${R * R}-${4 * s * s}}}{2}$, with discriminant $${disc}$.`, `$y^2=\\dfrac{${R}\\pm\\sqrt{${R * R}-${4 * s * s}}}{2}$ で、判別式は $${disc}$ です。`], [disc > 0 ? 'Both values of $y^2$ are positive (their product is $s^2>0$ and their sum $R>0$), giving four real points.' : disc === 0 ? 'The two values coincide: two real points, each a tangency of multiplicity 2, and the ideal is not radical.' : 'The values of $y^2$ are not real: no real points, although over $\\mathbb C$ there are four.', disc > 0 ? '$y^2$ の 2 つの値はどちらも正（積は $s^2>0$、和は $R>0$）で、実の点は 4 つです。' : disc === 0 ? '2 つの値が一致し、実の点は 2 つで、それぞれ重複度 2 の接点です。イデアルは根基ではありません。' : '$y^2$ の値が実数でないので実の点はありませんが、$\\mathbb C$ 上には 4 つあります。']],
        };
      }
      const n = r.int(1, 6), kind = r.int(0, 2), m = kind === 0 ? n + r.int(1, 3) : kind === 1 ? r.int(0, n) : r.int(0, 8), i = kind === 2 ? 2 : 1;
      const yes = i >= 2 || m <= n;
      return {
        q: [`In the ring $R=k[x,xy,xy^2,\\dots]$, is $${monoTeX(i, m)}$ in the ideal $(x,xy,\\dots,xy^{${n}})R$?`, `環 $R=k[x,xy,xy^2,\\dots]$ で、$${monoTeX(i, m)}$ はイデアル $(x,xy,\\dots,xy^{${n}})R$ に入りますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: yes ? 0 : 1, fixed: true },
        hint: ['Multiply $xy^k$ by a monomial of $R$: either a constant or something already divisible by $x$.', '$xy^k$ に $R$ の単項式を掛けます。定数か、すでに $x$ で割り切れるものです。'],
        sol: [[i >= 2 ? `$${monoTeX(i, m)}=(${monoTeX(i - 1, m)})\\cdot x$ with $${monoTeX(i - 1, m)}\\in R$, so it lies in the ideal.` : `An element $r\\cdot xy^k$ with $r\\in R$ has $x$-degree 1 only if $r$ is a constant, so the monomials of $x$-degree 1 in the ideal are $xy^k$ with $k\\le${n}$.`, i >= 2 ? `$${monoTeX(i, m)}=(${monoTeX(i - 1, m)})\\cdot x$ で $${monoTeX(i - 1, m)}\\in R$ なので、イデアルに入ります。` : `$r\\in R$ との積 $r\\cdot xy^k$ の $x$ についての次数が 1 になるのは $r$ が定数のときだけなので、イデアル内の $x$ について 1 次の単項式は $k\\le${n}$ の $xy^k$ です。`], [i >= 2 ? 'Every ideal in this chain contains all of $x^2k[x,y]$; the chain grows only in the column $x^1$.' : (yes ? `Here $${m}\\le${n}$, so yes.` : `Here $${m}>${n}$, so no: adding generators one at a time never stops, and $R$ is not Noetherian.`), i >= 2 ? 'この鎖のどのイデアルも $x^2k[x,y]$ 全体を含み、鎖が伸びるのは $x^1$ の列だけです。' : (yes ? `ここでは $${m}\\le${n}$ なので、入ります。` : `ここでは $${m}>${n}$ なので入りません。生成元を 1 つずつ加える操作は止まらず、$R$ はネーター環ではありません。`)]],
        set: { ideal: 4, order: 0 },
      };
    },
  ];

  /* ---------------- ca-spec ---------------- */
  const quadType = (ri, p) => splitType(factorModP(RINGS[ri].f, p), 2);
  Q['ca-spec'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(PR.slice(0, 20)), t = quadType(0, p);
        return {
          q: [`What happens to the prime $${p}$ in $\\mathbb Z[i]$?`, `素数 $${p}$ は $\\mathbb Z[i]$ でどうなりますか。`],
          a: { type: 'choice', opts: TYPES, v: t, fixed: true },
          hint: ['Factor $x^2+1$ modulo $p$: does $-1$ have a square root mod $p$?', '$x^2+1$ を $p$ を法として因数分解します。$-1$ は $p$ を法として平方根をもちますか。'],
          sol: [[`$x^2+1\\equiv ${facTeX(factorModP([1, 0, 1], p))}\\pmod{${p}}$.`, `$x^2+1\\equiv ${facTeX(factorModP([1, 0, 1], p))}\\pmod{${p}}$ です。`], [t === 2 ? 'A repeated factor: $2=-i(1+i)^2$ ramifies, the only ramified prime since $\\operatorname{disc}=-4$.' : t === 0 ? `Two distinct linear factors: $${p}\\equiv1\\pmod4$ splits into two primes, conjugate to each other.` : `Irreducible: $${p}\\equiv3\\pmod4$ stays prime, with residue field $\\mathbb F_{${p}^2}$.`, t === 2 ? '重複因子があり、$2=-i(1+i)^2$ は分岐します。$\\operatorname{disc}=-4$ なので分岐する素数はこれだけです。' : t === 0 ? `相異なる 1 次因子が 2 つあり、$${p}\\equiv1\\pmod4$ は互いに共役な 2 つの素イデアルに分解します。` : `既約なので、$${p}\\equiv3\\pmod4$ は素イデアルのままで、剰余体は $\\mathbb F_{${p}^2}$ です。`]],
          set: { ring: 0, p },
        };
      }
      if (form === 1) {
        const ri = r.int(0, 4), p = r.pick(PR.slice(0, 18)), fac = factorModP(RINGS[ri].f, p);
        return {
          q: [`How many prime ideals of $${RINGS[ri].R}\\cong\\mathbb Z[x]/(${RINGS[ri].ftex})$ lie over the prime $${p}$?`, `$${RINGS[ri].R}\\cong\\mathbb Z[x]/(${RINGS[ri].ftex})$ の素イデアルのうち、素数 $${p}$ の上にあるものはいくつありますか。`],
          a: { type: 'int', v: fac.length },
          hint: ['The fiber over $p$ is $\\operatorname{Spec}\\mathbb F_p[x]/(\\bar f)$: count the distinct irreducible factors of $f$ mod $p$.', '$p$ 上のファイバーは $\\operatorname{Spec}\\mathbb F_p[x]/(\\bar f)$ です。$f$ の $p$ を法とする相異なる既約因子を数えます。'],
          sol: [[`Modulo $${p}$: $${RINGS[ri].ftex}\\equiv ${facTeX(fac)}$.`, `$${p}$ を法として $${RINGS[ri].ftex}\\equiv ${facTeX(fac)}$ です。`], [`Each distinct irreducible factor gives one prime $(${p},g(\\alpha))$, so there ${fac.length === 1 ? 'is 1 prime' : `are ${fac.length} primes`} over $${p}$.`, `相異なる既約因子ごとに素イデアル $(${p},g(\\alpha))$ が 1 つあるので、$${p}$ の上の素イデアルは ${fac.length} 個です。`]],
          set: { ring: ri, p },
        };
      }
      const p = r.pick(PR.filter((q) => q % 4 === 3 && q < 60));
      return {
        q: [`The prime $${p}$ is inert in $\\mathbb Z[i]$. How many elements does the residue field $\\mathbb Z[i]/(${p})$ have?`, `素数 $${p}$ は $\\mathbb Z[i]$ で惰性です。剰余体 $\\mathbb Z[i]/(${p})$ の元はいくつありますか。`],
        a: { type: 'int', v: p * p },
        hint: ['$\\mathbb Z[i]/(p)\\cong\\mathbb F_p[x]/(x^2+1)$, and $x^2+1$ is irreducible mod $p$.', '$\\mathbb Z[i]/(p)\\cong\\mathbb F_p[x]/(x^2+1)$ で、$x^2+1$ は $p$ を法として既約です。'],
        sol: [[`$\\mathbb Z[i]/(${p})\\cong\\mathbb F_{${p}}[x]/(x^2+1)$ has the basis $1,x$ over $\\mathbb F_{${p}}$.`, `$\\mathbb Z[i]/(${p})\\cong\\mathbb F_{${p}}[x]/(x^2+1)$ は $\\mathbb F_{${p}}$ 上の基底 $1,x$ をもちます。`], [`So it has $${p}^2=${p * p}$ elements, and it is the field $\\mathbb F_{${p}^2}$ because $x^2+1$ is irreducible: residue degree $f=2$.`, `したがって元は $${p}^2=${p * p}$ 個で、$x^2+1$ が既約なので体 $\\mathbb F_{${p}^2}$ です。剰余次数は $f=2$ です。`]],
        set: { ring: 0, p },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(PR.filter((q) => q % 4 === 1 && q > 5));
        let ab = null; for (let a = 1; a * a < p; a++) { const b = Math.round(Math.sqrt(p - a * a)); if (b > 0 && a * a + b * b === p) { ab = [Math.max(a, b), Math.min(a, b)]; break; } }
        return {
          q: [`$${p}$ splits in $\\mathbb Z[i]$ as $(a+bi)(a-bi)$. Find integers $a>b>0$.`, `$${p}$ は $\\mathbb Z[i]$ で $(a+bi)(a-bi)$ と分解します。$a>b>0$ を満たす整数を求めてください。`],
          a: { type: 'tuple', v: ab, labels: ['$a$', '$b$'] },
          hint: ['$(a+bi)(a-bi)=a^2+b^2$: write $p$ as a sum of two squares.', '$(a+bi)(a-bi)=a^2+b^2$ なので、$p$ を 2 つの平方の和で書きます。'],
          sol: [[`The norm of $a+bi$ is $a^2+b^2$, so we need $a^2+b^2=${p}$; trying $b=1,2,\\dots$ gives $${ab[0]}^2+${ab[1]}^2=${p}$.`, `$a+bi$ のノルムは $a^2+b^2$ なので $a^2+b^2=${p}$ が必要です。$b=1,2,\\dots$ と試すと $${ab[0]}^2+${ab[1]}^2=${p}$ です。`], [`So $${p}=(${ab[0]}+${ab[1]}i)(${ab[0]}-${ab[1]}i)$: the two points over $${p}$ in $\\operatorname{Spec}\\mathbb Z[i]$, swapped by complex conjugation.`, `したがって $${p}=(${ab[0]}+${ab[1]}i)(${ab[0]}-${ab[1]}i)$ で、$\\operatorname{Spec}\\mathbb Z[i]$ の $${p}$ 上の 2 点であり、複素共役で入れ替わります。`]],
          set: { ring: 0, p },
        };
      }
      if (form === 1) {
        const ri = r.pick([0, 1, 2, 3]), Rg = RINGS[ri], ps = PR.filter((q) => q > 3 && q < 80 && quadType(ri, q) === 0), p = r.pick(ps);
        const roots = factorModP(Rg.f, p).map((q) => q.root).sort((a, b) => a - b);
        return {
          q: [`Modulo $${p}$, the polynomial $${Rg.ftex}$ has two roots in $\\{0,1,\\dots,${p - 1}\\}$, giving the primes $(${p},\\,\\alpha-r)$ of $${Rg.R}$ over $${p}$. Find the smaller root $r$.`, `$${p}$ を法として、多項式 $${Rg.ftex}$ は $\\{0,1,\\dots,${p - 1}\\}$ に 2 つの根をもち、$${Rg.R}$ の $${p}$ 上の素イデアル $(${p},\\,\\alpha-r)$ を与えます。小さい方の根 $r$ を求めてください。`],
          a: { type: 'int', v: roots[0] },
          hint: ['Evaluate the polynomial at $0,1,2,\\dots$ modulo $p$; the two roots add up to minus the $x$-coefficient.', '多項式を $p$ を法として $0,1,2,\\dots$ で計算します。2 根の和は $x$ の係数の符号を変えたものです。'],
          sol: [[`Checking residues, $${Rg.ftex}\\equiv0\\pmod{${p}}$ at $x=${roots[0]}$ and $x=${roots[1]}$.`, `剰余を調べると、$x=${roots[0]}$ と $x=${roots[1]}$ で $${Rg.ftex}\\equiv0\\pmod{${p}}$ です。`], [`So $${Rg.ftex}\\equiv(x-${roots[0]})(x-${roots[1]})$ and $r=${roots[0]}$: the point $(${p},\\alpha-${roots[0]})$ of the fiber has residue field $\\mathbb F_{${p}}$, with $\\alpha\\mapsto ${roots[0]}$.`, `したがって $${Rg.ftex}\\equiv(x-${roots[0]})(x-${roots[1]})$ で $r=${roots[0]}$ です。ファイバーの点 $(${p},\\alpha-${roots[0]})$ の剰余体は $\\mathbb F_{${p}}$ で、$\\alpha\\mapsto ${roots[0]}$ です。`]],
          set: { ring: ri, p },
        };
      }
      const ri = r.int(0, 4), p = r.pick(PR.slice(0, 16)), fac = factorModP(RINGS[ri].f, p);
      return {
        q: [`How many prime ideals does the localization $${RINGS[ri].R}_{(${p})}=${RINGS[ri].R}\\otimes\\mathbb Z_{(${p})}$ have?`, `局所化 $${RINGS[ri].R}_{(${p})}=${RINGS[ri].R}\\otimes\\mathbb Z_{(${p})}$ の素イデアルはいくつありますか。`],
        a: { type: 'int', v: fac.length + 1 },
        hint: ['Primes of the localization are the primes of $R$ lying over $(0)$ or over $(p)$.', '局所化の素イデアルは、$(0)$ または $(p)$ の上にある $R$ の素イデアルです。'],
        sol: [[`Over $(0)$ there is one prime, $(0)$ itself, since $${RINGS[ri].ftex}$ is irreducible over $\\mathbb Q$.`, `$${RINGS[ri].ftex}$ は $\\mathbb Q$ 上既約なので、$(0)$ の上の素イデアルは $(0)$ 自身の 1 つです。`], [`Over $(${p})$: $${RINGS[ri].ftex}\\equiv ${facTeX(fac)}$ gives ${fac.length}. In total $1+${fac.length}=${fac.length + 1}$; every other prime number has become a unit.`, `$(${p})$ の上には $${RINGS[ri].ftex}\\equiv ${facTeX(fac)}$ から ${fac.length} 個あります。合計 $1+${fac.length}=${fac.length + 1}$ 個で、ほかの素数はすべて単元になっています。`]],
        set: { ring: ri, p },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([-1, -2, -5, -6, -7, -10, -13, -14, 2, 3, 6, 7, 10, 11, 14, 15, 19, 21, 22, 30]);
        const disc = d % 4 === 1 || d % 4 === -3 ? d : 4 * d, rp = primeFactors(disc), mono = d % 4 === 1 || d % 4 === -3;
        return {
          q: [`How many prime numbers ramify in $\\mathbb Z[\\sqrt{${d}}]=\\mathbb Z[x]/(x^2${d < 0 ? '+' : '-'}${Math.abs(d)})$?`, `$\\mathbb Z[\\sqrt{${d}}]=\\mathbb Z[x]/(x^2${d < 0 ? '+' : '-'}${Math.abs(d)})$ で分岐する素数はいくつありますか。`],
          a: { type: 'int', v: primeFactors(4 * d).length },
          hint: ['$x^2-d$ has a repeated root mod $p$ exactly when $p$ divides its discriminant $4d$.', '$x^2-d$ が $p$ を法として重根をもつのは、$p$ が判別式 $4d$ を割るときちょうどです。'],
          sol: [[`The discriminant of $x^2${d < 0 ? '+' : '-'}${Math.abs(d)}$ is $4\\cdot(${d})=${4 * d}$, and $x^2-d\\equiv(x-r)^2$ mod $p$ exactly when $p\\mid ${4 * d}$.`, `$x^2${d < 0 ? '+' : '-'}${Math.abs(d)}$ の判別式は $4\\cdot(${d})=${4 * d}$ で、$p$ を法として $x^2-d\\equiv(x-r)^2$ となるのは $p\\mid ${4 * d}$ のときちょうどです。`], [`So the ramified primes are $${primeFactors(4 * d).join(',\\ ')}$, ${primeFactors(4 * d).length} of them${mono ? `. (Since $${d}\\equiv1\\pmod4$, the full ring of integers $\\mathbb Z[\\frac{1+\\sqrt{${d}}}{2}]$ has discriminant $${disc}$, and there $2$ does not ramify: $${rp.join(',\\ ')}$.)` : '.'}`, `したがって分岐する素数は $${primeFactors(4 * d).join(',\\ ')}$ の ${primeFactors(4 * d).length} 個です${mono ? `。（$${d}\\equiv1\\pmod4$ なので、整数環全体 $\\mathbb Z[\\frac{1+\\sqrt{${d}}}{2}]$ の判別式は $${disc}$ で、そこでは $2$ は分岐しません。分岐するのは $${rp.join(',\\ ')}$ です。）` : '。'}`]],
          ...(d === -1 ? { set: { ring: 0, p: 2 } } : d === 2 ? { set: { ring: 2, p: 2 } } : d === -5 ? { set: { ring: 3, p: 5 } } : {}),
        };
      }
      if (form === 1) {
        const which = r.int(0, 3), D = [[1, 6, 'into three primes of degree 1', '次数 1 の 3 つの素イデアルに分解する'], [1, 2, 'into a prime of degree 1 and one of degree 2', '次数 1 と次数 2 の素イデアルに分解する'], [1, 3, 'not at all (inert)', 'まったく分解しない（惰性）'], [1, 2, 'in $\\mathbb Z[i]$ into two primes', '$\\mathbb Z[i]$ で 2 つの素イデアルに分解する']][which];
        const isCubic = which < 3;
        return {
          q: [isCubic ? `By Chebotarev's density theorem, what proportion of all primes $p$ split in $\\mathbb Z[\\sqrt[3]2]$ ${D[2]}?` : `By Chebotarev's density theorem, what proportion of all primes split ${D[2]}?`, isCubic ? `チェボタレフの密度定理によると、すべての素数 $p$ のうち $\\mathbb Z[\\sqrt[3]2]$ で${D[3]}ものの割合はいくつですか。` : `チェボタレフの密度定理によると、すべての素数のうち${D[3]}ものの割合はいくつですか。`],
          a: { type: 'num', v: D[0] / D[1], tol: 0.001, show: `\\tfrac{${D[0]}}{${D[1]}}` },
          hint: [isCubic ? 'The splitting field of $x^3-2$ has Galois group $S_3$; count the permutations of each cycle type.' : 'The Galois group has order 2; the identity gives the split primes.', isCubic ? '$x^3-2$ の分解体のガロア群は $S_3$ です。各巡回型の置換を数えます。' : 'ガロア群の位数は 2 で、恒等元が分解する素数に対応します。'],
          sol: [[isCubic ? 'The Frobenius of an unramified $p$ is a permutation of the three roots, and its cycle type is the degree pattern of the factors of $x^3-2$ mod $p$.' : 'The Frobenius of an unramified $p$ is the identity exactly when $p$ splits.', isCubic ? '分岐しない $p$ のフロベニウスは 3 つの根の置換で、その巡回型が $x^3-2$ の $p$ を法とする因子の次数の型です。' : '分岐しない $p$ のフロベニウスが恒等元になるのは、$p$ が分解するときちょうどです。'], [isCubic ? `In $S_3$: 1 identity (three linear factors), 3 transpositions (linear times quadratic), 2 three-cycles (irreducible). So the proportion is $\\tfrac{${which === 0 ? 1 : which === 1 ? 3 : 2}}{6}=\\tfrac{${D[0]}}{${D[1]}}$.` : 'Each element of the group of order 2 gets density $\\tfrac12$, so half of all primes split.', isCubic ? `$S_3$ には恒等元 1 個（1 次因子 3 つ）、互換 3 個（1 次と 2 次）、3 巡回置換 2 個（既約）があります。したがって割合は $\\tfrac{${which === 0 ? 1 : which === 1 ? 3 : 2}}{6}=\\tfrac{${D[0]}}{${D[1]}}$ です。` : '位数 2 の群の各元が密度 $\\tfrac12$ をもつので、素数の半分が分解します。']],
          set: { ring: isCubic ? 4 : 0, p: isCubic ? 31 : 5 },
        };
      }
      const p = r.pick(PR.filter((q) => q > 3)), fac = factorModP([-2, 0, 0, 1], p), lin = fac.filter((q) => q.deg === 1).length;
      return {
        q: [`How many points of $\\operatorname{Spec}\\mathbb Z[\\sqrt[3]2]$ lie over $p=${p}$?`, `$\\operatorname{Spec}\\mathbb Z[\\sqrt[3]2]$ の点のうち、$p=${p}$ の上にあるものはいくつありますか。`],
        a: { type: 'int', v: fac.length },
        hint: [p % 3 === 2 ? 'When $3\\nmid p-1$, cubing is a bijection of $\\mathbb F_p$, so $2$ has exactly one cube root.' : 'When $p\\equiv1\\pmod3$, $2$ has either three cube roots mod $p$ or none.', p % 3 === 2 ? '$3\\nmid p-1$ のとき、3 乗は $\\mathbb F_p$ の全単射なので、$2$ の 3 乗根はちょうど 1 つです。' : '$p\\equiv1\\pmod3$ のとき、$2$ の $p$ を法とする 3 乗根は 3 つあるか、1 つもないかです。'],
        sol: [[`$${p}\\equiv${p % 3}\\pmod 3$, and $x^3-2\\equiv ${facTeX(fac)}\\pmod{${p}}$, with ${lin} linear factor${lin === 1 ? '' : 's'}.`, `$${p}\\equiv${p % 3}\\pmod 3$ で、$x^3-2\\equiv ${facTeX(fac)}\\pmod{${p}}$ です。1 次因子は ${lin} 個です。`], [`So the fiber over $${p}$ has ${fac.length} point${fac.length === 1 ? '' : 's'}, with residue fields ${fac.map((q) => (q.deg === 1 ? `$\\mathbb F_{${p}}$` : `$\\mathbb F_{${p}^{${q.deg}}}$`)).join(', ')}, and $\\sum e_if_i=3$.`, `したがって $${p}$ 上のファイバーは ${fac.length} 点からなり、剰余体は ${fac.map((q) => (q.deg === 1 ? `$\\mathbb F_{${p}}$` : `$\\mathbb F_{${p}^{${q.deg}}}$`)).join('、')} で、$\\sum e_if_i=3$ です。`]],
        set: { ring: 4, p },
      };
    },
  ];
})();
