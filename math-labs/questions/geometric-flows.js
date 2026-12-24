'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];

  /* ---------------- 1. curve shortening ---------------- */
  Q['gf-curve-shortening'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 12);
        return {
          q: [`A closed curve without crossings encloses the area $${k}\\pi$. After what time does curve shortening flow make it vanish?`, `自分自身と交わらない閉曲線が面積 $${k}\\pi$ を囲んでいます。曲線短縮流でこの曲線が消えるのはどれだけ後ですか。`],
          a: { type: 'num', v: k / 2, show: k % 2 ? `${k}/2` : `${k / 2}` },
          hint: ['Area falls at the constant rate $2\\pi$.', '面積は一定の速さ $2\\pi$ で減ります。'],
          sol: [['$dA/dt = -\\oint\\kappa\\,ds = -2\\pi$, whatever the shape.', '形によらず $dA/dt = -\\oint\\kappa\\,ds = -2\\pi$ です。'], [`$T = ${k}\\pi/2\\pi = ${n(k / 2)}$. A circle of the same area vanishes at the same moment.`, `$T = ${k}\\pi/2\\pi = ${n(k / 2)}$ です。同じ面積の円も同じ瞬間に消えます。`]],
        };
      }
      if (form === 1) {
        const a = r.int(6, 30), t = r.pick([0.2, 0.25, 0.4, 0.5, 0.75]), v = a - 2 * PI * t;
        return {
          q: [`A closed curve without crossings encloses the area $${a}$. What area does it enclose after time $t = ${t}$ of curve shortening? Give two decimals.`, `自分自身と交わらない閉曲線が面積 $${a}$ を囲んでいます。曲線短縮流で時間 $t = ${t}$ がたつと、囲む面積はいくつになりますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.012 },
          hint: ['Subtract $2\\pi t$.', '$2\\pi t$ を引きます。'],
          sol: [[`The loss is $2\\pi\\cdot${t} = ${f4(2 * PI * t)}$.`, `失われる面積は $2\\pi\\cdot${t} = ${f4(2 * PI * t)}$ です。`], [`$A = ${a} - ${f4(2 * PI * t)} = ${n(v, 2)}$.`, `$A = ${a} - ${f4(2 * PI * t)} = ${n(v, 2)}$ です。`]],
        };
      }
      return {
        q: ['Where on an embedded closed curve, traversed counterclockwise, does the curve move outward under the flow?', '反時計回りにたどる交わりのない閉曲線で、流れによって外側へ動くのはどこですか。'],
        a: { type: 'choice', opts: [['where it is dented, $\\kappa < 0$', 'へこんだところ（$\\kappa < 0$）'], ['where it bulges, $\\kappa > 0$', 'ふくらんだところ（$\\kappa > 0$）'], ['nowhere', 'どこにもない'], ['at the point farthest from the center', '中心から最も遠い点']], v: 0 },
        hint: ['The velocity is $\\kappa N$, with $N$ the inward normal.', '速度は $\\kappa N$ で、$N$ は内向きの法線です。'],
        sol: [['With $N$ pointing inward, a positive $\\kappa$ moves the curve in and a negative one moves it out.', '$N$ は内向きなので、$\\kappa$ が正なら内側へ、負なら外側へ動きます。'], ['So dents fill while bulges retreat.', 'したがって、くぼみは埋まり、ふくらみは引っ込みます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1, 1.5, 2, 2.5, 3]), s = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75]), t = (s * R * R) / 2, v = Math.sqrt(R * R - 2 * t);
        return {
          q: [`A circle starts with radius $${R}$. Find its radius after time $t = ${n(t, 4)}$, to three decimals.`, `半径 $${R}$ の円から始めます。時間 $t = ${n(t, 4)}$ の後の半径を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['$dr/dt = -1/r$, so $r^2$ falls at a constant rate.', '$dr/dt = -1/r$ なので、$r^2$ は一定の速さで減ります。'],
          sol: [[`$r^2 = ${n(R * R)} - 2\\cdot${n(t, 4)} = ${n(v * v, 4)}$.`, `$r^2 = ${n(R * R)} - 2\\cdot${n(t, 4)} = ${n(v * v, 4)}$ です。`], [`$r = ${f4(v)}$. The circle has used the fraction $${s}$ of its life.`, `$r = ${f4(v)}$ です。円は寿命のうち割合 $${s}$ を使いました。`]],
        };
      }
      if (form === 1) {
        const a = r.int(2, 5), b = r.int(1, a), T = (a * b) / 2;
        return {
          q: [`An ellipse has semi-axes $${a}$ and $${b}$. When does it vanish under curve shortening flow?`, `半軸が $${a}$ と $${b}$ の楕円は、曲線短縮流でいつ消えますか。`],
          a: { type: 'num', v: T },
          hint: ['Its area is $\\pi ab$.', '面積は $\\pi ab$ です。'],
          sol: [[`$A_0 = \\pi\\cdot${a}\\cdot${b} = ${a * b}\\pi$.`, `$A_0 = \\pi\\cdot${a}\\cdot${b} = ${a * b}\\pi$ です。`], [`$T = A_0/2\\pi = ${n(T)}$. On the way the ellipse becomes rounder, but it does not stay an ellipse.`, `$T = A_0/2\\pi = ${n(T)}$ です。途中でしだいに丸くなりますが、楕円のままではありません。`]],
        };
      }
      const A = r.int(3, 12), L0 = r.pick([10, 12, 14, 16, 18, 20]), q = (4 * PI * A) / (L0 * L0);
      return {
        q: [`A curve has area $${A}$ and length $${L0}$. Find its roundness $4\\pi A/L^2$ to three decimals.`, `面積 $${A}$、長さ $${L0}$ の曲線の丸さ $4\\pi A/L^2$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: q, tol: 0.0015 },
        hint: ['Substitute.', '代入します。'],
        sol: [[`$4\\pi\\cdot${A} = ${f4(4 * PI * A)}$ and $L^2 = ${L0 * L0}$.`, `$4\\pi\\cdot${A} = ${f4(4 * PI * A)}$、$L^2 = ${L0 * L0}$ です。`], [`The quotient is $${f4(q)}$. By the isoperimetric inequality it never exceeds $1$, and the flow drives it there.`, `商は $${f4(q)}$ です。等周不等式により $1$ を超えることはなく、流れはこれを $1$ に近づけます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.int(2, 9);
        return {
          q: [`A circle has radius $${c}$ at $t = 0$. Give its curvature as a function of $t$ until it vanishes.`, `$t = 0$ で半径 $${c}$ の円があります。消えるまでの曲率を $t$ の関数として答えてください。`],
          a: { type: 'expr', v: `1/sqrt(${c * c}-2*t)`, vars: ['t'], dom: { t: [0.05, 1.6] }, lhs: ['$\\kappa(t) =$', '$\\kappa(t) =$'] },
          hint: ['Find $r(t)$ first.', 'まず $r(t)$ を求めます。'],
          sol: [[`$r\\,dr/dt = -1$ gives $r^2 = ${c * c} - 2t$.`, `$r\\,dr/dt = -1$ から $r^2 = ${c * c} - 2t$ です。`], [`$\\kappa = 1/r = 1/\\sqrt{${c * c} - 2t}$, which becomes infinite at $T = ${n((c * c) / 2)}$.`, `$\\kappa = 1/r = 1/\\sqrt{${c * c} - 2t}$ で、$T = ${n((c * c) / 2)}$ で無限大になります。`]],
        };
      }
      if (form === 1) {
        const a = r.int(5, 9), b = r.int(1, 3), w = a * a - b * b;
        return {
          q: [`Two concentric circles of radii $${a}$ and $${b}$ shrink together. When the inner one vanishes, what is the radius of the outer one? Give three decimals.`, `半径 $${a}$ と $${b}$ の同心円が同時に縮みます。内側の円が消えるとき、外側の円の半径はいくつですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Math.sqrt(w), tol: 0.0015 },
          hint: ['The difference of the squared radii does not change.', '半径の 2 乗の差は変わりません。'],
          sol: [[`Both squares fall at the rate $2$, so their difference stays $${a * a} - ${b * b} = ${w}$.`, `どちらの 2 乗も速さ $2$ で減るので、差は $${a * a} - ${b * b} = ${w}$ のままです。`], [`When the inner radius is $0$ the outer one is $\\sqrt{${w}} = ${f4(Math.sqrt(w))}$. The gap between the circles has grown, as the maximum principle demands.`, `内側の半径が $0$ のとき、外側は $\\sqrt{${w}} = ${f4(Math.sqrt(w))}$ です。円どうしの間隔は広がっていて、最大値の原理のとおりです。`]],
        };
      }
      return {
        q: ['A small closed curve starts inside a large one without touching it. Can the two touch at some later time?', '小さな閉曲線が、大きな閉曲線の内側に、触れずに置かれています。後になって 2 つが触れることはありますか。'],
        a: { type: 'choice', opts: [yes, no], v: 1, fixed: true },
        hint: ['Compare the curvatures at a first point of contact.', '最初の接触点で曲率を比べます。'],
        sol: [['At a first contact the curves are tangent and the inner one is bent at least as much.', '最初の接触点では 2 本は接していて、内側の方が同じかそれ以上に曲がっています。'], ['So the inner one moves inward at least as fast and the gap cannot close. This is the maximum principle.', '内側の曲線の方が同じかそれ以上の速さで内側へ動くので、間隔が 0 になることはありません。これが最大値の原理です。']],
      };
    },
  ];

  /* ---------------- 2. neckpinch ---------------- */
  Q['gf-neckpinch'] = [
    (r) => {
      const form = r.int(0, 2), R = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2]);
      if (form === 0) return {
        q: [`A sphere has radius $${R}$. What is its mean curvature $H = \\kappa_1 + \\kappa_2$?`, `半径 $${R}$ の球面の平均曲率 $H = \\kappa_1 + \\kappa_2$ はいくつですか。`],
        a: { type: 'num', v: 2 / R },
        hint: ['Both principal curvatures are $1/R$.', '主曲率はどちらも $1/R$ です。'],
        sol: [[`$\\kappa_1 = \\kappa_2 = 1/${R} = ${f4(1 / R)}$.`, `$\\kappa_1 = \\kappa_2 = 1/${R} = ${f4(1 / R)}$ です。`], [`$H = 2/${R} = ${f4(2 / R)}$, the speed at which the sphere shrinks at this moment.`, `$H = 2/${R} = ${f4(2 / R)}$ で、この瞬間に球面が縮む速さです。`]],
      };
      const sph = form === 1, v = sph ? (R * R) / 4 : (R * R) / 2;
      return {
        q: [sph ? `How long does a sphere of radius $${R}$ last under mean curvature flow?` : `How long does a long cylinder of radius $${R}$ last under mean curvature flow?`, sph ? `平均曲率流で、半径 $${R}$ の球面はどれだけの時間もちますか。` : `平均曲率流で、半径 $${R}$ の長い円柱はどれだけの時間もちますか。`],
        a: { type: 'num', v },
        hint: [sph ? '$R^2$ falls at the rate $4$.' : '$r^2$ falls at the rate $2$.', sph ? '$R^2$ は速さ $4$ で減ります。' : '$r^2$ は速さ $2$ で減ります。'],
        sol: [[sph ? '$dR/dt = -2/R$, so $d(R^2)/dt = -4$.' : '$dr/dt = -1/r$, so $d(r^2)/dt = -2$.', sph ? '$dR/dt = -2/R$ なので $d(R^2)/dt = -4$ です。' : '$dr/dt = -1/r$ なので $d(r^2)/dt = -2$ です。'], [`It lasts $${n(R * R)}/${sph ? 4 : 2} = ${f4(v)}$. A cylinder bends in one direction only and lasts twice as long as a sphere of the same radius.`, `$${n(R * R)}/${sph ? 4 : 2} = ${f4(v)}$ だけもちます。円柱は 1 方向にしか曲がっていないので、同じ半径の球面の 2 倍もちます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]), k = r.pick([0.5, 1, 1.5, 2]), H = 1 / a - k;
        return {
          q: [`At the waist of a dumbbell the radius is $${a}$, and the profile bends outward along the axis with curvature $${k}$. Find the mean curvature there.`, `ダンベルのくびれの半径は $${a}$ で、輪郭は軸に沿って曲率 $${k}$ で外向きに反っています。そこでの平均曲率を求めてください。`],
          a: { type: 'num', v: H },
          hint: ['The two bendings have opposite signs.', '2 つの曲がりは符号が逆です。'],
          sol: [[`Round the axis the curvature is $1/${a} = ${n(1 / a)}$; along the axis it is $-${k}$.`, `軸のまわりの曲率は $1/${a} = ${n(1 / a)}$、軸に沿った曲率は $-${k}$ です。`], [`$H = ${n(1 / a)} - ${k} = ${n(H)}$. It is positive, so the neck is closing, though more slowly than a cylinder.`, `$H = ${n(1 / a)} - ${k} = ${n(H)}$ です。正なので首は閉じていきますが、円柱よりは遅くなります。`]],
        };
      }
      const a = r.pick([0.2, 0.3, 0.4, 0.5]), b = r.pick([0.8, 0.9, 1, 1.2]), t = (a * a) / 2, v = Math.sqrt(b * b - 4 * t);
      return {
        q: [`A model dumbbell has a cylindrical neck of radius $${a}$ and round bells of radius $${b}$, each part moving as if it were alone. What is the radius of the bells when the neck closes? Give three decimals.`, `半径 $${a}$ の円柱の首と、半径 $${b}$ の球からなる模型のダンベルを考え、各部分は単独の場合と同じように動くとします。首が閉じるとき、球の半径はいくつですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['First find when the neck closes.', 'まず首が閉じる時刻を求めます。'],
        sol: [[`The neck closes at $t = ${a}^2/2 = ${n(t, 4)}$.`, `首は $t = ${a}^2/2 = ${n(t, 4)}$ に閉じます。`], [`Then $R^2 = ${n(b * b)} - 4\\cdot${n(t, 4)} = ${n(v * v, 4)}$ and $R = ${f4(v)}$: the bells are still large.`, `このとき $R^2 = ${n(b * b)} - 4\\cdot${n(t, 4)} = ${n(v * v, 4)}$、$R = ${f4(v)}$ で、球はまだ大きいままです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(3, 7), c = 2 * (m - 1);
        return {
          q: [`In $\\mathbb R^{${m}}$ a round sphere of dimension $${m - 1}$ has $H = ${m - 1}/R$. If it starts with radius $R_0 = 1$, give $R(t)$ under mean curvature flow.`, `$\\mathbb R^{${m}}$ の $${m - 1}$ 次元の丸い球面では $H = ${m - 1}/R$ です。$R_0 = 1$ から始めたときの、平均曲率流での $R(t)$ を答えてください。`],
          a: { type: 'expr', v: `sqrt(1-${c}*t)`, vars: ['t'], dom: { t: [0.005, 0.9 / c] }, lhs: ['$R(t) =$', '$R(t) =$'] },
          hint: [`Solve $dR/dt = -${m - 1}/R$.`, `$dR/dt = -${m - 1}/R$ を解きます。`],
          sol: [[`$d(R^2)/dt = 2R\\,dR/dt = -${c}$.`, `$d(R^2)/dt = 2R\\,dR/dt = -${c}$ です。`], [`$R = \\sqrt{1 - ${c}t}$, which vanishes at $t = 1/${c}$. More directions of bending mean a shorter life.`, `$R = \\sqrt{1 - ${c}t}$ で、$t = 1/${c}$ に消えます。曲がる方向が多いほど寿命は短くなります。`]],
        };
      }
      if (form === 1) return {
        q: ['Lengths near a pinch are divided by $\\sqrt{2(T - t)}$. What does the neck look like in the limit $t \\to T$?', 'くびれの近くの長さを $\\sqrt{2(T - t)}$ で割ります。$t \\to T$ の極限で首はどう見えますか。'],
        a: { type: 'choice', opts: [['a cylinder of radius $1$', '半径 $1$ の円柱'], ['a double cone', '2 つの円錐をつないだ形'], ['a sphere of radius $1$', '半径 $1$ の球面'], ['a catenoid', 'カテノイド']], v: 0 },
        hint: ['The limit must shrink without changing its shape.', '極限は、形を変えずに縮む曲面でなければなりません。'],
        sol: [['A cylinder with $r^2 = 2(T - t)$ keeps radius $1$ in these units.', '$r^2 = 2(T - t)$ の円柱は、この単位でつねに半径 $1$ です。'], ['Huisken showed that such limits are self-similar, and a waist of revolution can only lead to the cylinder. A catenoid has $H = 0$ and would not move at all.', 'こうした極限が自己相似になることをホイスケンが示しました。回転面のくびれから生じるのは円柱だけです。カテノイドは $H = 0$ なので、そもそも動きません。']],
      };
      const R = r.pick([0.5, 0.6, 0.8, 1]), a = Math.round(100 * R * Math.SQRT1_2 * r.pick([0.5, 0.6, 0.7])) / 100;
      return {
        q: [`A sphere of radius $${R}$ fits inside each bell of a dumbbell. Its neck lies inside a tube that is known to close by $t = ${a}^2/2$. Does the dumbbell break before it vanishes?`, `ダンベルの両側のふくらみには、それぞれ半径 $${R}$ の球面が入ります。首は、$t = ${a}^2/2$ までに閉じるとわかっている管の中にあります。ダンベルは消える前にちぎれますか。`],
        a: { type: 'choice', opts: [yes, no], v: 0, fixed: true },
        hint: ['How long do the inner spheres last?', '内側の球面はどれだけもちますか。'],
        sol: [[`The inner spheres last until $${R}^2/4 = ${f4((R * R) / 4)}$, and the bells cannot vanish before them.`, `内側の球面は $${R}^2/4 = ${f4((R * R) / 4)}$ までもち、ふくらみがそれより先に消えることはありません。`], [`The neck is gone by $${f4((a * a) / 2)}$, which is earlier. So the surface breaks while both bells are alive.`, `首はそれより早い $${f4((a * a) / 2)}$ までに消えます。したがって、両側のふくらみが残っているうちにちぎれます。`]],
      };
    },
  ];

  /* ---------------- 3. Ricci flow ---------------- */
  Q['gf-ricci'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const K = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), up = K < 0;
        return {
          q: [`At a point of a surface $K = ${K}$. Under Ricci flow, do short lengths near that point grow or shrink at that moment?`, `曲面のある点で $K = ${K}$ です。リッチ流で、その瞬間、その点の近くの短い長さは伸びますか、縮みますか。`],
          a: { type: 'choice', opts: [['they grow', '伸びる'], ['they shrink', '縮む']], v: up ? 0 : 1, fixed: true },
          hint: ['$\\partial_tg = -2Kg$.', '$\\partial_tg = -2Kg$ です。'],
          sol: [[`Squared lengths change at the rate $-2K = ${-2 * K}$, so lengths change at the rate $${-K}$.`, `長さの 2 乗は割合 $-2K = ${-2 * K}$ で変わるので、長さは割合 $${-K}$ で変わります。`], [up ? 'The rate is positive: negatively curved places, such as a neck, expand.' : 'The rate is negative: positively curved places, such as a lump, contract.', up ? '割合は正です。首のように負に曲がったところは広がります。' : '割合は負です。出っ張りのように正に曲がったところは縮みます。']],
        };
      }
      const k = r.int(2, 14);
      return {
        q: [`A lumpy sphere has area $${k}\\pi$. How long does Ricci flow take to shrink it away?`, `面積 $${k}\\pi$ のでこぼこの球面があります。リッチ流で消えるまでの時間を求めてください。`],
        a: { type: 'num', v: k / 8, show: `${k}/8` },
        hint: ['$dA/dt = -8\\pi$ for every sphere.', 'どの球面でも $dA/dt = -8\\pi$ です。'],
        sol: [['By Gauss and Bonnet $\\int K\\,dA = 4\\pi$, so $dA/dt = -2\\cdot4\\pi = -8\\pi$.', 'ガウス・ボネの定理により $\\int K\\,dA = 4\\pi$ なので、$dA/dt = -2\\cdot4\\pi = -8\\pi$ です。'], [`$T = ${k}\\pi/8\\pi = ${n(k / 8)}$.`, `$T = ${k}\\pi/8\\pi = ${n(k / 8)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R = r.pick([1, 1.5, 2, 3]), s = r.pick([0.2, 0.36, 0.5, 0.64, 0.75]), t = (s * R * R) / 2, v = Math.sqrt(R * R - 2 * t);
        return {
          q: [`A round sphere of radius $${R}$ evolves by Ricci flow. Find its radius at $t = ${n(t, 4)}$, to three decimals.`, `半径 $${R}$ の丸い球面をリッチ流で変化させます。$t = ${n(t, 4)}$ での半径を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['$g = R^2g_1$ and $K = 1/R^2$.', '$g = R^2g_1$、$K = 1/R^2$ です。'],
          sol: [['$\\partial_t(R^2) = -2K R^2 = -2$.', '$\\partial_t(R^2) = -2K R^2 = -2$ です。'], [`$R^2 = ${n(R * R)} - ${n(2 * t, 4)} = ${n(v * v, 4)}$ and $R = ${f4(v)}$.`, `$R^2 = ${n(R * R)} - ${n(2 * t, 4)} = ${n(v * v, 4)}$、$R = ${f4(v)}$ です。`]],
        };
      }
      const g = r.int(2, 6), t = r.pick([0.1, 0.25, 0.5, 1]), c = 8 * (g - 1);
      return {
        q: [`A closed surface of genus $${g}$ evolves by Ricci flow. By how much has its area grown after $t = ${t}$? Write the answer as $c\\,\\pi$ and give $c$.`, `種数 $${g}$ の閉曲面をリッチ流で変化させます。$t = ${t}$ までに面積はどれだけ増えますか。$c\\,\\pi$ と書いて $c$ を答えてください。`],
        a: { type: 'num', v: c * t },
        hint: ['$\\int K\\,dA = 2\\pi\\chi$ with $\\chi = 2 - 2g$.', '$\\chi = 2 - 2g$ として $\\int K\\,dA = 2\\pi\\chi$ です。'],
        sol: [[`$\\chi = ${2 - 2 * g}$, so $dA/dt = -4\\pi\\chi = ${c}\\pi$.`, `$\\chi = ${2 - 2 * g}$ なので $dA/dt = -4\\pi\\chi = ${c}\\pi$ です。`], [`After $t = ${t}$ the area has grown by $${n(c * t)}\\pi$. Surfaces with negative total curvature expand for ever.`, `$t = ${t}$ までに面積は $${n(c * t)}\\pi$ 増えます。全曲率が負の曲面はいつまでも広がり続けます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K0 = r.int(1, 6);
        return {
          q: [`On a round sphere $K$ obeys $dK/dt = 2K^2$. If $K(0) = ${K0}$, give $K(t)$.`, `丸い球面では $K$ は $dK/dt = 2K^2$ に従います。$K(0) = ${K0}$ のとき、$K(t)$ を答えてください。`],
          a: { type: 'expr', v: `${K0}/(1-${2 * K0}*t)`, vars: ['t'], dom: { t: [0.002, 0.45 / K0] }, lhs: ['$K(t) =$', '$K(t) =$'] },
          hint: ['Separate variables, or follow $1/K$.', '変数を分離するか、$1/K$ の変化を追います。'],
          sol: [['$d(1/K)/dt = -K^{-2}\\,dK/dt = -2$.', '$d(1/K)/dt = -K^{-2}\\,dK/dt = -2$ です。'], [`$1/K = 1/${K0} - 2t$, so $K = ${K0}/(1 - ${2 * K0}t)$. It is infinite at $t = 1/${2 * K0}$, when the sphere is gone.`, `$1/K = 1/${K0} - 2t$ なので $K = ${K0}/(1 - ${2 * K0}t)$ です。$t = 1/${2 * K0}$ で無限大になり、球面は消えます。`]],
        };
      }
      if (form === 1) return {
        q: ['The same dumbbell pinches under mean curvature flow but not under Ricci flow of surfaces. What makes the difference at the neck?', '同じダンベルが、平均曲率流ではちぎれ、曲面のリッチ流ではちぎれません。首での違いは何によるものですか。'],
        a: { type: 'choice', opts: [['$H > 0$ there but $K < 0$', 'そこでは $H > 0$ だが $K < 0$ である'], ['$H < 0$ there but $K > 0$', 'そこでは $H < 0$ だが $K > 0$ である'], ['Ricci flow is slower', 'リッチ流の方が遅い'], ['the area is held constant', '面積を一定に保っている']], v: 0 },
        hint: ['One flow uses the sum of the principal curvatures, the other their product.', '一方は主曲率の和を、もう一方は積を使います。'],
        sol: [['On a thin neck the principal curvatures are $1/r$, large, and a small negative one.', '細い首での主曲率は、大きな $1/r$ と、小さな負の値です。'], ['Their sum is positive, so the neck closes under the first flow. Their product is negative, so lengths there grow under the second.', '和は正なので、最初の流れでは首が閉じます。積は負なので、2 つ目の流れではそこでの長さが伸びます。']],
        set: { shape: 0 },
      };
      const a = r.int(2, 9), b = r.int(1, 9);
      return {
        q: [`On a surface $g = \\rho^2(dy^2 + d\\phi^2)$ with $\\rho = e^{-${b === 1 ? '' : b}y^2/${2 * a}}$ near $y = 0$. Find $K$ at $y = 0$ from $K = -(\\log\\rho)''/\\rho^2$.`, `$y = 0$ の近くで $\\rho = e^{-${b === 1 ? '' : b}y^2/${2 * a}}$ とした曲面 $g = \\rho^2(dy^2 + d\\phi^2)$ があります。$K = -(\\log\\rho)''/\\rho^2$ から $y = 0$ での $K$ を求めてください。`],
        a: { type: 'num', v: b / a, show: `${b}/${a}` },
        hint: ['Take the logarithm first.', 'まず対数をとります。'],
        sol: [[`$\\log\\rho = -${b === 1 ? '' : b}y^2/${2 * a}$, whose second derivative is $-${b}/${a}$.`, `$\\log\\rho = -${b === 1 ? '' : b}y^2/${2 * a}$ で、その 2 階微分は $-${b}/${a}$ です。`], [`At $y = 0$ we have $\\rho = 1$, so $K = ${b}/${a} = ${f3(b / a)}$. It is positive because the surface is widest there.`, `$y = 0$ では $\\rho = 1$ なので $K = ${b}/${a} = ${f3(b / a)}$ です。曲面がそこで最も太いので正になります。`]],
      };
    },
  ];
})();
