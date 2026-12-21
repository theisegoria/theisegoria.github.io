'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, terms } = P.util;
  const PI = Math.PI, rad = (d) => d * PI / 180;

  // 1. curvature of a plane curve
  Q.curvature = [
    (r) => {
      const R = r.pick([0.5, 2, 4, 5, 8, 10, 0.25]);
      return {
        q: [`A circle has radius $${n(R)}$. What is its curvature $\\kappa$?`, `半径 $${n(R)}$ の円の曲率 $\\kappa$ はいくつですか。`],
        a: { type: 'num', v: 1 / R },
        hint: ['The osculating circle of a circle is the circle itself.', '円の接触円は、その円自身です。'],
        sol: [[`A circle turns through $2\\pi$ in arc length $2\\pi R$, so its tangent turns at rate $1/R$.`, `円は弧長 $2\\pi R$ で接線が $2\\pi$ 回るので、接線の回転率は $1/R$ です。`], [`$\\kappa = 1/${n(R)} = ${n(1 / R)}$.`, `$\\kappa = 1/${n(R)} = ${n(1 / R)}$ です。`]],
      };
    },
    (r) => {
      const a = r.pick([0.5, 1, 1.5, 2, -1, -0.5, 3]), x0 = r.pick([0, 0.5, 1, -1, 2, -0.5]);
      const s = 2 * a * x0, k = 2 * a / (1 + s * s) ** 1.5;
      return {
        q: [`Find the signed curvature of $y = ${terms([[a, 'x^2']])}$ at $x = ${n(x0)}$. Give three decimals.`, `$y = ${terms([[a, 'x^2']])}$ の $x = ${n(x0)}$ における符号付き曲率を求めてください（小数第3位まで）。`],
        a: { type: 'num', v: k, tol: 6e-4 },
        hint: ['For a graph, $\\kappa = y\'\'/(1 + y\'^2)^{3/2}$.', 'グラフでは $\\kappa = y\'\'/(1 + y\'^2)^{3/2}$ です。'],
        sol: [[`$y' = ${n(2 * a)}x$, so $y'(${n(x0)}) = ${n(s)}$; $y'' = ${n(2 * a)}$.`, `$y' = ${n(2 * a)}x$ より $y'(${n(x0)}) = ${n(s)}$、$y'' = ${n(2 * a)}$ です。`], [`$\\kappa = \\dfrac{${n(2 * a)}}{(1 + ${n(s * s)})^{3/2}} = ${n(k, 4)}$.`, `$\\kappa = \\dfrac{${n(2 * a)}}{(1 + ${n(s * s)})^{3/2}} = ${n(k, 4)}$ です。`], ['The curvature is largest at the vertex, where the slope is zero, and decays as the parabola straightens.', '曲率は傾きが 0 の頂点で最大で、放物線がまっすぐになるにつれて小さくなります。']],
      };
    },
    (r) => {
      const kind = r.int(0, 1);
      if (kind === 0) {
        const a = r.pick([1, 2, 3, 0.5, -1, -2]);
        return {
          q: [`Write the signed curvature $\\kappa(x)$ of the graph $y = ${terms([[a, 'x^3']])}$ as a function of $x$.`, `グラフ $y = ${terms([[a, 'x^3']])}$ の符号付き曲率 $\\kappa(x)$ を $x$ の式で表してください。`],
          a: { type: 'expr', v: `${6 * a}x/(1+(${3 * a}x^2)^2)^(3/2)`, vars: ['x'], dom: { x: [-1.5, 1.5] }, lhs: ['$\\kappa(x) =$', '$\\kappa(x) =$'] },
          hint: ['Use $\\kappa = y\'\'/(1 + y\'^2)^{3/2}$, then look at where it changes sign.', '$\\kappa = y\'\'/(1 + y\'^2)^{3/2}$ を使い、符号が変わる点にも注目してください。'],
          sol: [[`$y' = ${n(3 * a)}x^2$ and $y'' = ${n(6 * a)}x$.`, `$y' = ${n(3 * a)}x^2$、$y'' = ${n(6 * a)}x$ です。`], [`$\\kappa(x) = \\dfrac{${n(6 * a)}x}{\\left(1 + ${n(9 * a * a)}x^4\\right)^{3/2}}$.`, `$\\kappa(x) = \\dfrac{${n(6 * a)}x}{\\left(1 + ${n(9 * a * a)}x^4\\right)^{3/2}}$ です。`], ['It vanishes at $x = 0$, the inflection point, where the curve switches from bending one way to the other.', '$x = 0$ は変曲点で $\\kappa = 0$ となり、曲がる向きが入れ替わります。']],
        };
      }
      const a = r.pick([2, 3, 4, 5]), b = r.pick([1, 2, 3].filter((x) => x !== a));
      const kmax = Math.max(a / (b * b), b / (a * a)), kmin = Math.min(a / (b * b), b / (a * a));
      return {
        q: [`The ellipse $x = ${a}\\cos t,\\ y = ${b}\\sin t$. What is the ratio of its largest to its smallest curvature?`, `楕円 $x = ${a}\\cos t,\\ y = ${b}\\sin t$ の曲率の最大値と最小値の比を求めてください。`],
        a: { type: 'num', v: kmax / kmin, show: frac(Math.max(a, b) ** 3, Math.min(a, b) ** 3) },
        hint: ['$\\kappa = |x\'y\'\' - y\'x\'\'|/(x\'^2 + y\'^2)^{3/2}$; check the ends of each axis.', '$\\kappa = |x\'y\'\' - y\'x\'\'|/(x\'^2 + y\'^2)^{3/2}$ を各軸の端で調べてください。'],
        sol: [[`$x'y'' - y'x'' = ${a * b}$, so $\\kappa(t) = ${a * b}/(${a * a}\\sin^2 t + ${b * b}\\cos^2 t)^{3/2}$.`, `$x'y'' - y'x'' = ${a * b}$ なので $\\kappa(t) = ${a * b}/(${a * a}\\sin^2 t + ${b * b}\\cos^2 t)^{3/2}$ です。`], [`At $t = 0$: $\\kappa = ${a}/${b * b}$. At $t = \\pi/2$: $\\kappa = ${b}/${a * a}$.`, `$t = 0$ で $\\kappa = ${a}/${b * b}$、$t = \\pi/2$ で $\\kappa = ${b}/${a * a}$ です。`], [`The ratio is $(${Math.max(a, b)}/${Math.min(a, b)})^3 = ${frac(Math.max(a, b) ** 3, Math.min(a, b) ** 3)}$: the ends of the long axis bend hardest.`, `比は $(${Math.max(a, b)}/${Math.min(a, b)})^3 = ${frac(Math.max(a, b) ** 3, Math.min(a, b) ** 3)}$ で、長軸の端がいちばん強く曲がります。`]],
      };
    },
  ];

  // 2. geodesics on a torus, R = 2, r = 0.8
  const TR = 2, Tr = 0.8, rho = (v) => TR + Tr * Math.cos(v);
  Q['geodesic-surface'] = [
    (r) => {
      const v = r.pick([0, 30, 45, 60, 90, 120, 135, 150, 180, -60, -90]);
      return {
        q: [`On the torus with $R = 2$, $r = 0.8$, how far from the axis is the point at tube angle $v = ${v}^\\circ$? ($\\rho = R + r\\cos v$.)`, `$R = 2$、$r = 0.8$ のトーラスで、管の角度 $v = ${v}^\\circ$ の点は軸からどれだけ離れていますか（$\\rho = R + r\\cos v$）。`],
        a: { type: 'num', v: rho(rad(v)), tol: 0.002 },
        sol: [[`$\\rho = 2 + 0.8\\cos ${v}^\\circ = 2 + ${n(0.8 * Math.cos(rad(v)), 4)} = ${n(rho(rad(v)), 4)}$.`, `$\\rho = 2 + 0.8\\cos ${v}^\\circ = 2 + ${n(0.8 * Math.cos(rad(v)), 4)} = ${n(rho(rad(v)), 4)}$ です。`], ['The outer equator ($v = 0$) is farthest from the axis, at $2.8$; the inner equator ($v = 180^\\circ$) nearest, at $1.2$.', '外側の赤道 ($v = 0$) が最も遠く $2.8$、内側の赤道 ($v = 180^\\circ$) が最も近く $1.2$ です。']],
        set: { latitude: Math.max(-170, Math.min(170, v)) },
      };
    },
    (r) => {
      const v = r.step(-150, 150, 15), psi = r.step(-75, 75, 15);
      const c = rho(rad(v)) * Math.cos(rad(psi));
      return {
        q: [`A geodesic leaves the tube angle $v_0 = ${v}^\\circ$ at heading $\\psi = ${psi}^\\circ$ to the parallel. Find its Clairaut constant $c = \\rho\\cos\\psi$ ($R = 2$, $r = 0.8$).`, `測地線が管の角度 $v_0 = ${v}^\\circ$ から緯線と $\\psi = ${psi}^\\circ$ の向きで出発します。クレロー定数 $c = \\rho\\cos\\psi$ を求めてください（$R = 2$、$r = 0.8$）。`],
        a: { type: 'num', v: c, tol: 0.003 },
        hint: ['First find $\\rho(v_0) = R + r\\cos v_0$.', 'まず $\\rho(v_0) = R + r\\cos v_0$ を求めます。'],
        sol: [[`$\\rho(v_0) = 2 + 0.8\\cos ${v}^\\circ = ${n(rho(rad(v)), 4)}$.`, `$\\rho(v_0) = 2 + 0.8\\cos ${v}^\\circ = ${n(rho(rad(v)), 4)}$ です。`], [`$c = ${n(rho(rad(v)), 4)}\\cos ${psi}^\\circ = ${n(c, 4)}$.`, `$c = ${n(rho(rad(v)), 4)}\\cos ${psi}^\\circ = ${n(c, 4)}$ です。`], ['Clairaut: on a surface of revolution this product stays constant along every geodesic, which is what the readout\'s drift checks.', 'クレローの定理により、回転面上ではこの積がどの測地線に沿っても一定です。読み取り欄のずれはこれを確かめています。']],
        set: { latitude: v, heading: psi },
      };
    },
    (r) => {
      let v, psi, c;
      do { v = r.step(-60, 60, 15); psi = r.step(15, 60, 15); c = rho(rad(v)) * Math.cos(rad(psi)); } while (Math.abs(Math.abs(c) - (TR - Tr)) < 0.08);
      const trapped = Math.abs(c) > TR - Tr;
      const vb = trapped ? Math.acos((Math.abs(c) - TR) / Tr) * 180 / PI : null;
      if (trapped && r.chance(0.6)) {
        return {
          q: [`Start at $v_0 = ${v}^\\circ$ with heading $\\psi = ${psi}^\\circ$ ($R = 2$, $r = 0.8$). The geodesic cannot reach the inner equator. Between which tube angles $\\pm v_b$ does it oscillate? Give $v_b$ in degrees.`, `$v_0 = ${v}^\\circ$、$\\psi = ${psi}^\\circ$ で出発します（$R = 2$、$r = 0.8$）。この測地線は内側の赤道に届きません。管の角度 $\\pm v_b$ の間を振動するとき、$v_b$ を度で答えてください。`],
          a: { type: 'num', v: vb, tol: 0.15, unit: ['°', '°'] },
          hint: ['At the turning latitude the geodesic runs along the parallel, so $\\cos\\psi = \\pm 1$ there and $\\rho(v_b) = |c|$.', '折り返す緯度では測地線は緯線に沿うので $\\cos\\psi = \\pm 1$、すなわち $\\rho(v_b) = |c|$ です。'],
          sol: [[`$c = \\rho(v_0)\\cos\\psi = ${n(rho(rad(v)), 4)}\\cdot\\cos ${psi}^\\circ = ${n(c, 4)}$, and $|c| > R - r = 1.2$.`, `$c = \\rho(v_0)\\cos\\psi = ${n(rho(rad(v)), 4)}\\cdot\\cos ${psi}^\\circ = ${n(c, 4)}$ で、$|c| > R - r = 1.2$ です。`], [`Solve $2 + 0.8\\cos v_b = ${n(Math.abs(c), 4)}$: $\\cos v_b = ${n((Math.abs(c) - TR) / Tr, 4)}$.`, `$2 + 0.8\\cos v_b = ${n(Math.abs(c), 4)}$ を解くと $\\cos v_b = ${n((Math.abs(c) - TR) / Tr, 4)}$ です。`], [`$v_b = ${n(vb, 2)}^\\circ$. The geodesic is trapped in the band $|v| \\le v_b$ on the outer side.`, `$v_b = ${n(vb, 2)}^\\circ$ で、測地線は外側の帯 $|v| \\le v_b$ に閉じ込められます。`]],
          set: { latitude: v, heading: psi, arc: 1 },
        };
      }
      return {
        q: [`Start at $v_0 = ${v}^\\circ$ with heading $\\psi = ${psi}^\\circ$ on the torus $R = 2$, $r = 0.8$. Does the geodesic pass through the hole (reach the inner equator)?`, `トーラス $R = 2$、$r = 0.8$ 上で $v_0 = ${v}^\\circ$、$\\psi = ${psi}^\\circ$ で出発します。測地線は穴をくぐります（内側の赤道に届きます）か。`],
        a: { type: 'choice', opts: [['Yes: $|c| < R - r$, so it winds through the hole.', 'はい。$|c| < R - r$ なので穴をくぐります。'], ['No: $|c| > R - r$, so it stays on the outer side.', 'いいえ。$|c| > R - r$ なので外側にとどまります。']], v: trapped ? 1 : 0, fixed: true },
        hint: ['Compare the Clairaut constant $|c|$ with the inner radius $R - r = 1.2$.', 'クレロー定数 $|c|$ と内側の半径 $R - r = 1.2$ を比べてください。'],
        sol: [[`$c = \\rho(v_0)\\cos\\psi = ${n(rho(rad(v)), 4)}\\cos ${psi}^\\circ = ${n(c, 4)}$.`, `$c = \\rho(v_0)\\cos\\psi = ${n(rho(rad(v)), 4)}\\cos ${psi}^\\circ = ${n(c, 4)}$ です。`], ['Along the geodesic $\\rho\\cos\\psi = c$ and $|\\cos\\psi| \\le 1$, so it can only visit latitudes where $\\rho \\ge |c|$.', '測地線に沿って $\\rho\\cos\\psi = c$ で $|\\cos\\psi| \\le 1$ なので、$\\rho \\ge |c|$ の緯度にしか行けません。'], [trapped ? `$|c| = ${n(Math.abs(c), 3)} > 1.2$, so the inner equator ($\\rho = 1.2$) is out of reach.` : `$|c| = ${n(Math.abs(c), 3)} < 1.2$, so every latitude is allowed and the geodesic winds through the hole.`, trapped ? `$|c| = ${n(Math.abs(c), 3)} > 1.2$ なので、内側の赤道 ($\\rho = 1.2$) には届きません。` : `$|c| = ${n(Math.abs(c), 3)} < 1.2$ なのですべての緯度に行け、測地線は穴をくぐります。`]],
        set: { latitude: v, heading: psi, arc: 1 },
      };
    },
  ];

  // 3. Gaussian curvature of a graph
  Q.gaussian = [
    (r) => {
      const a = r.pick([1, 2, -1, 3, 0.5]), b = r.pick([1, -1, 2, -2, 0, 0.5, -3]);
      const K = a * b;
      return {
        q: [`What is the Gaussian curvature at the origin of $z = \\tfrac12(${terms([[a, 'x^2'], [b, 'y^2']])})$?`, `$z = \\tfrac12(${terms([[a, 'x^2'], [b, 'y^2']])})$ の原点におけるガウス曲率はいくつですか。`],
        a: { type: 'num', v: K },
        hint: ['At a critical point of a graph, $K = f_{xx}f_{yy} - f_{xy}^2$.', 'グラフの臨界点では $K = f_{xx}f_{yy} - f_{xy}^2$ です。'],
        sol: [[`At the origin the gradient vanishes, so $E = G = 1$, $F = 0$ and $L, M, N$ are the second derivatives.`, `原点では勾配が 0 なので $E = G = 1$、$F = 0$ で、$L, M, N$ は2階導関数そのものです。`], [`$f_{xx} = ${n(a)}$, $f_{yy} = ${n(b)}$, $f_{xy} = 0$, so $K = ${n(K)}$: ${K > 0 ? 'a bowl' : K < 0 ? 'a saddle' : 'flat in one direction'}.`, `$f_{xx} = ${n(a)}$、$f_{yy} = ${n(b)}$、$f_{xy} = 0$ より $K = ${n(K)}$ で、${K > 0 ? '鉢型' : K < 0 ? '鞍型' : '一方向に平ら'}です。`]],
        set: a === 1 && Math.abs(b) <= 1 ? { saddle: -b } : undefined,
      };
    },
    (r) => {
      let b = 0; while (b === 0) b = r.step(-1, 1, 0.25);
      const x = r.step(-1, 1, 0.25), y = r.step(-1, 1, 0.25);
      const K = b / (1 + x * x + b * b * y * y) ** 2;
      return {
        q: [`On $z = \\tfrac12(${terms([[1, 'x^2'], [b, 'y^2']])})$, find $K$ at $(x, y) = (${n(x)}, ${n(y)})$. Give four decimals.`, `$z = \\tfrac12(${terms([[1, 'x^2'], [b, 'y^2']])})$ 上の点 $(x, y) = (${n(x)}, ${n(y)})$ における $K$ を求めてください（小数第4位まで）。`],
        a: { type: 'num', v: K, tol: 6e-5 },
        hint: ['For a graph $z = f(x, y)$, $K = (f_{xx}f_{yy} - f_{xy}^2)/(1 + f_x^2 + f_y^2)^2$.', 'グラフ $z = f(x, y)$ では $K = (f_{xx}f_{yy} - f_{xy}^2)/(1 + f_x^2 + f_y^2)^2$ です。'],
        sol: [[`$f_x = x = ${n(x)}$, $f_y = ${n(b)}y = ${n(b * y)}$, $f_{xx}f_{yy} - f_{xy}^2 = ${n(b)}$.`, `$f_x = x = ${n(x)}$、$f_y = ${n(b)}y = ${n(b * y)}$、$f_{xx}f_{yy} - f_{xy}^2 = ${n(b)}$ です。`], [`$K = \\dfrac{${n(b)}}{(1 + ${n(x * x)} + ${n(b * b * y * y)})^2} = ${n(K, 5)}$.`, `$K = \\dfrac{${n(b)}}{(1 + ${n(x * x)} + ${n(b * b * y * y)})^2} = ${n(K, 5)}$ です。`], ['Away from the origin the surface tilts and $K$ shrinks toward zero, but its sign is the sign of $b$ everywhere.', '原点から離れると曲面が傾いて $K$ は 0 に近づきますが、符号は至るところ $b$ の符号です。']],
        set: Math.abs(b) <= 1 ? { saddle: -b } : undefined,
      };
    },
    (r) => {
      let a, b, c;
      do { a = r.int(-3, 3); b = r.int(-3, 3); c = r.int(-2, 2); } while (c === 0 && r.chance(0.7) || (a === 0 && b === 0));
      const tr = a + b, det = a * b - c * c, disc = Math.sqrt(tr * tr - 4 * det);
      const k1 = (tr + disc) / 2, k2 = (tr - disc) / 2;
      const f = terms([[a / 2 === Math.round(a / 2) ? a / 2 : a / 2, 'x^2'], [c, 'xy'], [b / 2, 'y^2']]);
      return {
        q: [`For $z = ${f}$, find the principal curvatures $\\kappa_1 \\ge \\kappa_2$ at the origin.`, `$z = ${f}$ の原点における主曲率 $\\kappa_1 \\ge \\kappa_2$ を求めてください。`],
        a: { type: 'tuple', v: [k1, k2], labels: ['$\\kappa_1$', '$\\kappa_2$'], tol: 0.002 },
        hint: ['At the origin the shape operator is the Hessian; its eigenvalues are the principal curvatures.', '原点では形作用素はヘッセ行列そのもので、その固有値が主曲率です。'],
        sol: [[`The Hessian is $\\begin{pmatrix} ${a} & ${c} \\\\ ${c} & ${b} \\end{pmatrix}$, with trace $${tr}$ and determinant $${det}$.`, `ヘッセ行列は $\\begin{pmatrix} ${a} & ${c} \\\\ ${c} & ${b} \\end{pmatrix}$ で、跡は $${tr}$、行列式は $${det}$ です。`], [`$\\kappa = \\tfrac12\\left(${tr} \\pm \\sqrt{${tr * tr} - 4\\cdot(${det})}\\right)$, so $\\kappa_1 = ${n(k1, 4)}$, $\\kappa_2 = ${n(k2, 4)}$.`, `$\\kappa = \\tfrac12\\left(${tr} \\pm \\sqrt{${tr * tr} - 4\\cdot(${det})}\\right)$ より $\\kappa_1 = ${n(k1, 4)}$、$\\kappa_2 = ${n(k2, 4)}$ です。`], [`Check: $K = \\kappa_1\\kappa_2 = ${det}$ and $H = (\\kappa_1 + \\kappa_2)/2 = ${n(tr / 2)}$. ${det > 0 ? 'Same signs: an elliptic point.' : det < 0 ? 'Opposite signs: a hyperbolic (saddle) point.' : 'One is zero: a parabolic point.'}`, `確認：$K = \\kappa_1\\kappa_2 = ${det}$、$H = (\\kappa_1 + \\kappa_2)/2 = ${n(tr / 2)}$。${det > 0 ? '同符号なので楕円点です。' : det < 0 ? '異符号なので双曲点（鞍点）です。' : '一方が 0 なので放物点です。'}`]],
      };
    },
  ];

  /* ---------- 4. the Frenet-Serret frame ---------- */
  Q['dg-frenet'] = [
    (r) => {
      const a = r.pick([0.5, 1, 1.5, 2]), b = r.pick([0.25, 0.5, 1, 1.5]), d = a * a + b * b, which = r.int(0, 1);
      return {
        q: [`Find the ${which ? 'torsion' : 'curvature'} of the helix $(${n(a)}\\cos t,\\ ${n(a)}\\sin t,\\ ${n(b)}t)$.`, `らせん $(${n(a)}\\cos t,\\ ${n(a)}\\sin t,\\ ${n(b)}t)$ の${which ? '捩率' : '曲率'}を求めてください。`],
        a: { type: 'num', v: which ? b / d : a / d },
        hint: ['For $(a\\cos t,a\\sin t,bt)$: $\\kappa=a/(a^2+b^2)$, $\\tau=b/(a^2+b^2)$.', '$(a\\cos t,a\\sin t,bt)$ では $\\kappa=a/(a^2+b^2)$、$\\tau=b/(a^2+b^2)$ です。'],
        sol: [[`$a^2+b^2=${n(d)}$.`, `$a^2+b^2=${n(d)}$ です。`], [`$${which ? '\\tau' : '\\kappa'}=${n(which ? b : a)}/${n(d)}=${n(which ? b / d : a / d)}$, the same at every point: the helix turns and twists at a steady rate.`, `$${which ? '\\tau' : '\\kappa'}=${n(which ? b : a)}/${n(d)}=${n(which ? b / d : a / d)}$ で、どの点でも同じです。らせんは一定の割合で曲がり、ねじれます。`]],
        set: { curve: 0, at: 0.3 },
      };
    },
    (r) => {
      const c = r.int(1, 3), dd = r.nz(-3, 3), which = r.int(0, 1);
      const kap = 2 * c, tau = 3 * dd / c;
      return {
        q: [`For the curve $\\mathbf r(t)=(t,\\ ${c === 1 ? '' : c}t^2,\\ ${dd === 1 ? '' : dd === -1 ? '-' : dd}t^3)$, find the ${which ? 'torsion' : 'curvature'} at $t=0$.`, `曲線 $\\mathbf r(t)=(t,\\ ${c === 1 ? '' : c}t^2,\\ ${dd === 1 ? '' : dd === -1 ? '-' : dd}t^3)$ の $t=0$ での${which ? '捩率' : '曲率'}を求めてください。`],
        a: { type: 'num', v: which ? tau : kap, show: which ? frac(3 * dd, c) : String(kap) },
        hint: ['Use $\\kappa=|\\mathbf r\'\\times\\mathbf r\'\'|/|\\mathbf r\'|^3$ and $\\tau=(\\mathbf r\'\\times\\mathbf r\'\')\\cdot\\mathbf r\'\'\'/|\\mathbf r\'\\times\\mathbf r\'\'|^2$.', '$\\kappa=|\\mathbf r\'\\times\\mathbf r\'\'|/|\\mathbf r\'|^3$、$\\tau=(\\mathbf r\'\\times\\mathbf r\'\')\\cdot\\mathbf r\'\'\'/|\\mathbf r\'\\times\\mathbf r\'\'|^2$ を使います。'],
        sol: [[`At $t=0$: $\\mathbf r'=(1,0,0)$, $\\mathbf r''=(0,${2 * c},0)$, $\\mathbf r'''=(0,0,${6 * dd})$, so $\\mathbf r'\\times\\mathbf r''=(0,0,${2 * c})$.`, `$t=0$ では $\\mathbf r'=(1,0,0)$、$\\mathbf r''=(0,${2 * c},0)$、$\\mathbf r'''=(0,0,${6 * dd})$ なので $\\mathbf r'\\times\\mathbf r''=(0,0,${2 * c})$ です。`], [which ? `$\\tau=\\dfrac{${2 * c}\\cdot${6 * dd}}{${4 * c * c}}=${n(tau)}$: the cubic term lifts the curve out of its osculating plane.` : `$\\kappa=${2 * c}/1^3=${kap}$: the quadratic term alone sets the bending at the origin.`, which ? `$\\tau=\\dfrac{${2 * c}\\cdot${6 * dd}}{${4 * c * c}}=${n(tau)}$ です。3次の項が曲線を接触平面から持ち上げます。` : `$\\kappa=${2 * c}/1^3=${kap}$ です。原点での曲がりは2次の項だけで決まります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.pick([0.5, 0.8, 1, 0.6]), t = r.pick([0.2, 0.4, 0.5, 0.8]), d = k * k + t * t;
        return {
          q: [`A curve has constant curvature $\\kappa=${n(k)}$ and constant torsion $\\tau=${n(t)}$. It is a helix $(a\\cos s',a\\sin s',bs')$; find $a$ and $b$.`, `曲線の曲率は一定で $\\kappa=${n(k)}$、捩率も一定で $\\tau=${n(t)}$ です。これはらせん $(a\\cos s',a\\sin s',bs')$ です。$a$ と $b$ を求めてください。`],
          a: { type: 'tuple', v: [k / d, t / d], labels: ['$a$', '$b$'] },
          hint: ['Invert $\\kappa=a/(a^2+b^2)$, $\\tau=b/(a^2+b^2)$: note $\\kappa^2+\\tau^2=1/(a^2+b^2)$.', '$\\kappa=a/(a^2+b^2)$、$\\tau=b/(a^2+b^2)$ を逆に解きます。$\\kappa^2+\\tau^2=1/(a^2+b^2)$ に注目します。'],
          sol: [[`$\\kappa^2+\\tau^2=${n(d)}$, so $a^2+b^2=1/${n(d)}$.`, `$\\kappa^2+\\tau^2=${n(d)}$ なので $a^2+b^2=1/${n(d)}$ です。`], [`$a=\\kappa/(\\kappa^2+\\tau^2)=${n(k / d)}$ and $b=\\tau/(\\kappa^2+\\tau^2)=${n(t / d)}$. By the fundamental theorem of curves, this helix is the only curve with these $\\kappa,\\tau$, up to a rigid motion.`, `$a=\\kappa/(\\kappa^2+\\tau^2)=${n(k / d)}$、$b=\\tau/(\\kappa^2+\\tau^2)=${n(t / d)}$ です。曲線論の基本定理により、剛体運動を除いてこの $\\kappa,\\tau$ をもつ曲線はこのらせんだけです。`]],
          set: { curve: 0, at: 0.5 },
        };
      }
      const a = r.pick([1, 2, 3]);
      return {
        q: [`For the helix $(${a === 1 ? '' : a}\\cos t,\\ ${a === 1 ? '' : a}\\sin t,\\ bt)$, write the curvature $\\kappa$ as a function of $b$.`, `らせん $(${a === 1 ? '' : a}\\cos t,\\ ${a === 1 ? '' : a}\\sin t,\\ bt)$ の曲率 $\\kappa$ を $b$ の関数として書いてください。`],
        a: { type: 'expr', v: `${a}/(${a * a}+b^2)`, vars: ['b'], lhs: ['$\\kappa(b)=$', '$\\kappa(b)=$'] },
        hint: ['$|\\mathbf r\'|^2=a^2+b^2$ and $|\\mathbf r\'\\times\\mathbf r\'\'|=a\\sqrt{a^2+b^2}$.', '$|\\mathbf r\'|^2=a^2+b^2$、$|\\mathbf r\'\\times\\mathbf r\'\'|=a\\sqrt{a^2+b^2}$ です。'],
        sol: [[`$\\kappa=\\dfrac{${a}\\sqrt{${a * a}+b^2}}{(${a * a}+b^2)^{3/2}}=\\dfrac{${a}}{${a * a}+b^2}$.`, `$\\kappa=\\dfrac{${a}\\sqrt{${a * a}+b^2}}{(${a * a}+b^2)^{3/2}}=\\dfrac{${a}}{${a * a}+b^2}$ です。`], [`At $b=0$ it is the circle's $1/${a}$; stretching the helix lowers its curvature toward $0$, the straight line.`, `$b=0$ では円の $1/${a}$ で、らせんを引き伸ばすと曲率は直線の $0$ に向かって下がります。`]],
      };
    },
  ];

  /* ---------- 5. principal curvatures and Euler's formula ---------- */
  Q['dg-principal'] = [
    (r) => {
      const k1 = r.pick([0.5, 1, 1.5, 2, 3]), k2 = r.pick([-2, -1, -0.5, 0, 0.5, 1]), which = r.int(0, 1);
      return {
        q: [`At a point of a surface the principal curvatures are $\\kappa_1=${n(k1)}$ and $\\kappa_2=${n(k2)}$. Find the ${which ? 'mean curvature $H$' : 'Gaussian curvature $K$'}.`, `曲面のある点で主曲率が $\\kappa_1=${n(k1)}$、$\\kappa_2=${n(k2)}$ です。${which ? '平均曲率 $H$' : 'ガウス曲率 $K$'}を求めてください。`],
        a: { type: 'num', v: which ? (k1 + k2) / 2 : k1 * k2, tol: 1e-9 },
        hint: ['$K=\\kappa_1\\kappa_2$ and $H=\\tfrac12(\\kappa_1+\\kappa_2)$.', '$K=\\kappa_1\\kappa_2$、$H=\\tfrac12(\\kappa_1+\\kappa_2)$ です。'],
        sol: [[which ? `$H=\\tfrac12(${n(k1)}+${n(k2)})=${n((k1 + k2) / 2)}$.` : `$K=${n(k1)}\\cdot${n(k2)}=${n(k1 * k2)}$.`, which ? `$H=\\tfrac12(${n(k1)}+${n(k2)})=${n((k1 + k2) / 2)}$ です。` : `$K=${n(k1)}\\cdot${n(k2)}=${n(k1 * k2)}$ です。`], [k1 * k2 > 0 ? 'Both curvatures have the same sign: an elliptic point.' : k1 * k2 < 0 ? 'Opposite signs: a hyperbolic, saddle-like point.' : 'One curvature is zero: a parabolic point.', k1 * k2 > 0 ? '2つの曲率は同符号で、楕円点です。' : k1 * k2 < 0 ? '異符号で、鞍のような双曲点です。' : '一方の曲率が0で、放物点です。']],
      };
    },
    (r) => {
      const form = r.int(0, 1), k1 = r.pick([1, 1.5, 2, 3]), k2 = r.pick([-2, -1, -0.5, 0.25, 0.5]);
      if (form === 0) {
        const th = r.pick([30, 45, 60, 120, 150]), v = k1 * Math.cos(rad(th)) ** 2 + k2 * Math.sin(rad(th)) ** 2;
        return {
          q: [`With principal curvatures $\\kappa_1=${n(k1)}$ and $\\kappa_2=${n(k2)}$, find the normal curvature in the direction at $\\theta=${th}^\\circ$ from $\\mathbf e_1$.`, `主曲率が $\\kappa_1=${n(k1)}$、$\\kappa_2=${n(k2)}$ のとき、$\\mathbf e_1$ から $\\theta=${th}^\\circ$ の方向の法曲率を求めてください。`],
          a: { type: 'num', v },
          hint: ["Euler's formula: $\\kappa_n=\\kappa_1\\cos^2\\theta+\\kappa_2\\sin^2\\theta$.", 'オイラーの公式：$\\kappa_n=\\kappa_1\\cos^2\\theta+\\kappa_2\\sin^2\\theta$ です。'],
          sol: [[`$\\cos^2${th}^\\circ=${n(Math.cos(rad(th)) ** 2)}$, $\\sin^2${th}^\\circ=${n(Math.sin(rad(th)) ** 2)}$.`, `$\\cos^2${th}^\\circ=${n(Math.cos(rad(th)) ** 2)}$、$\\sin^2${th}^\\circ=${n(Math.sin(rad(th)) ** 2)}$ です。`], [`$\\kappa_n=${n(k1)}\\cdot${n(Math.cos(rad(th)) ** 2)}+(${n(k2)})\\cdot${n(Math.sin(rad(th)) ** 2)}=${n(v)}$, between $\\kappa_2$ and $\\kappa_1$ as it must be.`, `$\\kappa_n=${n(k1)}\\cdot${n(Math.cos(rad(th)) ** 2)}+(${n(k2)})\\cdot${n(Math.sin(rad(th)) ** 2)}=${n(v)}$ で、当然 $\\kappa_2$ と $\\kappa_1$ の間にあります。`]],
        };
      }
      const kk2 = r.pick([-0.5, -1, -2, -3]), th = Math.atan(Math.sqrt(-k1 / kk2)) * 180 / PI;
      return {
        q: [`At a saddle point $\\kappa_1=${n(k1)}$ and $\\kappa_2=${n(kk2)}$. At what angle $\\theta$ from $\\mathbf e_1$ (between $0^\\circ$ and $90^\\circ$) is the normal curvature zero?`, `鞍点で $\\kappa_1=${n(k1)}$、$\\kappa_2=${n(kk2)}$ です。$\\mathbf e_1$ から何度（$0^\\circ$ から $90^\\circ$ の間）の方向で法曲率が $0$ になりますか。`],
        a: { type: 'num', v: th, tol: 0.2, unit: ['°', '°'] },
        hint: ['Set $\\kappa_1\\cos^2\\theta+\\kappa_2\\sin^2\\theta=0$, so $\\tan^2\\theta=-\\kappa_1/\\kappa_2$.', '$\\kappa_1\\cos^2\\theta+\\kappa_2\\sin^2\\theta=0$ とおくと $\\tan^2\\theta=-\\kappa_1/\\kappa_2$ です。'],
        sol: [[`$\\tan^2\\theta=${n(k1)}/${n(-kk2)}=${n(-k1 / kk2)}$.`, `$\\tan^2\\theta=${n(k1)}/${n(-kk2)}=${n(-k1 / kk2)}$ です。`], [`$\\theta=\\arctan${n(Math.sqrt(-k1 / kk2))}=${n(th)}^\\circ$: an asymptotic direction, along which the surface is momentarily flat. Its mirror image $-\\theta$ is the other one.`, `$\\theta=\\arctan${n(Math.sqrt(-k1 / kk2))}=${n(th)}^\\circ$ です。漸近方向で、その方向には曲面が一瞬平らです。鏡像の $-\\theta$ がもう1つの漸近方向です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Rr = r.pick([1.5, 2, 3]), rr = r.pick([0.5, 0.6, 1]), vdeg = r.pick([0, 45, 90, 135, 180]), v = rad(vdeg), K = Math.cos(v) / (rr * (Rr + rr * Math.cos(v)));
        return {
          q: [`A torus has center radius $R=${n(Rr)}$ and tube radius $r=${n(rr)}$. Find the Gaussian curvature at tube angle $v=${vdeg}^\\circ$ ($v=0$ on the outer equator).`, `トーラスの中心の半径は $R=${n(Rr)}$、管の半径は $r=${n(rr)}$ です。管の角度 $v=${vdeg}^\\circ$（外側の赤道が $v=0$）でのガウス曲率を求めてください。`],
          a: { type: 'num', v: K, tol: Math.abs(K) < 1e-9 ? 1e-6 : undefined },
          hint: ['The principal curvatures are $1/r$ along the tube and $\\cos v/(R+r\\cos v)$ around the axis.', '主曲率は管に沿って $1/r$、軸のまわりで $\\cos v/(R+r\\cos v)$ です。'],
          sol: [[`$K=\\dfrac{\\cos v}{r(R+r\\cos v)}$ with $\\cos v=${n(Math.cos(v))}$.`, `$\\cos v=${n(Math.cos(v))}$ として $K=\\dfrac{\\cos v}{r(R+r\\cos v)}$ です。`], [`$K=${n(K)}$: ${K > 1e-9 ? 'positive on the outside' : K < -1e-9 ? 'negative on the inside' : 'zero on the top and bottom circles'}. The positive and negative parts cancel exactly, as Gauss–Bonnet requires for a torus.`, `$K=${n(K)}$ です。${K > 1e-9 ? '外側では正' : K < -1e-9 ? '内側では負' : '上下の円では0'}です。ガウス・ボンネの定理がトーラスに要求するとおり、正の部分と負の部分はちょうど打ち消し合います。`]],
          set: { surface: 1, u: 30, lat: Math.round(L_lat(vdeg) * 20) / 20, dir: 30 },
        };
      }
      const Rs = r.pick([0.5, 2, 4, 5]);
      return {
        q: [`On a sphere of radius $${n(Rs)}$, what are the principal curvatures (with the inward normal), and which directions are principal?`, `半径 $${n(Rs)}$ の球面で（内向きの法線について）主曲率はいくつで、どの方向が主方向ですか。`],
        a: { type: 'choice', opts: [[`$\\kappa_1=\\kappa_2=${n(1 / Rs)}$; every direction is principal`, `$\\kappa_1=\\kappa_2=${n(1 / Rs)}$ で、すべての方向が主方向`], [`$\\kappa_1=${n(1 / Rs)}$, $\\kappa_2=0$; only meridians are principal`, `$\\kappa_1=${n(1 / Rs)}$、$\\kappa_2=0$ で、子午線だけが主方向`], [`$\\kappa_1=\\kappa_2=${n(Rs)}$; every direction is principal`, `$\\kappa_1=\\kappa_2=${n(Rs)}$ で、すべての方向が主方向`]], v: 0 },
        hint: ['Every normal section of a sphere is a great circle.', '球面の法断面はどれも大円です。'],
        sol: [[`Each normal section is a great circle of radius $${n(Rs)}$, curvature $${n(1 / Rs)}$.`, `どの法断面も半径 $${n(Rs)}$ の大円で、曲率は $${n(1 / Rs)}$ です。`], ['All normal curvatures are equal, so every point is an umbilic and every direction is principal; $K=1/R^2$.', 'すべての法曲率が等しいので、どの点も臍点で、すべての方向が主方向です。$K=1/R^2$ です。']],
      };
    },
  ];
  const L_lat = (vdeg) => Math.max(-1, Math.min(1, (vdeg > 180 ? vdeg - 360 : vdeg) / 180));

  /* ---------- 6. Theorema Egregium and Gauss-Bonnet ---------- */
  Q['dg-gauss-bonnet'] = [
    (r) => {
      const R = r.pick([1, 2, 3, 6370]), frac0 = r.pick([0.05, 0.1, 0.25, 0.5]), A = frac0 * R * R, sumDeg = 180 + frac0 * 180 / PI;
      return {
        q: [`A geodesic triangle on a sphere of radius $R=${R}$ has area $${n(A)}$. What is the sum of its angles in degrees?`, `半径 $R=${R}$ の球面上の測地三角形の面積が $${n(A)}$ です。角の和は何度ですか。`],
        a: { type: 'num', v: sumDeg, unit: ['°', '°'] },
        hint: ['$\\alpha+\\beta+\\gamma=\\pi+\\text{area}/R^2$.', '$\\alpha+\\beta+\\gamma=\\pi+\\text{面積}/R^2$ です。'],
        sol: [[`The excess is $\\text{area}/R^2=${n(frac0)}$ rad $=${n(frac0 * 180 / PI)}^\\circ$.`, `超過は $\\text{面積}/R^2=${n(frac0)}$ rad $=${n(frac0 * 180 / PI)}^\\circ$ です。`], [`So the angles add to $180^\\circ+${n(frac0 * 180 / PI)}^\\circ=${n(sumDeg)}^\\circ$.`, `したがって角の和は $180^\\circ+${n(frac0 * 180 / PI)}^\\circ=${n(sumDeg)}^\\circ$ です。`]],
        set: R <= 1.6 ? { R } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1), R = r.pick([0.6, 1, 1.2, 1.5]);
      if (form === 0) {
        const [a, b, c] = [r.pick([80, 90, 100, 110]), r.pick([60, 70, 90]), r.pick([50, 60, 90])], ex = rad(a + b + c - 180), A = R * R * ex;
        return {
          q: [`A geodesic triangle on a sphere of radius $${n(R)}$ has angles $${a}^\\circ$, $${b}^\\circ$ and $${c}^\\circ$. Find its area.`, `半径 $${n(R)}$ の球面上の測地三角形の角は $${a}^\\circ$、$${b}^\\circ$、$${c}^\\circ$ です。面積を求めてください。`],
          a: { type: 'num', v: A },
          hint: ['Area $=R^2(\\alpha+\\beta+\\gamma-\\pi)$, with the angles in radians.', '面積 $=R^2(\\alpha+\\beta+\\gamma-\\pi)$ で、角はラジアンで測ります。'],
          sol: [[`The excess is $${a + b + c - 180}^\\circ=${n(ex)}$ rad.`, `超過は $${a + b + c - 180}^\\circ=${n(ex)}$ rad です。`], [`Area $=${n(R * R)}\\cdot${n(ex)}=${n(A)}$. On a sphere the angles alone fix the area: there are no similar triangles of different sizes.`, `面積は $${n(R * R)}\\cdot${n(ex)}=${n(A)}$ です。球面では角だけで面積が決まり、大きさの違う相似な三角形はありません。`]],
          set: { R },
        };
      }
      const k = r.pick([2, 3, 4, 6]), ang = 360 / k;
      return {
        q: [`A lune on the unit sphere is bounded by two great semicircles meeting at angle $${ang}^\\circ$. Find its area.`, `単位球面上の月形は、角 $${ang}^\\circ$ で交わる2本の大半円で囲まれています。その面積を求めてください。`],
        a: { type: 'num', v: 2 * rad(ang), show: `${frac(4, k)}\\pi` },
        hint: ['A lune of angle $\\theta$ is the fraction $\\theta/2\\pi$ of the sphere of area $4\\pi$.', '角 $\\theta$ の月形は面積 $4\\pi$ の球面の $\\theta/2\\pi$ です。'],
        sol: [[`Area $=\\dfrac{\\theta}{2\\pi}\\cdot4\\pi=2\\theta=2\\cdot${n(rad(ang))}=${n(2 * rad(ang))}$.`, `面積 $=\\dfrac{\\theta}{2\\pi}\\cdot4\\pi=2\\theta=2\\cdot${n(rad(ang))}=${n(2 * rad(ang))}$ です。`], ['Check with Gauss–Bonnet: a lune is a geodesic 2-gon with two angles $\\theta$, and its angle sum $2\\theta$ exceeds the flat value $0$ by exactly $\\iint K\\,dA=2\\theta$.', 'ガウス・ボンネで確かめます。月形は2つの角 $\\theta$ をもつ測地2角形で、角の和 $2\\theta$ は平らな場合の値 $0$ をちょうど $\\iint K\\,dA=2\\theta$ だけ超えます。']],
        set: { R: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const g = r.int(0, 4), v = 2 * PI * (2 - 2 * g);
        return {
          q: [`A closed surface has ${g === 0 ? 'no holes (it is shaped like a sphere)' : `${g} hole${g > 1 ? 's' : ''}`}. What is its total Gaussian curvature $\\iint K\\,dA$?`, `閉曲面に穴が${g === 0 ? 'ありません（球面の形です）' : ` ${g} 個あります`}。全ガウス曲率 $\\iint K\\,dA$ はいくつですか。`],
          a: { type: 'num', v, tol: 1e-6, show: v === 0 ? '0' : `${2 - 2 * g === 1 ? '' : 2 * (2 - 2 * g)}\\pi` },
          hint: ['$\\iint K\\,dA=2\\pi\\chi$ and a surface with $g$ holes has $\\chi=2-2g$.', '$\\iint K\\,dA=2\\pi\\chi$ で、穴が $g$ 個の曲面は $\\chi=2-2g$ です。'],
          sol: [[`$\\chi=2-2\\cdot${g}=${2 - 2 * g}$.`, `$\\chi=2-2\\cdot${g}=${2 - 2 * g}$ です。`], [`$\\iint K\\,dA=2\\pi\\cdot${2 - 2 * g}=${n(v)}$, whatever the shape: bending moves curvature around but cannot change the total.`, `$\\iint K\\,dA=2\\pi\\cdot${2 - 2 * g}=${n(v)}$ で、形によりません。曲げても曲率は移動するだけで、総和は変わりません。`]],
        };
      }
      const poly = r.pick([[['cube', '立方体'], 8, 12, 6], [['tetrahedron', '正四面体'], 4, 6, 4], [['octahedron', '正八面体'], 6, 12, 8], [['icosahedron', '正二十面体'], 12, 30, 20]]), [nm2, V, E, Fc] = poly;
      return {
        q: [`A ${nm2[0]} has $V=${V}$ vertices, $E=${E}$ edges and $F=${Fc}$ faces. Its curvature sits at the vertices as angle defects. What is the sum of the angle defects, in radians?`, `${nm2[1]}は頂点 $V=${V}$、辺 $E=${E}$、面 $F=${Fc}$ をもちます。その曲率は頂点に角の不足として集中しています。角の不足の総和は何ラジアンですか。`],
        a: { type: 'num', v: 4 * PI, show: '4\\pi' },
        hint: ["Descartes' theorem is the polyhedral Gauss–Bonnet: total defect $=2\\pi(V-E+F)$.", 'デカルトの定理は多面体版のガウス・ボンネの定理です：不足の総和 $=2\\pi(V-E+F)$。'],
        sol: [[`$\\chi=V-E+F=${V}-${E}+${Fc}=2$.`, `$\\chi=V-E+F=${V}-${E}+${Fc}=2$ です。`], [`Total defect $=2\\pi\\cdot2=4\\pi\\approx${n(4 * PI)}$, exactly the total curvature of a round sphere: the ${nm2[0]} is a sphere with its curvature concentrated at ${V} points.`, `不足の総和 $=2\\pi\\cdot2=4\\pi\\approx${n(4 * PI)}$ で、丸い球面の全曲率にちょうど等しくなります。${nm2[1]}は曲率が ${V} 個の点に集中した球面です。`]],
      };
    },
  ];
})();
