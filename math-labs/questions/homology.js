'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, gcd } = P.util;
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];
  const g2 = (a, b) => gcd(Math.abs(a), Math.abs(b));
  const ZZ = (r, tors = []) => { const p = []; if (r === 1) p.push('\\mathbb Z'); else if (r > 1) p.push(`\\mathbb Z^{${r}}`); for (const d of tors) p.push(`\\mathbb Z/${d}`); return p.length ? p.join('\\oplus ') : '0'; };
  // counts of the n x n triangulated square after gluing: [V, E, F]
  const COUNTS = [(k) => [k * k, 3 * k * k, 2 * k * k], (k) => [k * k, 3 * k * k, 2 * k * k], (k) => [k * k + 1, 3 * k * k, 2 * k * k], (k) => [k * k + k, 3 * k * k + k, 2 * k * k]];
  const SN = [['torus', 'トーラス'], ['Klein bottle', 'クラインの壺'], ['projective plane', '射影平面'], ['Möbius band', 'メビウスの帯']];
  const word = (a, b) => {
    // a 2-cell word in a and b with exponent sums a and b, written as two or three syllables
    const sy = (x, e) => (e === 0 ? '' : e === 1 ? x : `${x}^{${e}}`);
    return `${sy('a', a)}${sy('b', b)}`;
  };

  /* ---------------- hm-smith ---------------- */
  Q['hm-smith'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 3), m = r.int(3, 9), [V, E, F] = COUNTS[k](m), chi = V - E + F;
        return {
          q: [`A triangulation of the ${SN[k][0]} has $V = ${V}$ vertices, $E = ${E}$ edges and $F = ${F}$ triangles. What is its Euler characteristic?`, `${SN[k][1]}の三角形分割で、頂点が $V = ${V}$ 個、辺が $E = ${E}$ 本、三角形が $F = ${F}$ 個あります。オイラー標数はいくつですか。`],
          a: { type: 'int', v: chi },
          hint: ['$\\chi = V - E + F$.', '$\\chi = V - E + F$ です。'],
          sol: [[`$\\chi = ${V} - ${E} + ${F} = ${chi}$.`, `$\\chi = ${V} - ${E} + ${F} = ${chi}$ です。`], [`It equals $\\beta_0 - \\beta_1 + \\beta_2$, so it does not depend on the triangulation: every grid gives $${chi}$ for the ${SN[k][0]}.`, `これは $\\beta_0 - \\beta_1 + \\beta_2$ に等しいので、三角形分割によりません。${SN[k][1]}ではどの格子でも $${chi}$ です。`]],
          ...(m <= 6 ? { set: { surf: k, n: m } } : {}),
        };
      }
      if (form === 1) {
        const E = r.int(20, 60), r1 = r.int(5, 15), rr = r.int(4, E - r1 - 2), t = r.pick([[], [2], [3], [2, 4], [5]]);
        return {
          q: [`A complex has $E = ${E}$ edges, $\\operatorname{rank}\\partial_1 = ${r1}$, and $\\partial_2$ has rank $${rr}$ with invariant factors greater than $1$ equal to ${t.length ? '$' + t.join(', ') + '$' : 'none'}. What is the rank (the free part) of $H_1$?`, `ある複体で辺が $E = ${E}$ 本、$\\operatorname{rank}\\partial_1 = ${r1}$ で、$\\partial_2$ の階数は $${rr}$、1 より大きい不変因子は${t.length ? ' $' + t.join(', ') + '$ ' : 'なし'}です。$H_1$ の階数（自由部分）はいくつですか。`],
          a: { type: 'int', v: E - r1 - rr },
          hint: ['The cycles have rank $E - \\operatorname{rank}\\partial_1$; the boundaries take away $\\operatorname{rank}\\partial_2$ of it.', 'サイクルの階数は $E - \\operatorname{rank}\\partial_1$ で、境界がそのうち $\\operatorname{rank}\\partial_2$ を取り去ります。'],
          sol: [[`$\\operatorname{rank}\\ker\\partial_1 = ${E} - ${r1} = ${E - r1}$ and $\\operatorname{rank}\\operatorname{im}\\partial_2 = ${rr}$, so the free part has rank $${E - r1} - ${rr} = ${E - r1 - rr}$.`, `$\\operatorname{rank}\\ker\\partial_1 = ${E} - ${r1} = ${E - r1}$、$\\operatorname{rank}\\operatorname{im}\\partial_2 = ${rr}$ なので、自由部分の階数は $${E - r1} - ${rr} = ${E - r1 - rr}$ です。`], [`The invariant factors only add torsion: $H_1 \\cong ${ZZ(E - r1 - rr, t)}$.`, `不変因子はねじれを加えるだけで、$H_1 \\cong ${ZZ(E - r1 - rr, t)}$ です。`]],
        };
      }
      const k = r.int(0, 3), H1 = [ZZ(2), ZZ(1, [2]), ZZ(0, [2]), ZZ(1)];
      return {
        q: [k === 3 ? `Which of these surfaces has $H_1 \\cong ${H1[k]}$ and a boundary circle?` : `Which closed surface has $H_1 \\cong ${H1[k]}$?`, `$H_1 \\cong ${H1[k]}$ で${k === 3 ? '境界をもつ' : '閉じた'}曲面はどれですか。`],
        a: { type: 'choice', opts: SN.map((s) => s), v: k },
        hint: ['Glue a square: count the flipped pairs of sides.', '正方形を貼り合わせて考え、ひっくり返して貼る辺の組を数えます。'],
        sol: [[k === 0 ? 'The torus has two free loops $a$, $b$ and the square gives no relation: $\\partial(\\text{all}) = 0$.' : k === 1 ? 'The Klein bottle has a free loop $a$ and a loop $b$ with $2b = \\partial(\\text{all triangles})$.' : k === 2 ? 'The projective plane has one loop $c$ with $2c = \\partial(\\text{all triangles})$ and nothing free.' : 'The Möbius band retracts onto its core circle, so $H_1 \\cong \\mathbb Z$.', k === 0 ? 'トーラスには自由なループ $a$、$b$ があり、正方形は関係を与えません。$\\partial(\\text{全体}) = 0$ です。' : k === 1 ? 'クラインの壺には自由なループ $a$ と、$2b = \\partial(\\text{全三角形})$ となるループ $b$ があります。' : k === 2 ? '射影平面には $2c = \\partial(\\text{全三角形})$ となるループ $c$ が 1 つあり、自由な部分はありません。' : 'メビウスの帯は芯の円へレトラクトするので $H_1 \\cong \\mathbb Z$ です。'], [`So the answer is the ${SN[k][0]}.`, `したがって答えは${SN[k][1]}です。`]],
        set: { surf: k },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        let a, b, c, d, det;
        do { a = r.nz(-6, 6); b = r.int(-6, 6); c = r.int(-6, 6); d = r.nz(-6, 6); det = a * d - b * c; } while (det === 0 || Math.abs(det) > 60);
        const d1 = gcd(gcd(Math.abs(a), Math.abs(b)), gcd(Math.abs(c), Math.abs(d))), d2 = Math.abs(det) / d1;
        return {
          q: [`The matrix $\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$ presents an abelian group $\\mathbb Z^2/\\operatorname{im}$. Its Smith normal form is $\\operatorname{diag}(d_1, d_2)$. Find $d_2$.`, `行列 $\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$ はアーベル群 $\\mathbb Z^2/\\operatorname{im}$ を表示します。そのスミス標準形を $\\operatorname{diag}(d_1, d_2)$ とするとき、$d_2$ を求めてください。`],
          a: { type: 'int', v: d2 },
          hint: ['$d_1$ is the gcd of the entries, and $d_1 d_2 = |\\det|$.', '$d_1$ は成分の最大公約数で、$d_1 d_2 = |\\det|$ です。'],
          sol: [[`$d_1 = \\gcd(${a}, ${b}, ${c}, ${d}) = ${d1}$ and $|\\det| = |${a}\\cdot${d} - ${b}\\cdot${c}| = ${Math.abs(det)}$.`, `$d_1 = \\gcd(${a}, ${b}, ${c}, ${d}) = ${d1}$、$|\\det| = |${a}\\cdot${d} - ${b}\\cdot${c}| = ${Math.abs(det)}$ です。`], [`So $d_2 = ${Math.abs(det)}/${d1} = ${d2}$, and the group is $${ZZ(0, [d1, d2].filter((x) => x > 1))}$, of order $${Math.abs(det)}$.`, `したがって $d_2 = ${Math.abs(det)}/${d1} = ${d2}$ で、群は $${ZZ(0, [d1, d2].filter((x) => x > 1))}$、位数は $${Math.abs(det)}$ です。`]],
        };
      }
      let p, q;
      do { p = r.int(-6, 6); q = r.int(-6, 6); } while (p === 0 && q === 0);
      const t = g2(p, q);
      return {
        q: [`A complex has one vertex, two loops $a$ and $b$, and one 2-cell attached along a word whose exponent sums are $${p}$ in $a$ and $${q}$ in $b$ (for example $${word(p, q)}$). What is the order of the torsion subgroup of $H_1$?`, `頂点 1 つ、ループ $a$、$b$、そして $a$ の指数和が $${p}$、$b$ の指数和が $${q}$ の語（たとえば $${word(p, q)}$）に沿って貼った 2 胞体 1 つからなる複体があります。$H_1$ のねじれ部分群の位数はいくつですか。`],
        a: { type: 'int', v: t },
        hint: ['$H_1 = \\mathbb Z^2/\\langle(p, q)\\rangle$; the boundary of the 2-cell only sees exponent sums.', '$H_1 = \\mathbb Z^2/\\langle(p, q)\\rangle$ です。2 胞体の境界は指数和しか見ません。'],
        sol: [[`$\\partial_2$ is the column $(${p}, ${q})^{\\mathsf T}$ and $\\partial_1 = 0$, so $H_1 = \\mathbb Z^2/\\langle(${p}, ${q})\\rangle$.`, `$\\partial_2$ は列 $(${p}, ${q})^{\\mathsf T}$ で $\\partial_1 = 0$ なので、$H_1 = \\mathbb Z^2/\\langle(${p}, ${q})\\rangle$ です。`], [`The Smith form of a single column is its gcd, $${t}$, so $H_1 \\cong ${ZZ(1, t > 1 ? [t] : [])}$ and the torsion has order $${t}$.`, `1 列の行列のスミス標準形はその最大公約数 $${t}$ なので、$H_1 \\cong ${ZZ(1, t > 1 ? [t] : [])}$ で、ねじれの位数は $${t}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const p = r.pick([2, 3, 5]), b1 = r.int(0, 3), b2 = r.int(0, 2), tors = r.sample([2, 3, 4, 5, 6, 8, 9, 10], r.int(1, 3)).sort((x, y) => x - y);
        const tp = tors.filter((d) => d % p === 0).length, which = r.int(1, 2), v = which === 1 ? b1 + tp : b2 + tp;
        return {
          q: [`A finite complex has $H_1 \\cong ${ZZ(b1, tors)}$, $H_2 \\cong ${ZZ(b2)}$ and nothing above. What is $\\dim H_${which}(X;\\mathbb Z/${p})$?`, `有限複体で $H_1 \\cong ${ZZ(b1, tors)}$、$H_2 \\cong ${ZZ(b2)}$、それより上は 0 です。$\\dim H_${which}(X;\\mathbb Z/${p})$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Universal coefficients: $H_k(X;\\mathbb Z/p) \\cong H_k\\otimes\\mathbb Z/p \\oplus \\operatorname{Tor}(H_{k-1},\\mathbb Z/p)$.', '普遍係数定理：$H_k(X;\\mathbb Z/p) \\cong H_k\\otimes\\mathbb Z/p \\oplus \\operatorname{Tor}(H_{k-1},\\mathbb Z/p)$ です。'],
          sol: which === 1
            ? [[`$H_1\\otimes\\mathbb Z/${p}$ has dimension $${b1}$ from the free part plus one for each $\\mathbb Z/d$ with $${p}\\mid d$: there ${tp === 1 ? 'is' : 'are'} $${tp}$.`, `$H_1\\otimes\\mathbb Z/${p}$ の次元は、自由部分からの $${b1}$ と、$${p}\\mid d$ となる $\\mathbb Z/d$ 1 つにつき 1 で、そうした因子は $${tp}$ 個です。`], [`$\\operatorname{Tor}(H_0,\\mathbb Z/${p}) = 0$ since $H_0$ is free, so the dimension is $${v}$.`, `$H_0$ は自由なので $\\operatorname{Tor}(H_0,\\mathbb Z/${p}) = 0$ で、次元は $${v}$ です。`]]
            : [[`$H_2\\otimes\\mathbb Z/${p}$ has dimension $${b2}$.`, `$H_2\\otimes\\mathbb Z/${p}$ の次元は $${b2}$ です。`], [`$\\operatorname{Tor}(H_1,\\mathbb Z/${p})$ adds one for each torsion factor divisible by $${p}$, here $${tp}$, so the dimension is $${v}$: torsion in degree 1 shows up mod $${p}$ in degree 2, as the Klein bottle's $\\mathbb Z/2$ does.`, `$\\operatorname{Tor}(H_1,\\mathbb Z/${p})$ は $${p}$ で割れるねじれ因子 1 つにつき 1 を加え、ここでは $${tp}$ なので次元は $${v}$ です。1 次のねじれは mod $${p}$ では 2 次に現れます。クラインの壺の $\\mathbb Z/2$ がその例です。`]],
        };
      }
      let a, b, c, d, det;
      do { a = r.int(-5, 5); b = r.int(-5, 5); c = r.int(-5, 5); d = r.int(-5, 5); det = a * d - b * c; } while (det === 0 || Math.abs(det) > 40);
      return {
        q: [`One vertex, loops $a$ and $b$, and two 2-cells attached along words with exponent sums $(${a}, ${b})$ and $(${c}, ${d})$ in $(a, b)$. How many elements does $H_1$ have?`, `頂点 1 つ、ループ $a$、$b$、そして $(a, b)$ の指数和が $(${a}, ${b})$ と $(${c}, ${d})$ の語に沿って貼った 2 胞体 2 つがあります。$H_1$ の元はいくつありますか。`],
        a: { type: 'int', v: Math.abs(det) },
        hint: ['$H_1 = \\mathbb Z^2/\\operatorname{im}\\partial_2$, and a nonsingular square presentation has order $|\\det|$.', '$H_1 = \\mathbb Z^2/\\operatorname{im}\\partial_2$ で、正則な正方行列による表示の位数は $|\\det|$ です。'],
        sol: [[`$\\partial_2 = \\begin{pmatrix} ${a} & ${c} \\\\ ${b} & ${d} \\end{pmatrix}$ and $\\partial_1 = 0$.`, `$\\partial_2 = \\begin{pmatrix} ${a} & ${c} \\\\ ${b} & ${d} \\end{pmatrix}$、$\\partial_1 = 0$ です。`], [`Its Smith form $\\operatorname{diag}(d_1, d_2)$ has $d_1 d_2 = |\\det| = ${Math.abs(det)}$, so $|H_1| = ${Math.abs(det)}$. Since $\\det \\ne 0$ there is no free part, and $H_2 = \\ker\\partial_2 = 0$.`, `そのスミス標準形 $\\operatorname{diag}(d_1, d_2)$ は $d_1 d_2 = |\\det| = ${Math.abs(det)}$ を満たすので、$|H_1| = ${Math.abs(det)}$ です。$\\det \\ne 0$ なので自由部分はなく、$H_2 = \\ker\\partial_2 = 0$ です。`]],
      };
    },
  ];

  /* ---------------- hm-pair ---------------- */
  const APTS = [90, 210, 330], unA = (d) => (d > 270 ? d - 360 : d), wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  Q['hm-pair'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.int(0, 4), b = r.int(a + 1, a + 6);
        return {
          q: [`The sequence $0 \\to \\mathbb Z^{${a}} \\to \\mathbb Z^{${b}} \\to \\mathbb Z^{c} \\to 0$ is exact. Find $c$.`, `系列 $0 \\to \\mathbb Z^{${a}} \\to \\mathbb Z^{${b}} \\to \\mathbb Z^{c} \\to 0$ は完全です。$c$ を求めてください。`],
          a: { type: 'int', v: b - a },
          hint: ['Exactness: the first map is injective, the last surjective, and the middle kernel is the first image.', '完全性：最初の写像は単射、最後の写像は全射で、中央の核は最初の像です。'],
          sol: [[`The image of $\\mathbb Z^{${a}}$ has rank $${a}$ and is the kernel of the second map, which is onto.`, `$\\mathbb Z^{${a}}$ の像の階数は $${a}$ で、それが全射である 2 番目の写像の核です。`], [`So $c = ${b} - ${a} = ${b - a}$: ranks alternate to zero along an exact sequence.`, `したがって $c = ${b} - ${a} = ${b - a}$ です。完全系列に沿って階数の交代和は 0 になります。`]],
        };
      }
      const toOuter = r.chance(0.5), w = r.int(-2, 2);
      return {
        q: [`In the annulus with $A$ its two boundary circles, $c$ runs from the ${toOuter ? 'inner' : 'outer'} circle to the ${toOuter ? 'outer' : 'inner'} one, winding ${w === 0 ? 'not at all' : Math.abs(w) + ' extra time' + (Math.abs(w) > 1 ? 's' : '')} round the hole. In $H_1(X,A) \\cong \\mathbb Z$, generated by the radial arc $g$ from inner to outer, what is $[c]$ as a multiple of $g$?`, `境界の 2 つの円を $A$ とする円環で、$c$ は${toOuter ? '内側' : '外側'}の円から${toOuter ? '外側' : '内側'}の円へ進み、穴のまわりを${w === 0 ? 'まわりません' : '余分に ' + Math.abs(w) + ' 回まわります'}。内側から外側への動径の弧 $g$ で生成される $H_1(X,A) \\cong \\mathbb Z$ で、$[c]$ は $g$ の何倍ですか。`],
        a: { type: 'int', v: toOuter ? 1 : -1 },
        hint: ['Apply the connecting map: $\\partial[c] = q - p$ in $H_0(A)$, and $\\partial$ is injective here.', '連結写像を施します。$H_0(A)$ で $\\partial[c] = q - p$ で、ここでは $\\partial$ は単射です。'],
        sol: [[`$\\partial[c] = ${toOuter ? 'O - I' : 'I - O'}$ and $\\partial[g] = O - I$.`, `$\\partial[c] = ${toOuter ? 'O - I' : 'I - O'}$、$\\partial[g] = O - I$ です。`], [`Since $\\partial$ is injective on $H_1(X,A)$, $[c] = ${toOuter ? '' : '-'}g$. The winding does not matter: whole circles lie in $A$ and vanish in relative homology.`, `$\\partial$ は $H_1(X,A)$ 上で単射なので $[c] = ${toOuter ? '' : '-'}g$ です。まわる回数は関係ありません。円全体が $A$ に入り、相対ホモロジーでは消えるからです。`]],
        set: { mode: 0, pa: 200, pr: toOuter ? 1 : 2, qa: 30, qr: toOuter ? 2 : 1, w },
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.int(2, 7);
      const X = [['a closed disc', '閉円板', k - 1], ['an annulus', '円環', k], ['a circle', '円周', k]][form];
      return {
        q: [`$X$ is ${X[0]} and $A$ is a set of $${k}$ points in $X$. Use the long exact sequence of $(X, A)$ to find the rank of $H_1(X, A)$.`, `$X$ は${X[1]}、$A$ は $X$ の $${k}$ 個の点の集合です。$(X, A)$ の長完全系列を使って $H_1(X, A)$ の階数を求めてください。`],
        a: { type: 'int', v: X[2] },
        hint: ['$H_1(A) = 0$, $H_0(A) = \\mathbb Z^k$, and $H_0(X,A) = 0$ because every component of $X$ meets $A$.', '$H_1(A) = 0$、$H_0(A) = \\mathbb Z^k$ で、$X$ のどの成分も $A$ と交わるので $H_0(X,A) = 0$ です。'],
        sol: [[`The sequence reads $0 \\to H_1(X) \\to H_1(X,A) \\to \\mathbb Z^{${k}} \\to \\mathbb Z \\to 0$ with $H_1(X) \\cong ${form === 0 ? '0' : '\\mathbb Z'}$.`, `系列は $0 \\to H_1(X) \\to H_1(X,A) \\to \\mathbb Z^{${k}} \\to \\mathbb Z \\to 0$ で、$H_1(X) \\cong ${form === 0 ? '0' : '\\mathbb Z'}$ です。`], [`Ranks alternate to zero: $${form === 0 ? 0 : 1} - \\operatorname{rank} + ${k} - 1 = 0$, so $\\operatorname{rank}H_1(X,A) = ${X[2]}$: ${form === 0 ? `the $${k - 1}$ arcs from one point to the others` : `the loop plus $${k - 1}$ arcs from one point to the others`}.`, `階数の交代和は 0 なので $${form === 0 ? 0 : 1} - \\operatorname{rank} + ${k} - 1 = 0$、よって $\\operatorname{rank}H_1(X,A) = ${X[2]}$ です。${form === 0 ? `1 点から他の点への $${k - 1}$ 本の弧が基底です。` : `ループと、1 点から他の点への $${k - 1}$ 本の弧が基底です。`}`]],
        ...(form === 1 && k === 3 ? { set: { mode: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        let i = r.int(0, 2), j = r.int(0, 2); const w = r.int(-1, 1);
        const pa = APTS[i], qa = APTS[j], dT = wrap(qa - pa) + 360 * w, ref = unA(qa) - unA(pa), m = Math.round((dT - ref) / 360);
        const cls = [m, (j === 1 ? 1 : 0) - (i === 1 ? 1 : 0), (j === 2 ? 1 : 0) - (i === 2 ? 1 : 0)];
        return {
          q: [`In the annulus with $A = \\{a_1, a_2, a_3\\}$ at angles $90^\\circ, 210^\\circ, 330^\\circ$, use the basis $\\ell$ (once round the hole, counterclockwise), $\\gamma_{12}$, $\\gamma_{13}$ (arcs from $a_1$ that avoid the angle $270^\\circ$). The path $c$ goes from $a_${i + 1}$ to $a_${j + 1}$, turning by $${Math.round(dT)}^\\circ$ about the center. Give $[c]$ as coordinates $(\\ell, \\gamma_{12}, \\gamma_{13})$.`, `$A = \\{a_1, a_2, a_3\\}$ を角度 $90^\\circ, 210^\\circ, 330^\\circ$ の点とする円環で、基底 $\\ell$（穴を反時計回りに一周）、$\\gamma_{12}$、$\\gamma_{13}$（$a_1$ から出て角度 $270^\\circ$ を避ける弧）を使います。道 $c$ は $a_${i + 1}$ から $a_${j + 1}$ へ進み、中心のまわりに $${Math.round(dT)}^\\circ$ 回ります。$[c]$ を座標 $(\\ell, \\gamma_{12}, \\gamma_{13})$ で答えてください。`],
          a: { type: 'tuple', v: cls, labels: ['$\\ell$', '$\\gamma_{12}$', '$\\gamma_{13}$'] },
          hint: ['Compare $c$ with the reference path $\\gamma_{1j} - \\gamma_{1i}$; the difference is a loop, counted by its winding.', '$c$ を基準の道 $\\gamma_{1j} - \\gamma_{1i}$ と比べます。差はループで、回転数で数えます。'],
          sol: [[`The reference path $\\gamma_{1,${j + 1}} - \\gamma_{1,${i + 1}}$ turns by $${ref}^\\circ$, so $c$ minus it is a loop turning by $${Math.round(dT)} - (${ref}) = ${Math.round(dT - ref)}^\\circ$, that is $${m}\\ell$.`, `基準の道 $\\gamma_{1,${j + 1}} - \\gamma_{1,${i + 1}}$ の回転角は $${ref}^\\circ$ なので、$c$ からそれを引くと回転角 $${Math.round(dT)} - (${ref}) = ${Math.round(dT - ref)}^\\circ$ のループ、つまり $${m}\\ell$ になります。`], [`Hence $[c] = (${cls.join(', ')})$, and $\\partial[c] = a_${j + 1} - a_${i + 1}$, whose coefficients sum to $0$ as exactness at $H_0(A)$ requires.`, `よって $[c] = (${cls.join(', ')})$ で、$\\partial[c] = a_${j + 1} - a_${i + 1}$ の係数の和は、$H_0(A)$ での完全性が要求するとおり $0$ です。`]],
          set: { mode: 1, pa, pr: 1.5, qa, qr: 1.5, w },
        };
      }
      const cx = r.int(-2, 2), ca = r.int(0, 4);
      return {
        q: [`For a pair of finite complexes, $\\chi(X) = ${cx}$ and $\\chi(A) = ${ca}$. Find $\\chi(X, A) = \\sum_k (-1)^k \\operatorname{rank} H_k(X, A)$.`, `有限複体の対で $\\chi(X) = ${cx}$、$\\chi(A) = ${ca}$ です。$\\chi(X, A) = \\sum_k (-1)^k \\operatorname{rank} H_k(X, A)$ を求めてください。`],
        a: { type: 'int', v: cx - ca },
        hint: ['Relative chains are the cells of $X$ not in $A$.', '相対鎖は $A$ に入らない $X$ の胞体です。'],
        sol: [['The relative chain groups count the cells of $X$ outside $A$, so $\\chi(X,A) = \\chi(X) - \\chi(A)$; equivalently, the alternating sum of ranks along the long exact sequence vanishes.', '相対鎖群は $A$ の外にある $X$ の胞体を数えるので、$\\chi(X,A) = \\chi(X) - \\chi(A)$ です。長完全系列に沿った階数の交代和が 0 になることからも同じ結果が出ます。'], [`So $\\chi(X,A) = ${cx} - ${ca} = ${cx - ca}$.`, `したがって $\\chi(X,A) = ${cx} - ${ca} = ${cx - ca}$ です。`]],
      };
    },
  ];

  /* ---------------- hm-mayer-vietoris ---------------- */
  const chiS = (g, b) => 2 - 2 * g - b;
  Q['hm-mayer-vietoris'] = [
    (r) => {
      const g1 = r.int(0, 3), g2v = r.int(0, 3), m = r.int(1, 3), cU = chiS(g1, m), cV = chiS(g2v, m);
      return {
        q: [`$U$ is a surface of genus $${g1}$ with $${m}$ boundary circle${m > 1 ? 's' : ''} ($\\chi = ${cU}$) and $V$ one of genus $${g2v}$ with $${m}$ ($\\chi = ${cV}$). They are glued along all $${m}$ circles, with $U\\cap V$ a collar of $${m}$ annuli. Find $\\chi(X)$.`, `$U$ は種数 $${g1}$ で境界の円が $${m}$ 個の曲面（$\\chi = ${cU}$）、$V$ は種数 $${g2v}$ で境界の円が $${m}$ 個の曲面（$\\chi = ${cV}$）です。$${m}$ 個の円すべてに沿って貼り合わせ、$U\\cap V$ は $${m}$ 個の円環の帯です。$\\chi(X)$ を求めてください。`],
        a: { type: 'int', v: cU + cV },
        hint: ['$\\chi(X) = \\chi(U) + \\chi(V) - \\chi(U\\cap V)$, and an annulus has $\\chi = 0$.', '$\\chi(X) = \\chi(U) + \\chi(V) - \\chi(U\\cap V)$ で、円環の $\\chi$ は $0$ です。'],
        sol: [[`$\\chi(U\\cap V) = ${m}\\cdot0 = 0$, so $\\chi(X) = ${cU} + ${cV} - 0 = ${cU + cV}$.`, `$\\chi(U\\cap V) = ${m}\\cdot0 = 0$ なので $\\chi(X) = ${cU} + ${cV} - 0 = ${cU + cV}$ です。`], [`A closed orientable surface with this $\\chi$ has genus $${(2 - cU - cV) / 2}$.`, `この $\\chi$ をもつ向きづけ可能な閉曲面の種数は $${(2 - cU - cV) / 2}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const g1 = r.int(0, 3), g2v = r.int(0, 3), m = r.int(1, 4), g = g1 + g2v + m - 1;
        return {
          q: [`Glue a genus-$${g1}$ surface with $${m}$ holes to a genus-$${g2v}$ surface with $${m}$ holes along all the boundary circles. What is $\\operatorname{rank} H_1$ of the closed surface?`, `穴が $${m}$ 個の種数 $${g1}$ の曲面と、穴が $${m}$ 個の種数 $${g2v}$ の曲面を、すべての境界の円に沿って貼り合わせます。できた閉曲面の $\\operatorname{rank} H_1$ はいくつですか。`],
          a: { type: 'int', v: 2 * g },
          hint: ['Use $\\chi$ additivity, then $\\chi = 2 - 2g$ and $\\operatorname{rank}H_1 = 2g$.', '$\\chi$ の加法性を使い、$\\chi = 2 - 2g$、$\\operatorname{rank}H_1 = 2g$ とします。'],
          sol: [[`$\\chi(X) = (2 - 2\\cdot${g1} - ${m}) + (2 - 2\\cdot${g2v} - ${m}) = ${4 - 2 * g1 - 2 * g2v - 2 * m}$, so the genus is $g = ${g}$.`, `$\\chi(X) = (2 - 2\\cdot${g1} - ${m}) + (2 - 2\\cdot${g2v} - ${m}) = ${4 - 2 * g1 - 2 * g2v - 2 * m}$ なので、種数は $g = ${g}$ です。`], [`So $\\operatorname{rank}H_1 = 2g = ${2 * g}$. ${m > 1 ? `The $${m - 1}$ extra handles come from the connecting map: each extra collar circle gives a loop crossing from $U$ to $V$.` : 'With one circle the handles just add up, as on the double torus cut at the waist.'}`, `したがって $\\operatorname{rank}H_1 = 2g = ${2 * g}$ です。${m > 1 ? `余分な $${m - 1}$ 個のハンドルは連結写像から来ます。帯の円が 1 つ増えるごとに、$U$ から $V$ へ渡るループが 1 つできます。` : '円が 1 つなら、くびれで切った種数 2 の曲面のように、ハンドルはそのまま足し合わされます。'}`]],
          ...(m === 1 && g1 === 1 && g2v === 1 ? { set: { surf: 2, c: 0 } } : {}),
        };
      }
      const m = r.int(1, 5);
      return {
        q: [`A closed connected surface $X = U\\cup V$ with $U$, $V$ connected and $U\\cap V$ ${m === 1 ? 'a single annulus' : `a disjoint union of $${m}$ annuli`}. What is the rank of $\\partial_*: H_1(X) \\to H_0(U\\cap V)$?`, `連結な閉曲面 $X = U\\cup V$ で、$U$、$V$ は連結、$U\\cap V$ は $${m}$ 個の円環の非交和です。$\\partial_*: H_1(X) \\to H_0(U\\cap V)$ の階数はいくつですか。`],
        a: { type: 'int', v: m - 1 },
        hint: ['Exactness at $H_0(U\\cap V)$: the image of $\\partial_*$ is the kernel of $H_0(U\\cap V) \\to H_0(U)\\oplus H_0(V)$.', '$H_0(U\\cap V)$ での完全性：$\\partial_*$ の像は $H_0(U\\cap V) \\to H_0(U)\\oplus H_0(V)$ の核です。'],
        sol: [[`$H_0(U\\cap V) = \\mathbb Z^{${m}} \\to H_0(U)\\oplus H_0(V) = \\mathbb Z^2$ sends each component to $(1, -1)$, so it has rank $1$.`, `$H_0(U\\cap V) = \\mathbb Z^{${m}} \\to H_0(U)\\oplus H_0(V) = \\mathbb Z^2$ は各成分を $(1, -1)$ へ送るので、階数は $1$ です。`], [`Its kernel has rank $${m} - 1 = ${m - 1}$, and that is the image of $\\partial_*$: loops of $X$ that leave $U$ through one collar circle and come back through another.`, `その核の階数は $${m} - 1 = ${m - 1}$ で、それが $\\partial_*$ の像です。ある帯の円から $U$ を出て別の円から戻ってくる $X$ のループです。`]],
        ...(m === 2 ? { set: { surf: 1, c: 0 } } : m === 1 ? { set: { surf: 2, c: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.int(2, 7), k = r.int(0, N + 1), v = k === 0 || k === N ? 1 : 0;
        return {
          q: [`Cover the sphere $S^{${N}}$ by two caps $U$, $V$ (each contractible) overlapping in a band $U\\cap V\\simeq S^{${N - 1}}$. By Mayer–Vietoris, what is $\\operatorname{rank} H_{${k}}(S^{${N}})$?`, `球面 $S^{${N}}$ を 2 つの帽子 $U$、$V$（どちらも可縮）で覆い、重なりの帯を $U\\cap V\\simeq S^{${N - 1}}$ とします。マイヤー–ヴィートリス完全系列により、$\\operatorname{rank} H_{${k}}(S^{${N}})$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['For $k \\ge 2$ the pieces vanish and $\\partial_*: H_k(S^N) \\to H_{k-1}(S^{N-1})$ is an isomorphism; induct down.', '$k \\ge 2$ では部分のホモロジーが消え、$\\partial_*: H_k(S^N) \\to H_{k-1}(S^{N-1})$ は同型です。次元を下げて帰納します。'],
          sol: [['For $k \\ge 2$, $H_k(U)\\oplus H_k(V) = 0$ on both sides of $\\partial_*$, so $H_k(S^N) \\cong H_{k-1}(S^{N-1})$; in degree $1$ the map $H_0(S^{N-1}) = \\mathbb Z \\to \\mathbb Z^2$ is injective, so $H_1(S^N) = 0$ for $N \\ge 2$.', '$k \\ge 2$ では $\\partial_*$ の両側で $H_k(U)\\oplus H_k(V) = 0$ なので $H_k(S^N) \\cong H_{k-1}(S^{N-1})$ です。1 次では写像 $H_0(S^{N-1}) = \\mathbb Z \\to \\mathbb Z^2$ が単射なので、$N \\ge 2$ なら $H_1(S^N) = 0$ です。'], [`Inducting from $S^1$, $H_k(S^{${N}})$ is $\\mathbb Z$ for $k = 0$ and $k = ${N}$ and $0$ otherwise, so the rank in degree $${k}$ is $${v}$.`, `$S^1$ から帰納すると、$H_k(S^{${N}})$ は $k = 0$ と $k = ${N}$ で $\\mathbb Z$、それ以外で $0$ なので、$${k}$ 次の階数は $${v}$ です。`]],
        };
      }
      const through = r.chance(0.5);
      return {
        q: [`The torus is cut by a plane ${through ? 'through its hole, so $U\\cap V$ is two annuli and $U$, $V$ are cylinders' : 'through one side of the tube only, so $U\\cap V$ is one annulus, $V$ a disc and $U$ a once-punctured torus'}. What is the rank of $H_1(U)\\oplus H_1(V) \\to H_1(T^2)$?`, `トーラスを平面で${through ? '穴を通るように切ると、$U\\cap V$ は 2 つの円環、$U$ と $V$ は円柱になります' : 'チューブの片側だけを通るように切ると、$U\\cap V$ は 1 つの円環、$V$ は円板、$U$ は穴が 1 つのトーラスになります'}。$H_1(U)\\oplus H_1(V) \\to H_1(T^2)$ の階数はいくつですか。`],
        a: { type: 'int', v: through ? 1 : 2 },
        hint: ['Read the sequence from the right: first find the rank of $\\partial_*: H_1(T^2) \\to H_0(U\\cap V)$.', '系列を右から読みます。まず $\\partial_*: H_1(T^2) \\to H_0(U\\cap V)$ の階数を求めます。'],
        sol: through
          ? [['$H_0(U\\cap V) = \\mathbb Z^2 \\to \\mathbb Z^2$ has rank $1$, so $\\partial_*$ has rank $2 - 1 = 1$.', '$H_0(U\\cap V) = \\mathbb Z^2 \\to \\mathbb Z^2$ の階数は $1$ なので、$\\partial_*$ の階数は $2 - 1 = 1$ です。'], ['So the map into $H_1(T^2) = \\mathbb Z^2$ has rank $2 - 1 = 1$: the core circles of the two cylinders are the same class, and the second generator of $H_1(T^2)$ crosses the cut and is seen only by $\\partial_*$.', 'したがって $H_1(T^2) = \\mathbb Z^2$ への写像の階数は $2 - 1 = 1$ です。2 つの円柱の芯の円は同じ類で、$H_1(T^2)$ のもう一つの生成元は切り口を横切り、$\\partial_*$ だけがそれを見ます。']]
          : [['$U\\cap V$ is connected, so $\\partial_*: H_1(T^2) \\to H_0(U\\cap V)$ has rank $1 - 1 = 0$.', '$U\\cap V$ は連結なので、$\\partial_*: H_1(T^2) \\to H_0(U\\cap V)$ の階数は $1 - 1 = 0$ です。'], ['So $H_1(U)\\oplus H_1(V) = \\mathbb Z^2 \\to H_1(T^2) = \\mathbb Z^2$ is onto, of rank $2$: both generators already live in the punctured torus.', 'したがって $H_1(U)\\oplus H_1(V) = \\mathbb Z^2 \\to H_1(T^2) = \\mathbb Z^2$ は全射で、階数は $2$ です。2 つの生成元はどちらも穴あきトーラスの中にあります。']],
        set: { surf: 1, c: through ? 0 : 1.5 },
      };
    },
  ];
})();
