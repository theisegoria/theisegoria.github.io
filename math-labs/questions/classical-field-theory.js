'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, yes = ['Yes', 'はい'], no = ['No', 'いいえ'];
  const s3 = (x) => sig(x, 3), s4 = (x) => sig(x, 4);
  // real strings: [name en, name ja, length m, tension N, linear density kg/m]
  const STRINGS = [['a guitar high E string', 'ギターの 1 弦', 0.648, 70.3, 0.385e-3], ['a guitar low E string', 'ギターの 6 弦', 0.648, 75.0, 6.1e-3], ['a violin A string', 'バイオリンの A 線', 0.328, 50.0, 0.6e-3], ['a cello C string', 'チェロの C 線', 0.69, 130, 14.5e-3], ['a piano string near middle C', '中央ハ付近のピアノ線', 0.65, 700, 6.9e-3]];

  /* ---------------- cft-continuum ---------------- */
  Q['cft-continuum'] = [
    (r) => {
      const form = r.int(0, 2), [en, ja, l, T, mu] = r.pick(STRINGS), c = Math.sqrt(T / mu);
      if (form === 0) return {
        q: [`${en[0].toUpperCase() + en.slice(1)} has tension $T = ${n(T)}$ N and linear density $\\mu = ${n(mu * 1000)}$ g/m. Find the wave speed $c$.`, `${ja}は張力 $T = ${n(T)}$ N、線密度 $\\mu = ${n(mu * 1000)}$ g/m です。波の速さ $c$ を求めてください。`],
        a: { type: 'num', v: c, unit: ['m/s', 'm/s'] },
        hint: ['$c = \\sqrt{T/\\mu}$, with $\\mu$ in kg/m.', '$\\mu$ を kg/m にして $c = \\sqrt{T/\\mu}$ です。'],
        sol: [[`$c = \\sqrt{${n(T)}/${n(mu, 6)}} = ${s4(c)}$ m/s.`, `$c = \\sqrt{${n(T)}/${n(mu, 6)}} = ${s4(c)}$ m/s です。`], ['A heavier string at the same tension is slower: the speed is set by the ratio of restoring force to inertia.', '同じ張力なら重い弦ほど遅くなります。速さは復元力と慣性の比で決まります。']],
      };
      if (form === 1) return {
        q: [`${en[0].toUpperCase() + en.slice(1)}: length $\\ell = ${n(l)}$ m, $T = ${n(T)}$ N, $\\mu = ${n(mu * 1000)}$ g/m. Find its fundamental frequency $f_1 = c/2\\ell$.`, `${ja}：長さ $\\ell = ${n(l)}$ m、$T = ${n(T)}$ N、$\\mu = ${n(mu * 1000)}$ g/m です。基本振動数 $f_1 = c/2\\ell$ を求めてください。`],
        a: { type: 'num', v: c / (2 * l), unit: ['Hz', 'Hz'] },
        hint: ['The fundamental is half a wavelength on the string: $\\lambda = 2\\ell$.', '基本振動では弦に半波長がのります。$\\lambda = 2\\ell$ です。'],
        sol: [[`$c = \\sqrt{T/\\mu} = ${s4(c)}$ m/s.`, `$c = \\sqrt{T/\\mu} = ${s4(c)}$ m/s です。`], [`$f_1 = c/2\\ell = ${s4(c)}/${n(2 * l)} = ${s4(c / (2 * l))}$ Hz.`, `$f_1 = c/2\\ell = ${s4(c)}/${n(2 * l)} = ${s4(c / (2 * l))}$ Hz です。`]],
        ...(en === STRINGS[0][0] ? { set: { N: 40 } } : {}),
      };
      const N = r.int(2, 40), which = r.int(0, 1);
      return {
        q: [which ? `How many normal modes does a chain of $N = ${N}$ beads (transverse motion in one plane, ends fixed) have?` : `$N = ${N}$ beads of total mass $M$ sit at spacing $a = \\ell/(N+1)$ on a massless thread. With $\\mu = m/a$ fixed, what is the highest frequency, in units of $c/a$?`, which ? `$N = ${N}$ 個のビーズの鎖（1 つの平面内の横方向の運動、両端固定）の基準振動はいくつありますか。` : `質量のない糸の上に $N = ${N}$ 個のビーズを間隔 $a = \\ell/(N+1)$ で置きます。$\\mu = m/a$ を固定するとき、最高の振動数は $c/a$ を単位としていくつですか。`],
        a: which ? { type: 'int', v: N } : { type: 'num', v: 2 * Math.sin((N * PI) / (2 * (N + 1))), tol: 0.0005 },
        hint: which ? ['One mode per degree of freedom.', '自由度 1 つにつき振動が 1 つです。'] : ['$\\omega_k = \\frac{2c}{a}\\sin\\frac{k\\pi}{2(N+1)}$ with $k = N$.', '$k = N$ として $\\omega_k = \\frac{2c}{a}\\sin\\frac{k\\pi}{2(N+1)}$ です。'],
        sol: which
          ? [[`Each bead has one coordinate $y_j$, so there are $${N}$ degrees of freedom and $${N}$ normal modes, $y_j \\propto \\sin\\frac{jk\\pi}{N+1}$, $k = 1, \\dots, ${N}$.`, `各ビーズの座標は $y_j$ 1 つなので、自由度は $${N}$ で基準振動も $${N}$ 個、$y_j \\propto \\sin\\frac{jk\\pi}{N+1}$、$k = 1, \\dots, ${N}$ です。`], ['A continuous string has infinitely many; the limit $N \\to \\infty$ supplies them.', '連続な弦には無限個あり、$N \\to \\infty$ の極限がそれを補います。']]
          : [[`$\\omega_${N} = \\frac{2c}{a}\\sin\\frac{${N}\\pi}{${2 * (N + 1)}} = ${n(2 * Math.sin((N * PI) / (2 * (N + 1))), 4)}\\,c/a$.`, `$\\omega_${N} = \\frac{2c}{a}\\sin\\frac{${N}\\pi}{${2 * (N + 1)}} = ${n(2 * Math.sin((N * PI) / (2 * (N + 1))), 4)}\\,c/a$ です。`], ['It approaches $2c/a$, the bound set by neighbors moving in opposite directions.', 'これは $2c/a$ に近づきます。隣どうしが逆向きに動く運動が決める上限です。']],
        ...(N <= 40 ? { set: { N } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(2, 20), k = r.int(1, N), v = ((2 * (N + 1)) / (k * PI)) * Math.sin((k * PI) / (2 * (N + 1)));
        return {
          q: [`A chain of $N = ${N}$ beads replaces a string of the same length and $\\mu$. By what factor is its mode $k = ${k}$ lower than the string's $k\\pi c/\\ell$? Give $\\omega_k^{\\text{beads}}/\\omega_k^{\\text{string}}$.`, `長さと $\\mu$ が同じ弦を、$N = ${N}$ 個のビーズの鎖で置き換えます。モード $k = ${k}$ は弦の $k\\pi c/\\ell$ より何倍低いですか。$\\omega_k^{\\text{beads}}/\\omega_k^{\\text{string}}$ を答えてください。`],
          a: { type: 'num', v, tol: 0.0005 },
          hint: ['$\\omega_k^{\\text{beads}} = \\frac{2c}{a}\\sin\\frac{k\\pi}{2(N+1)}$ and $a = \\ell/(N+1)$.', '$\\omega_k^{\\text{beads}} = \\frac{2c}{a}\\sin\\frac{k\\pi}{2(N+1)}$、$a = \\ell/(N+1)$ です。'],
          sol: [[`The ratio is $\\frac{2(N+1)}{k\\pi}\\sin\\frac{k\\pi}{2(N+1)}$ with $\\frac{k\\pi}{2(N+1)} = ${n((k * PI) / (2 * (N + 1)), 4)}$.`, `比は $\\frac{2(N+1)}{k\\pi}\\sin\\frac{k\\pi}{2(N+1)}$ で、$\\frac{k\\pi}{2(N+1)} = ${n((k * PI) / (2 * (N + 1)), 4)}$ です。`], [`So it is $${n(v, 4)}$: ${v > 0.99 ? 'nearly the continuum value, a low mode' : 'well below the continuum, a mode short enough to feel the beads'}.`, `したがって $${n(v, 4)}$ です。${v > 0.99 ? '連続体の値にほぼ等しく、低い振動です' : '連続体より十分低く、ビーズの粒々を感じるほど短い振動です'}。`]],
          set: { N },
        };
      }
      if (form === 1) {
        const T = r.pick([50, 60, 70.3, 80, 100]), l = r.pick([0.5, 0.648, 0.7]), xi = r.pick([0.2, 0.25, 0.33, 0.5]), h = r.pick([2, 3, 4, 5]) / 1000, E = (T * h * h) / (2 * l * xi * (1 - xi));
        return {
          q: [`A string of length $\\ell = ${n(l)}$ m under tension $T = ${n(T)}$ N is plucked at $x_p = ${n(xi)}\\,\\ell$ to a height $h = ${n(h * 1000)}$ mm and held. Find the stored energy in mJ.`, `長さ $\\ell = ${n(l)}$ m、張力 $T = ${n(T)}$ N の弦を $x_p = ${n(xi)}\\,\\ell$ の点で高さ $h = ${n(h * 1000)}$ mm までつまんで止めます。蓄えられたエネルギーを mJ で求めてください。`],
          a: { type: 'num', v: E * 1000, unit: ['mJ', 'mJ'] },
          hint: ['The energy is $\\int \\tfrac12 T y_x^2\\,dx$; the slopes are $h/x_p$ and $h/(\\ell - x_p)$.', 'エネルギーは $\\int \\tfrac12 T y_x^2\\,dx$ で、傾きは $h/x_p$ と $h/(\\ell - x_p)$ です。'],
          sol: [[`$U = \\tfrac12T\\big(\\tfrac{h^2}{x_p} + \\tfrac{h^2}{\\ell - x_p}\\big) = \\frac{Th^2}{2\\ell\\,\\xi(1-\\xi)}$ with $\\xi = ${n(xi)}$.`, `$\\xi = ${n(xi)}$ として $U = \\tfrac12T\\big(\\tfrac{h^2}{x_p} + \\tfrac{h^2}{\\ell - x_p}\\big) = \\frac{Th^2}{2\\ell\\,\\xi(1-\\xi)}$ です。`], [`$U = \\frac{${n(T)}\\times(${n(h, 4)})^2}{2\\times${n(l)}\\times${n(xi)}\\times${n(1 - xi)}} = ${s3(E * 1000)}$ mJ, the energy the string then shares among its harmonics.`, `$U = \\frac{${n(T)}\\times(${n(h, 4)})^2}{2\\times${n(l)}\\times${n(xi)}\\times${n(1 - xi)}} = ${s3(E * 1000)}$ mJ です。弦はこのエネルギーを倍音に分け合います。`]],
          ...(T === 70.3 && l === 0.648 ? { set: { xp: xi, h: h * 1000 } } : {}),
        };
      }
      const [en, ja, l, T, mu] = r.pick(STRINGS), N = r.int(3, 30), a = l / (N + 1), m = mu * a;
      return {
        q: [`${en[0].toUpperCase() + en.slice(1)} ($\\ell = ${n(l)}$ m, $\\mu = ${n(mu * 1000)}$ g/m) is modeled by $N = ${N}$ beads of mass $m = \\mu a$, $a = \\ell/(N+1)$. Find $m$ in mg.`, `${ja}（$\\ell = ${n(l)}$ m、$\\mu = ${n(mu * 1000)}$ g/m）を、$a = \\ell/(N+1)$、質量 $m = \\mu a$ の $N = ${N}$ 個のビーズでモデル化します。$m$ を mg で求めてください。`],
        a: { type: 'num', v: m * 1e6, unit: ['mg', 'mg'] },
        hint: ['Each bead stands for the string within one spacing.', '各ビーズは間隔 1 つ分の弦を表します。'],
        sol: [[`$a = ${n(l)}/${N + 1} = ${s4(a * 100)}$ cm.`, `$a = ${n(l)}/${N + 1} = ${s4(a * 100)}$ cm です。`], [`$m = \\mu a = ${n(mu, 6)}\\times${s4(a)} = ${s3(m * 1e6)}$ mg, and the beads together weigh $N m = \\mu\\ell\\,N/(N+1)$, just short of the string's mass.`, `$m = \\mu a = ${n(mu, 6)}\\times${s4(a)} = ${s3(m * 1e6)}$ mg です。ビーズ全体の質量は $N m = \\mu\\ell\\,N/(N+1)$ で、弦の質量よりわずかに軽くなります。`]],
        ...(en === STRINGS[0][0] ? { set: { N } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T = r.pick([1, 4, 9, 16]), mu = r.pick([1, 2, 4]), kk = r.pick([1, 4, 9, 16, 25]);
        return {
          q: [`A string on an elastic bed has $\\mathcal L = \\tfrac12\\mu y_t^2 - \\tfrac12Ty_x^2 - \\tfrac12\\kappa y^2$ with $\\mu = ${mu}$, $T = ${T}$, $\\kappa = ${kk}$. Give the frequency $\\omega$ of the wave $y = \\cos(kx - \\omega t)$ as a function of $k$.`, `弾性のある床の上の弦が $\\mathcal L = \\tfrac12\\mu y_t^2 - \\tfrac12Ty_x^2 - \\tfrac12\\kappa y^2$（$\\mu = ${mu}$、$T = ${T}$、$\\kappa = ${kk}$）をもちます。波 $y = \\cos(kx - \\omega t)$ の振動数 $\\omega$ を $k$ の関数として答えてください。`],
          a: { type: 'expr', v: `sqrt((${T}*k^2+${kk})/${mu})`, vars: ['k'], dom: { k: [0.2, 3] }, lhs: ['$\\omega(k) =$', '$\\omega(k) =$'] },
          hint: ['The Euler–Lagrange equation is $\\mu y_{tt} = Ty_{xx} - \\kappa y$.', 'オイラー・ラグランジュ方程式は $\\mu y_{tt} = Ty_{xx} - \\kappa y$ です。'],
          sol: [[`$\\partial_t(\\mu y_t) + \\partial_x(-Ty_x) + \\kappa y = 0$, i.e. $\\mu y_{tt} = Ty_{xx} - \\kappa y$.`, `$\\partial_t(\\mu y_t) + \\partial_x(-Ty_x) + \\kappa y = 0$、つまり $\\mu y_{tt} = Ty_{xx} - \\kappa y$ です。`], [`Substituting the wave: $\\mu\\omega^2 = Tk^2 + \\kappa$, so $\\omega = \\sqrt{(${T}k^2 + ${kk})/${mu}}$: a Klein–Gordon law with gap $\\sqrt{\\kappa/\\mu}$.`, `波を代入すると $\\mu\\omega^2 = Tk^2 + \\kappa$ なので $\\omega = \\sqrt{(${T}k^2 + ${kk})/${mu}}$ です。ギャップ $\\sqrt{\\kappa/\\mu}$ をもつクライン–ゴルドンの法則です。`]],
        };
      }
      if (form === 1) {
        const p = r.pick([1, 0.5, 0.1, 0.05]) / 100;
        let N = 1; while ((1 - ((2 * (N + 1)) / PI) * Math.sin(PI / (2 * (N + 1)))) >= p) N++;
        return {
          q: [`What is the smallest number of beads $N$ for which the chain's fundamental is within $${n(p * 100)}\\%$ of the string's?`, `鎖の基本振動数が弦の値の $${n(p * 100)}\\%$ 以内に入る最小のビーズの数 $N$ はいくつですか。`],
          a: { type: 'int', v: N },
          hint: ['The relative error is $1 - \\frac{2(N+1)}{\\pi}\\sin\\frac{\\pi}{2(N+1)} \\approx \\frac{1}{24}\\big(\\frac{\\pi}{N+1}\\big)^2$.', '相対誤差は $1 - \\frac{2(N+1)}{\\pi}\\sin\\frac{\\pi}{2(N+1)} \\approx \\frac{1}{24}\\big(\\frac{\\pi}{N+1}\\big)^2$ です。'],
          sol: [[`From $\\frac{1}{24}\\big(\\frac{\\pi}{N+1}\\big)^2 < ${n(p, 5)}$, $N + 1 > \\pi/\\sqrt{24\\times${n(p, 5)}} = ${n(PI / Math.sqrt(24 * p), 3)}$.`, `$\\frac{1}{24}\\big(\\frac{\\pi}{N+1}\\big)^2 < ${n(p, 5)}$ から $N + 1 > \\pi/\\sqrt{24\\times${n(p, 5)}} = ${n(PI / Math.sqrt(24 * p), 3)}$ です。`], [`Checking the exact ratio near that value gives $N = ${N}$. The error falls like $1/N^2$, so each tenfold gain in accuracy costs about three times as many beads.`, `その付近で正確な比を確かめると $N = ${N}$ です。誤差は $1/N^2$ のように減るので、精度を 10 倍にするにはビーズが約 3 倍必要です。`]],
          ...(N <= 40 ? { set: { N } } : {}),
        };
      }
      const [en, ja, l, , mu] = r.pick(STRINGS), f = r.pick([220, 247, 294, 330, 392, 440]), T = mu * (2 * l * f) ** 2;
      return {
        q: [`What tension tunes ${en} ($\\ell = ${n(l)}$ m, $\\mu = ${n(mu * 1000)}$ g/m) to a fundamental of $${f}$ Hz?`, `${ja}（$\\ell = ${n(l)}$ m、$\\mu = ${n(mu * 1000)}$ g/m）の基本振動数を $${f}$ Hz にするには、張力をいくらにすればよいですか。`],
        a: { type: 'num', v: T, unit: ['N', 'N'] },
        hint: ['Invert $f_1 = \\frac{1}{2\\ell}\\sqrt{T/\\mu}$.', '$f_1 = \\frac{1}{2\\ell}\\sqrt{T/\\mu}$ を逆に解きます。'],
        sol: [[`$T = \\mu(2\\ell f_1)^2 = ${n(mu, 6)}\\times(2\\times${n(l)}\\times${f})^2$.`, `$T = \\mu(2\\ell f_1)^2 = ${n(mu, 6)}\\times(2\\times${n(l)}\\times${f})^2$ です。`], [`$T = ${s3(T)}$ N. Pitch goes as $\\sqrt T$: raising it an octave needs four times the tension.`, `$T = ${s3(T)}$ N です。音の高さは $\\sqrt T$ に比例するので、1 オクターブ上げるには 4 倍の張力が必要です。`]],
      };
    },
  ];

  /* ---------------- cft-noether ---------------- */
  const Tn = 70.3, mun = 0.385e-3, cn = Math.sqrt(Tn / mun);
  Q['cft-noether'] = [
    (r) => {
      const form = r.int(0, 2), yt = r.pick([-1.2, -0.6, 0.4, 0.8, 1.5]), yx = r.pick([-0.004, -0.002, 0.001, 0.003]);
      if (form === 0) {
        const e = 0.5 * mun * yt * yt + 0.5 * Tn * yx * yx;
        return {
          q: [`On the string ($T = 70.3$ N, $\\mu = 0.385$ g/m) a point has $y_t = ${n(yt)}$ m/s and $y_x = ${n(yx)}$. Find the energy density $\\varepsilon$ in mJ/m.`, `弦（$T = 70.3$ N、$\\mu = 0.385$ g/m）のある点で $y_t = ${n(yt)}$ m/s、$y_x = ${n(yx)}$ です。エネルギー密度 $\\varepsilon$ を mJ/m で求めてください。`],
          a: { type: 'num', v: e * 1000, unit: ['mJ/m', 'mJ/m'] },
          hint: ['$\\varepsilon = \\tfrac12\\mu y_t^2 + \\tfrac12Ty_x^2$.', '$\\varepsilon = \\tfrac12\\mu y_t^2 + \\tfrac12Ty_x^2$ です。'],
          sol: [[`Kinetic $\\tfrac12\\mu y_t^2 = ${s3(0.5 * mun * yt * yt * 1000)}$ mJ/m and stretching $\\tfrac12Ty_x^2 = ${s3(0.5 * Tn * yx * yx * 1000)}$ mJ/m.`, `運動の部分 $\\tfrac12\\mu y_t^2 = ${s3(0.5 * mun * yt * yt * 1000)}$ mJ/m、伸びの部分 $\\tfrac12Ty_x^2 = ${s3(0.5 * Tn * yx * yx * 1000)}$ mJ/m です。`], [`Their sum is $\\varepsilon = ${s3(e * 1000)}$ mJ/m, the time component of the Noether current of time translations.`, `和は $\\varepsilon = ${s3(e * 1000)}$ mJ/m で、時間平行移動のネーター流の時間成分です。`]],
        };
      }
      if (form === 1) {
        const S = -Tn * yt * yx;
        return {
          q: [`At a point of the string ($T = 70.3$ N) $y_t = ${n(yt)}$ m/s and $y_x = ${n(yx)}$. Find the energy flux $S = -Ty_ty_x$ in W (positive means to the right).`, `弦（$T = 70.3$ N）のある点で $y_t = ${n(yt)}$ m/s、$y_x = ${n(yx)}$ です。エネルギー流 $S = -Ty_ty_x$ を W で求めてください（正は右向き）。`],
          a: { type: 'num', v: S, unit: ['W', 'W'] },
          hint: ['The tension pulls the right side with vertical force $-Ty_x$; power is force times velocity.', '張力は右側を鉛直方向の力 $-Ty_x$ で引きます。仕事率は力と速度の積です。'],
          sol: [[`$S = -${n(Tn)}\\times(${n(yt)})\\times(${n(yx)}) = ${s3(S)}$ W.`, `$S = -${n(Tn)}\\times(${n(yt)})\\times(${n(yx)}) = ${s3(S)}$ W です。`], [`Energy is flowing to the ${S > 0 ? 'right' : 'left'} through this point.`, `この点を通ってエネルギーは${S > 0 ? '右' : '左'}へ流れています。`]],
        };
      }
      const E = r.pick([2, 5, 8.3, 12, 20]);
      return {
        q: [`A pulse moving to the right on the string ($c = ${n(cn, 1)}$ m/s) carries energy $E = ${n(E)}$ mJ. What momentum along the string does it carry, in μN·s?`, `弦（$c = ${n(cn, 1)}$ m/s）の上を右へ進むパルスがエネルギー $E = ${n(E)}$ mJ を運びます。弦に沿ってどれだけの運動量を μN·s で運びますか。`],
        a: { type: 'num', v: (E / 1000 / cn) * 1e6, unit: ['μN·s', 'μN·s'] },
        hint: ['For $y = f(x - ct)$, $\\mathcal P = \\varepsilon/c$ at every point.', '$y = f(x - ct)$ ではどの点でも $\\mathcal P = \\varepsilon/c$ です。'],
        sol: [['$y_t = -cf\'$ and $y_x = f\'$ give $\\varepsilon = Tf\'^2$ and $\\mathcal P = \\mu cf\'^2 = \\varepsilon/c$.', '$y_t = -cf\'$、$y_x = f\'$ から $\\varepsilon = Tf\'^2$、$\\mathcal P = \\mu cf\'^2 = \\varepsilon/c$ です。'], [`So $P = E/c = ${n(E / 1000, 4)}/${n(cn, 1)} = ${s3((E / 1000 / cn) * 1e6)}$ μN·s, the same relation as for light.`, `よって $P = E/c = ${n(E / 1000, 4)}/${n(cn, 1)} = ${s3((E / 1000 / cn) * 1e6)}$ μN·s で、光と同じ関係です。`]],
        set: { mode: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.pick([1, 1.5, 2, 3]), sg = r.pick([2, 3, 4, 5]), E = (Math.sqrt(PI) * Tn * (A / 1000) ** 2) / (2 * (sg / 100));
        return {
          q: [`A Gaussian pulse $y = Ae^{-(x-ct)^2/2\\sigma^2}$ with $A = ${A}$ mm and $\\sigma = ${sg}$ cm runs on the string ($T = 70.3$ N). Find its energy in mJ.`, `$A = ${A}$ mm、$\\sigma = ${sg}$ cm のガウス型パルス $y = Ae^{-(x-ct)^2/2\\sigma^2}$ が弦（$T = 70.3$ N）を走ります。そのエネルギーを mJ で求めてください。`],
          a: { type: 'num', v: E * 1000, unit: ['mJ', 'mJ'] },
          hint: ['For a traveling wave $\\varepsilon = Tf\'^2$; use $\\int u^2e^{-u^2/\\sigma^2}du = \\tfrac{\\sqrt\\pi}{2}\\sigma^3$.', '進行波では $\\varepsilon = Tf\'^2$ です。$\\int u^2e^{-u^2/\\sigma^2}du = \\tfrac{\\sqrt\\pi}{2}\\sigma^3$ を使います。'],
          sol: [['$E = T\\int f\'^2\\,du = T\\frac{A^2}{\\sigma^4}\\cdot\\frac{\\sqrt\\pi}{2}\\sigma^3 = \\frac{\\sqrt\\pi\\,TA^2}{2\\sigma}$.', '$E = T\\int f\'^2\\,du = T\\frac{A^2}{\\sigma^4}\\cdot\\frac{\\sqrt\\pi}{2}\\sigma^3 = \\frac{\\sqrt\\pi\\,TA^2}{2\\sigma}$ です。'], [`$E = \\frac{1.7725\\times70.3\\times(${n(A / 1000, 4)})^2}{2\\times${n(sg / 100)}} = ${s3(E * 1000)}$ mJ; half of it is kinetic and half stretching.`, `$E = \\frac{1.7725\\times70.3\\times(${n(A / 1000, 4)})^2}{2\\times${n(sg / 100)}} = ${s3(E * 1000)}$ mJ です。半分が運動エネルギー、半分が伸びのエネルギーです。`]],
          set: { mode: 0, A, sig: sg },
        };
      }
      if (form === 1) {
        const S1 = r.pick([-3, -1.5, 0, 2, 4.5, 8]), S2 = r.pick([-2, 0, 1, 3.5, 6]);
        return {
          q: [`The energy flux into a window of the string is $S(x_1) = ${n(S1)}$ W at its left end and $S(x_2) = ${n(S2)}$ W at its right end. At what rate (W) is the energy inside changing?`, `弦のある区間で、左端のエネルギー流は $S(x_1) = ${n(S1)}$ W、右端では $S(x_2) = ${n(S2)}$ W です。区間内のエネルギーはどれだけの割合（W）で変化していますか。`],
          a: { type: 'num', v: S1 - S2, tol: 1e-6, unit: ['W', 'W'] },
          hint: ['Integrate $\\partial_t\\varepsilon + \\partial_xS = 0$ over the window.', '$\\partial_t\\varepsilon + \\partial_xS = 0$ を区間で積分します。'],
          sol: [['$\\frac{d}{dt}\\int_{x_1}^{x_2}\\varepsilon\\,dx = -\\int_{x_1}^{x_2}\\partial_xS\\,dx = S(x_1) - S(x_2)$.', '$\\frac{d}{dt}\\int_{x_1}^{x_2}\\varepsilon\\,dx = -\\int_{x_1}^{x_2}\\partial_xS\\,dx = S(x_1) - S(x_2)$ です。'], [`So the energy changes at $${n(S1)} - (${n(S2)}) = ${n(S1 - S2)}$ W: what flows in at the left minus what flows out at the right.`, `したがってエネルギーは $${n(S1)} - (${n(S2)}) = ${n(S1 - S2)}$ W の割合で変化します。左から入る分から右へ出る分を引いたものです。`]],
        };
      }
      const A = r.pick([0.5, 1, 2]) / 1000, f = r.pick([110, 220, 330, 440]), w = 2 * PI * f, Pbar = 0.5 * mun * cn * w * w * A * A;
      return {
        q: [`A sinusoidal wave $y = A\\sin(kx - \\omega t)$ with $A = ${n(A * 1000)}$ mm and $f = ${f}$ Hz travels on the string ($\\mu = 0.385$ g/m, $c = ${n(cn, 1)}$ m/s). Find the average power it carries, in W.`, `$A = ${n(A * 1000)}$ mm、$f = ${f}$ Hz の正弦波 $y = A\\sin(kx - \\omega t)$ が弦（$\\mu = 0.385$ g/m、$c = ${n(cn, 1)}$ m/s）を進みます。運ぶ平均の仕事率を W で求めてください。`],
        a: { type: 'num', v: Pbar, unit: ['W', 'W'] },
        hint: ['$S = c\\varepsilon$ for a wave moving right, and $\\langle\\varepsilon\\rangle = \\tfrac12\\mu\\omega^2A^2$.', '右へ進む波では $S = c\\varepsilon$、$\\langle\\varepsilon\\rangle = \\tfrac12\\mu\\omega^2A^2$ です。'],
        sol: [[`$\\varepsilon = \\mu\\omega^2A^2\\cos^2(kx - \\omega t)$, with average $\\tfrac12\\mu\\omega^2A^2$.`, `$\\varepsilon = \\mu\\omega^2A^2\\cos^2(kx - \\omega t)$ で、平均は $\\tfrac12\\mu\\omega^2A^2$ です。`], [`$\\bar P = \\tfrac12\\mu c\\,\\omega^2A^2 = ${s3(Pbar)}$ W with $\\omega = ${s4(w)}$ rad/s: power grows as the square of both frequency and amplitude.`, `$\\omega = ${s4(w)}$ rad/s として $\\bar P = \\tfrac12\\mu c\\,\\omega^2A^2 = ${s3(Pbar)}$ W です。仕事率は振動数と振幅のどちらの 2 乗にも比例します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ER = r.pick([4, 6, 8, 10]), EL = r.pick([2, 3, 5, 9]), P = ((ER - EL) / 1000 / cn) * 1e6;
        return {
          q: [`Two pulses on the string ($c = ${n(cn, 1)}$ m/s): one moving right with energy $${ER}$ mJ, one moving left with $${EL}$ mJ. Find the total momentum along the string in μN·s while they overlap.`, `弦（$c = ${n(cn, 1)}$ m/s）の上に 2 つのパルスがあります。右へ進むものはエネルギー $${ER}$ mJ、左へ進むものは $${EL}$ mJ です。重なっている間の、弦に沿った全運動量を μN·s で求めてください。`],
          a: { type: 'num', v: P, tol: 0.05, unit: ['μN·s', 'μN·s'] },
          hint: ['Total momentum is conserved, so compute it before they meet.', '全運動量は保存されるので、出会う前に計算します。'],
          sol: [[`Before they meet, $P = E_R/c - E_L/c$: a left-moving wave $g(x + ct)$ has $\\mathcal P = -\\varepsilon/c$.`, `出会う前は $P = E_R/c - E_L/c$ です。左へ進む波 $g(x + ct)$ では $\\mathcal P = -\\varepsilon/c$ です。`], [`$P = (${ER} - ${EL})\\times10^{-3}/${n(cn, 1)} = ${s3(P)}$ μN·s, and by Noether's theorem for space translations it stays so during the overlap, although the densities there are not additive.`, `$P = (${ER} - ${EL})\\times10^{-3}/${n(cn, 1)} = ${s3(P)}$ μN·s です。空間平行移動についてのネーターの定理により、密度が加法的でない重なりの間もこの値のままです。`]],
          set: { mode: 1 },
        };
      }
      if (form === 1) {
        const lam = r.pick([16, 24, 32, 48, 64]);
        return {
          q: [`A standing wave $y = A\\sin kx\\cos\\omega t$ has wavelength $${lam}$ cm. Nearest to a node at $x = 0$, at what $x > 0$ (cm) is the largest instantaneous energy flux $|S|$ found?`, `定在波 $y = A\\sin kx\\cos\\omega t$ の波長は $${lam}$ cm です。$x = 0$ の節に最も近い、$x > 0$ で瞬間のエネルギー流 $|S|$ が最大になる位置（cm）はどこですか。`],
          a: { type: 'num', v: lam / 8, unit: ['cm', 'cm'] },
          hint: ['Compute $S = -Ty_ty_x$ and look at its $x$-dependence.', '$S = -Ty_ty_x$ を計算し、その $x$ 依存性を見ます。'],
          sol: [['$y_t = -A\\omega\\sin kx\\sin\\omega t$, $y_x = Ak\\cos kx\\cos\\omega t$, so $S = \\tfrac14TA^2\\omega k\\sin2kx\\sin2\\omega t$.', '$y_t = -A\\omega\\sin kx\\sin\\omega t$、$y_x = Ak\\cos kx\\cos\\omega t$ なので $S = \\tfrac14TA^2\\omega k\\sin2kx\\sin2\\omega t$ です。'], [`$|\\sin2kx|$ peaks first at $kx = \\pi/4$, i.e. $x = \\lambda/8 = ${n(lam / 8)}$ cm, halfway between node and antinode; its time average is zero everywhere, so energy only sloshes.`, `$|\\sin2kx|$ は最初に $kx = \\pi/4$、つまり $x = \\lambda/8 = ${n(lam / 8)}$ cm で最大になり、節と腹の中間です。時間平均はどこでも 0 なので、エネルギーは行き来するだけです。`]],
          set: { mode: 2, sig: lam / 16 },
        };
      }
      return {
        q: ['For the Klein–Gordon density $\\mathcal L = \\tfrac12\\phi_t^2 - \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2$, which is the conserved energy density?', 'クライン–ゴルドン密度 $\\mathcal L = \\tfrac12\\phi_t^2 - \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2$ で、保存するエネルギー密度はどれですか。'],
        a: { type: 'choice', opts: [['$\\tfrac12\\phi_t^2 + \\tfrac12c^2\\phi_x^2 + \\tfrac12\\omega_0^2\\phi^2$', '$\\tfrac12\\phi_t^2 + \\tfrac12c^2\\phi_x^2 + \\tfrac12\\omega_0^2\\phi^2$'], ['$\\tfrac12\\phi_t^2 - \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2$', '$\\tfrac12\\phi_t^2 - \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2$'], ['$\\tfrac12\\phi_t^2 + \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2$', '$\\tfrac12\\phi_t^2 + \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2$'], ['$-c^2\\phi_t\\phi_x$', '$-c^2\\phi_t\\phi_x$']], v: 0 },
        hint: ['Noether for time translations: $\\varepsilon = \\phi_t\\,\\partial\\mathcal L/\\partial\\phi_t - \\mathcal L$.', '時間平行移動のネーター流：$\\varepsilon = \\phi_t\\,\\partial\\mathcal L/\\partial\\phi_t - \\mathcal L$ です。'],
        sol: [['$\\phi_t\\,\\partial\\mathcal L/\\partial\\phi_t - \\mathcal L = \\phi_t^2 - \\big(\\tfrac12\\phi_t^2 - \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2\\big)$.', '$\\phi_t\\,\\partial\\mathcal L/\\partial\\phi_t - \\mathcal L = \\phi_t^2 - \\big(\\tfrac12\\phi_t^2 - \\tfrac12c^2\\phi_x^2 - \\tfrac12\\omega_0^2\\phi^2\\big)$ です。'], ['So $\\varepsilon = \\tfrac12\\phi_t^2 + \\tfrac12c^2\\phi_x^2 + \\tfrac12\\omega_0^2\\phi^2$: every term is positive, kinetic plus gradient plus potential. The Lagrangian itself is not conserved, and the last option is the energy flux.', 'よって $\\varepsilon = \\tfrac12\\phi_t^2 + \\tfrac12c^2\\phi_x^2 + \\tfrac12\\omega_0^2\\phi^2$ で、運動・勾配・ポテンシャルのどの項も正です。ラグランジアン自体は保存せず、最後の選択肢はエネルギー流です。']],
      };
    },
  ];

  /* ---------------- cft-klein-gordon ---------------- */
  const a5 = 0.05;
  Q['cft-klein-gordon'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = r.pick([0.1, 0.2, 0.25, 0.31, 0.4, 0.5]), w0 = Math.sqrt(9.81 / l);
        return {
          q: [`The pendulums of the chain are $${n(l * 100)}$ cm long. What is the mass gap $\\omega_0$ in rad/s ($g = 9.81$ m/s²)?`, `鎖の振り子の長さは $${n(l * 100)}$ cm です。質量ギャップ $\\omega_0$ は何 rad/s ですか（$g = 9.81$ m/s²）。`],
          a: { type: 'num', v: w0, unit: ['rad/s', 'rad/s'] },
          hint: ['With no coupling every pendulum swings at its own frequency $\\sqrt{g/\\ell}$.', '結合がなければ、各振り子は自分の振動数 $\\sqrt{g/\\ell}$ で振れます。'],
          sol: [[`$\\omega_0 = \\sqrt{9.81/${n(l)}} = ${s3(w0)}$ rad/s.`, `$\\omega_0 = \\sqrt{9.81/${n(l)}} = ${s3(w0)}$ rad/s です。`], ['A uniform swing of the whole chain ($k = 0$) costs no twist, so this is the lowest frequency any wave can have.', '鎖全体の一様な振れ（$k = 0$）はねじれを必要としないので、これがどの波にとっても最低の振動数です。']],
          set: { w0: Math.round(w0 * 100) / 100 },
        };
      }
      if (form === 1) {
        const w0 = r.pick([4, 5, 5.63, 6, 8]), wc = r.pick([5, 8, 10, 12, 15]), top = Math.sqrt(w0 * w0 + 4 * wc * wc);
        return {
          q: [`With $\\omega_0 = ${n(w0)}$ rad/s and $\\omega_c = ${n(wc)}$ rad/s, what is the highest frequency of a wave on the chain?`, `$\\omega_0 = ${n(w0)}$ rad/s、$\\omega_c = ${n(wc)}$ rad/s のとき、鎖の上の波の最高の振動数はいくつですか。`],
          a: { type: 'num', v: top, unit: ['rad/s', 'rad/s'] },
          hint: ['Set $k = \\pi$, neighbors in antiphase, in $\\omega^2 = \\omega_0^2 + 4\\omega_c^2\\sin^2(k/2)$.', '$\\omega^2 = \\omega_0^2 + 4\\omega_c^2\\sin^2(k/2)$ で $k = \\pi$（隣どうしが逆位相）とします。'],
          sol: [[`$\\omega_{\\max} = \\sqrt{${n(w0)}^2 + 4\\times${n(wc)}^2} = ${s3(top)}$ rad/s.`, `$\\omega_{\\max} = \\sqrt{${n(w0)}^2 + 4\\times${n(wc)}^2} = ${s3(top)}$ rad/s です。`], ['The continuum has no such ceiling: it is a lattice effect.', '連続体にはこのような上限はありません。格子の効果です。']],
          set: { w0, wc },
        };
      }
      const w0 = 5.63, wc = r.pick([6, 8, 10]), Om = r.pick([2, 4, 7, 12, 18, 25, 28]), top = Math.sqrt(w0 * w0 + 4 * wc * wc), inside = Om >= w0 && Om <= top;
      return {
        q: [`With $\\omega_0 = 5.63$ rad/s and $\\omega_c = ${wc}$ rad/s, does driving at $\\Omega = ${Om}$ rad/s launch a traveling wave?`, `$\\omega_0 = 5.63$ rad/s、$\\omega_c = ${wc}$ rad/s のとき、$\\Omega = ${Om}$ rad/s で駆動すると進行波は生まれますか。`],
        a: { type: 'choice', opts: [yes, no], v: inside ? 0 : 1, fixed: true },
        hint: ['Waves exist only in the band $[\\omega_0, \\sqrt{\\omega_0^2 + 4\\omega_c^2}]$.', '波は帯 $[\\omega_0, \\sqrt{\\omega_0^2 + 4\\omega_c^2}]$ の中にしかありません。'],
        sol: [[`The band is $[5.63, ${s3(top)}]$ rad/s.`, `帯は $[5.63, ${s3(top)}]$ rad/s です。`], [inside ? `$\\Omega = ${Om}$ lies inside, so the drive launches a wave that carries energy away.` : `$\\Omega = ${Om}$ lies ${Om < w0 ? 'below the mass gap' : 'above the band'}, so the response is evanescent and decays along the chain.`, inside ? `$\\Omega = ${Om}$ は帯の中にあるので、駆動はエネルギーを運び去る波を生みます。` : `$\\Omega = ${Om}$ は${Om < w0 ? '質量ギャップより下' : '帯より上'}にあるので、応答はエバネッセントで鎖に沿って減衰します。`]],
        set: { Om, w0, wc },
      };
    },
    (r) => {
      const form = r.int(0, 2), w0 = 5.63, wc = r.pick([8, 10, 12]), top = Math.sqrt(w0 * w0 + 4 * wc * wc), Om = Math.round(r.real(w0 + 1, top - 1, 1) * 10) / 10;
      const k = Math.acos(1 + (w0 * w0 - Om * Om) / (2 * wc * wc));
      if (form === 0) return {
        q: [`$\\omega_0 = 5.63$ rad/s, $\\omega_c = ${wc}$ rad/s, drive $\\Omega = ${n(Om)}$ rad/s. Find the wavenumber $k$ in rad per site.`, `$\\omega_0 = 5.63$ rad/s、$\\omega_c = ${wc}$ rad/s、駆動 $\\Omega = ${n(Om)}$ rad/s です。波数 $k$ をサイトあたりの rad で求めてください。`],
        a: { type: 'num', v: k, tol: 0.002 },
        hint: ['Solve $\\Omega^2 = \\omega_0^2 + 4\\omega_c^2\\sin^2(k/2)$, or $\\cos k = 1 + (\\omega_0^2 - \\Omega^2)/2\\omega_c^2$.', '$\\Omega^2 = \\omega_0^2 + 4\\omega_c^2\\sin^2(k/2)$、つまり $\\cos k = 1 + (\\omega_0^2 - \\Omega^2)/2\\omega_c^2$ を解きます。'],
        sol: [[`$\\cos k = 1 + \\frac{${n(w0 * w0, 3)} - ${n(Om * Om, 3)}}{${2 * wc * wc}} = ${n(Math.cos(k), 4)}$.`, `$\\cos k = 1 + \\frac{${n(w0 * w0, 3)} - ${n(Om * Om, 3)}}{${2 * wc * wc}} = ${n(Math.cos(k), 4)}$ です。`], [`$k = ${n(k, 4)}$ rad per site, a wavelength of $${n((2 * PI) / k, 3)}$ sites, $${s3((2 * PI * a5 * 100) / k)}$ cm.`, `$k = ${n(k, 4)}$ rad/サイトで、波長は $${n((2 * PI) / k, 3)}$ サイト、$${s3((2 * PI * a5 * 100) / k)}$ cm です。`]],
        set: { Om, w0, wc },
      };
      if (form === 1) {
        const vg = (a5 * wc * wc * Math.sin(k)) / Om;
        return {
          q: [`Same chain ($a = 5$ cm, $\\omega_0 = 5.63$, $\\omega_c = ${wc}$ rad/s), drive $\\Omega = ${n(Om)}$ rad/s. Find the group velocity in m/s.`, `同じ鎖（$a = 5$ cm、$\\omega_0 = 5.63$、$\\omega_c = ${wc}$ rad/s）を $\\Omega = ${n(Om)}$ rad/s で駆動します。群速度を m/s で求めてください。`],
          a: { type: 'num', v: vg, unit: ['m/s', 'm/s'] },
          hint: ['Differentiate $\\omega^2 = \\omega_0^2 + 4\\omega_c^2\\sin^2(k/2)$: $\\omega\\,d\\omega/dk = \\omega_c^2\\sin k$.', '$\\omega^2 = \\omega_0^2 + 4\\omega_c^2\\sin^2(k/2)$ を微分すると $\\omega\\,d\\omega/dk = \\omega_c^2\\sin k$ です。'],
          sol: [[`$k = ${n(k, 4)}$ from $\\cos k = 1 + (\\omega_0^2 - \\Omega^2)/2\\omega_c^2$.`, `$\\cos k = 1 + (\\omega_0^2 - \\Omega^2)/2\\omega_c^2$ から $k = ${n(k, 4)}$ です。`], [`$v_g = a\\,\\omega_c^2\\sin k/\\Omega = 0.05\\times${wc * wc}\\times${n(Math.sin(k), 4)}/${n(Om)} = ${s3(vg)}$ m/s, the speed at which the drive's energy spreads down the chain.`, `$v_g = a\\,\\omega_c^2\\sin k/\\Omega = 0.05\\times${wc * wc}\\times${n(Math.sin(k), 4)}/${n(Om)} = ${s3(vg)}$ m/s で、駆動のエネルギーが鎖に沿って広がる速さです。`]],
          set: { Om, w0, wc },
        };
      }
      const c = r.pick([0.4, 0.5, 0.6]), kap = r.pick([2, 5, 10, 20]), w = Math.sqrt(w0 * w0 + c * c * kap * kap);
      return {
        q: [`In the continuum Klein–Gordon field with $c = ${c}$ m/s and $\\omega_0 = 5.63$ rad/s, find the phase velocity of the wave with $\\kappa = ${kap}$ rad/m.`, `$c = ${c}$ m/s、$\\omega_0 = 5.63$ rad/s の連続なクライン–ゴルドン場で、$\\kappa = ${kap}$ rad/m の波の位相速度を求めてください。`],
        a: { type: 'num', v: w / kap, unit: ['m/s', 'm/s'] },
        hint: ['$v_p = \\omega/\\kappa$ with $\\omega = \\sqrt{\\omega_0^2 + c^2\\kappa^2}$.', '$\\omega = \\sqrt{\\omega_0^2 + c^2\\kappa^2}$ として $v_p = \\omega/\\kappa$ です。'],
        sol: [[`$\\omega = \\sqrt{5.63^2 + (${c}\\times${kap})^2} = ${s4(w)}$ rad/s.`, `$\\omega = \\sqrt{5.63^2 + (${c}\\times${kap})^2} = ${s4(w)}$ rad/s です。`], [`$v_p = ${s4(w)}/${kap} = ${s3(w / kap)}$ m/s, ${w / kap > c ? 'faster' : 'slower'} than $c$; long waves near the gap have the fastest crests.`, `$v_p = ${s4(w)}/${kap} = ${s3(w / kap)}$ m/s で、$c$ より${w / kap > c ? '速く' : '遅く'}なります。ギャップ近くの長い波ほど山は速く動きます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w0 = r.pick([5.63, 8, 10]), wc = r.pick([6, 8, 10]), Om = r.pick([1, 2, 3, 4]), beta = 1 + (w0 * w0 - Om * Om) / (2 * wc * wc), z = beta - Math.sqrt(beta * beta - 1);
        return {
          q: [`$\\omega_0 = ${n(w0)}$, $\\omega_c = ${wc}$ rad/s, driven below the gap at $\\Omega = ${Om}$ rad/s. The response is $\\theta_n = Az^n\\cos\\Omega t$. Find $z$.`, `$\\omega_0 = ${n(w0)}$、$\\omega_c = ${wc}$ rad/s の鎖を、ギャップより下の $\\Omega = ${Om}$ rad/s で駆動します。応答は $\\theta_n = Az^n\\cos\\Omega t$ です。$z$ を求めてください。`],
          a: { type: 'num', v: z, tol: 0.0005 },
          hint: ['Substitute: $z + 1/z = 2 + (\\omega_0^2 - \\Omega^2)/\\omega_c^2$, and take the root with $|z| < 1$.', '代入すると $z + 1/z = 2 + (\\omega_0^2 - \\Omega^2)/\\omega_c^2$ で、$|z| < 1$ の根をとります。'],
          sol: [[`$\\beta = 1 + \\frac{${n(w0 * w0, 3)} - ${Om * Om}}{${2 * wc * wc}} = ${n(beta, 4)}$ and $z + 1/z = 2\\beta$.`, `$\\beta = 1 + \\frac{${n(w0 * w0, 3)} - ${Om * Om}}{${2 * wc * wc}} = ${n(beta, 4)}$、$z + 1/z = 2\\beta$ です。`], [`$z = \\beta - \\sqrt{\\beta^2 - 1} = ${n(z, 4)}$; the amplitude falls by this factor per site, a decay length of $${s3(a5 * 100 / Math.log(1 / z))}$ cm, and the other root $1/z$ would grow without bound.`, `$z = \\beta - \\sqrt{\\beta^2 - 1} = ${n(z, 4)}$ です。振幅はサイトごとにこの倍率で減り、減衰長は $${s3(a5 * 100 / Math.log(1 / z))}$ cm です。もう一方の根 $1/z$ は際限なく増大します。`]],
          set: { Om, w0, wc },
        };
      }
      if (form === 1) {
        const c = r.pick([0.4, 0.5, 0.6, 1]), vp = Math.round(r.real(c * 1.1, c * 4, 2) * 100) / 100;
        return {
          q: [`In the continuum Klein–Gordon field with $c = ${c}$ m/s a wave has phase velocity $${n(vp)}$ m/s. What is its group velocity?`, `$c = ${c}$ m/s の連続なクライン–ゴルドン場で、ある波の位相速度は $${n(vp)}$ m/s です。その群速度はいくつですか。`],
          a: { type: 'num', v: (c * c) / vp, unit: ['m/s', 'm/s'] },
          hint: ['From $\\omega^2 = \\omega_0^2 + c^2\\kappa^2$: $\\omega\\,d\\omega = c^2\\kappa\\,d\\kappa$.', '$\\omega^2 = \\omega_0^2 + c^2\\kappa^2$ から $\\omega\\,d\\omega = c^2\\kappa\\,d\\kappa$ です。'],
          sol: [['$v_g = d\\omega/d\\kappa = c^2\\kappa/\\omega = c^2/v_p$.', '$v_g = d\\omega/d\\kappa = c^2\\kappa/\\omega = c^2/v_p$ です。'], [`$v_g = ${c}^2/${n(vp)} = ${s3((c * c) / vp)}$ m/s $< c$: the signal speed, the same rule as for a relativistic particle, $v = pc^2/E$.`, `$v_g = ${c}^2/${n(vp)} = ${s3((c * c) / vp)}$ m/s $< c$ で、信号の速さです。相対論的粒子の $v = pc^2/E$ と同じ規則です。`]],
        };
      }
      const c = r.pick([0.5, 1, 2]), w0 = r.pick([2, 3, 4, 5]);
      return {
        q: [`For the continuum field $\\theta_{tt} = c^2\\theta_{xx} - \\omega_0^2\\theta$ with $c = ${c}$ and $\\omega_0 = ${w0}$, give the group velocity $v_g$ as a function of the wavenumber $k$.`, `連続な場 $\\theta_{tt} = c^2\\theta_{xx} - \\omega_0^2\\theta$（$c = ${c}$、$\\omega_0 = ${w0}$）で、群速度 $v_g$ を波数 $k$ の関数として答えてください。`],
        a: { type: 'expr', v: `${c * c}*k/sqrt(${w0 * w0}+${c * c}*k^2)`, vars: ['k'], dom: { k: [0.2, 4] }, lhs: ['$v_g(k) =$', '$v_g(k) =$'] },
        hint: ['First find $\\omega(k)$ from a plane wave, then differentiate.', 'まず平面波から $\\omega(k)$ を求め、それを微分します。'],
        sol: [[`A plane wave gives $\\omega^2 = ${w0 * w0} + ${c * c}k^2$.`, `平面波から $\\omega^2 = ${w0 * w0} + ${c * c}k^2$ が得られます。`], [`$v_g = \\frac{d\\omega}{dk} = \\frac{${c * c}k}{\\sqrt{${w0 * w0} + ${c * c}k^2}}$, which rises from $0$ at $k = 0$ toward $c = ${c}$ but never reaches it: massive waves are slower than light.`, `$v_g = \\frac{d\\omega}{dk} = \\frac{${c * c}k}{\\sqrt{${w0 * w0} + ${c * c}k^2}}$ で、$k = 0$ の $0$ から $c = ${c}$ に向かって増えますが、決して届きません。質量のある波は光より遅いのです。`]],
      };
    },
  ];
})();
