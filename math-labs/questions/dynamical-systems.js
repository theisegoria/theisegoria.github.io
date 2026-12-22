'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, mat, terms } = P.util;
  const PI = Math.PI;
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ---------------- 1. the linear spiral  x' = ax - y, y' = x + ay ---------------- */
  const TYPES = [['stable spiral', '安定渦状点'], ['unstable spiral', '不安定渦状点'], ['center', '中心'], ['saddle', '鞍点'], ['stable node', '安定結節点'], ['unstable node', '不安定結節点']];
  function classify(tr, det) {
    if (det < 0) return 3;
    const disc = tr * tr - 4 * det;
    if (Math.abs(tr) < 1e-12) return 2;
    if (disc < 0) return tr < 0 ? 0 : 1;
    return tr < 0 ? 4 : 5;
  }
  Q.phase = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(-0.5, 0.5, 0.05);
        const k = Math.abs(a) < 1e-9 ? 2 : a < 0 ? 0 : 1;
        return {
          q: [`For $\\dot x = ${n(a)}x - y$, $\\dot y = x + ${n(a)}y$, what kind of equilibrium is the origin?`, `$\\dot x = ${n(a)}x - y$、$\\dot y = x + ${n(a)}y$ で、原点はどの種類の平衡点ですか。`.replace('+ -', '- ')].map((s) => s.replace(/\+ -/g, '- ')),
          a: { type: 'choice', v: k, opts: [TYPES[0], TYPES[1], TYPES[2], TYPES[3]] },
          hint: ['The eigenvalues of $\\begin{pmatrix} a & -1 \\\\ 1 & a \\end{pmatrix}$ are $a \\pm i$. Look at the real part.', '$\\begin{pmatrix} a & -1 \\\\ 1 & a \\end{pmatrix}$ の固有値は $a \\pm i$ です。実部を見てください。'],
          sol: [[`The eigenvalues are $${n(a)} \\pm i$: the imaginary part makes trajectories turn, the real part $${n(a)}$ makes them ${a < 0 ? 'shrink' : a > 0 ? 'grow' : 'keep their radius'}.`, `固有値は $${n(a)} \\pm i$ です。虚部が軌道を回転させ、実部 $${n(a)}$ が軌道を${a < 0 ? '縮め' : a > 0 ? '広げ' : 'そのままの半径に保ち'}ます。`], [`So the origin is a${k === 2 ? '' : 'n'} ${TYPES[k][0]}${k === 2 ? ': every orbit is a closed circle' : ''}.`, `したがって原点は${TYPES[k][1]}です${k === 2 ? '。どの軌道も閉じた円になります' : ''}。`]],
          set: { a },
        };
      }
      if (form === 1) {
        const a = r.step(-0.5, 0.5, 0.05), f = Math.exp(2 * PI * a);
        return {
          q: [`With growth rate $a = ${n(a)}$, by what factor does the distance from the origin change during one full turn?`, `増大率 $a = ${n(a)}$ のとき、1周する間に原点からの距離は何倍になりますか。`],
          a: { type: 'num', v: f, tol: 5e-4 * Math.max(1, f) },
          hint: ['$z(t) = e^{(a + i)t}z(0)$, and one turn takes $t = 2\\pi$.', '$z(t) = e^{(a + i)t}z(0)$ で、1周には $t = 2\\pi$ かかります。'],
          sol: [['$|z(t)| = e^{at}|z(0)|$: the rotation $e^{it}$ has modulus $1$.', '$|z(t)| = e^{at}|z(0)|$ です。回転 $e^{it}$ の絶対値は $1$ だからです。'], [`After $t = 2\\pi$: $e^{2\\pi\\cdot ${n(a)}} = ${n(f, 4)}$. ${a < 0 ? 'Below 1, so the spiral winds in.' : a > 0 ? 'Above 1, so the spiral winds out.' : 'Exactly 1: a closed orbit.'}`, `$t = 2\\pi$ 後は $e^{2\\pi\\cdot ${n(a)}} = ${n(f, 4)}$ です。${a < 0 ? '1 より小さいので、らせんは内側へ巻き込みます。' : a > 0 ? '1 より大きいので、らせんは外側へ広がります。' : 'ちょうど 1 なので閉じた軌道です。'}`]],
          set: { a },
        };
      }
      const a = r.step(-0.5, 0.5, 0.05), t = r.pick([1, 2, 3, PI]);
      let x0, y0; do { x0 = r.step(-2, 2, 0.5); y0 = r.step(-2, 2, 0.5); } while (x0 === 0 && y0 === 0);
      const r0 = Math.hypot(x0, y0);
      const tT = t === PI ? '\\pi' : String(t), rt = r0 * Math.exp(a * t);
      return {
        q: [`Start at $(${n(x0)}, ${n(y0)})$ with $a = ${n(a)}$. How far from the origin is the solution at $t = ${tT}$?`, `$a = ${n(a)}$ で $(${n(x0)}, ${n(y0)})$ から出発します。$t = ${tT}$ での解の原点からの距離はいくつですか。`],
        a: { type: 'num', v: rt, tol: 2e-3 * Math.max(1, rt) },
        hint: ['The radius obeys $\\dot r = ar$, whatever the angle does.', '角度がどうであれ、半径は $\\dot r = ar$ に従います。'],
        sol: [[`$|z(0)| = \\sqrt{${n(x0 * x0 + y0 * y0)}} = ${n(r0, 4)}$.`, `$|z(0)| = \\sqrt{${n(x0 * x0 + y0 * y0)}} = ${n(r0, 4)}$ です。`], [`$|z(${tT})| = ${n(r0, 4)}\\,e^{${n(a)}\\cdot ${tT}} = ${n(rt, 4)}$: the envelope $\\pm|z(0)|e^{at}$ in the right panel.`, `$|z(${tT})| = ${n(r0, 4)}\\,e^{${n(a)}\\cdot ${tT}} = ${n(rt, 4)}$ で、右の図の包絡線 $\\pm|z(0)|e^{at}$ の値です。`]],
        set: { a, x: x0, y: y0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let A, tr, det, k; do { A = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; tr = A[0] + A[3]; det = A[0] * A[3] - A[1] * A[2]; k = classify(tr, det); } while (det === 0 || (tr * tr - 4 * det === 0) || (k === 2 && r.chance(0.6)));
        const disc = tr * tr - 4 * det;
        const opts = TYPES.slice();
        return {
          q: [`Classify the origin for $\\dot{\\mathbf x} = ${mat([[A[0], A[1]], [A[2], A[3]]])}\\mathbf x$.`, `$\\dot{\\mathbf x} = ${mat([[A[0], A[1]], [A[2], A[3]]])}\\mathbf x$ の原点を分類してください。`],
          a: { type: 'choice', v: k, opts },
          hint: ['Use the trace $\\tau$, the determinant $\\Delta$ and the discriminant $\\tau^2 - 4\\Delta$.', '跡 $\\tau$、行列式 $\\Delta$、判別式 $\\tau^2 - 4\\Delta$ を使ってください。'],
          sol: [[`$\\tau = ${tr}$, $\\Delta = ${det}$, $\\tau^2 - 4\\Delta = ${disc}$.`, `$\\tau = ${tr}$、$\\Delta = ${det}$、$\\tau^2 - 4\\Delta = ${disc}$ です。`], [det < 0 ? 'A negative determinant means real eigenvalues of opposite signs: a saddle.' : disc < 0 ? `Complex eigenvalues $${n(tr / 2)} \\pm ${n(Math.sqrt(-disc) / 2, 4)}i$; ${tr === 0 ? 'zero real part gives a center.' : tr < 0 ? 'negative real part gives a stable spiral.' : 'positive real part gives an unstable spiral.'}` : `Real eigenvalues of the same sign as $\\tau$: a${tr < 0 ? ' stable' : 'n unstable'} node.`, det < 0 ? '行列式が負なので、固有値は異符号の実数で、鞍点です。' : disc < 0 ? `固有値は複素数 $${n(tr / 2)} \\pm ${n(Math.sqrt(-disc) / 2, 4)}i$ で、${tr === 0 ? '実部が 0 なので中心です。' : tr < 0 ? '実部が負なので安定渦状点です。' : '実部が正なので不安定渦状点です。'}` : `固有値は $\\tau$ と同符号の実数なので、${tr < 0 ? '安定' : '不安定'}結節点です。`]],
        };
      }
      if (form === 1) {
        let a; do { a = r.step(-0.5, 0.5, 0.05); } while (Math.abs(a) < 0.04);
        const t = Math.LN2 / Math.abs(a);
        return {
          q: [`With $a = ${n(a)}$, how long does it take the distance from the origin to ${a < 0 ? 'halve' : 'double'}?`, `$a = ${n(a)}$ のとき、原点からの距離が${a < 0 ? '半分' : '2倍'}になるまでの時間はいくらですか。`],
          a: { type: 'num', v: t, tol: 2e-3 * t, show: `\\tfrac{\\ln 2}{${n(Math.abs(a))}}` },
          hint: ['$|z(t)| = |z(0)|e^{at}$. Set the factor equal to ' + (a < 0 ? '$1/2$' : '$2$') + '.', '$|z(t)| = |z(0)|e^{at}$ です。倍率を ' + (a < 0 ? '$1/2$' : '$2$') + ' とおいてください。'],
          sol: [[`$e^{${n(a)}t} = ${a < 0 ? '1/2' : '2'}$ gives $t = \\ln 2/${n(Math.abs(a))} = ${n(t, 4)}$.`, `$e^{${n(a)}t} = ${a < 0 ? '1/2' : '2'}$ より $t = \\ln 2/${n(Math.abs(a))} = ${n(t, 4)}$ です。`], [`That is $${n(t / (2 * PI), 3)}$ turns, since one turn takes $2\\pi$. It does not depend on where the solution starts.`, `1周に $2\\pi$ かかるので、これは $${n(t / (2 * PI), 3)}$ 周です。出発点にはよりません。`]],
          set: { a },
        };
      }
      let A, tr, det, disc; do { A = [r.int(-4, 4), r.int(-5, 5), r.int(-5, 5), r.int(-4, 4)]; tr = A[0] + A[3]; det = A[0] * A[3] - A[1] * A[2]; disc = tr * tr - 4 * det; } while (disc >= 0);
      const re = tr / 2, im = Math.sqrt(-disc) / 2;
      return {
        q: [`Find the eigenvalues $\\lambda = \\alpha \\pm i\\beta$ ($\\beta > 0$) of $${mat([[A[0], A[1]], [A[2], A[3]]])}$.`, `$${mat([[A[0], A[1]], [A[2], A[3]]])}$ の固有値 $\\lambda = \\alpha \\pm i\\beta$（$\\beta > 0$）を求めてください。`],
        a: { type: 'tuple', v: [re, im], labels: ['$\\alpha$', '$\\beta$'], tol: 2e-3 },
        hint: ['$\\lambda^2 - \\tau\\lambda + \\Delta = 0$ with $\\tau$ the trace and $\\Delta$ the determinant.', '$\\tau$ を跡、$\\Delta$ を行列式として $\\lambda^2 - \\tau\\lambda + \\Delta = 0$ です。'],
        sol: [[`$\\tau = ${tr}$, $\\Delta = ${det}$, so $\\lambda = \\tfrac12\\left(${tr} \\pm \\sqrt{${disc}}\\right)$.`, `$\\tau = ${tr}$、$\\Delta = ${det}$ なので $\\lambda = \\tfrac12\\left(${tr} \\pm \\sqrt{${disc}}\\right)$ です。`], [`$\\alpha = ${n(re)}$, $\\beta = \\sqrt{${-disc}}/2 = ${n(im, 4)}$: trajectories turn with angular speed $${n(im, 4)}$ and their size changes like $e^{${n(re)}t}$, ${re < 0 ? 'a stable' : re > 0 ? 'an unstable' : 'a neutral'} spiral${re === 0 ? ' (a center)' : ''}.`, `$\\alpha = ${n(re)}$、$\\beta = \\sqrt{${-disc}}/2 = ${n(im, 4)}$ です。軌道は角速度 $${n(im, 4)}$ で回り、大きさは $e^{${n(re)}t}$ のように変わります。${re < 0 ? '安定渦状点' : re > 0 ? '不安定渦状点' : '中心'}です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.step(-0.5, 0.5, 0.05), comp = r.int(0, 1);
        let x0, y0; do { x0 = r.step(-2, 2, 0.5); y0 = r.step(-2, 2, 0.5); } while (x0 === 0 && y0 === 0);
        const v = comp === 0 ? `exp(${a}*t)*(${x0}*cos(t)-(${y0})*sin(t))` : `exp(${a}*t)*(${x0}*sin(t)+(${y0})*cos(t))`;
        const tex = comp === 0 ? `e^{${n(a)}t}\\left(${terms([[x0, '\\cos t'], [-y0, '\\sin t']])}\\right)` : `e^{${n(a)}t}\\left(${terms([[x0, '\\sin t'], [y0, '\\cos t']])}\\right)`;
        return {
          q: [`Solve $\\dot x = ${n(a)}x - y$, $\\dot y = x + ${n(a)}y$ with $x(0) = ${n(x0)}$, $y(0) = ${n(y0)}$. Give $${comp ? 'y' : 'x'}(t)$.`.replace(/\+ -/g, '- '), `$\\dot x = ${n(a)}x - y$、$\\dot y = x + ${n(a)}y$ を $x(0) = ${n(x0)}$、$y(0) = ${n(y0)}$ で解き、$${comp ? 'y' : 'x'}(t)$ を答えてください。`.replace(/\+ -/g, '- ')],
          a: { type: 'expr', v, vars: ['t'], dom: { t: [0, 3] }, lhs: [`$${comp ? 'y' : 'x'}(t) =$`, `$${comp ? 'y' : 'x'}(t) =$`] },
          hint: ['Put $z = x + iy$: the system is $\\dot z = (a + i)z$, so $z(t) = e^{at}e^{it}z(0)$. Take the real or imaginary part.', '$z = x + iy$ とおくと系は $\\dot z = (a + i)z$ で、$z(t) = e^{at}e^{it}z(0)$ です。実部か虚部をとってください。'],
          sol: [[`$z(t) = e^{${n(a)}t}(\\cos t + i\\sin t)(${n(x0)} ${y0 < 0 ? '-' : '+'} ${n(Math.abs(y0))}i)$.`, `$z(t) = e^{${n(a)}t}(\\cos t + i\\sin t)(${n(x0)} ${y0 < 0 ? '-' : '+'} ${n(Math.abs(y0))}i)$ です。`], [`${comp ? 'Imaginary' : 'Real'} part: $${comp ? 'y' : 'x'}(t) = ${tex}$.`, `${comp ? '虚部' : '実部'}をとると $${comp ? 'y' : 'x'}(t) = ${tex}$ です。`], ['A rotation at unit angular speed inside the envelope $\\pm|z(0)|e^{at}$, which is exactly the right panel of the figure.', '包絡線 $\\pm|z(0)|e^{at}$ の中での角速度 1 の回転で、図の右のパネルそのものです。']],
          set: { a, x: x0, y: y0 },
        };
      }
      if (form === 1) {
        const r0 = r.pick([1, 2, 1.5, 0.5]), ratio = r.pick([0.5, 0.25, 0.1, 2, 3, 0.8, 1.5]);
        const a = Math.log(ratio) / (2 * PI);
        const aSet = Math.round(a * 20) / 20;
        return {
          q: [`A solution of $\\dot x = ax - y$, $\\dot y = x + ay$ starts at distance $${n(r0)}$ from the origin and is at distance $${n(r0 * ratio)}$ after one full turn. Find $a$.`, `$\\dot x = ax - y$、$\\dot y = x + ay$ の解が原点から距離 $${n(r0)}$ で出発し、1周後に距離 $${n(r0 * ratio)}$ にあります。$a$ を求めてください。`],
          a: { type: 'num', v: a, tol: 5e-4, show: `\\tfrac{\\ln ${n(ratio)}}{2\\pi}` },
          hint: ['One turn takes time $2\\pi$ whatever $a$ is, and the radius is multiplied by $e^{2\\pi a}$.', '$a$ によらず1周には時間 $2\\pi$ かかり、半径は $e^{2\\pi a}$ 倍になります。'],
          sol: [[`$e^{2\\pi a} = ${n(r0 * ratio)}/${n(r0)} = ${n(ratio)}$.`, `$e^{2\\pi a} = ${n(r0 * ratio)}/${n(r0)} = ${n(ratio)}$ です。`], [`$a = \\ln(${n(ratio)})/(2\\pi) = ${n(a, 4)}$. The starting radius drops out: only the ratio matters, because the system is linear.`, `$a = \\ln(${n(ratio)})/(2\\pi) = ${n(a, 4)}$ です。系が線形なので出発時の半径は消え、比だけが効きます。`]],
          set: Math.abs(aSet) <= 0.5 ? { a: aSet } : undefined,
        };
      }
      const w = r.pick([1, 2, 3]), c = r.pick([0.5, 1, 2, 3, 4, 5, 6, 0]), at = r.int(0, 1);
      const disc = c * c - 4 * w * w;
      const k = at === 1 ? 3 : (c === 0 ? 2 : disc < 0 ? 0 : 4);
      return {
        q: [`The damped pendulum $\\dot\\theta = \\omega$, $\\dot\\omega = -${w * w}\\sin\\theta - ${n(c)}\\omega$ has equilibria at $(0, 0)$ and $(\\pi, 0)$. Classify ${at ? '$(\\pi, 0)$, the inverted position' : '$(0, 0)$, the hanging position'} by linearizing.`.replace('- 0\\omega', ''), `減衰振り子 $\\dot\\theta = \\omega$、$\\dot\\omega = -${w * w}\\sin\\theta - ${n(c)}\\omega$ は $(0, 0)$ と $(\\pi, 0)$ に平衡点をもちます。線形化して${at ? '倒立した位置 $(\\pi, 0)$' : '吊り下がった位置 $(0, 0)$'}を分類してください。`.replace('- 0\\omega', '')],
        a: { type: 'choice', v: { 0: 0, 2: 1, 3: 2, 4: 3 }[k], opts: [TYPES[0], TYPES[2], TYPES[3], TYPES[4], TYPES[1]] },
        hint: ['The Jacobian is $\\begin{pmatrix} 0 & 1 \\\\ -' + (w * w) + '\\cos\\theta & -' + n(c) + ' \\end{pmatrix}$; $\\cos\\pi = -1$ flips the sign of the determinant.', 'ヤコビ行列は $\\begin{pmatrix} 0 & 1 \\\\ -' + (w * w) + '\\cos\\theta & -' + n(c) + ' \\end{pmatrix}$ です。$\\cos\\pi = -1$ で行列式の符号が反転します。'],
        sol: [[`At ${at ? '$(\\pi, 0)$' : '$(0, 0)$'}: $\\tau = ${n(-c)}$, $\\Delta = ${at ? -w * w : w * w}$.`, `${at ? '$(\\pi, 0)$' : '$(0, 0)$'} では $\\tau = ${n(-c)}$、$\\Delta = ${at ? -w * w : w * w}$ です。`], [at ? 'A negative determinant: real eigenvalues of opposite signs, a saddle. The inverted pendulum falls away along the unstable direction, whatever the damping.' : c === 0 ? 'Zero trace and positive determinant: a center, undamped oscillation. (For the nonlinear pendulum this survives because energy is conserved.)' : disc < 0 ? `$\\tau^2 - 4\\Delta = ${n(disc)} < 0$: decaying oscillation, a stable spiral.` : `$\\tau^2 - 4\\Delta = ${n(disc)} \\ge 0$: overdamped, a stable node, with no oscillation.`, at ? '行列式が負なので、固有値は異符号の実数で、鞍点です。減衰の大きさによらず、倒立振り子は不安定な方向に沿って倒れます。' : c === 0 ? '跡が 0 で行列式が正なので中心で、減衰しない振動です（非線形の振り子でもエネルギー保存によりこれが保たれます）。' : disc < 0 ? `$\\tau^2 - 4\\Delta = ${n(disc)} < 0$ なので、減衰振動する安定渦状点です。` : `$\\tau^2 - 4\\Delta = ${n(disc)} \\ge 0$ なので過減衰で、振動しない安定結節点です。`]],
      };
    },
  ];

  /* ---------------- 2. saddle-node  x' = mu - x^2 ---------------- */
  Q.bifurcation = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.pick([-1, -0.5, -0.25, 0, 0.25, 1, 1.5, 2, -0.75, 0.5]);
        const k = mu > 0 ? 2 : mu === 0 ? 1 : 0;
        return {
          q: [`How many equilibria does $\\dot x = ${n(mu)} - x^2$ have?`.replace('= 0 - x^2', '= -x^2'), `$\\dot x = ${n(mu)} - x^2$ の平衡点はいくつありますか。`.replace('= 0 - x^2', '= -x^2')],
          a: { type: 'int', v: k },
          hint: ['Equilibria solve $x^2 = \\mu$.', '平衡点は $x^2 = \\mu$ の解です。'],
          sol: [[mu > 0 ? `$x^2 = ${n(mu)}$ has two real roots $\\pm${n(Math.sqrt(mu), 4)}$.` : mu === 0 ? '$x^2 = 0$ has the single double root $0$.' : `$x^2 = ${n(mu)}$ has no real root.`, mu > 0 ? `$x^2 = ${n(mu)}$ は2つの実根 $\\pm${n(Math.sqrt(mu), 4)}$ をもちます。` : mu === 0 ? '$x^2 = 0$ は重根 $0$ を1つだけもちます。' : `$x^2 = ${n(mu)}$ は実根をもちません。`], [`So ${k} equilibri${k === 1 ? 'um' : 'a'}: ${mu > 0 ? 'the parabola crosses the axis twice' : mu === 0 ? 'the parabola just touches the axis, the fold' : 'the parabola stays below the axis'}.`, `したがって平衡点は ${k} 個です。${mu > 0 ? '放物線は軸と2回交わります。' : mu === 0 ? '放物線はちょうど軸に接し、これが折り返し点です。' : '放物線は軸の下にとどまります。'}`]],
          set: { mu },
        };
      }
      if (form === 1) {
        const mu = r.step(0.1, 2, 0.05);
        return {
          q: [`For $\\mu = ${n(mu)}$, where is the stable equilibrium of $\\dot x = \\mu - x^2$?`, `$\\mu = ${n(mu)}$ のとき、$\\dot x = \\mu - x^2$ の安定な平衡点はどこですか。`],
          a: { type: 'num', v: Math.sqrt(mu), tol: 1e-3, show: `\\sqrt{${n(mu)}}` },
          hint: ['Of $\\pm\\sqrt\\mu$, the stable one has $f\'(x_*) = -2x_* < 0$.', '$\\pm\\sqrt\\mu$ のうち安定なのは $f\'(x_*) = -2x_* < 0$ となる方です。'],
          sol: [[`The equilibria are $\\pm\\sqrt{${n(mu)}} = \\pm${n(Math.sqrt(mu), 4)}$.`, `平衡点は $\\pm\\sqrt{${n(mu)}} = \\pm${n(Math.sqrt(mu), 4)}$ です。`], [`$f'(x) = -2x$ is negative at $+${n(Math.sqrt(mu), 4)}$: nearby points flow towards it. The other one repels.`, `$f'(x) = -2x$ は $+${n(Math.sqrt(mu), 4)}$ で負なので、近くの点はそこへ流れ込みます。もう一方は反発します。`]],
          set: { mu },
        };
      }
      const mu = r.step(-1, 2, 0.25), x = r.step(-2, 2, 0.5);
      const f = mu - x * x, k = Math.abs(f) < 1e-12 ? 2 : f > 0 ? 0 : 1;
      return {
        q: [`For $\\dot x = \\mu - x^2$ with $\\mu = ${n(mu)}$, a point starts at $x = ${n(x)}$. Which way does it move?`, `$\\mu = ${n(mu)}$ の $\\dot x = \\mu - x^2$ で、点が $x = ${n(x)}$ から出発します。どちらへ動きますか。`],
        a: { type: 'choice', fixed: true, v: k, opts: [['Right (increasing)', '右（増加）'], ['Left (decreasing)', '左（減少）'], ['It stays: it is an equilibrium', '動かない（平衡点）']] },
        hint: ['Only the sign of $\\dot x$ at the starting point matters.', '出発点での $\\dot x$ の符号だけが問題です。'],
        sol: [[`$\\dot x = ${n(mu)} - ${n(x * x)} = ${n(f)}$.`, `$\\dot x = ${n(mu)} - ${n(x * x)} = ${n(f)}$ です。`], [k === 2 ? 'Zero: the point is an equilibrium.' : `${f > 0 ? 'Positive' : 'Negative'}, so $x$ ${f > 0 ? 'increases' : 'decreases'}, following the arrows on the phase line.`, k === 2 ? '0 なので、その点は平衡点です。' : `${f > 0 ? '正' : '負'}なので $x$ は${f > 0 ? '増加' : '減少'}し、相直線上の矢印に従います。`]],
        set: { mu },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.step(0.1, 2, 0.05), tau = 1 / (2 * Math.sqrt(mu));
        return {
          q: [`Near the stable equilibrium of $\\dot x = ${n(mu)} - x^2$, a small perturbation decays like $e^{-t/\\tau}$. Find $\\tau$.`, `$\\dot x = ${n(mu)} - x^2$ の安定な平衡点の近くで、小さな摂動は $e^{-t/\\tau}$ のように減衰します。$\\tau$ を求めてください。`],
          a: { type: 'num', v: tau, tol: 1e-3 * Math.max(1, tau), show: `\\tfrac{1}{2\\sqrt{${n(mu)}}}` },
          hint: ['Linearise: $\\dot\\xi = f\'(x_*)\\xi$ with $\\xi = x - x_*$.', '線形化します。$\\xi = x - x_*$ として $\\dot\\xi = f\'(x_*)\\xi$ です。'],
          sol: [[`$x_* = \\sqrt{${n(mu)}}$ and $f'(x_*) = -2\\sqrt{${n(mu)}} = ${n(-2 * Math.sqrt(mu), 4)}$.`, `$x_* = \\sqrt{${n(mu)}}$、$f'(x_*) = -2\\sqrt{${n(mu)}} = ${n(-2 * Math.sqrt(mu), 4)}$ です。`], [`$\\tau = 1/|f'(x_*)| = ${n(tau, 4)}$. As $\\mu \\to 0$ the time constant grows without bound: the approach to the fold is critical slowing down.`, `$\\tau = 1/|f'(x_*)| = ${n(tau, 4)}$ です。$\\mu \\to 0$ で時定数は限りなく大きくなります。折り返し点に近づくときの臨界減速です。`]],
          set: { mu },
        };
      }
      if (form === 1) {
        const kind = r.int(0, 1), mu = r.pick([-2, -1, -0.5, 0.5, 1, 2, 3, 4]);
        if (kind === 0) {
          const stable = mu > 0 ? 1 : 0;
          return {
            q: [`For the transcritical normal form $\\dot x = ${terms([[mu, 'x'], [-1, 'x^2']])}$, which equilibrium is stable?`, `トランスクリティカル分岐の標準形 $\\dot x = ${terms([[mu, 'x'], [-1, 'x^2']])}$ で、安定な平衡点はどれですか。`],
            a: { type: 'choice', v: stable, opts: [['$x = 0$', '$x = 0$'], [`$x = ${n(mu)}$`, `$x = ${n(mu)}$`], ['Both', '両方'], ['Neither', 'どちらでもない']] },
            hint: ['$f(x) = \\mu x - x^2$, $f\'(x) = \\mu - 2x$. Evaluate at each equilibrium.', '$f(x) = \\mu x - x^2$、$f\'(x) = \\mu - 2x$ です。それぞれの平衡点で評価してください。'],
            sol: [[`$f'(0) = ${n(mu)}$ and $f'(${n(mu)}) = ${n(-mu)}$.`, `$f'(0) = ${n(mu)}$、$f'(${n(mu)}) = ${n(-mu)}$ です。`], [`The negative one is stable: $x = ${stable ? n(mu) : '0'}$. The two equilibria pass through each other at $\\mu = 0$ and exchange stability, instead of being created or destroyed as in the saddle-node.`, `負の方が安定なので $x = ${stable ? n(mu) : '0'}$ です。2つの平衡点は $\\mu = 0$ ですれ違って安定性を交換します。サドルノード分岐のように生まれたり消えたりはしません。`]],
          };
        }
        const k = mu > 0 ? 3 : 1;
        return {
          q: [`How many equilibria does the pitchfork $\\dot x = ${terms([[mu, 'x'], [-1, 'x^3']])}$ have?`, `ピッチフォーク分岐 $\\dot x = ${terms([[mu, 'x'], [-1, 'x^3']])}$ の平衡点はいくつありますか。`],
          a: { type: 'int', v: k },
          hint: ['Factor: $x(\\mu - x^2) = 0$.', '因数分解すると $x(\\mu - x^2) = 0$ です。'],
          sol: [[`$x = 0$ always, and $x = \\pm\\sqrt{\\mu}$ when $\\mu > 0$.`, `$x = 0$ は常に解で、$\\mu > 0$ なら $x = \\pm\\sqrt{\\mu}$ も解です。`], [mu > 0 ? `With $\\mu = ${n(mu)}$: three equilibria, $0$ (now unstable, $f'(0) = ${n(mu)}$) and $\\pm${n(Math.sqrt(mu), 4)}$ (stable).` : `With $\\mu = ${n(mu)} < 0$: only $x = 0$, stable since $f'(0) = ${n(mu)} < 0$.`, mu > 0 ? `$\\mu = ${n(mu)}$ では平衡点は3つで、$0$（$f'(0) = ${n(mu)}$ なので不安定）と $\\pm${n(Math.sqrt(mu), 4)}$（安定）です。` : `$\\mu = ${n(mu)} < 0$ では $x = 0$ だけで、$f'(0) = ${n(mu)} < 0$ なので安定です。`]],
        };
      }
      const b = r.nz(-4, 4);
      const muC = -b * b / 4;
      return {
        q: [`For $\\dot x = \\mu ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x - x^2$, at what value of $\\mu$ do the two equilibria collide and disappear?`, `$\\dot x = \\mu ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x - x^2$ で、2つの平衡点が衝突して消えるのは $\\mu$ がいくつのときですか。`],
        a: { type: 'num', v: muC, tol: 1e-6 },
        hint: ['At a fold both $f = 0$ and $f\' = 0$. Or complete the square.', '折り返し点では $f = 0$ と $f\' = 0$ が同時に成り立ちます。平方完成でも求まります。'],
        sol: [[`$f'(x) = ${b} - 2x = 0$ gives $x = ${n(b / 2)}$.`, `$f'(x) = ${b} - 2x = 0$ より $x = ${n(b / 2)}$ です。`], [`$f(${n(b / 2)}) = \\mu + ${n(b * b / 4)} = 0$ gives $\\mu_c = ${n(muC)}$.`, `$f(${n(b / 2)}) = \\mu + ${n(b * b / 4)} = 0$ より $\\mu_c = ${n(muC)}$ です。`], [`Completing the square, $\\dot x = (\\mu + ${n(b * b / 4)}) - (x - ${n(b / 2)})^2$: the same saddle-node, shifted.`, `平方完成すると $\\dot x = (\\mu + ${n(b * b / 4)}) - (x - ${n(b / 2)})^2$ で、同じサドルノード分岐をずらしたものです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.pick([-0.01, -0.04, -0.25, -0.09, -0.16, -0.0025, -1, -0.5, -0.36, -0.64]);
        const Tb = PI / Math.sqrt(-mu);
        return {
          q: [`Just past the fold, $\\dot x = ${n(mu)} - x^2$ has no equilibrium, but solutions crawl through a bottleneck near $x = 0$. How long does a solution take to fall from $x = +\\infty$ to $x = -\\infty$? That is, find $T = \\int_{-\\infty}^{\\infty} dx/(x^2 + |\\mu|)$.`, `折り返し点を少し越えると、$\\dot x = ${n(mu)} - x^2$ には平衡点がありませんが、解は $x = 0$ の近くのボトルネックをゆっくり通り抜けます。解が $x = +\\infty$ から $x = -\\infty$ まで落ちるのにかかる時間 $T = \\int_{-\\infty}^{\\infty} dx/(x^2 + |\\mu|)$ を求めてください。`],
          a: { type: 'num', v: Tb, tol: 1e-3 * Tb, show: `\\tfrac{\\pi}{\\sqrt{${n(-mu)}}}` },
          hint: ['$dt = dx/\\dot x$, and $\\int dx/(x^2 + c^2) = \\tfrac1c\\arctan(x/c)$.', '$dt = dx/\\dot x$ で、$\\int dx/(x^2 + c^2) = \\tfrac1c\\arctan(x/c)$ です。'],
          sol: [[`$|\\mu| = ${n(-mu)}$, so $c = \\sqrt{${n(-mu)}} = ${n(Math.sqrt(-mu), 4)}$.`, `$|\\mu| = ${n(-mu)}$ なので $c = \\sqrt{${n(-mu)}} = ${n(Math.sqrt(-mu), 4)}$ です。`], [`$T = \\tfrac1c[\\arctan(x/c)]_{-\\infty}^{\\infty} = \\pi/c = ${n(Tb, 4)}$.`, `$T = \\tfrac1c[\\arctan(x/c)]_{-\\infty}^{\\infty} = \\pi/c = ${n(Tb, 4)}$ です。`], ['Almost all of it is spent near $x = 0$, where the ghost of the vanished equilibria still slows the flow. $T \\propto |\\mu|^{-1/2}$ is the signature of a saddle-node.', 'その時間のほとんどは $x = 0$ の近くで費やされます。消えた平衡点の名残りが流れを遅くするのです。$T \\propto |\\mu|^{-1/2}$ はサドルノード分岐の特徴です。']],
          set: mu >= -1 && Math.abs(mu * 20 - Math.round(mu * 20)) < 1e-9 ? { mu } : undefined,
        };
      }
      if (form === 1) {
        const a = r.pick([1, 2, 0.5, 3]), b = r.pick([1, 2, 3, 0.5].filter((x) => x !== a));
        const xs = Math.log(b / a) / b, muC = a * xs + a / b;
        return {
          q: [`The system $\\dot x = \\mu - ${n(a)}x - e^{-${b === 1 ? '' : n(b)}x}$ has a saddle-node bifurcation. Find the critical $\\mu_c$.`.replace('- 1x', '- x'), `系 $\\dot x = \\mu - ${n(a)}x - e^{-${b === 1 ? '' : n(b)}x}$ はサドルノード分岐をもちます。臨界値 $\\mu_c$ を求めてください。`.replace('- 1x', '- x')],
          a: { type: 'num', v: muC, tol: 1e-4 },
          hint: ['Solve $f = 0$ and $f\' = 0$ together: the line $\\mu - ax$ must be tangent to the curve $e^{-bx}$.', '$f = 0$ と $f\' = 0$ を連立して解きます。直線 $\\mu - ax$ が曲線 $e^{-bx}$ に接する条件です。'],
          sol: [[`$f'(x) = -${n(a)} + ${n(b)}e^{-${n(b)}x} = 0$ gives $e^{-${n(b)}x_*} = ${n(a / b, 4)}$, $x_* = \\ln(${n(b / a, 4)})/${n(b)} = ${n(xs, 4)}$.`, `$f'(x) = -${n(a)} + ${n(b)}e^{-${n(b)}x} = 0$ より $e^{-${n(b)}x_*} = ${n(a / b, 4)}$、$x_* = \\ln(${n(b / a, 4)})/${n(b)} = ${n(xs, 4)}$ です。`], [`$f(x_*) = 0$: $\\mu_c = ${a === 1 ? '' : n(a)}x_* + e^{-${n(b)}x_*} = ${n(a * xs, 4)} + ${n(a / b, 4)} = ${n(muC, 4)}$.`, `$f(x_*) = 0$ より $\\mu_c = ${a === 1 ? '' : n(a)}x_* + e^{-${n(b)}x_*} = ${n(a * xs, 4)} + ${n(a / b, 4)} = ${n(muC, 4)}$ です。`], [`For $\\mu > \\mu_c$ the line cuts the exponential twice (two equilibria); below, it misses it. Near the fold $f \\approx (\\mu - \\mu_c) - c(x - x_*)^2$: the normal form of the figure.`, `$\\mu > \\mu_c$ では直線は指数関数と2回交わり（平衡点2つ）、それより下では交わりません。折り返し点の近くでは $f \\approx (\\mu - \\mu_c) - c(x - x_*)^2$ となり、図の標準形になります。`]],
        };
      }
      const mu = r.pick([1, 4, 0.25, 9, 2, 0.5]);
      const s = Math.sqrt(mu);
      const sT = Number.isInteger(s) || s === 0.5 ? n(s) : `\\sqrt{${n(mu)}}`;
      return {
        q: [`Solve $\\dot x = ${n(mu)} - x^2$ with $x(0) = 0$.`, `$\\dot x = ${n(mu)} - x^2$ を $x(0) = 0$ で解いてください。`],
        a: { type: 'expr', v: `${s}*tanh(${s}*t)`, vars: ['t'], dom: { t: [0, 2] }, lhs: ['$x(t) =$', '$x(t) =$'] },
        hint: ['Separate variables: $dx/(\\mu - x^2) = dt$, and $\\int dx/(c^2 - x^2) = \\tfrac1c\\operatorname{artanh}(x/c)$.', '変数分離します。$dx/(\\mu - x^2) = dt$ で、$\\int dx/(c^2 - x^2) = \\tfrac1c\\operatorname{artanh}(x/c)$ です。'],
        sol: [[`With $c = ${sT}$: $\\tfrac1c\\operatorname{artanh}(x/c) = t$.`, `$c = ${sT}$ とすると $\\tfrac1c\\operatorname{artanh}(x/c) = t$ です。`], [`$x(t) = ${sT}\\tanh(${sT}\\,t)$.`, `$x(t) = ${sT}\\tanh(${sT}\\,t)$ です。`], [`It rises from $0$ and settles on the stable equilibrium $${sT}$, approaching it like $e^{-2${sT === '1' ? '' : sT}t}$, as the linearization predicts.`, `$0$ から上がって安定な平衡点 $${sT}$ に落ち着き、線形化の予言どおり $e^{-2${sT === '1' ? '' : sT}t}$ のように近づきます。`]],
        set: mu <= 2 ? { mu } : undefined,
      };
    },
  ];

  /* ---------------- 3. the logistic map ---------------- */
  const lg = (r, x) => r * x * (1 - x);
  Q.chaos = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.step(2, 4, 0.1), x = r.step(0.1, 0.9, 0.05);
        const y = lg(rr, x);
        return {
          q: [`For the logistic map with $r = ${n(rr)}$, what is $x_1$ when $x_0 = ${n(x)}$?`, `$r = ${n(rr)}$ のロジスティック写像で、$x_0 = ${n(x)}$ のとき $x_1$ はいくつですか。`],
          a: { type: 'num', v: y, tol: 1e-4 },
          sol: [[`$x_1 = ${n(rr)}\\cdot ${n(x)}\\cdot(1 - ${n(x)}) = ${n(rr)}\\cdot ${n(x)}\\cdot ${n(1 - x)}$.`, `$x_1 = ${n(rr)}\\cdot ${n(x)}\\cdot(1 - ${n(x)}) = ${n(rr)}\\cdot ${n(x)}\\cdot ${n(1 - x)}$ です。`], [`$x_1 = ${n(y, 4)}$: the first step of the cobweb, straight up from $x_0$ to the parabola.`, `$x_1 = ${n(y, 4)}$ です。クモの巣図の最初の一歩で、$x_0$ から放物線までまっすぐ上がります。`]],
          set: { r: rr, x },
        };
      }
      if (form === 1) {
        const rr = r.step(2, 4, 0.05), fp = 1 - 1 / rr;
        return {
          q: [`Find the non-zero fixed point of $x \\mapsto ${n(rr)}x(1 - x)$.`, `$x \\mapsto ${n(rr)}x(1 - x)$ の 0 でない不動点を求めてください。`],
          a: { type: 'num', v: fp, tol: 1e-4, show: `1 - \\tfrac{1}{${n(rr)}}` },
          hint: ['Solve $x = rx(1 - x)$ and divide by $x$.', '$x = rx(1 - x)$ を解き、$x$ で割ってください。'],
          sol: [[`$1 = ${n(rr)}(1 - x)$, so $x^* = 1 - 1/${n(rr)} = ${n(fp, 4)}$.`, `$1 = ${n(rr)}(1 - x)$ より $x^* = 1 - 1/${n(rr)} = ${n(fp, 4)}$ です。`], ['It is where the parabola crosses the diagonal, marked by the hollow circle in the cobweb.', 'これは放物線が対角線と交わる点で、クモの巣図の白抜きの丸で示されています。']],
          set: { r: rr },
        };
      }
      let rr; do { rr = r.step(2, 4, 0.05); } while (Math.abs(rr - 3) < 1e-9);
      const m = 2 - rr, st = Math.abs(m) < 1;
      return {
        q: [`Is the fixed point $x^* = 1 - 1/r$ of the logistic map stable at $r = ${n(rr)}$?`, `$r = ${n(rr)}$ のとき、ロジスティック写像の不動点 $x^* = 1 - 1/r$ は安定ですか。`],
        a: { type: 'choice', fixed: true, v: st ? 0 : 1, opts: [['Yes: $|f\'(x^*)| < 1$', 'はい。$|f\'(x^*)| < 1$'], ['No: $|f\'(x^*)| > 1$', 'いいえ。$|f\'(x^*)| > 1$']] },
        hint: ['$f\'(x) = r(1 - 2x)$; evaluate it at $x^* = 1 - 1/r$.', '$f\'(x) = r(1 - 2x)$ を $x^* = 1 - 1/r$ で評価してください。'],
        sol: [[`$f'(x^*) = r(1 - 2 + 2/r) = 2 - r = ${n(m)}$.`, `$f'(x^*) = r(1 - 2 + 2/r) = 2 - r = ${n(m)}$ です。`], [st ? 'Its size is below 1, so errors shrink each step: the orbit settles on the fixed point.' : 'Its size exceeds 1, so errors grow, alternating in sign: the orbit leaves the fixed point and, just past $r = 3$, settles on a 2-cycle.', st ? '大きさが 1 より小さいので誤差は毎回縮み、軌道は不動点に落ち着きます。' : '大きさが 1 を超えるので誤差は符号を変えながら大きくなり、軌道は不動点を離れます。$r = 3$ を少し越えたところでは周期2の軌道に落ち着きます。']],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.step(2.5, 4, 0.1), x = r.step(0.1, 0.9, 0.05);
        const x1 = lg(rr, x), x2 = lg(rr, x1);
        return {
          q: [`With $r = ${n(rr)}$ and $x_0 = ${n(x)}$, compute $x_2$. Give four decimals.`, `$r = ${n(rr)}$、$x_0 = ${n(x)}$ のとき $x_2$ を求めてください（小数第4位まで）。`],
          a: { type: 'num', v: x2, tol: 6e-5 },
          hint: ['Apply $x \\mapsto rx(1 - x)$ twice.', '$x \\mapsto rx(1 - x)$ を2回適用してください。'],
          sol: [[`$x_1 = ${n(rr)}\\cdot ${n(x)}\\cdot ${n(1 - x)} = ${n(x1, 6)}$.`, `$x_1 = ${n(rr)}\\cdot ${n(x)}\\cdot ${n(1 - x)} = ${n(x1, 6)}$ です。`], [`$x_2 = ${n(rr)}\\cdot ${n(x1, 6)}\\cdot ${n(1 - x1, 6)} = ${n(x2, 5)}$.`, `$x_2 = ${n(rr)}\\cdot ${n(x1, 6)}\\cdot ${n(1 - x1, 6)} = ${n(x2, 5)}$ です。`], ['Each step is one stair of the cobweb: up to the parabola, across to the diagonal.', '各ステップはクモの巣図の階段一段分で、放物線まで上がり、対角線まで横に移ります。']],
          set: { r: rr, x },
        };
      }
      if (form === 1) {
        const lam = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, Math.LN2]), eps = r.pick([1e-6, 1e-8, 1e-10, 1e-3]), D = r.pick([0.1, 0.5]);
        const nn = Math.log(D / eps) / lam;
        const lT = lam === Math.LN2 ? '\\ln 2' : n(lam);
        return {
          q: [`A chaotic map has Lyapunov exponent $\\lambda = ${lT}$. Two orbits start $${n(eps)}$ apart. Roughly after how many iterations are they $${n(D)}$ apart?`, `カオス的な写像のリャプノフ指数が $\\lambda = ${lT}$ です。2つの軌道が $${n(eps)}$ だけ離れて出発します。およそ何回の反復で $${n(D)}$ だけ離れますか。`],
          a: { type: 'num', v: nn, rel: 0.03 },
          hint: ['Small separations grow like $\\delta_n \\approx \\delta_0 e^{\\lambda n}$.', '小さな差は $\\delta_n \\approx \\delta_0 e^{\\lambda n}$ のように大きくなります。'],
          sol: [[`$${n(eps)}\\,e^{${lT}\\,n} = ${n(D)}$ gives $n = \\ln(${n(D / eps)})/${lT}$.`, `$${n(eps)}\\,e^{${lT}\\,n} = ${n(D)}$ より $n = \\ln(${n(D / eps)})/${lT}$ です。`], [`$n \\approx ${n(nn, 3)}$. Each factor of 10 in initial precision buys only $\\ln 10/\\lambda = ${n(Math.LN10 / lam, 3)}$ more steps of prediction: that is why chaos defeats long-range forecasting.`, `$n \\approx ${n(nn, 3)}$ です。初期精度を10倍にしても、予測できる回数は $\\ln 10/\\lambda = ${n(Math.LN10 / lam, 3)}$ 回しか増えません。カオスが長期予測を不可能にするのはこのためです。`]],
        };
      }
      const rr = r.step(2, 4, 0.05);
      const m = 2 - rr;
      return {
        q: [`At $r = ${n(rr)}$, what is the multiplier $f'(x^*)$ of the non-zero fixed point of the logistic map?`, `$r = ${n(rr)}$ のとき、ロジスティック写像の 0 でない不動点の乗数 $f'(x^*)$ はいくつですか。`],
        a: { type: 'num', v: m, tol: 1e-6 },
        hint: ['$x^* = 1 - 1/r$ and $f\'(x) = r(1 - 2x)$.', '$x^* = 1 - 1/r$、$f\'(x) = r(1 - 2x)$ です。'],
        sol: [[`$f'(x^*) = r\\left(1 - 2 + \\tfrac2r\\right) = 2 - r = ${n(m)}$.`, `$f'(x^*) = r\\left(1 - 2 + \\tfrac2r\\right) = 2 - r = ${n(m)}$ です。`], [Math.abs(m) < 1 ? `$|${n(m)}| < 1$: nearby orbits converge${m < 0 ? ', overshooting alternately (the cobweb spirals in)' : ' monotonically (a staircase)'}.` : `$|${n(m)}| > 1$: the fixed point repels, and since the multiplier is below $-1$ the orbit flips from side to side.`, Math.abs(m) < 1 ? `$|${n(m)}| < 1$ なので近くの軌道は収束します${m < 0 ? '。交互に行き過ぎながら近づきます（クモの巣が渦を巻いて入る）' : '。単調に近づきます（階段状）'}。` : `$|${n(m)}| > 1$ なので不動点は反発し、乗数が $-1$ より小さいので軌道は左右に跳び移ります。`]],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.step(3.05, 3.4, 0.05);
        const s = Math.sqrt((rr - 3) * (rr + 1)), p = (rr + 1 + s) / (2 * rr), q = (rr + 1 - s) / (2 * rr);
        return {
          q: [`At $r = ${n(rr)}$ the logistic map has an attracting 2-cycle $\\{p, q\\}$. Find $p > q$. Give four decimals.`, `$r = ${n(rr)}$ のロジスティック写像は吸引的な周期2軌道 $\\{p, q\\}$ をもちます。$p > q$ を求めてください（小数第4位まで）。`],
          a: { type: 'tuple', v: [p, q], labels: ['$p$', '$q$'], tol: 1e-4 },
          hint: ['Solve $f(f(x)) = x$; after removing the fixed points $0$ and $1 - 1/r$, a quadratic is left: $r^2x^2 - r(r + 1)x + (r + 1) = 0$.', '$f(f(x)) = x$ を解きます。不動点 $0$ と $1 - 1/r$ を取り除くと、2次方程式 $r^2x^2 - r(r + 1)x + (r + 1) = 0$ が残ります。'],
          sol: [[`$x = \\dfrac{(r + 1) \\pm \\sqrt{(r - 3)(r + 1)}}{2r}$, real only for $r \\ge 3$.`, `$x = \\dfrac{(r + 1) \\pm \\sqrt{(r - 3)(r + 1)}}{2r}$ で、実数になるのは $r \\ge 3$ のときだけです。`], [`With $r = ${n(rr)}$: $\\sqrt{${n((rr - 3) * (rr + 1), 4)}} = ${n(s, 5)}$, so $p = ${n(p, 5)}$, $q = ${n(q, 5)}$.`, `$r = ${n(rr)}$ では $\\sqrt{${n((rr - 3) * (rr + 1), 4)}} = ${n(s, 5)}$ なので $p = ${n(p, 5)}$、$q = ${n(q, 5)}$ です。`], ['The cycle is born out of the fixed point at $r = 3$, where $p = q = 2/3$: the first period doubling of the orbit diagram.', 'この周期軌道は $r = 3$ で不動点から生まれ、そこでは $p = q = 2/3$ です。軌道図の最初の周期倍分岐です。']],
          set: { r: rr },
        };
      }
      if (form === 1) {
        if (r.chance(0.5)) {
          const rr = r.step(3.05, 3.55, 0.05), mult = 4 + 2 * rr - rr * rr;
          return {
            q: [`The multiplier of the logistic 2-cycle is $\\mu_2 = f'(p)f'(q) = 4 + 2r - r^2$. At $r = ${n(rr)}$, is the 2-cycle stable?`, `ロジスティック写像の周期2軌道の乗数は $\\mu_2 = f'(p)f'(q) = 4 + 2r - r^2$ です。$r = ${n(rr)}$ で周期2軌道は安定ですか。`],
            a: { type: 'choice', fixed: true, v: Math.abs(mult) < 1 ? 0 : 1, opts: [['Yes: $|\\mu_2| < 1$', 'はい。$|\\mu_2| < 1$'], ['No: $|\\mu_2| > 1$, so it gives way to a 4-cycle', 'いいえ。$|\\mu_2| > 1$ なので周期4に移る']] },
            hint: ['Evaluate $\\mu_2$ and compare its size with $1$.', '$\\mu_2$ を計算し、その大きさを $1$ と比べてください。'],
            sol: [[`$\\mu_2 = 4 + ${n(2 * rr)} - ${n(rr * rr, 4)} = ${n(mult, 4)}$.`, `$\\mu_2 = 4 + ${n(2 * rr)} - ${n(rr * rr, 4)} = ${n(mult, 4)}$ です。`], [`${Math.abs(mult) < 1 ? 'Stable.' : 'Unstable.'} $\\mu_2$ falls through $-1$ at $r = 1 + \\sqrt6 \\approx 3.449$, where the 2-cycle period-doubles into a 4-cycle.`, `${Math.abs(mult) < 1 ? '安定です。' : '不安定です。'}$\\mu_2$ は $r = 1 + \\sqrt6 \\approx 3.449$ で $-1$ を下回り、そこで周期2軌道が周期倍分岐して周期4になります。`]],
            set: { r: rr },
          };
        }
        return {
          q: ['The 2-cycle multiplier of the logistic map is $\\mu_2 = 4 + 2r - r^2$. At which $r$ does the 2-cycle lose stability by period doubling?', 'ロジスティック写像の周期2軌道の乗数は $\\mu_2 = 4 + 2r - r^2$ です。周期2軌道が周期倍分岐で安定性を失うのは $r$ がいくつのときですか。'],
          a: { type: 'num', v: 1 + Math.sqrt(6), tol: 1e-4, show: '1 + \\sqrt6' },
          hint: ['Period doubling happens when the multiplier passes through $-1$.', '周期倍分岐は乗数が $-1$ を通過するときに起こります。'],
          sol: [['$4 + 2r - r^2 = -1$ gives $r^2 - 2r - 5 = 0$.', '$4 + 2r - r^2 = -1$ より $r^2 - 2r - 5 = 0$ です。'], ['$r = 1 + \\sqrt6 \\approx 3.4495$ (the positive root above 3). The next doublings come ever faster, their spacing shrinking by Feigenbaum\'s factor $4.669\\ldots$, and accumulate at $r \\approx 3.5699$, where chaos begins.', '$r = 1 + \\sqrt6 \\approx 3.4495$（3 より大きい正の根）です。次の倍分岐はどんどん速く起こり、間隔はファイゲンバウム定数 $4.669\\ldots$ の比で縮んで $r \\approx 3.5699$ に集積し、そこでカオスが始まります。']],
          set: { r: 3.45 },
        };
      }
      const m = r.pick([5, 7, 9, 11, 13]), k = r.int(1, 4);
      const x0 = Math.sin(PI / m) ** 2, xk = Math.sin((2 ** k) * PI / m) ** 2;
      return {
        q: [`At $r = 4$ the substitution $x = \\sin^2\\theta$ turns the logistic map into $\\theta \\mapsto 2\\theta$. Starting from $x_0 = \\sin^2(\\pi/${m})$, find $x_${k}$. Give five decimals.`, `$r = 4$ では置換 $x = \\sin^2\\theta$ によりロジスティック写像は $\\theta \\mapsto 2\\theta$ になります。$x_0 = \\sin^2(\\pi/${m})$ から始めて $x_${k}$ を求めてください（小数第5位まで）。`],
        a: { type: 'num', v: xk, tol: 6e-6 },
        hint: ['$4\\sin^2\\theta(1 - \\sin^2\\theta) = (2\\sin\\theta\\cos\\theta)^2 = \\sin^2 2\\theta$.', '$4\\sin^2\\theta(1 - \\sin^2\\theta) = (2\\sin\\theta\\cos\\theta)^2 = \\sin^2 2\\theta$ です。'],
        sol: [[`Each step doubles the angle, so $x_${k} = \\sin^2(${2 ** k}\\pi/${m})$.`, `各ステップで角度が2倍になるので $x_${k} = \\sin^2(${2 ** k}\\pi/${m})$ です。`], [`$x_${k} = ${n(xk, 6)}$.`, `$x_${k} = ${n(xk, 6)}$ です。`], [`Doubling an angle doubles any error in it, so $\\lambda = \\ln 2$ at $r = 4$. Because $2^j\\pi/${m}$ eventually repeats modulo $\\pi$, this particular orbit is periodic, but an error of $10^{-6}$ in $x_0$ would destroy it within about $20$ steps.`, `角度を2倍にすると誤差も2倍になるので、$r = 4$ では $\\lambda = \\ln 2$ です。$2^j\\pi/${m}$ は $\\pi$ を法としていずれ繰り返すので、この軌道は周期的ですが、$x_0$ に $10^{-6}$ の誤差があれば約 $20$ ステップで崩れます。`]],
        set: { r: 4, x: Math.min(0.9, Math.max(0.05, Math.round(x0 * 100) / 100)) },
      };
    },
  ];

  /* ---------------- 4. linearization and the trace-determinant plane ---------------- */
  const tx = String.raw;
  const KINDS = [['saddle', '鞍点'], ['stable node', '安定結節点'], ['unstable node', '不安定結節点'], ['stable spiral', '安定渦状点'], ['unstable spiral', '不安定渦状点'], ['center', '中心']];
  const kindOf = (tau, det) => (det < 0 ? 0 : Math.abs(tau) < 1e-12 ? 5 : tau * tau - 4 * det < 0 ? (tau < 0 ? 3 : 4) : (tau < 0 ? 1 : 2));
  const t10 = (x) => Math.round(x * 10) / 10;
  Q['ds-linearize'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let tau, det;
        do { tau = t10(r.step(-3, 3, 0.1)); det = t10(r.step(-2, 3, 0.1)); } while (Math.abs(det) < 0.15 || Math.abs(tau * tau - 4 * det) < 0.05);
        if (r.chance(0.15)) { tau = 0; det = t10(r.step(0.5, 3, 0.1)); }
        const k = kindOf(tau, det), disc = tau * tau - 4 * det;
        return {
          q: [tx`The Jacobian at an equilibrium has trace $\tau=${n(tau)}$ and determinant $\Delta=${n(det)}$. What type is the equilibrium of the linearized system?`, tx`ある平衡点でのヤコビ行列の跡は $\tau=${n(tau)}$、行列式は $\Delta=${n(det)}$ です。線形化した系の平衡点の型は何ですか。`],
          a: { type: 'choice', v: k, opts: KINDS },
          hint: [tx`Look at the sign of $\Delta$ first, then the sign of $\tau^2-4\Delta$, then the sign of $\tau$.`, tx`まず $\Delta$ の符号、次に $\tau^2-4\Delta$ の符号、最後に $\tau$ の符号を見ます。`],
          sol: [[tx`$\Delta=${n(det)}$ ${det < 0 ? 'is negative, so the eigenvalues are real with opposite signs.' : 'is positive, so the eigenvalues have the same sign of real part, the sign of $\\tau$.'}`, tx`$\Delta=${n(det)}$ は${det < 0 ? '負なので、固有値は符号の異なる実数です。' : '正なので、固有値の実部はどちらも $\\tau$ と同じ符号です。'}`],
            [tx`$\tau^2-4\Delta=${n(disc, 3)}$${det < 0 ? '' : disc < 0 ? ', negative: complex eigenvalues, so the orbits turn.' : ', positive: real eigenvalues, so the orbits do not turn.'}`, tx`$\tau^2-4\Delta=${n(disc, 3)}$ ${det < 0 ? 'です。' : disc < 0 ? 'は負なので固有値は複素数で、軌道は回ります。' : 'は正なので固有値は実数で、軌道は回りません。'}`],
            [`It is a ${KINDS[k][0]}: the gold point in the left panel lies in that region.`, `${KINDS[k][1]}です。左の図の金色の点はその領域にあります。`]],
          set: { tau, det, eps: 0 },
        };
      }
      if (form === 1) {
        const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.int(-4, 4), d = r.int(-4, 4);
        return {
          q: [tx`Find the trace $\tau$ and the determinant $\Delta$ of the Jacobian $A=${mat([[a, b], [c, d]], 'bmatrix')}$.`, tx`ヤコビ行列 $A=${mat([[a, b], [c, d]], 'bmatrix')}$ の跡 $\tau$ と行列式 $\Delta$ を求めてください。`],
          a: { type: 'tuple', v: [a + d, a * d - b * c], labels: [tx`$\tau$`, tx`$\Delta$`] },
          hint: ['The trace is the sum of the diagonal entries; the determinant is $ad-bc$.', '跡は対角成分の和、行列式は $ad-bc$ です。'],
          sol: [[tx`$\tau=${a}+${d < 0 ? `(${d})` : d}=${a + d}$.`, tx`$\tau=${a}+${d < 0 ? `(${d})` : d}=${a + d}$ です。`], [tx`$\Delta=${a}\cdot${d < 0 ? `(${d})` : d}-${b < 0 ? `(${b})` : b}\cdot${c < 0 ? `(${c})` : c}=${a * d - b * c}$. These two numbers place the equilibrium in the trace-determinant plane.`, tx`$\Delta=${a}\cdot${d < 0 ? `(${d})` : d}-${b < 0 ? `(${b})` : b}\cdot${c < 0 ? `(${c})` : c}=${a * d - b * c}$ です。この2つの数で平衡点が跡・行列式平面のどこにあるかが決まります。`]],
          ...(Math.abs(a + d) <= 3 && a * d - b * c >= -2 && a * d - b * c <= 3 ? { set: { tau: a + d, det: a * d - b * c, eps: 0 } } : {}),
        };
      }
      const re = r.pick([-0.5, -0.3, 0, 0, 0.2, 0.4]), hyp = Math.abs(re) > 0;
      const im = r.pick([1, 1.5, 2]), dd = re * re + im * im, grid = Math.abs(t10(dd) - dd) < 1e-9 && dd <= 3;
      return {
        q: [tx`The linearization at an equilibrium has eigenvalues $${n(re)}\pm${n(im)}i$. Is the equilibrium hyperbolic, so that Hartman–Grobman applies?`, tx`ある平衡点での線形化の固有値は $${n(re)}\pm${n(im)}i$ です。平衡点は双曲型で、ハートマン・グロブマンの定理が使えますか。`],
        a: { type: 'choice', v: hyp ? 0 : 1, fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']] },
        hint: ['Hyperbolic means no eigenvalue has zero real part.', '双曲型とは、実部が $0$ の固有値がないことです。'],
        sol: [[tx`The real part is $${n(re)}$.`, tx`実部は $${n(re)}$ です。`], [hyp ? `It is not zero, so the equilibrium is hyperbolic and the nonlinear flow near it looks like a ${re < 0 ? 'stable' : 'unstable'} spiral.` : 'It is zero: the linearization is a center, and the nonlinear terms decide whether orbits spiral in or out.', hyp ? `$0$ ではないので平衡点は双曲型で、その近くの非線形の流れは${re < 0 ? '安定' : '不安定'}渦状点のように見えます。` : '$0$ なので線形化は中心であり、軌道が内に巻くか外に巻くかは非線形項が決めます。']],
        ...(grid ? { set: { tau: t10(2 * re), det: t10(dd), eps: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let l1, l2; do { l1 = r.int(-3, 3); l2 = r.int(-3, 3); } while (l1 === l2 || l1 * l2 === 0 || Math.abs(l1 + l2) > 3 || l1 * l2 > 3 || l1 * l2 < -2);
        const tau = l1 + l2, det = l1 * l2, hi = Math.max(l1, l2), lo = Math.min(l1, l2);
        return {
          q: [tx`An equilibrium has Jacobian with $\tau=${tau}$ and $\Delta=${det}$. Find its eigenvalues, larger first.`, tx`ある平衡点のヤコビ行列は $\tau=${tau}$、$\Delta=${det}$ です。固有値を大きい順に求めてください。`],
          a: { type: 'tuple', v: [hi, lo], labels: [tx`$\lambda_1$`, tx`$\lambda_2$`] },
          hint: [tx`The eigenvalues solve $\lambda^2-\tau\lambda+\Delta=0$.`, tx`固有値は $\lambda^2-\tau\lambda+\Delta=0$ の解です。`],
          sol: [[tx`$\lambda=\tfrac\tau2\pm\sqrt{\tfrac{\tau^2}4-\Delta}=${n(tau / 2)}\pm\sqrt{${n(tau * tau / 4 - det)}}=${n(tau / 2)}\pm${n((hi - lo) / 2)}$.`, tx`$\lambda=\tfrac\tau2\pm\sqrt{\tfrac{\tau^2}4-\Delta}=${n(tau / 2)}\pm\sqrt{${n(tau * tau / 4 - det)}}=${n(tau / 2)}\pm${n((hi - lo) / 2)}$ です。`], [`So $\\lambda_1=${hi}$, $\\lambda_2=${lo}$: ${det < 0 ? 'opposite signs, a saddle.' : hi < 0 ? 'both negative, a stable node.' : 'both positive, an unstable node.'}`, `$\\lambda_1=${hi}$、$\\lambda_2=${lo}$ で、${det < 0 ? '符号が異なるので鞍点です。' : hi < 0 ? 'どちらも負なので安定結節点です。' : 'どちらも正なので不安定結節点です。'}`]],
          set: { tau, det, eps: 0 },
        };
      }
      if (form === 1) {
        const c = r.pick([0.2, 0.5, 0.8, 1, 1.5, 1.9, 2.5, 3]), top = r.chance(0.3);
        const tau = -c, det = top ? -1 : 1, k = kindOf(tau, det);
        return {
          q: [tx`The damped pendulum $\ddot\theta+${n(c)}\dot\theta+\sin\theta=0$, written as $\dot\theta=\omega,\ \dot\omega=-\sin\theta-${n(c)}\omega$, has an equilibrium at ${top ? '$(\\pi,0)$' : '$(0,0)$'}. Classify it.`, tx`減衰のある振り子 $\ddot\theta+${n(c)}\dot\theta+\sin\theta=0$ を $\dot\theta=\omega,\ \dot\omega=-\sin\theta-${n(c)}\omega$ と書くと、${top ? '$(\\pi,0)$' : '$(0,0)$'} に平衡点があります。分類してください。`],
          a: { type: 'choice', v: k, opts: KINDS },
          hint: [tx`The Jacobian is $\begin{bmatrix}0&1\\-\cos\theta&-c\end{bmatrix}$.`, tx`ヤコビ行列は $\begin{bmatrix}0&1\\-\cos\theta&-c\end{bmatrix}$ です。`],
          sol: [[tx`At ${top ? '$\\theta=\\pi$, $-\\cos\\theta=1$' : '$\\theta=0$, $-\\cos\\theta=-1$'}, so $\tau=${n(tau)}$ and $\Delta=${det}$.`, tx`${top ? '$\\theta=\\pi$ では $-\\cos\\theta=1$' : '$\\theta=0$ では $-\\cos\\theta=-1$'} なので、$\tau=${n(tau)}$、$\Delta=${det}$ です。`],
            [top ? 'A negative determinant means a saddle, whatever the damping: the inverted pendulum is unstable.' : tx`$\tau^2-4\Delta=${n(c * c - 4, 3)}$, so it is a ${KINDS[k][0]}: ${c < 2 ? 'underdamped, it swings while it settles' : 'overdamped, it creeps back without swinging'}.`,
              top ? '行列式が負なので、減衰によらず鞍点です。倒立した振り子は不安定です。' : tx`$\tau^2-4\Delta=${n(c * c - 4, 3)}$ なので${KINDS[k][1]}です。${c < 2 ? '減衰が弱く、振れながら落ち着きます' : '減衰が強く、振れずにゆっくり戻ります'}。`]],
          set: { tau: t10(tau), det, eps: 0 },
        };
      }
      const tau = t10(r.pick([-1.2, -0.8, -0.6, -0.4, 0.4, 0.6])), det = t10(r.pick([1.5, 2, 2.5, 3]));
      const om = Math.sqrt(det - tau * tau / 4), fac = Math.exp(tau / 2 * 2 * Math.PI / om);
      return {
        q: [tx`For $\tau=${n(tau)}$ and $\Delta=${n(det)}$ the equilibrium is a spiral. By what factor does the distance from the equilibrium change during one turn?`, tx`$\tau=${n(tau)}$、$\Delta=${n(det)}$ のとき平衡点は渦状点です。1周する間に平衡点からの距離は何倍になりますか。`],
        a: { type: 'num', v: fac, rel: 0.01 },
        hint: [tx`With $\lambda=\alpha\pm i\omega$ the radius changes like $e^{\alpha t}$ and one turn takes $2\pi/\omega$.`, tx`$\lambda=\alpha\pm i\omega$ なら半径は $e^{\alpha t}$ のように変わり、1周には $2\pi/\omega$ かかります。`],
        sol: [[tx`$\alpha=\tau/2=${n(tau / 2)}$ and $\omega=\sqrt{\Delta-\tau^2/4}=${n(om, 4)}$.`, tx`$\alpha=\tau/2=${n(tau / 2)}$、$\omega=\sqrt{\Delta-\tau^2/4}=${n(om, 4)}$ です。`], [tx`Factor $=e^{2\pi\alpha/\omega}=${n(fac, 4)}$: the spiral ${tau < 0 ? 'tightens' : 'widens'} by this much each turn.`, tx`倍率 $=e^{2\pi\alpha/\omega}=${n(fac, 4)}$ で、らせんは1周ごとにこれだけ${tau < 0 ? '締まり' : '広がり'}ます。`]],
        set: { tau, det, eps: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: [tx`For $\ddot x+c\dot x+kx=0$ with $k>0$, the origin is a spiral for small $c>0$ and a node for large $c$. Find the critical damping $c$ as a function of $k$.`, tx`$k>0$ の $\ddot x+c\dot x+kx=0$ では、原点は小さい $c>0$ で渦状点、大きい $c$ で結節点です。臨界減衰 $c$ を $k$ の関数として求めてください。`],
          a: { type: 'expr', v: '2*sqrt(k)', vars: ['k'], dom: { k: [0.3, 4] }, lhs: ['$c =$', '$c =$'] },
          hint: [tx`Here $\tau=-c$ and $\Delta=k$; the boundary is the parabola $\tau^2=4\Delta$.`, tx`ここでは $\tau=-c$、$\Delta=k$ で、境界は放物線 $\tau^2=4\Delta$ です。`],
          sol: [[tx`The Jacobian $\begin{bmatrix}0&1\\-k&-c\end{bmatrix}$ has $\tau=-c$, $\Delta=k$.`, tx`ヤコビ行列 $\begin{bmatrix}0&1\\-k&-c\end{bmatrix}$ は $\tau=-c$、$\Delta=k$ です。`], [tx`Spirals need $\tau^2<4\Delta$, that is $c^2<4k$, so the switch is at $c=2\sqrt k$: critical damping, the fastest return without overshoot.`, tx`渦状点には $\tau^2<4\Delta$、つまり $c^2<4k$ が必要なので、切り替わりは $c=2\sqrt k$ です。これが臨界減衰で、行き過ぎずに最も速く戻ります。`]],
        };
      }
      if (form === 1) {
        const det = t10(r.pick([0.5, 1, 1.5, 2, 2.5])), eps = r.pick([-0.5, -0.3, 0.3, 0.5, 1]);
        return {
          q: [tx`Consider $\dot{\mathbf x}=A\mathbf x-${eps < 0 ? `(${n(eps)})` : n(eps)}|\mathbf x|^2\mathbf x$ with $A=\begin{bmatrix}0&1\\-${n(det)}&0\end{bmatrix}$. Using $V=${n(det)}x^2+y^2$, what does the origin do?`, tx`$A=\begin{bmatrix}0&1\\-${n(det)}&0\end{bmatrix}$ として $\dot{\mathbf x}=A\mathbf x-${eps < 0 ? `(${n(eps)})` : n(eps)}|\mathbf x|^2\mathbf x$ を考えます。$V=${n(det)}x^2+y^2$ を使うと、原点はどう振る舞いますか。`],
          a: { type: 'choice', v: eps > 0 ? 0 : 1, opts: [['It attracts: orbits spiral slowly inward', '吸引します。軌道はゆっくり内側へらせんを描きます'], ['It repels: orbits spiral slowly outward', '反発します。軌道はゆっくり外側へらせんを描きます'], ['It stays a center: orbits are closed', '中心のままで、軌道は閉じています'], ['It is a saddle', '鞍点です']] },
          hint: [tx`Compute $\dot V=2\cdot${n(det)}x\dot x+2y\dot y$; the linear part cancels.`, tx`$\dot V=2\cdot${n(det)}x\dot x+2y\dot y$ を計算します。線形の部分は打ち消し合います。`],
          sol: [[tx`The linear part gives $2\cdot${n(det)}xy-2\cdot${n(det)}xy=0$: the linearization is a center and cannot decide.`, tx`線形の部分は $2\cdot${n(det)}xy-2\cdot${n(det)}xy=0$ を与えます。線形化は中心で、決めることができません。`], [tx`The cubic part gives $\dot V=-2(${n(eps)})|\mathbf x|^2V$, which is ${eps > 0 ? 'negative' : 'positive'} away from the origin.`, tx`3次の部分から $\dot V=-2(${n(eps)})|\mathbf x|^2V$ となり、原点以外では${eps > 0 ? '負' : '正'}です。`], [eps > 0 ? 'So $V$ is a strict Lyapunov function and the origin is asymptotically stable, though only polynomially fast.' : 'So $V$ grows along every orbit and the origin is unstable.', eps > 0 ? 'したがって $V$ は狭義のリャプノフ関数で、原点は漸近安定です。ただし近づく速さは多項式的です。' : 'したがって $V$ はすべての軌道に沿って増え、原点は不安定です。']],
          set: { tau: 0, det, eps },
        };
      }
      const c = r.pick([0.5, 1, 2, 3, 4]), at = r.int(0, 1), k = at ? (c * c < 8 ? 3 : 1) : 0;
      return {
        q: [tx`The double-well oscillator $\dot x=y,\ \dot y=x-x^3-${n(c)}y$ has equilibria at $(0,0)$ and $(\pm1,0)$. Classify the equilibrium at ${at ? '$(1,0)$' : '$(0,0)$'}.`, tx`二重井戸の振動子 $\dot x=y,\ \dot y=x-x^3-${n(c)}y$ は $(0,0)$ と $(\pm1,0)$ に平衡点をもちます。${at ? '$(1,0)$' : '$(0,0)$'} の平衡点を分類してください。`],
        a: { type: 'choice', v: k, opts: KINDS },
        hint: [tx`The Jacobian is $\begin{bmatrix}0&1\\1-3x^2&-c\end{bmatrix}$.`, tx`ヤコビ行列は $\begin{bmatrix}0&1\\1-3x^2&-c\end{bmatrix}$ です。`],
        sol: [[tx`At ${at ? '$x=1$: $1-3x^2=-2$, so $\\tau=' + n(-c) + '$, $\\Delta=2$' : '$x=0$: $1-3x^2=1$, so $\\Delta=-1$'}.`, tx`${at ? '$x=1$ では $1-3x^2=-2$ なので $\\tau=' + n(-c) + '$、$\\Delta=2$' : '$x=0$ では $1-3x^2=1$ なので $\\Delta=-1$'} です。`],
          [at ? tx`$\tau^2-4\Delta=${n(c * c - 8)}$, so it is a ${KINDS[k][0]}; it is hyperbolic, so the nonlinear well really ${c * c < 8 ? 'spirals' : 'settles without turning'} to its bottom.` : 'A negative determinant makes it a saddle: the hump between the two wells.',
            at ? tx`$\tau^2-4\Delta=${n(c * c - 8)}$ なので${KINDS[k][1]}です。双曲型なので、非線形の井戸でも本当に底へ${c * c < 8 ? 'らせんを描いて' : '回らずに'}落ち着きます。` : '行列式が負なので鞍点で、2つの井戸の間の山にあたります。']],
        ...(at && c <= 3 ? { set: { tau: -c, det: 2, eps: 0 } } : {}),
      };
    },
  ];

  /* ---------------- 5. van der Pol: Lyapunov functions and the limit cycle ---------------- */
  const VK = [['stable spiral', '安定渦状点'], ['unstable spiral', '不安定渦状点'], ['stable node', '安定結節点'], ['unstable node', '不安定結節点'], ['center', '中心']];
  const vdpKind = (mu) => (Math.abs(mu) < 1e-12 ? 4 : mu * mu < 4 ? (mu < 0 ? 0 : 1) : (mu < 0 ? 2 : 3));
  Q['ds-vdp'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.pick([-1, -0.5, 0.5, 1, 1.5, 2]), x = r.pick([-2, -1.5, -0.5, 0.5, 1.5, 2]), y = r.pick([-2, -1, 1, 2, 2.5]);
        const vd = mu * (1 - x * x) * y * y;
        return {
          q: [tx`For $\ddot x-\mu(1-x^2)\dot x+x=0$ with $\mu=${n(mu)}$ and $V=\tfrac12(x^2+\dot x^2)$, find $\dot V$ at the state $x=${n(x)}$, $\dot x=${n(y)}$.`, tx`$\mu=${n(mu)}$ の $\ddot x-\mu(1-x^2)\dot x+x=0$ と $V=\tfrac12(x^2+\dot x^2)$ について、状態 $x=${n(x)}$、$\dot x=${n(y)}$ での $\dot V$ を求めてください。`],
          a: { type: 'num', v: vd, tol: 1e-6 + Math.abs(vd) * 0.002 },
          hint: [tx`$\dot V=x\dot x+\dot x\ddot x$, and $\ddot x=\mu(1-x^2)\dot x-x$.`, tx`$\dot V=x\dot x+\dot x\ddot x$ で、$\ddot x=\mu(1-x^2)\dot x-x$ です。`],
          sol: [[tx`The $x\dot x$ terms cancel, leaving $\dot V=\mu(1-x^2)\dot x^2$.`, tx`$x\dot x$ の項が打ち消し合い、$\dot V=\mu(1-x^2)\dot x^2$ が残ります。`], [tx`$\dot V=${n(mu)}\cdot(1-${n(x * x)})\cdot${n(y * y)}=${n(vd, 4)}$: energy is ${vd > 0 ? 'being pumped in' : vd < 0 ? 'being drained' : 'momentarily constant'} at this state.`, tx`$\dot V=${n(mu)}\cdot(1-${n(x * x)})\cdot${n(y * y)}=${n(vd, 4)}$ で、この状態ではエネルギーが${vd > 0 ? '注ぎ込まれて' : vd < 0 ? '吸い取られて' : '一瞬だけ一定になって'}います。`]],
          set: { mu, x, y },
        };
      }
      if (form === 1) {
        const mu = r.pick([-2.5, -1, -0.4, 0, 0.6, 1.5, 2.5, 3, 4.5]), k = vdpKind(mu);
        return {
          q: [tx`Linearize the van der Pol equation with $\mu=${n(mu)}$ at the origin. What type of equilibrium is it?`, tx`$\mu=${n(mu)}$ のファン・デル・ポール方程式を原点で線形化します。平衡点の型は何ですか。`],
          a: { type: 'choice', v: k, opts: VK },
          hint: [tx`Near the origin $x^2$ is negligible, so $\ddot x-\mu\dot x+x\approx0$: $\tau=\mu$, $\Delta=1$.`, tx`原点の近くでは $x^2$ は無視できるので $\ddot x-\mu\dot x+x\approx0$、つまり $\tau=\mu$、$\Delta=1$ です。`],
          sol: [[tx`$\lambda=\tfrac\mu2\pm\sqrt{\tfrac{\mu^2}4-1}$, and $\tfrac{\mu^2}4-1=${n(mu * mu / 4 - 1, 4)}$.`, tx`$\lambda=\tfrac\mu2\pm\sqrt{\tfrac{\mu^2}4-1}$ で、$\tfrac{\mu^2}4-1=${n(mu * mu / 4 - 1, 4)}$ です。`], [`So the origin is a ${VK[k][0]}.${mu > 0 ? ' Trajectories leave it, and they end on the limit cycle.' : ''}`, `したがって原点は${VK[k][1]}です。${mu > 0 ? '軌道はそこから離れ、リミットサイクルに行き着きます。' : ''}`]],
          ...(mu >= -1 ? { set: { mu } } : {}),
        };
      }
      const ask = r.int(0, 1), mu = r.pick([0.1, 0.2, 0.3]);
      return ask ? {
        q: [tx`For small $\mu>0$, the van der Pol limit cycle is close to a circle. What is its radius, to leading order?`, tx`$\mu>0$ が小さいとき、ファン・デル・ポールのリミットサイクルは円に近くなります。最低次の近似で、その半径はいくつですか。`],
        a: { type: 'num', v: 2 },
        hint: [tx`Average $\dot V=\mu(1-x^2)\dot x^2$ over a circle $x=a\cos t$, $\dot x=-a\sin t$ and ask when it vanishes.`, tx`円 $x=a\cos t$、$\dot x=-a\sin t$ の上で $\dot V=\mu(1-x^2)\dot x^2$ を平均し、それが \(0\) になる条件を考えます。`.replace('\\(0\\)', '$0$')],
        sol: [[tx`Over one turn the average of $\sin^2t$ is $\tfrac12$ and of $\cos^2t\sin^2t$ is $\tfrac18$, so $\langle\dot V\rangle=\mu a^2(\tfrac12-\tfrac{a^2}8)$.`, tx`1周での $\sin^2t$ の平均は $\tfrac12$、$\cos^2t\sin^2t$ の平均は $\tfrac18$ なので、$\langle\dot V\rangle=\mu a^2(\tfrac12-\tfrac{a^2}8)$ です。`], [tx`This vanishes at $a=2$: energy gained inside balances energy lost outside, whatever the small $\mu$.`, tx`これは $a=2$ で \(0\) になります。内側で得るエネルギーと外側で失うエネルギーが、小さい $\mu$ によらずつり合います。`.replace('\\(0\\)', '$0$')]],
        set: { mu },
      } : {
        q: [tx`Using $T\approx2\pi(1+\mu^2/16)$, estimate the period of the van der Pol cycle for $\mu=${n(mu)}$.`, tx`$T\approx2\pi(1+\mu^2/16)$ を使って、$\mu=${n(mu)}$ のファン・デル・ポールのサイクルの周期を見積もってください。`],
        a: { type: 'num', v: 2 * Math.PI * (1 + mu * mu / 16), rel: 0.0005 },
        hint: ['Substitute; the correction to $2\\pi$ is second order in $\\mu$.', '代入します。$2\\pi$ からの補正は $\\mu$ の2次です。'],
        sol: [[tx`$T\approx2\pi(1+${n(mu * mu, 4)}/16)=2\pi\cdot${n(1 + mu * mu / 16, 6)}$.`, tx`$T\approx2\pi(1+${n(mu * mu, 4)}/16)=2\pi\cdot${n(1 + mu * mu / 16, 6)}$ です。`], [tx`$T\approx${n(2 * Math.PI * (1 + mu * mu / 16), 5)}$, only slightly longer than the harmonic oscillator's $2\pi$.`, tx`$T\approx${n(2 * Math.PI * (1 + mu * mu / 16), 5)}$ で、調和振動子の $2\pi$ よりわずかに長いだけです。`]],
        set: { mu },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mu = r.pick([20, 30, 50, 100]), T0 = (3 - 2 * Math.log(2)) * mu;
        return {
          q: [tx`For large $\mu$ the van der Pol oscillator relaxes: $T\approx(3-2\ln2)\mu$. Estimate the period for $\mu=${mu}$.`, tx`$\mu$ が大きいとファン・デル・ポール振動子は緩和振動になり、$T\approx(3-2\ln2)\mu$ です。$\mu=${mu}$ のときの周期を見積もってください。`],
          a: { type: 'num', v: T0, rel: 0.003 },
          hint: [tx`$3-2\ln2\approx1.614$.`, tx`$3-2\ln2\approx1.614$ です。`],
          sol: [[tx`$T\approx1.6137\times${mu}=${n(T0, 4)}$.`, tx`$T\approx1.6137\times${mu}=${n(T0, 4)}$ です。`], [tx`Almost all of this time is spent creeping along the slow branches; the jumps take only $O(1/\mu)$. The next correction, $7.01\mu^{-1/3}=${n(7.014 * Math.pow(mu, -1 / 3), 3)}$, is still noticeable.`, tx`この時間のほとんどはゆっくりした枝に沿って這う時間で、跳びにかかるのは $O(1/\mu)$ だけです。次の補正 $7.01\mu^{-1/3}=${n(7.014 * Math.pow(mu, -1 / 3), 3)}$ もまだ無視できません。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([0.5, 1, 2, 3]), p = r.pick([3, 5]);
        return {
          q: [tx`For $\dot x=y,\ \dot y=-x-${n(k)}y^${p}$, compute $\dot V$ for $V=\tfrac12(x^2+y^2)$ as a function of $y$.`, tx`$\dot x=y,\ \dot y=-x-${n(k)}y^${p}$ について、$V=\tfrac12(x^2+y^2)$ の $\dot V$ を $y$ の関数として求めてください。`],
          a: { type: 'expr', v: `-${k}*y^${p + 1}`, vars: ['y'], dom: { y: [-1.5, 1.5] }, lhs: [tx`$\dot V=$`, tx`$\dot V=$`] },
          hint: [tx`$\dot V=x\dot x+y\dot y$.`, tx`$\dot V=x\dot x+y\dot y$ です。`],
          sol: [[tx`$\dot V=xy+y(-x-${n(k)}y^${p})=-${n(k)}y^${p + 1}$.`, tx`$\dot V=xy+y(-x-${n(k)}y^${p})=-${n(k)}y^${p + 1}$ です。`], [tx`It is $\le0$ and vanishes only on the axis $y=0$, which no orbit except the origin stays on, so by LaSalle's principle the origin is globally asymptotically stable.`, tx`これは $\le0$ で、\(y=0\) の軸上でだけ \(0\) になります。原点以外にその軸にとどまる軌道はないので、ラサールの原理により原点は大域的に漸近安定です。`.replace('\\(y=0\\)', '$y=0$').replace('\\(0\\)', '$0$')]],
        };
      }
      const mu = r.pick([0.4, 0.8, 1.2, 1.6, -0.4, -1.2]);
      return {
        q: [tx`At the origin of the van der Pol equation with $\mu=${n(mu)}$, find the real part of the eigenvalues.`, tx`$\mu=${n(mu)}$ のファン・デル・ポール方程式の原点で、固有値の実部を求めてください。`],
        a: { type: 'num', v: mu / 2 },
        hint: [tx`The Jacobian at the origin is $\begin{bmatrix}0&1\\-1&\mu\end{bmatrix}$.`, tx`原点でのヤコビ行列は $\begin{bmatrix}0&1\\-1&\mu\end{bmatrix}$ です。`],
        sol: [[tx`$\tau=\mu=${n(mu)}$ and $\Delta=1$; since $\mu^2<4$ the eigenvalues are complex, $\tfrac\mu2\pm i\sqrt{1-\mu^2/4}$.`, tx`$\tau=\mu=${n(mu)}$、$\Delta=1$ で、$\mu^2<4$ なので固有値は複素数 $\tfrac\mu2\pm i\sqrt{1-\mu^2/4}$ です。`], [tx`Real part $${n(mu / 2)}$: small oscillations ${mu > 0 ? 'grow' : 'decay'} like $e^{${n(mu / 2)}t}$.`, tx`実部は $${n(mu / 2)}$ で、小さな振動は $e^{${n(mu / 2)}t}$ のように${mu > 0 ? '増大' : '減衰'}します。`]],
        ...(mu >= -1 ? { set: { mu } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const sc = r.int(0, 2);
        const S = [
          [tx`A planar flow has a single equilibrium, an unstable spiral, and every trajectory eventually enters and stays in the disc $|\mathbf x|\le3$. What can you conclude?`, tx`ある平面の流れはただ1つの平衡点（不安定渦状点）をもち、すべての軌道はやがて円板 $|\mathbf x|\le3$ に入ってとどまります。何が結論できますか。`, 0],
          [tx`A flow in three dimensions has a single equilibrium, unstable, and every trajectory enters and stays in a ball. What can you conclude?`, tx`3次元のある流れはただ1つの不安定な平衡点をもち、すべての軌道はある球に入ってとどまります。何が結論できますか。`, 2],
          [tx`A planar flow has a single equilibrium, an asymptotically stable spiral, and a Lyapunov function with $\dot V<0$ away from it on the whole plane. What can you conclude?`, tx`ある平面の流れはただ1つの平衡点（漸近安定な渦状点）をもち、平面全体でそれ以外では $\dot V<0$ となるリャプノフ関数があります。何が結論できますか。`, 1],
        ][sc];
        return {
          q: [S[0], S[1]],
          a: { type: 'choice', v: S[2], opts: [['There is a periodic orbit in the region', '領域の中に周期軌道があります'], ['Every trajectory tends to the equilibrium, and there is no periodic orbit', 'すべての軌道が平衡点に近づき、周期軌道はありません'], ['Nothing forces a periodic orbit: the motion may be chaotic', '周期軌道があるとは限らず、運動はカオス的かもしれません'], ['The equilibrium must be a center', '平衡点は中心でなければなりません']] },
          hint: ['Poincaré–Bendixson needs the plane; a strict Lyapunov function forbids orbits that return.', 'ポアンカレ・ベンディクソンの定理には平面が必要です。狭義のリャプノフ関数は戻ってくる軌道を許しません。'],
          sol: [[['Take the annulus between a small circle round the repelling equilibrium and the disc: it traps trajectories and contains no equilibrium.', 'In three dimensions Poincaré–Bendixson does not apply: a bounded orbit may wander forever, as on the Lorenz attractor.', '$V$ strictly decreases along every non-constant orbit, so no orbit can return to where it was.'][sc], ['反発する平衡点を囲む小さな円と円板の間の円環をとると、軌道を閉じ込め、平衡点を含みません。', '3次元ではポアンカレ・ベンディクソンの定理は使えません。ローレンツ・アトラクタのように、有界な軌道が永遠にさまようことがあります。', '定数でない軌道に沿って $V$ は真に減少するので、軌道が元の場所に戻ることはできません。'][sc]],
            [['By Poincaré–Bendixson every trajectory in it approaches a periodic orbit there.', 'So nothing forces a periodic orbit.', 'So there is no periodic orbit, and every trajectory tends to the equilibrium.'][sc], ['ポアンカレ・ベンディクソンの定理により、その中の軌道はすべてそこにある周期軌道に近づきます。', 'したがって周期軌道の存在は保証されません。', 'したがって周期軌道はなく、すべての軌道が平衡点に近づきます。'][sc]]],
        };
      }
      if (form === 1) {
        const sgn = r.int(0, 1);
        return {
          q: [sgn ? tx`For which $\mu>0$ does the origin of the van der Pol equation change from an unstable spiral to an unstable node?` : tx`For which $\mu<0$ does the origin of the van der Pol equation change from a stable spiral to a stable node?`, sgn ? tx`$\mu>0$ がいくつのとき、ファン・デル・ポール方程式の原点は不安定渦状点から不安定結節点に変わりますか。` : tx`$\mu<0$ がいくつのとき、ファン・デル・ポール方程式の原点は安定渦状点から安定結節点に変わりますか。`],
          a: { type: 'num', v: sgn ? 2 : -2 },
          hint: [tx`Spiral or node is decided by the sign of $\tau^2-4\Delta$ with $\tau=\mu$, $\Delta=1$.`, tx`渦状点か結節点かは、$\tau=\mu$、$\Delta=1$ として $\tau^2-4\Delta$ の符号で決まります。`],
          sol: [[tx`$\tau^2-4\Delta=\mu^2-4$ changes sign at $\mu=\pm2$.`, tx`$\tau^2-4\Delta=\mu^2-4$ は $\mu=\pm2$ で符号を変えます。`], [tx`So $\mu=${sgn ? 2 : -2}$. Beyond it the oscillation ${sgn ? 'leaves the origin without turning, already the fast jump of a relaxation oscillator' : 'dies without a single swing'}.`, tx`したがって $\mu=${sgn ? 2 : -2}$ です。それを越えると、振動は${sgn ? '回らずに原点を離れ、すでに緩和振動の速い跳びになっています' : '一度も振れずに消えます'}。`]],
          set: { mu: sgn ? 2 : -1 },
        };
      }
      const a = r.pick([0.5, 1, 1.5]);
      const avg = a * a * (0.5 - a * a / 8);
      return {
        q: [tx`On the circle $x=a\cos t,\ \dot x=-a\sin t$ with $a=${n(a)}$, the average of $\dot V=\mu(1-x^2)\dot x^2$ over one turn is $\mu a^2(\tfrac12-\tfrac{a^2}8)$. For $\mu=1$, find it and say whether energy is gained or lost.`, tx`円 $x=a\cos t,\ \dot x=-a\sin t$（$a=${n(a)}$）の上で、$\dot V=\mu(1-x^2)\dot x^2$ の1周の平均は $\mu a^2(\tfrac12-\tfrac{a^2}8)$ です。$\mu=1$ のときの値を求め、エネルギーが得られるか失われるかを答えてください。`],
        a: { type: 'num', v: avg, rel: 0.002 },
        hint: ['Substitute $a$; the sign tells you whether the orbit grows.', '$a$ を代入します。符号から軌道が育つかどうかがわかります。'],
        sol: [[tx`$a^2(\tfrac12-\tfrac{a^2}8)=${n(a * a)}\cdot(${n(0.5)}-${n(a * a / 8, 4)})=${n(avg, 4)}$.`, tx`$a^2(\tfrac12-\tfrac{a^2}8)=${n(a * a)}\cdot(${n(0.5)}-${n(a * a / 8, 4)})=${n(avg, 4)}$ です。`], [`Positive: energy is gained on average, so an orbit of radius ${n(a)} grows toward the cycle of radius $2$.`, `正なので平均としてエネルギーが得られ、半径 ${n(a)} の軌道は半径 $2$ のサイクルに向かって育ちます。`]],
        set: { mu: 1, x: a, y: 0 },
      };
    },
  ];

  /* ---------------- 6. Lorenz: equilibria, Hopf point, dissipation ---------------- */
  Q['ds-lorenz'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([4, 7, 10, 13, 16, 25, 28]), s = Math.sqrt(8 / 3 * (rr - 1));
        return {
          q: [tx`For the Lorenz system with $b=8/3$ and $r=${rr}$, find the coordinates of the equilibrium $C_+$.`, tx`$b=8/3$、$r=${rr}$ のローレンツ系で、平衡点 $C_+$ の座標を求めてください。`],
          a: { type: 'tuple', v: [s, s, rr - 1], labels: ['$x$', '$y$', '$z$'], rel: 0.003 },
          hint: [tx`Set the right-hand sides to zero: $y=x$, then $z=r-1$, then $x^2=bz$.`, tx`右辺を \(0\) とおきます。$y=x$、次に $z=r-1$、最後に $x^2=bz$ です。`.replace('\\(0\\)', '$0$')],
          sol: [[tx`$\dot x=0$ gives $y=x$; then $\dot y=x(r-1-z)=0$ gives $z=r-1=${rr - 1}$.`, tx`$\dot x=0$ から $y=x$、すると $\dot y=x(r-1-z)=0$ から $z=r-1=${rr - 1}$ です。`], [tx`$\dot z=x^2-bz=0$ gives $x=\sqrt{b(r-1)}=\sqrt{${n(8 / 3 * (rr - 1), 4)}}=${n(s, 4)}$: steady convection rolls turning one way.`, tx`$\dot z=x^2-bz=0$ から $x=\sqrt{b(r-1)}=\sqrt{${n(8 / 3 * (rr - 1), 4)}}=${n(s, 4)}$ です。一方向に回る定常な対流ロールにあたります。`]],
          set: { r: rr },
        };
      }
      if (form === 1) {
        const s = r.pick([10, 12, 16]), b = r.pick([[8 / 3, '8/3'], [2, '2'], [1, '1']]);
        const d = -(s + 1 + b[0]);
        return {
          q: [tx`Find the divergence $\nabla\cdot\mathbf f$ of the Lorenz vector field with $\sigma=${s}$ and $b=${b[1]}$.`, tx`$\sigma=${s}$、$b=${b[1]}$ のローレンツのベクトル場の発散 $\nabla\cdot\mathbf f$ を求めてください。`],
          a: { type: 'num', v: d },
          hint: [tx`Add $\partial\dot x/\partial x$, $\partial\dot y/\partial y$ and $\partial\dot z/\partial z$.`, tx`$\partial\dot x/\partial x$、$\partial\dot y/\partial y$、$\partial\dot z/\partial z$ を足します。`],
          sol: [[tx`$\partial_x[\sigma(y-x)]=-\sigma$, $\partial_y[x(r-z)-y]=-1$, $\partial_z[xy-bz]=-b$.`, tx`$\partial_x[\sigma(y-x)]=-\sigma$、$\partial_y[x(r-z)-y]=-1$、$\partial_z[xy-bz]=-b$ です。`], [tx`$\nabla\cdot\mathbf f=-(\sigma+1+b)=${n(d, 4)}$, the same everywhere: every volume of states shrinks like $e^{${n(d, 4)}t}$, so the attractor has zero volume.`, tx`$\nabla\cdot\mathbf f=-(\sigma+1+b)=${n(d, 4)}$ でどこでも同じです。状態の体積はすべて $e^{${n(d, 4)}t}$ のように縮むので、アトラクタの体積は \(0\) です。`.replace('\\(0\\)', '$0$')]],
        };
      }
      const rr = r.pick([0.5, 1.5, 10, 20, 24.5, 26, 28, 35]);
      const k = rr < 1 ? 0 : rr < 470 / 19 ? 1 : 2;
      return {
        q: [tx`For $\sigma=10$, $b=8/3$ and $r=${n(rr)}$, which equilibria of the Lorenz system are stable?`, tx`$\sigma=10$、$b=8/3$、$r=${n(rr)}$ のとき、ローレンツ系のどの平衡点が安定ですか。`],
        a: { type: 'choice', v: k, opts: [['The origin only, and $C_\\pm$ do not exist', '原点だけで、$C_\\pm$ は存在しません'], ['$C_+$ and $C_-$; the origin is unstable', '$C_+$ と $C_-$ で、原点は不安定です'], ['None of them', 'どれも安定ではありません'], ['All three', '3つすべてです']] },
        hint: [tx`$C_\pm$ exist for $r>1$ and lose stability at $r_H\approx24.74$.`, tx`$C_\pm$ は $r>1$ で存在し、$r_H\approx24.74$ で安定性を失います。`],
        sol: [[rr < 1 ? 'For $r<1$ the origin is the only equilibrium and it is stable.' : 'For $r>1$ the origin is a saddle with one unstable direction.', rr < 1 ? '$r<1$ では原点がただ1つの平衡点で、安定です。' : '$r>1$ では原点は不安定な方向を1つもつ鞍点です。'], [rr < 1 ? 'Convection never starts.' : rr < 470 / 19 ? tx`$r=${n(rr)}<r_H$, so the complex pair at $C_\pm$ has negative real part: steady convection is stable.` : tx`$r=${n(rr)}>r_H$, so the complex pair at $C_\pm$ has positive real part: no equilibrium is stable, and solutions wander on the attractor.`, rr < 1 ? '対流は始まりません。' : rr < 470 / 19 ? tx`$r=${n(rr)}<r_H$ なので $C_\pm$ の複素固有値の実部は負で、定常な対流は安定です。` : tx`$r=${n(rr)}>r_H$ なので $C_\pm$ の複素固有値の実部は正です。安定な平衡点はなく、解はアトラクタの上をさまよいます。`]],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick([10, 12, 14, 16]), b = r.pick([[8 / 3, '8/3'], [2, '2'], [1, '1']]);
        const rh = s * (s + b[0] + 3) / (s - b[0] - 1);
        return {
          q: [tx`Find the Hopf value $r_H=\dfrac{\sigma(\sigma+b+3)}{\sigma-b-1}$ for $\sigma=${s}$, $b=${b[1]}$.`, tx`$\sigma=${s}$、$b=${b[1]}$ のホップ値 $r_H=\dfrac{\sigma(\sigma+b+3)}{\sigma-b-1}$ を求めてください。`],
          a: { type: 'num', v: rh, rel: 0.002 },
          hint: ['Substitute directly; it needs $\\sigma>b+1$.', '直接代入します。$\\sigma>b+1$ が必要です。'],
          sol: [[tx`$r_H=\dfrac{${s}\cdot${n(s + b[0] + 3, 4)}}{${n(s - b[0] - 1, 4)}}$.`, tx`$r_H=\dfrac{${s}\cdot${n(s + b[0] + 3, 4)}}{${n(s - b[0] - 1, 4)}}$ です。`], [tx`$r_H\approx${n(rh, 4)}$: above this heating the steady rolls are unstable.`, tx`$r_H\approx${n(rh, 4)}$ で、これより強く加熱すると定常なロールは不安定になります。`]],
          ...(s === 10 && b[1] === '8/3' ? { set: { r: 25 } } : {}),
        };
      }
      if (form === 1) {
        const t = r.pick([0.1, 0.2, 0.5, 1]), d = 41 / 3, f = Math.exp(-d * t);
        return {
          q: [tx`With $\sigma=10$, $b=8/3$, a small blob of initial states has volume $V_0$. What fraction $V(t)/V_0$ remains at $t=${n(t)}$?`, tx`$\sigma=10$、$b=8/3$ のとき、初期状態の小さな塊の体積が $V_0$ です。$t=${n(t)}$ で残る割合 $V(t)/V_0$ はいくつですか。`],
          a: { type: 'num', v: f, rel: 0.005 },
          hint: [tx`Liouville: $\dot V=(\nabla\cdot\mathbf f)V$ and the divergence is constant.`, tx`リウヴィルの式 $\dot V=(\nabla\cdot\mathbf f)V$ で、発散は定数です。`],
          sol: [[tx`$\nabla\cdot\mathbf f=-(10+1+8/3)=-41/3\approx-13.67$.`, tx`$\nabla\cdot\mathbf f=-(10+1+8/3)=-41/3\approx-13.67$ です。`], [tx`$V(t)/V_0=e^{-41t/3}=${n(f, 4)}$. The volume collapses quickly even though orbits stay bounded and keep spreading in one direction.`, tx`$V(t)/V_0=e^{-41t/3}=${n(f, 4)}$ です。軌道は有界で一方向には広がり続けるのに、体積は急速につぶれます。`]],
        };
      }
      const rr = r.pick([4, 10, 19, 28, 37]);
      const det = -2 * 10 * 8 / 3 * (rr - 1);
      return {
        q: [tx`At $C_\pm$ the characteristic polynomial is $\lambda^3+\tfrac{41}3\lambda^2+\tfrac83(10+r)\lambda+\tfrac{160}3(r-1)$. For $r=${rr}$, find the product of the three eigenvalues.`, tx`$C_\pm$ での特性多項式は $\lambda^3+\tfrac{41}3\lambda^2+\tfrac83(10+r)\lambda+\tfrac{160}3(r-1)$ です。$r=${rr}$ のとき、3つの固有値の積を求めてください。`],
        a: { type: 'num', v: det },
        hint: [tx`For a monic cubic the product of the roots is minus the constant term.`, tx`最高次の係数が \(1\) の3次式では、根の積は定数項の符号を変えたものです。`.replace('\\(1\\)', '$1$')],
        sol: [[tx`$\lambda_1\lambda_2\lambda_3=-\tfrac{160}3(r-1)=-\tfrac{160}3\cdot${rr - 1}$.`, tx`$\lambda_1\lambda_2\lambda_3=-\tfrac{160}3(r-1)=-\tfrac{160}3\cdot${rr - 1}$ です。`], [tx`$=${n(det, 5)}$. It is negative, so either all three real parts are negative or one is negative and two are positive; the Hopf crossing decides which.`, tx`$=${n(det, 5)}$ です。負なので、3つの実部がすべて負か、1つが負で2つが正かのどちらかで、どちらになるかをホップ横断が決めます。`]],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: [tx`Keep $b=8/3$ and write the Hopf value as a function of $\sigma$ (for $\sigma>b+1$).`, tx`$b=8/3$ のまま、ホップ値を $\sigma$ の関数として書いてください（$\sigma>b+1$）。`],
          a: { type: 'expr', v: 's*(s+8/3+3)/(s-8/3-1)', vars: ['s'], dom: { s: [5, 20] }, lhs: ['$r_H(\\sigma) =$', '$r_H(\\sigma) =$'], show: '\\dfrac{\\sigma(\\sigma+17/3)}{\\sigma-11/3}' },
          hint: [tx`At the Hopf point the cubic has roots $\pm i\omega$; write it as $(\lambda+a)(\lambda^2+\omega^2)$ and match coefficients.`, tx`ホップ点では3次式は根 $\pm i\omega$ をもちます。$(\lambda+a)(\lambda^2+\omega^2)$ と書いて係数を比べます。`],
          sol: [[tx`$(\lambda+a)(\lambda^2+\omega^2)$ has $a=\sigma+b+1$, $\omega^2=b(\sigma+r)$, and constant term $a\omega^2=2\sigma b(r-1)$.`, tx`$(\lambda+a)(\lambda^2+\omega^2)$ では $a=\sigma+b+1$、$\omega^2=b(\sigma+r)$ で、定数項は $a\omega^2=2\sigma b(r-1)$ です。`], [tx`So $(\sigma+b+1)(\sigma+r)=2\sigma(r-1)$, giving $r=\dfrac{\sigma(\sigma+b+3)}{\sigma-b-1}$; with $b=8/3$, $r_H=\dfrac{\sigma(\sigma+17/3)}{\sigma-11/3}$, which is $470/19$ at $\sigma=10$.`, tx`したがって $(\sigma+b+1)(\sigma+r)=2\sigma(r-1)$ となり $r=\dfrac{\sigma(\sigma+b+3)}{\sigma-b-1}$ です。$b=8/3$ では $r_H=\dfrac{\sigma(\sigma+17/3)}{\sigma-11/3}$ で、$\sigma=10$ のとき $470/19$ です。`]],
          set: { r: 24.5 },
        };
      }
      if (form === 1) {
        const k = r.pick([5, 6, 8, 10]), lam = 0.906, t = k * Math.log(10) / lam;
        return {
          q: [tx`At $r=28$ the largest Lyapunov exponent is about $0.906$. Two solutions start $10^{-${k}}$ apart. Roughly when does their separation reach $1$?`, tx`$r=28$ での最大リャプノフ指数は約 $0.906$ です。2つの解が $10^{-${k}}$ だけ離れて出発します。差が $1$ に達するのはおよそいつですか。`],
          a: { type: 'num', v: t, rel: 0.02 },
          hint: [tx`Solve $10^{-${k}}e^{0.906t}=1$.`, tx`$10^{-${k}}e^{0.906t}=1$ を解きます。`],
          sol: [[tx`$t=\dfrac{${k}\ln10}{0.906}=\dfrac{${n(k * Math.log(10), 4)}}{0.906}$.`, tx`$t=\dfrac{${k}\ln10}{0.906}=\dfrac{${n(k * Math.log(10), 4)}}{0.906}$ です。`], [tx`$t\approx${n(t, 3)}$. Each extra digit of precision buys only $\ln10/0.906\approx2.5$ more time units of prediction.`, tx`$t\approx${n(t, 3)}$ です。精度を1桁上げても、予測できる時間は $\ln10/0.906\approx2.5$ 時間単位しか延びません。`]],
          set: { r: 28 },
        };
      }
      const rr = r.pick([0.5, 0.8]);
      return {
        q: [tx`For $r=${n(rr)}<1$, show that $V=x^2+\sigma y^2+\sigma z^2$ is a Lyapunov function for the origin: $\dot V=-2\sigma Q$. With $\sigma=10$, $b=8/3$, what is $Q$ in terms of $x,y,z$?`, tx`$r=${n(rr)}<1$ のとき、$V=x^2+\sigma y^2+\sigma z^2$ は原点のリャプノフ関数で、$\dot V=-2\sigma Q$ となります。$\sigma=10$、$b=8/3$ のとき $Q$ を $x,y,z$ で表してください。`],
        a: { type: 'expr', v: `x^2-(1+${rr})*x*y+y^2+8/3*z^2`, vars: ['x', 'y', 'z'], dom: { x: [-1, 1], y: [-1, 1], z: [-1, 1] }, lhs: ['$Q =$', '$Q =$'] },
        hint: [tx`$\dot V=2x\dot x+2\sigma y\dot y+2\sigma z\dot z$; the $xyz$ terms cancel.`, tx`$\dot V=2x\dot x+2\sigma y\dot y+2\sigma z\dot z$ で、$xyz$ の項は打ち消し合います。`],
        sol: [[tx`$\tfrac12\dot V=\sigma(xy-x^2)+\sigma(rxy-xyz-y^2)+\sigma(xyz-bz^2)=-\sigma\big[x^2-(1+r)xy+y^2+bz^2\big]$.`, tx`$\tfrac12\dot V=\sigma(xy-x^2)+\sigma(rxy-xyz-y^2)+\sigma(xyz-bz^2)=-\sigma\big[x^2-(1+r)xy+y^2+bz^2\big]$ です。`], [tx`So $Q=x^2-${n(1 + rr)}xy+y^2+\tfrac83z^2$, positive definite because $(1+r)^2<4$ when $r<1$: the origin attracts every solution.`, tx`したがって $Q=x^2-${n(1 + rr)}xy+y^2+\tfrac83z^2$ で、$r<1$ なら $(1+r)^2<4$ なので正定値です。原点はすべての解を吸引します。`]],
        ...(rr === 0.5 ? { set: { r: rr } } : {}),
      };
    },
  ];
})();
