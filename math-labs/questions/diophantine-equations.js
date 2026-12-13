'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const tripleMN = (m, n) => { const a = n * n - m * m, b = 2 * m * n, c = n * n + m * m, g = gcd(gcd(a, b), c) || 1; return [a / g, b / g, c / g]; };
  const BERG = { A: [[1, -2, 2], [2, -1, 2], [2, -2, 3]], B: [[1, 2, 2], [2, 1, 2], [2, 2, 3]], C: [[-1, 2, 2], [-2, 1, 2], [-2, 2, 3]] };
  const mul3 = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const parentOf = ([a, b, c]) => [Math.abs(a + 2 * b - 2 * c), Math.abs(2 * a + b - 2 * c), 3 * c - 2 * a - 2 * b];
  const letterOf = ([a, b, c]) => { const x = a + 2 * b - 2 * c, y = 2 * a + b - 2 * c; return x > 0 && y < 0 ? 'A' : x > 0 && y > 0 ? 'B' : 'C'; };
  const fromWord = (w) => { let v = [3, 4, 5]; for (const L of w) v = mul3(BERG[L], v); return v; };
  const randWord = (r, len) => Array.from({ length: len }, () => r.pick(['A', 'B', 'C'])).join('');
  const countPrim = (N) => { let k = 0; const st = [[3, 4, 5]]; while (st.length) { const v = st.pop(); if (v[2] > N) continue; k++; for (const L of 'ABC') st.push(mul3(BERG[L], v)); } return k; };
  const tt = (v) => `(${v[0]},\\,${v[1]},\\,${v[2]})`;
  const fr = (p, q) => { const g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\tfrac{${Math.abs(p)}}{${q}}`; };
  // control values that put a primitive triple (a odd or even) on the circle figure: slope t = b/(a + c)
  const setTriple = (v) => { const [a, b, c] = v, g = gcd(b, a + c), m = b / g, n = (a + c) / g; return m >= 1 && n >= 1 && m <= 12 && n <= 12 ? { set: { m, n } } : {}; };

  const DS = [2, 3, 7, 13, 19, 29];
  const isSq = (d) => { const s = Math.round(Math.sqrt(d)); return s * s === d; };
  const cfSqrt = (d) => { const a0 = Math.floor(Math.sqrt(d)); let m = 0, q = 1, a = a0; const per = []; do { m = a * q - m; q = (d - m * m) / q; a = Math.floor((a0 + m) / q); per.push(a); } while (a !== 2 * a0 && per.length < 200); return { a0, per }; };
  const convs = (d, n) => { const { a0, per } = cfSqrt(d); let p0 = 1, q0 = 0, p1 = a0, q1 = 1; const out = [[p1, q1]]; for (let k = 1; k < n; k++) { const a = per[(k - 1) % per.length]; [p0, p1] = [p1, a * p1 + p0]; [q0, q1] = [q1, a * q1 + q0]; out.push([p1, q1]); } return out; };
  const pell = (d) => { const { per } = cfSqrt(d), r = per.length, c = convs(d, 2 * r), k = r % 2 ? 2 * r - 1 : r - 1; return { x: c[k][0], y: c[k][1], r, neg: r % 2 ? c[r - 1] : null }; };
  const nonSq = (lo, hi) => { const out = []; for (let d = lo; d <= hi; d++) if (!isSq(d)) out.push(d); return out; };
  const setD = (d, extra = {}) => (DS.includes(d) ? { set: { d: DS.indexOf(d), ...extra } } : {});
  const cfTeX = (d) => { const { a0, per } = cfSqrt(d); return `[${a0};\\,\\overline{${per.join(',')}}]`; };

  // the Markov tree in the same order as the experiment (breadth first, depth 6)
  const sortT = (t) => t.slice().sort((a, b) => a - b);
  const jumpAt = (t, j) => { const o = [0, 1, 2].filter((i) => i !== j), u = t.slice(); u[j] = 3 * t[o[0]] * t[o[1]] - t[j]; return sortT(u); };
  const TREE = (() => {
    const nodes = [{ t: [1, 1, 1], depth: 0, parent: -1 }];
    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i]; if (nd.depth >= 6) continue;
      const kids = nd.depth === 0 ? [[1, 1, 2]] : nd.depth === 1 ? [[1, 2, 5]] : [jumpAt(nd.t, 1), jumpAt(nd.t, 0)];
      for (const t of kids) nodes.push({ t, depth: nd.depth + 1, parent: i });
    }
    return nodes;
  })();
  const nodeOf = (t) => TREE.findIndex((nd) => nd.t.join() === sortT(t).join());
  const setNode = (t, jump) => { const i = nodeOf(t); return i >= 0 ? { set: { node: i, jump } } : {}; };
  const pickNode = (r, lo, hi) => r.pick(TREE.filter((nd) => nd.depth >= lo && nd.depth <= hi));
  const mt = (t) => `(${t[0]},\\,${t[1]},\\,${t[2]})`;
  const JN = ['largest', 'middle', 'smallest'], JNja = ['最大の', '中央の', '最小の'];

  /* ---------------- dio-circle ---------------- */
  const coprimePair = (r, maxN = 9) => { let m, n; do { n = r.int(2, maxN); m = r.int(1, n - 1); } while (gcd(m, n) !== 1); return [m, n]; };
  Q['dio-circle'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [m, n] = coprimePair(r), [a, b, c] = tripleMN(m, n), N2 = n * n + m * m;
        return {
          q: [`The line through $(-1,0)$ with slope $t=${fr(m, n)}$ meets the unit circle $x^2+y^2=1$ at a second point $P$. Find $P$ (exact fractions or decimals to three places).`, `$(-1,0)$ を通る傾き $t=${fr(m, n)}$ の直線は、単位円 $x^2+y^2=1$ ともう一点 $P$ で交わります。$P$ を求めてください（既約分数か、小数第 3 位までの小数で答えます）。`],
          a: { type: 'tuple', v: [a / c, b / c], labels: ['$x$', '$y$'], tol: 0.0015 },
          hint: ['Use $P(t)=\\left(\\frac{1-t^2}{1+t^2},\\ \\frac{2t}{1+t^2}\\right)$, or multiply top and bottom by $n^2$.', '$P(t)=\\left(\\frac{1-t^2}{1+t^2},\\ \\frac{2t}{1+t^2}\\right)$ を使うか、分子と分母に $n^2$ を掛けます。'],
          sol: [[`With $t=m/n$, multiplying by $n^2$ gives $P=\\left(\\frac{n^2-m^2}{n^2+m^2},\\ \\frac{2mn}{n^2+m^2}\\right)=\\left(\\frac{${n * n - m * m}}{${N2}},\\ \\frac{${2 * m * n}}{${N2}}\\right)$.`, `$t=m/n$ として $n^2$ を掛けると $P=\\left(\\frac{n^2-m^2}{n^2+m^2},\\ \\frac{2mn}{n^2+m^2}\\right)=\\left(\\frac{${n * n - m * m}}{${N2}},\\ \\frac{${2 * m * n}}{${N2}}\\right)$ です。`], [`In lowest terms $P=\\left(${fr(a, c)},\\ ${fr(b, c)}\\right)$, which is the triple $${tt([a, b, c])}$ divided by its hypotenuse.`, `既約にすると $P=\\left(${fr(a, c)},\\ ${fr(b, c)}\\right)$ で、これは 3 数 $${tt([a, b, c])}$ を斜辺で割ったものです。`]],
          set: { m, n },
        };
      }
      if (form === 1) {
        const v = fromWord(randWord(r, r.int(0, 2))), sw = r.chance(0.4), [a, b, c] = sw ? [v[1], v[0], v[2]] : v, g = gcd(b, a + c);
        return {
          q: [`The Pythagorean triple $${tt([a, b, c])}$ gives the point $\\left(${fr(a, c)},\\ ${fr(b, c)}\\right)$ on the unit circle. What is the slope $t$ of the line from $(-1,0)$ to this point?`, `ピタゴラス数 $${tt([a, b, c])}$ は単位円上の点 $\\left(${fr(a, c)},\\ ${fr(b, c)}\\right)$ を与えます。$(-1,0)$ からこの点への直線の傾き $t$ はいくつですか。`],
          a: { type: 'num', v: b / (a + c), show: fr(b, a + c) },
          hint: ['Slope is rise over run from $(-1,0)$: $t=\\frac{y}{x+1}$.', '傾きは $(-1,0)$ からの縦の変化を横の変化で割ったもの、$t=\\frac{y}{x+1}$ です。'],
          sol: [[`$t=\\frac{y}{x+1}=\\frac{${b}/${c}}{${a}/${c}+1}=\\frac{${b}}{${a + c}}$.`, `$t=\\frac{y}{x+1}=\\frac{${b}/${c}}{${a}/${c}+1}=\\frac{${b}}{${a + c}}$ です。`], [`So $t=${fr(b, a + c)}$: a rational point gives a rational slope, which is why the chord method finds every rational point.`, `よって $t=${fr(b, a + c)}$ です。有理点は有理数の傾きを与えるので、弦の方法ですべての有理点が見つかります。`]],
          ...(g ? setTriple([a, b, c]) : {}),
        };
      }
      const v = fromWord(randWord(r, r.int(0, 2))), k = r.int(1, 3), [a, b, c] = v.map((x) => x * k);
      return {
        q: [`A right triangle has legs $${a}$ and $${b}$. How long is the hypotenuse?`, `直角三角形の 2 辺（直角をはさむ辺）の長さが $${a}$ と $${b}$ です。斜辺の長さはいくつですか。`],
        a: { type: 'int', v: c },
        hint: ['Compute $a^2+b^2$ and take the square root.', '$a^2+b^2$ を計算して平方根をとります。'],
        sol: [[`$${a}^2+${b}^2=${a * a}+${b * b}=${c * c}=${c}^2$.`, `$${a}^2+${b}^2=${a * a}+${b * b}=${c * c}=${c}^2$ です。`], [`The hypotenuse is ${c}${k > 1 ? `, and the triple is ${k} times the primitive triple $${tt(v)}$` : ''}.`, `斜辺は ${c} です${k > 1 ? `。この 3 数は原始ピタゴラス数 $${tt(v)}$ の ${k} 倍です` : ''}。`]],
        ...setTriple(v),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let m, n; do { n = r.int(2, 12); m = r.int(1, n - 1); } while (gcd(m, n) !== 1);
        const raw = [n * n - m * m, 2 * m * n, n * n + m * m], [a, b, c] = tripleMN(m, n), odd = m % 2 === 1 && n % 2 === 1;
        return {
          q: [`The slope $t=${fr(m, n)}$ gives the triple $(n^2-m^2,\\,2mn,\\,n^2+m^2)$. What is the hypotenuse $c$ of the corresponding primitive triple?`, `傾き $t=${fr(m, n)}$ から 3 数 $(n^2-m^2,\\,2mn,\\,n^2+m^2)$ が得られます。対応する原始ピタゴラス数の斜辺 $c$ はいくつですか。`],
          a: { type: 'int', v: c },
          hint: ['Compute the triple, then divide by the greatest common divisor of its entries. It is 2 when $m$ and $n$ are both odd.', '3 数を計算して、成分の最大公約数で割ります。$m$ と $n$ がともに奇数なら 2 です。'],
          sol: [[`$(n^2-m^2,\\,2mn,\\,n^2+m^2)=${tt(raw)}$.`, `$(n^2-m^2,\\,2mn,\\,n^2+m^2)=${tt(raw)}$ です。`], odd ? [`Both $m=${m}$ and $n=${n}$ are odd, so every entry is even; halving gives $${tt([a, b, c])}$.`, `$m=${m}$ と $n=${n}$ はともに奇数なので、どの成分も偶数です。2 で割ると $${tt([a, b, c])}$ になります。`] : [`Here $m$ and $n$ are coprime with opposite parity, so the triple is already primitive.`, `ここでは $m$ と $n$ は互いに素で偶奇が異なるので、この 3 数はすでに原始的です。`], [`The primitive hypotenuse is $c=${c}$.`, `原始ピタゴラス数の斜辺は $c=${c}$ です。`]],
          set: { m, n },
        };
      }
      if (form === 1) {
        const w = randWord(r, r.int(1, 3)), v = fromWord(w), p = parentOf(v);
        return {
          q: [`Find the parent of the primitive triple $${tt(v)}$ in the Berggren tree, using $(a,b,c)\\mapsto(|a+2b-2c|,\\,|2a+b-2c|,\\,3c-2a-2b)$.`, `原始ピタゴラス数 $${tt(v)}$ のベルグレンの木での親を、$(a,b,c)\\mapsto(|a+2b-2c|,\\,|2a+b-2c|,\\,3c-2a-2b)$ を使って求めてください。`],
          a: { type: 'tuple', v: p, labels: ['$a$', '$b$', '$c$'] },
          hint: ['Substitute the three numbers into each coordinate of the map.', '3 つの数を写像の各座標に代入します。'],
          sol: [[`$a+2b-2c=${v[0] + 2 * v[1] - 2 * v[2]}$, $2a+b-2c=${2 * v[0] + v[1] - 2 * v[2]}$, $3c-2a-2b=${p[2]}$.`, `$a+2b-2c=${v[0] + 2 * v[1] - 2 * v[2]}$、$2a+b-2c=${2 * v[0] + v[1] - 2 * v[2]}$、$3c-2a-2b=${p[2]}$ です。`], [`The parent is $${tt(p)}$, and the hypotenuse fell from ${v[2]} to ${p[2]}: one step of the descent to $(3,4,5)$.`, `親は $${tt(p)}$ で、斜辺は ${v[2]} から ${p[2]} に減りました。$(3,4,5)$ への降下の 1 段です。`]],
          ...setTriple(v),
        };
      }
      const v = fromWord(randWord(r, r.int(0, 2))), L = r.pick(['A', 'B', 'C']), u = mul3(BERG[L], v), Mx = BERG[L];
      const row = Mx[2];
      return {
        q: [`Apply the Berggren matrix $${L}$, whose last row is $(${row.join(',\\,')})$, to $${tt(v)}$. What is the hypotenuse of the child triple?`, `最後の行が $(${row.join(',\\,')})$ であるベルグレン行列 $${L}$ を $${tt(v)}$ に施します。子の 3 数の斜辺はいくつですか。`],
        a: { type: 'int', v: u[2] },
        hint: ['The new hypotenuse is the last row of the matrix times the column $(a,b,c)$.', '新しい斜辺は、行列の最後の行と列ベクトル $(a,b,c)$ の積です。'],
        sol: [[`$${row[0]}\\cdot${v[0]}${row[1] < 0 ? '-' : '+'}${Math.abs(row[1])}\\cdot${v[1]}+3\\cdot${v[2]}=${u[2]}$.`, `$${row[0]}\\cdot${v[0]}${row[1] < 0 ? '-' : '+'}${Math.abs(row[1])}\\cdot${v[1]}+3\\cdot${v[2]}=${u[2]}$ です。`], [`The full child is $${tt(u)}$; indeed $${u[0]}^2+${u[1]}^2=${u[2]}^2$, because the matrix preserves $a^2+b^2-c^2$.`, `子全体は $${tt(u)}$ で、実際 $${u[0]}^2+${u[1]}^2=${u[2]}^2$ です。行列が $a^2+b^2-c^2$ を保つからです。`]],
        ...setTriple(u),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 3);
        const forms = [
          ['x', '(1-t^2)/(1+t^2)', 'the $x$-coordinate', '$x$ 座標', '\\frac{1-t^2}{1+t^2}'],
          ['y', '2t/(1+t^2)', 'the $y$-coordinate', '$y$ 座標', '\\frac{2t}{1+t^2}'],
          ['y/x', '2t/(1-t^2)', 'the ratio $y/x$ (the tangent of the angle of $P$)', '比 $y/x$（$P$ の角度の正接）', '\\frac{2t}{1-t^2}'],
          ['1-x', '2t^2/(1+t^2)', 'the distance $1-x$ from $P$ to the line $x=1$', '$P$ から直線 $x=1$ までの距離 $1-x$', '\\frac{2t^2}{1+t^2}'],
        ][which];
        return {
          q: [`The line $y=t(x+1)$ meets $x^2+y^2=1$ at $(-1,0)$ and at a second point $P$. Express ${forms[2]} of $P$ as a function of $t$.`, `直線 $y=t(x+1)$ は $x^2+y^2=1$ と $(-1,0)$ ともう一点 $P$ で交わります。$P$ の${forms[3]}を $t$ の式で表してください。`],
          a: { type: 'expr', v: forms[1], vars: ['t'], dom: which === 2 ? { t: [0.1, 0.8] } : undefined },
          hint: ['Substitute $y=t(x+1)$; the quadratic in $x$ has the known root $x=-1$, and the product of the roots is the constant term.', '$y=t(x+1)$ を代入します。$x$ の 2 次式は既知の根 $x=-1$ をもち、根の積は定数項に等しくなります。'],
          sol: [['Substituting gives $(1+t^2)x^2+2t^2x+t^2-1=0$.', '代入すると $(1+t^2)x^2+2t^2x+t^2-1=0$ になります。'], ['The roots multiply to $\\frac{t^2-1}{1+t^2}$ and one of them is $-1$, so $x=\\frac{1-t^2}{1+t^2}$ and $y=t(x+1)=\\frac{2t}{1+t^2}$.', '根の積は $\\frac{t^2-1}{1+t^2}$ で、一方が $-1$ なので $x=\\frac{1-t^2}{1+t^2}$、$y=t(x+1)=\\frac{2t}{1+t^2}$ です。'], [`Hence the requested quantity is $${forms[4]}$: a rational function of $t$, so rational $t$ gives a rational point.`, `よって求める量は $${forms[4]}$ です。$t$ の有理関数なので、有理数の $t$ からは有理点が得られます。`]],
        };
      }
      if (form === 1) {
        const w = randWord(r, r.int(2, 3)), v = fromWord(w);
        const rev = [...w].reverse().join(''), alt = w.replace(/A/g, 'x').replace(/C/g, 'A').replace(/x/g, 'C');
        const swapFirst = ['A', 'B', 'C'].filter((L) => L !== w[0]).map((L) => L + w.slice(1));
        const opts = [...new Set([w, rev, alt, w.slice(1) + w[0], ...swapFirst])].slice(0, 4);
        return {
          q: [`Starting from $(3,4,5)$, which sequence of Berggren matrices (applied left to right) produces $${tt(v)}$? Descend first, reading the branch from the signs of $a+2b-2c$ and $2a+b-2c$: $(+,-)$ is $A$, $(+,+)$ is $B$, $(-,+)$ is $C$.`, `$(3,4,5)$ から出発して、ベルグレン行列をどの順に（左から右へ）施すと $${tt(v)}$ になりますか。まず降下し、$a+2b-2c$ と $2a+b-2c$ の符号から枝を読みます。$(+,-)$ なら $A$、$(+,+)$ なら $B$、$(-,+)$ なら $C$ です。`],
          a: { type: 'choice', opts: opts.map((s) => [`$${s.split('').join('\\,')}$`, `$${s.split('').join('\\,')}$`]), v: 0 },
          hint: ['Walk down to the root, writing the letter at each step; the address is that list read backwards.', '根まで降りながら各段の文字を書き、それを逆順に読んだものが番地です。'],
          sol: (() => { const steps = []; let u = v; const ls = []; while (u[2] > 5) { ls.push(letterOf(u)); const p = parentOf(u); steps.push(`$${tt(u)}\\to${tt(p)}$ (${letterOf(u)})`); u = p; } return [[`Descending: ${steps.join(', ')}.`, `降下：${steps.join('、')}。`], [`The letters met on the way down are ${ls.join(', ')}; read from the root up, the address is $${w.split('').join('\\,')}$. The tree has exactly one path to each primitive triple.`, `降りる途中の文字は ${ls.join('、')} で、根から読むと番地は $${w.split('').join('\\,')}$ です。木には各原始ピタゴラス数へちょうど 1 本の道があります。`]]; })(),
          ...setTriple(v),
        };
      }
      const N = r.pick([30, 40, 50, 65, 85, 100, 130]), k = countPrim(N);
      return {
        q: [`How many primitive Pythagorean triples $(a,b,c)$ with $a$ odd have hypotenuse $c\\le ${N}$?`, `$a$ が奇数の原始ピタゴラス数 $(a,b,c)$ で、斜辺が $c\\le ${N}$ のものはいくつありますか。`],
        a: { type: 'int', v: k },
        hint: ['Count coprime pairs $n>m\\ge1$ of opposite parity with $n^2+m^2\\le N$; each gives exactly one primitive triple.', '偶奇の異なる互いに素な組 $n>m\\ge1$ で $n^2+m^2\\le N$ となるものを数えます。どの組もちょうど 1 つの原始ピタゴラス数を与えます。'],
        sol: [[`Primitive triples with $a$ odd are exactly $(n^2-m^2,\\,2mn,\\,n^2+m^2)$ for coprime $n>m$ of opposite parity, so $c=n^2+m^2$.`, `$a$ が奇数の原始ピタゴラス数は、偶奇の異なる互いに素な $n>m$ に対する $(n^2-m^2,\\,2mn,\\,n^2+m^2)$ でちょうど尽くされ、$c=n^2+m^2$ です。`], [`Counting those pairs with $n^2+m^2\\le ${N}$ gives ${k}. For large $N$ the count grows like $N/(2\\pi)\\approx ${(N / (2 * Math.PI)).toFixed(1)}$.`, `$n^2+m^2\\le ${N}$ となる組を数えると ${k} 個です。$N$ が大きいとき、個数は $N/(2\\pi)\\approx ${(N / (2 * Math.PI)).toFixed(1)}$ のように増えます。`]],
      };
    },
  ];

  /* ---------------- dio-pell ---------------- */
  const SMALL = nonSq(2, 50).filter((d) => pell(d).x <= 200);
  Q['dio-pell'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick(nonSq(2, 30)), cv = convs(d, 6), k = r.int(0, 5), [p, q] = cv[k], N = p * p - d * q * q;
        return {
          q: [`Compute the norm $N(p+q\\sqrt{${d}})=p^2-${d}q^2$ of $${p}+${q}\\sqrt{${d}}$.`, `$${p}+${q}\\sqrt{${d}}$ のノルム $N(p+q\\sqrt{${d}})=p^2-${d}q^2$ を計算してください。`],
          a: { type: 'int', v: N },
          hint: ['Square $p$, then subtract $d$ times the square of $q$.', '$p$ を 2 乗し、$q$ の 2 乗の $d$ 倍を引きます。'],
          sol: [[`$${p}^2-${d}\\cdot${q}^2=${p * p}-${d * q * q}=${N}$.`, `$${p}^2-${d}\\cdot${q}^2=${p * p}-${d * q * q}=${N}$ です。`], [N === 1 ? `Norm 1: $(${p},${q})$ solves Pell's equation $x^2-${d}y^2=1$.` : `The norm is small because $${p}/${q}$ is a convergent of $\\sqrt{${d}}$, a very good approximation.`, N === 1 ? `ノルムは 1 で、$(${p},${q})$ はペル方程式 $x^2-${d}y^2=1$ の解です。` : `$${p}/${q}$ は $\\sqrt{${d}}$ の近似分数でとても良い近似なので、ノルムが小さくなります。`]],
          ...setD(d, { k: Math.min(k, 19) }),
        };
      }
      if (form === 1) {
        const d = r.pick(nonSq(2, 99)), a0 = Math.floor(Math.sqrt(d));
        return {
          q: [`What is the first partial quotient $a_0$ of the continued fraction of $\\sqrt{${d}}$?`, `$\\sqrt{${d}}$ の連分数の最初の部分商 $a_0$ はいくつですか。`],
          a: { type: 'int', v: a0 },
          hint: ['$a_0=\\lfloor\\sqrt d\\rfloor$, the largest integer whose square is at most $d$.', '$a_0=\\lfloor\\sqrt d\\rfloor$、つまり 2 乗が $d$ 以下になる最大の整数です。'],
          sol: [[`$${a0}^2=${a0 * a0}\\le ${d}<${(a0 + 1) ** 2}=${a0 + 1}^2$.`, `$${a0}^2=${a0 * a0}\\le ${d}<${(a0 + 1) ** 2}=${a0 + 1}^2$ です。`], [`So $a_0=${a0}$, and the period of $\\sqrt{${d}}=${cfTeX(d)}$ ends with $2a_0=${2 * a0}$.`, `よって $a_0=${a0}$ で、$\\sqrt{${d}}=${cfTeX(d)}$ の周期は $2a_0=${2 * a0}$ で終わります。`]],
          ...setD(d),
        };
      }
      const d = r.pick(nonSq(2, 40)), { per } = cfSqrt(d);
      return {
        q: [`$\\sqrt{${d}}=${cfTeX(d)}$. What is the length $r$ of the period?`, `$\\sqrt{${d}}=${cfTeX(d)}$ です。周期の長さ $r$ はいくつですか。`],
        a: { type: 'int', v: per.length },
        hint: ['Count the partial quotients under the bar.', '上線の下にある部分商を数えます。'],
        sol: [[`The bar covers ${per.join(', ')}: ${per.length} terms.`, `上線の下は ${per.join(', ')} の ${per.length} 項です。`], [`The period is ${per.length % 2 ? 'odd, so $x^2-' + d + 'y^2=-1$ has a solution' : 'even, so $x^2-' + d + 'y^2=-1$ has no solution'}.`, `周期は${per.length % 2 ? '奇数なので、$x^2-' + d + 'y^2=-1$ には解があります' : '偶数なので、$x^2-' + d + 'y^2=-1$ には解がありません'}。`]],
        ...setD(d),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick(SMALL), { x, y } = pell(d), x2 = x * x + d * y * y, y2 = 2 * x * y;
        return {
          q: [`The smallest solution of $x^2-${d}y^2=1$ is $(${x},${y})$. Find the next one, from $(x+y\\sqrt{${d}})^2$.`, `$x^2-${d}y^2=1$ の最小の解は $(${x},${y})$ です。$(x+y\\sqrt{${d}})^2$ から次の解を求めてください。`],
          a: { type: 'tuple', v: [x2, y2], labels: ['$x_2$', '$y_2$'] },
          hint: ['$(x+y\\sqrt d)^2=(x^2+dy^2)+2xy\\sqrt d$.', '$(x+y\\sqrt d)^2=(x^2+dy^2)+2xy\\sqrt d$ です。'],
          sol: [[`$(${x}+${y}\\sqrt{${d}})^2=${x * x}+${d * y * y}+${y2}\\sqrt{${d}}=${x2}+${y2}\\sqrt{${d}}$.`, `$(${x}+${y}\\sqrt{${d}})^2=${x * x}+${d * y * y}+${y2}\\sqrt{${d}}=${x2}+${y2}\\sqrt{${d}}$ です。`], [`Norms multiply, so $${x2}^2-${d}\\cdot${y2}^2=1^2=1$: squaring the unit gives the next solution, one more step of $\\log\\varepsilon$ along the hyperbola.`, `ノルムは掛け算で保たれるので、$${x2}^2-${d}\\cdot${y2}^2=1^2=1$ です。単数を 2 乗すると次の解になり、双曲線に沿って $\\log\\varepsilon$ だけ進みます。`]],
          ...setD(d, { span: 2 }),
        };
      }
      if (form === 1) {
        const d = r.pick(SMALL.filter((u) => pell(u).x <= 80)), { x, y } = pell(d);
        return {
          q: [`Find the smallest solution in positive integers of $x^2-${d}y^2=1$.`, `$x^2-${d}y^2=1$ の正の整数での最小の解を求めてください。`],
          a: { type: 'tuple', v: [x, y], labels: ['$x$', '$y$'] },
          hint: [`Try $y=1,2,3,\\dots$ and test whether $${d}y^2+1$ is a square, or use the convergents of $\\sqrt{${d}}=${cfTeX(d)}$.`, `$y=1,2,3,\\dots$ と試して $${d}y^2+1$ が平方数かを調べるか、$\\sqrt{${d}}=${cfTeX(d)}$ の近似分数を使います。`],
          sol: [[`$${d}\\cdot${y}^2+1=${d * y * y + 1}=${x}^2$, and no smaller $y$ makes $${d}y^2+1$ a square.`, `$${d}\\cdot${y}^2+1=${d * y * y + 1}=${x}^2$ で、これより小さい $y$ では $${d}y^2+1$ は平方数になりません。`], [`So the fundamental solution is $(${x},${y})$; it is the convergent $${x}/${y}$ of $\\sqrt{${d}}$, and every other solution comes from powers of $${x}+${y}\\sqrt{${d}}$.`, `したがって基本解は $(${x},${y})$ です。これは $\\sqrt{${d}}$ の近似分数 $${x}/${y}$ で、ほかのすべての解は $${x}+${y}\\sqrt{${d}}$ のべきから得られます。`]],
          ...setD(d),
        };
      }
      const d = r.pick(nonSq(2, 30)), cv = convs(d, 8), k = r.int(1, 6), [p, q] = cv[k], N = p * p - d * q * q, { a0, per } = cfSqrt(d);
      const as = Array.from({ length: k }, (_, i) => per[i % per.length]), cfk = `[${a0};\\,${as.join(',\\,')}]`;
      return {
        q: [`Using $\\sqrt{${d}}=${cfTeX(d)}$, compute the convergent $p_{${k}}/q_{${k}}=${cfk}$ and give its norm $N_{${k}}=p_{${k}}^2-${d}q_{${k}}^2$.`, `$\\sqrt{${d}}=${cfTeX(d)}$ を使って近似分数 $p_{${k}}/q_{${k}}=${cfk}$ を計算し、そのノルム $N_{${k}}=p_{${k}}^2-${d}q_{${k}}^2$ を答えてください。`],
        a: { type: 'int', v: N },
        hint: ['Use $p_k=a_kp_{k-1}+p_{k-2}$ and $q_k=a_kq_{k-1}+q_{k-2}$, starting from $p_{-1}/q_{-1}=1/0$ and $p_0/q_0=a_0/1$.', '$p_{-1}/q_{-1}=1/0$、$p_0/q_0=a_0/1$ から始めて、$p_k=a_kp_{k-1}+p_{k-2}$、$q_k=a_kq_{k-1}+q_{k-2}$ を使います。'],
        sol: [[`The convergents are ${cv.slice(0, k + 1).map(([u, w]) => `$${u}/${w}$`).join(', ')}.`, `近似分数は ${cv.slice(0, k + 1).map(([u, w]) => `$${u}/${w}$`).join('、')} です。`], [`$N_{${k}}=${p}^2-${d}\\cdot${q}^2=${N}$. The norms of convergents alternate in sign and stay below $2\\sqrt{${d}}+1$ in size.`, `$N_{${k}}=${p}^2-${d}\\cdot${q}^2=${N}$ です。近似分数のノルムは符号が交互に変わり、大きさは $2\\sqrt{${d}}+1$ 未満にとどまります。`]],
        ...setD(d, { k }),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick(nonSq(2, 60)), f = pell(d), yes = !!f.neg;
        return {
          q: [`$\\sqrt{${d}}=${cfTeX(d)}$. Does $x^2-${d}y^2=-1$ have a solution in integers?`, `$\\sqrt{${d}}=${cfTeX(d)}$ です。$x^2-${d}y^2=-1$ は整数解をもちますか。`],
          a: { type: 'choice', opts: [['Yes', 'もちます'], ['No', 'もちません']], v: yes ? 0 : 1, fixed: true },
          hint: ['The convergent at the end of the first period has norm $(-1)^r$, and every unit is $\\pm$ a power of the first one.', '1 周期目の終わりの近似分数のノルムは $(-1)^r$ で、どの単数も最初の単数のべきの $\\pm$ です。'],
          sol: [[`The period has length $r=${f.r}$, ${f.r % 2 ? 'odd' : 'even'}, so $p_{r-1}^2-${d}q_{r-1}^2=(-1)^{${f.r}}=${f.r % 2 ? -1 : 1}$.`, `周期の長さは $r=${f.r}$ で${f.r % 2 ? '奇数' : '偶数'}なので、$p_{r-1}^2-${d}q_{r-1}^2=(-1)^{${f.r}}=${f.r % 2 ? -1 : 1}$ です。`], yes ? [`So $(${f.neg[0]},${f.neg[1]})$ solves the negative equation: $${f.neg[0]}^2-${d}\\cdot${f.neg[1]}^2=-1$.`, `よって $(${f.neg[0]},${f.neg[1]})$ が負の方程式の解です。$${f.neg[0]}^2-${d}\\cdot${f.neg[1]}^2=-1$ です。`] : [`That convergent is already the fundamental unit, of norm $+1$; every unit is $\\pm$ its power, all of norm $+1$, so the negative equation has no solution.`, `その近似分数がすでにノルム $+1$ の基本単数で、どの単数もそのべきの $\\pm$ なのでノルムはすべて $+1$ です。したがって負の方程式には解がありません。`]],
          ...setD(d),
        };
      }
      if (form === 1) {
        const d = r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 15]), { x, y } = pell(d);
        const v = `((${x}+${y}*sqrt(${d}))^n+(${x}-${y}*sqrt(${d}))^n)/2`;
        return {
          q: [`The solutions of $x^2-${d}y^2=1$ are $x_n+y_n\\sqrt{${d}}=(${x}+${y}\\sqrt{${d}})^n$. Give a closed formula for $x_n$ as a function of $n$.`, `$x^2-${d}y^2=1$ の解は $x_n+y_n\\sqrt{${d}}=(${x}+${y}\\sqrt{${d}})^n$ です。$x_n$ を $n$ の式で閉じた形に表してください。`],
          a: { type: 'expr', v, vars: ['n'], dom: { n: [0.4, 3] }, lhs: ['$x_n=$', '$x_n=$'] },
          hint: ['Add the conjugate equation $x_n-y_n\\sqrt d=(x_1-y_1\\sqrt d)^n$.', '共役な式 $x_n-y_n\\sqrt d=(x_1-y_1\\sqrt d)^n$ を足します。'],
          sol: [[`Conjugating gives $x_n-y_n\\sqrt{${d}}=(${x}-${y}\\sqrt{${d}})^n$.`, `共役をとると $x_n-y_n\\sqrt{${d}}=(${x}-${y}\\sqrt{${d}})^n$ です。`], [`Adding and halving: $x_n=\\tfrac12\\bigl((${x}+${y}\\sqrt{${d}})^n+(${x}-${y}\\sqrt{${d}})^n\\bigr)$. The second term is below $1$ and shrinks, so $x_n$ is the nearest integer to $\\tfrac12\\varepsilon^n$: the solutions grow geometrically.`, `足して 2 で割ると $x_n=\\tfrac12\\bigl((${x}+${y}\\sqrt{${d}})^n+(${x}-${y}\\sqrt{${d}})^n\\bigr)$ です。第 2 項は 1 未満で小さくなっていくので、$x_n$ は $\\tfrac12\\varepsilon^n$ に最も近い整数で、解は等比数列的に増えます。`]],
          ...setD(d, { span: 3 }),
        };
      }
      const d = r.pick([2, 5, 10, 13, 17, 26, 29, 37]), f = pell(d), [u, w] = f.neg, x2 = u * u + d * w * w, y2 = 2 * u * w;
      return {
        q: [`$(${u},${w})$ solves $x^2-${d}y^2=-1$. Find the smallest solution of $x^2-${d}y^2=+1$.`, `$(${u},${w})$ は $x^2-${d}y^2=-1$ の解です。$x^2-${d}y^2=+1$ の最小の解を求めてください。`],
        a: { type: 'tuple', v: [x2, y2], labels: ['$x$', '$y$'] },
        hint: ['Square $\\eta=u+w\\sqrt d$: the norm becomes $(-1)^2$.', '$\\eta=u+w\\sqrt d$ を 2 乗します。ノルムは $(-1)^2$ になります。'],
        sol: [[`$\\eta^2=(${u}+${w}\\sqrt{${d}})^2=${u * u + d * w * w}+${y2}\\sqrt{${d}}$, of norm $(-1)^2=1$.`, `$\\eta^2=(${u}+${w}\\sqrt{${d}})^2=${u * u + d * w * w}+${y2}\\sqrt{${d}}$ で、ノルムは $(-1)^2=1$ です。`], [`Since $\\eta$ is the smallest unit above 1, $\\eta^2=\\varepsilon$ is the smallest of norm $+1$: $(${x2},${y2})$. On the figure the $N=-1$ points sit halfway between the $N=1$ points.`, `$\\eta$ は 1 より大きい最小の単数なので、$\\eta^2=\\varepsilon$ がノルム $+1$ の最小の単数で、$(${x2},${y2})$ です。図では $N=-1$ の点が $N=1$ の点のちょうど中間にあります。`]],
        ...setD(d),
      };
    },
  ];

  /* ---------------- dio-markov ---------------- */
  Q['dio-markov'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nd = pickNode(r, 1, 4), j = r.int(0, 2), idx = [2, 1, 0][j], t = nd.t, o = [0, 1, 2].filter((i) => i !== idx), x = t[o[0]], y = t[o[1]], z = t[idx], z2 = 3 * x * y - z;
        return {
          q: [`$${mt(t)}$ solves $x^2+y^2+z^2=3xyz$. Keep $${x}$ and $${y}$ and replace $z=${z}$ by the other root of $T^2-3\\cdot${x}\\cdot${y}\\,T+${x}^2+${y}^2=0$. What is it?`, `$${mt(t)}$ は $x^2+y^2+z^2=3xyz$ の解です。$${x}$ と $${y}$ を残し、$z=${z}$ を $T^2-3\\cdot${x}\\cdot${y}\\,T+${x}^2+${y}^2=0$ のもう一つの根に置きかえます。その根はいくつですか。`],
          a: { type: 'int', v: z2 },
          hint: ['The two roots add up to $3xy$.', '2 つの根の和は $3xy$ です。'],
          sol: [[`By Vieta, $z+z'=3xy=${3 * x * y}$, so $z'=${3 * x * y}-${z}=${z2}$.`, `ヴィエタの公式より $z+z'=3xy=${3 * x * y}$ なので、$z'=${3 * x * y}-${z}=${z2}$ です。`], [`The new triple $${mt(sortT([x, y, z2]))}$ is again a solution${z2 < z ? ', one step down the tree' : ', one step up the tree'}.`, `新しい 3 つ組 $${mt(sortT([x, y, z2]))}$ もまた解で、木を 1 段${z2 < z ? '下りました' : '上りました'}。`]],
          ...setNode(t, j),
        };
      }
      if (form === 1) {
        const nd = pickNode(r, 0, 4), t = nd.t, s = t[0] * t[0] + t[1] * t[1] + t[2] * t[2];
        return {
          q: [`Compute $3xyz$ for the Markov triple $${mt(t)}$.`, `マルコフ数の 3 つ組 $${mt(t)}$ について $3xyz$ を計算してください。`],
          a: { type: 'int', v: 3 * t[0] * t[1] * t[2] },
          hint: ['Multiply the three numbers and then by 3. It must equal the sum of their squares.', '3 つの数を掛けてさらに 3 倍します。それは 2 乗の和に等しいはずです。'],
          sol: [[`$3\\cdot${t[0]}\\cdot${t[1]}\\cdot${t[2]}=${3 * t[0] * t[1] * t[2]}$.`, `$3\\cdot${t[0]}\\cdot${t[1]}\\cdot${t[2]}=${3 * t[0] * t[1] * t[2]}$ です。`], [`Check: $${t[0]}^2+${t[1]}^2+${t[2]}^2=${s}$, the same number, so the triple solves Markov's equation.`, `確かめると $${t[0]}^2+${t[1]}^2+${t[2]}^2=${s}$ で同じ数なので、この 3 つ組はマルコフ方程式の解です。`]],
          ...setNode(t, 0),
        };
      }
      const nd = pickNode(r, 2, 5), t = nd.t, x = t[0], y = t[1], z = t[2], z2 = 3 * x * y - z;
      return {
        q: [`For $${mt(t)}$, fix $x=${x}$ and $y=${y}$. The two roots $z$ and $z'$ of $T^2-3xyT+x^2+y^2$ multiply to what?`, `$${mt(t)}$ で $x=${x}$、$y=${y}$ を固定します。$T^2-3xyT+x^2+y^2$ の 2 つの根 $z$ と $z'$ の積はいくつですか。`],
        a: { type: 'int', v: x * x + y * y },
        hint: ['The product of the roots of a monic quadratic is its constant term.', '最高次の係数が 1 の 2 次式では、根の積は定数項です。'],
        sol: [[`$zz'=x^2+y^2=${x * x}+${y * y}=${x * x + y * y}$.`, `$zz'=x^2+y^2=${x * x}+${y * y}=${x * x + y * y}$ です。`], [`Indeed $${z}\\cdot${z2}=${z * z2}$. Because the product is positive, the other root is a positive integer too, which keeps the jumps inside the solutions.`, `実際 $${z}\\cdot${z2}=${z * z2}$ です。積が正なので、もう一方の根も正の整数になり、ジャンプは解の中にとどまります。`]],
        ...setNode(t, 0),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nd = pickNode(r, 2, 6), t = nd.t, p = jumpAt(t, 2);
        return {
          q: [`Jump the largest coordinate of the Markov triple $${mt(t)}$. Which triple do you get (in increasing order)?`, `マルコフ数の 3 つ組 $${mt(t)}$ の最大の座標をジャンプさせます。得られる 3 つ組を小さい順に答えてください。`],
          a: { type: 'tuple', v: p, labels: ['$x$', '$y$', '$z$'] },
          hint: [`Replace $${t[2]}$ by $3\\cdot${t[0]}\\cdot${t[1]}-${t[2]}$.`, `$${t[2]}$ を $3\\cdot${t[0]}\\cdot${t[1]}-${t[2]}$ に置きかえます。`],
          sol: [[`$3\\cdot${t[0]}\\cdot${t[1]}-${t[2]}=${3 * t[0] * t[1] - t[2]}$.`, `$3\\cdot${t[0]}\\cdot${t[1]}-${t[2]}=${3 * t[0] * t[1] - t[2]}$ です。`], [`The parent is $${mt(p)}$: the largest entry dropped from ${t[2]} to ${p[2]}, one step of the descent to $(1,1,1)$.`, `親は $${mt(p)}$ です。最大の数が ${t[2]} から ${p[2]} に下がり、$(1,1,1)$ への降下の 1 段になります。`]],
          ...setNode(t, 0),
        };
      }
      if (form === 1) {
        const nd = pickNode(r, 2, 4), t = nd.t, k1 = jumpAt(t, 1), k0 = jumpAt(t, 0), big = r.chance(0.5), v = big ? Math.max(k1[2], k0[2]) : Math.min(k1[2], k0[2]);
        return {
          q: [`The Markov triple $${mt(t)}$ has two children in the Markov tree. What is the ${big ? 'larger' : 'smaller'} of the two new Markov numbers?`, `マルコフ数の 3 つ組 $${mt(t)}$ はマルコフの木で 2 つの子をもちます。2 つの新しいマルコフ数のうち${big ? '大きい' : '小さい'}方はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Jump the smallest coordinate, then the middle one: $x\\mapsto3yz-x$.', '最小の座標、次に中央の座標をジャンプさせます。$x\\mapsto3yz-x$ です。'],
          sol: [[`Jumping $${t[1]}$: $3\\cdot${t[0]}\\cdot${t[2]}-${t[1]}=${k1[2]}$. Jumping $${t[0]}$: $3\\cdot${t[1]}\\cdot${t[2]}-${t[0]}=${k0[2]}$.`, `$${t[1]}$ をジャンプさせると $3\\cdot${t[0]}\\cdot${t[2]}-${t[1]}=${k1[2]}$、$${t[0]}$ をジャンプさせると $3\\cdot${t[1]}\\cdot${t[2]}-${t[0]}=${k0[2]}$ です。`], [`The children are $${mt(k1)}$ and $${mt(k0)}$, so the ${big ? 'larger' : 'smaller'} new number is ${v}.`, `子は $${mt(k1)}$ と $${mt(k0)}$ なので、${big ? '大きい' : '小さい'}方の新しい数は ${v} です。`]],
          ...setNode(t, big === (k0[2] > k1[2]) ? 2 : 1),
        };
      }
      const nd = pickNode(r, 1, 6), t = nd.t;
      const chain = [t]; while (chain[chain.length - 1][2] > 1) chain.push(jumpAt(chain[chain.length - 1], 2));
      return {
        q: [`How many jumps of the largest coordinate take $${mt(t)}$ down to $(1,1,1)$?`, `最大の座標のジャンプを何回くり返すと、$${mt(t)}$ は $(1,1,1)$ まで降りますか。`],
        a: { type: 'int', v: chain.length - 1 },
        hint: ['Jump the largest coordinate repeatedly and count the steps.', '最大の座標をくり返しジャンプさせ、段数を数えます。'],
        sol: [[`The descent is ${chain.map((u) => `$${mt(u)}$`).join(', ')}.`, `降下は ${chain.map((u) => `$${mt(u)}$`).join('、')} です。`], [`That is ${chain.length - 1} jump${chain.length === 2 ? '' : 's'}: the depth of the triple in the Markov tree.`, `${chain.length - 1} 回のジャンプで、これがマルコフの木でのこの 3 つ組の深さです。`]],
        ...setNode(t, 0),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([1, 2, 5]), seeds = { 1: [1, 2], 2: [1, 5], 5: [1, 2] }[x], k = r.int(2, 4);
        const seq = seeds.slice(); while (seq.length < k + 3) seq.push(3 * x * seq[seq.length - 1] - seq[seq.length - 2]);
        const shown = seq.slice(k - 1, k + 1), ans = seq[k + 1];
        return {
          q: [`Along the branch of the Markov tree where $x=${x}$ stays fixed, consecutive triples are $(${x},\\,${shown[0]},\\,${shown[1]})$ and then $(${x},\\,${shown[1]},\\,w)$. Find the next Markov number $w$.`, `マルコフの木で $x=${x}$ を固定したままの枝では、続く 3 つ組が $(${x},\\,${shown[0]},\\,${shown[1]})$、次に $(${x},\\,${shown[1]},\\,w)$ となります。次のマルコフ数 $w$ を求めてください。`],
          a: { type: 'int', v: ans },
          hint: [`With $x$ fixed, the numbers obey the linear recurrence $u_{k+1}=${3 * x}u_k-u_{k-1}$.`, `$x$ を固定すると、数は線形漸化式 $u_{k+1}=${3 * x}u_k-u_{k-1}$ に従います。`],
          sol: [[`Jump the smaller of the other two: $w=3\\cdot${x}\\cdot${shown[1]}-${shown[0]}=${ans}$.`, `残り 2 つのうち小さい方をジャンプさせます。$w=3\\cdot${x}\\cdot${shown[1]}-${shown[0]}=${ans}$ です。`], [x === 1 ? `With $x=1$ these are the odd-indexed Fibonacci numbers $1,2,5,13,34,89,\\dots$, growing by the factor $\\varphi^2\\approx2.618$.` : `The recurrence $u_{k+1}=${3 * x}u_k-u_{k-1}$ is a Pell-type recurrence, and its ratio tends to $\\tfrac{${3 * x}+\\sqrt{${9 * x * x - 4}}}{2}$.`, x === 1 ? `$x=1$ のときは添字が奇数のフィボナッチ数 $1,2,5,13,34,89,\\dots$ で、比 $\\varphi^2\\approx2.618$ で増えます。` : `漸化式 $u_{k+1}=${3 * x}u_k-u_{k-1}$ はペル型の漸化式で、比は $\\tfrac{${3 * x}+\\sqrt{${9 * x * x - 4}}}{2}$ に近づきます。`]],
          ...setNode(sortT([x, shown[0], shown[1]]), 2),
        };
      }
      if (form === 1) {
        const m = r.pick([1, 2, 5, 13, 29, 34, 89, 169, 194]), L = Math.sqrt(9 * m * m - 4) / m;
        const nd = TREE.find((n) => n.t[2] === m);
        return {
          q: [`Markov's theorem attaches to the Markov number $m=${m}$ the constant $\\sqrt{9m^2-4}/m$: the quadratic irrationals attached to $m$ satisfy $|\\alpha-p/q|<1/(Lq^2)$ for infinitely many fractions $p/q$ exactly when $L$ is smaller than this constant. Compute it to four decimals.`, `マルコフの定理はマルコフ数 $m=${m}$ に定数 $\\sqrt{9m^2-4}/m$ を対応させます。$m$ に付随する二次無理数が $|\\alpha-p/q|<1/(Lq^2)$ を無限個の分数 $p/q$ で満たすのは、$L$ がこの定数より小さいときちょうどです。小数第 4 位まで計算してください。`],
          a: { type: 'num', v: L, tol: 0.00006 },
          hint: ['Substitute $m$ and simplify; the answer is just below 3.', '$m$ を代入して整理します。答えは 3 より少し小さい値です。'],
          sol: [[`$\\sqrt{9\\cdot${m}^2-4}/${m}=\\sqrt{${9 * m * m - 4}}/${m}\\approx${L.toFixed(5)}$.`, `$\\sqrt{9\\cdot${m}^2-4}/${m}=\\sqrt{${9 * m * m - 4}}/${m}\\approx${L.toFixed(5)}$ です。`], [m === 1 ? 'For $m=1$ this is $\\sqrt5$, Hurwitz\'s constant, attained by the golden ratio.' : `These constants increase to 3 along the Markov numbers ($\\sqrt5$, $\\sqrt8$, $\\sqrt{221}/5$, ...), which is why the Lagrange spectrum below 3 is discrete.`, m === 1 ? '$m=1$ のときは $\\sqrt5$ で、フルヴィッツの定数です。黄金比で達成されます。' : `これらの定数はマルコフ数に沿って 3 へ増えていきます（$\\sqrt5$、$\\sqrt8$、$\\sqrt{221}/5$、…）。これが、3 未満のラグランジュ・スペクトルが離散的である理由です。`]],
          ...(nd ? setNode(nd.t, 0) : {}),
        };
      }
      const good = pickNode(r, 1, 5).t, k = r.int(0, 3);
      let t = good.slice();
      if (k === 1) t = [t[0], t[1], t[2] + 1];
      else if (k === 2) t = [t[0], t[1] + 1, t[2]];
      else if (k === 3) { const u = r.pick([[1, 1, 3], [1, 3, 8], [2, 2, 5], [1, 4, 13], [2, 6, 35], [1, 5, 14]]); t = u; }
      t = sortT(t);
      const lhs = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], rhs = 3 * t[0] * t[1] * t[2], yes = lhs === rhs;
      return {
        q: [`Is $${mt(t)}$ a solution of $x^2+y^2+z^2=3xyz$? If it were, jumping its largest coordinate would have to lead down to $(1,1,1)$.`, `$${mt(t)}$ は $x^2+y^2+z^2=3xyz$ の解ですか。解なら、最大の座標をジャンプさせると $(1,1,1)$ まで降りていくはずです。`],
        a: { type: 'choice', opts: [['Yes', '解です'], ['No', '解ではありません']], v: yes ? 0 : 1, fixed: true },
        hint: ['Compare $x^2+y^2+z^2$ with $3xyz$.', '$x^2+y^2+z^2$ と $3xyz$ を比べます。'],
        sol: [[`$x^2+y^2+z^2=${lhs}$ and $3xyz=${rhs}$.`, `$x^2+y^2+z^2=${lhs}$、$3xyz=${rhs}$ です。`], [yes ? `They agree, so it is a Markov triple, and the descent ${(() => { const ch = [t]; while (ch[ch.length - 1][2] > 1) ch.push(jumpAt(ch[ch.length - 1], 2)); return ch.map((u) => `$${mt(u)}$`).join(', '); })()} reaches the root.` : `They differ, so it is not a solution. A jump leaves $x^2+y^2+z^2-3xyz$ unchanged, here $${lhs - rhs}\\ne0$, so no chain of jumps can reach $(1,1,1)$, where it is $0$.`, yes ? `一致するのでマルコフ数の 3 つ組で、降下 ${(() => { const ch = [t]; while (ch[ch.length - 1][2] > 1) ch.push(jumpAt(ch[ch.length - 1], 2)); return ch.map((u) => `$${mt(u)}$`).join('、'); })()} で根に着きます。` : `一致しないので解ではありません。ジャンプは $x^2+y^2+z^2-3xyz$ を変えず、ここではその値が $${lhs - rhs}\\ne0$ なので、どんなジャンプの列も、値が $0$ である $(1,1,1)$ には届きません。`]],
        ...(yes ? setNode(t, 0) : {}),
      };
    },
  ];
})();
