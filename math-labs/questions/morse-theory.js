'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, terms, mat } = P.util;
  const PI = Math.PI, R = 2;
  const r2 = (x) => { const v = Math.round(x * 100) / 100; return Math.abs(v) < 1e-9 ? 0 : v; };
  const IDXN = [['minimum', '極小点'], ['saddle', '鞍点'], ['maximum', '極大点']];
  // the four critical points of the height on the torus R = 2, radius r, tilt beta (degrees), sorted by height
  const torusCrit = (r, deg) => {
    const sb = Math.sin(deg * PI / 180);
    const pts = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([s, e]) => ({ value: s * R * sb + e * r, index: (s > 0 ? 1 : 0) + (e > 0 ? 1 : 0), s, e }));
    pts.sort((a, b) => a.value - b.value || a.index - b.index);
    let sad = 0;
    for (const p of pts) {
      if (p.index === 0) { p.en = 'the minimum'; p.ja = '極小点'; }
      else if (p.index === 2) { p.en = 'the maximum'; p.ja = '極大点'; }
      else { p.en = sad ? 'the upper saddle' : 'the lower saddle'; p.ja = sad ? '高いほうの鞍点' : '低いほうの鞍点'; sad++; }
    }
    return pts;
  };
  const BETTI = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [1, 2, 1]];
  const sgnTeX = (x) => (x < 0 ? `- ${n(-x)}` : `+ ${n(x)}`);

  /* ---------------- morse-torus-sublevel ---------------- */
  Q['morse-torus-sublevel'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4]), C = torusCrit(rr, 90), p = r.pick(C);
        return {
          q: [`The torus with radii $R = 2$ and $r = ${n(rr)}$ stands upright ($\\beta = 90^\\circ$), and $f$ is the height. What is the height of ${p.en}?`, `半径 $R = 2$、$r = ${n(rr)}$ のトーラスを立てて置き（$\\beta = 90^\\circ$）、$f$ を高さとします。${p.ja}の高さはいくらですか。`],
          a: { type: 'num', v: p.value, tol: 1e-6 },
          hint: ['Standing upright, the torus reaches from $-(R + r)$ to $R + r$, and its hole runs from $-(R - r)$ to $R - r$.', '立てたトーラスは $-(R + r)$ から $R + r$ まで広がり、穴は $-(R - r)$ から $R - r$ までです。'],
          sol: [[`The four critical points are the bottom and top of the outer rim, at $\\mp(R + r) = \\mp ${n(R + rr)}$, and the bottom and top of the hole, at $\\mp(R - r) = \\mp ${n(R - rr)}$.`, `4 個の臨界点は、外側の縁の最下点と最上点 $\\mp(R + r) = \\mp ${n(R + rr)}$ と、穴の下端と上端 $\\mp(R - r) = \\mp ${n(R - rr)}$ です。`],
            [`So ${p.en} is at height $${n(p.value)}$. The hole's top and bottom are saddles: along the tube the height curves one way, around the hole the other.`, `したがって${p.ja}の高さは $${n(p.value)}$ です。穴の上端と下端が鞍点です。管に沿う方向と穴を回る方向とで、高さの曲がり方が逆になるからです。`]],
          set: { tilt: 90, rr, c: r2(p.value) },
        };
      }
      if (form === 1) {
        const l1 = r.nz(-6, 6), l2 = r.nz(-6, 6), idx = (l1 < 0 ? 1 : 0) + (l2 < 0 ? 1 : 0);
        return {
          q: [`At a critical point of a function on a surface, the Hessian has eigenvalues $${l1}$ and $${l2}$. What is the Morse index of the point?`, `曲面上の関数のある臨界点で、ヘッセ行列の固有値が $${l1}$ と $${l2}$ です。この点のモース指数はいくつですか。`],
          a: { type: 'int', v: idx },
          hint: ['The index counts the directions in which the function decreases: the negative eigenvalues.', '指数は関数が減少する方向の数、つまり負の固有値の個数です。'],
          sol: [[`The negative eigenvalues among $${l1}, ${l2}$: there ${idx === 1 ? 'is one' : `are ${idx}`}. Neither eigenvalue is zero, so the point is nondegenerate and the index is defined.`, `$${l1}, ${l2}$ のうち負のものは ${idx} 個です。固有値に 0 はないので点は非退化で、指数が定まります。`],
            [`Index ${idx}: ${['a local minimum', 'a saddle', 'a local maximum'][idx]}. Passing it, the sublevel set gains a ${idx}-handle.`, `指数 ${idx} で、${['極小点', '鞍点', '極大点'][idx]}です。そこを越えると、劣位集合に ${idx} ハンドルが付きます。`]],
        };
      }
      const k = r.int(1, 4), idxs = [0, 1, 1, 2].slice(0, k), chi = idxs.reduce((s, i) => s + (i === 1 ? -1 : 1), 0), C = torusCrit(0.8, 90);
      const c = k === 4 ? 3.2 : r2((C[k - 1].value + C[k].value) / 2);
      return {
        q: [`Rising water on the upright torus has passed critical points of index $${idxs.join(', ')}$ so far. What is the Euler characteristic of the part under water?`, `立てたトーラスで、上がっていく水面がこれまでに指数 $${idxs.join(', ')}$ の臨界点を越えました。水面下の部分のオイラー標数はいくらですか。`],
        a: { type: 'int', v: chi },
        hint: ['A $\\lambda$-handle changes $\\chi$ by $(-1)^\\lambda$.', '$\\lambda$ ハンドルは $\\chi$ を $(-1)^\\lambda$ だけ変えます。'],
        sol: [[`Each critical point of index $\\lambda$ attaches a $\\lambda$-cell, which adds $(-1)^\\lambda$ to $\\chi$: $${idxs.map((i) => (i === 1 ? '-1' : '+1')).join(' ').replace(/^\+/, '')} = ${chi}$.`, `指数 $\\lambda$ の臨界点ごとに $\\lambda$ 胞体が付き、$\\chi$ に $(-1)^\\lambda$ が加わります。$${idxs.map((i) => (i === 1 ? '-1' : '+1')).join(' ').replace(/^\+/, '')} = ${chi}$ です。`],
          [`The part under water is ${[null, 'a disc', 'an annulus', 'a torus with a hole', 'the whole torus'][k]}, and its Euler characteristic is indeed $${chi}$.`, `水面下の部分は${[null, '円板', '円環', '穴の開いたトーラス', 'トーラス全体'][k]}で、オイラー標数は確かに $${chi}$ です。`]],
        set: { tilt: 90, rr: 0.8, c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([0.6, 0.8, 1, 1.2]), deg = r.pick([30, 45, 60, 20, 70]), C = torusCrit(rr, deg), p = r.pick(C);
        const sb = Math.sin(deg * PI / 180);
        return {
          q: [`The torus $R = 2$, $r = ${n(rr)}$ is tilted so that its axis makes the angle $\\beta = ${deg}^\\circ$ with the vertical. Its critical heights are $\\pm R\\sin\\beta \\pm r$. What is the height of ${p.en}? Two decimals.`, `トーラス $R = 2$、$r = ${n(rr)}$ を、軸が鉛直方向と角 $\\beta = ${deg}^\\circ$ をなすように傾けます。臨界点の高さは $\\pm R\\sin\\beta \\pm r$ です。${p.ja}の高さはいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: p.value, tol: 0.006 },
          hint: ['The minimum is $-R\\sin\\beta - r$, the maximum $R\\sin\\beta + r$; the saddles are $\\pm(R\\sin\\beta - r)$.', '極小点は $-R\\sin\\beta - r$、極大点は $R\\sin\\beta + r$、鞍点は $\\pm(R\\sin\\beta - r)$ です。'],
          sol: [[`$R\\sin\\beta = 2\\sin ${deg}^\\circ = ${n(R * sb, 4)}$.`, `$R\\sin\\beta = 2\\sin ${deg}^\\circ = ${n(R * sb, 4)}$ です。`],
            [`${p.en.charAt(0).toUpperCase() + p.en.slice(1)} is at $${p.s < 0 ? '-' : ''}R\\sin\\beta ${p.e < 0 ? '-' : '+'} r = ${n(p.value, 4)}$.`, `${p.ja}は $${p.s < 0 ? '-' : ''}R\\sin\\beta ${p.e < 0 ? '-' : '+'} r = ${n(p.value, 4)}$ にあります。`],
            [`Tilting moves every critical point but keeps four of them, of indices $0, 1, 1, 2$, as long as $\\beta > 0$.`, `傾けると臨界点はすべて動きますが、$\\beta > 0$ であるかぎり指数 $0, 1, 1, 2$ の 4 個のままです。`]],
          set: { tilt: deg, rr, c: r2(p.value) },
        };
      }
      if (form === 1) {
        const rr = r.pick([0.6, 0.8, 1, 1.2]), deg = r.pick([40, 50, 60, 75, 90]), C = torusCrit(rr, deg);
        const gaps = [[C[0].value - 0.5, 0], [(C[0].value + C[1].value) / 2, 1], [(C[1].value + C[2].value) / 2, 2], [(C[2].value + C[3].value) / 2, 3], [C[3].value + 0.4, 4]].filter((g, i) => i === 0 || i === 4 || C[i].value - C[i - 1].value > 0.2);
        const [c0, k] = r.pick(gaps), c = r2(c0), b = BETTI[k], which = r.int(0, 1);
        return {
          q: [`For the torus $R = 2$, $r = ${n(rr)}$ at tilt $\\beta = ${deg}^\\circ$, the water stands at $c = ${n(c)}$. What is ${which ? 'the first Betti number $b_1$' : 'the Euler characteristic $\\chi$'} of the sublevel set $\\{f \\le c\\}$?`, `傾き $\\beta = ${deg}^\\circ$ のトーラス $R = 2$、$r = ${n(rr)}$ で、水位が $c = ${n(c)}$ にあります。劣位集合 $\\{f \\le c\\}$ の${which ? '1 次ベッチ数 $b_1$' : 'オイラー標数 $\\chi$'}はいくらですか。`],
          a: { type: 'int', v: which ? b[1] : b[0] - b[1] + b[2] },
          hint: ['List the critical heights $\\pm R\\sin\\beta \\pm r$ and count how many lie below $c$.', '臨界点の高さ $\\pm R\\sin\\beta \\pm r$ を並べ、$c$ より下にあるものを数えます。'],
          sol: [[`The critical heights are $${C.map((p) => n(p.value, 3)).join(',\\ ')}$, of indices $0, 1, 1, 2$. Below $c = ${n(c)}$ lie ${k} of them.`, `臨界点の高さは $${C.map((p) => n(p.value, 3)).join(',\\ ')}$ で、指数は $0, 1, 1, 2$ です。$c = ${n(c)}$ より下にあるのは ${k} 個です。`],
            [`Attaching those handles gives ${['the empty set', 'a disc', 'an annulus', 'a torus with a hole', 'the torus'][k]}, with $(b_0, b_1, b_2) = (${b.join(', ')})$.`, `それらのハンドルを付けると${['空集合', '円板', '円環', '穴の開いたトーラス', 'トーラス'][k]}になり、$(b_0, b_1, b_2) = (${b.join(', ')})$ です。`],
            [which ? `So $b_1 = ${b[1]}$: the number of independent loops under water.` : `So $\\chi = ${b[0]} - ${b[1]} + ${b[2]} = ${b[0] - b[1] + b[2]}$, the alternating count of the handles.`, which ? `したがって $b_1 = ${b[1]}$ で、これは水面下の独立なループの数です。` : `したがって $\\chi = ${b[0]} - ${b[1]} + ${b[2]} = ${b[0] - b[1] + b[2]}$ で、ハンドルの交代和に一致します。`]],
          set: { tilt: deg, rr, c },
        };
      }
      const rr = r.pick([0.5, 0.6, 0.8, 1, 1.2, 1.4]), beta = Math.asin(rr / R) * 180 / PI;
      return {
        q: [`For the torus $R = 2$, $r = ${n(rr)}$, at what tilt $\\beta$ (in degrees, $0 < \\beta \\le 90$) do the two saddles sit at the same height? One decimal.`, `トーラス $R = 2$、$r = ${n(rr)}$ で、二つの鞍点がちょうど同じ高さになる傾き $\\beta$（度、$0 < \\beta \\le 90$）はいくらですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: beta, tol: 0.06, unit: ['°', '°'] },
        hint: ['The saddles are at $\\pm(R\\sin\\beta - r)$.', '鞍点は $\\pm(R\\sin\\beta - r)$ にあります。'],
        sol: [[`The two saddle heights $R\\sin\\beta - r$ and $-(R\\sin\\beta - r)$ are equal exactly when both are $0$, that is $\\sin\\beta = r/R = ${n(rr / R)}$.`, `二つの鞍点の高さ $R\\sin\\beta - r$ と $-(R\\sin\\beta - r)$ が等しくなるのは、両方が $0$ のとき、つまり $\\sin\\beta = r/R = ${n(rr / R)}$ のときです。`],
          [`So $\\beta = \\arcsin ${n(rr / R)} = ${n(beta, 2)}^\\circ$. The function is still Morse there, but two 1-handles are attached at the same level, and $b_1$ jumps from 0 to 2.`, `したがって $\\beta = \\arcsin ${n(rr / R)} = ${n(beta, 2)}^\\circ$ です。そこでも関数はモースですが、1 ハンドルが二つ同じ高さで付き、$b_1$ は 0 から 2 へ跳びます。`]],
        set: { tilt: Math.round(beta), rr, c: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const rr = r.pick([0.5, 0.6, 0.8, 1, 1.2]), up = r.chance(0.5);
        return {
          q: [`For the torus $R = 2$, $r = ${n(rr)}$, write the height of the ${up ? 'upper' : 'lower'} saddle as a function of the tilt $\\beta$ (in radians), for tilts with $\\sin\\beta > r/R$.`, `トーラス $R = 2$、$r = ${n(rr)}$ で、$\\sin\\beta > r/R$ となる傾きについて、${up ? '高いほう' : '低いほう'}の鞍点の高さを傾き $\\beta$（ラジアン）の関数として書いてください。`],
          a: { type: 'expr', v: up ? `2*sin(b) - ${rr}` : `${rr} - 2*sin(b)`, vars: ['b'], dom: { b: [Math.asin(rr / R) + 0.05, 1.55] }, lhs: ['$h(\\beta) =$', '$h(\\beta) =$'] },
          hint: ['Critical points have $u = \\pm\\pi/2$ and $(\\cos v, \\sin v) = \\pm(s\\sin\\beta, \\cos\\beta)$; the value is $sR\\sin\\beta \\pm r$. Type $\\beta$ as b.', '臨界点では $u = \\pm\\pi/2$、$(\\cos v, \\sin v) = \\pm(s\\sin\\beta, \\cos\\beta)$ で、値は $sR\\sin\\beta \\pm r$ です。$\\beta$ は b と入力します。'],
          sol: [[`The height is $f = (R + r\\cos v)\\sin u\\sin\\beta + r\\sin v\\cos\\beta$. Setting $f_u = 0$ gives $\\cos u = 0$, so $\\sin u = s = \\pm 1$.`, `高さは $f = (R + r\\cos v)\\sin u\\sin\\beta + r\\sin v\\cos\\beta$ です。$f_u = 0$ から $\\cos u = 0$、つまり $\\sin u = s = \\pm 1$ です。`],
            [`Then $f_v = 0$ gives $(\\cos v, \\sin v) = \\varepsilon(s\\sin\\beta, \\cos\\beta)$, and $f = sR\\sin\\beta + \\varepsilon r$. The index is $1$ when exactly one of $s, \\varepsilon$ is $+1$.`, `次に $f_v = 0$ から $(\\cos v, \\sin v) = \\varepsilon(s\\sin\\beta, \\cos\\beta)$ となり、$f = sR\\sin\\beta + \\varepsilon r$ です。$s, \\varepsilon$ のちょうど一方が $+1$ のとき指数は $1$ です。`],
            [`The ${up ? 'upper' : 'lower'} saddle is $${up ? `2\\sin\\beta - ${n(rr)}` : `${n(rr)} - 2\\sin\\beta`}$ (for $\\sin\\beta > r/R$). The two saddles trade places at $\\sin\\beta = r/R$.`, `${up ? '高いほう' : '低いほう'}の鞍点は $${up ? `2\\sin\\beta - ${n(rr)}` : `${n(rr)} - 2\\sin\\beta`}$ です（$\\sin\\beta > r/R$ のとき）。$\\sin\\beta = r/R$ で二つの鞍点は入れ替わります。`]],
          set: { tilt: 60, rr, c: r2(up ? 2 * Math.sin(PI / 3) - rr : rr - 2 * Math.sin(PI / 3)) },
        };
      }
      if (form === 1) {
        const g = r.int(0, 4), mins = r.int(1, 4), maxs = r.int(1, 4), s = mins + maxs - (2 - 2 * g);
        return {
          q: [`A Morse function on a closed orientable surface of genus $${g}$ has $${mins}$ minima and $${maxs}$ maxima. How many saddle points does it have?`, `種数 $${g}$ の向き付け可能な閉曲面上のモース関数が、極小点を $${mins}$ 個、極大点を $${maxs}$ 個もちます。鞍点はいくつありますか。`],
          a: { type: 'int', v: s },
          hint: ['The alternating count of critical points is the Euler characteristic $2 - 2g$.', '臨界点の交代和はオイラー標数 $2 - 2g$ です。'],
          sol: [[`Building the surface from handles gives $\\#\\min - \\#\\text{saddle} + \\#\\max = \\chi = 2 - 2g = ${2 - 2 * g}$.`, `ハンドルから曲面を組み立てると $\\#\\min - \\#\\text{saddle} + \\#\\max = \\chi = 2 - 2g = ${2 - 2 * g}$ となります。`],
            [`So $\\#\\text{saddle} = ${mins} + ${maxs} - (${2 - 2 * g}) = ${s}$.`, `したがって $\\#\\text{saddle} = ${mins} + ${maxs} - (${2 - 2 * g}) = ${s}$ です。`],
            [`The number does not depend on the function, only on the surface: the upright torus has $1 + 1 - 0 = 2$ saddles.`, `この数は関数によらず、曲面だけで決まります。立てたトーラスなら鞍点は $1 + 1 - 0 = 2$ 個です。`]],
          ...(g === 1 && mins === 1 && maxs === 1 ? { set: { tilt: 90, rr: 0.8, c: 0 } } : {}),
        };
      }
      if (form === 2) {
        return {
          q: ['Lying flat ($\\beta = 0$), the height on the torus is $f = r\\sin v$. Why is it not a Morse function?', 'トーラスを寝かせると（$\\beta = 0$）、高さは $f = r\\sin v$ です。これがモース関数でないのはなぜですか。'],
          a: { type: 'choice', opts: [['Its critical points form two whole circles, and the Hessian is degenerate along them', '臨界点が 2 本の円周をまるごと作り、その上でヘッセ行列が退化しているから'], ['It has more than four critical points, and a Morse function on the torus has exactly four', '臨界点が 4 個より多いが、トーラス上のモース関数の臨界点はちょうど 4 個だから'], ['Its two saddles are at the same height', '二つの鞍点が同じ高さにあるから'], ['It has no critical points at all', '臨界点がまったくないから']], v: 0 },
          hint: ['Compute $f_u$ and $f_{uu}$ for $f = r\\sin v$.', '$f = r\\sin v$ について $f_u$ と $f_{uu}$ を計算します。'],
          sol: [['$f_u = 0$ everywhere and $f_v = r\\cos v$ vanishes on $v = \\pm\\pi/2$: the top and bottom circles are entirely critical.', '$f_u$ は至るところ 0 で、$f_v = r\\cos v$ は $v = \\pm\\pi/2$ で 0 になります。上と下の円周はまるごと臨界点です。'],
            ['There $f_{uu} = 0$, so the Hessian has a zero eigenvalue and the points are degenerate. Morse functions may have many critical points, and equal critical values are allowed; what they forbid is degeneracy.', 'そこでは $f_{uu} = 0$ なので、ヘッセ行列は固有値 0 をもち、点は退化しています。モース関数は臨界点をいくつもってもよく、臨界値が等しくてもかまいません。禁じられているのは退化だけです。']],
          set: { tilt: 0, rr: 0.8, c: 0 },
        };
      }
      const rr = r.pick([0.6, 0.8, 1, 1.2]), deg = r.pick([30, 45, 60, 90]), sb = Math.sin(deg * PI / 180), det = rr * sb * (R + rr * sb);
      return {
        q: [`For the torus $R = 2$, $r = ${n(rr)}$ at tilt $\\beta = ${deg}^\\circ$, compute the Hessian determinant $f_{uu}f_{vv} - f_{uv}^2$ of the height at the maximum, in the coordinates $(u, v)$. Three decimals.`, `傾き $\\beta = ${deg}^\\circ$ のトーラス $R = 2$、$r = ${n(rr)}$ で、極大点における高さのヘッセ行列式 $f_{uu}f_{vv} - f_{uv}^2$ を、座標 $(u, v)$ で計算してください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: det, tol: 0.0015 },
        hint: ['At the maximum $u = \\pi/2$ and $(\\cos v, \\sin v) = (\\sin\\beta, \\cos\\beta)$.', '極大点では $u = \\pi/2$、$(\\cos v, \\sin v) = (\\sin\\beta, \\cos\\beta)$ です。'],
        sol: [[`$f_{uu} = -(R + r\\cos v)\\sin u\\sin\\beta = -\\sin\\beta\\,(R + r\\sin\\beta) = ${n(-sb * (R + rr * sb), 4)}$, and $f_{uv} = -r\\sin v\\cos u\\sin\\beta = 0$ since $\\cos u = 0$.`, `$f_{uu} = -(R + r\\cos v)\\sin u\\sin\\beta = -\\sin\\beta\\,(R + r\\sin\\beta) = ${n(-sb * (R + rr * sb), 4)}$ で、$\\cos u = 0$ なので $f_{uv} = -r\\sin v\\cos u\\sin\\beta = 0$ です。`],
          [`$f_{vv} = -r(\\cos v\\sin\\beta + \\sin v\\cos\\beta) = -r(\\sin^2\\beta + \\cos^2\\beta) = -${n(rr)}$.`, `$f_{vv} = -r(\\cos v\\sin\\beta + \\sin v\\cos\\beta) = -r(\\sin^2\\beta + \\cos^2\\beta) = -${n(rr)}$ です。`],
          [`The determinant is $r\\sin\\beta\\,(R + r\\sin\\beta) = ${n(det, 4)} > 0$ with both entries negative: a nondegenerate maximum. It tends to $0$ as $\\beta \\to 0$, where the function stops being Morse.`, `行列式は $r\\sin\\beta\\,(R + r\\sin\\beta) = ${n(det, 4)} > 0$ で、対角成分はどちらも負なので、非退化な極大点です。$\\beta \\to 0$ で 0 に近づき、そこで関数はモースでなくなります。`]],
        set: { tilt: deg, rr, c: r2(R * sb + rr) },
      };
    },
  ];

  /* ---------------- morse-landscape ---------------- */
  const KIND = [['a local minimum', '極小点'], ['a saddle', '鞍点'], ['a local maximum', '極大点'], ['degenerate: the test says nothing', '退化：この判定では何もわからない']];
  const kindOpts = () => KIND.map((k) => [k[0].charAt(0).toUpperCase() + k[0].slice(1), k[1]]);
  Q['morse-landscape'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(-4, 4), b = r.nz(-4, 4), c = r.chance(0.4) ? r.nz(-3, 3) : 0;
        const H = [2 * a, c, 2 * b], det = H[0] * H[2] - c * c, tr = H[0] + H[2], ans = det < 0 ? 1 : det === 0 ? 3 : tr > 0 ? 0 : 2;
        const fx = terms([[a, 'x^2'], [c, 'xy'], [b, 'y^2']]);
        return {
          q: [`What kind of critical point does $f(x,y) = ${fx}$ have at the origin?`, `$f(x,y) = ${fx}$ は原点でどのような臨界点をもちますか。`],
          a: { type: 'choice', opts: kindOpts(), v: ans, fixed: true },
          hint: ['Write down the Hessian; its determinant and trace decide.', 'ヘッセ行列を書きます。行列式と跡で決まります。'],
          sol: [[`The Hessian is $H = ${mat([[H[0], H[1]], [H[1], H[2]]])}$, with $\\det H = ${det}$ and $\\operatorname{tr} H = ${tr}$.`, `ヘッセ行列は $H = ${mat([[H[0], H[1]], [H[1], H[2]]])}$ で、$\\det H = ${det}$、$\\operatorname{tr} H = ${tr}$ です。`],
            [det < 0 ? 'A negative determinant means eigenvalues of opposite signs: a saddle, index 1.' : det === 0 ? 'A zero determinant means a zero eigenvalue: the point is degenerate, and the second derivative test is silent. It is not a Morse critical point.' : tr > 0 ? 'A positive determinant and positive trace mean two positive eigenvalues: a minimum, index 0.' : 'A positive determinant and negative trace mean two negative eigenvalues: a maximum, index 2.',
              det < 0 ? '行列式が負なので固有値の符号は逆で、鞍点（指数 1）です。' : det === 0 ? '行列式が 0 なので固有値 0 があり、点は退化しています。2 階微分による判定は何も言いません。モースの意味の臨界点ではありません。' : tr > 0 ? '行列式と跡がともに正なので固有値は二つとも正で、極小点（指数 0）です。' : '行列式が正で跡が負なので固有値は二つとも負で、極大点（指数 2）です。']],
        };
      }
      if (form === 1) {
        const p = r.nz(-5, 5), q = r.int(-4, 4), s = r.nz(-5, 5), det = p * s - q * q;
        if (det === 0) return Q['morse-landscape'][0](r);
        const tr = p + s, idx = det < 0 ? 1 : tr > 0 ? 0 : 2;
        return {
          q: [`At a critical point the Hessian is $${mat([[p, q], [q, s]])}$. What is the Morse index?`, `ある臨界点でヘッセ行列が $${mat([[p, q], [q, s]])}$ です。モース指数はいくつですか。`],
          a: { type: 'int', v: idx },
          hint: ['The index is the number of negative eigenvalues. For a $2\\times2$ symmetric matrix the sign of the determinant tells whether they differ in sign.', '指数は負の固有値の個数です。2 次の対称行列では、行列式の符号で固有値の符号が異なるかどうかがわかります。'],
          sol: [[`$\\det = ${p}\\cdot${s < 0 ? `(${s})` : s} - ${q < 0 ? `(${q})` : q}^2 = ${det}$ and $\\operatorname{tr} = ${tr}$.`, `$\\det = ${p}\\cdot${s < 0 ? `(${s})` : s} - ${q < 0 ? `(${q})` : q}^2 = ${det}$、$\\operatorname{tr} = ${tr}$ です。`],
            [det < 0 ? 'Opposite signs: one negative eigenvalue, index 1, a saddle.' : tr > 0 ? 'Both eigenvalues positive: index 0, a minimum.' : 'Both eigenvalues negative: index 2, a maximum.', det < 0 ? '符号が逆なので負の固有値は一つで、指数 1 の鞍点です。' : tr > 0 ? '固有値は二つとも正で、指数 0 の極小点です。' : '固有値は二つとも負で、指数 2 の極大点です。']],
        };
      }
      const mins = r.int(1, 5), maxs = r.int(0, 5), s = mins + maxs - 1;
      return {
        q: [`A Morse function on a disc has its gradient pointing outward all along the boundary circle. It has $${mins}$ minima and $${maxs}$ maxima. How many saddles does it have?`, `円板上のモース関数で、勾配が境界の円周全体で外向きです。極小点が $${mins}$ 個、極大点が $${maxs}$ 個あります。鞍点はいくつありますか。`],
        a: { type: 'int', v: s },
        hint: ['The alternating count equals the Euler characteristic of the disc.', '交代和は円板のオイラー標数に等しくなります。'],
        sol: [[`With the gradient outward on the boundary, $\\#\\min - \\#\\text{saddle} + \\#\\max = \\chi(D) = 1$.`, `勾配が境界で外向きなので、$\\#\\min - \\#\\text{saddle} + \\#\\max = \\chi(D) = 1$ です。`],
          [`So $\\#\\text{saddle} = ${mins} + ${maxs} - 1 = ${s}$. Every extra hill or pit drags a pass along with it.`, `したがって $\\#\\text{saddle} = ${mins} + ${maxs} - 1 = ${s}$ です。山や窪地が一つ増えるたびに、峠も一つ増えます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.int(1, 3), p = s * s, q = r.nz(-3, 3), which = r.int(0, 1);
        const fx = `x^3 - ${3 * p}x ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y^2`;
        // q > 0: (s,0) min, (-s,0) saddle; q < 0: (s,0) saddle, (-s,0) max
        const sadX = q > 0 ? -s : s, sadV = sadX ** 3 - 3 * p * sadX, other = q > 0 ? [s, 0] : [-s, 2], othV = other[0] ** 3 - 3 * p * other[0];
        return {
          q: [which ? `The function $f(x,y) = ${fx}$ has two critical points. What is the value of $f$ at the one that is not a saddle?` : `The function $f(x,y) = ${fx}$ has two critical points. What is the value of $f$ at its saddle?`, which ? `関数 $f(x,y) = ${fx}$ には臨界点が二つあります。鞍点でないほうでの $f$ の値はいくらですか。` : `関数 $f(x,y) = ${fx}$ には臨界点が二つあります。鞍点での $f$ の値はいくらですか。`],
          a: { type: 'int', v: which ? othV : sadV },
          hint: ['Solve $f_x = 3x^2 - 3p = 0$ and $f_y = 0$, then look at the signs of $f_{xx} = 6x$ and $f_{yy}$.', '$f_x = 3x^2 - 3p = 0$ と $f_y = 0$ を解き、$f_{xx} = 6x$ と $f_{yy}$ の符号を見ます。'],
          sol: [[`$f_x = 3x^2 - ${3 * p} = 0$ gives $x = \\pm ${s}$, and $f_y = ${2 * q}y = 0$ gives $y = 0$.`, `$f_x = 3x^2 - ${3 * p} = 0$ から $x = \\pm ${s}$、$f_y = ${2 * q}y = 0$ から $y = 0$ です。`],
            [`The Hessian is diagonal with entries $6x$ and $${2 * q}$. At $(${s}, 0)$ they are $${6 * s}$ and $${2 * q}$; at $(${-s}, 0)$ they are $${-6 * s}$ and $${2 * q}$. So $(${sadX}, 0)$ is the saddle and $(${other[0]}, 0)$ is a ${other[1] === 0 ? 'minimum' : 'maximum'}.`, `ヘッセ行列は対角成分 $6x$ と $${2 * q}$ の対角行列です。$(${s}, 0)$ では $${6 * s}$ と $${2 * q}$、$(${-s}, 0)$ では $${-6 * s}$ と $${2 * q}$ です。したがって $(${sadX}, 0)$ が鞍点、$(${other[0]}, 0)$ は${other[1] === 0 ? '極小点' : '極大点'}です。`],
            [`$f(${which ? other[0] : sadX}, 0) = ${which ? othV : sadV}$. One saddle and one extremum: the alternating count is $${other[1] === 0 ? '1 - 1 + 0' : '0 - 1 + 1'} = 0$, as it must be for a pair that can cancel.`, `$f(${which ? other[0] : sadX}, 0) = ${which ? othV : sadV}$ です。鞍点一つと極値一つで、交代和は $${other[1] === 0 ? '1 - 1 + 0' : '0 - 1 + 1'} = 0$ です。打ち消し合える対はこうでなければなりません。`]],
        };
      }
      if (form === 1) {
        const a = r.int(1, 3), b = r.int(1, 4), det = -8 * a * a * b, ask = r.int(0, 1);
        return {
          q: [ask ? `Let $f(x,y) = (x^2 - ${a * a})^2 + ${b}y^2$. How many local minima does $f$ have?` : `Let $f(x,y) = (x^2 - ${a * a})^2 + ${b}y^2$. What is the Hessian determinant of $f$ at the origin?`, ask ? `$f(x,y) = (x^2 - ${a * a})^2 + ${b}y^2$ とします。$f$ の極小点はいくつありますか。` : `$f(x,y) = (x^2 - ${a * a})^2 + ${b}y^2$ とします。原点での $f$ のヘッセ行列式はいくらですか。`],
          a: { type: 'int', v: ask ? 2 : det },
          hint: ['$f_x = 4x(x^2 - a^2)$ and $f_{xx} = 12x^2 - 4a^2$.', '$f_x = 4x(x^2 - a^2)$、$f_{xx} = 12x^2 - 4a^2$ です。'],
          sol: [[`$f_x = 4x(x^2 - ${a * a})$ and $f_y = ${2 * b}y$ vanish at $(0, 0)$ and $(\\pm ${a}, 0)$.`, `$f_x = 4x(x^2 - ${a * a})$ と $f_y = ${2 * b}y$ は $(0, 0)$ と $(\\pm ${a}, 0)$ で 0 になります。`],
            [`$f_{xx} = 12x^2 - ${4 * a * a}$ and $f_{yy} = ${2 * b}$. At the origin $\\det H = (${-4 * a * a})(${2 * b}) = ${det} < 0$: a saddle. At $(\\pm ${a}, 0)$, $f_{xx} = ${8 * a * a} > 0$: two minima.`, `$f_{xx} = 12x^2 - ${4 * a * a}$、$f_{yy} = ${2 * b}$ です。原点では $\\det H = (${-4 * a * a})(${2 * b}) = ${det} < 0$ で鞍点、$(\\pm ${a}, 0)$ では $f_{xx} = ${8 * a * a} > 0$ で極小点が二つです。`],
            ['Two minima and one saddle: $2 - 1 + 0 = 1$, the Euler characteristic of a large disc on which $f$ grows outward. Two basins and the pass between them.', '極小点二つと鞍点一つで $2 - 1 + 0 = 1$ となり、$f$ が外向きに増える大きな円板のオイラー標数に一致します。二つの盆地とそのあいだの峠です。']],
        };
      }
      const vals = [], kinds = [];
      const nm = r.int(2, 3), ns = r.int(nm - 1, 3), nM = ns - nm + 1;
      for (let i = 0; i < nm; i++) { vals.push(r2(-1.5 + 0.4 * i + r.real(0, 0.2, 2))); kinds.push(0); }
      for (let i = 0; i < ns; i++) { vals.push(r2(0.1 + 0.5 * i + r.real(0, 0.2, 2))); kinds.push(1); }
      for (let i = 0; i < nM; i++) { vals.push(r2(1.9 + 0.3 * i + r.real(0, 0.2, 2))); kinds.push(2); }
      const c = r.pick([-0.4, 0.05, 0.7, 1.3, 1.85, 2.6].filter((x) => vals.every((v) => Math.abs(v - x) > 0.04)));
      const chi = vals.reduce((s, v, i) => s + (v <= c ? (kinds[i] === 1 ? -1 : 1) : 0), 0);
      const list = vals.map((v, i) => `${['m', 's', 'M'][kinds[i]]}: ${n(v)}`).join(',\\ ');
      return {
        q: [`A landscape on a disc (gradient outward on the boundary) has critical values $${list}$, where m, s, M mark minima, saddles and maxima. What is the Euler characteristic of $\\{f \\le ${n(c)}\\}$?`, `円板上の地形（境界で勾配は外向き）の臨界値が $${list}$ です。m、s、M はそれぞれ極小点、鞍点、極大点を表します。$\\{f \\le ${n(c)}\\}$ のオイラー標数はいくらですか。`],
        a: { type: 'int', v: chi },
        hint: ['Count the critical points below the level, with sign $(-1)^{\\text{index}}$.', '水位より下の臨界点を、符号 $(-1)^{\\text{指数}}$ を付けて数えます。'],
        sol: [[`Below $c = ${n(c)}$: ${kinds.map((k, i) => (vals[i] <= c ? 1 : 0)).reduce((a, b) => a + b, 0)} critical points, ${kinds.filter((k, i) => vals[i] <= c && k === 0).length} minima, ${kinds.filter((k, i) => vals[i] <= c && k === 1).length} saddles and ${kinds.filter((k, i) => vals[i] <= c && k === 2).length} maxima.`, `$c = ${n(c)}$ より下には臨界点が ${kinds.map((k, i) => (vals[i] <= c ? 1 : 0)).reduce((a, b) => a + b, 0)} 個あり、極小点 ${kinds.filter((k, i) => vals[i] <= c && k === 0).length} 個、鞍点 ${kinds.filter((k, i) => vals[i] <= c && k === 1).length} 個、極大点 ${kinds.filter((k, i) => vals[i] <= c && k === 2).length} 個です。`],
          [`Each one attached a cell of its index, so $\\chi = ${chi}$. If $\\chi$ is less than the number of pieces, the difference counts the holes.`, `それぞれが指数の次元の胞体を付けるので、$\\chi = ${chi}$ です。$\\chi$ が成分の数より小さければ、その差が穴の数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 1);
        return {
          q: [kind ? 'For $f_t(x,y) = x^3 - tx + y^2$ with $t > 0$, write the difference $f(\\text{saddle}) - f(\\text{minimum})$ of the two critical values as a function of $t$.' : 'For $f_t(x,y) = x^3 - tx + y^2$ with $t > 0$, write the distance between the two critical points as a function of $t$.', kind ? '$t > 0$ のとき $f_t(x,y) = x^3 - tx + y^2$ について、二つの臨界値の差 $f(\\text{鞍点}) - f(\\text{極小点})$ を $t$ の関数として書いてください。' : '$t > 0$ のとき $f_t(x,y) = x^3 - tx + y^2$ について、二つの臨界点の距離を $t$ の関数として書いてください。'],
          a: { type: 'expr', v: kind ? '4*(t/3)*sqrt(t/3)' : '2*sqrt(t/3)', vars: ['t'], dom: { t: [0.2, 5] }, lhs: kind ? ['$\\Delta f(t) =$', '$\\Delta f(t) =$'] : ['$d(t) =$', '$d(t) =$'] },
          hint: ['$f_x = 3x^2 - t$ and $f_y = 2y$.', '$f_x = 3x^2 - t$、$f_y = 2y$ です。'],
          sol: [['The critical points are $(\\pm\\sqrt{t/3}, 0)$. At $x = \\sqrt{t/3}$, $f_{xx} = 6x > 0$ and $f_{yy} = 2 > 0$: a minimum; at $x = -\\sqrt{t/3}$ a saddle.', '臨界点は $(\\pm\\sqrt{t/3}, 0)$ です。$x = \\sqrt{t/3}$ では $f_{xx} = 6x > 0$、$f_{yy} = 2 > 0$ で極小点、$x = -\\sqrt{t/3}$ では鞍点です。'],
            [kind ? 'At a critical point $f = x^3 - tx = x(x^2 - t) = -\\tfrac{2t}{3}x$, so the saddle has $\\tfrac{2t}{3}\\sqrt{t/3}$ and the minimum $-\\tfrac{2t}{3}\\sqrt{t/3}$; the difference is $\\tfrac{4t}{3}\\sqrt{t/3} = 4(t/3)^{3/2}$.' : 'They lie on the $x$ axis, $2\\sqrt{t/3}$ apart.', kind ? '臨界点では $f = x^3 - tx = x(x^2 - t) = -\\tfrac{2t}{3}x$ なので、鞍点では $\\tfrac{2t}{3}\\sqrt{t/3}$、極小点では $-\\tfrac{2t}{3}\\sqrt{t/3}$ で、差は $\\tfrac{4t}{3}\\sqrt{t/3} = 4(t/3)^{3/2}$ です。' : '二つは $x$ 軸上にあり、距離は $2\\sqrt{t/3}$ です。'],
            ['As $t \\to 0$ the two points run together into the degenerate cusp $x^3 + y^2$ at the origin, and for $t < 0$ there are none: a birth-death pair. The alternating count $1 - 1 = 0$ is the same before and after.', '$t \\to 0$ で二つの点は原点の退化した尖点 $x^3 + y^2$ に合体し、$t < 0$ では臨界点はありません。これが生成消滅の対です。交代和 $1 - 1 = 0$ は前後で変わりません。']],
        };
      }
      if (form === 1) {
        const d = r.pick([0.5, 1, 1.5, 2, 3, 0.8, 1.2]), t = 0.75 * d * d;
        return {
          q: [`For which $t$ are the two critical points of $f_t(x,y) = x^3 - tx + y^2$ exactly $${n(d)}$ apart?`, `$f_t(x,y) = x^3 - tx + y^2$ の二つの臨界点の距離がちょうど $${n(d)}$ になるのは、$t$ がいくらのときですか。`],
          a: { type: 'num', v: t },
          hint: ['The critical points are $(\\pm\\sqrt{t/3}, 0)$.', '臨界点は $(\\pm\\sqrt{t/3}, 0)$ です。'],
          sol: [[`The distance is $2\\sqrt{t/3}$, so $2\\sqrt{t/3} = ${n(d)}$ gives $t/3 = ${n(d * d / 4)}$.`, `距離は $2\\sqrt{t/3}$ なので、$2\\sqrt{t/3} = ${n(d)}$ から $t/3 = ${n(d * d / 4)}$ です。`],
            [`So $t = \\tfrac34 d^2 = ${n(t)}$. The distance grows like $\\sqrt t$: just after a birth the two new critical points move apart very fast.`, `したがって $t = \\tfrac34 d^2 = ${n(t)}$ です。距離は $\\sqrt t$ のように増えるので、生まれた直後の二つの臨界点は非常に速く離れていきます。`]],
        };
      }
      const k = r.nz(-3, 3), which = r.int(0, 2), fxs = [`x^3 ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y^2`, `x^2 ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y^4`, `x^2 ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y^2`];
      const ans = which === 2 ? (k > 0 ? 0 : 1) : 3;
      return {
        q: [`Classify the critical point of $f(x,y) = ${fxs[which]}$ at the origin by the second derivative test.`, `$f(x,y) = ${fxs[which]}$ の原点の臨界点を、2 階微分による判定で分類してください。`],
        a: { type: 'choice', opts: kindOpts(), v: ans, fixed: true },
        hint: ['Compute the Hessian at the origin and its determinant.', '原点でのヘッセ行列とその行列式を計算します。'],
        sol: [[which === 0 ? `$H = ${mat([[0, 0], [0, 2 * k]])}$ since $f_{xx} = 6x = 0$ at the origin: $\\det H = 0$.` : which === 1 ? `$H = ${mat([[2, 0], [0, 0]])}$ since $f_{yy} = ${12 * k}y^2 = 0$ at the origin: $\\det H = 0$.` : `$H = ${mat([[2, 0], [0, 2 * k]])}$ and $\\det H = ${4 * k}$.`, which === 0 ? `原点では $f_{xx} = 6x = 0$ なので $H = ${mat([[0, 0], [0, 2 * k]])}$、$\\det H = 0$ です。` : which === 1 ? `原点では $f_{yy} = ${12 * k}y^2 = 0$ なので $H = ${mat([[2, 0], [0, 0]])}$、$\\det H = 0$ です。` : `$H = ${mat([[2, 0], [0, 2 * k]])}$ で、$\\det H = ${4 * k}$ です。`],
          [which === 2 ? (k > 0 ? 'Positive determinant, positive trace: a nondegenerate minimum.' : 'Negative determinant: a nondegenerate saddle.') : `The point is degenerate: the test cannot decide, and $f$ is not Morse there. ${which === 0 ? 'This is the cusp where a saddle and a minimum are born or die.' : (k > 0 ? 'In fact it is a minimum, but a flat one.' : 'In fact it behaves like a saddle, but a flat one.')}`, which === 2 ? (k > 0 ? '行列式も跡も正なので、非退化な極小点です。' : '行列式が負なので、非退化な鞍点です。') : `点は退化しているので判定できず、$f$ はそこでモースではありません。${which === 0 ? 'これは鞍点と極小点が生まれたり消えたりする尖点です。' : (k > 0 ? '実際には極小点ですが、平らな極小点です。' : '実際には鞍点のようにふるまいますが、平らな鞍点です。')}`]],
      };
    },
  ];

  /* ---------------- morse-complex ---------------- */
  const z2rank = (rows) => {
    const A = rows.map((row) => row.map((x) => x % 2)); let rk = 0; const m = A.length, nn = m ? A[0].length : 0;
    for (let c = 0; c < nn && rk < m; c++) { let p = -1; for (let i = rk; i < m; i++) if (A[i][c]) { p = i; break; } if (p < 0) continue; [A[rk], A[p]] = [A[p], A[rk]]; for (let i = 0; i < m; i++) if (i !== rk && A[i][c]) for (let j = c; j < nn; j++) A[i][j] ^= A[rk][j]; rk++; }
    return rk;
  };
  Q['morse-complex'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 5);
        return {
          q: [`What is the smallest possible number of critical points of a Morse function on a closed orientable surface of genus $${g}$?`, `種数 $${g}$ の向き付け可能な閉曲面上のモース関数がもつ臨界点の個数の最小値はいくつですか。`],
          a: { type: 'int', v: 2 * g + 2 },
          hint: ['The weak Morse inequalities: $n_k \\ge b_k$ for each $k$.', '弱いモースの不等式：各 $k$ について $n_k \\ge b_k$ です。'],
          sol: [[`The Betti numbers are $(b_0, b_1, b_2) = (1, ${2 * g}, 1)$, and $n_k \\ge b_k$, so there are at least $1 + ${2 * g} + 1 = ${2 * g + 2}$ critical points.`, `ベッチ数は $(b_0, b_1, b_2) = (1, ${2 * g}, 1)$ で、$n_k \\ge b_k$ なので臨界点は少なくとも $1 + ${2 * g} + 1 = ${2 * g + 2}$ 個です。`],
            [`The height function of the surface standing on end attains it: one minimum, ${2 * g} saddles, one maximum.${g === 1 ? ' On the torus that is the upright torus.' : ''}`, `曲面を立てて置いたときの高さ関数がこれを実現します。極小点 1 個、鞍点 ${2 * g} 個、極大点 1 個です。${g === 1 ? 'トーラスなら立てたトーラスがそれです。' : ''}`]],
          ...(g === 1 ? { set: { h: 0 } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(0, 7);
        return {
          q: [`Exactly $${k}$ gradient flow lines run from a maximum $p$ down to a saddle $q$. What is the coefficient of $q$ in $\\partial p$ over $\\mathbb Z_2$?`, `極大点 $p$ から鞍点 $q$ へ下る勾配流線がちょうど $${k}$ 本あります。$\\mathbb Z_2$ 係数で、$\\partial p$ における $q$ の係数はいくつですか。`],
          a: { type: 'int', v: k % 2 },
          hint: ['Over $\\mathbb Z_2$ the boundary counts flow lines modulo 2.', '$\\mathbb Z_2$ 係数では、境界は流線の本数を 2 を法として数えます。'],
          sol: [[`$\\partial p = \\sum_q \\#\\{\\text{flow lines } p \\to q\\}\\, q$, with the count taken mod 2: $${k} \\equiv ${k % 2}$.`, `$\\partial p = \\sum_q \\#\\{p \\to q\\ \\text{の流線}\\}\\, q$ で、本数は mod 2 でとります。$${k} \\equiv ${k % 2}$ です。`],
            [k % 2 ? 'An odd count survives: $q$ appears in $\\partial p$, and the two critical points can cancel in homology.' : 'An even count cancels: $q$ does not appear in $\\partial p$. With integer coefficients the flow lines would carry signs, and an even number can still add up to something nonzero.', k % 2 ? '奇数本は残るので、$q$ は $\\partial p$ に現れ、二つの臨界点はホモロジーで打ち消し合えます。' : '偶数本は打ち消し合うので、$q$ は $\\partial p$ に現れません。整数係数なら流線には符号が付き、偶数本でも和が 0 でないことがあります。']],
        };
      }
      const a = r.pick([0.5, 0.6, 0.7, 0.8, 1.2, 1.4]), which = r.int(0, 3), pts = [[0, 0, 1 + a, 'maximum', '極大点'], [0.5, 0.5, -1 - a, 'minimum', '極小点'], [0, 0.5, 1 - a, 'saddle', '鞍点'], [0.5, 0, a - 1, 'saddle', '鞍点']], p = pts[which];
      return {
        q: [`On the torus, $f(x,y) = \\cos 2\\pi x + ${n(a)}\\cos 2\\pi y$. What is the value of $f$ at its critical point $(${p[0] === 0.5 ? '\\tfrac12' : 0}, ${p[1] === 0.5 ? '\\tfrac12' : 0})$?`, `トーラス上で $f(x,y) = \\cos 2\\pi x + ${n(a)}\\cos 2\\pi y$ とします。臨界点 $(${p[0] === 0.5 ? '\\tfrac12' : 0}, ${p[1] === 0.5 ? '\\tfrac12' : 0})$ での $f$ の値はいくらですか。`],
        a: { type: 'num', v: p[2], tol: 1e-6 },
        hint: ['$\\cos 0 = 1$ and $\\cos \\pi = -1$.', '$\\cos 0 = 1$、$\\cos \\pi = -1$ です。'],
        sol: [[`$f = \\cos ${p[0] === 0.5 ? '\\pi' : '0'} + ${n(a)}\\cos ${p[1] === 0.5 ? '\\pi' : '0'} = ${p[0] === 0.5 ? -1 : 1} ${sgnTeX(p[1] === 0.5 ? -a : a)} = ${n(p[2])}$.`, `$f = \\cos ${p[0] === 0.5 ? '\\pi' : '0'} + ${n(a)}\\cos ${p[1] === 0.5 ? '\\pi' : '0'} = ${p[0] === 0.5 ? -1 : 1} ${sgnTeX(p[1] === 0.5 ? -a : a)} = ${n(p[2])}$ です。`],
          [`This point is the ${p[3]}: the four critical values are $1 + a$, $\\pm(1 - a)$ and $-1 - a$.`, `この点は${p[4]}です。4 個の臨界値は $1 + a$、$\\pm(1 - a)$、$-1 - a$ です。`]],
        set: { a, h: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 3), e0 = r.int(0, 2), e2 = r.int(0, 2), n0 = 1 + e0, n2 = 1 + e2, n1 = 2 * g + e0 + e2, ask = r.int(0, 2);
        const b = [1, 2 * g, 1][ask];
        return {
          q: [`A Morse function on a closed surface has $(n_0, n_1, n_2) = (${n0}, ${n1}, ${n2})$ critical points, and its mod 2 boundary maps have ranks $\\operatorname{rk}\\partial_1 = ${e0}$ and $\\operatorname{rk}\\partial_2 = ${e2}$. What is $b_${ask}$?`, `閉曲面上のモース関数の臨界点の個数が $(n_0, n_1, n_2) = (${n0}, ${n1}, ${n2})$ で、mod 2 の境界写像の階数が $\\operatorname{rk}\\partial_1 = ${e0}$、$\\operatorname{rk}\\partial_2 = ${e2}$ です。$b_${ask}$ はいくらですか。`],
          a: { type: 'int', v: b },
          hint: ['$b_k = \\dim\\ker\\partial_k - \\operatorname{rk}\\partial_{k+1} = n_k - \\operatorname{rk}\\partial_k - \\operatorname{rk}\\partial_{k+1}$.', '$b_k = \\dim\\ker\\partial_k - \\operatorname{rk}\\partial_{k+1} = n_k - \\operatorname{rk}\\partial_k - \\operatorname{rk}\\partial_{k+1}$ です。'],
          sol: [[ask === 0 ? `$b_0 = n_0 - \\operatorname{rk}\\partial_1 = ${n0} - ${e0} = 1$.` : ask === 1 ? `$b_1 = n_1 - \\operatorname{rk}\\partial_1 - \\operatorname{rk}\\partial_2 = ${n1} - ${e0} - ${e2} = ${2 * g}$.` : `$b_2 = n_2 - \\operatorname{rk}\\partial_2 = ${n2} - ${e2} = 1$.`, ask === 0 ? `$b_0 = n_0 - \\operatorname{rk}\\partial_1 = ${n0} - ${e0} = 1$ です。` : ask === 1 ? `$b_1 = n_1 - \\operatorname{rk}\\partial_1 - \\operatorname{rk}\\partial_2 = ${n1} - ${e0} - ${e2} = ${2 * g}$ です。` : `$b_2 = n_2 - \\operatorname{rk}\\partial_2 = ${n2} - ${e2} = 1$ です。`],
            [`The homology is $(1, ${2 * g}, 1)$: the surface is ${g === 0 ? 'the sphere' : g === 1 ? 'the torus' : `the closed surface of genus ${g}`}. Each unit of rank removes one cancelling pair of critical points.`, `ホモロジーは $(1, ${2 * g}, 1)$ で、曲面は${g === 0 ? '球面' : g === 1 ? 'トーラス' : `種数 ${g} の閉曲面`}です。階数が 1 増えるごとに、打ち消し合う臨界点の対が一つ消えます。`]],
          ...(g === 1 && e0 === 0 && e2 === 1 ? { set: { h: 1.4 } } : {}),
        };
      }
      if (form === 1) {
        const rows = r.int(2, 3), cols = 2, M = Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.int(0, 3))), rk = z2rank(M);
        return {
          q: [`The flow-line counts from the maxima $p_1, p_2$ (columns) to the saddles (rows) are $${mat(M)}$. What is the rank of $\\partial_2$ over $\\mathbb Z_2$?`, `極大点 $p_1, p_2$（列）から鞍点（行）への流線の本数が $${mat(M)}$ です。$\\mathbb Z_2$ 上での $\\partial_2$ の階数はいくつですか。`],
          a: { type: 'int', v: rk },
          hint: ['Reduce every entry mod 2 first, then row-reduce over $\\mathbb Z_2$.', 'まず各成分を 2 を法として簡約し、それから $\\mathbb Z_2$ 上で行基本変形をします。'],
          sol: [[`Mod 2 the matrix is $${mat(M.map((row) => row.map((x) => x % 2)))}$.`, `mod 2 では行列は $${mat(M.map((row) => row.map((x) => x % 2)))}$ です。`],
            [`${rk === 0 ? 'It is zero' : rk === 1 ? 'Its nonzero columns are equal' : 'Its two columns are different and nonzero'}, so the rank is $${rk}$. That many maxima cancel against saddles in homology.`, `${rk === 0 ? 'これは零行列' : rk === 1 ? '0 でない列はどれも等しい' : '二つの列は異なり、どちらも 0 でない'}ので、階数は $${rk}$ です。その数だけの極大点が、ホモロジーで鞍点と打ち消し合います。`]],
        };
      }
      const a = r.pick([0.5, 0.6, 0.7, 0.8, 1.2, 1.4]), at = r.int(0, 1), det = -16 * PI ** 4 * a;
      return {
        q: [`For $f(x,y) = \\cos 2\\pi x + ${n(a)}\\cos 2\\pi y$ on the torus, compute the Hessian determinant at the saddle $(${at ? '0, \\tfrac12' : '\\tfrac12, 0'})$.`, `トーラス上の $f(x,y) = \\cos 2\\pi x + ${n(a)}\\cos 2\\pi y$ について、鞍点 $(${at ? '0, \\tfrac12' : '\\tfrac12, 0'})$ でのヘッセ行列式を計算してください。`],
        a: { type: 'num', v: det, show: `-16\\pi^4 \\cdot ${n(a)}` },
        hint: ['$f_{xx} = -4\\pi^2\\cos 2\\pi x$, $f_{yy} = -4\\pi^2 a\\cos 2\\pi y$, $f_{xy} = 0$.', '$f_{xx} = -4\\pi^2\\cos 2\\pi x$、$f_{yy} = -4\\pi^2 a\\cos 2\\pi y$、$f_{xy} = 0$ です。'],
        sol: [[at ? `At $(0, \\tfrac12)$: $f_{xx} = -4\\pi^2$ and $f_{yy} = 4\\pi^2 \\cdot ${n(a)}$.` : `At $(\\tfrac12, 0)$: $f_{xx} = 4\\pi^2$ and $f_{yy} = -4\\pi^2 \\cdot ${n(a)}$.`, at ? `$(0, \\tfrac12)$ では $f_{xx} = -4\\pi^2$、$f_{yy} = 4\\pi^2 \\cdot ${n(a)}$ です。` : `$(\\tfrac12, 0)$ では $f_{xx} = 4\\pi^2$、$f_{yy} = -4\\pi^2 \\cdot ${n(a)}$ です。`],
          [`$\\det H = -16\\pi^4 \\cdot ${n(a)} = ${n(det, 4)} < 0$: eigenvalues of opposite signs, a nondegenerate saddle of index 1.`, `$\\det H = -16\\pi^4 \\cdot ${n(a)} = ${n(det, 4)} < 0$ です。固有値の符号が逆なので、指数 1 の非退化な鞍点です。`]],
        set: { a, h: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 3), n0 = r.int(1, 4), n2 = r.int(1, 4), n1 = n0 + n2 - 2 + 2 * g;
        return {
          q: [`A Morse function on the closed orientable surface of genus $${g}$ has $${n0}$ minima and $${n2}$ maxima. Use the strong Morse inequalities to find the number of saddles.`, `種数 $${g}$ の向き付け可能な閉曲面上のモース関数が、極小点を $${n0}$ 個、極大点を $${n2}$ 個もちます。強いモースの不等式を使って、鞍点の個数を求めてください。`],
          a: { type: 'int', v: n1 },
          hint: ['The last strong Morse inequality is an equality: $n_0 - n_1 + n_2 = b_0 - b_1 + b_2$.', '強いモースの不等式の最後のものは等式です。$n_0 - n_1 + n_2 = b_0 - b_1 + b_2$。'],
          sol: [[`$b_0 - b_1 + b_2 = 1 - ${2 * g} + 1 = ${2 - 2 * g}$, so $${n0} - n_1 + ${n2} = ${2 - 2 * g}$.`, `$b_0 - b_1 + b_2 = 1 - ${2 * g} + 1 = ${2 - 2 * g}$ なので、$${n0} - n_1 + ${n2} = ${2 - 2 * g}$ です。`],
            [`Hence $n_1 = ${n1}$. The other inequalities, $n_0 \\ge 1$ and $n_1 - n_0 \\ge b_1 - b_0 = ${2 * g - 1}$, are then automatic: $${n1} - ${n0} = ${n1 - n0}$.`, `したがって $n_1 = ${n1}$ です。ほかの不等式 $n_0 \\ge 1$ と $n_1 - n_0 \\ge b_1 - b_0 = ${2 * g - 1}$ は自動的に成り立ちます。$${n1} - ${n0} = ${n1 - n0}$ です。`]],
        };
      }
      if (form === 1) {
        // the torus with one extra maximum p2 and saddle q3, joined by one flow line
        const ev = () => 2 * r.int(0, 1), od = () => 2 * r.int(0, 1) + 1;
        const d2 = [[ev(), 0], [ev(), 0], [od(), od()]], ask = r.int(0, 1), rk = z2rank(d2), b = ask ? 3 - 0 - rk : 2 - rk;
        return {
          q: [`A Morse function on the torus has one minimum, saddles $q_1, q_2, q_3$ and maxima $p_1, p_2$. Each saddle sends both its descending flow lines to the minimum. The flow-line counts from $(p_1, p_2)$ to $(q_1, q_2, q_3)$ are $${mat(d2)}$ (rows $q_i$). What is $b_${ask ? 1 : 2}$ over $\\mathbb Z_2$?`, `トーラス上のモース関数が、極小点 1 個、鞍点 $q_1, q_2, q_3$、極大点 $p_1, p_2$ をもちます。どの鞍点も下向きの 2 本の流線を極小点へ送ります。$(p_1, p_2)$ から $(q_1, q_2, q_3)$ への流線の本数は $${mat(d2)}$ です（行が $q_i$）。$\\mathbb Z_2$ 係数で $b_${ask ? 1 : 2}$ はいくらですか。`],
          a: { type: 'int', v: b },
          hint: ['Two flow lines to the same minimum count $2 \\equiv 0$, so $\\partial_1 = 0$. Then reduce $\\partial_2$ mod 2.', '同じ極小点への 2 本の流線は $2 \\equiv 0$ と数えるので $\\partial_1 = 0$ です。次に $\\partial_2$ を mod 2 で簡約します。'],
          sol: [['Every saddle has two flow lines to the single minimum, so $\\partial_1 = 0$ and $\\operatorname{rk}\\partial_1 = 0$.', 'どの鞍点も唯一の極小点へ 2 本の流線をもつので、$\\partial_1 = 0$、$\\operatorname{rk}\\partial_1 = 0$ です。'],
            [`Mod 2, $\\partial_2 = ${mat(d2.map((row) => row.map((x) => x % 2)))}$: both columns are $q_3$, so $\\operatorname{rk}\\partial_2 = 1$.`, `mod 2 では $\\partial_2 = ${mat(d2.map((row) => row.map((x) => x % 2)))}$ で、二つの列はどちらも $q_3$ なので $\\operatorname{rk}\\partial_2 = 1$ です。`],
            [ask ? `$b_1 = n_1 - \\operatorname{rk}\\partial_1 - \\operatorname{rk}\\partial_2 = 3 - 0 - 1 = 2$: the extra saddle $q_3 = \\partial p_2$ is a boundary and drops out.` : `$b_2 = n_2 - \\operatorname{rk}\\partial_2 = 2 - 1 = 1$: the cycle is $p_1 + p_2$, the whole torus.`, ask ? `$b_1 = n_1 - \\operatorname{rk}\\partial_1 - \\operatorname{rk}\\partial_2 = 3 - 0 - 1 = 2$ です。余分な鞍点 $q_3$ は $p_2$ の境界になって消えます。` : `$b_2 = n_2 - \\operatorname{rk}\\partial_2 = 2 - 1 = 1$ です。輪体は $p_1 + p_2$、つまりトーラス全体です。`]],
          set: { h: 1.4, a: 0.7, bx: 0.3, by: 0.22 },
        };
      }
      return {
        q: ['A bump creates an extra maximum $p_2$ and an extra saddle $q_3$ on the torus, joined by exactly one flow line. Why does the homology stay $(1, 2, 1)$?', 'こぶによってトーラス上に余分な極大点 $p_2$ と余分な鞍点 $q_3$ ができ、ちょうど 1 本の流線で結ばれています。ホモロジーが $(1, 2, 1)$ のままなのはなぜですか。'],
        a: { type: 'choice', opts: [['One flow line makes $\\partial p_2$ contain $q_3$ with coefficient 1, so the pair cancels: $\\operatorname{rk}\\partial_2$ goes up by one', '1 本の流線のおかげで $\\partial p_2$ は $q_3$ を係数 1 で含み、対が打ち消し合う。$\\operatorname{rk}\\partial_2$ が 1 増える'], ['Because the critical values of $p_2$ and $q_3$ are close together', '$p_2$ と $q_3$ の臨界値が近いから'], ['Because $q_3$ sends its two descending flow lines to the same minimum', '$q_3$ が下向きの 2 本の流線を同じ極小点へ送るから'], ['Because extra critical points do not count in Morse homology', 'モースホモロジーでは余分な臨界点は数えないから']], v: 0 },
        hint: ['Compare $n_k$ with $b_k = n_k - \\operatorname{rk}\\partial_k - \\operatorname{rk}\\partial_{k+1}$.', '$n_k$ と $b_k = n_k - \\operatorname{rk}\\partial_k - \\operatorname{rk}\\partial_{k+1}$ を比べます。'],
        sol: [['Now $(n_0, n_1, n_2) = (1, 3, 2)$. The single flow line from $p_2$ to $q_3$ gives $\\partial p_2 = q_3$ mod 2 (the other saddles get even counts), so $\\operatorname{rk}\\partial_2 = 1$.', '今は $(n_0, n_1, n_2) = (1, 3, 2)$ です。$p_2$ から $q_3$ への 1 本の流線によって mod 2 で $\\partial p_2 = q_3$ となり（ほかの鞍点への本数は偶数）、$\\operatorname{rk}\\partial_2 = 1$ です。'],
          ['$b_2 = 2 - 1 = 1$ and $b_1 = 3 - 0 - 1 = 2$. That $q_3$ also sends two lines to the minimum is true, but it is why $\\partial_1 = 0$, not why the pair cancels; the values of $f$ play no role at all.', '$b_2 = 2 - 1 = 1$、$b_1 = 3 - 0 - 1 = 2$ です。$q_3$ が極小点へ 2 本の流線を送るのは本当ですが、それは $\\partial_1 = 0$ となる理由で、対が打ち消し合う理由ではありません。$f$ の値はまったく関係しません。']],
        set: { h: 1.4, a: 0.7, bx: 0.3, by: 0.22 },
      };
    },
  ];
})();
