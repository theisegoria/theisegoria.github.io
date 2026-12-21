'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const SCH = [['explicit', '陽解法'], ['backward Euler', '後退オイラー法'], ['Crank–Nicolson', 'クランク・ニコルソン法']];
  const Gh = (s, r, th) => { const q = Math.sin(th / 2) ** 2; return s === 0 ? 1 - 4 * r * q : s === 1 ? 1 / (1 + 4 * r * q) : (1 - 2 * r * q) / (1 + 2 * r * q); };

  /* ---------------- npde-heat ---------------- */
  Q['npde-heat'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([10, 20, 25, 40, 50]), dx = 1 / N, dt = r.pick([1e-4, 2e-4, 5e-4, 1e-3, 2e-3]), rr = dt / (dx * dx);
        return {
          q: [`A grid has $\\Delta x = 1/${N}$ and $\\Delta t = ${n(dt, 4)}$. What is $r = \\Delta t/\\Delta x^2$?`, `格子は $\\Delta x = 1/${N}$、$\\Delta t = ${n(dt, 4)}$ です。$r = \\Delta t/\\Delta x^2$ はいくらですか。`],
          a: { type: 'num', v: rr, rel: 1e-6 },
          hint: ['Divide the time step by the square of the grid spacing.', '時間刻みを格子間隔の 2 乗で割ります。'],
          sol: [[`$\\Delta x^2 = ${n(dx * dx, 6)}$.`, `$\\Delta x^2 = ${n(dx * dx, 6)}$ です。`], [`$r = ${n(dt, 4)}/${n(dx * dx, 6)} = ${n(rr, 4)}$: the explicit scheme is ${rr <= 0.5 ? 'stable' : 'unstable'} here.`, `$r = ${n(dt, 4)}/${n(dx * dx, 6)} = ${n(rr, 4)}$ で、ここでは陽解法は${rr <= 0.5 ? '安定' : '不安定'}です。`]],
        };
      }
      if (form === 1) {
        const rr = r.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.55, 0.6, 0.75, 1]), G = 1 - 4 * rr;
        return {
          q: [`For the explicit scheme with $r = ${rr}$, what is the amplification factor $G(\\pi)$ of the sawtooth mode?`, `$r = ${rr}$ の陽解法で、のこぎり波のモードの増幅因子 $G(\\pi)$ はいくらですか。`],
          a: { type: 'num', v: G, tol: 1e-6 },
          hint: ['$G(\\theta) = 1 - 4r\\sin^2(\\theta/2)$ and $\\sin(\\pi/2) = 1$.', '$G(\\theta) = 1 - 4r\\sin^2(\\theta/2)$ で、$\\sin(\\pi/2) = 1$ です。'],
          sol: [[`$G(\\pi) = 1 - 4\\times${rr}$.`, `$G(\\pi) = 1 - 4\\times${rr}$ です。`], [`$G(\\pi) = ${n(G, 3)}$: ${Math.abs(G) <= 1 ? 'within $[-1, 1]$, so this mode does not grow' : 'below $-1$, so this mode grows with alternating sign'}.`, `$G(\\pi) = ${n(G, 3)}$ で、${Math.abs(G) <= 1 ? '$[-1, 1]$ の中にあるので、このモードは増大しません' : '$-1$ より小さいので、このモードは符号を交互に変えながら増大します'}。`]],
          set: { scheme: 0, r: rr },
        };
      }
      const N = r.pick([10, 20, 25, 50, 100]), dt = 0.5 / (N * N);
      return {
        q: [`What is the largest stable time step of the explicit scheme for the heat equation $u_t = u_{xx}$ with $\\Delta x = 1/${N}$?`, `$\\Delta x = 1/${N}$ の熱方程式 $u_t = u_{xx}$ に対する陽解法で、安定な時間刻みの最大値はいくらですか。`],
        a: { type: 'num', v: dt, rel: 1e-6 },
        hint: ['Stability needs $r = \\Delta t/\\Delta x^2 \\le \\tfrac12$.', '安定であるには $r = \\Delta t/\\Delta x^2 \\le \\tfrac12$ が必要です。'],
        sol: [[`$\\Delta t \\le \\tfrac12\\Delta x^2 = \\tfrac12\\cdot${n(1 / (N * N), 6)}$.`, `$\\Delta t \\le \\tfrac12\\Delta x^2 = \\tfrac12\\cdot${n(1 / (N * N), 6)}$ です。`], [`$\\Delta t = ${n(dt, 6)}$; refining the grid tenfold cuts the step a hundredfold.`, `$\\Delta t = ${n(dt, 6)}$ です。格子を 10 倍細かくすると、時間刻みは 100 分の 1 になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), [thT, thJ, th] = r.pick([['\\pi/2', '\\pi/2', Math.PI / 2], ['\\pi/3', '\\pi/3', Math.PI / 3], ['2\\pi/3', '2\\pi/3', (2 * Math.PI) / 3], ['\\pi/4', '\\pi/4', Math.PI / 4]]), G = 1 - 4 * rr * Math.sin(th / 2) ** 2;
        return {
          q: [`Explicit scheme, $r = ${rr}$: find $G(\\theta)$ at $\\theta = ${thT}$. Four decimals.`, `陽解法で $r = ${rr}$ のとき、$\\theta = ${thJ}$ での $G(\\theta)$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: G, tol: 6e-5 },
          hint: ['$G(\\theta) = 1 - 4r\\sin^2(\\theta/2)$.', '$G(\\theta) = 1 - 4r\\sin^2(\\theta/2)$ です。'],
          sol: [[`$\\sin^2(\\theta/2) = ${n(Math.sin(th / 2) ** 2, 5)}$.`, `$\\sin^2(\\theta/2) = ${n(Math.sin(th / 2) ** 2, 5)}$ です。`], [`$G = 1 - 4\\times${rr}\\times${n(Math.sin(th / 2) ** 2, 5)} = ${n(G, 4)}$, against the exact factor $e^{-r\\theta^2} = ${n(Math.exp(-rr * th * th), 4)}$.`, `$G = 1 - 4\\times${rr}\\times${n(Math.sin(th / 2) ** 2, 5)} = ${n(G, 4)}$ で、厳密な因子は $e^{-r\\theta^2} = ${n(Math.exp(-rr * th * th), 4)}$ です。`]],
          set: { scheme: 0, r: rr },
        };
      }
      if (form === 1) {
        const N = r.pick([10, 20, 40]), Tt = r.pick([0.05, 0.1, 0.2]), steps = Math.ceil(Tt / (0.5 / (N * N)) - 1e-9);
        return {
          q: [`With $\\Delta x = 1/${N}$ and the largest stable explicit step, how many steps are needed to reach $t = ${Tt}$?`, `$\\Delta x = 1/${N}$ で陽解法の安定な最大の時間刻みを使うと、$t = ${Tt}$ に達するまでに何ステップ必要ですか。`],
          a: { type: 'int', v: steps },
          hint: ['$\\Delta t = \\Delta x^2/2$; divide and round up.', '$\\Delta t = \\Delta x^2/2$ で割り、切り上げます。'],
          sol: [[`$\\Delta t = 1/(2\\cdot${N * N}) = ${n(0.5 / (N * N), 6)}$.`, `$\\Delta t = 1/(2\\cdot${N * N}) = ${n(0.5 / (N * N), 6)}$ です。`], [`$${Tt}/${n(0.5 / (N * N), 6)} = ${steps}$ steps; doubling $N$ multiplies this by four.`, `$${Tt}/${n(0.5 / (N * N), 6)} = ${steps}$ ステップです。$N$ を 2 倍にするとこれは 4 倍になります。`]],
        };
      }
      const s = r.int(1, 2), rr = r.pick([0.5, 1, 2, 3, 5, 10]), G = Gh(s, rr, Math.PI);
      return {
        q: [`For the ${SCH[s][0]} scheme with $r = ${rr}$, what is the sawtooth factor $G(\\pi)$? Four decimals.`, `${SCH[s][1]}で $r = ${rr}$ のとき、のこぎり波の因子 $G(\\pi)$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: G, tol: 6e-5 },
        hint: [s === 1 ? '$G = 1/(1 + 4r\\sin^2(\\theta/2))$.' : '$G = (1 - 2r\\sin^2(\\theta/2))/(1 + 2r\\sin^2(\\theta/2))$.', s === 1 ? '$G = 1/(1 + 4r\\sin^2(\\theta/2))$ です。' : '$G = (1 - 2r\\sin^2(\\theta/2))/(1 + 2r\\sin^2(\\theta/2))$ です。'],
        sol: [[s === 1 ? `$G(\\pi) = 1/(1 + ${4 * rr})$.` : `$G(\\pi) = (1 - ${2 * rr})/(1 + ${2 * rr})$.`, s === 1 ? `$G(\\pi) = 1/(1 + ${4 * rr})$ です。` : `$G(\\pi) = (1 - ${2 * rr})/(1 + ${2 * rr})$ です。`], [`$G(\\pi) = ${n(G, 4)}$: ${s === 1 ? 'positive and small, so the sawtooth is damped hard' : 'its magnitude stays below 1, but for large $r$ it approaches $-1$ and the sawtooth lingers'}.`, `$G(\\pi) = ${n(G, 4)}$ です。${s === 1 ? '正で小さいので、のこぎり波は強く減衰します' : '大きさは 1 未満ですが、$r$ が大きいと $-1$ に近づき、のこぎり波が残ります'}。`]],
        ...(rr <= 3 ? { set: { scheme: s, r: rr } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the Crank–Nicolson sawtooth factor $G(\\pi)$ as a function of $r$.', 'クランク・ニコルソン法ののこぎり波の因子 $G(\\pi)$ を $r$ の関数として書いてください。'],
        a: { type: 'expr', v: '(1-2*r)/(1+2*r)', vars: ['r'], dom: { r: [0.1, 3] }, lhs: ['$G(\\pi) =$', '$G(\\pi) =$'] },
        hint: ['Average the explicit and implicit operators: $(1 - 2rq)/(1 + 2rq)$ with $q = \\sin^2(\\theta/2)$.', '陽と陰の作用素を平均します。$q = \\sin^2(\\theta/2)$ として $(1 - 2rq)/(1 + 2rq)$ です。'],
        sol: [['At $\\theta = \\pi$, $q = 1$.', '$\\theta = \\pi$ では $q = 1$ です。'], ['$G(\\pi) = (1 - 2r)/(1 + 2r)$, always in $(-1, 1)$, but tending to $-1$ as $r \\to \\infty$: stable, yet slow to damp the sawtooth.', '$G(\\pi) = (1 - 2r)/(1 + 2r)$ で、いつも $(-1, 1)$ にありますが、$r \\to \\infty$ で $-1$ に近づきます。安定ですが、のこぎり波をなかなか減衰させません。']],
        set: { scheme: 2, r: 3 },
      };
      if (form === 1) {
        const G = r.pick([-1.1, -1.2, -1.4, -1.6, -2]), rr = (1 - G) / 4;
        return {
          q: [`For which $r$ does the explicit scheme's sawtooth mode grow by the factor $G(\\pi) = ${G}$ per step?`, `陽解法ののこぎり波のモードが 1 ステップに $G(\\pi) = ${G}$ 倍になるのは、$r$ がいくつのときですか。`],
          a: { type: 'num', v: rr, rel: 1e-6 },
          hint: ['Solve $1 - 4r = G$.', '$1 - 4r = G$ を解きます。'],
          sol: [[`$r = (1 - G)/4 = (1 + ${-G})/4$.`, `$r = (1 - G)/4 = (1 + ${-G})/4$ です。`], [`$r = ${n(rr, 3)}$, just ${n(rr - 0.5, 3)} above the limit $\\tfrac12$: instability sets in abruptly.`, `$r = ${n(rr, 3)}$ で、限界 $\\tfrac12$ をわずか ${n(rr - 0.5, 3)} 上回るだけです。不安定性は急に現れます。`]],
          set: { scheme: 0, r: Math.round(rr * 100) / 100 },
        };
      }
      const rr = r.pick([0.55, 0.6, 0.7, 0.8, 1]), g = Math.abs(1 - 4 * rr), d = r.pick([3, 6, 9]), k = Math.ceil(d / Math.log10(g));
      return {
        q: [`Rounding errors of size $10^{-16}$ seed the sawtooth mode. With the explicit scheme at $r = ${rr}$, after how many steps has that mode first grown by a factor of at least $10^{${d}}$?`, `大きさ $10^{-16}$ の丸め誤差がのこぎり波のモードの種になります。$r = ${rr}$ の陽解法では、何ステップ後にそのモードが初めて $10^{${d}}$ 倍以上に増えますか。`],
        a: { type: 'int', v: k },
        hint: ['The mode is multiplied by $|1 - 4r|$ each step.', 'このモードは毎ステップ $|1 - 4r|$ 倍になります。'],
        sol: [[`$|G(\\pi)| = ${n(g, 3)}$, so we need $${n(g, 3)}^k \\ge 10^{${d}}$.`, `$|G(\\pi)| = ${n(g, 3)}$ なので、$${n(g, 3)}^k \\ge 10^{${d}}$ が必要です。`], [`$k \\ge ${d}/\\log_{10}${n(g, 3)} = ${n(d / Math.log10(g), 2)}$, so $k = ${k}$ steps: a run of a few hundred steps is ruined however small the initial error.`, `$k \\ge ${d}/\\log_{10}${n(g, 3)} = ${n(d / Math.log10(g), 2)}$ なので $k = ${k}$ ステップです。初期の誤差がどれだけ小さくても、数百ステップの計算は台無しになります。`]],
        set: { scheme: 0, r: rr },
      };
    },
  ];

  /* ---------------- npde-cfl ---------------- */
  const ASC = [['upwind', '風上差分'], ['Lax–Friedrichs', 'ラックス・フリードリッヒス法'], ['Lax–Wendroff', 'ラックス・ヴェンドロフ法']];
  const aG = (s, nu, th) => { const g = s === 0 ? [1 - nu + nu * Math.cos(th), -nu * Math.sin(th)] : s === 1 ? [Math.cos(th), -nu * Math.sin(th)] : [1 - nu * nu * (1 - Math.cos(th)), -nu * Math.sin(th)]; return Math.hypot(g[0], g[1]); };
  Q['npde-cfl'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2, 3, 0.5]), dx = r.pick([0.01, 0.02, 0.05]), dt = r.pick([0.002, 0.004, 0.005, 0.01]), nu = (a * dt) / dx;
        return {
          q: [`Advection speed $a = ${a}$, $\\Delta x = ${dx}$, $\\Delta t = ${dt}$. What is the Courant number $\\nu$?`, `移流速度 $a = ${a}$、$\\Delta x = ${dx}$、$\\Delta t = ${dt}$ です。クーラン数 $\\nu$ はいくらですか。`],
          a: { type: 'num', v: nu, rel: 1e-6 },
          hint: ['$\\nu = a\\Delta t/\\Delta x$.', '$\\nu = a\\Delta t/\\Delta x$ です。'],
          sol: [[`$\\nu = ${a}\\times${dt}/${dx}$.`, `$\\nu = ${a}\\times${dt}/${dx}$ です。`], [`$\\nu = ${n(nu, 4)}$: ${nu <= 1 ? 'the CFL condition holds' : 'the CFL condition fails, so no explicit three-point scheme can converge'}.`, `$\\nu = ${n(nu, 4)}$ で、${nu <= 1 ? 'CFL 条件は満たされています' : 'CFL 条件が破れているので、陽的な 3 点スキームはどれも収束しません'}。`]],
          ...(nu >= 0.1 && nu <= 1.2 ? { set: { nu: Math.round(nu * 100) / 100 } } : {}),
        };
      }
      if (form === 1) {
        const a = r.pick([1, 2, 4, 340]), dx = r.pick([0.01, 0.005, 0.1]), dt = dx / a;
        return {
          q: [`What is the largest time step allowed by the CFL condition for speed $a = ${a}$ and $\\Delta x = ${dx}$?`, `速さ $a = ${a}$、$\\Delta x = ${dx}$ のとき、CFL 条件が許す最大の時間刻みはいくらですか。`],
          a: { type: 'num', v: dt, rel: 1e-6 },
          hint: ['$a\\Delta t \\le \\Delta x$.', '$a\\Delta t \\le \\Delta x$ です。'],
          sol: [[`$\\Delta t \\le \\Delta x/a = ${dx}/${a}$.`, `$\\Delta t \\le \\Delta x/a = ${dx}/${a}$ です。`], [`$\\Delta t = ${n(dt, 6)}$: in one step the wave may move at most one cell.`, `$\\Delta t = ${n(dt, 6)}$ です。1 ステップで波が動けるのは高々 1 セルです。`]],
        };
      }
      const s = r.int(0, 2);
      return {
        q: [`At $\\nu = 1$, what does one step of the ${ASC[s][0]} scheme do to the grid values?`, `$\\nu = 1$ のとき、${ASC[s][1]}の 1 ステップは格子の値に何をしますか。`],
        a: { type: 'choice', opts: [['Copies each value exactly one cell downstream', '各値を正確に 1 セル下流へ写す'], ['Averages each value with its neighbors', '各値を隣と平均する'], ['Leaves the values unchanged', '値を変えない']], v: 0 },
        hint: ['Substitute $\\nu = 1$ into the update formula.', '更新式に $\\nu = 1$ を代入します。'],
        sol: [[s === 0 ? '$u_j - (u_j - u_{j-1}) = u_{j-1}$.' : s === 1 ? '$\\tfrac12(u_{j+1} + u_{j-1}) - \\tfrac12(u_{j+1} - u_{j-1}) = u_{j-1}$.' : '$u_j - \\tfrac12(u_{j+1} - u_{j-1}) + \\tfrac12(u_{j+1} - 2u_j + u_{j-1}) = u_{j-1}$.', s === 0 ? '$u_j - (u_j - u_{j-1}) = u_{j-1}$ です。' : s === 1 ? '$\\tfrac12(u_{j+1} + u_{j-1}) - \\tfrac12(u_{j+1} - u_{j-1}) = u_{j-1}$ です。' : '$u_j - \\tfrac12(u_{j+1} - u_{j-1}) + \\tfrac12(u_{j+1} - 2u_j + u_{j-1}) = u_{j-1}$ です。'], ['So $u_j^{n+1} = u_{j-1}^n$: the characteristic lands exactly on a grid point and the scheme is exact.', 'したがって $u_j^{n+1} = u_{j-1}^n$ です。特性曲線がちょうど格子点に乗り、スキームは厳密になります。']],
        set: { scheme: s, nu: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.int(0, 2), nu = r.pick([0.25, 0.5, 0.6, 0.8, 0.9]), P = r.pick([4, 8, 10, 20]), th = (2 * Math.PI) / P, g = aG(s, nu, th);
        return {
          q: [`${ASC[s][0][0].toUpperCase() + ASC[s][0].slice(1)} scheme, $\\nu = ${nu}$, a wave with ${P} points per wavelength ($\\theta = 2\\pi/${P}$). What amplitude $|G|$ is kept per step? Four decimals.`, `${ASC[s][1]}で $\\nu = ${nu}$、1 波長に ${P} 点ある波（$\\theta = 2\\pi/${P}$）です。1 ステップで残る振幅 $|G|$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 6e-5 },
          hint: [s === 0 ? '$|G|^2 = 1 - 2\\nu(1-\\nu)(1 - \\cos\\theta)$.' : s === 1 ? '$|G|^2 = \\cos^2\\theta + \\nu^2\\sin^2\\theta$.' : '$|G|^2 = 1 - 4\\nu^2(1-\\nu^2)\\sin^4(\\theta/2)$.', s === 0 ? '$|G|^2 = 1 - 2\\nu(1-\\nu)(1 - \\cos\\theta)$ です。' : s === 1 ? '$|G|^2 = \\cos^2\\theta + \\nu^2\\sin^2\\theta$ です。' : '$|G|^2 = 1 - 4\\nu^2(1-\\nu^2)\\sin^4(\\theta/2)$ です。'],
          sol: [[`$\\theta = ${n(th, 4)}$, $\\cos\\theta = ${n(Math.cos(th), 4)}$.`, `$\\theta = ${n(th, 4)}$、$\\cos\\theta = ${n(Math.cos(th), 4)}$ です。`], [`$|G| = ${n(g, 4)}$; over the ${n(P / nu, 1)} steps that carry the wave one wavelength it keeps $${n(g ** (P / nu), 3)}$ of its amplitude.`, `$|G| = ${n(g, 4)}$ です。波を 1 波長運ぶ ${n(P / nu, 1)} ステップで、振幅の $${n(g ** (P / nu), 3)}$ が残ります。`]],
          set: { scheme: s, nu },
        };
      }
      if (form === 1) {
        const a = r.pick([1, 2]), dx = r.pick([0.01, 0.02, 0.0125]), nu = r.pick([0.25, 0.5, 0.8]), D = 0.5 * a * dx * (1 - nu);
        return {
          q: [`Upwind with $a = ${a}$, $\\Delta x = ${dx}$, $\\nu = ${nu}$: what is the numerical diffusion coefficient $\\tfrac12a\\Delta x(1-\\nu)$?`, `$a = ${a}$、$\\Delta x = ${dx}$、$\\nu = ${nu}$ の風上差分で、数値拡散係数 $\\tfrac12a\\Delta x(1-\\nu)$ はいくらですか。`],
          a: { type: 'num', v: D, rel: 1e-6 },
          hint: ['From the modified equation $u_t + au_x = Du_{xx}$.', '修正方程式 $u_t + au_x = Du_{xx}$ からです。'],
          sol: [[`$D = 0.5\\times${a}\\times${dx}\\times${1 - nu}$.`, `$D = 0.5\\times${a}\\times${dx}\\times${1 - nu}$ です。`], [`$D = ${n(D, 6)}$: it vanishes at $\\nu = 1$ and as $\\Delta x \\to 0$, which is why upwind converges, but only to first order.`, `$D = ${n(D, 6)}$ です。$\\nu = 1$ や $\\Delta x \\to 0$ で 0 になるので風上差分は収束しますが、1 次にとどまります。`]],
          set: { scheme: 0, nu },
        };
      }
      const nu = r.pick([0.3, 0.5, 0.7, 0.9]), s = r.int(0, 2), g = aG(s, nu, Math.PI);
      return {
        q: [`For the ${ASC[s][0]} scheme with $\\nu = ${nu}$, what is $|G|$ for the sawtooth mode $\\theta = \\pi$?`, `$\\nu = ${nu}$ の${ASC[s][1]}で、のこぎり波のモード $\\theta = \\pi$ の $|G|$ はいくらですか。`],
        a: { type: 'num', v: g, tol: 1e-4 },
        hint: ['Put $\\cos\\pi = -1$, $\\sin\\pi = 0$ into $G$.', '$G$ に $\\cos\\pi = -1$、$\\sin\\pi = 0$ を入れます。'],
        sol: [[s === 0 ? '$G = 1 - 2\\nu$.' : s === 1 ? '$G = \\cos\\pi = -1$.' : '$G = 1 - 2\\nu^2$.', s === 0 ? '$G = 1 - 2\\nu$ です。' : s === 1 ? '$G = \\cos\\pi = -1$ です。' : '$G = 1 - 2\\nu^2$ です。'], [`$|G| = ${n(g, 4)}$${s === 1 ? ': Lax–Friedrichs never damps the sawtooth, it only flips its sign, so odd and even cells can decouple' : ''}.`, `$|G| = ${n(g, 4)}$ です${s === 1 ? '。ラックス・フリードリッヒス法はのこぎり波を減衰させず符号を変えるだけなので、奇数と偶数のセルが切り離されることがあります' : ''}。`]],
        set: { scheme: s, nu },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write $|G(\\pi)|^2$ for the upwind scheme as a function of $v = \\nu$.', '風上差分の $|G(\\pi)|^2$ を $v = \\nu$ の関数として書いてください。'],
        a: { type: 'expr', v: '(1-2*v)^2', vars: ['v'], dom: { v: [0.1, 1.2] }, lhs: ['$|G(\\pi)|^2 =$', '$|G(\\pi)|^2 =$'] },
        hint: ['$G = 1 - \\nu(1 - e^{-i\\theta})$ with $e^{-i\\pi} = -1$.', '$G = 1 - \\nu(1 - e^{-i\\theta})$ で、$e^{-i\\pi} = -1$ です。'],
        sol: [['$G(\\pi) = 1 - 2\\nu$, a real number.', '$G(\\pi) = 1 - 2\\nu$ で、実数です。'], ['$|G(\\pi)|^2 = (1 - 2\\nu)^2$, which is at most 1 exactly for $0 \\le \\nu \\le 1$: the CFL range.', '$|G(\\pi)|^2 = (1 - 2\\nu)^2$ で、1 以下になるのはちょうど $0 \\le \\nu \\le 1$、つまり CFL の範囲です。']],
        set: { scheme: 0, nu: 0.5 },
      };
      if (form === 1) {
        const P = r.pick([10, 16, 20, 32]), nu = r.pick([0.4, 0.5, 0.8]), s = r.pick([0, 2]), g = aG(s, nu, (2 * Math.PI) / P), steps = P / nu, kept = g ** steps;
        return {
          q: [`A wave with ${P} points per wavelength is carried one wavelength by the ${ASC[s][0]} scheme at $\\nu = ${nu}$. What fraction of its amplitude is left? Three decimals.`, `1 波長に ${P} 点ある波を、$\\nu = ${nu}$ の${ASC[s][1]}で 1 波長運びます。振幅のどれだけの割合が残りますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: kept, tol: 6e-4 },
          hint: ['One wavelength takes $P/\\nu$ steps; raise $|G|$ to that power.', '1 波長には $P/\\nu$ ステップかかるので、$|G|$ をその回数だけ掛けます。'],
          sol: [[`$|G(2\\pi/${P})| = ${n(g, 6)}$ and the trip takes $${P}/${nu} = ${n(steps, 2)}$ steps.`, `$|G(2\\pi/${P})| = ${n(g, 6)}$ で、${n(steps, 2)} ステップかかります。`], [`$${n(g, 6)}^{${n(steps, 2)}} = ${n(kept, 3)}$.`, `$${n(g, 6)}^{${n(steps, 2)}} = ${n(kept, 3)}$ です。`]],
          set: { scheme: s, nu },
        };
      }
      const nu = 1 / Math.SQRT2;
      return {
        q: ['For which Courant number $\\nu$ does Lax–Wendroff remove the sawtooth mode completely in one step, $G(\\pi) = 0$? Four decimals.', 'ラックス・ヴェンドロフ法がのこぎり波のモードを 1 ステップで完全に消す、つまり $G(\\pi) = 0$ となるクーラン数 $\\nu$ はいくつですか。小数第 4 位まで答えてください。'],
        a: { type: 'num', v: nu, tol: 6e-5, show: '1/\\sqrt2' },
        hint: ['$G_{\\rm LW}(\\pi) = 1 - 2\\nu^2$.', '$G_{\\rm LW}(\\pi) = 1 - 2\\nu^2$ です。'],
        sol: [['$1 - 2\\nu^2 = 0$.', '$1 - 2\\nu^2 = 0$ です。'], ['$\\nu = 1/\\sqrt2 \\approx 0.7071$; below it the sawtooth keeps its sign, above it the sign flips each step.', '$\\nu = 1/\\sqrt2 \\approx 0.7071$ です。これより小さいとのこぎり波は符号を保ち、大きいと毎ステップ符号が反転します。']],
        set: { scheme: 2, nu: 0.71 },
      };
    },
  ];

  /* ---------------- npde-fem ---------------- */
  Q['npde-fem'] = [
    (r) => {
      const form = r.int(0, 2), m = r.pick([2, 4, 6, 8, 10, 12, 16, 20, 24]);
      if (form === 0) return {
        q: [`A unit square is divided into $${m}\\times${m}$ squares, each cut into two triangles, with $u = 0$ on the boundary. How many unknowns are there?`, `単位正方形を $${m}\\times${m}$ の正方形に分け、それぞれを 2 つの三角形に切ります。境界では $u = 0$ です。未知数はいくつありますか。`],
        a: { type: 'int', v: (m - 1) ** 2 },
        hint: ['Only interior nodes are unknown.', '未知数は内部の節点だけです。'],
        sol: [[`There are $(${m} + 1)^2$ nodes, of which $(${m} - 1)^2$ are interior.`, `節点は $(${m} + 1)^2$ 個で、そのうち内部は $(${m} - 1)^2$ 個です。`], [`$${(m - 1) ** 2}$ unknowns, one coefficient $U_i$ per hat function.`, `未知数は $${(m - 1) ** 2}$ 個で、ハット関数 1 つに係数 $U_i$ が 1 つです。`]],
        ...(m <= 24 ? { set: { n: m } } : {}),
      };
      if (form === 1) return {
        q: [`How many triangles does the $${m}\\times${m}$ mesh of the unit square have?`, `単位正方形の $${m}\\times${m}$ のメッシュには三角形がいくつありますか。`],
        a: { type: 'int', v: 2 * m * m },
        hint: ['Two triangles per square.', '正方形 1 つに三角形 2 つです。'],
        sol: [[`$${m * m}$ squares.`, `正方形は $${m * m}$ 個です。`], [`$2\\times${m * m} = ${2 * m * m}$ triangles, each contributing a $3\\times3$ block to $K$.`, `三角形は $2\\times${m * m} = ${2 * m * m}$ 個で、それぞれが $K$ に $3\\times3$ のブロックを寄与します。`]],
        set: { n: m },
      };
      const which = r.int(0, 2), v = [4, -1, 0][which];
      const what = [['its own diagonal entry $K_{ii}$', '対角成分 $K_{ii}$'], ['the entry for a neighbor joined along a grid line', '格子線に沿って結ばれた隣の節点の成分'], ['the entry for the neighbor joined along the diagonal', '斜めの辺で結ばれた隣の節点の成分']][which];
      return {
        q: [`On this structured mesh, what is ${what[0]} in the row of the stiffness matrix for an interior node?`, `この構造メッシュで、内部の節点に対する剛性行列の行の${what[1]}はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Use $K_{ij} = -\\tfrac12(\\cot\\alpha + \\cot\\beta)$ with the angles facing the edge $ij$; the diagonal is minus the sum of the others.', '辺 $ij$ に向かい合う角について $K_{ij} = -\\tfrac12(\\cot\\alpha + \\cot\\beta)$ を使います。対角成分は他の成分の和の符号を変えたものです。'],
        sol: [[which === 2 ? 'The angles facing a diagonal edge are right angles, and $\\cot 90^\\circ = 0$.' : 'Grid edges face two $45^\\circ$ angles, so $K_{ij} = -\\tfrac12(1 + 1) = -1$.', which === 2 ? '斜めの辺に向かい合う角は直角で、$\\cot 90^\\circ = 0$ です。' : '格子の辺は 2 つの $45^\\circ$ の角に向かい合うので、$K_{ij} = -\\tfrac12(1 + 1) = -1$ です。'], [`So the value is $${v}$${which === 0 ? ', minus the sum of the four $-1$ entries' : ''}: the five-point stencil of finite differences.`, `したがって値は $${v}$ です${which === 0 ? '。4 つの $-1$ の和の符号を変えたものです' : ''}。差分法の 5 点ステンシルと同じです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2, 3]), b = r.pick([1, 2, 4]), pick = r.int(0, 2);
        const K = [[0.5 * (b / a + a / b), -0.5 * (b / a), -0.5 * (a / b)], [-0.5 * (b / a), 0.5 * (b / a), 0], [-0.5 * (a / b), 0, 0.5 * (a / b)]];
        const [i, j] = [[0, 0], [0, 1], [1, 1]][pick], names = [['the right-angle vertex', '直角の頂点'], ['the vertex on the $x$ leg', '$x$ 方向の辺の頂点'], ['the vertex on the $y$ leg', '$y$ 方向の辺の頂点']];
        return {
          q: [`A right triangle has vertices $(0,0)$, $(${a},0)$, $(0,${b})$. In its element stiffness matrix $\\tfrac1{4A}(b_ib_j + c_ic_j)$, what is the entry for ${names[i][0]} with ${names[j][0]}? Four decimals.`, `頂点 $(0,0)$、$(${a},0)$、$(0,${b})$ の直角三角形があります。要素剛性行列 $\\tfrac1{4A}(b_ib_j + c_ic_j)$ で、${names[i][1]}と${names[j][1]}の成分はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: K[i][j], tol: 6e-5 },
          hint: ['The gradients of the hats are constant: $\\nabla\\varphi_1 = (1/a, 0)$, $\\nabla\\varphi_2 = (0, 1/b)$, $\\nabla\\varphi_0 = (-1/a, -1/b)$, and $A = ab/2$.', 'ハット関数の勾配は一定で、$\\nabla\\varphi_1 = (1/a, 0)$、$\\nabla\\varphi_2 = (0, 1/b)$、$\\nabla\\varphi_0 = (-1/a, -1/b)$、$A = ab/2$ です。'],
          sol: [[`$K_{ij} = A\\,\\nabla\\varphi_i\\cdot\\nabla\\varphi_j$ with $A = ${a * b / 2}$.`, `$A = ${a * b / 2}$ として $K_{ij} = A\\,\\nabla\\varphi_i\\cdot\\nabla\\varphi_j$ です。`], [`$K = ${n(K[i][j], 4)}$. The rows of the element matrix sum to zero, because a constant function has zero gradient.`, `$K = ${n(K[i][j], 4)}$ です。定数関数の勾配は 0 なので、要素行列の各行の和は 0 です。`]],
        };
      }
      if (form === 1) {
        const m = r.pick([4, 8, 10, 16, 20]), f = r.pick([1, 2, 5, 10]);
        return {
          q: [`For a uniform load $f = ${f}$ on the $${m}\\times${m}$ mesh, what is the load vector entry $F_j = \\int f\\varphi_j\\,dA$ of an interior node?`, `$${m}\\times${m}$ のメッシュに一様な荷重 $f = ${f}$ をかけるとき、内部の節点の荷重ベクトルの成分 $F_j = \\int f\\varphi_j\\,dA$ はいくらですか。`],
          a: { type: 'num', v: f / (m * m), rel: 1e-6 },
          hint: ['A hat is a pyramid of height 1 over six triangles of area $h^2/2$; its volume is a third of base times height.', 'ハット関数は面積 $h^2/2$ の 6 つの三角形の上の高さ 1 の角錐で、体積は底面積と高さの積の 3 分の 1 です。'],
          sol: [[`$\\int\\varphi_j\\,dA = \\tfrac13\\cdot6\\cdot\\tfrac{h^2}{2} = h^2 = 1/${m * m}$.`, `$\\int\\varphi_j\\,dA = \\tfrac13\\cdot6\\cdot\\tfrac{h^2}{2} = h^2 = 1/${m * m}$ です。`], [`$F_j = ${f}h^2 = ${n(f / (m * m), 6)}$, the same as the finite difference right side $f h^2$.`, `$F_j = ${f}h^2 = ${n(f / (m * m), 6)}$ で、差分法の右辺 $fh^2$ と同じです。`]],
          set: { load: 1, n: Math.min(24, m) },
        };
      }
      const e = r.pick([0.0034, 0.0089, 0.0112, 0.0023]), k = r.int(1, 3);
      return {
        q: [`The center-deflection error is $${e}$ on some mesh. If the error behaves like $Ch^2$, what is it after halving $h$ ${k} time${k > 1 ? 's' : ''}?`, `あるメッシュで中心のたわみの誤差が $${e}$ です。誤差が $Ch^2$ のようにふるまうなら、$h$ を ${k} 回半分にした後の誤差はいくらですか。`],
        a: { type: 'num', v: e / 4 ** k, rel: 1e-6 },
        hint: ['Each halving divides $h^2$ by 4.', '半分にするごとに $h^2$ は 4 分の 1 になります。'],
        sol: [[`$${e}/4^{${k}}$.`, `$${e}/4^{${k}}$ です。`], [`$${n(e / 4 ** k, 6)}$, at the cost of about $4^{${k}} = ${4 ** k}$ times as many unknowns.`, `$${n(e / 4 ** k, 6)}$ で、その代わりに未知数はおよそ $4^{${k}} = ${4 ** k}$ 倍になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [[h1, u1], [h2, u2]] = r.pick([[[4, 0.0703125], [8, 0.0727826]], [[8, 0.0727826], [16, 0.0734458]], [[2, 0.0625], [4, 0.0703125]]]), ex = (4 * u2 - u1) / 3;
        return {
          q: [`Uniform load on the unit square: the center deflection is $${u1}$ on the $${h1}\\times${h1}$ mesh and $${u2}$ on the $${h2}\\times${h2}$ mesh. Assuming the error is $Ch^2$, extrapolate to $h \\to 0$. Five decimals.`, `単位正方形に一様な荷重をかけると、中心のたわみは $${h1}\\times${h1}$ のメッシュで $${u1}$、$${h2}\\times${h2}$ のメッシュで $${u2}$ です。誤差を $Ch^2$ と仮定して $h \\to 0$ へ外挿してください。小数第 5 位まで答えてください。`],
          a: { type: 'num', v: ex, tol: 6e-6 },
          hint: ['Richardson extrapolation: $u \\approx (4u_{h/2} - u_h)/3$.', 'リチャードソンの補外：$u \\approx (4u_{h/2} - u_h)/3$ です。'],
          sol: [[`$u \\approx (4\\times${u2} - ${u1})/3$.`, `$u \\approx (4\\times${u2} - ${u1})/3$ です。`], [`$u \\approx ${n(ex, 5)}$, against the exact $0.07367$: two coarse solutions give a far better answer than either alone.`, `$u \\approx ${n(ex, 5)}$ で、厳密な値は $0.07367$ です。粗い解 2 つから、どちらか一方よりずっと良い答えが得られます。`]],
          set: { load: 1, n: h2 },
        };
      }
      if (form === 1) {
        const m = r.pick([3, 4, 5, 6, 8, 10, 12]), N = m - 1, nnz = 5 * N * N - 4 * N;
        return {
          q: [`On the $${m}\\times${m}$ mesh, how many nonzero entries does the stiffness matrix for the interior nodes have?`, `$${m}\\times${m}$ のメッシュで、内部の節点に対する剛性行列の 0 でない成分はいくつありますか。`],
          a: { type: 'int', v: nnz },
          hint: ['Count the diagonal entries plus two for every grid edge joining two interior nodes.', '対角成分の数に、内部の節点どうしを結ぶ格子の辺 1 本につき 2 を加えます。'],
          sol: [[`There are $${N * N}$ interior nodes and $2\\cdot${N}\\cdot${N - 1} = ${2 * N * (N - 1)}$ grid edges between them; diagonal edges contribute zero.`, `内部の節点は $${N * N}$ 個、その間の格子の辺は $2\\cdot${N}\\cdot${N - 1} = ${2 * N * (N - 1)}$ 本で、斜めの辺の寄与は 0 です。`], [`$${N * N} + 2\\times${2 * N * (N - 1)} = ${nnz}$ nonzeros out of $${N ** 4}$ entries.`, `$${N ** 4}$ 成分のうち、0 でない成分は $${N * N} + 2\\times${2 * N * (N - 1)} = ${nnz}$ 個です。`]],
          set: { n: m % 2 ? m - 1 : m },
        };
      }
      const [aD, bD] = r.pick([[60, 60], [45, 45], [30, 60], [90, 45], [70, 50], [80, 30]]), cot = (d) => 1 / Math.tan((d * Math.PI) / 180), v = -0.5 * (cot(aD) + cot(bD));
      return {
        q: [`An interior edge $ij$ of a triangulation faces angles $${aD}^\\circ$ and $${bD}^\\circ$ in its two triangles. What is $K_{ij} = -\\tfrac12(\\cot\\alpha + \\cot\\beta)$? Four decimals.`, `三角形分割の内部の辺 $ij$ は、両側の三角形でそれぞれ $${aD}^\\circ$ と $${bD}^\\circ$ の角に向かい合っています。$K_{ij} = -\\tfrac12(\\cot\\alpha + \\cot\\beta)$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 6e-5 },
        hint: ['$\\cot\\theta = \\cos\\theta/\\sin\\theta$; $\\cot 90^\\circ = 0$.', '$\\cot\\theta = \\cos\\theta/\\sin\\theta$、$\\cot 90^\\circ = 0$ です。'],
        sol: [[`$\\cot ${aD}^\\circ = ${n(cot(aD), 4)}$, $\\cot ${bD}^\\circ = ${n(cot(bD), 4)}$.`, `$\\cot ${aD}^\\circ = ${n(cot(aD), 4)}$、$\\cot ${bD}^\\circ = ${n(cot(bD), 4)}$ です。`], [`$K_{ij} = ${n(v, 4)}$. When all angles are at most $90^\\circ$ every off-diagonal entry is $\\le 0$, and the discrete solution obeys a maximum principle.`, `$K_{ij} = ${n(v, 4)}$ です。すべての角が $90^\\circ$ 以下なら非対角成分はすべて 0 以下で、離散解は最大値原理を満たします。`]],
      };
    },
  ];
})();
