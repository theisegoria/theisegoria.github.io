'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const TAU = 2 * Math.PI;
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  const sgnTerm = (c, first = false) => (c < 0 ? `- ${n(-c)}` : first ? `${n(c)}` : `+ ${n(c)}`);
  // a polynomial with integer coefficients [c0, c1, c2, ...] as TeX
  const polyTeX = (cs) => { const t = []; cs.forEach((c, i) => { if (!c) return; const m = i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`; const a = Math.abs(c) === 1 && i ? (c < 0 ? '-' : '+') : c < 0 ? `-${-c}` : `+${c}`; t.push(`${a}${m}`); }); const s = t.join(' ').replace(/^\+/, ''); return s || '0'; };
  const cf = (c) => (c === 1 ? '' : c === -1 ? '-' : `${c}`);
  const cfp = (c) => (c < 0 ? cf(c) : `+${cf(c)}`);
  const polyAt = (cs, x) => cs.reduce((s, c, i) => s + c * x ** i, 0);
  const EPSS = [0.05, 0.1, 0.2, 0.25, 0.4, 0.5];

  /* ---------------- dist-mollifier ---------------- */
  Q['dist-mollifier'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-4, 4), b = r.int(2, 5), c = r.int(1, 5), d = r.int(-3, 3), v = a + d;
        return {
          q: [`The delta acts on a test function by $\\langle\\delta,f\\rangle=f(0)$. Find $\\langle\\delta,f\\rangle$ for $f(x)=${a}\\cos(${b}x)+${c}x^2${d ? sgnTerm(d) : ''}$.`, `デルタはテスト関数に $\\langle\\delta,f\\rangle=f(0)$ として作用します。$f(x)=${a}\\cos(${b}x)+${c}x^2${d ? sgnTerm(d) : ''}$ について $\\langle\\delta,f\\rangle$ を求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Only the value at the origin matters.', '原点での値だけが関係します。'],
          sol: [[`$\\langle\\delta,f\\rangle=f(0)=${a}\\cos 0+${c}\\cdot0${d ? sgnTerm(d) : ''}=${v}$.`, `$\\langle\\delta,f\\rangle=f(0)=${a}\\cos 0+${c}\\cdot0${d ? sgnTerm(d) : ''}=${v}$ です。`], ['The delta samples the test function at one point and ignores the rest of it.', 'デルタはテスト関数を 1 点で読み取り、残りはすべて無視します。']],
        };
      }
      if (form === 1) {
        const p = r.int(1, 4), q = r.int(-3, 3), a = r.nz(-2, 2), cs = [q, -p, 0, 1], v = polyAt(cs, a);
        return {
          q: [`The shifted delta is $\\langle\\delta_a,f\\rangle=f(a)$. Compute $\\langle\\delta_{${a}},f\\rangle$ for $f(x)=${polyTeX(cs)}$.`, `平行移動したデルタは $\\langle\\delta_a,f\\rangle=f(a)$ です。$f(x)=${polyTeX(cs)}$ について $\\langle\\delta_{${a}},f\\rangle$ を計算してください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Evaluate $f$ at the point where the delta sits.', 'デルタがある点で $f$ を評価します。'],
          sol: [[`$f(${a})=(${a})^3-${p}\\cdot(${a})${q ? sgnTerm(q) : ''}=${v}$.`, `$f(${a})=(${a})^3-${p}\\cdot(${a})${q ? sgnTerm(q) : ''}=${v}$ です。`], [`So $\\langle\\delta_{${a}},f\\rangle=${v}$: a point mass at $${a}$.`, `したがって $\\langle\\delta_{${a}},f\\rangle=${v}$ で、点 $${a}$ に置いた点質量です。`]],
        };
      }
      const eps = r.pick(EPSS), box = r.chance(0.5), v = box ? 1 / (2 * eps) : 1 / (eps * Math.sqrt(TAU));
      return {
        q: [box ? `The box mollifier is $\\varphi_\\varepsilon=\\frac{1}{2\\varepsilon}\\mathbf 1_{[-\\varepsilon,\\varepsilon]}$. What is its height $\\varphi_\\varepsilon(0)$ at $\\varepsilon=${eps}$?` : `The Gaussian mollifier is $\\varphi_\\varepsilon(x)=e^{-x^2/2\\varepsilon^2}/(\\sqrt{2\\pi}\\,\\varepsilon)$. What is its peak $\\varphi_\\varepsilon(0)$ at $\\varepsilon=${eps}$? Give 3 decimals.`,
          box ? `箱型の軟化子は $\\varphi_\\varepsilon=\\frac{1}{2\\varepsilon}\\mathbf 1_{[-\\varepsilon,\\varepsilon]}$ です。$\\varepsilon=${eps}$ での高さ $\\varphi_\\varepsilon(0)$ はいくつですか。` : `ガウス型の軟化子は $\\varphi_\\varepsilon(x)=e^{-x^2/2\\varepsilon^2}/(\\sqrt{2\\pi}\\,\\varepsilon)$ です。$\\varepsilon=${eps}$ での山の高さ $\\varphi_\\varepsilon(0)$ を小数第 3 位まで求めてください。`],
        a: box ? { type: 'num', v } : { type: 'num', v, tol: 0.001 },
        hint: ['Unit area: as the width shrinks the height must grow like $1/\\varepsilon$.', '面積は 1 なので、幅が縮むと高さは $1/\\varepsilon$ のように増えます。'],
        sol: [[box ? `The box has width $2\\varepsilon=${n(2 * eps)}$ and area 1, so its height is $1/${n(2 * eps)}=${n(v)}$.` : `$\\varphi_\\varepsilon(0)=1/(\\sqrt{2\\pi}\\cdot${eps})\\approx${v.toFixed(3)}$.`, box ? `箱の幅は $2\\varepsilon=${n(2 * eps)}$ で面積は 1 なので、高さは $1/${n(2 * eps)}=${n(v)}$ です。` : `$\\varphi_\\varepsilon(0)=1/(\\sqrt{2\\pi}\\cdot${eps})\\approx${v.toFixed(3)}$ です。`], ['As $\\varepsilon\\to0$ the height blows up while the area stays 1: no function is the limit, but the pairings converge.', '$\\varepsilon\\to0$ で面積は 1 のまま高さが発散します。極限になる関数はありませんが、対は収束します。']],
        set: { ker: box ? 2 : 1, eps },
      };
    },
    (r) => {
      const form = r.int(0, 3), eps = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5]);
      if (form === 0) {
        const k = r.int(1, 5), v = Math.exp((-eps * eps * k * k) / 2);
        return {
          q: [`With the Gaussian mollifier $\\varphi_\\varepsilon$ at $\\varepsilon=${eps}$, compute $\\langle\\varphi_\\varepsilon,\\cos(${k}x)\\rangle$ to 4 decimals.`, `$\\varepsilon=${eps}$ のガウス型軟化子 $\\varphi_\\varepsilon$ について、$\\langle\\varphi_\\varepsilon,\\cos(${k}x)\\rangle$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['$\\int\\varphi_\\varepsilon(x)e^{ikx}dx$ is the Fourier transform of a Gaussian, again a Gaussian.', '$\\int\\varphi_\\varepsilon(x)e^{ikx}dx$ はガウス関数のフーリエ変換で、やはりガウス関数です。'],
          sol: [[`$\\langle\\varphi_\\varepsilon,\\cos kx\\rangle=\\operatorname{Re}\\int\\varphi_\\varepsilon(x)e^{ikx}dx=e^{-\\varepsilon^2k^2/2}$.`, `$\\langle\\varphi_\\varepsilon,\\cos kx\\rangle=\\operatorname{Re}\\int\\varphi_\\varepsilon(x)e^{ikx}dx=e^{-\\varepsilon^2k^2/2}$ です。`], [`With $\\varepsilon k=${n(eps * k)}$: $e^{-${n((eps * k) ** 2)}/2}=${v.toFixed(4)}$, approaching $\\cos 0=1$ as $\\varepsilon\\to0$.`, `$\\varepsilon k=${n(eps * k)}$ なので $e^{-${n((eps * k) ** 2)}/2}=${v.toFixed(4)}$ で、$\\varepsilon\\to0$ では $\\cos 0=1$ に近づきます。`]],
          set: { ker: 1, eps },
        };
      }
      if (form === 1) {
        const al = r.nz(-4, 4), be = r.int(-3, 3), v = be + (al * eps * eps) / 3;
        return {
          q: [`With the box mollifier $\\varphi_\\varepsilon=\\frac{1}{2\\varepsilon}\\mathbf 1_{[-\\varepsilon,\\varepsilon]}$ at $\\varepsilon=${eps}$, compute $\\langle\\varphi_\\varepsilon,f\\rangle$ for $f(x)=${al}x^2${be ? sgnTerm(be) : ''}$.`, `$\\varepsilon=${eps}$ の箱型軟化子 $\\varphi_\\varepsilon=\\frac{1}{2\\varepsilon}\\mathbf 1_{[-\\varepsilon,\\varepsilon]}$ について、$f(x)=${al}x^2${be ? sgnTerm(be) : ''}$ との対 $\\langle\\varphi_\\varepsilon,f\\rangle$ を求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['The pairing is the average of $f$ over $[-\\varepsilon,\\varepsilon]$.', '対は $[-\\varepsilon,\\varepsilon]$ での $f$ の平均です。'],
          sol: [['The average of $x^2$ over $[-\\varepsilon,\\varepsilon]$ is $\\frac{1}{2\\varepsilon}\\int_{-\\varepsilon}^{\\varepsilon}x^2dx=\\varepsilon^2/3$.', '$[-\\varepsilon,\\varepsilon]$ での $x^2$ の平均は $\\frac{1}{2\\varepsilon}\\int_{-\\varepsilon}^{\\varepsilon}x^2dx=\\varepsilon^2/3$ です。'], [`So $\\langle\\varphi_\\varepsilon,f\\rangle=${be}+${al}\\cdot${n(eps * eps)}/3=${n(v)}$; the error $${n(v - be)}$ is $\\tfrac12 m_2\\varepsilon^2f''(0)$ with $m_2=\\tfrac13$.`, `したがって $\\langle\\varphi_\\varepsilon,f\\rangle=${be}+${al}\\cdot${n(eps * eps)}/3=${n(v)}$ です。誤差 $${n(v - be)}$ は $m_2=\\tfrac13$ とした $\\tfrac12 m_2\\varepsilon^2f''(0)$ です。`]],
          set: { ker: 2, eps },
        };
      }
      const xi = r.int(2, 12), v = Math.sin(eps * xi) / (eps * xi), cosForm = form === 3;
      return {
        q: [cosForm ? `With the box mollifier at $\\varepsilon=${eps}$, compute $\\langle\\varphi_\\varepsilon,\\cos(${xi}x)\\rangle$ to 4 decimals.` : `The box mollifier at $\\varepsilon=${eps}$ has Fourier transform $\\hat\\varphi_\\varepsilon(\\xi)=\\int\\varphi_\\varepsilon(x)e^{-i\\xi x}dx$. Compute $\\hat\\varphi_\\varepsilon(${xi})$ to 4 decimals.`, cosForm ? `$\\varepsilon=${eps}$ の箱型軟化子について、$\\langle\\varphi_\\varepsilon,\\cos(${xi}x)\\rangle$ を小数第 4 位まで求めてください。` : `$\\varepsilon=${eps}$ の箱型軟化子のフーリエ変換は $\\hat\\varphi_\\varepsilon(\\xi)=\\int\\varphi_\\varepsilon(x)e^{-i\\xi x}dx$ です。$\\hat\\varphi_\\varepsilon(${xi})$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: ['Integrate $\\cos(\\xi x)/(2\\varepsilon)$ over $[-\\varepsilon,\\varepsilon]$.', '$\\cos(\\xi x)/(2\\varepsilon)$ を $[-\\varepsilon,\\varepsilon]$ で積分します。'],
        sol: [['The box is even, so only the cosine part survives: $\\frac{1}{2\\varepsilon}\\int_{-\\varepsilon}^{\\varepsilon}\\cos(\\xi x)dx=\\frac{\\sin(\\varepsilon\\xi)}{\\varepsilon\\xi}$.', '箱は偶関数なので余弦の部分だけが残り、$\\frac{1}{2\\varepsilon}\\int_{-\\varepsilon}^{\\varepsilon}\\cos(\\xi x)dx=\\frac{\\sin(\\varepsilon\\xi)}{\\varepsilon\\xi}$ です。'], [`At $\\varepsilon\\xi=${n(eps * xi)}$ this is $${v.toFixed(4)}$. As $\\varepsilon\\to0$ it tends to $1=\\hat\\delta(\\xi)$ at every frequency.`, `$\\varepsilon\\xi=${n(eps * xi)}$ では $${v.toFixed(4)}$ です。$\\varepsilon\\to0$ ではどの周波数でも $1=\\hat\\delta(\\xi)$ に近づきます。`]],
        set: { ker: 2, eps },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const b = r.int(1, 3);
        return {
          q: [`The box mollifier of half-width $a$ is $\\frac{1}{2a}\\mathbf 1_{[-a,a]}$. Find its pairing with $f(x)=e^{${b === 1 ? '' : b}x}$ as a function of $a$.`, `半幅 $a$ の箱型軟化子は $\\frac{1}{2a}\\mathbf 1_{[-a,a]}$ です。$f(x)=e^{${b === 1 ? '' : b}x}$ との対を $a$ の関数として求めてください。`],
          a: { type: 'expr', v: `(exp(${b}*a)-exp(-${b}*a))/(2*${b}*a)`, vars: ['a'], dom: { a: [0.2, 2] }, lhs: ['$\\langle\\varphi_a,f\\rangle=$', '$\\langle\\varphi_a,f\\rangle=$'] },
          hint: ['Average $e^{bx}$ over $[-a,a]$.', '$e^{bx}$ を $[-a,a]$ で平均します。'],
          sol: [[`$\\frac{1}{2a}\\int_{-a}^{a}e^{${b}x}dx=\\frac{e^{${b}a}-e^{-${b}a}}{2\\cdot${b}a}=\\frac{\\sinh(${b}a)}{${b}a}$.`, `$\\frac{1}{2a}\\int_{-a}^{a}e^{${b}x}dx=\\frac{e^{${b}a}-e^{-${b}a}}{2\\cdot${b}a}=\\frac{\\sinh(${b}a)}{${b}a}$ です。`], [`As $a\\to0$, $\\sinh(${b}a)/(${b}a)\\to1=f(0)$, with error $\\tfrac{${b * b}}{6}a^2$ to leading order: $\\tfrac12 m_2a^2f''(0)$ with $m_2=\\tfrac13$.`, `$a\\to0$ で $\\sinh(${b}a)/(${b}a)\\to1=f(0)$ となり、誤差の主要項は $\\tfrac{${b * b}}{6}a^2$ です。これは $m_2=\\tfrac13$ とした $\\tfrac12 m_2a^2f''(0)$ です。`]],
        };
      }
      if (form === 1) {
        const k = r.int(2, 5), eps = r.pick([0.1, 0.15, 0.2, 0.25, 0.3]), val = r4(Math.exp((-eps * eps * k * k) / 2)), v = Math.sqrt(-2 * Math.log(val)) / k;
        return {
          q: [`For which $\\varepsilon$ does the Gaussian mollifier give $\\langle\\varphi_\\varepsilon,\\cos(${k}x)\\rangle=${val}$? Give 2 decimals.`, `ガウス型軟化子で $\\langle\\varphi_\\varepsilon,\\cos(${k}x)\\rangle=${val}$ となる $\\varepsilon$ はいくつですか。小数第 2 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.006 },
          hint: ['The pairing is $e^{-\\varepsilon^2k^2/2}$; take logarithms.', '対は $e^{-\\varepsilon^2k^2/2}$ です。対数をとります。'],
          sol: [[`$e^{-\\varepsilon^2\\cdot${k * k}/2}=${val}$ gives $\\varepsilon^2=-2\\ln(${val})/${k * k}=${n(-2 * Math.log(val) / (k * k))}$.`, `$e^{-\\varepsilon^2\\cdot${k * k}/2}=${val}$ から $\\varepsilon^2=-2\\ln(${val})/${k * k}=${n(-2 * Math.log(val) / (k * k))}$ です。`], [`So $\\varepsilon\\approx${v.toFixed(2)}$. Higher frequencies need narrower kernels to reach the same accuracy: the error depends on $\\varepsilon k$.`, `したがって $\\varepsilon\\approx${v.toFixed(2)}$ です。周波数が高いほど、同じ精度に達するにはより狭い核が必要です。誤差は $\\varepsilon k$ で決まります。`]],
          set: { ker: 1, eps },
        };
      }
      if (form === 2) {
        const x0 = r.pick([0.5, 1, 2]), opts = [['It oscillates between about $\\pm' + n(Math.round((1 / (Math.PI * x0)) * 1000) / 1000) + '$ and has no limit', `約 $\\pm${n(Math.round((1 / (Math.PI * x0)) * 1000) / 1000)}$ の間で振動し、極限をもちません`], ['It tends to $0$', '$0$ に近づきます'], ['It tends to $+\\infty$', '$+\\infty$ に発散します'], [`It tends to $1/(${x0}\\pi)$`, `$1/(${x0}\\pi)$ に近づきます`]];
        return {
          q: [`The Dirichlet kernels $\\varphi_\\varepsilon(x)=\\sin(x/\\varepsilon)/(\\pi x)$ converge to $\\delta$ in the sense of distributions. What does $\\varphi_\\varepsilon(${x0})$ do as $\\varepsilon\\to0$?`, `ディリクレ核 $\\varphi_\\varepsilon(x)=\\sin(x/\\varepsilon)/(\\pi x)$ は超関数の意味で $\\delta$ に収束します。$\\varepsilon\\to0$ のとき $\\varphi_\\varepsilon(${x0})$ はどうなりますか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['At a fixed $x\\neq0$ only the numerator changes with $\\varepsilon$.', '固定した $x\\neq0$ では、$\\varepsilon$ とともに変わるのは分子だけです。'],
          sol: [[`At $x=${x0}$, $\\varphi_\\varepsilon(${x0})=\\sin(${x0}/\\varepsilon)/(${x0}\\pi)$, and $\\sin(${x0}/\\varepsilon)$ sweeps through $[-1,1]$ infinitely often.`, `$x=${x0}$ では $\\varphi_\\varepsilon(${x0})=\\sin(${x0}/\\varepsilon)/(${x0}\\pi)$ で、$\\sin(${x0}/\\varepsilon)$ は $[-1,1]$ を無限回往復します。`], ['So there is no pointwise limit, even though $\\langle\\varphi_\\varepsilon,f\\rangle\\to f(0)$ for every test function: the oscillations cancel against the smooth $f$ (Riemann and Lebesgue).', 'したがって各点の極限はありませんが、どのテスト関数でも $\\langle\\varphi_\\varepsilon,f\\rangle\\to f(0)$ です。振動が滑らかな $f$ に対して打ち消し合うからです（リーマン・ルベーグ）。']],
          set: { ker: 3, eps: 0.05 },
        };
      }
      const c0 = r.int(-2, 3), c2 = r.nz(-3, 3), c4 = r.nz(-2, 2), eps = r.pick([0.2, 0.25, 0.4, 0.5]), v = c0 + c2 * eps * eps + 3 * c4 * eps ** 4;
      return {
        q: [`For the Gaussian mollifier at $\\varepsilon=${eps}$, compute $\\langle\\varphi_\\varepsilon,f\\rangle$ exactly for $f(x)=${polyTeX([c0, 0, c2, 0, c4])}$. (The Gaussian moments are $\\int x^2\\varphi_\\varepsilon=\\varepsilon^2$ and $\\int x^4\\varphi_\\varepsilon=3\\varepsilon^4$.)`, `$\\varepsilon=${eps}$ のガウス型軟化子について、$f(x)=${polyTeX([c0, 0, c2, 0, c4])}$ との対 $\\langle\\varphi_\\varepsilon,f\\rangle$ を厳密に求めてください（ガウス関数のモーメントは $\\int x^2\\varphi_\\varepsilon=\\varepsilon^2$、$\\int x^4\\varphi_\\varepsilon=3\\varepsilon^4$ です）。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['Pair term by term; the kernel has unit mass.', '項ごとに対をとります。核の質量は 1 です。'],
        sol: [[`$\\langle\\varphi_\\varepsilon,f\\rangle=${c0}+(${c2})\\varepsilon^2+(${c4})\\cdot3\\varepsilon^4=${c0}+${n(c2 * eps * eps)}+${n(3 * c4 * eps ** 4)}$.`, `$\\langle\\varphi_\\varepsilon,f\\rangle=${c0}+(${c2})\\varepsilon^2+(${c4})\\cdot3\\varepsilon^4=${c0}+${n(c2 * eps * eps)}+${n(3 * c4 * eps ** 4)}$ です。`], [`That is $${n(v)}$. The $\\varepsilon^2$ term is $\\tfrac12 m_2\\varepsilon^2f''(0)$ with $m_2=1$, and the next correction is of order $\\varepsilon^4$.`, `値は $${n(v)}$ です。$\\varepsilon^2$ の項は $m_2=1$ とした $\\tfrac12 m_2\\varepsilon^2f''(0)$ で、次の補正は $\\varepsilon^4$ の程度です。`]],
        set: { ker: 1, eps },
      };
    },
  ];

  /* ---------------- dist-derivative ---------------- */
  const gaussAt = (x) => Math.exp(-x * x);
  Q['dist-derivative'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.int(1, 4), a = r.int(-1, 2), v = (p + a) * gaussAt(a);
        return {
          q: [`Let $H$ be the Heaviside step and $\\varphi(x)=(${p}+x)e^{-x^2}$. Using $\\langle T',\\varphi\\rangle=-\\langle T,\\varphi'\\rangle$, compute $\\langle \\tfrac{d}{dx}H(x${a ? sgnTerm(-a) : ''}),\\varphi\\rangle$ to 4 decimals.`, `$H$ をヘヴィサイドの階段関数、$\\varphi(x)=(${p}+x)e^{-x^2}$ とします。$\\langle T',\\varphi\\rangle=-\\langle T,\\varphi'\\rangle$ を使って $\\langle \\tfrac{d}{dx}H(x${a ? sgnTerm(-a) : ''}),\\varphi\\rangle$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['$-\\int_a^\\infty\\varphi\'(x)\\,dx$, and $\\varphi$ vanishes at infinity.', '$-\\int_a^\\infty\\varphi\'(x)\\,dx$ を計算します。$\\varphi$ は無限遠で消えます。'],
          sol: [[`$-\\int H(x${a ? sgnTerm(-a) : ''})\\varphi'(x)dx=-\\int_{${a}}^{\\infty}\\varphi'(x)dx=\\varphi(${a})$.`, `$-\\int H(x${a ? sgnTerm(-a) : ''})\\varphi'(x)dx=-\\int_{${a}}^{\\infty}\\varphi'(x)dx=\\varphi(${a})$ です。`], [`$\\varphi(${a})=${p + a}e^{-${a * a}}=${v.toFixed(4)}$: the derivative of a unit step at $${a}$ is $\\delta_{${a}}$.`, `$\\varphi(${a})=${p + a}e^{-${a * a}}=${v.toFixed(4)}$ です。点 $${a}$ での単位の段差の導関数は $\\delta_{${a}}$ です。`]],
          set: { fn: 0, k: 1 },
        };
      }
      if (form === 1) {
        const cases = [
          [['$|x|\'\'$', '$|x|\'\'$'], ['$2\\delta$', '$2\\delta$'], [['$\\delta$', '$\\delta$'], ['$0$', '$0$'], ['$\\operatorname{sgn}x$', '$\\operatorname{sgn}x$']], { fn: 1, k: 2 }, ['$|x|\'=\\operatorname{sgn}x$ jumps from $-1$ to $1$, a jump of 2.', '$|x|\'=\\operatorname{sgn}x$ は $-1$ から $1$ へ、大きさ 2 だけ跳びます。']],
          [['$H\'$', '$H\'$'], ['$\\delta$', '$\\delta$'], [['$0$', '$0$'], ['$H$', '$H$'], ['$2\\delta$', '$2\\delta$']], { fn: 0, k: 1 }, ['$H$ jumps by 1 at the origin and is constant elsewhere.', '$H$ は原点で 1 だけ跳び、ほかでは定数です。']],
          [['$x_+\'\'$ (with $x_+=\\max(x,0)$)', '$x_+\'\'$（$x_+=\\max(x,0)$）'], ['$\\delta$', '$\\delta$'], [['$H$', '$H$'], ['$0$', '$0$'], ['$2\\delta$', '$2\\delta$']], { fn: 3, k: 2 }, ['$x_+\'=H$, which jumps by 1.', '$x_+\'=H$ で、これは 1 だけ跳びます。']],
          [['$H\'\'$', '$H\'\'$'], ['$\\delta\'$', '$\\delta\'$'], [['$0$', '$0$'], ['$\\delta$', '$\\delta$'], ['$-\\delta$', '$-\\delta$']], { fn: 0, k: 2 }, ['$H\'=\\delta$, and differentiating again gives the derivative of the delta.', '$H\'=\\delta$ で、もう一度微分するとデルタの導関数になります。']],
        ];
        const [w, ans, wrong, set, why] = r.pick(cases);
        return {
          q: [`As distributions, what is ${w[0]}?`, `超関数として、${w[1]} は何ですか。`],
          a: { type: 'choice', opts: [ans, ...wrong], v: 0 },
          hint: ['The derivative of a jump of size $J$ is $J\\,\\delta$ at the jump.', '大きさ $J$ の跳びの導関数は、その点での $J\\,\\delta$ です。'],
          sol: [why, [`So the answer is ${ans[0]}; integrating against a test function confirms it by integration by parts.`, `したがって答えは ${ans[1]} です。テスト関数に対して部分積分すると確かめられます。`]],
          set,
        };
      }
      const a = r.int(-2, 2), p = r.int(-3, 3), q = r.int(-3, 3), m = r.int(-3, 3), nn = r.int(-3, 3), v = m * a + nn - (p * a + q);
      return {
        q: [`$f(x)=${polyTeX([q, p])}$ for $x<${a}$ and $f(x)=${polyTeX([nn, m])}$ for $x>${a}$. Its distributional derivative is a function plus $c\\,\\delta_{${a}}$. Find $c$.`, `$x<${a}$ で $f(x)=${polyTeX([q, p])}$、$x>${a}$ で $f(x)=${polyTeX([nn, m])}$ とします。超関数としての導関数は、関数と $c\\,\\delta_{${a}}$ の和です。$c$ を求めてください。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['The coefficient is the size of the jump: right limit minus left limit.', '係数は跳びの大きさ、つまり右極限から左極限を引いたものです。'],
        sol: [[`Right limit at $${a}$: $${m * a + nn}$. Left limit: $${p * a + q}$.`, `$${a}$ での右極限は $${m * a + nn}$、左極限は $${p * a + q}$ です。`], [`$c=${m * a + nn}-(${p * a + q})=${v}$${v === 0 ? ': $f$ is continuous there and no delta appears' : ''}.`, `$c=${m * a + nn}-(${p * a + q})=${v}$ です${v === 0 ? '。$f$ はそこで連続なので、デルタは現れません' : ''}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick([0, 0.5, 1, 1.5]), v = 2 * gaussAt(s);
        return {
          q: [`Compute $\\langle |x|'',\\varphi\\rangle=\\int|x|\\,\\varphi''(x)\\,dx$ for $\\varphi(x)=e^{-(x${s ? sgnTerm(-s) : ''})^2}$, to 4 decimals.`, `$\\varphi(x)=e^{-(x${s ? sgnTerm(-s) : ''})^2}$ について $\\langle |x|'',\\varphi\\rangle=\\int|x|\\,\\varphi''(x)\\,dx$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['$|x|\'\'=2\\delta$.', '$|x|\'\'=2\\delta$ です。'],
          sol: [['Integrating by parts twice on each half line, the boundary terms at $0$ leave $2\\varphi(0)$: indeed $|x|\'\'=2\\delta$.', '各半直線で 2 回部分積分すると、$0$ での境界項から $2\\varphi(0)$ が残ります。実際 $|x|\'\'=2\\delta$ です。'], [`$2\\varphi(0)=2e^{-${n(s * s)}}=${v.toFixed(4)}$.`, `$2\\varphi(0)=2e^{-${n(s * s)}}=${v.toFixed(4)}$ です。`]],
          set: { fn: 1, k: 2 },
        };
      }
      if (form === 1) {
        const J = r.pick([-1.5, -1, -0.5, 0.5, 1, 1.5]), a = r.pick([0.5, 1, 1.5, -0.5, -1]), v = J * gaussAt(a);
        return {
          q: [`Let $g(x)=x^2${cfp(J)}H(x${sgnTerm(-a)})$ and $\\varphi(x)=e^{-x^2}$. Compute $\\langle g',\\varphi\\rangle$ to 4 decimals.`, `$g(x)=x^2${cfp(J)}H(x${sgnTerm(-a)})$、$\\varphi(x)=e^{-x^2}$ とします。$\\langle g',\\varphi\\rangle$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['$g\'=2x+J\\,\\delta_a$; the regular part pairs with an odd function.', '$g\'=2x+J\\,\\delta_a$ です。正則な部分は奇関数との積になります。'],
          sol: [[`$g'=2x${cfp(J)}\\delta_{${a}}$. The regular part gives $\\int 2x e^{-x^2}dx=0$ by symmetry.`, `$g'=2x${cfp(J)}\\delta_{${a}}$ です。正則な部分は対称性から $\\int 2x e^{-x^2}dx=0$ を与えます。`], [`The jump gives $${J}\\,\\varphi(${a})=${J}e^{-${n(a * a)}}=${v.toFixed(4)}$.`, `跳びは $${J}\\,\\varphi(${a})=${J}e^{-${n(a * a)}}=${v.toFixed(4)}$ を与えます。`]],
          set: { fn: 2, k: 1, J, a },
        };
      }
      const al = r.nz(-3, 3), be = r.nz(-3, 3), p = r.pick([-1, -0.5, 0.5, 1]), q = r.pick([1.5, 2, -1.5, -2]), v = 2 * al * gaussAt(p) + 2 * be * gaussAt(q);
      return {
        q: [`Compute $\\langle f'',\\varphi\\rangle$ for $f(x)=${cf(al)}|x${sgnTerm(-p)}|${cfp(be)}|x${sgnTerm(-q)}|$ and $\\varphi(x)=e^{-x^2}$, to 4 decimals.`, `$f(x)=${cf(al)}|x${sgnTerm(-p)}|${cfp(be)}|x${sgnTerm(-q)}|$、$\\varphi(x)=e^{-x^2}$ について $\\langle f'',\\varphi\\rangle$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: ['$f$ is piecewise linear, so $f\'\'$ is a sum of deltas at the kinks, weighted by the change of slope.', '$f$ は区分的に 1 次なので、$f\'\'$ は折れ目でのデルタの和で、重みは傾きの変化です。'],
        sol: [[`$|x-c|''=2\\delta_c$, so $f''=${2 * al}\\,\\delta_{${p}}${2 * be < 0 ? '' : '+'}${2 * be}\\,\\delta_{${q}}$.`, `$|x-c|''=2\\delta_c$ なので $f''=${2 * al}\\,\\delta_{${p}}${2 * be < 0 ? '' : '+'}${2 * be}\\,\\delta_{${q}}$ です。`], [`$\\langle f'',\\varphi\\rangle=${2 * al}e^{-${n(p * p)}}${2 * be < 0 ? '' : '+'}${2 * be}e^{-${n(q * q)}}=${v.toFixed(4)}$.`, `$\\langle f'',\\varphi\\rangle=${2 * al}e^{-${n(p * p)}}${2 * be < 0 ? '' : '+'}${2 * be}e^{-${n(q * q)}}=${v.toFixed(4)}$ です。`]],
        set: { fn: 1, k: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.nz(-3, 3), p = r.int(-3, 3), s = r.pick([0, 0.5, 1, -0.5, -1]), v = -gaussAt(s) * (m + 2 * s * p);
        return {
          q: [`The derivative of the delta acts by $\\langle\\delta',\\varphi\\rangle=-\\varphi'(0)$. Compute $\\langle H'',\\varphi\\rangle$ for $\\varphi(x)=(${polyTeX([p, m])})\\,e^{-(x${s ? sgnTerm(-s) : ''})^2}$, to 4 decimals.`, `デルタの導関数は $\\langle\\delta',\\varphi\\rangle=-\\varphi'(0)$ として作用します。$\\varphi(x)=(${polyTeX([p, m])})\\,e^{-(x${s ? sgnTerm(-s) : ''})^2}$ について $\\langle H'',\\varphi\\rangle$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['$H\'\'=\\delta\'$, so you need $\\varphi\'(0)$; use the product rule.', '$H\'\'=\\delta\'$ なので $\\varphi\'(0)$ が必要です。積の微分法則を使います。'],
          sol: [[`$\\varphi'(x)=\\big(${m}-2(x${s ? sgnTerm(-s) : ''})(${polyTeX([p, m])})\\big)e^{-(x${s ? sgnTerm(-s) : ''})^2}$, so $\\varphi'(0)=(${m}+2\\cdot${n(s)}\\cdot${p})e^{-${n(s * s)}}$.`, `$\\varphi'(x)=\\big(${m}-2(x${s ? sgnTerm(-s) : ''})(${polyTeX([p, m])})\\big)e^{-(x${s ? sgnTerm(-s) : ''})^2}$ なので $\\varphi'(0)=(${m}+2\\cdot${n(s)}\\cdot${p})e^{-${n(s * s)}}$ です。`], [`$\\langle H'',\\varphi\\rangle=\\int H\\varphi''=-\\varphi'(0)=${v.toFixed(4)}$: the dipole $\\delta'$ measures the slope, not the value.`, `$\\langle H'',\\varphi\\rangle=\\int H\\varphi''=-\\varphi'(0)=${v.toFixed(4)}$ です。双極子 $\\delta'$ は値ではなく傾きを測ります。`]],
          set: { fn: 0, k: 2 },
        };
      }
      if (form === 1) {
        const A = r.nz(-3, 3), B = r.nz(-3, 3), b = r.int(1, 4);
        return {
          q: [`Let $T(x)=H(x)\\,(${A}\\cos ${b}x${B < 0 ? '' : '+'}${B}\\sin ${b}x)$. Then $T''=R(x)H(x)+\\alpha\\,\\delta+\\beta\\,\\delta'$ for a smooth $R$. Find $\\alpha$ and $\\beta$.`, `$T(x)=H(x)\\,(${A}\\cos ${b}x${B < 0 ? '' : '+'}${B}\\sin ${b}x)$ とします。滑らかな $R$ を用いて $T''=R(x)H(x)+\\alpha\\,\\delta+\\beta\\,\\delta'$ と書けます。$\\alpha$ と $\\beta$ を求めてください。`],
          a: { type: 'tuple', v: [B * b, A], labels: ['$\\alpha$', '$\\beta$'], tol: 1e-6 },
          hint: ['$(Hu)\'=Hu\'+u(0)\\,\\delta$ for smooth $u$, since $u\\,\\delta=u(0)\\,\\delta$.', '滑らかな $u$ について $(Hu)\'=Hu\'+u(0)\\,\\delta$ です（$u\\,\\delta=u(0)\\,\\delta$ だからです）。'],
          sol: [[`With $u=${A}\\cos ${b}x${B < 0 ? '' : '+'}${B}\\sin ${b}x$: $T'=Hu'+u(0)\\delta=Hu'+${A}\\,\\delta$.`, `$u=${A}\\cos ${b}x${B < 0 ? '' : '+'}${B}\\sin ${b}x$ とすると $T'=Hu'+u(0)\\delta=Hu'+${A}\\,\\delta$ です。`], [`Again: $T''=Hu''+u'(0)\\,\\delta+${A}\\,\\delta'$ with $u'(0)=${B}\\cdot${b}=${B * b}$.`, `もう一度微分すると $T''=Hu''+u'(0)\\,\\delta+${A}\\,\\delta'$ で、$u'(0)=${B}\\cdot${b}=${B * b}$ です。`], [`So $\\alpha=${B * b}$, $\\beta=${A}$: the jump in $T$ gives the dipole, the jump in $T'$ gives the delta.`, `したがって $\\alpha=${B * b}$、$\\beta=${A}$ です。$T$ の跳びが双極子を、$T'$ の跳びがデルタを生みます。`]],
        };
      }
      const nn = r.int(2, 4), c = r.nz(-4, 4), sub = r.chance(0.5);
      if (sub) return {
        q: [`Let $T(x)=H(x)\\,(x^{${nn}}${c < 0 ? '' : '+'}${c}x)$. Then $T''=R(x)H(x)+\\kappa\\,\\delta$. Find $R(x)$ for $x>0$.`, `$T(x)=H(x)\\,(x^{${nn}}${c < 0 ? '' : '+'}${c}x)$ とします。$T''=R(x)H(x)+\\kappa\\,\\delta$ と書けます。$x>0$ での $R(x)$ を求めてください。`],
        a: { type: 'expr', v: `${nn * (nn - 1)}*x^${nn - 2}`, vars: ['x'], lhs: ['$R(x)=$', '$R(x)=$'] },
        hint: ['Away from the origin the distributional derivative is the ordinary one.', '原点から離れたところでは、超関数としての導関数はふつうの導関数です。'],
        sol: [[`For $x>0$, $T=x^{${nn}}${c < 0 ? '' : '+'}${c}x$, so $T''=${nn * (nn - 1)}x^{${nn - 2}}$ there.`, `$x>0$ では $T=x^{${nn}}${c < 0 ? '' : '+'}${c}x$ なので、そこで $T''=${nn * (nn - 1)}x^{${nn - 2}}$ です。`], [`The singular part sits at $0$: $T'$ jumps by $${c}$ there, so $\\kappa=${c}$, invisible to any pointwise formula.`, `特異な部分は $0$ にあり、そこで $T'$ が $${c}$ だけ跳ぶので $\\kappa=${c}$ です。これは各点の式からは見えません。`]],
      };
      return {
        q: [`Let $T(x)=H(x)\\,(x^{${nn}}${c < 0 ? '' : '+'}${c}x)$. Then $T''=R(x)H(x)+\\kappa\\,\\delta$. Find $\\kappa$.`, `$T(x)=H(x)\\,(x^{${nn}}${c < 0 ? '' : '+'}${c}x)$ とします。$T''=R(x)H(x)+\\kappa\\,\\delta$ と書けます。$\\kappa$ を求めてください。`],
        a: { type: 'num', v: c, tol: 1e-6 },
        hint: ['$T$ is continuous, but $T\'$ jumps at $0$.', '$T$ は連続ですが、$T\'$ は $0$ で跳びます。'],
        sol: [[`$T(0^\\pm)=0$, so $T'=H(x)(${nn}x^{${nn - 1}}${c < 0 ? '' : '+'}${c})$ with no delta.`, `$T(0^\\pm)=0$ なので、$T'=H(x)(${nn}x^{${nn - 1}}${c < 0 ? '' : '+'}${c})$ でデルタはありません。`], [`$T'$ jumps from $0$ to $${c}$ at the origin, so $T''$ contains $${c}\\,\\delta$: $\\kappa=${c}$.`, `$T'$ は原点で $0$ から $${c}$ へ跳ぶので、$T''$ は $${c}\\,\\delta$ を含みます。$\\kappa=${c}$ です。`]],
      };
    },
  ];

  /* ---------------- dist-green ---------------- */
  const QS = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2];
  const lnInv = (x) => Math.log(1 / x);
  const green1 = (x, s) => (x <= s ? x * (1 - s) : s * (1 - x));
  Q['dist-green'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 3), qs = Array.from({ length: k }, () => r.pick(QS)), v = qs.reduce((s, x) => s + x, 0), set = { n: k, bc: 0 };
        qs.forEach((q, i) => { set[`q${i + 1}`] = q; });
        return {
          q: [`Point sources $${qs.map((q, i) => `q_${i + 1}=${q}`).join(',\\ ')}$ sit inside the unit disc, and $-\\Delta u=\\sum_j q_j\\delta_{s_j}$ with $u=0$ on the rim. What is the outward flux $-\\oint_{|x|=1}\\partial_r u\\,d\\theta$?`, `単位円板の中に点源 $${qs.map((q, i) => `q_${i + 1}=${q}`).join(',\\ ')}$ があり、$-\\Delta u=\\sum_j q_j\\delta_{s_j}$、縁で $u=0$ です。外向きの流束 $-\\oint_{|x|=1}\\partial_r u\\,d\\theta$ はいくつですか。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Integrate $-\\Delta u$ over the disc and use the divergence theorem.', '$-\\Delta u$ を円板で積分し、発散定理を使います。'],
          sol: [['$-\\oint\\partial_r u\\,d\\theta=-\\int_{|x|<1}\\Delta u\\,dx=\\sum_j q_j\\langle\\delta_{s_j},1\\rangle$.', '$-\\oint\\partial_r u\\,d\\theta=-\\int_{|x|<1}\\Delta u\\,dx=\\sum_j q_j\\langle\\delta_{s_j},1\\rangle$ です。'], [`So the flux is $${qs.join('+').replace(/\+-/g, '-')}=${n(v)}$, wherever the sources are: Gauss's law.`, `したがって流束は源の位置によらず $${qs.join('+').replace(/\+-/g, '-')}=${n(v)}$ です。ガウスの法則です。`]],
          set,
        };
      }
      if (form === 1) {
        const q = r.pick([1, 2, 3, 4]), r1 = r.pick([0.1, 0.2, 0.25]), r2 = r.pick([0.5, 0.8, 1]), v = (q / (2 * Math.PI)) * Math.log(r2 / r1);
        return {
          q: [`In the plane, a point source of strength $${q}$ has potential $\\Phi(x)=-\\frac{${q}}{2\\pi}\\ln|x|$ (it solves $-\\Delta\\Phi=${q}\\,\\delta$). Find $\\Phi$ at distance $${r1}$ minus $\\Phi$ at distance $${r2}$, to 4 decimals.`, `平面で強さ $${q}$ の点源のポテンシャルは $\\Phi(x)=-\\frac{${q}}{2\\pi}\\ln|x|$ です（$-\\Delta\\Phi=${q}\\,\\delta$ を解きます）。距離 $${r1}$ での $\\Phi$ から距離 $${r2}$ での $\\Phi$ を引いた値を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['Subtract the logarithms.', '対数の差をとります。'],
          sol: [[`$\\Phi(${r1})-\\Phi(${r2})=\\frac{${q}}{2\\pi}\\ln\\frac{${r2}}{${r1}}$.`, `$\\Phi(${r1})-\\Phi(${r2})=\\frac{${q}}{2\\pi}\\ln\\frac{${r2}}{${r1}}$ です。`], [`$=${v.toFixed(4)}$. The potential grows without bound near the source, but only logarithmically, so it is locally integrable and defines a distribution.`, `値は $${v.toFixed(4)}$ です。ポテンシャルは源の近くで限りなく大きくなりますが、対数的にすぎないので局所可積分で、超関数を定めます。`]],
        };
      }
      const s = r.pick([0.2, 0.25, 0.4, 0.5, 0.625, 0.8]), v = 1 / s;
      return {
        q: [`A source at distance $|s|=${s}$ from the center of the unit disc has its image point at $s^*=s/|s|^2$. How far is $s^*$ from the center?`, `単位円板の中心から距離 $|s|=${s}$ にある源の鏡像点は $s^*=s/|s|^2$ です。$s^*$ は中心からどれだけ離れていますか。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['Inversion in the unit circle sends radius $\\rho$ to $1/\\rho$.', '単位円に関する反転は半径 $\\rho$ を $1/\\rho$ に移します。'],
        sol: [[`$|s^*|=|s|/|s|^2=1/|s|=1/${s}=${n(v)}$.`, `$|s^*|=|s|/|s|^2=1/|s|=1/${s}=${n(v)}$ です。`], ['The image lies outside the disc, so the correction it produces is harmonic inside and can be added without changing $-\\Delta u$.', '鏡像点は円板の外にあるので、それが生む補正は内部で調和であり、$-\\Delta u$ を変えずに足せます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 3), qs = Array.from({ length: k }, () => r.pick(QS)), rs = Array.from({ length: k }, () => r.pick([0.2, 0.25, 0.4, 0.5, 0.8])), v = qs.reduce((s, q, i) => s + (q * lnInv(rs[i])) / (2 * Math.PI), 0), set = { n: k, bc: 0 };
        qs.forEach((q, i) => { set[`q${i + 1}`] = q; });
        return {
          q: [`For the unit disc with $u=0$ on the rim, $G(0,s)=\\frac{1}{2\\pi}\\ln\\frac{1}{|s|}$. Sources ${qs.map((q, i) => `$q_${i + 1}=${q}$ at $|s_${i + 1}|=${rs[i]}$`).join(', ')}. Find $u(0)$ to 4 decimals.`, `縁で $u=0$ の単位円板では $G(0,s)=\\frac{1}{2\\pi}\\ln\\frac{1}{|s|}$ です。源は ${qs.map((q, i) => `$|s_${i + 1}|=${rs[i]}$ にある $q_${i + 1}=${q}$`).join('、')} です。$u(0)$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['Superpose: $u=\\sum_j q_j G(\\cdot,s_j)$.', '重ね合わせます：$u=\\sum_j q_j G(\\cdot,s_j)$。'],
          sol: [[`$u(0)=\\frac{1}{2\\pi}\\big(${qs.map((q, i) => `${q}\\ln\\frac{1}{${rs[i]}}`).join('+').replace(/\+-/g, '-')}\\big)$.`, `$u(0)=\\frac{1}{2\\pi}\\big(${qs.map((q, i) => `${q}\\ln\\frac{1}{${rs[i]}}`).join('+').replace(/\+-/g, '-')}\\big)$ です。`], [`$=${v.toFixed(4)}$. Only the distances matter at the center, by rotational symmetry.`, `値は $${v.toFixed(4)}$ です。回転対称性により、中心では距離だけが効きます。`]],
          set,
        };
      }
      if (form === 1) {
        const s = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75]), x = r.pick([0.1, 0.3, 0.5, 0.7, 0.9].filter((t) => t !== s)), v = green1(x, s);
        return {
          q: [`On $[0,1]$ the problem $-u''=\\delta_s$, $u(0)=u(1)=0$ has the Green's function $G(x,s)$. Find $G(${x},${s})$.`, `$[0,1]$ 上の問題 $-u''=\\delta_s$、$u(0)=u(1)=0$ にはグリーン関数 $G(x,s)$ があります。$G(${x},${s})$ を求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['$G$ is linear on each side of $s$, zero at both ends, continuous, and its slope drops by 1 at $s$.', '$G$ は $s$ の両側で 1 次式、両端で 0、連続で、$s$ で傾きが 1 だけ下がります。'],
          sol: [['$G(x,s)=x(1-s)$ for $x\\le s$ and $s(1-x)$ for $x\\ge s$: slopes $1-s$ and $-s$ differ by 1, so $-G\'\'=\\delta_s$.', '$x\\le s$ で $G(x,s)=x(1-s)$、$x\\ge s$ で $s(1-x)$ です。傾き $1-s$ と $-s$ の差が 1 なので $-G\'\'=\\delta_s$ です。'], [`Here $x${x < s ? '<' : '>'}s$, so $G=${x < s ? `${x}(1-${s})` : `${s}(1-${x})`}=${n(v)}$.`, `ここでは $x${x < s ? '<' : '>'}s$ なので $G=${x < s ? `${x}(1-${s})` : `${s}(1-${x})`}=${n(v)}$ です。`]],
        };
      }
      const s1 = r.pick([0.2, 0.25, 0.4]), s2 = r.pick([0.6, 0.75, 0.8]), q1 = r.nz(-3, 3), q2 = r.nz(-3, 3), x = r.pick([0.1, 0.5, 0.9]), v = q1 * green1(x, s1) + q2 * green1(x, s2);
      return {
        q: [`On $[0,1]$ with $u(0)=u(1)=0$, solve $-u''=${cf(q1)}\\delta_{${s1}}${cfp(q2)}\\delta_{${s2}}$ and give $u(${x})$.`, `$[0,1]$ 上で $u(0)=u(1)=0$ のもと $-u''=${cf(q1)}\\delta_{${s1}}${cfp(q2)}\\delta_{${s2}}$ を解き、$u(${x})$ を求めてください。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['$u=q_1G(\\cdot,s_1)+q_2G(\\cdot,s_2)$ with $G(x,s)=x(1-s)$ for $x\\le s$, $s(1-x)$ after.', '$u=q_1G(\\cdot,s_1)+q_2G(\\cdot,s_2)$ で、$G(x,s)$ は $x\\le s$ で $x(1-s)$、それ以降で $s(1-x)$ です。'],
        sol: [[`$G(${x},${s1})=${n(green1(x, s1))}$ and $G(${x},${s2})=${n(green1(x, s2))}$.`, `$G(${x},${s1})=${n(green1(x, s1))}$、$G(${x},${s2})=${n(green1(x, s2))}$ です。`], [`$u(${x})=${q1}\\cdot${n(green1(x, s1))}${q2 < 0 ? '' : '+'}${q2}\\cdot${n(green1(x, s2))}=${n(v)}$: the solution is a tent for each source, added up.`, `$u(${x})=${q1}\\cdot${n(green1(x, s1))}${q2 < 0 ? '' : '+'}${q2}\\cdot${n(green1(x, s2))}=${n(v)}$ です。解は源ごとのテント形の和です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const sub = r.int(0, 1), k = r.int(1, 5);
        const v = sub === 0 ? `${k}*x*(1-x)/2` : `${k}*(x-x^3)/6`;
        return {
          q: [sub === 0 ? `Using $u(x)=\\int_0^1G(x,s)f(s)\\,ds$, solve $-u''=${k}$ on $[0,1]$ with $u(0)=u(1)=0$.` : `Using $u(x)=\\int_0^1G(x,s)f(s)\\,ds$, solve $-u''=${k === 1 ? '' : k}x$ on $[0,1]$ with $u(0)=u(1)=0$.`, sub === 0 ? `$u(x)=\\int_0^1G(x,s)f(s)\\,ds$ を使って、$[0,1]$ 上で $u(0)=u(1)=0$ のもと $-u''=${k}$ を解いてください。` : `$u(x)=\\int_0^1G(x,s)f(s)\\,ds$ を使って、$[0,1]$ 上で $u(0)=u(1)=0$ のもと $-u''=${k === 1 ? '' : k}x$ を解いてください。`],
          a: { type: 'expr', v, vars: ['x'], dom: { x: [0.1, 0.9] }, lhs: ['$u(x)=$', '$u(x)=$'] },
          hint: ['Split the integral at $s=x$: $(1-x)\\int_0^x s f(s)ds+x\\int_x^1(1-s)f(s)ds$.', '積分を $s=x$ で分けます：$(1-x)\\int_0^x s f(s)ds+x\\int_x^1(1-s)f(s)ds$。'],
          sol: sub === 0
            ? [[`$u(x)=${k}\\big[(1-x)\\tfrac{x^2}{2}+x\\tfrac{(1-x)^2}{2}\\big]=\\tfrac{${k}}{2}x(1-x)$.`, `$u(x)=${k}\\big[(1-x)\\tfrac{x^2}{2}+x\\tfrac{(1-x)^2}{2}\\big]=\\tfrac{${k}}{2}x(1-x)$ です。`], [`Check: $-u''=${k}$ and $u(0)=u(1)=0$. A uniform load is a continuum of point loads, and the parabola is the superposition of their tents.`, `確かめると $-u''=${k}$、$u(0)=u(1)=0$ です。一様な荷重は点荷重の連続体で、放物線はそれらのテント形の重ね合わせです。`]]
            : [[`$u(x)=${k}\\big[(1-x)\\tfrac{x^3}{3}+x\\big(\\tfrac16-\\tfrac{x^2}{2}+\\tfrac{x^3}{3}\\big)\\big]=\\tfrac{${k}}{6}(x-x^3)$.`, `$u(x)=${k}\\big[(1-x)\\tfrac{x^3}{3}+x\\big(\\tfrac16-\\tfrac{x^2}{2}+\\tfrac{x^3}{3}\\big)\\big]=\\tfrac{${k}}{6}(x-x^3)$ です。`], [`Check: $u''=-${k}x$ and $u(0)=u(1)=0$. The Green's function turns every load into a solution by one integral.`, `確かめると $u''=-${k}x$、$u(0)=u(1)=0$ です。グリーン関数は、どの荷重も 1 回の積分で解に変えます。`]],
        };
      }
      if (form === 1) {
        const q1 = r.pick([0.5, 1, 1.5, 2]), r1 = r.pick([0.2, 0.25, 0.4]), r2 = r.pick([0.5, 0.6, 0.8]), v = (-q1 * lnInv(r1)) / lnInv(r2);
        return {
          q: [`In the unit disc with $u=0$ on the rim, a source $q_1=${q1}$ sits at $|s_1|=${r1}$. What charge $q_2$ at $|s_2|=${r2}$ makes $u(0)=0$? Give 3 decimals.`, `縁で $u=0$ の単位円板で、源 $q_1=${q1}$ が $|s_1|=${r1}$ にあります。$|s_2|=${r2}$ に置いてどんな $q_2$ なら $u(0)=0$ になりますか。小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['$u(0)=\\frac{1}{2\\pi}\\big(q_1\\ln\\frac{1}{|s_1|}+q_2\\ln\\frac{1}{|s_2|}\\big)$.', '$u(0)=\\frac{1}{2\\pi}\\big(q_1\\ln\\frac{1}{|s_1|}+q_2\\ln\\frac{1}{|s_2|}\\big)$ です。'],
          sol: [[`Set $${q1}\\ln\\frac{1}{${r1}}+q_2\\ln\\frac{1}{${r2}}=0$.`, `$${q1}\\ln\\frac{1}{${r1}}+q_2\\ln\\frac{1}{${r2}}=0$ とおきます。`], [`$q_2=-${q1}\\cdot${n(r4(lnInv(r1)))}/${n(r4(lnInv(r2)))}\\approx${v.toFixed(3)}$. A source nearer the rim must be stronger, because the grounded rim pulls its potential down.`, `$q_2=-${q1}\\cdot${n(r4(lnInv(r1)))}/${n(r4(lnInv(r2)))}\\approx${v.toFixed(3)}$ です。縁に近い源ほど、接地した縁にポテンシャルを引き下げられるので、強くなければなりません。`]],
          set: { n: 2, bc: 0, q1, q2: Math.max(-2, Math.min(2, Math.round(v * 10) / 10)) },
        };
      }
      const sg = r.pick([0.2, 0.4, 0.5, -0.5]), xi = r.pick([-0.6, -0.2, 0.3, 0.7].filter((t) => Math.abs(t - sg) > 0.15)), v = (1 / (2 * Math.PI)) * Math.log((Math.abs(sg) * Math.abs(xi - 1 / sg)) / Math.abs(xi - sg));
      return {
        q: [`The Dirichlet Green's function of the unit disc is $G(x,s)=\\frac{1}{2\\pi}\\ln\\frac{|s|\\,|x-s^*|}{|x-s|}$ with $s^*=s/|s|^2$. Compute $G(x,s)$ for $s=(${sg},0)$ and $x=(${xi},0)$, to 4 decimals.`, `単位円板のディリクレ型グリーン関数は $G(x,s)=\\frac{1}{2\\pi}\\ln\\frac{|s|\\,|x-s^*|}{|x-s|}$（$s^*=s/|s|^2$）です。$s=(${sg},0)$、$x=(${xi},0)$ について $G(x,s)$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: ['Here $s^*=(1/s_1,0)$; all distances are along the real axis.', 'ここでは $s^*=(1/s_1,0)$ で、距離はすべて実軸上で測れます。'],
        sol: [[`$s^*=(${n(1 / sg)},0)$, $|x-s^*|=${n(Math.abs(xi - 1 / sg))}$, $|x-s|=${n(Math.abs(xi - sg))}$.`, `$s^*=(${n(1 / sg)},0)$、$|x-s^*|=${n(Math.abs(xi - 1 / sg))}$、$|x-s|=${n(Math.abs(xi - sg))}$ です。`], [`$G=\\frac{1}{2\\pi}\\ln\\frac{${n(Math.abs(sg))}\\cdot${n(Math.abs(xi - 1 / sg))}}{${n(Math.abs(xi - sg))}}=${v.toFixed(4)}$. It is positive, as it must be: a positive source raises a membrane held at $0$ on its rim.`, `$G=\\frac{1}{2\\pi}\\ln\\frac{${n(Math.abs(sg))}\\cdot${n(Math.abs(xi - 1 / sg))}}{${n(Math.abs(xi - sg))}}=${v.toFixed(4)}$ です。正の源は縁で $0$ に固定した膜を持ち上げるので、正になるはずです。`]],
      };
    },
  ];
})();
