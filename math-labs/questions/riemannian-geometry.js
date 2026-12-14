'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, D2R = PI / 180, R2D = 180 / PI;
  const f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];

  /* ---------------- rg-exp-map: geodesics, the exponential map, conjugate points ---------------- */
  Q['rg-exp-map'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([0.5, 1, 1.25, 1.5, 2, 3, 4]);
        return {
          q: [`On a sphere of radius $R = ${n(R)}$, how far along a geodesic from a point $p$ is the first point conjugate to $p$?`, `半径 $R = ${n(R)}$ の球面で、点 $p$ から測地線に沿ってどれだけ進むと、$p$ に共役な最初の点に着きますか。`],
          a: { type: 'num', v: PI * R, show: `${n(R)}\\pi` },
          hint: ['All geodesics from $p$ are great circles, and they meet again at the antipode.', '$p$ から出る測地線はすべて大円で、対蹠点で再び出会います。'],
          sol: [[`The Jacobi field with $J(0) = 0$, $J'(0) = 1$ on a sphere of radius $R$ is $J(t) = R\\sin(t/R)$.`, `半径 $R$ の球面で $J(0) = 0$、$J'(0) = 1$ のヤコビ場は $J(t) = R\\sin(t/R)$ です。`], [`Its first positive zero is $t = \\pi R = ${f4(PI * R)}$: every geodesic from $p$ reaches the antipode of $p$ there, so the whole conjugate locus is that one point.`, `その最初の正の零点は $t = \\pi R = ${f4(PI * R)}$ です。$p$ から出るすべての測地線がそこで $p$ の対蹠点に達するので、共役軌跡はその 1 点だけです。`]],
          ...(R === 1.25 ? { set: { surf: 0 } } : {}),
        };
      }
      if (form === 1) {
        const R = r.pick([0.5, 1.25, 2, 2.5, 4, 5]);
        return {
          q: [`What is the Gaussian curvature $K$ of a sphere of radius $${n(R)}$?`, `半径 $${n(R)}$ の球面のガウス曲率 $K$ はいくつですか。`],
          a: { type: 'num', v: 1 / (R * R), show: `1/${n(R * R)}` },
          hint: ['$K$ is the product of the principal curvatures, and on a sphere both equal $1/R$.', '$K$ は主曲率の積で、球面では 2 つとも $1/R$ です。'],
          sol: [[`Both principal curvatures are $1/R = ${f4(1 / R)}$, so $K = 1/R^2 = 1/${n(R * R)} = ${f4(1 / (R * R))}$.`, `主曲率は 2 つとも $1/R = ${f4(1 / R)}$ なので、$K = 1/R^2 = 1/${n(R * R)} = ${f4(1 / (R * R))}$ です。`], ['Gauss showed $K$ depends only on the metric: a sphere cannot be flattened onto a map without distorting lengths.', 'ガウスは $K$ が計量だけで決まることを示しました。球面は長さをゆがめずに地図へ平らにすることはできません。']],
          ...(R === 1.25 ? { set: { surf: 0 } } : {}),
        };
      }
      const flat = r.chance(0.5);
      return {
        q: [flat ? 'On a surface with $K \\le 0$ everywhere, can a point $q \\ne p$ on a geodesic from $p$ be conjugate to $p$?' : 'On a surface with $K \\ge 1$ everywhere, must every geodesic from $p$ of length greater than $\\pi$ pass a point conjugate to $p$?', flat ? 'いたるところ $K \\le 0$ の曲面で、$p$ から出る測地線上の点 $q \\ne p$ が $p$ に共役になることはありますか。' : 'いたるところ $K \\ge 1$ の曲面で、$p$ から出る長さ $\\pi$ より長い測地線は、必ず $p$ に共役な点を通りますか。'],
        a: { type: 'choice', opts: [yes, no], v: flat ? 1 : 0, fixed: true },
        hint: ['Compare $J$ with the solution of $J\'\' + kJ = 0$ for a constant $k$.', '一定の $k$ についての $J\'\' + kJ = 0$ の解と $J$ を比べます。'],
        sol: flat
          ? [['With $J(0) = 0$, $J\'(0) = 1$ and $J\'\' = -KJ$: while $J > 0$ we have $J\'\' \\ge 0$, so $J\' \\ge 1$ and $J(t) \\ge t > 0$.', '$J(0) = 0$、$J\'(0) = 1$、$J\'\' = -KJ$ です。$J > 0$ である間は $J\'\' \\ge 0$ なので $J\' \\ge 1$、$J(t) \\ge t > 0$ となります。'], ['So $J$ never returns to zero: without positive curvature there are no conjugate points (Cartan and Hadamard).', 'したがって $J$ は 0 に戻りません。正の曲率がなければ共役点はありません（カルタン・アダマール）。']]
          : [['By the Sturm comparison theorem, $J$ vanishes no later than the comparison solution $\\sin t$ of $J\'\' + J = 0$.', 'シュトゥルムの比較定理により、$J$ は $J\'\' + J = 0$ の比較解 $\\sin t$ より遅れずに 0 になります。'], ['So a conjugate point appears by $t = \\pi$. This is the heart of the Bonnet and Myers theorems: such a surface is compact, of diameter at most $\\pi$.', 'したがって $t = \\pi$ までに共役点が現れます。これがボネとマイヤーズの定理の核心で、そのような曲面はコンパクトで直径は $\\pi$ 以下です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([0.25, 0.5, 1, 2, 4]), t = r.pick([0.5, 0.8, 1, 1.2, 1.5]), k = Math.sqrt(K), v = Math.sin(k * t) / k;
        return {
          q: [`On a surface of constant curvature $K = ${n(K)}$, a Jacobi field along a unit-speed geodesic has $J(0) = 0$ and $J'(0) = 1$. Find $J(${n(t)})$ to three decimals.`, `一定の曲率 $K = ${n(K)}$ の曲面で、単位速さの測地線に沿ったヤコビ場が $J(0) = 0$、$J'(0) = 1$ を満たします。$J(${n(t)})$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['Solve $J\'\' + KJ = 0$ with these initial values.', 'この初期値で $J\'\' + KJ = 0$ を解きます。'],
          sol: [[`The solution of $J'' + ${n(K)}J = 0$ with $J(0) = 0$, $J'(0) = 1$ is $J(t) = \\sin(\\sqrt{K}\\,t)/\\sqrt{K}$ with $\\sqrt{K} = ${f4(k)}$.`, `$J(0) = 0$、$J'(0) = 1$ のもとでの $J'' + ${n(K)}J = 0$ の解は、$\\sqrt{K} = ${f4(k)}$ として $J(t) = \\sin(\\sqrt{K}\\,t)/\\sqrt{K}$ です。`], [`So $J(${n(t)}) = \\sin(${f4(k * t)})/${f4(k)} = ${f4(v)}$, less than the flat value $${n(t)}$: positive curvature pulls neighboring geodesics together.`, `よって $J(${n(t)}) = \\sin(${f4(k * t)})/${f4(k)} = ${f4(v)}$ で、平面での値 $${n(t)}$ より小さくなります。正の曲率は隣り合う測地線を引き寄せます。`]],
        };
      }
      if (form === 1) {
        const tri = r.pick([[1.7, 1.25, 0.85, 0], [2, 1.5, 1, 1], [3, 2, 1, 1], [1.5, 1.2, 0.6, 1]]), [a, b, c] = tri, which = r.int(0, 2);
        const K = which === 0 ? (a * a) / (b * b * c * c) : which === 1 ? (b * b) / (a * a * c * c) : (c * c) / (a * a * b * b);
        const pt = ['(a, 0, 0)', '(0, b, 0)', '(0, 0, c)'][which];
        return {
          q: [`The ellipsoid $x^2/a^2 + y^2/b^2 + z^2/c^2 = 1$ has $a = ${n(a)}$, $b = ${n(b)}$, $c = ${n(c)}$. Find its Gaussian curvature at the vertex $${pt}$.`, `楕円面 $x^2/a^2 + y^2/b^2 + z^2/c^2 = 1$ で $a = ${n(a)}$、$b = ${n(b)}$、$c = ${n(c)}$ とします。頂点 $${pt}$ でのガウス曲率を求めてください。`],
          a: { type: 'num', v: K },
          hint: ['At a vertex the principal curvatures are those of the two principal ellipses through it.', '頂点での主曲率は、そこを通る 2 つの主楕円の曲率です。'],
          sol: [[`For the ellipsoid $K = \\dfrac{1}{a^2b^2c^2\\,(x^2/a^4 + y^2/b^4 + z^2/c^4)^2}$.`, `楕円面では $K = \\dfrac{1}{a^2b^2c^2\\,(x^2/a^4 + y^2/b^4 + z^2/c^4)^2}$ です。`], [`At $${pt}$ this is $${['a^2/(b^2c^2)', 'b^2/(a^2c^2)', 'c^2/(a^2b^2)'][which]} = ${f4(K)}$. The curvature is largest at the ends of the longest axis, where geodesics from a point refocus soonest.`, `$${pt}$ ではこれは $${['a^2/(b^2c^2)', 'b^2/(a^2c^2)', 'c^2/(a^2b^2)'][which]} = ${f4(K)}$ です。曲率は最も長い軸の端で最大になり、そこから出る測地線は最も早く再集束します。`]],
          ...(tri[3] === 0 ? { set: { surf: 1, lon: [0, 90, 0][which], lat: [0, 0, 90][which] } } : {}),
        };
      }
      const R = r.pick([1, 1.25, 2]), ph = r.pick([20, 30, 40, 45, 50, 60]), p = ph * D2R, which = r.int(0, 1);
      const v = which === 0 ? R * R * Math.cos(p) ** 2 : Math.sin(p) * Math.cos(p);
      return {
        q: [which === 0 ? `On a sphere of radius $${n(R)}$ with longitude $\\lambda$ and latitude $\\varphi$, find the metric coefficient $g_{\\lambda\\lambda}$ at $\\varphi = ${ph}^\\circ$.` : `On a sphere of radius $${n(R)}$ with longitude $\\lambda$ and latitude $\\varphi$, find the Christoffel symbol $\\Gamma^{\\varphi}_{\\lambda\\lambda}$ at $\\varphi = ${ph}^\\circ$.`, which === 0 ? `経度 $\\lambda$、緯度 $\\varphi$ を座標とする半径 $${n(R)}$ の球面で、$\\varphi = ${ph}^\\circ$ での計量の係数 $g_{\\lambda\\lambda}$ を求めてください。` : `経度 $\\lambda$、緯度 $\\varphi$ を座標とする半径 $${n(R)}$ の球面で、$\\varphi = ${ph}^\\circ$ でのクリストッフェル記号 $\\Gamma^{\\varphi}_{\\lambda\\lambda}$ を求めてください。`],
        a: { type: 'num', v },
        hint: ['The metric is $ds^2 = R^2\\cos^2\\varphi\\,d\\lambda^2 + R^2\\,d\\varphi^2$.', '計量は $ds^2 = R^2\\cos^2\\varphi\\,d\\lambda^2 + R^2\\,d\\varphi^2$ です。'],
        sol: which === 0
          ? [[`A parallel at latitude $\\varphi$ is a circle of radius $R\\cos\\varphi$, so $g_{\\lambda\\lambda} = R^2\\cos^2\\varphi = ${f4(v)}$.`, `緯度 $\\varphi$ の緯線は半径 $R\\cos\\varphi$ の円なので、$g_{\\lambda\\lambda} = R^2\\cos^2\\varphi = ${f4(v)}$ です。`], ['It shrinks toward the poles: equal steps of longitude cover less ground there.', '極に近づくほど小さくなります。経度の同じ刻みが進む距離はそこでは短くなります。']]
          : [[`$\\Gamma^{\\varphi}_{\\lambda\\lambda} = -\\tfrac12 g^{\\varphi\\varphi}\\,\\partial_\\varphi g_{\\lambda\\lambda} = -\\tfrac{1}{2R^2}\\,\\partial_\\varphi(R^2\\cos^2\\varphi) = \\sin\\varphi\\cos\\varphi$.`, `$\\Gamma^{\\varphi}_{\\lambda\\lambda} = -\\tfrac12 g^{\\varphi\\varphi}\\,\\partial_\\varphi g_{\\lambda\\lambda} = -\\tfrac{1}{2R^2}\\,\\partial_\\varphi(R^2\\cos^2\\varphi) = \\sin\\varphi\\cos\\varphi$ です。`], [`At $${ph}^\\circ$ it is $${f4(v)}$, independent of $R$. In the geodesic equation $\\ddot\\varphi = -\\sin\\varphi\\cos\\varphi\\,\\dot\\lambda^2$, so a path heading due east curves toward the equator in the chart: a parallel is not a geodesic.`, `$${ph}^\\circ$ では $${f4(v)}$ で、$R$ によりません。測地線の方程式では $\\ddot\\varphi = -\\sin\\varphi\\cos\\varphi\\,\\dot\\lambda^2$ となるので、真東へ向かう道は座標の上で赤道の方へ曲がります。緯線は測地線ではありません。`]],
        ...(R === 1.25 ? { set: { surf: 0, lat: ph } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3), R = r.pick([0.5, 2, 3, 4, 5]);
      if (form === 0) return {
        q: [`On a sphere of radius $${n(R)}$, give the Jacobi field $J(t)$ along a unit-speed geodesic with $J(0) = 0$ and $J'(0) = 1$.`, `半径 $${n(R)}$ の球面で、単位速さの測地線に沿い $J(0) = 0$、$J'(0) = 1$ を満たすヤコビ場 $J(t)$ を答えてください。`],
        a: { type: 'expr', v: `${R}*sin(t/${R})`, vars: ['t'], dom: { t: [0.2, 3] }, lhs: ['$J(t) =$', '$J(t) =$'] },
        hint: ['$K = 1/R^2$ is constant, so the Jacobi equation has constant coefficients.', '$K = 1/R^2$ は一定なので、ヤコビ方程式は定数係数です。'],
        sol: [[`$J'' + J/${n(R * R)} = 0$ has solutions $A\\sin(t/${n(R)}) + B\\cos(t/${n(R)})$.`, `$J'' + J/${n(R * R)} = 0$ の解は $A\\sin(t/${n(R)}) + B\\cos(t/${n(R)})$ です。`], [`$J(0) = 0$ gives $B = 0$ and $J'(0) = A/${n(R)} = 1$ gives $A = ${n(R)}$, so $J(t) = ${n(R)}\\sin(t/${n(R)})$: it is the distance between meridians, which vanishes again at the antipode $t = ${n(R)}\\pi$.`, `$J(0) = 0$ から $B = 0$、$J'(0) = A/${n(R)} = 1$ から $A = ${n(R)}$ なので、$J(t) = ${n(R)}\\sin(t/${n(R)})$ です。これは子午線どうしの間隔で、対蹠点 $t = ${n(R)}\\pi$ で再び 0 になります。`]],
      };
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [which === 0 ? 'On the unit sphere with metric $d\\theta^2 + \\sin^2\\theta\\,d\\lambda^2$ ($\\theta$ the angle from the north pole), give $\\Gamma^{\\theta}_{\\lambda\\lambda}$ as a function of $\\theta$.' : 'On the unit sphere with metric $d\\theta^2 + \\sin^2\\theta\\,d\\lambda^2$ ($\\theta$ the angle from the north pole), give $\\Gamma^{\\lambda}_{\\lambda\\theta}$ as a function of $\\theta$.', which === 0 ? '計量 $d\\theta^2 + \\sin^2\\theta\\,d\\lambda^2$ の単位球面（$\\theta$ は北極からの角）で、$\\Gamma^{\\theta}_{\\lambda\\lambda}$ を $\\theta$ の関数として答えてください。' : '計量 $d\\theta^2 + \\sin^2\\theta\\,d\\lambda^2$ の単位球面（$\\theta$ は北極からの角）で、$\\Gamma^{\\lambda}_{\\lambda\\theta}$ を $\\theta$ の関数として答えてください。'],
          a: { type: 'expr', v: which === 0 ? '-sin(theta)*cos(theta)' : 'cos(theta)/sin(theta)', vars: ['theta'], dom: { theta: [0.3, 1.4] }, lhs: [which === 0 ? '$\\Gamma^{\\theta}_{\\lambda\\lambda} =$' : '$\\Gamma^{\\lambda}_{\\lambda\\theta} =$', which === 0 ? '$\\Gamma^{\\theta}_{\\lambda\\lambda} =$' : '$\\Gamma^{\\lambda}_{\\lambda\\theta} =$'] },
          hint: ['Use $\\Gamma^k_{ij} = \\tfrac12 g^{kl}(\\partial_i g_{jl} + \\partial_j g_{il} - \\partial_l g_{ij})$; only $g_{\\lambda\\lambda} = \\sin^2\\theta$ varies.', '$\\Gamma^k_{ij} = \\tfrac12 g^{kl}(\\partial_i g_{jl} + \\partial_j g_{il} - \\partial_l g_{ij})$ を使います。変化するのは $g_{\\lambda\\lambda} = \\sin^2\\theta$ だけです。'],
          sol: which === 0
            ? [['$\\Gamma^{\\theta}_{\\lambda\\lambda} = -\\tfrac12 g^{\\theta\\theta}\\partial_\\theta g_{\\lambda\\lambda} = -\\tfrac12\\cdot 2\\sin\\theta\\cos\\theta$.', '$\\Gamma^{\\theta}_{\\lambda\\lambda} = -\\tfrac12 g^{\\theta\\theta}\\partial_\\theta g_{\\lambda\\lambda} = -\\tfrac12\\cdot 2\\sin\\theta\\cos\\theta$ です。'], ['So $\\Gamma^{\\theta}_{\\lambda\\lambda} = -\\sin\\theta\\cos\\theta$, and $\\ddot\\theta = \\sin\\theta\\cos\\theta\\,\\dot\\lambda^2$: a curve running along a parallel in the northern hemisphere is pushed toward the equator unless it bends.', 'したがって $\\Gamma^{\\theta}_{\\lambda\\lambda} = -\\sin\\theta\\cos\\theta$ で、$\\ddot\\theta = \\sin\\theta\\cos\\theta\\,\\dot\\lambda^2$ です。北半球で緯線に沿って進む曲線は、曲がらない限り赤道の方へ押されます。']]
            : [['$\\Gamma^{\\lambda}_{\\lambda\\theta} = \\tfrac12 g^{\\lambda\\lambda}\\partial_\\theta g_{\\lambda\\lambda} = \\dfrac{2\\sin\\theta\\cos\\theta}{2\\sin^2\\theta}$.', '$\\Gamma^{\\lambda}_{\\lambda\\theta} = \\tfrac12 g^{\\lambda\\lambda}\\partial_\\theta g_{\\lambda\\lambda} = \\dfrac{2\\sin\\theta\\cos\\theta}{2\\sin^2\\theta}$ です。'], ['So $\\Gamma^{\\lambda}_{\\lambda\\theta} = \\cot\\theta$, and $\\ddot\\lambda = -2\\cot\\theta\\,\\dot\\lambda\\dot\\theta$, which integrates to Clairaut\'s conserved quantity $\\sin^2\\theta\\,\\dot\\lambda$.', 'したがって $\\Gamma^{\\lambda}_{\\lambda\\theta} = \\cot\\theta$ で、$\\ddot\\lambda = -2\\cot\\theta\\,\\dot\\lambda\\dot\\theta$ を積分するとクレローの保存量 $\\sin^2\\theta\\,\\dot\\lambda$ が得られます。']],
        };
      }
      if (form === 2) return {
        q: [`On a sphere of radius $${n(R)}$, the geodesic circle of radius $r$ about a point is the set at distance $r$ from it. Give its circumference $C(r)$.`, `半径 $${n(R)}$ の球面で、ある点を中心とする半径 $r$ の測地円とは、その点から距離 $r$ にある点の集合です。その周の長さ $C(r)$ を答えてください。`],
        a: { type: 'expr', v: `2*pi*${R}*sin(r/${R})`, vars: ['r'], dom: { r: [0.2, 2.5] }, lhs: ['$C(r) =$', '$C(r) =$'] },
        hint: ['The circle is $\\exp_p$ of the circle $|v| = r$, and $|J(r)|$ measures how $\\exp_p$ stretches it.', 'この円は円 $|v| = r$ の $\\exp_p$ による像で、$|J(r)|$ が $\\exp_p$ による伸びを測ります。'],
        sol: [[`$C(r) = \\int_0^{2\\pi} J(r)\\,d\\theta$ with $J(r) = ${n(R)}\\sin(r/${n(R)})$.`, `$J(r) = ${n(R)}\\sin(r/${n(R)})$ として $C(r) = \\int_0^{2\\pi} J(r)\\,d\\theta$ です。`], [`So $C(r) = 2\\pi\\cdot${n(R)}\\sin(r/${n(R)}) = 2\\pi r - \\tfrac{\\pi}{3}Kr^3 + \\dots$, smaller than the flat $2\\pi r$; this defect is how a surveyor could detect curvature without leaving the surface.`, `したがって $C(r) = 2\\pi\\cdot${n(R)}\\sin(r/${n(R)}) = 2\\pi r - \\tfrac{\\pi}{3}Kr^3 + \\dots$ で、平面の $2\\pi r$ より短くなります。測量者はこの不足から、曲面を離れずに曲率を検出できます。`]],
      };
      const v = (PI * R) / 2;
      return {
        q: [`On a sphere of radius $${n(R)}$, for which geodesic radius $r$ is the geodesic circle about a point longest?`, `半径 $${n(R)}$ の球面で、ある点を中心とする測地円が最も長くなる測地半径 $r$ はいくつですか。`],
        a: { type: 'num', v, show: `${n(R / 2)}\\pi` },
        hint: ['Maximize $C(r) = 2\\pi R\\sin(r/R)$.', '$C(r) = 2\\pi R\\sin(r/R)$ を最大にします。'],
        sol: [[`$C'(r) = 2\\pi\\cos(r/R) = 0$ first at $r/R = \\pi/2$.`, `$C'(r) = 2\\pi\\cos(r/R) = 0$ となる最初の点は $r/R = \\pi/2$ です。`], [`So $r = \\pi R/2 = ${f4(v)}$, the equator relative to the point; beyond it the circles shrink, and at $r = \\pi R$ they close on the conjugate point.`, `したがって $r = \\pi R/2 = ${f4(v)}$ で、その点から見た赤道です。それより先では円は縮み、$r = \\pi R$ で共役点へ閉じます。`]],
      };
    },
  ];

  /* ---------------- rg-holonomy: parallel transport round loops ---------------- */
  Q['rg-holonomy'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ph = r.int(5, 85), v = 360 * (1 - Math.sin(ph * D2R));
        return {
          q: [`A tangent vector is parallel transported once round the latitude circle $\\varphi = ${ph}^\\circ$ of the unit sphere. By how many degrees has it turned when it returns?`, `単位球面の緯線 $\\varphi = ${ph}^\\circ$ に沿って、接ベクトルを一周平行移動します。戻ったとき、何度回っていますか。`],
          a: { type: 'num', v, tol: 0.15, unit: ['°', '°'] },
          hint: ['The holonomy equals the curvature enclosed: the area of the cap above the circle.', 'ホロノミーは囲まれた曲率、つまり円より上の帽子の面積に等しくなります。'],
          sol: [[`The cap above latitude $\\varphi$ on the unit sphere has area $2\\pi(1 - \\sin\\varphi) = 2\\pi(1 - ${f4(Math.sin(ph * D2R))})$.`, `単位球面で緯度 $\\varphi$ より上の帽子の面積は $2\\pi(1 - \\sin\\varphi) = 2\\pi(1 - ${f4(Math.sin(ph * D2R))})$ です。`], [`With $K = 1$ this is the holonomy in radians, $${n(v, 2)}^\\circ$. Near the pole the vector barely turns; near the equator it turns almost a full circle, which looks like no turn at all.`, `$K = 1$ なのでこれがラジアンでのホロノミーで、$${n(v, 2)}^\\circ$ です。極の近くではベクトルはほとんど回らず、赤道の近くではほぼ一回転し、まったく回っていないように見えます。`]],
          set: { surf: 0, phi: ph },
        };
      }
      if (form === 1) {
        const al = r.int(10, 80), v = 360 * (1 - Math.sin(al * D2R));
        return {
          q: [`A cone has half-angle $\\alpha = ${al}^\\circ$. What is the holonomy, in degrees, of parallel transport once round a loop that encircles the apex?`, `半頂角 $\\alpha = ${al}^\\circ$ の円錐があります。頂点を一周囲むループに沿った平行移動のホロノミーは何度ですか。`],
          a: { type: 'num', v, tol: 0.15, unit: ['°', '°'] },
          hint: ['Unroll the cone: what angle is missing from the flat sector?', '円錐を展開します。平らな扇形から欠けている角はいくつですか。'],
          sol: [[`The cone unrolls into a sector of angle $\\Theta = 360^\\circ\\sin\\alpha = ${n(360 * Math.sin(al * D2R), 2)}^\\circ$.`, `円錐は角 $\\Theta = 360^\\circ\\sin\\alpha = ${n(360 * Math.sin(al * D2R), 2)}^\\circ$ の扇形に展開されます。`], [`The missing angle $360^\\circ - \\Theta = ${n(v, 2)}^\\circ$ is the holonomy: all the curvature of the cone sits at its apex.`, `欠けている角 $360^\\circ - \\Theta = ${n(v, 2)}^\\circ$ がホロノミーです。円錐の曲率はすべて頂点に集まっています。`]],
          set: { surf: 1, alpha: al },
        };
      }
      const ph = r.int(10, 80), v = 360 * Math.sin(ph * D2R);
      return {
        q: [`The cone tangent to the unit sphere along the latitude circle $\\varphi = ${ph}^\\circ$ is cut along a generator and unrolled. What is the angle $\\Theta$ of the sector, in degrees?`, `単位球面に緯線 $\\varphi = ${ph}^\\circ$ で接する円錐を、母線に沿って切り開いて展開します。扇形の角 $\\Theta$ は何度ですか。`],
        a: { type: 'num', v, tol: 0.15, unit: ['°', '°'] },
        hint: ['The tangent cone has half-angle $\\varphi$; a cone of half-angle $\\beta$ unrolls to a sector of angle $2\\pi\\sin\\beta$.', '接する円錐の半頂角は $\\varphi$ です。半頂角 $\\beta$ の円錐は角 $2\\pi\\sin\\beta$ の扇形に展開されます。'],
        sol: [[`The circle has radius $\\cos\\varphi$ and the slant from the apex is $\\cot\\varphi$, so the arc of length $2\\pi\\cos\\varphi$ sits on a circle of radius $\\cot\\varphi$.`, `円の半径は $\\cos\\varphi$、頂点からの母線の長さは $\\cot\\varphi$ なので、長さ $2\\pi\\cos\\varphi$ の弧が半径 $\\cot\\varphi$ の円の上にあります。`], [`$\\Theta = 2\\pi\\cos\\varphi/\\cot\\varphi = 2\\pi\\sin\\varphi = ${n(v, 2)}^\\circ$, and the holonomy round the circle is $360^\\circ - \\Theta$.`, `$\\Theta = 2\\pi\\cos\\varphi/\\cot\\varphi = 2\\pi\\sin\\varphi = ${n(v, 2)}^\\circ$ で、円を一周するホロノミーは $360^\\circ - \\Theta$ です。`]],
        set: { surf: 0, phi: ph },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1, 2, 3, 6371]), A = r.int(60, 120), B = r.int(50, 110), C = r.int(Math.max(20, 181 - A - B), 150), ex = (A + B + C - 180) * D2R, v = R * R * ex;
        const earth = R === 6371;
        return {
          q: [`A geodesic triangle on a sphere of radius $${earth ? '6371\\ \\text{km}' : n(R)}$ has angles $${A}^\\circ$, $${B}^\\circ$ and $${C}^\\circ$. What is its area${earth ? ' in square kilometers' : ''}?`, `半径 $${earth ? '6371\\ \\text{km}' : n(R)}$ の球面上の測地三角形の角が $${A}^\\circ$、$${B}^\\circ$、$${C}^\\circ$ です。その面積${earth ? '（平方キロメートル）' : ''}はいくつですか。`],
          a: { type: 'num', v, rel: 0.005 },
          hint: ['Transport a vector round the triangle: it turns by the angle excess, which equals $K$ times the area.', 'ベクトルを三角形に沿って一周運ぶと、角の超過だけ回ります。それは $K$ と面積の積に等しくなります。'],
          sol: [[`The angle excess is $${A} + ${B} + ${C} - 180 = ${A + B + C - 180}^\\circ = ${f4(ex)}$ rad.`, `角の超過は $${A} + ${B} + ${C} - 180 = ${A + B + C - 180}^\\circ = ${f4(ex)}$ ラジアンです。`], [`With $K = 1/R^2$, Gauss and Bonnet give area $= R^2 \\times ${f4(ex)} = ${earth ? n(v, 0) : f4(v)}$ (Girard's theorem): on a curved surface the angles of a triangle know its size.`, `$K = 1/R^2$ なので、ガウス・ボネより面積 $= R^2 \\times ${f4(ex)} = ${earth ? n(v, 0) : f4(v)}$ です（ジラールの定理）。曲がった面では、三角形の角がその大きさを知っています。`]],
        };
      }
      if (form === 1) {
        const R = r.pick([1, 2, 5, 10]), ph = r.int(10, 80), v = 2 * PI * R * R * (1 - Math.sin(ph * D2R));
        return {
          q: [`On a sphere of radius $${n(R)}$, a vector is carried round the latitude circle $\\varphi = ${ph}^\\circ$. Its holonomy times $R^2$ equals the area of a region. Compute that area.`, `半径 $${n(R)}$ の球面で、緯線 $\\varphi = ${ph}^\\circ$ に沿ってベクトルを運びます。そのホロノミーに $R^2$ を掛けると、ある領域の面積になります。その面積を求めてください。`],
          a: { type: 'num', v },
          hint: ['The region is the cap enclosed by the loop, on the side the loop turns toward.', '領域は、ループが曲がっていく側にある、ループで囲まれた帽子です。'],
          sol: [[`The cap above latitude $\\varphi$ has height $R(1 - \\sin\\varphi)$, and by Archimedes its area is $2\\pi R\\cdot R(1 - \\sin\\varphi)$.`, `緯度 $\\varphi$ より上の帽子の高さは $R(1 - \\sin\\varphi)$ で、アルキメデスによりその面積は $2\\pi R\\cdot R(1 - \\sin\\varphi)$ です。`], [`That is $${f4(v)}$, and the holonomy is this area times $K = 1/R^2$, namely $2\\pi(1 - \\sin\\varphi) = ${f4(v / (R * R))}$ rad, the same at every radius.`, `これは $${f4(v)}$ で、ホロノミーはこの面積に $K = 1/R^2$ を掛けた $2\\pi(1 - \\sin\\varphi) = ${f4(v / (R * R))}$ ラジアンで、半径によりません。`]],
          set: { surf: 0, phi: ph },
        };
      }
      const ph = r.pick([20, 30, 35, 40, 45, 48, 52, 60, 70]), sd = 23.934, v = sd / Math.sin(ph * D2R);
      return {
        q: [`A Foucault pendulum hangs at latitude $${ph}^\\circ$ N. Its swing plane turns, relative to the ground, by $360^\\circ\\sin\\varphi$ per sidereal day ($23.934$ h). How many hours does one full turn of the plane take?`, `北緯 $${ph}^\\circ$ にフーコーの振り子があります。振動面は地面に対して恒星日（$23.934$ 時間）あたり $360^\\circ\\sin\\varphi$ 回ります。振動面が一回転するのに何時間かかりますか。`],
        a: { type: 'num', v, tol: 0.05, unit: ['h', '時間'] },
        hint: ['The swing plane is parallel transported round the latitude circle once per sidereal day.', '振動面は恒星日に 1 回、緯線に沿って平行移動されます。'],
        sol: [[`Per sidereal day the plane turns by $360^\\circ\\sin ${ph}^\\circ = ${n(360 * Math.sin(ph * D2R), 2)}^\\circ$ relative to the ground.`, `恒星日あたり振動面は地面に対して $360^\\circ\\sin ${ph}^\\circ = ${n(360 * Math.sin(ph * D2R), 2)}^\\circ$ 回ります。`], [`A full turn takes $23.934/\\sin ${ph}^\\circ = ${n(v, 2)}$ h. Relative to the stars the plane lags by the holonomy $360^\\circ(1 - \\sin\\varphi)$ each day, the area of the polar cap.`, `一回転には $23.934/\\sin ${ph}^\\circ = ${n(v, 2)}$ 時間かかります。星に対しては、振動面は毎日ホロノミー $360^\\circ(1 - \\sin\\varphi)$、つまり極の帽子の面積だけ遅れます。`]],
        set: { surf: 0, phi: ph },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ph = r.int(8, 82), H = Math.round(360 * (1 - Math.sin(ph * D2R)) * 10) / 10, v = Math.asin(1 - H / 360) * R2D;
        return {
          q: [`At which latitude $\\varphi$ on the unit sphere does parallel transport round the latitude circle turn a vector by $${n(H, 1)}^\\circ$?`, `単位球面のどの緯度 $\\varphi$ で、緯線に沿った平行移動がベクトルを $${n(H, 1)}^\\circ$ 回しますか。`],
          a: { type: 'num', v, tol: 0.2, unit: ['°', '°'] },
          hint: ['Invert $H = 360^\\circ(1 - \\sin\\varphi)$.', '$H = 360^\\circ(1 - \\sin\\varphi)$ を逆に解きます。'],
          sol: [[`$\\sin\\varphi = 1 - H/360^\\circ = 1 - ${n(H, 1)}/360 = ${f4(1 - H / 360)}$.`, `$\\sin\\varphi = 1 - H/360^\\circ = 1 - ${n(H, 1)}/360 = ${f4(1 - H / 360)}$ です。`], [`So $\\varphi = ${n(v, 2)}^\\circ$. The holonomy decreases steadily from $360^\\circ$ at the equator to $0$ at the pole, so each angle occurs at exactly one northern latitude.`, `したがって $\\varphi = ${n(v, 2)}^\\circ$ です。ホロノミーは赤道の $360^\\circ$ から極の $0$ まで単調に減るので、どの角も北半球のちょうど 1 つの緯度で現れます。`]],
          set: { surf: 0, phi: ph },
        };
      }
      if (form === 1) {
        const R = r.pick([1, 2, 3]);
        return {
          q: [`On a sphere of radius $${n(R)}$, a loop runs once round the circle at angle $\\theta$ from the north pole, counterclockwise seen from above. Give the holonomy angle, in radians, as a function of $\\theta$.`, `半径 $${n(R)}$ の球面で、北極から角 $\\theta$ の円を、上から見て反時計回りに一周するループがあります。ホロノミー角（ラジアン）を $\\theta$ の関数として答えてください。`],
          a: { type: 'expr', v: '2*pi*(1-cos(theta))', vars: ['theta'], dom: { theta: [0.1, 1.5] }, lhs: ['$H(\\theta) =$', '$H(\\theta) =$'] },
          hint: ['Holonomy $= \\iint K\\,dA$ over the enclosed cap, with $K = 1/R^2$.', 'ホロノミー $= \\iint K\\,dA$（囲まれた帽子上、$K = 1/R^2$）です。'],
          sol: [[`The cap within angle $\\theta$ of the pole has area $2\\pi R^2(1 - \\cos\\theta)$.`, `極から角 $\\theta$ 以内の帽子の面積は $2\\pi R^2(1 - \\cos\\theta)$ です。`], [`Multiplying by $K = 1/R^2$ gives $H(\\theta) = 2\\pi(1 - \\cos\\theta)$, independent of the radius $${n(R)}$: holonomy measures total curvature, which is scale invariant on a surface.`, `$K = 1/R^2$ を掛けると $H(\\theta) = 2\\pi(1 - \\cos\\theta)$ となり、半径 $${n(R)}$ によりません。ホロノミーは曲率の総量を測り、それは曲面では尺度によりません。`]],
        };
      }
      const del = r.pick([30, 45, 60, 72, 90, 120, 150, 180, 216, 240]), al = Math.asin(1 - del / 360) * R2D;
      return {
        q: [`A paper disc has a wedge of angle $${del}^\\circ$ cut out, and the edges are taped together to make a cone. What is the cone's half-angle $\\alpha$, in degrees?`, `紙の円板から角 $${del}^\\circ$ のくさびを切り取り、切り口を貼り合わせて円錐を作ります。円錐の半頂角 $\\alpha$ は何度ですか。`],
        a: { type: 'num', v: al, tol: 0.1, unit: ['°', '°'] },
        hint: ['The remaining sector has angle $360^\\circ\\sin\\alpha$.', '残った扇形の角は $360^\\circ\\sin\\alpha$ です。'],
        sol: [[`The sector left has angle $360^\\circ - ${del}^\\circ = ${360 - del}^\\circ$, and a cone of half-angle $\\alpha$ unrolls to $360^\\circ\\sin\\alpha$.`, `残った扇形の角は $360^\\circ - ${del}^\\circ = ${360 - del}^\\circ$ で、半頂角 $\\alpha$ の円錐は $360^\\circ\\sin\\alpha$ に展開されます。`], [`So $\\sin\\alpha = ${f4(1 - del / 360)}$ and $\\alpha = ${n(al, 2)}^\\circ$. A loop round its apex has holonomy $${del}^\\circ$, exactly the wedge removed.`, `したがって $\\sin\\alpha = ${f4(1 - del / 360)}$、$\\alpha = ${n(al, 2)}^\\circ$ です。頂点を囲むループのホロノミーは $${del}^\\circ$ で、切り取ったくさびそのものです。`]],
        ...(al >= 10 && al <= 80 ? { set: { surf: 1, alpha: Math.round(al) } } : {}),
      };
    },
  ];

  /* ---------------- rg-jacobi: Jacobi fields and focusing ---------------- */
  const W = 0.75, SH = [['a bump', 'こぶ'], ['a dimple', 'くぼみ'], ['the flat plane', '平面'], ['a saddle', '鞍']];
  const OUT = [['they converge', '近づく'], ['they stay parallel', '平行のまま'], ['they diverge', '離れていく']];
  Q['rg-jacobi'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick([0, 2, 3]), Ktxt = s === 0 ? '$K > 0$' : s === 2 ? '$K = 0$' : '$K < 0$', v = s === 0 ? 0 : s === 2 ? 1 : 2;
        return {
          q: [`Two nearby geodesics start parallel and travel through a region where ${Ktxt}. What happens to their separation at first?`, `近くの 2 本の測地線が平行に出発し、${Ktxt} の領域を進みます。まず間隔はどうなりますか。`],
          a: { type: 'choice', opts: OUT, v, fixed: true },
          hint: ['The separation obeys $f\'\' = -Kf$.', '間隔は $f\'\' = -Kf$ に従います。'],
          sol: [[`With $f > 0$ and $f'(0) = 0$, the sign of $f'' = -Kf$ is the sign of $-K$.`, `$f > 0$、$f'(0) = 0$ なので、$f'' = -Kf$ の符号は $-K$ の符号です。`], [`So ${['$f$ bends down and the geodesics converge, as meridians do toward a pole', '$f$ stays constant and the geodesics stay parallel, as in the plane', '$f$ bends up and the geodesics spread, as in the hyperbolic plane'][v]}.`, `したがって${['$f$ は下に曲がり、子午線が極へ向かうように測地線は近づきます', '$f$ は一定で、平面のように測地線は平行のままです', '$f$ は上に曲がり、双曲平面のように測地線は広がります'][v]}。`]],
          set: { shape: s, b: 0 },
        };
      }
      if (form === 1) {
        const A = r.pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1]), v = (A * A) / W ** 4;
        return {
          q: [`The bump $h = A\\,e^{-(x^2+y^2)/2w^2}$ has $A = ${n(A)}$ and $w = 0.75$. What is its Gaussian curvature at the top?`, `こぶ $h = A\\,e^{-(x^2+y^2)/2w^2}$ で $A = ${n(A)}$、$w = 0.75$ です。頂上でのガウス曲率はいくつですか。`],
          a: { type: 'num', v },
          hint: ['At the top $\\nabla h = 0$, so $K = h_{xx}h_{yy} - h_{xy}^2$.', '頂上では $\\nabla h = 0$ なので $K = h_{xx}h_{yy} - h_{xy}^2$ です。'],
          sol: [[`At the origin $h_{xx} = h_{yy} = -A/w^2$ and $h_{xy} = 0$.`, `原点では $h_{xx} = h_{yy} = -A/w^2$、$h_{xy} = 0$ です。`], [`So $K = A^2/w^4 = ${n(A * A)}/${n(W ** 4)} = ${f4(v)}$, positive: the top focuses a beam like a lens.`, `したがって $K = A^2/w^4 = ${n(A * A)}/${n(W ** 4)} = ${f4(v)}$ で正です。頂上はレンズのようにビームを集めます。`]],
          set: { shape: 0, amp: A, b: 0 },
        };
      }
      const A = r.pick([0.3, 0.5, 0.6, 0.8, 0.9, 1, 1.2]);
      return {
        q: [`The saddle $h = A\\,xy\\,e^{-(x^2+y^2)/2w^2}$ has $A = ${n(A)}$. What is its Gaussian curvature at the origin?`, `鞍 $h = A\\,xy\\,e^{-(x^2+y^2)/2w^2}$ で $A = ${n(A)}$ です。原点でのガウス曲率はいくつですか。`],
        a: { type: 'num', v: -A * A },
        hint: ['At the origin only $h_{xy}$ is non-zero.', '原点では $h_{xy}$ だけが 0 でありません。'],
        sol: [[`At the origin $\\nabla h = 0$, $h_{xx} = h_{yy} = 0$ and $h_{xy} = A$.`, `原点では $\\nabla h = 0$、$h_{xx} = h_{yy} = 0$、$h_{xy} = A$ です。`], [`So $K = 0\\cdot 0 - A^2 = ${f4(-A * A)}$, negative whatever the sign of $A$: a saddle is a saddle whichever way it is turned.`, `したがって $K = 0\\cdot 0 - A^2 = ${f4(-A * A)}$ で、$A$ の符号によらず負です。鞍はどちら向きでも鞍です。`]],
        set: { shape: 3, amp: A, b: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([0.25, 0.5, 1, 2, 4, 9]), v = PI / (2 * Math.sqrt(K));
        return {
          q: [`On a surface of constant curvature $K = ${n(K)}$, a beam of geodesics starts parallel ($f(0) = 1$, $f'(0) = 0$). At what arc length do neighboring geodesics first cross?`, `一定の曲率 $K = ${n(K)}$ の曲面で、測地線のビームが平行に出発します（$f(0) = 1$、$f'(0) = 0$）。隣り合う測地線が最初に交わるのは弧長いくつのところですか。`],
          a: { type: 'num', v },
          hint: ['Solve $f\'\' + Kf = 0$ and find the first zero.', '$f\'\' + Kf = 0$ を解き、最初の零点を求めます。'],
          sol: [[`$f(s) = \\cos(\\sqrt{K}\\,s)$ with $\\sqrt{K} = ${f4(Math.sqrt(K))}$.`, `$\\sqrt{K} = ${f4(Math.sqrt(K))}$ として $f(s) = \\cos(\\sqrt{K}\\,s)$ です。`], [`Its first zero is at $s = \\pi/(2\\sqrt{K}) = ${f4(v)}$, a quarter of a great circle: parallel geodesics on a sphere meet at the pole.`, `最初の零点は $s = \\pi/(2\\sqrt{K}) = ${f4(v)}$ で、大円の 4 分の 1 です。球面上の平行な測地線は極で出会います。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([0.5, 1, 1.5, 2]), s = r.pick([0.5, 1, 1.5, 2]), v = Math.cosh(k * s);
        return {
          q: [`On a surface of constant curvature $K = ${n(-k * k)}$, a beam starts parallel with $f(0) = 1$, $f'(0) = 0$. Find $f(${n(s)})$.`, `一定の曲率 $K = ${n(-k * k)}$ の曲面で、ビームが $f(0) = 1$、$f'(0) = 0$ で平行に出発します。$f(${n(s)})$ を求めてください。`],
          a: { type: 'num', v },
          hint: ['With $K = -k^2$ the equation is $f\'\' = k^2 f$.', '$K = -k^2$ なら方程式は $f\'\' = k^2 f$ です。'],
          sol: [[`$f'' = ${n(k * k)}f$ with $f(0) = 1$, $f'(0) = 0$ gives $f(s) = \\cosh(${n(k)}s)$.`, `$f(0) = 1$、$f'(0) = 0$ のもとで $f'' = ${n(k * k)}f$ を解くと $f(s) = \\cosh(${n(k)}s)$ です。`], [`So $f(${n(s)}) = \\cosh(${n(k * s)}) = ${f4(v)}$: on a hyperbolic surface geodesics that start parallel separate exponentially.`, `よって $f(${n(s)}) = \\cosh(${n(k * s)}) = ${f4(v)}$ です。双曲的な曲面では、平行に出発した測地線は指数関数的に離れていきます。`]],
        };
      }
      const hx = r.pick([0, 0.5, 1, -0.5]), hy = r.pick([0, 0.5, -1]), hxx = r.pick([1, 2, -1, 0.5]), hyy = r.pick([1, -2, 3, 0.5]), hxy = r.pick([0, 0.5, 1]);
      const v = (hxx * hyy - hxy * hxy) / (1 + hx * hx + hy * hy) ** 2;
      return {
        q: [`At a point of the surface $z = h(x, y)$, $h_x = ${n(hx)}$, $h_y = ${n(hy)}$, $h_{xx} = ${n(hxx)}$, $h_{xy} = ${n(hxy)}$, $h_{yy} = ${n(hyy)}$. Find the Gaussian curvature there.`, `曲面 $z = h(x, y)$ のある点で $h_x = ${n(hx)}$、$h_y = ${n(hy)}$、$h_{xx} = ${n(hxx)}$、$h_{xy} = ${n(hxy)}$、$h_{yy} = ${n(hyy)}$ です。そこでのガウス曲率を求めてください。`],
        a: { type: 'num', v, tol: Math.max(1e-4, Math.abs(v) * 0.005) },
        hint: ['$K = (h_{xx}h_{yy} - h_{xy}^2)/(1 + h_x^2 + h_y^2)^2$.', '$K = (h_{xx}h_{yy} - h_{xy}^2)/(1 + h_x^2 + h_y^2)^2$ です。'],
        sol: [[`The numerator is $${n(hxx)}\\cdot ${n(hyy)} - ${n(hxy)}^2 = ${n(hxx * hyy - hxy * hxy)}$ and the denominator $(1 + ${n(hx * hx)} + ${n(hy * hy)})^2 = ${n((1 + hx * hx + hy * hy) ** 2)}$.`, `分子は $${n(hxx)}\\cdot ${n(hyy)} - ${n(hxy)}^2 = ${n(hxx * hyy - hxy * hxy)}$、分母は $(1 + ${n(hx * hx)} + ${n(hy * hy)})^2 = ${n((1 + hx * hx + hy * hy) ** 2)}$ です。`], [`So $K = ${f4(v)}$${v > 0 ? ', positive: nearby geodesics converge here' : v < 0 ? ', negative: nearby geodesics spread here' : ', zero: to second order the surface bends only one way'}.`, `したがって $K = ${f4(v)}$ で、${v > 0 ? '正です。ここでは近くの測地線が近づきます' : v < 0 ? '負です。ここでは近くの測地線が広がります' : '0 です。2 次までで見ると曲面は一方向にしか曲がっていません'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([0.5, 1, 2, 3]);
        return {
          q: [`On a surface of constant curvature $K = ${n(-k * k)}$, give the Jacobi field $f(s)$ with $f(0) = 0$, $f'(0) = 1$.`, `一定の曲率 $K = ${n(-k * k)}$ の曲面で、$f(0) = 0$、$f'(0) = 1$ を満たすヤコビ場 $f(s)$ を答えてください。`],
          a: { type: 'expr', v: `sinh(${k}*s)/${k}`, vars: ['s'], dom: { s: [0.1, 2] }, lhs: ['$f(s) =$', '$f(s) =$'] },
          hint: ['Solve $f\'\' = k^2 f$; the odd solution is a hyperbolic sine.', '$f\'\' = k^2 f$ を解きます。奇関数の解は双曲線正弦です。'],
          sol: [[`The solutions of $f'' = ${n(k * k)}f$ are $a\\cosh(${n(k)}s) + b\\sinh(${n(k)}s)$; $f(0) = 0$ gives $a = 0$ and $f'(0) = ${n(k)}b = 1$.`, `$f'' = ${n(k * k)}f$ の解は $a\\cosh(${n(k)}s) + b\\sinh(${n(k)}s)$ で、$f(0) = 0$ から $a = 0$、$f'(0) = ${n(k)}b = 1$ です。`], [`So $f(s) = \\sinh(${n(k)}s)/${n(k)}$. It never returns to zero, so there are no conjugate points, and geodesic circles grow like $2\\pi\\sinh(ks)/k$, exponentially in the radius.`, `したがって $f(s) = \\sinh(${n(k)}s)/${n(k)}$ です。0 に戻らないので共役点はなく、測地円の長さは $2\\pi\\sinh(ks)/k$、つまり半径について指数関数的に増えます。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 1, 1.5, 2]);
        return {
          q: [`On the surface $z = ${n(a / 2)}x^2$ (a parabolic cylinder), with coordinates $(x, y)$, give the Christoffel symbol $\\Gamma^{x}_{xx}$ as a function of $x$.`, `曲面 $z = ${n(a / 2)}x^2$（放物柱面）で、座標を $(x, y)$ とします。クリストッフェル記号 $\\Gamma^{x}_{xx}$ を $x$ の関数として答えてください。`],
          a: { type: 'expr', v: `${a * a}*x/(1+${a * a}*x^2)`, vars: ['x'], dom: { x: [-2, 2] }, lhs: ['$\\Gamma^{x}_{xx} =$', '$\\Gamma^{x}_{xx} =$'] },
          hint: ['For a graph, $\\Gamma^k_{ij} = h_k h_{ij}/(1 + |\\nabla h|^2)$.', 'グラフでは $\\Gamma^k_{ij} = h_k h_{ij}/(1 + |\\nabla h|^2)$ です。'],
          sol: [[`Here $h_x = ${n(a)}x$, $h_{xx} = ${n(a)}$ and $h_y = 0$, so $\\Gamma^{x}_{xx} = h_x h_{xx}/(1 + h_x^2)$.`, `ここでは $h_x = ${n(a)}x$、$h_{xx} = ${n(a)}$、$h_y = 0$ なので $\\Gamma^{x}_{xx} = h_x h_{xx}/(1 + h_x^2)$ です。`], [`That is $${n(a * a)}x/(1 + ${n(a * a)}x^2)$. The symbols are not zero, yet $K = h_{xx}h_{yy}/(1+h_x^2)^2 = 0$: Christoffel symbols depend on the coordinates, curvature does not, and this surface unrolls flat.`, `これは $${n(a * a)}x/(1 + ${n(a * a)}x^2)$ です。記号は 0 ではありませんが、$K = h_{xx}h_{yy}/(1+h_x^2)^2 = 0$ です。クリストッフェル記号は座標によりますが曲率はよらず、この曲面は平らに展開できます。`]],
        };
      }
      const K0 = r.pick([0.5, 0.8, 1, 1.5, 2, 2.5, 3]), A = Math.sqrt(K0) * W * W, As = Math.round(A / 0.05) * 0.05;
      return {
        q: [`For the bump $h = A\\,e^{-(x^2+y^2)/2w^2}$ with $w = 0.75$, which height $A > 0$ gives curvature $K = ${n(K0)}$ at the top?`, `$w = 0.75$ のこぶ $h = A\\,e^{-(x^2+y^2)/2w^2}$ で、頂上の曲率を $K = ${n(K0)}$ にする高さ $A > 0$ はいくつですか。`],
        a: { type: 'num', v: A },
        hint: ['Invert $K = A^2/w^4$.', '$K = A^2/w^4$ を逆に解きます。'],
        sol: [[`$A^2 = K w^4 = ${n(K0)}\\cdot ${n(W ** 4)} = ${f4(K0 * W ** 4)}$.`, `$A^2 = K w^4 = ${n(K0)}\\cdot ${n(W ** 4)} = ${f4(K0 * W ** 4)}$ です。`], [`So $A = ${f4(A)}$. The dimple $-A$ gives the same $K$, and so the same focusing, since the metric does not see the sign of $h$.`, `したがって $A = ${f4(A)}$ です。計量は $h$ の符号を区別しないので、くぼみ $-A$ でも同じ $K$、同じ集束になります。`]],
        ...(As >= 0.1 && As <= 1.2 ? { set: { shape: 0, amp: Number(As.toFixed(2)), b: 0 } } : {}),
      };
    },
  ];
})();
