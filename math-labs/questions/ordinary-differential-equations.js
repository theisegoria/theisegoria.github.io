'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, terms, mat } = P.util;
  // TeX helpers
  const ex = (r) => (r === 0 ? '' : r === 1 ? 'e^{t}' : r === -1 ? 'e^{-t}' : `e^{${n(r)}t}`);
  const ee = (r) => (r === 0 ? 'e^{0t}' : ex(r));
  const eq = (p, q, rhs = '0') => `${terms([[1, "y''"], [p, "y'"], [q, 'y']])} = ${rhs}`;
  const chp = (p, q, v = 'r') => terms([[1, `${v}^2`], [p, v], [q, '']]);
  const paren = (x) => (x < 0 ? `(${n(x)})` : n(x));
  // answer strings: a sum of (coefficient)*(factor)
  const E = (list) => { const s = list.filter(([c]) => Math.abs(c) > 1e-12).map(([c, f]) => (f ? `(${c})*${f}` : `(${c})`)); return s.length ? s.join(' + ') : '0'; };
  const eA = (r) => (r === 0 ? '1' : `exp((${r})*t)`);
  const r4 = (x) => Math.round(x * 1e4) / 1e4;

  // root pairs that the controls of experiment 1 can show exactly (sr = mean, si = -half gap)
  const REAL1 = [[-1, -2], [-1, -3], [0, -2], [1, -2], [2, -1], [-0.5, -2], [0, -3], [1, -3], [1, -1], [0, -1], [3, -1], [-0.5, -1.5]];
  const CPLX1 = [[-1, 1], [-1, 2], [-0.5, 1], [-0.5, 2], [-2, 1], [0, 1], [0, 2], [0, 3], [-1, 3], [-0.5, 1.5], [0.5, 1], [-1.5, 2]];
  const setR = ([r1, r2]) => ({ sr: (r1 + r2) / 2, si: -(r1 - r2) / 2 });

  /* ---------------- odes-characteristic-roots ---------------- */
  Q['odes-characteristic-roots'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [r1, r2] = r.pick(REAL1), p = -(r1 + r2), q = r1 * r2;
        return {
          q: [`Find the larger root of the characteristic polynomial of $${eq(p, q)}$.`, `$${eq(p, q)}$ の特性多項式の根のうち、大きいほうを求めてください。`],
          a: { type: 'num', v: r1, tol: 1e-6 },
          hint: ['Try $y = e^{rt}$: it turns the equation into $r^2 + pr + q = 0$.', '$y = e^{rt}$ を代入すると、方程式は $r^2 + pr + q = 0$ になります。'],
          sol: [[`Substituting $y = e^{rt}$ gives $${chp(p, q)} = 0$.`, `$y = e^{rt}$ を代入すると $${chp(p, q)} = 0$ です。`],
            [`It factors as $(r ${r1 < 0 ? '+' : '-'} ${Math.abs(r1)})(r ${r2 < 0 ? '+' : '-'} ${Math.abs(r2)}) = 0$, so $r = ${r1}$ or $r = ${r2}$.`, `因数分解すると $(r ${r1 < 0 ? '+' : '-'} ${Math.abs(r1)})(r ${r2 < 0 ? '+' : '-'} ${Math.abs(r2)}) = 0$ なので、$r = ${r1}$ または $r = ${r2}$ です。`],
            [`The general solution is $c_1${ex(r1) || ''} + c_2${ex(r2) || ''}$; the larger root $${r1}$ sets the long-run behaviour.`, `一般解は $c_1${ex(r1) || ''} + c_2${ex(r2) || ''}$ で、長い時間の振る舞いを決めるのは大きいほうの根 $${r1}$ です。`]],
          set: { ...setR([r1, r2]), F: 0 },
        };
      }
      if (form === 1) {
        const [a, b] = r.pick(CPLX1), p = -2 * a, q = a * a + b * b, askB = r.chance(0.6);
        return {
          q: askB ? [`Solutions of $${eq(p, q)}$ oscillate. What is their angular frequency?`, `$${eq(p, q)}$ の解は振動します。その角振動数はいくらですか。`]
            : [`Solutions of $${eq(p, q)}$ have the form $e^{\\alpha t}(c_1\\cos\\beta t + c_2\\sin\\beta t)$. What is $\\alpha$?`, `$${eq(p, q)}$ の解は $e^{\\alpha t}(c_1\\cos\\beta t + c_2\\sin\\beta t)$ の形です。$\\alpha$ はいくらですか。`],
          a: { type: 'num', v: askB ? b : a, tol: 1e-6 },
          hint: ['Solve $r^2 + pr + q = 0$ with the quadratic formula; the roots are $\\alpha \\pm i\\beta$.', '$r^2 + pr + q = 0$ を解の公式で解きます。根は $\\alpha \\pm i\\beta$ です。'],
          sol: [[`$r = \\frac{-${paren(p)} \\pm \\sqrt{${paren(p)}^2 - 4 \\cdot ${n(q)}}}{2} = \\frac{${n(-p)} \\pm \\sqrt{${n(p * p - 4 * q)}}}{2}$.`, `$r = \\frac{-${paren(p)} \\pm \\sqrt{${paren(p)}^2 - 4 \\cdot ${n(q)}}}{2} = \\frac{${n(-p)} \\pm \\sqrt{${n(p * p - 4 * q)}}}{2}$ です。`],
            [`So $r = ${n(a)} \\pm ${n(b)}i$: $\\alpha = ${n(a)}$, $\\beta = ${n(b)}$.`, `したがって $r = ${n(a)} \\pm ${n(b)}i$ で、$\\alpha = ${n(a)}$、$\\beta = ${n(b)}$ です。`],
            [askB ? `The oscillation has angular frequency $\\beta = ${n(b)}$, period $2\\pi/${n(b)}$.` : `$\\alpha = ${n(a)}$ is the rate in the envelope $e^{\\alpha t}$: ${a < 0 ? 'the oscillation decays' : a > 0 ? 'the oscillation grows' : 'the amplitude stays constant'}.`,
              askB ? `振動の角振動数は $\\beta = ${n(b)}$、周期は $2\\pi/${n(b)}$ です。` : `$\\alpha = ${n(a)}$ は包絡線 $e^{\\alpha t}$ の指数で、${a < 0 ? '振動は減衰します' : a > 0 ? '振動は増大します' : '振幅は一定のままです'}。`]],
          set: { sr: a, si: b, F: 0 },
        };
      }
      const pool = [
        () => { const rr = r.pick([-0.5, -1, -1.5, -2]); return [{ sr: rr, si: 0 }, 1]; },
        () => [setR(r.pick([[-1, -2], [-1, -3], [-0.5, -2], [-1.5, -2], [-0.5, -1.5]])), 0],
        () => { const [a, b] = r.pick([[-1, 1], [-1, 2], [-0.5, 1], [-0.5, 2], [-1.5, 2]]); return [{ sr: a, si: b }, 2]; },
        () => [{ sr: 0, si: r.pick([1, 2, 3]) }, 3],
        () => r.chance(0.5) ? [{ sr: 0.5, si: r.pick([1, 2]) }, 4] : [setR(r.pick([[1, -2], [2, -1], [1, -3]])), 4],
      ];
      const [s, ans] = pool[r.int(0, 4)](), p = -2 * s.sr, q = s.sr * s.sr + s.si * Math.abs(s.si), disc = p * p - 4 * q;
      const re = s.si > 0 ? `${n(s.sr)} \\pm ${n(s.si)}i` : s.si === 0 ? `${n(s.sr)}\\ (\\text{double})` : `${n(s.sr - s.si)},\\ ${n(s.sr + s.si)}`;
      const reJ = re;
      return {
        q: [`How do solutions of $${eq(p, q)}$ behave?`, `$${eq(p, q)}$ の解はどのように振る舞いますか。`],
        a: { type: 'choice', opts: [['Overdamped: two negative real roots, no oscillation', '過減衰：負の実根が二つで、振動しない'], ['Critically damped: a double negative root', '臨界減衰：負の重根'], ['Underdamped: a decaying oscillation', '不足減衰：減衰する振動'], ['Undamped: an oscillation of constant amplitude', '減衰なし：振幅一定の振動'], ['Growing: a root has positive real part', '増大：実部が正の根がある']], v: ans, fixed: true },
        hint: ['Look at the discriminant $p^2 - 4q$, then at the sign of the real part of the roots.', '判別式 $p^2 - 4q$ を見て、次に根の実部の符号を見ます。'],
        sol: [[`The discriminant is $${paren(p)}^2 - 4 \\cdot ${paren(q)} = ${n(disc)}$, ${disc > 0 ? 'positive: two real roots' : disc < 0 ? 'negative: a complex pair' : 'zero: a double root'}.`, `判別式は $${paren(p)}^2 - 4 \\cdot ${paren(q)} = ${n(disc)}$ で、${disc > 0 ? '正なので実根が二つ' : disc < 0 ? '負なので複素共役な対' : '0 なので重根'}です。`],
          [`The roots are $${re}$.`, `根は $${reJ}$ です。`],
          [['Both are negative, so the solution is a sum of two decaying exponentials.', 'A repeated negative root: the solutions $e^{rt}$ and $te^{rt}$ decay without oscillating.', 'Complex with negative real part: $e^{\\alpha t}$ times an oscillation, decaying.', 'Purely imaginary: $\\cos\\beta t$ and $\\sin\\beta t$, never decaying.', 'One root has positive real part, so a generic solution grows exponentially.'][ans],
            ['どちらも負なので、解は減衰する二つの指数関数の和です。', '負の重根なので、解 $e^{rt}$ と $te^{rt}$ は振動せずに減衰します。', '実部が負の複素数なので、$e^{\\alpha t}$ と振動の積で、減衰します。', '純虚数なので $\\cos\\beta t$ と $\\sin\\beta t$ で、減衰しません。', '実部が正の根があるので、一般の解は指数関数的に増大します。'][ans]]],
        set: { ...s, F: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), Y = r.int(-2, 2), V = r.int(-3, 3);
      if (form === 0) {
        const [r1, r2] = r.pick(REAL1.filter(([a, b]) => a - b <= 4)), p = -(r1 + r2), q = r1 * r2, d = r1 - r2;
        const c1 = (V - r2 * Y) / d, c2 = (r1 * Y - V) / d;
        return {
          q: [`Solve $${eq(p, q)}$ with $y(0) = ${Y}$, $y'(0) = ${V}$.`, `$${eq(p, q)}$ を $y(0) = ${Y}$、$y'(0) = ${V}$ のもとで解いてください。`],
          a: { type: 'expr', v: E([[r4(c1), eA(r1)], [r4(c2), eA(r2)]]), vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
          hint: ['Find the two roots, write $y = c_1e^{r_1t} + c_2e^{r_2t}$, and fit $c_1, c_2$ to $y(0)$ and $y\'(0)$.', '二つの根を求めて $y = c_1e^{r_1t} + c_2e^{r_2t}$ とおき、$y(0)$ と $y\'(0)$ から $c_1, c_2$ を決めます。'],
          sol: [[`$${chp(p, q)} = 0$ has roots $r_1 = ${r1}$, $r_2 = ${r2}$, so $y = c_1${ex(r1)} + c_2${ex(r2)}$.`, `$${chp(p, q)} = 0$ の根は $r_1 = ${r1}$、$r_2 = ${r2}$ なので、$y = c_1${ex(r1)} + c_2${ex(r2)}$ です。`],
            [`$y(0) = c_1 + c_2 = ${Y}$ and $y'(0) = ${r1}c_1 + ${paren(r2)}c_2 = ${V}$.`, `$y(0) = c_1 + c_2 = ${Y}$、$y'(0) = ${r1}c_1 + ${paren(r2)}c_2 = ${V}$ です。`],
            [`So $c_1 = \\frac{${V} - ${paren(r2)}\\cdot${paren(Y)}}{${d}} = ${n(c1)}$ and $c_2 = ${n(c2)}$: $y = ${terms([[c1, ex(r1)], [c2, ex(r2)]])}$.`, `よって $c_1 = \\frac{${V} - ${paren(r2)}\\cdot${paren(Y)}}{${d}} = ${n(c1)}$、$c_2 = ${n(c2)}$ で、$y = ${terms([[c1, ex(r1)], [c2, ex(r2)]])}$ です。`]],
          set: { ...setR([r1, r2]), y0: Y, v0: V, F: 0 },
        };
      }
      if (form === 1) {
        const [a, b] = r.pick(CPLX1), p = -2 * a, q = a * a + b * b, c2 = (V - a * Y) / b;
        return {
          q: [`Solve $${eq(p, q)}$ with $y(0) = ${Y}$, $y'(0) = ${V}$.`, `$${eq(p, q)}$ を $y(0) = ${Y}$、$y'(0) = ${V}$ のもとで解いてください。`],
          a: { type: 'expr', v: `${eA(a)}*(${E([[Y, `cos(${b}*t)`], [r4(c2), `sin(${b}*t)`]])})`, vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
          hint: ['Complex roots $\\alpha \\pm i\\beta$ give $y = e^{\\alpha t}(c_1\\cos\\beta t + c_2\\sin\\beta t)$. Then $y(0) = c_1$ and $y\'(0) = \\alpha c_1 + \\beta c_2$.', '複素数の根 $\\alpha \\pm i\\beta$ からは $y = e^{\\alpha t}(c_1\\cos\\beta t + c_2\\sin\\beta t)$ が得られます。$y(0) = c_1$、$y\'(0) = \\alpha c_1 + \\beta c_2$ です。'],
          sol: [[`The roots of $${chp(p, q)}$ are $${n(a)} \\pm ${n(b)}i$, so $y = ${ex(a)}(c_1\\cos ${n(b)}t + c_2\\sin ${n(b)}t)$.`, `$${chp(p, q)}$ の根は $${n(a)} \\pm ${n(b)}i$ なので、$y = ${ex(a)}(c_1\\cos ${n(b)}t + c_2\\sin ${n(b)}t)$ です。`],
            [`$y(0) = c_1 = ${Y}$, and $y'(0) = ${n(a)}c_1 + ${n(b)}c_2 = ${V}$ gives $c_2 = ${n(c2)}$.`, `$y(0) = c_1 = ${Y}$ で、$y'(0) = ${n(a)}c_1 + ${n(b)}c_2 = ${V}$ から $c_2 = ${n(c2)}$ です。`],
            [`So $y = ${ex(a)}\\left(${terms([[Y, `\\cos ${n(b)}t`], [c2, `\\sin ${n(b)}t`]])}\\right)$, an oscillation of angular frequency $${n(b)}$${a < 0 ? ' that decays' : a > 0 ? ' that grows' : ''}.`, `したがって $y = ${ex(a)}\\left(${terms([[Y, `\\cos ${n(b)}t`], [c2, `\\sin ${n(b)}t`]])}\\right)$ で、角振動数 $${n(b)}$ の${a < 0 ? '減衰する' : a > 0 ? '増大する' : ''}振動です。`]],
          set: { sr: a, si: b, y0: Y, v0: V, F: 0 },
        };
      }
      const rr = r.pick([-1, -2, -0.5, 1, -1.5]), p = -2 * rr, q = rr * rr, c2 = V - rr * Y;
      return {
        q: [`Solve $${eq(p, q)}$ with $y(0) = ${Y}$, $y'(0) = ${V}$.`, `$${eq(p, q)}$ を $y(0) = ${Y}$、$y'(0) = ${V}$ のもとで解いてください。`],
        a: { type: 'expr', v: `(${E([[Y, ''], [r4(c2), 't']])})*${eA(rr)}`, vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
        hint: ['The characteristic polynomial is a perfect square, so the second solution is $te^{rt}$.', '特性多項式は完全平方なので、二つ目の解は $te^{rt}$ です。'],
        sol: [[`$${chp(p, q)} = (r ${rr < 0 ? '+' : '-'} ${n(Math.abs(rr))})^2$: a double root $r = ${n(rr)}$, so $y = (c_1 + c_2t)${ex(rr)}$.`, `$${chp(p, q)} = (r ${rr < 0 ? '+' : '-'} ${n(Math.abs(rr))})^2$ で、重根 $r = ${n(rr)}$ なので、$y = (c_1 + c_2t)${ex(rr)}$ です。`],
          [`$y(0) = c_1 = ${Y}$; $y'(0) = ${n(rr)}c_1 + c_2 = ${V}$ gives $c_2 = ${n(c2)}$.`, `$y(0) = c_1 = ${Y}$、$y'(0) = ${n(rr)}c_1 + c_2 = ${V}$ から $c_2 = ${n(c2)}$ です。`],
          [`So $y = (${terms([[Y, ''], [c2, 't']])})${ex(rr)}$: critical damping${rr > 0 ? ', here with a positive root, so it grows' : ''}.`, `したがって $y = (${terms([[Y, ''], [c2, 't']])})${ex(rr)}$ です。${rr > 0 ? '重根ですが正なので増大します' : '臨界減衰です'}。`]],
        set: { sr: rr, si: 0, y0: Y, v0: V, F: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const [a, b] = r.pick([[-1, 1], [-0.5, 1], [-0.5, 2], [-1, 2], [-0.25, 1.5], [-1.5, 2]]), p = -2 * a, q = a * a + b * b;
        const F = r.pick([1, 2, 3]), w = r.pick([0.5, 1, 1.5, 2, 2.5]), m = Math.hypot(q - w * w, p * w), amp = F / m;
        return {
          q: [`Find the amplitude of the steady-state response of $${eq(p, q, `${F}\\cos ${n(w)}t`)}$. Three decimals.`, `$${eq(p, q, `${F}\\cos ${n(w)}t`)}$ の定常応答の振幅を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: amp, tol: 0.0015 },
          hint: ['Try $y_p = \\operatorname{Re}(Ce^{i\\omega t})$: then $C\\,P(i\\omega) = F$ with $P(r) = r^2 + pr + q$.', '$y_p = \\operatorname{Re}(Ce^{i\\omega t})$ とおくと、$P(r) = r^2 + pr + q$ について $C\\,P(i\\omega) = F$ です。'],
          sol: [[`$P(i\\omega) = q - \\omega^2 + ip\\omega = ${n(q - w * w)} + ${n(p * w)}i$.`, `$P(i\\omega) = q - \\omega^2 + ip\\omega = ${n(q - w * w)} + ${n(p * w)}i$ です。`],
            [`$|P(i\\omega)| = \\sqrt{${paren(r4(q - w * w))}^2 + ${n(p * w)}^2} = ${n(m, 4)}$.`, `$|P(i\\omega)| = \\sqrt{${paren(r4(q - w * w))}^2 + ${n(p * w)}^2} = ${n(m, 4)}$ です。`],
            [`The amplitude is $F/|P(i\\omega)| = ${F}/${n(m, 4)} = ${n(amp, 3)}$, whatever the initial conditions: they only affect the transient, which decays.`, `振幅は $F/|P(i\\omega)| = ${F}/${n(m, 4)} = ${n(amp, 3)}$ です。初期条件には関係ありません。初期条件が影響するのは減衰する過渡解だけです。`]],
          set: { sr: a, si: b, F, w },
        };
      }
      if (form === 1) {
        const b = r.pick([1, 1.5, 2, 2.5, 3]), F = r.pick([0.5, 1, 1.5, 2, 3]), k = F / (2 * b);
        return {
          q: [`Find a particular solution of $${eq(0, b * b, `${n(F)}\\cos ${n(b)}t`)}$.`, `$${eq(0, b * b, `${n(F)}\\cos ${n(b)}t`)}$ の特殊解を一つ求めてください。`],
          a: { type: 'expr', v: `(${r4(k)})*t*sin(${b}*t)`, vars: ['t'], lhs: ['$y_p(t) =$', '$y_p(t) =$'] },
          hint: ['$\\cos\\omega t$ already solves the homogeneous equation here, so try $y_p = t(A\\cos\\omega t + B\\sin\\omega t)$.', 'ここでは $\\cos\\omega t$ がすでに同次方程式の解なので、$y_p = t(A\\cos\\omega t + B\\sin\\omega t)$ を試します。'],
          sol: [[`The roots of $r^2 + ${n(b * b)}$ are $\\pm ${n(b)}i$, the same as the forcing exponent: resonance. Try $y_p = t(A\\cos ${n(b)}t + B\\sin ${n(b)}t)$.`, `$r^2 + ${n(b * b)}$ の根は $\\pm ${n(b)}i$ で、外力の指数と同じです。共振なので $y_p = t(A\\cos ${n(b)}t + B\\sin ${n(b)}t)$ を試します。`],
            [`Then $y_p'' + ${n(b * b)}y_p = 2${n(b)}(B\\cos ${n(b)}t - A\\sin ${n(b)}t)$, so $A = 0$ and $${n(2 * b)}B = ${n(F)}$.`, `すると $y_p'' + ${n(b * b)}y_p = 2\\cdot${n(b)}(B\\cos ${n(b)}t - A\\sin ${n(b)}t)$ なので、$A = 0$、$${n(2 * b)}B = ${n(F)}$ です。`],
            [`$y_p = ${n(k, 4)}\\,t\\sin ${n(b)}t$: the amplitude grows linearly in time, without bound.`, `$y_p = ${n(k, 4)}\\,t\\sin ${n(b)}t$ です。振幅は時間に比例して限りなく大きくなります。`]],
          set: { sr: 0, si: b, F, w: b },
        };
      }
      if (form === 2) {
        const askQ = r.chance(0.5);
        if (askQ) {
          const p = r.pick([1, 2, 3, 4]), q = p * p / 4;
          return {
            q: [`For which $q$ is $${terms([[1, "y''"], [p, "y'"]])} + qy = 0$ critically damped?`, `$${terms([[1, "y''"], [p, "y'"]])} + qy = 0$ が臨界減衰になるのは $q$ がいくらのときですか。`],
            a: { type: 'num', v: q, tol: 1e-6 },
            hint: ['Critical damping is the double root: the discriminant is zero.', '臨界減衰は重根の場合、つまり判別式が 0 の場合です。'],
            sol: [[`A double root needs $p^2 - 4q = 0$, so $q = p^2/4 = ${p * p}/4 = ${n(q)}$.`, `重根になるには $p^2 - 4q = 0$ が必要なので、$q = p^2/4 = ${p * p}/4 = ${n(q)}$ です。`],
              [`The double root is $r = -p/2 = ${n(-p / 2)}$. For larger $q$ the roots are complex and the solution oscillates; for smaller $q$ it is overdamped.`, `重根は $r = -p/2 = ${n(-p / 2)}$ です。$q$ がこれより大きいと根は複素数になり解は振動し、小さいと過減衰になります。`]],
            set: { sr: -p / 2, si: 0, F: 0 },
          };
        }
        const q = r.pick([1, 4, 0.25, 2.25, 1.44, 0.64]), p = 2 * Math.sqrt(q);
        return {
          q: [`For which damping $p > 0$ is $y'' + py' + ${n(q)}y = 0$ critically damped?`, `$y'' + py' + ${n(q)}y = 0$ が臨界減衰になる減衰係数 $p > 0$ はいくらですか。`],
          a: { type: 'num', v: p, tol: 1e-6 },
          hint: ['Set the discriminant $p^2 - 4q$ to zero.', '判別式 $p^2 - 4q$ を 0 とおきます。'],
          sol: [[`$p^2 = 4 \\cdot ${n(q)} = ${n(4 * q)}$, so $p = ${n(p)}$.`, `$p^2 = 4 \\cdot ${n(q)} = ${n(4 * q)}$ なので $p = ${n(p)}$ です。`],
            [`Then $r = ${n(-p / 2)}$ is a double root and $y = (c_1 + c_2t)${ex(-p / 2)}$: for this $q$ no other $p$ makes the slowest mode decay faster.`, `このとき $r = ${n(-p / 2)}$ が重根で、$y = (c_1 + c_2t)${ex(-p / 2)}$ です。この $q$ に対して、最も遅い成分がこれより速く減衰する $p$ はほかにありません。`]],
          set: { sr: -p / 2, si: 0, F: 0 },
        };
      }
      const p = r.pick([0.5, 1, 2, 3, 4]), F = r.pick([1, 1.5, 2, 3]);
      return {
        q: [`Find a particular solution of $${terms([[1, "y''"], [p, "y'"]])} = ${n(F)}$.`, `$${terms([[1, "y''"], [p, "y'"]])} = ${n(F)}$ の特殊解を一つ求めてください。`],
        a: { type: 'expr', v: `(${r4(F / p)})*t`, vars: ['t'], lhs: ['$y_p(t) =$', '$y_p(t) =$'], const: true },
        hint: ['A constant $y_p = A$ gives $0$ on the left, because $0$ is a root of $r^2 + pr$. Multiply the trial by $t$.', '定数 $y_p = A$ では左辺が $0$ になります。$0$ が $r^2 + pr$ の根だからです。試す関数に $t$ を掛けます。'],
        sol: [[`The forcing $${n(F)} = ${n(F)}e^{0t}$ has exponent $0$, and $r^2 + ${n(p)}r = r(r + ${n(p)})$ has $0$ as a root, so try $y_p = At$.`, `外力 $${n(F)} = ${n(F)}e^{0t}$ の指数は $0$ で、$r^2 + ${n(p)}r = r(r + ${n(p)})$ は $0$ を根にもつので、$y_p = At$ を試します。`],
          [`$y_p'' + ${n(p)}y_p' = ${n(p)}A = ${n(F)}$, so $A = ${n(F / p, 4)}$ and $y_p = ${n(F / p, 4)}\\,t$ (any constant may be added).`, `$y_p'' + ${n(p)}y_p' = ${n(p)}A = ${n(F)}$ なので $A = ${n(F / p, 4)}$、$y_p = ${n(F / p, 4)}\\,t$ です（定数を加えてもかまいません）。`],
          ['With no restoring term the forcing never balances: the solution drifts at the constant speed $F/p$.', '復元項がないので外力はつり合わず、解は一定の速さ $F/p$ で流れていきます。']],
        set: { ...setR([0, -p]), F, w: 0 },
      };
    },
  ];

  /* ---------------- odes-matrix-exponential ---------------- */
  const TYPES = [['Saddle', '鞍点'], ['Stable node', '安定結節点'], ['Unstable node', '不安定結節点'], ['Stable spiral', '安定渦状点'], ['Unstable spiral', '不安定渦状点'], ['Centre', '中心']];
  const typeOf = (tr, det) => (det < 0 ? 0 : tr * tr - 4 * det > 0 ? (tr < 0 ? 1 : 2) : tr < 0 ? 3 : tr > 0 ? 4 : 5);
  const WHY = (tr, det) => {
    const k = typeOf(tr, det), disc = tr * tr - 4 * det;
    return [[`$\\Delta < 0$: the eigenvalues are real with opposite signs.`, `$\\tau^2 - 4\\Delta = ${n(disc)} > 0$ and $\\Delta > 0$: two real eigenvalues of the same sign as $\\tau = ${n(tr)} < 0$, both negative.`, `$\\tau^2 - 4\\Delta = ${n(disc)} > 0$ and $\\Delta > 0$: two real eigenvalues of the same sign as $\\tau = ${n(tr)} > 0$, both positive.`, `$\\tau^2 - 4\\Delta = ${n(disc)} < 0$: complex eigenvalues with real part $\\tau/2 = ${n(tr / 2)} < 0$.`, `$\\tau^2 - 4\\Delta = ${n(disc)} < 0$: complex eigenvalues with real part $\\tau/2 = ${n(tr / 2)} > 0$.`, `$\\tau = 0$ and $\\Delta > 0$: purely imaginary eigenvalues $\\pm i\\sqrt{${n(det)}}$.`][k],
      [`$\\Delta < 0$ なので、固有値は符号の異なる実数です。`, `$\\tau^2 - 4\\Delta = ${n(disc)} > 0$、$\\Delta > 0$ なので、固有値は $\\tau = ${n(tr)} < 0$ と同じ符号の二つの実数で、どちらも負です。`, `$\\tau^2 - 4\\Delta = ${n(disc)} > 0$、$\\Delta > 0$ なので、固有値は $\\tau = ${n(tr)} > 0$ と同じ符号の二つの実数で、どちらも正です。`, `$\\tau^2 - 4\\Delta = ${n(disc)} < 0$ なので、固有値は実部 $\\tau/2 = ${n(tr / 2)} < 0$ の複素数です。`, `$\\tau^2 - 4\\Delta = ${n(disc)} < 0$ なので、固有値は実部 $\\tau/2 = ${n(tr / 2)} > 0$ の複素数です。`, `$\\tau = 0$、$\\Delta > 0$ なので、固有値は純虚数 $\\pm i\\sqrt{${n(det)}}$ です。`][k]];
  };
  const VS = [[[1, 0], [1, 1]], [[1, 1], [0, 1]], [[1, 0], [-1, 1]], [[1, -1], [0, 1]], [[1, 1], [1, 2]], [[2, 1], [1, 1]], [[1, 0], [2, 1]]];
  // A = V diag(l1, l2) V^{-1} with det V = 1, so A has integer entries
  const fromEig = (V, l1, l2) => { const [[p, q], [r2, s]] = V; return [[p * l1 * s - q * l2 * r2, -p * l1 * q + q * l2 * p], [r2 * l1 * s - s * l2 * r2, -r2 * l1 * q + s * l2 * p]]; };
  const inRange = (A) => A.flat().every((x) => Math.abs(x) <= 3);
  const setA = (A, extra = {}) => (inRange(A) && ['x0', 'y0'].every((k) => !(k in extra) || Math.abs(extra[k]) <= 3) ? { a: A[0][0], b: A[0][1], c: A[1][0], d: A[1][1], ...extra } : undefined);

  Q['odes-matrix-exponential'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = [[r.int(-3, 3), r.nz(-3, 3)], [r.int(-3, 3), r.int(-3, 3)]], tr = A[0][0] + A[1][1], det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
        return {
          q: [`Find the trace $\\tau$ and the determinant $\\Delta$ of $A = ${mat(A)}$.`, `$A = ${mat(A)}$ のトレース $\\tau$ と行列式 $\\Delta$ を求めてください。`],
          a: { type: 'tuple', v: [tr, det], labels: ['$\\tau$', '$\\Delta$'], tol: 1e-9 },
          hint: ['$\\tau = a + d$ and $\\Delta = ad - bc$.', '$\\tau = a + d$、$\\Delta = ad - bc$ です。'],
          sol: [[`$\\tau = ${A[0][0]} + ${paren(A[1][1])} = ${tr}$ and $\\Delta = ${paren(A[0][0])}\\cdot${paren(A[1][1])} - ${paren(A[0][1])}\\cdot${paren(A[1][0])} = ${det}$.`, `$\\tau = ${A[0][0]} + ${paren(A[1][1])} = ${tr}$、$\\Delta = ${paren(A[0][0])}\\cdot${paren(A[1][1])} - ${paren(A[0][1])}\\cdot${paren(A[1][0])} = ${det}$ です。`],
            [`These are the sum and the product of the eigenvalues, the coefficients of $\\lambda^2 - ${paren(tr)}\\lambda + ${paren(det)}$, and they alone decide the type of the origin.`, `これらは固有値の和と積で、$\\lambda^2 - ${paren(tr)}\\lambda + ${paren(det)}$ の係数です。原点の型はこの二つだけで決まります。`]],
          set: setA(A),
        };
      }
      if (form === 1) {
        const pool = [() => [r.int(-3, 3), r.pick([-1, -2, -3])], () => [r.pick([-3, -2.5]), r.pick([1, 1.5])], () => [r.pick([3, 2.5]), r.pick([1, 1.5])], () => [r.pick([-1, -2]), r.pick([2, 3])], () => [r.pick([1, 2]), r.pick([2, 3])], () => [0, r.pick([1, 2, 3])]];
        const [tr, det] = pool[r.int(0, 5)](), k = typeOf(tr, det);
        return {
          q: [`A $2 \\times 2$ system $x' = Ax$ has $\\operatorname{tr}A = ${n(tr)}$ and $\\det A = ${n(det)}$. What is the origin?`, `$2 \\times 2$ の系 $x' = Ax$ で $\\operatorname{tr}A = ${n(tr)}$、$\\det A = ${n(det)}$ です。原点はどの型ですか。`],
          a: { type: 'choice', opts: TYPES, v: k, fixed: true },
          hint: ['The eigenvalues solve $\\lambda^2 - \\tau\\lambda + \\Delta = 0$. Look at the sign of $\\Delta$, then of $\\tau^2 - 4\\Delta$, then of $\\tau$.', '固有値は $\\lambda^2 - \\tau\\lambda + \\Delta = 0$ の解です。$\\Delta$ の符号、次に $\\tau^2 - 4\\Delta$ の符号、最後に $\\tau$ の符号を見ます。'],
          sol: [WHY(tr, det), [`So the origin is a ${TYPES[k][0].toLowerCase()}: on the trace-determinant plane the point $(${n(tr)}, ${n(det)})$ lies in that region.`, `したがって原点は${TYPES[k][1]}です。トレース・行列式平面で点 $(${n(tr)}, ${n(det)})$ はその領域にあります。`]],
          set: { a: 0, b: 1, c: -det, d: tr },
        };
      }
      const l1 = r.nz(-2, 2), l2 = r.nz(-3, 3), u = r.nz(-3, 3), w = r.nz(-3, 3), second = r.chance(0.5);
      return {
        q: [`For $A = ${mat([[l1, 0], [0, l2]])}$ and $x(0) = (${u}, ${w})$, find the ${second ? 'second' : 'first'} component of $x(t) = e^{tA}x(0)$.`, `$A = ${mat([[l1, 0], [0, l2]])}$、$x(0) = (${u}, ${w})$ のとき、$x(t) = e^{tA}x(0)$ の第 ${second ? 2 : 1} 成分を求めてください。`],
        a: { type: 'expr', v: E([[second ? w : u, eA(second ? l2 : l1)]]), vars: ['t'], lhs: [`$x_${second ? 2 : 1}(t) =$`, `$x_${second ? 2 : 1}(t) =$`] },
        hint: ['For a diagonal matrix the series $\\sum t^kA^k/k!$ acts on each diagonal entry separately.', '対角行列では、級数 $\\sum t^kA^k/k!$ は対角成分ごとに別々に働きます。'],
        sol: [[`$e^{tA} = ${mat([[`${ee(l1)}`, 0], [0, `${ee(l2)}`]])}$: the two equations $x_1' = ${l1}x_1$ and $x_2' = ${l2}x_2$ do not interact.`, `$e^{tA} = ${mat([[`${ee(l1)}`, 0], [0, `${ee(l2)}`]])}$ です。二つの方程式 $x_1' = ${l1}x_1$、$x_2' = ${l2}x_2$ は互いに影響しません。`],
          [`So $x_${second ? 2 : 1}(t) = ${second ? w : u}e^{${second ? l2 : l1}t}$.`, `したがって $x_${second ? 2 : 1}(t) = ${second ? w : u}e^{${second ? l2 : l1}t}$ です。`]],
        set: { a: l1, b: 0, c: 0, d: l2, x0: u, y0: w },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      const pickEig = () => { for (let k = 0; k < 40; k++) { const V = r.pick(VS), l1 = r.int(-2, 2), l2 = r.int(-3, 2); if (l1 === l2) continue; const A = fromEig(V, Math.max(l1, l2), Math.min(l1, l2)); if (inRange(A)) return { V, A, l1: Math.max(l1, l2), l2: Math.min(l1, l2) }; } return { V: VS[0], A: fromEig(VS[0], 1, -2), l1: 1, l2: -2 }; };
      const { V, A, l1, l2 } = pickEig(), tr = l1 + l2, det = l1 * l2, v1 = [V[0][0], V[1][0]], v2 = [V[0][1], V[1][1]];
      if (form === 0) {
        return {
          q: [`Find the larger eigenvalue of $A = ${mat(A)}$.`, `$A = ${mat(A)}$ の大きいほうの固有値を求めてください。`],
          a: { type: 'int', v: l1 },
          hint: ['Solve $\\lambda^2 - (\\operatorname{tr}A)\\lambda + \\det A = 0$.', '$\\lambda^2 - (\\operatorname{tr}A)\\lambda + \\det A = 0$ を解きます。'],
          sol: [[`$\\operatorname{tr}A = ${tr}$, $\\det A = ${det}$, so $\\lambda^2 - ${paren(tr)}\\lambda + ${paren(det)} = (\\lambda - ${paren(l1)})(\\lambda - ${paren(l2)})$.`, `$\\operatorname{tr}A = ${tr}$、$\\det A = ${det}$ なので、$\\lambda^2 - ${paren(tr)}\\lambda + ${paren(det)} = (\\lambda - ${paren(l1)})(\\lambda - ${paren(l2)})$ です。`],
            [`The eigenvalues are $${l1}$ and $${l2}$, with eigenvectors $(${v1})$ and $(${v2})$; solutions are $c_1${ee(l1)}(${v1}) + c_2${ee(l2)}(${v2})$.`, `固有値は $${l1}$ と $${l2}$、固有ベクトルは $(${v1})$ と $(${v2})$ で、解は $c_1${ee(l1)}(${v1}) + c_2${ee(l2)}(${v2})$ です。`]],
          set: setA(A),
        };
      }
      if (form === 1) {
        const s = r.nz(-2, 2), useFirst = r.chance(0.5), vv = useFirst ? v1 : v2, lam = useFirst ? l1 : l2, x0 = [s * vv[0], s * vv[1]];
        return {
          q: [`For $A = ${mat(A)}$ and $x(0) = (${x0})$, find $x_2(t)$, the second component of the solution of $x' = Ax$.`, `$A = ${mat(A)}$、$x(0) = (${x0})$ のとき、$x' = Ax$ の解の第 2 成分 $x_2(t)$ を求めてください。`],
          a: { type: 'expr', v: E([[x0[1], eA(lam)]]), vars: ['t'], lhs: ['$x_2(t) =$', '$x_2(t) =$'] },
          hint: ['Check whether $x(0)$ is an eigenvector: compute $Ax(0)$.', '$x(0)$ が固有ベクトルかどうかを確かめます。$Ax(0)$ を計算してください。'],
          sol: [[`$Ax(0) = (${[A[0][0] * x0[0] + A[0][1] * x0[1], A[1][0] * x0[0] + A[1][1] * x0[1]]}) = ${lam}\\cdot(${x0})$, so $x(0)$ is an eigenvector with eigenvalue $${lam}$.`, `$Ax(0) = (${[A[0][0] * x0[0] + A[0][1] * x0[1], A[1][0] * x0[0] + A[1][1] * x0[1]]}) = ${lam}\\cdot(${x0})$ なので、$x(0)$ は固有値 $${lam}$ の固有ベクトルです。`],
            [`Then $e^{tA}x(0) = ${ee(lam)}x(0)$: the solution stays on the eigenvector line. So $x_2(t) = ${x0[1]}${ex(lam)}$.`, `すると $e^{tA}x(0) = ${ee(lam)}x(0)$ で、解は固有ベクトルの直線上にとどまります。したがって $x_2(t) = ${x0[1]}${ex(lam)}$ です。`]],
          set: setA(A, { x0: x0[0], y0: x0[1] }),
        };
      }
      if (form === 2) {
        const tt = r.pick([0.5, 1, 1.5, 2]), val = Math.exp(tr * tt), tA = tt === 1 ? 'A' : `${n(tt)}A`;
        return {
          q: [`For $A = ${mat(A)}$, compute $\\det e^{${tA}}$. Three decimals.`, `$A = ${mat(A)}$ のとき、$\\det e^{${tA}}$ を計算してください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: val, rel: 0.002 },
          hint: ['You do not need $e^{tA}$ itself: $\\det e^{tA} = e^{t\\operatorname{tr}A}$.', '$e^{tA}$ そのものは必要ありません。$\\det e^{tA} = e^{t\\operatorname{tr}A}$ です。'],
          sol: [[`The eigenvalues of $e^{tA}$ are $e^{t\\lambda_1}, e^{t\\lambda_2}$, so $\\det e^{tA} = e^{t(\\lambda_1 + \\lambda_2)} = e^{t\\operatorname{tr}A}$.`, `$e^{tA}$ の固有値は $e^{t\\lambda_1}, e^{t\\lambda_2}$ なので、$\\det e^{tA} = e^{t(\\lambda_1 + \\lambda_2)} = e^{t\\operatorname{tr}A}$ です。`],
            [`$\\operatorname{tr}A = ${tr}$, so $\\det e^{${tA}} = e^{${n(tr * tt)}} = ${n(val, 4)}$: the flow scales every area by this factor.`, `$\\operatorname{tr}A = ${tr}$ なので $\\det e^{${tA}} = e^{${n(tr * tt)}} = ${n(val, 4)}$ です。流れはどの面積もこの倍率で拡大縮小します。`]],
          set: setA(A, { t: tt }),
        };
      }
      const al = r.nz(-2, 2), be = r.nz(-2, 2), x0 = [al * v1[0] + be * v2[0], al * v1[1] + be * v2[1]];
      return {
        q: [`$A = ${mat(A)}$ has eigenvalues $${l1}$, $${l2}$ with eigenvectors $(${v1})$, $(${v2})$. Find $x_1(t)$ for the solution of $x' = Ax$ with $x(0) = (${x0})$.`, `$A = ${mat(A)}$ の固有値は $${l1}$、$${l2}$、固有ベクトルは $(${v1})$、$(${v2})$ です。$x(0) = (${x0})$ となる $x' = Ax$ の解の $x_1(t)$ を求めてください。`],
        a: { type: 'expr', v: E([[al * v1[0], eA(l1)], [be * v2[0], eA(l2)]]), vars: ['t'], lhs: ['$x_1(t) =$', '$x_1(t) =$'] },
        hint: ['Write $x(0) = c_1v_1 + c_2v_2$; then $x(t) = c_1e^{\\lambda_1t}v_1 + c_2e^{\\lambda_2t}v_2$.', '$x(0) = c_1v_1 + c_2v_2$ と書けば、$x(t) = c_1e^{\\lambda_1t}v_1 + c_2e^{\\lambda_2t}v_2$ です。'],
        sol: [[`Solving $c_1(${v1}) + c_2(${v2}) = (${x0})$ gives $c_1 = ${al}$, $c_2 = ${be}$.`, `$c_1(${v1}) + c_2(${v2}) = (${x0})$ を解くと $c_1 = ${al}$、$c_2 = ${be}$ です。`],
          [`Each eigenvector component evolves by its own exponential, so $x(t) = ${al}${ee(l1)}(${v1}) + ${paren(be)}${ee(l2)}(${v2})$.`, `固有ベクトルの成分はそれぞれ自分の指数関数で変化するので、$x(t) = ${al}${ee(l1)}(${v1}) + ${paren(be)}${ee(l2)}(${v2})$ です。`],
          [`The first component is $x_1(t) = ${terms([[al * v1[0], ex(l1)], [be * v2[0], ex(l2)]])}$.`, `第 1 成分は $x_1(t) = ${terms([[al * v1[0], ex(l1)], [be * v2[0], ex(l2)]])}$ です。`]],
        set: setA(A, { x0: x0[0], y0: x0[1] }),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const lam = r.pick([-2, -1, -0.5, 0.5, 1]), u = r.nz(-2, 2), w = r.nz(-2, 2);
        return {
          q: [`Find $x_1(t)$ for $x' = ${mat([[n(lam), 1], [0, n(lam)]])}x$ with $x(0) = (${u}, ${w})$.`, `$x' = ${mat([[n(lam), 1], [0, n(lam)]])}x$、$x(0) = (${u}, ${w})$ の解の $x_1(t)$ を求めてください。`],
          a: { type: 'expr', v: `(${E([[u, ''], [w, 't']])})*${eA(lam)}`, vars: ['t'], lhs: ['$x_1(t) =$', '$x_1(t) =$'] },
          hint: ['Write $A = \\lambda I + N$ with $N^2 = 0$. Since $\\lambda I$ and $N$ commute, $e^{tA} = e^{\\lambda t}(I + tN)$.', '$A = \\lambda I + N$（$N^2 = 0$）と書きます。$\\lambda I$ と $N$ は可換なので $e^{tA} = e^{\\lambda t}(I + tN)$ です。'],
          sol: [[`$A = ${n(lam)}I + N$ with $N = ${mat([[0, 1], [0, 0]])}$, $N^2 = 0$, so the series for $e^{tN}$ stops: $e^{tN} = I + tN$.`, `$A = ${n(lam)}I + N$、$N = ${mat([[0, 1], [0, 0]])}$ で $N^2 = 0$ なので、$e^{tN}$ の級数は途中で終わり、$e^{tN} = I + tN$ です。`],
            [`$e^{tA} = ${ee(lam)}${mat([[1, 't'], [0, 1]])}$, so $x_1(t) = ${ee(lam)}(${u} + ${paren(w)}t)$.`, `$e^{tA} = ${ee(lam)}${mat([[1, 't'], [0, 1]])}$ なので、$x_1(t) = ${ee(lam)}(${u} + ${paren(w)}t)$ です。`],
            ['The factor $t$ is the sign of a repeated eigenvalue with a single eigenvector, the same $te^{rt}$ as a double root in one equation.', 'この $t$ の因子は、固有ベクトルが一つしかない重複固有値の印で、一つの方程式の重根から出る $te^{rt}$ と同じものです。']],
          set: { a: lam, b: 1, c: 0, d: lam, x0: u, y0: w },
        };
      }
      if (form === 1) {
        const al = r.pick([-1, -0.5, 0, 0.5]), be = r.pick([1, 2, 3]), u = r.nz(-2, 2), w = r.int(-2, 2);
        return {
          q: [`Find $x_1(t)$ for $x' = ${mat([[n(al), -be], [be, n(al)]])}x$ with $x(0) = (${u}, ${w})$.`, `$x' = ${mat([[n(al), -be], [be, n(al)]])}x$、$x(0) = (${u}, ${w})$ の解の $x_1(t)$ を求めてください。`],
          a: { type: 'expr', v: `${eA(al)}*(${E([[u, `cos(${be}*t)`], [-w, `sin(${be}*t)`]])})`, vars: ['t'], lhs: ['$x_1(t) =$', '$x_1(t) =$'] },
          hint: ['Write $z = x_1 + ix_2$. The system becomes $z\' = (\\alpha + i\\beta)z$.', '$z = x_1 + ix_2$ とおくと、系は $z\' = (\\alpha + i\\beta)z$ になります。'],
          sol: [[`With $z = x_1 + ix_2$: $z' = (${n(al)} + ${be}i)z$, so $z(t) = e^{(${n(al)} + ${be}i)t}(${u} + ${paren(w)}i)$.`, `$z = x_1 + ix_2$ とおくと $z' = (${n(al)} + ${be}i)z$ なので、$z(t) = e^{(${n(al)} + ${be}i)t}(${u} + ${paren(w)}i)$ です。`],
            [`Multiplying out, $e^{tA} = ${ee(al)}${mat([[`\\cos ${be}t`, `-\\sin ${be}t`], [`\\sin ${be}t`, `\\cos ${be}t`]])}$: a rotation by $${be}t$ times a scaling.`, `展開すると $e^{tA} = ${ee(al)}${mat([[`\\cos ${be}t`, `-\\sin ${be}t`], [`\\sin ${be}t`, `\\cos ${be}t`]])}$ で、角 $${be}t$ の回転と拡大縮小の積です。`],
            [`So $x_1(t) = ${ex(al)}\\left(${terms([[u, `\\cos ${be}t`], [-w, `\\sin ${be}t`]])}\\right)$.`, `したがって $x_1(t) = ${ex(al)}\\left(${terms([[u, `\\cos ${be}t`], [-w, `\\sin ${be}t`]])}\\right)$ です。`]],
          set: { a: al, b: -be, c: be, d: al, x0: u, y0: w },
        };
      }
      if (form === 2) {
        const p = r.int(-3, 3), q = r.pick([-2, -1, 1, 2, 3]), tr = -p, det = q, k = typeOf(tr, det);
        return {
          q: [`Write $${eq(p, q)}$ as a system for $x = (y, y')$. What kind of equilibrium is the origin?`, `$${eq(p, q)}$ を $x = (y, y')$ についての系に書き直します。原点はどの型の平衡点ですか。`],
          a: { type: 'choice', opts: TYPES, v: k, fixed: true },
          hint: ['$x\' = Ax$ with $A = \\begin{pmatrix}0 & 1\\\\ -q & -p\\end{pmatrix}$. Read off its trace and determinant.', '$A = \\begin{pmatrix}0 & 1\\\\ -q & -p\\end{pmatrix}$ として $x\' = Ax$ です。トレースと行列式を読み取ります。'],
          sol: [[`$A = ${mat([[0, 1], [-q, -p]])}$, so $\\tau = ${n(tr)}$ and $\\Delta = ${n(det)}$; its eigenvalues are the roots of $${chp(p, q)}$.`, `$A = ${mat([[0, 1], [-q, -p]])}$ なので、$\\tau = ${n(tr)}$、$\\Delta = ${n(det)}$ で、固有値は $${chp(p, q)}$ の根です。`],
            WHY(tr, det),
            [`So the origin is a ${TYPES[k][0].toLowerCase()}, the same answer the characteristic roots of the single equation give.`, `したがって原点は${TYPES[k][1]}で、一つの方程式の特性根から得られる答えと同じです。`]],
          set: { a: 0, b: 1, c: -q, d: tr },
        };
      }
      const a = r.int(-2, 2), b = r.nz(-3, 3);
      let c = r.nz(-3, 3); if (-a * a - b * c <= 0) c = -Math.sign(b) * r.int(Math.ceil((a * a + 1) / Math.abs(b)), 3 + Math.ceil((a * a + 1) / Math.abs(b)));
      const det = -a * a - b * c, per = 2 * Math.PI / Math.sqrt(det);
      return {
        q: [`Every solution of $x' = ${mat([[a, b], [c, -a]])}x$ is periodic. Find the period. Three decimals.`, `$x' = ${mat([[a, b], [c, -a]])}x$ の解はどれも周期的です。周期を求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: per, tol: 0.0015, show: Number.isInteger(Math.sqrt(det)) ? (det === 1 ? '2\\pi' : det === 4 ? '\\pi' : `\\frac{2\\pi}{${Math.sqrt(det)}}`) : `\\frac{2\\pi}{\\sqrt{${det}}}` },
        hint: ['The trace is $0$, so the eigenvalues are $\\pm i\\beta$ with $\\beta^2 = \\det A$.', 'トレースが $0$ なので、固有値は $\\pm i\\beta$ で、$\\beta^2 = \\det A$ です。'],
        sol: [[`$\\tau = 0$ and $\\Delta = ${paren(a)}\\cdot${paren(-a)} - ${paren(b)}\\cdot${paren(c)} = ${det} > 0$, so the eigenvalues are $\\pm i\\sqrt{${det}}$: a centre.`, `$\\tau = 0$、$\\Delta = ${paren(a)}\\cdot${paren(-a)} - ${paren(b)}\\cdot${paren(c)} = ${det} > 0$ なので、固有値は $\\pm i\\sqrt{${det}}$ で、原点は中心です。`],
          [`$e^{tA} = \\cos\\beta t\\,I + \\frac{\\sin\\beta t}{\\beta}A$ with $\\beta = \\sqrt{${det}}$ returns to $I$ first at $t = 2\\pi/\\beta = ${n(per, 4)}$.`, `$\\beta = \\sqrt{${det}}$ として $e^{tA} = \\cos\\beta t\\,I + \\frac{\\sin\\beta t}{\\beta}A$ は、$t = 2\\pi/\\beta = ${n(per, 4)}$ で初めて $I$ に戻ります。`]],
        set: inRange([[a, b], [c, -a]]) ? { a, b, c, d: -a } : undefined,
      };
    },
  ];

  /* ---------------- odes-laplace ---------------- */
  const REAL3 = [[-1, -2], [-1, -3], [-0.5, -2], [-0.5, -3], [-0.5, -1], [-1.5, -2], [-1, -1.5]];
  const CPLX3 = [[-1, 1], [-1, 2], [-1, 3], [-2, 1], [-2, 2], [-0.5, 1.5], [-0.5, 0.5], [-1.5, 0.5], [-1.5, 1.5], [-0.5, 2.5], [-1.5, 2.5]];
  const lin = (r) => `(s ${r < 0 ? '+' : '-'} ${n(Math.abs(r))})`;
  // step response h and impulse response g of s^2 + p s + q, from the roots
  const resp = (kind, R) => {
    if (kind === 'real') { const [r1, r2] = R, d = r1 - r2, q = r1 * r2; return { q, g: (t) => (Math.exp(r1 * t) - Math.exp(r2 * t)) / d, h: (t) => 1 / q + Math.exp(r1 * t) / (r1 * d) - Math.exp(r2 * t) / (r2 * d) }; }
    const [a, b] = R, q = a * a + b * b; return { q, g: (t) => Math.exp(a * t) * Math.sin(b * t) / b, h: (t) => (1 - Math.exp(a * t) * (Math.cos(b * t) - a / b * Math.sin(b * t))) / q };
  };
  Q['odes-laplace'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([1, 2, 3, 4, 0.5, 1.5]), c = r.pick([0.5, 1, 2, 3, 1.5]);
        return {
          q: [`Find the Laplace transform of $f(t) = ${n(K)}\\,u(t - ${n(c)})$, a step of height $${n(K)}$ switched on at $t = ${n(c)}$.`, `$t = ${n(c)}$ で高さ $${n(K)}$ に立ち上がるステップ $f(t) = ${n(K)}\\,u(t - ${n(c)})$ のラプラス変換を求めてください。`],
          a: { type: 'expr', v: `(${K})*exp(-(${c})*s)/s`, vars: ['s'], lhs: ['$F(s) =$', '$F(s) =$'] },
          hint: ['Integrate $e^{-st}$ from $t = c$ to $\\infty$.', '$e^{-st}$ を $t = c$ から $\\infty$ まで積分します。'],
          sol: [[`$F(s) = \\int_{${n(c)}}^\\infty ${n(K)}e^{-st}\\,dt = ${n(K)}\\left[-\\frac{e^{-st}}{s}\\right]_{${n(c)}}^\\infty = \\frac{${n(K)}e^{-${n(c)}s}}{s}$ for $s > 0$.`, `$s > 0$ で $F(s) = \\int_{${n(c)}}^\\infty ${n(K)}e^{-st}\\,dt = ${n(K)}\\left[-\\frac{e^{-st}}{s}\\right]_{${n(c)}}^\\infty = \\frac{${n(K)}e^{-${n(c)}s}}{s}$ です。`],
            ['The factor $e^{-cs}$ is the transform of a delay by $c$; the $1/s$ is the step itself, and it is the pole at $s = 0$.', '因子 $e^{-cs}$ は $c$ だけの遅れの変換で、$1/s$ がステップそのもの、つまり $s = 0$ の極です。']],
          set: { kind: 0, K, c },
        };
      }
      if (form === 1) {
        const which = r.int(0, 3), a = r.pick([-1, -2, -3, -0.5]), b = r.pick([1, 2, 3]), k = r.pick([2, 3]);
        const F = [[`${ee(a)}`, `1/(s - (${a}))`, `\\frac{1}{s ${a < 0 ? '+' : '-'} ${n(Math.abs(a))}}`, `\\int_0^\\infty e^{-(s ${a < 0 ? '+' : '-'} ${n(Math.abs(a))})t}dt`],
          [`\\sin ${b}t`, `${b}/(s^2 + ${b * b})`, `\\frac{${b}}{s^2 + ${b * b}}`, `\\operatorname{Im}\\frac{1}{s - ${b}i}`],
          [`\\cos ${b}t`, `s/(s^2 + ${b * b})`, `\\frac{s}{s^2 + ${b * b}}`, `\\operatorname{Re}\\frac{1}{s - ${b}i}`],
          [`t^{${k}}`, `${k === 2 ? 2 : 6}/s^${k + 1}`, `\\frac{${k === 2 ? 2 : 6}}{s^{${k + 1}}}`, `\\frac{${k}!}{s^{${k + 1}}}`]][which];
        return {
          q: [`Find the Laplace transform of $f(t) = ${F[0]}$.`, `$f(t) = ${F[0]}$ のラプラス変換を求めてください。`],
          a: { type: 'expr', v: F[1], vars: ['s'], lhs: ['$F(s) =$', '$F(s) =$'] },
          hint: ['$\\mathcal L\\{e^{at}\\} = 1/(s - a)$; sines and cosines are the imaginary and real parts of $e^{i\\omega t}$, and $\\mathcal L\\{t^k\\} = k!/s^{k+1}$.', '$\\mathcal L\\{e^{at}\\} = 1/(s - a)$ です。正弦と余弦は $e^{i\\omega t}$ の虚部と実部で、$\\mathcal L\\{t^k\\} = k!/s^{k+1}$ です。'],
          sol: [[`$F(s) = ${F[3]}$.`, `$F(s) = ${F[3]}$ です。`],
            [`So $F(s) = ${F[2]}$. ${which === 0 ? `Its pole at $s = ${n(a)}$ is the exponent of $f$.` : which === 3 ? `The pole of order ${k + 1} at $0$ is what a power of $t$ looks like.` : `Its poles $\\pm ${b}i$ are the exponents of $e^{\\pm ${b}it}$.`}`, `したがって $F(s) = ${F[2]}$ です。${which === 0 ? `極 $s = ${n(a)}$ は $f$ の指数です。` : which === 3 ? `$0$ にある ${k + 1} 位の極が、$t$ のべきの姿です。` : `極 $\\pm ${b}i$ は $e^{\\pm ${b}it}$ の指数です。`}`]],
        };
      }
      const cplx = r.chance(0.6);
      if (cplx) {
        const [a, b] = r.pick(CPLX3), p = -2 * a, q = a * a + b * b;
        return {
          q: [`What is the real part of the poles of $Y(s) = \\dfrac{1}{${chp(p, q, 's')}}$?`, `$Y(s) = \\dfrac{1}{${chp(p, q, 's')}}$ の極の実部はいくらですか。`],
          a: { type: 'num', v: a, tol: 1e-6 },
          hint: ['The poles are the zeros of the denominator.', '極は分母の零点です。'],
          sol: [[`$s = \\frac{-${paren(p)} \\pm \\sqrt{${n(p * p - 4 * q)}}}{2} = ${n(a)} \\pm ${n(b)}i$.`, `$s = \\frac{-${paren(p)} \\pm \\sqrt{${n(p * p - 4 * q)}}}{2} = ${n(a)} \\pm ${n(b)}i$ です。`],
            [`The real part $${n(a)}$ is the decay rate of the inverse transform $${ee(a)}\\sin(${n(b)}t)/${n(b)}$.`, `実部 $${n(a)}$ は逆変換 $${ee(a)}\\sin(${n(b)}t)/${n(b)}$ の減衰率です。`]],
          set: { kind: 1, p, q },
        };
      }
      const [r1, r2] = r.pick(REAL3), p = -(r1 + r2), q = r1 * r2;
      return {
        q: [`$Y(s) = \\dfrac{1}{${chp(p, q, 's')}}$ has two real poles. Which is closer to $0$?`, `$Y(s) = \\dfrac{1}{${chp(p, q, 's')}}$ には実数の極が二つあります。$0$ に近いほうはどれですか。`],
        a: { type: 'num', v: r1, tol: 1e-6 },
        hint: ['Factor the denominator.', '分母を因数分解します。'],
        sol: [[`$${chp(p, q, 's')} = ${lin(r1)}${lin(r2)}$, so the poles are $${n(r1)}$ and $${n(r2)}$.`, `$${chp(p, q, 's')} = ${lin(r1)}${lin(r2)}$ なので、極は $${n(r1)}$ と $${n(r2)}$ です。`],
          [`The pole at $${n(r1)}$ gives the slowest term $${ee(r1)}$, which dominates for large $t$.`, `極 $${n(r1)}$ は最も遅い項 $${ee(r1)}$ を与え、$t$ が大きいところではこれが支配的です。`]],
        set: { kind: 1, p, q },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [r1, r2] = r.pick(REAL3), p = -(r1 + r2), q = r1 * r2, d = r1 - r2, K = r.pick([1, 2, 3, 4, 6]);
        const A0 = K / q, A1 = K / (r1 * d), A2 = -K / (r2 * d);
        return {
          q: [`Solve $${eq(p, q, n(K))}$ for $t > 0$ with $y(0) = y'(0) = 0$.`, `$t > 0$ で $${eq(p, q, n(K))}$ を $y(0) = y'(0) = 0$ のもとで解いてください。`],
          a: { type: 'expr', v: E([[r4(A0), ''], [r4(A1), eA(r1)], [r4(A2), eA(r2)]]), vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
          hint: ['Transform: $Y(s) = K/(s(s - r_1)(s - r_2))$. Split into partial fractions and invert term by term.', '変換すると $Y(s) = K/(s(s - r_1)(s - r_2))$ です。部分分数に分けて項ごとに逆変換します。'],
          sol: [[`With zero initial values, $(s^2 + ${n(p)}s + ${n(q)})Y = \\frac{${K}}{s}$, so $Y = \\frac{${K}}{s${lin(r1)}${lin(r2)}}$.`, `初期値が 0 なので $(s^2 + ${n(p)}s + ${n(q)})Y = \\frac{${K}}{s}$、$Y = \\frac{${K}}{s${lin(r1)}${lin(r2)}}$ です。`],
            [`Residues: at $0$, $\\frac{${K}}{${n(q)}} = ${n(A0, 4)}$; at $${n(r1)}$, $\\frac{${K}}{${n(r1)}\\cdot${n(d)}} = ${n(A1, 4)}$; at $${n(r2)}$, $${n(A2, 4)}$.`, `留数は、$0$ で $\\frac{${K}}{${n(q)}} = ${n(A0, 4)}$、$${n(r1)}$ で $\\frac{${K}}{${n(r1)}\\cdot${n(d)}} = ${n(A1, 4)}$、$${n(r2)}$ で $${n(A2, 4)}$ です。`],
            [`So $y = ${terms([[A0, ''], [A1, ex(r1)], [A2, ex(r2)]])}$: the pole at $0$ is the level $K/q$ that the response settles to.`, `したがって $y = ${terms([[A0, ''], [A1, ex(r1)], [A2, ex(r2)]])}$ です。$0$ の極が、応答が落ち着く高さ $K/q$ です。`]],
          set: { kind: 0, p, q, K, c: 0, y0: 0, v0: 0 },
        };
      }
      if (form === 1) {
        const cp = r.chance(0.5), RR = cp ? r.pick(CPLX3) : r.pick(REAL3), p = cp ? -2 * RR[0] : -(RR[0] + RR[1]), q = cp ? RR[0] ** 2 + RR[1] ** 2 : RR[0] * RR[1];
        const K = r.pick([1, 2, 3, 4, 5, 6, -2, -3]), c = r.pick([0, 1, 2]), y0 = r.int(-2, 2), v0 = r.int(-3, 3);
        return {
          q: [`$${eq(p, q, (c ? `${n(K)}\\,u(t - ${c})` : `${n(K)}\\,u(t)`))}$ with $y(0) = ${y0}$, $y'(0) = ${v0}$. What value does $y(t)$ approach as $t \\to \\infty$? Four decimals.`, `$${eq(p, q, (c ? `${n(K)}\\,u(t - ${c})` : `${n(K)}\\,u(t)`))}$、$y(0) = ${y0}$、$y'(0) = ${v0}$ のとき、$t \\to \\infty$ で $y(t)$ はどんな値に近づきますか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: K / q, tol: 6e-5 },
          hint: ['Final value theorem: if every pole of $sY(s)$ is in the left half-plane, $\\lim y(t) = \\lim_{s\\to0} sY(s)$.', '最終値定理：$sY(s)$ の極がすべて左半平面にあれば $\\lim y(t) = \\lim_{s\\to0} sY(s)$ です。'],
          sol: [[`$Y(s) = \\frac{${y0}s + ${n(p * y0 + v0)}}{${chp(p, q, 's')}} + \\frac{${n(K)}${c ? `e^{-${c}s}` : ''}}{s(${chp(p, q, 's')})}$, and the roots of $${chp(p, q, 's')}$ have negative real parts.`, `$Y(s) = \\frac{${y0}s + ${n(p * y0 + v0)}}{${chp(p, q, 's')}} + \\frac{${n(K)}${c ? `e^{-${c}s}` : ''}}{s(${chp(p, q, 's')})}$ で、$${chp(p, q, 's')}$ の根の実部は負です。`],
            [`$sY(s) \\to 0 + \\frac{${n(K)}}{${n(q)}}$ as $s \\to 0$, so $y \\to ${n(K / q, 4)}$.`, `$s \\to 0$ で $sY(s) \\to 0 + \\frac{${n(K)}}{${n(q)}}$ なので、$y \\to ${n(K / q, 4)}$ です。`],
            ['The initial values and the delay change only the transient: the level is set by the pole at $s = 0$.', '初期値と遅れが変えるのは過渡的な部分だけで、最終的な高さは $s = 0$ の極で決まります。']],
          set: { kind: 0, p, q, K, c, y0, v0 },
        };
      }
      const [a, b] = r.pick(CPLX3), p = -2 * a, q = a * a + b * b, K = r.pick([1, 2, 3, 4, 0.5, 1.5]);
      return {
        q: [`Find the solution of $${eq(p, q, `${n(K)}\\,\\delta(t)`)}$ with the system at rest before $t = 0$, for $t > 0$.`, `$t = 0$ より前に静止していた系について、$${eq(p, q, `${n(K)}\\,\\delta(t)`)}$ の $t > 0$ での解を求めてください。`],
        a: { type: 'expr', v: `(${r4(K / b)})*${eA(a)}*sin(${b}*t)`, vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
        hint: ['$\\mathcal L\\{\\delta\\} = 1$, so $Y = K/(s^2 + ps + q)$. Complete the square in the denominator.', '$\\mathcal L\\{\\delta\\} = 1$ なので $Y = K/(s^2 + ps + q)$ です。分母を平方完成します。'],
        sol: [[`$Y(s) = \\frac{${n(K)}}{${chp(p, q, 's')}} = \\frac{${n(K)}}{(s ${a < 0 ? '+' : '-'} ${n(Math.abs(a))})^2 + ${n(b * b)}}$.`, `$Y(s) = \\frac{${n(K)}}{${chp(p, q, 's')}} = \\frac{${n(K)}}{(s ${a < 0 ? '+' : '-'} ${n(Math.abs(a))})^2 + ${n(b * b)}}$ です。`],
          [`$\\frac{${n(b)}}{(s - \\alpha)^2 + ${n(b * b)}}$ is the transform of $e^{\\alpha t}\\sin ${n(b)}t$, a shift in $s$ being multiplication by $e^{\\alpha t}$.`, `$\\frac{${n(b)}}{(s - \\alpha)^2 + ${n(b * b)}}$ は $e^{\\alpha t}\\sin ${n(b)}t$ の変換です。$s$ の平行移動は $e^{\\alpha t}$ を掛けることにあたります。`],
          [`So $y = \\frac{${n(K)}}{${n(b)}}${ee(a)}\\sin ${n(b)}t$: ${n(K)} times the impulse response $g$. It starts at $0$ with slope $${n(K)}$.`, `したがって $y = \\frac{${n(K)}}{${n(b)}}${ee(a)}\\sin ${n(b)}t$ で、インパルス応答 $g$ の ${n(K)} 倍です。$0$ から傾き $${n(K)}$ で始まります。`]],
        set: { kind: 1, p, q, K, c: 0, y0: 0, v0: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0 || form === 2) {
        const cp = r.chance(0.5), RR = cp ? r.pick(CPLX3) : r.pick(REAL3), Rs = resp(cp ? 'cplx' : 'real', RR), p = cp ? -2 * RR[0] : -(RR[0] + RR[1]), q = Rs.q;
        const K = r.pick([2, 3, 4, 5, 6]), c = r.pick([0.5, 1, 1.5, 2]), pulse = form === 2, t1 = c + (pulse ? r.pick([1.5, 2, 2.5, 3]) : r.pick([0.5, 1, 1.5, 2, 3]));
        const val = pulse ? K * (Rs.h(t1 - c) - Rs.h(t1 - c - 1)) : K * Rs.h(t1 - c);
        const hTeX = cp ? `\\frac{1}{${n(q)}}\\left(1 - e^{${n(RR[0])}t}\\left(\\cos ${n(RR[1])}t ${-RR[0] / RR[1] < 0 ? '-' : '+'} ${n(Math.abs(RR[0] / RR[1]), 4)}\\sin ${n(RR[1])}t\\right)\\right)` : terms([[1 / q, ''], [1 / (RR[0] * (RR[0] - RR[1])), ex(RR[0])], [-1 / (RR[1] * (RR[0] - RR[1])), ex(RR[1])]]);
        const fTeX = pulse ? `${K}\\bigl[u(t - ${n(c)}) - u(t - ${n(c + 1)})\\bigr]` : `${K}\\,u(t - ${n(c)})`;
        return {
          q: [`The system $${eq(p, q, fTeX)}$ starts at rest. Find $y(${n(t1)})$. Three decimals.`, `系 $${eq(p, q, fTeX)}$ は静止状態から始まります。$y(${n(t1)})$ を求めてください。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: val, tol: 0.0015 },
          hint: [pulse ? 'A pulse is a step up minus a delayed step. With the unit step response $h$, $y(t) = K[h(t - c) - h(t - c - 1)]$ for $t > c + 1$.' : 'With the unit step response $h(t) = \\mathcal L^{-1}\\{1/(s(s^2 + ps + q))\\}$, the factor $e^{-cs}$ gives $y(t) = K\\,h(t - c)$ for $t > c$.',
            pulse ? 'パルスは上向きのステップから遅れたステップを引いたものです。単位ステップ応答を $h$ とすると、$t > c + 1$ で $y(t) = K[h(t - c) - h(t - c - 1)]$ です。' : '単位ステップ応答を $h(t) = \\mathcal L^{-1}\\{1/(s(s^2 + ps + q))\\}$ とすると、因子 $e^{-cs}$ によって $t > c$ で $y(t) = K\\,h(t - c)$ です。'],
          sol: [[`Partial fractions of $\\frac{1}{s(${chp(p, q, 's')})}$ give $h(t) = ${hTeX}$.`, `$\\frac{1}{s(${chp(p, q, 's')})}$ を部分分数に分けると $h(t) = ${hTeX}$ です。`],
            pulse ? [`$y(${n(t1)}) = ${K}\\bigl[h(${n(t1 - c)}) - h(${n(t1 - c - 1)})\\bigr] = ${K}(${n(Rs.h(t1 - c), 4)} - ${n(Rs.h(t1 - c - 1), 4)})$.`, `$y(${n(t1)}) = ${K}\\bigl[h(${n(t1 - c)}) - h(${n(t1 - c - 1)})\\bigr] = ${K}(${n(Rs.h(t1 - c), 4)} - ${n(Rs.h(t1 - c - 1), 4)})$ です。`]
              : [`$y(${n(t1)}) = ${K}\\,h(${n(t1 - c)}) = ${K}\\cdot${n(Rs.h(t1 - c), 4)}$.`, `$y(${n(t1)}) = ${K}\\,h(${n(t1 - c)}) = ${K}\\cdot${n(Rs.h(t1 - c), 4)}$ です。`],
            [`So $y(${n(t1)}) = ${n(val, 3)}$. ${pulse ? 'After the pulse ends the two step responses cancel in the long run, and $y$ returns to $0$.' : `It is on its way to the final value $K/q = ${n(K / q, 3)}$.`}`, `したがって $y(${n(t1)}) = ${n(val, 3)}$ です。${pulse ? 'パルスが終わると二つのステップ応答はやがて打ち消し合い、$y$ は $0$ に戻ります。' : `最終値 $K/q = ${n(K / q, 3)}$ に向かう途中です。`}`]],
          set: { kind: pulse ? 2 : 0, p, q, K, c, y0: 0, v0: 0 },
        };
      }
      if (form === 1) {
        const [a, b] = r.pick(CPLX3), p = -2 * a, q = a * a + b * b, K = r.pick([1, 2, 3, -1, -2]), y0 = r.nz(-2, 2), v0 = r.int(-2, 2), c2 = (v0 + K - a * y0) / b;
        return {
          q: [`Solve $${eq(p, q, `${n(K)}\\,\\delta(t)`)}$ with $y(0^-) = ${y0}$, $y'(0^-) = ${v0}$, for $t > 0$.`, `$y(0^-) = ${y0}$、$y'(0^-) = ${v0}$ のもとで $${eq(p, q, `${n(K)}\\,\\delta(t)`)}$ を $t > 0$ で解いてください。`],
          a: { type: 'expr', v: `${eA(a)}*(${E([[y0, `cos(${b}*t)`], [r4(c2), `sin(${b}*t)`]])})`, vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
          hint: ['Transform with the initial values: the impulse adds $K$ to the numerator exactly where $y\'(0)$ sits. It is a kick that changes the velocity.', '初期値をこめて変換すると、インパルスは分子のちょうど $y\'(0)$ の位置に $K$ を加えます。速度を変える一撃です。'],
          sol: [[`$Y(s) = \\frac{${y0}s + ${n(p * y0 + v0)} + ${paren(K)}}{${chp(p, q, 's')}}$, the transform of the free motion with $y(0) = ${y0}$ and $y'(0) = ${v0} + ${paren(K)} = ${v0 + K}$.`, `$Y(s) = \\frac{${y0}s + ${n(p * y0 + v0)} + ${paren(K)}}{${chp(p, q, 's')}}$ で、これは $y(0) = ${y0}$、$y'(0) = ${v0} + ${paren(K)} = ${v0 + K}$ の自由運動の変換です。`],
            [`Roots $${n(a)} \\pm ${n(b)}i$: $y = ${ee(a)}(c_1\\cos ${n(b)}t + c_2\\sin ${n(b)}t)$ with $c_1 = ${y0}$, $c_2 = \\frac{${v0 + K} - ${paren(a)}\\cdot${paren(y0)}}{${n(b)}} = ${n(c2, 4)}$.`, `根は $${n(a)} \\pm ${n(b)}i$ で、$y = ${ee(a)}(c_1\\cos ${n(b)}t + c_2\\sin ${n(b)}t)$、$c_1 = ${y0}$、$c_2 = \\frac{${v0 + K} - ${paren(a)}\\cdot${paren(y0)}}{${n(b)}} = ${n(c2, 4)}$ です。`],
            [`So $y = ${ex(a)}\\left(${terms([[y0, `\\cos ${n(b)}t`], [c2, `\\sin ${n(b)}t`]])}\\right)$: an impulse at $t = 0$ is the same as a jump of $${n(K)}$ in the initial velocity.`, `したがって $y = ${ex(a)}\\left(${terms([[y0, `\\cos ${n(b)}t`], [c2, `\\sin ${n(b)}t`]])}\\right)$ です。$t = 0$ のインパルスは初速度が $${n(K)}$ だけ跳ぶことと同じです。`]],
          set: { kind: 1, p, q, K, c: 0, y0, v0 },
        };
      }
      const k = r.pick([1, 2]), p = 2 * k, q = k * k, K = r.pick([1, 2, 3, 4, 6]);
      return {
        q: [`The impulse response of $${eq(p, q, 'f(t)')}$ is $g(t) = te^{-${k}t}$. Compute $y = g * f$ for the step $f(t) = ${K}$, $t > 0$.`, `$${eq(p, q, 'f(t)')}$ のインパルス応答は $g(t) = te^{-${k}t}$ です。ステップ $f(t) = ${K}$（$t > 0$）に対する $y = g * f$ を計算してください。`],
        a: { type: 'expr', v: `(${r4(K / q)})*(1 - (1 + ${k}*t)*exp(-${k}*t))`, vars: ['t'], lhs: ['$y(t) =$', '$y(t) =$'] },
        hint: ['$(g * f)(t) = \\int_0^t g(\\tau)f(t - \\tau)\\,d\\tau = K\\int_0^t \\tau e^{-k\\tau}\\,d\\tau$. Integrate by parts.', '$(g * f)(t) = \\int_0^t g(\\tau)f(t - \\tau)\\,d\\tau = K\\int_0^t \\tau e^{-k\\tau}\\,d\\tau$ です。部分積分します。'],
        sol: [[`$\\int_0^t \\tau e^{-${k}\\tau}d\\tau = \\left[-\\frac{\\tau}{${k}}e^{-${k}\\tau} - \\frac{1}{${k * k}}e^{-${k}\\tau}\\right]_0^t = \\frac{1}{${k * k}}\\bigl(1 - (1 + ${k}t)e^{-${k}t}\\bigr)$.`, `$\\int_0^t \\tau e^{-${k}\\tau}d\\tau = \\left[-\\frac{\\tau}{${k}}e^{-${k}\\tau} - \\frac{1}{${k * k}}e^{-${k}\\tau}\\right]_0^t = \\frac{1}{${k * k}}\\bigl(1 - (1 + ${k}t)e^{-${k}t}\\bigr)$ です。`],
          [`So $y = ${n(K / q, 4)}\\bigl(1 - (1 + ${k}t)e^{-${k}t}\\bigr)$. In the $s$ domain this is just $\\frac{1}{(s + ${k})^2}\\cdot\\frac{${K}}{s}$: convolution becomes multiplication.`, `したがって $y = ${n(K / q, 4)}\\bigl(1 - (1 + ${k}t)e^{-${k}t}\\bigr)$ です。$s$ 領域ではこれは単に $\\frac{1}{(s + ${k})^2}\\cdot\\frac{${K}}{s}$ で、たたみこみは掛け算になります。`]],
        set: { kind: 0, p, q, K, c: 0, y0: 0, v0: 0 },
      };
    },
  ];
})();
