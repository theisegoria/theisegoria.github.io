'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const deg = (x) => (x * 180) / Math.PI, rad = (x) => (x * Math.PI) / 180;
  const AM = (180 * 60) / Math.PI;

  /* ---------------- id-grating ---------------- */
  Q['id-grating'] = [
    (r) => {
      const form = r.int(0, 1), lpm = r.step(300, 1200, 50), d = 1e6 / lpm;
      if (form === 0) {
        const lam = r.pick([436, 486, 546, 589, 633, 656]), m = 1, th = deg(Math.asin((m * lam) / d));
        return {
          q: [`A grating has $${lpm}$ lines per mm. At what angle does light of $\\lambda = ${lam}$ nm appear in first order, at normal incidence? Degrees, one decimal.`, `1 mm あたり $${lpm}$ 本の回折格子があります。垂直入射で、波長 $\\lambda = ${lam}$ nm の光は 1 次でどの角度に現れますか。度で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['$d = 1/(\\text{lines per mm})$; then $d\\sin\\theta = m\\lambda$.', '$d = 1/(1\\text{ mm あたりの本数})$ で、$d\\sin\\theta = m\\lambda$ を使います。'],
          sol: [[`$d = 10^6/${lpm} = ${n(d, 1)}$ nm.`, `$d = 10^6/${lpm} = ${n(d, 1)}$ nm です。`], [`$\\sin\\theta = ${lam}/${n(d, 1)} = ${n(lam / d, 4)}$, so $\\theta = ${n(th, 2)}^\\circ$.`, `$\\sin\\theta = ${lam}/${n(d, 1)} = ${n(lam / d, 4)}$ なので $\\theta = ${n(th, 2)}^\\circ$ です。`]],
          set: { lpm, arm: Math.round(th * 10) / 10 },
        };
      }
      const mx = Math.floor(d / 589.3);
      return {
        q: [`With $${lpm}$ lines per mm, what is the highest order in which sodium light ($589$ nm) can be seen at normal incidence?`, `1 mm あたり $${lpm}$ 本の回折格子で、垂直入射のときナトリウム光（$589$ nm）が見える最も高い次数はいくつですか。`],
        a: { type: 'int', v: mx },
        hint: ['$\\sin\\theta = m\\lambda/d$ cannot exceed 1.', '$\\sin\\theta = m\\lambda/d$ は 1 を超えられません。'],
        sol: [[`$d/\\lambda = ${n(d, 1)}/589.3 = ${n(d / 589.3, 3)}$.`, `$d/\\lambda = ${n(d, 1)}/589.3 = ${n(d / 589.3, 3)}$ です。`], [`The largest whole number not above it is $${mx}$: finer rulings give fewer, more widely spread orders.`, `それを超えない最大の整数は $${mx}$ です。刻線が細かいほど次数は少なく、広く開きます。`]],
        set: { lpm, arm: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.int(1, 3), N = r.step(100, 1500, 50), R = m * N;
        const lam = r.pick([589.3, 546.1, 656.3]), dl = lam / R;
        return {
          q: [`$N = ${N}$ lines of a grating are illuminated. In order $m = ${m}$, what is the smallest wavelength difference it can resolve near $${lam}$ nm (Rayleigh)? In pm, three significant figures.`, `回折格子の $N = ${N}$ 本の線が照らされています。次数 $m = ${m}$ で、$${lam}$ nm 付近で分解できる最小の波長差はいくらですか（レイリーの基準）。pm で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: dl * 1000, rel: 0.004, unit: ['pm', 'pm'] },
          hint: ['$\\lambda/\\Delta\\lambda = mN$.', '$\\lambda/\\Delta\\lambda = mN$ です。'],
          sol: [[`$mN = ${R}$.`, `$mN = ${R}$ です。`], [`$\\Delta\\lambda = ${lam}/${R} = ${sig(dl, 4)}$ nm $= ${sig(dl * 1000, 4)}$ pm. ${dl < 0.597 ? 'This splits the sodium doublet.' : 'Too coarse for the sodium doublet (0.597 nm).'}`, `$\\Delta\\lambda = ${lam}/${R} = ${sig(dl, 4)}$ nm $= ${sig(dl * 1000, 4)}$ pm です。${dl < 0.597 ? 'ナトリウムの二重線を分けられます。' : 'ナトリウムの二重線（0.597 nm）には粗すぎます。'}`]],
          set: { N, lpm: 600, arm: m === 3 ? 0 : Math.round(deg(Math.asin((m * 589.3) / 1666.67)) * 10) / 10 },
        };
      }
      const lpm = r.step(300, 900, 100), d = 1e6 / lpm, m = r.int(1, Math.max(1, Math.min(2, Math.floor(d / 590)))), th = Math.asin((m * 589.3) / d), disp = m / (d * Math.cos(th)), sep = disp * 0.597 * AM;
      return {
        q: [`A grating of $${lpm}$ lines/mm is used in order $m = ${m}$. How far apart, in arcminutes, are the sodium lines $588.995$ nm and $589.592$ nm? Two decimals.`, `$${lpm}$ 本/mm の回折格子を次数 $m = ${m}$ で使います。ナトリウムの線 $588.995$ nm と $589.592$ nm は何分角離れていますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: sep, tol: 0.006, unit: ['arcmin', '分角'] },
        hint: ['Angular dispersion $d\\theta/d\\lambda = m/(d\\cos\\theta)$.', '角分散は $d\\theta/d\\lambda = m/(d\\cos\\theta)$ です。'],
        sol: [[`$\\sin\\theta = ${m}\\times589.3/${n(d, 1)} = ${n(Math.sin(th), 4)}$, $\\cos\\theta = ${n(Math.cos(th), 4)}$.`, `$\\sin\\theta = ${m}\\times589.3/${n(d, 1)} = ${n(Math.sin(th), 4)}$、$\\cos\\theta = ${n(Math.cos(th), 4)}$ です。`], [`$d\\theta/d\\lambda = ${sig(disp, 4)}$ rad/nm; times $0.597$ nm gives $${sig(disp * 0.597, 4)}$ rad $= ${n(sep, 3)}'$.`, `$d\\theta/d\\lambda = ${sig(disp, 4)}$ rad/nm で、$0.597$ nm をかけて $${sig(disp * 0.597, 4)}$ rad $= ${n(sep, 3)}'$ です。`]],
        set: { lpm, N: 1500, arm: Math.round(deg(th) * 10) / 10 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(1, 3), Nmin = Math.ceil(987.1 / m);
        return {
          q: [`What is the smallest number of illuminated lines that resolves the sodium doublet ($\\lambda/\\Delta\\lambda = 987.1$) in order $m = ${m}$?`, `次数 $m = ${m}$ でナトリウムの二重線（$\\lambda/\\Delta\\lambda = 987.1$）を分解するのに必要な、照らされる線の最小の数はいくつですか。`],
          a: { type: 'int', v: Nmin },
          hint: ['Require $mN \\ge \\lambda/\\Delta\\lambda$.', '$mN \\ge \\lambda/\\Delta\\lambda$ が必要です。'],
          sol: [[`$N \\ge 987.1/${m} = ${n(987.1 / m, 2)}$.`, `$N \\ge 987.1/${m} = ${n(987.1 / m, 2)}$ です。`], [`So $N = ${Nmin}$: a higher order needs fewer lines, at the cost of brightness.`, `したがって $N = ${Nmin}$ です。高い次数ほど少ない線で済みますが、暗くなります。`]],
          set: { N: Nmin, lpm: 300, arm: Math.round(deg(Math.asin((m * 589.3) / 3333.33)) * 10) / 10 },
        };
      }
      if (form === 1) {
        const k = r.int(0, 1);
        return {
          q: ['Write the grating factor $\\big|\\sum_{k=0}^{N-1}e^{ik\\varphi}\\big|^2$ for $N = ' + (k ? 3 : 2) + '$ as a function of $x = \\varphi$.', '$N = ' + (k ? 3 : 2) + '$ のときの格子因子 $\\big|\\sum_{k=0}^{N-1}e^{ik\\varphi}\\big|^2$ を $x = \\varphi$ の関数として書いてください。'],
          a: { type: 'expr', v: k ? '(sin(3*x/2)/sin(x/2))^2' : '4*cos(x/2)^2', vars: ['x'], dom: { x: [0.3, 2.8] } },
          hint: ['Sum the geometric series and take the modulus squared.', '等比級数を足して絶対値の 2 乗をとります。'],
          sol: [['$\\sum e^{ik\\varphi} = (e^{iN\\varphi}-1)/(e^{i\\varphi}-1)$, whose modulus squared is $\\sin^2(N\\varphi/2)/\\sin^2(\\varphi/2)$.', '$\\sum e^{ik\\varphi} = (e^{iN\\varphi}-1)/(e^{i\\varphi}-1)$ で、絶対値の 2 乗は $\\sin^2(N\\varphi/2)/\\sin^2(\\varphi/2)$ です。'], [k ? 'For $N = 3$ this is $\\sin^2(3x/2)/\\sin^2(x/2)$, equal to $9$ at $x = 0$.' : 'For $N = 2$ this is $\\sin^2 x/\\sin^2(x/2) = 4\\cos^2(x/2)$: Young\'s fringes.', k ? '$N = 3$ では $\\sin^2(3x/2)/\\sin^2(x/2)$ で、$x = 0$ で $9$ です。' : '$N = 2$ では $\\sin^2 x/\\sin^2(x/2) = 4\\cos^2(x/2)$ で、ヤングの縞です。']],
          set: { N: k ? 3 : 2, lpm: 300, arm: 0 },
        };
      }
      const N = r.int(3, 9);
      return {
        q: [`Between two adjacent principal maxima of an $N = ${N}$ slit grating, how many zeros of intensity are there?`, `$N = ${N}$ 本のスリットの回折格子で、隣り合う二つの主極大の間に強度の零点はいくつありますか。`],
        a: { type: 'int', v: N - 1 },
        hint: ['Zeros where $N\\varphi/2$ is a multiple of $\\pi$ but $\\varphi/2$ is not.', '$N\\varphi/2$ が $\\pi$ の倍数で、$\\varphi/2$ がそうでないところが零点です。'],
        sol: [[`$\\varphi = 2\\pi k/N$ for $k = 1, \\dots, N-1$ between $\\varphi = 0$ and $2\\pi$.`, `$\\varphi = 0$ と $2\\pi$ の間で $\\varphi = 2\\pi k/N$（$k = 1, \\dots, N-1$）です。`], [`That is $${N - 1}$ zeros, with $${N - 2}$ subsidiary maxima between them; their heights fall as $N$ grows.`, `零点は $${N - 1}$ 個で、その間に $${N - 2}$ 個の副極大があります。副極大は $N$ が大きいほど低くなります。`]],
        set: { N, lpm: 300, arm: 0 },
      };
    },
  ];

  /* ---------------- id-fraunhofer ---------------- */
  Q['id-fraunhofer'] = [
    (r) => {
      const form = r.int(0, 1), a = r.step(40, 300, 10), lam = r.step(400, 700, 10);
      if (form === 0) return {
        q: [`A square aperture of side $a = ${a}\\ \\mu$m is lit at $\\lambda = ${lam}$ nm. At what angle is the first zero of its Fraunhofer pattern along one side? In mrad, two decimals.`, `一辺 $a = ${a}\\ \\mu$m の正方形の開口を $\\lambda = ${lam}$ nm で照らします。フラウンホーファー模様の、辺に沿った最初の零点はどの角度にありますか。mrad で小数第 2 位まで答えてください。`],
        a: { type: 'num', v: lam / a, tol: 0.006, unit: ['mrad', 'ミリラジアン'] },
        hint: ['$\\mathrm{sinc}(\\pi a\\theta/\\lambda)$ first vanishes at $\\theta = \\lambda/a$.', '$\\mathrm{sinc}(\\pi a\\theta/\\lambda)$ が最初に 0 になるのは $\\theta = \\lambda/a$ です。'],
        sol: [[`$\\theta_1 = \\lambda/a = ${lam}\\times10^{-9}/${a}\\times10^{-6}$.`, `$\\theta_1 = \\lambda/a = ${lam}\\times10^{-9}/${a}\\times10^{-6}$ です。`], [`$= ${n(lam / a, 4)}$ mrad, i.e. $${n(lam / a, 3)}$ mm on a screen 1 m away.`, `$= ${n(lam / a, 4)}$ mrad で、1 m 先のスクリーンでは $${n(lam / a, 3)}$ mm です。`]],
        set: { shape: 0, a, lam },
      };
      return {
        q: [`A circular hole of diameter $D = ${a}\\ \\mu$m is lit at $\\lambda = ${lam}$ nm. What is the angular radius of the first dark ring? In mrad, two decimals.`, `直径 $D = ${a}\\ \\mu$m の円い穴を $\\lambda = ${lam}$ nm で照らします。最初の暗い輪の角半径はいくらですか。mrad で小数第 2 位まで答えてください。`],
        a: { type: 'num', v: (1.21967 * lam) / a, tol: 0.006, unit: ['mrad', 'ミリラジアン'] },
        hint: ['Airy: $\\sin\\theta_1 = 1.22\\lambda/D$.', 'エアリー：$\\sin\\theta_1 = 1.22\\lambda/D$ です。'],
        sol: [[`$J_1(x) = 0$ first at $x = 3.832$, so $\\pi D\\theta_1/\\lambda = 3.832$, $\\theta_1 = 1.220\\lambda/D$.`, `$J_1(x) = 0$ は最初に $x = 3.832$ なので $\\pi D\\theta_1/\\lambda = 3.832$、$\\theta_1 = 1.220\\lambda/D$ です。`], [`$\\theta_1 = 1.220\\times${lam}/${a} = ${n((1.21967 * lam) / a, 4)}$ mrad.`, `$\\theta_1 = 1.220\\times${lam}/${a} = ${n((1.21967 * lam) / a, 4)}$ mrad です。`]],
        set: { shape: 2, a, lam },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.step(2, 8, 0.5), lam = r.step(450, 650, 50), th = (1.22 * lam * 1e-9) / (D * 1e-3), am = th * AM;
        return {
          q: [`A pupil of diameter $${n(D, 1)}$ mm looks at light of $${lam}$ nm. What is the Rayleigh limit $1.22\\lambda/D$ in arcminutes? Three significant figures.`, `直径 $${n(D, 1)}$ mm の瞳孔が $${lam}$ nm の光を見ています。レイリー限界 $1.22\\lambda/D$ は何分角ですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: am, rel: 0.004, unit: ['arcmin', '分角'] },
          hint: ['One radian is $3438$ arcminutes.', '1 ラジアンは $3438$ 分角です。'],
          sol: [[`$1.22\\times${lam}\\times10^{-9}/${n(D, 1)}\\times10^{-3} = ${sig(th, 4)}$ rad.`, `$1.22\\times${lam}\\times10^{-9}/${n(D, 1)}\\times10^{-3} = ${sig(th, 4)}$ rad です。`], [`Times $3438$: $${sig(am, 4)}'$. Two stars closer than this blur into one.`, `$3438$ をかけて $${sig(am, 4)}'$ です。これより近い二つの星は一つにぼやけます。`]],
          set: { shape: 2, a: 100, lam },
        };
      }
      if (form === 1) {
        const s = r.step(40, 300, 10), lam = r.step(400, 700, 10), sp = lam / s;
        return {
          q: [`Two small holes are $s = ${s}\\ \\mu$m apart, lit at $\\lambda = ${lam}$ nm. What is the angular spacing of the fringes crossing their pattern? In mrad, two decimals.`, `二つの小さな穴が $s = ${s}\\ \\mu$m 離れていて、$\\lambda = ${lam}$ nm で照らされています。模様を横切る縞の角度の間隔はいくらですか。mrad で小数第 2 位まで答えてください。`],
          a: { type: 'num', v: sp, tol: 0.006, unit: ['mrad', 'ミリラジアン'] },
          hint: ['The pattern is one hole\'s pattern times $\\cos^2(\\pi s\\theta/\\lambda)$.', '模様は一つの穴の模様に $\\cos^2(\\pi s\\theta/\\lambda)$ をかけたものです。'],
          sol: [[`Bright fringes where $s\\theta = m\\lambda$, so they are $\\lambda/s$ apart.`, `明るい縞は $s\\theta = m\\lambda$ のところにあるので、間隔は $\\lambda/s$ です。`], [`$${lam}/${s} = ${n(sp, 4)}$ mrad.`, `$${lam}/${s} = ${n(sp, 4)}$ mrad です。`]],
          set: { shape: 4, a: s, lam },
        };
      }
      const a = r.step(40, 300, 10), lam = r.step(400, 700, 10), z = r.step(0.5, 3, 0.5), x = (lam / a) * z;
      return {
        q: [`A square of side $${a}\\ \\mu$m lit at $${lam}$ nm casts its Fraunhofer pattern on a screen $${n(z, 1)}$ m away. How wide is the central bright square, from zero to zero? In mm, two decimals.`, `一辺 $${a}\\ \\mu$m の正方形を $${lam}$ nm で照らし、$${n(z, 1)}$ m 先のスクリーンにフラウンホーファー模様を映します。中央の明るい正方形の幅（零点から零点まで）はいくらですか。mm で小数第 2 位まで答えてください。`],
        a: { type: 'num', v: 2 * x, tol: 0.006, unit: ['mm', 'mm'] },
        hint: ['The zeros are at $\\pm\\lambda/a$; multiply by $z$.', '零点は $\\pm\\lambda/a$ にあり、$z$ をかけます。'],
        sol: [[`$\\lambda/a = ${n(lam / a, 4)}$ mrad, so each zero is $${n(x, 4)}$ mm from the center.`, `$\\lambda/a = ${n(lam / a, 4)}$ mrad なので、各零点は中心から $${n(x, 4)}$ mm です。`], [`Width $2\\lambda z/a = ${n(2 * x, 4)}$ mm.`, `幅は $2\\lambda z/a = ${n(2 * x, 4)}$ mm です。`]],
        set: { shape: 0, a, lam },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([2, 3, 4]);
        return {
          q: [`An aperture is shrunk by a factor $${k}$ in every direction. By what factor does the angular size of its Fraunhofer pattern change?`, `開口をあらゆる方向に $${k}$ 分の 1 に縮めます。フラウンホーファー模様の角度の大きさは何倍になりますか。`],
          a: { type: 'num', v: k, rel: 0.001 },
          hint: ['Scaling: if $A(x)\\to A(kx)$ then $\\hat A(f)\\to\\hat A(f/k)/k$.', '相似：$A(x)\\to A(kx)$ なら $\\hat A(f)\\to\\hat A(f/k)/k$ です。'],
          sol: [['Shrinking the aperture by $k$ stretches its Fourier transform by $k$.', '開口を $k$ 分の 1 にすると、フーリエ変換は $k$ 倍に伸びます。'], [`Every angle in the pattern grows by $${k}$, while the total power through the aperture falls by $${k * k}$.`, `模様のすべての角度が $${k}$ 倍になり、開口を通る全パワーは $${k * k}$ 分の 1 になります。`]],
          set: { shape: 2, a: Math.round(240 / k), lam: 600 },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [which ? 'A telescope\'s secondary mirror blocks the middle of the aperture. Compared with a clear aperture, the central disk of its image is:' : 'A long slit is turned from vertical to horizontal. Its diffraction pattern:', which ? '望遠鏡の副鏡が開口の中央をふさいでいます。ふさがれていない開口と比べて、像の中心の円盤はどうなりますか。' : '細長いスリットを縦から横に回します。回折模様はどうなりますか。'],
          a: { type: 'choice', v: 0, opts: which ? [['slightly narrower, with more light in the rings', 'わずかに細くなり、輪に入る光が増える'], ['wider, with less light in the rings', '太くなり、輪に入る光が減る'], ['unchanged except dimmer', '暗くなるだけで変わらない']] : [['turns with it: the spread is always across the slit', 'いっしょに回る（広がりは常にスリットを横切る方向）'], ['stays put, since only the shape matters', '形だけで決まるので動かない'], ['spreads along the slit instead', '代わりにスリットに沿って広がる']] },
          hint: [which ? 'The annulus is a circle minus a smaller circle; compare where the first zero falls.' : 'The narrow dimension has the widest transform.', which ? '輪帯は円から小さな円を引いたものです。最初の零点の位置を比べます。' : '狭い方向の変換がいちばん広くなります。'],
          sol: [[which ? 'Subtracting the small circle\'s broad Airy pattern lowers the center relative to the wings.' : 'The transform of a rotated function is the rotated transform.', which ? '小さな円の広いエアリー模様を引くと、中心が裾に比べて下がります。' : '回転した関数の変換は、変換を回転したものです。'], [which ? 'The first zero moves in (to about $1.06\\lambda/a$ for an obstruction of $0.4$) and power moves to the rings.' : 'The pattern turns by the same angle and stays spread across the slit\'s narrow side.', which ? '最初の零点は内側へ移り（遮蔽が $0.4$ なら約 $1.06\\lambda/a$）、パワーは輪へ移ります。' : '模様は同じ角度だけ回り、スリットの狭い方向に広がったままです。']],
          set: { shape: which ? 3 : 1, a: 120, lam: 600 },
        };
      }
      const lam = r.step(400, 700, 10), th = r.step(2, 12, 0.5), D = (1.21967 * lam) / th;
      return {
        q: [`The first dark ring of an Airy pattern at $\\lambda = ${lam}$ nm is at $${n(th, 1)}$ mrad. What is the diameter of the hole? In $\\mu$m, three significant figures.`, `$\\lambda = ${lam}$ nm でのエアリー模様の最初の暗い輪が $${n(th, 1)}$ mrad にあります。穴の直径はいくらですか。$\\mu$m で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: D, rel: 0.004, unit: ['μm', 'μm'] },
        hint: ['Invert $\\theta_1 = 1.22\\lambda/D$.', '$\\theta_1 = 1.22\\lambda/D$ を逆に解きます。'],
        sol: [[`$D = 1.220\\lambda/\\theta_1 = 1.220\\times${lam}\\ \\text{nm}/${n(th, 1)}\\times10^{-3}$.`, `$D = 1.220\\lambda/\\theta_1 = 1.220\\times${lam}\\ \\text{nm}/${n(th, 1)}\\times10^{-3}$ です。`], [`$D = ${sig(D, 4)}\\ \\mu$m: measuring a ring measures the hole.`, `$D = ${sig(D, 4)}\\ \\mu$m です。輪を測ると穴が測れます。`]],
        set: { shape: 2, a: Math.min(300, Math.max(20, Math.round(D))), lam },
      };
    },
  ];

  /* ---------------- id-fresnel ---------------- */
  const LAM = 633e-9;
  Q['id-fresnel'] = [
    (r) => {
      const form = r.int(0, 1), a = r.step(0.3, 1.5, 0.05), z = r.step(0.2, 4, 0.1), NF = ((a * 1e-3) ** 2) / (LAM * z);
      if (form === 0) return {
        q: [`A hole of radius $a = ${n(a, 2)}$ mm is lit by a $633$ nm laser. What is the Fresnel number $N_F = a^2/\\lambda z$ on a screen at $z = ${n(z, 1)}$ m? Three significant figures.`, `半径 $a = ${n(a, 2)}$ mm の穴を $633$ nm のレーザーで照らします。$z = ${n(z, 1)}$ m のスクリーンでのフレネル数 $N_F = a^2/\\lambda z$ はいくらですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: NF, rel: 0.004 },
        hint: ['Put everything in meters.', 'すべてメートルにします。'],
        sol: [[`$a^2 = ${sig((a * 1e-3) ** 2, 4)}$ m$^2$, $\\lambda z = ${sig(LAM * z, 4)}$ m$^2$.`, `$a^2 = ${sig((a * 1e-3) ** 2, 4)}$ m$^2$、$\\lambda z = ${sig(LAM * z, 4)}$ m$^2$ です。`], [`$N_F = ${sig(NF, 4)}$: the hole holds that many Fresnel zones.`, `$N_F = ${sig(NF, 4)}$ で、穴にはそれだけの数のフレネル帯が入ります。`]],
        set: { obj: 0, a, z },
      };
      const k = r.int(1, 6), rk = Math.sqrt(k * LAM * z) * 1e3;
      return {
        q: [`On a screen $z = ${n(z, 1)}$ m from a hole, lit at $633$ nm, at what radius does Fresnel zone number $${k}$ end? In mm, three significant figures.`, `穴から $z = ${n(z, 1)}$ m のスクリーンで、$633$ nm の光のとき、$${k}$ 番目のフレネル帯はどの半径で終わりますか。mm で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: rk, rel: 0.004, unit: ['mm', 'mm'] },
        hint: ['$r_n = \\sqrt{n\\lambda z}$.', '$r_n = \\sqrt{n\\lambda z}$ です。'],
        sol: [[`$${k}\\lambda z = ${sig(k * LAM * z, 4)}$ m$^2$.`, `$${k}\\lambda z = ${sig(k * LAM * z, 4)}$ m$^2$ です。`], [`$r_{${k}} = ${sig(rk, 4)}$ mm; successive zones are thinner but have equal areas.`, `$r_{${k}} = ${sig(rk, 4)}$ mm です。外側の帯ほど細くなりますが、面積は等しくなります。`]],
        set: { obj: 0, a: Math.min(1.5, Math.max(0.25, Math.round(rk * 20) / 20)), z },
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.step(0.5, 1.5, 0.05);
      if (form === 0) {
        const z = r.step(0.2, 4, 0.05), NF = ((a * 1e-3) ** 2) / (LAM * z), I = 4 * Math.sin((Math.PI * NF) / 2) ** 2;
        return {
          q: [`Behind a hole of radius $${n(a, 2)}$ mm lit at $633$ nm, what is the on-axis intensity relative to the open beam at $z = ${n(z, 2)}$ m? Three decimals.`, `$633$ nm で照らした半径 $${n(a, 2)}$ mm の穴の後ろ、$z = ${n(z, 2)}$ m での軸上の強度は、さえぎるもののないビームの何倍ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: I, tol: 0.0015 },
          hint: ['$I/I_0 = 4\\sin^2(\\pi N_F/2)$.', '$I/I_0 = 4\\sin^2(\\pi N_F/2)$ です。'],
          sol: [[`$N_F = ${n(NF, 4)}$.`, `$N_F = ${n(NF, 4)}$ です。`], [`$4\\sin^2(${n((Math.PI * NF) / 2, 4)}) = ${n(I, 4)}$.`, `$4\\sin^2(${n((Math.PI * NF) / 2, 4)}) = ${n(I, 4)}$ です。`]],
          set: { obj: 0, a, z },
        };
      }
      const k = r.int(1, 4), z = ((a * 1e-3) ** 2) / (LAM * (2 * k - 1));
      return {
        q: [`Behind a hole of radius $${n(a, 2)}$ mm lit at $633$ nm, at what distance does the center have the ${['1st', '2nd', '3rd', '4th'][k - 1]} bright maximum counted from far away ($N_F = ${2 * k - 1}$)? In m, three significant figures.`, `$633$ nm で照らした半径 $${n(a, 2)}$ mm の穴の後ろで、遠くから数えて ${k} 番目の明るい極大（$N_F = ${2 * k - 1}$）が中心に来るのはどの距離ですか。m で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: z, rel: 0.004, unit: ['m', 'm'] },
        hint: ['Maxima of $\\sin^2(\\pi N_F/2)$ at odd $N_F$; solve $N_F = a^2/\\lambda z$ for $z$.', '$\\sin^2(\\pi N_F/2)$ の極大は奇数の $N_F$ です。$N_F = a^2/\\lambda z$ を $z$ について解きます。'],
        sol: [[`$z = a^2/(\\lambda N_F) = ${sig((a * 1e-3) ** 2, 4)}/(633\\times10^{-9}\\times${2 * k - 1})$.`, `$z = a^2/(\\lambda N_F) = ${sig((a * 1e-3) ** 2, 4)}/(633\\times10^{-9}\\times${2 * k - 1})$ です。`], [`$z = ${sig(z, 4)}$ m, where the center is four times the incident intensity.`, `$z = ${sig(z, 4)}$ m で、中心は入射光の 4 倍の強度になります。`]],
        set: { obj: 0, a, z: Math.min(4, Math.max(0.1, Math.round(z * 100) / 100)) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = r.step(0.2, 4, 0.1), a = r.step(0.3, 1.5, 0.1);
        return {
          q: [`An opaque disk of radius $${n(a, 1)}$ mm is lit by a $633$ nm laser. What is the on-axis intensity relative to the open beam at $z = ${n(z, 1)}$ m?`, `半径 $${n(a, 1)}$ mm の不透明な円板を $633$ nm のレーザーで照らします。$z = ${n(z, 1)}$ m での軸上の強度は、さえぎるもののないビームの何倍ですか。`],
          a: { type: 'num', v: 1, tol: 0.005 },
          hint: ['Babinet: disk field = open field minus hole field.', 'バビネ：円板の場 = さえぎるもののない場 − 穴の場です。'],
          sol: [['On axis the hole gives $1 - e^{i\\pi N_F}$, so the disk gives $1 - (1 - e^{i\\pi N_F}) = e^{i\\pi N_F}$.', '軸上では穴は $1 - e^{i\\pi N_F}$ を与えるので、円板は $1 - (1 - e^{i\\pi N_F}) = e^{i\\pi N_F}$ を与えます。'], ['Its modulus squared is $1$ at every distance: the Poisson spot.', 'その絶対値の 2 乗はどの距離でも $1$ です。これがポアソンの斑点です。']],
          set: { obj: 1, a, z },
        };
      }
      if (form === 1) {
        return {
          q: ['Write the on-axis intensity behind a circular hole, relative to the open beam, as a function of the Fresnel number $x = N_F$.', '円い穴の後ろの軸上の強度を、さえぎるもののないビームに対する比として、フレネル数 $x = N_F$ の関数で書いてください。'],
          a: { type: 'expr', v: '4*sin(pi*x/2)^2', vars: ['x'], dom: { x: [0.2, 3.5] } },
          hint: ['Integrate $e^{i\\pi\\rho^2/\\lambda z}\\rho$ from $0$ to $a$.', '$e^{i\\pi\\rho^2/\\lambda z}\\rho$ を $0$ から $a$ まで積分します。'],
          sol: [['The on-axis field is $U/U_0 = 1 - e^{i\\pi N_F}$.', '軸上の場は $U/U_0 = 1 - e^{i\\pi N_F}$ です。'], ['$|1 - e^{i\\theta}|^2 = 2 - 2\\cos\\theta = 4\\sin^2(\\theta/2)$, so $I/I_0 = 4\\sin^2(\\pi x/2)$.', '$|1 - e^{i\\theta}|^2 = 2 - 2\\cos\\theta = 4\\sin^2(\\theta/2)$ なので $I/I_0 = 4\\sin^2(\\pi x/2)$ です。']],
          set: { obj: 0, a: 1, z: 1.58 },
        };
      }
      const a = r.step(0.5, 1.5, 0.1), k = r.int(1, 3), z = ((a * 1e-3) ** 2) / (LAM * 2 * k);
      return {
        q: [`A hole of radius $${n(a, 1)}$ mm at $633$ nm: at what distance does the center go dark for the ${['1st', '2nd', '3rd'][k - 1]} time as the screen moves in from far away? In m, three significant figures.`, `$633$ nm での半径 $${n(a, 1)}$ mm の穴：スクリーンを遠くから近づけていくと、中心が ${k} 回目に暗くなるのはどの距離ですか。m で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: z, rel: 0.004, unit: ['m', 'm'] },
        hint: ['Dark when $N_F$ is even.', '$N_F$ が偶数のとき暗くなります。'],
        sol: [[`Moving in raises $N_F$; the ${k}th even value is $N_F = ${2 * k}$.`, `近づけると $N_F$ が増え、${k} 番目の偶数は $N_F = ${2 * k}$ です。`], [`$z = a^2/(${2 * k}\\lambda) = ${sig(z, 4)}$ m: two zones cancel in pairs.`, `$z = a^2/(${2 * k}\\lambda) = ${sig(z, 4)}$ m で、帯が二つずつ打ち消し合います。`]],
        set: { obj: 0, a, z: Math.min(4, Math.max(0.1, Math.round(z * 100) / 100)) },
      };
    },
  ];
})();
