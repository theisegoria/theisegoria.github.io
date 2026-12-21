'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, TAU = 2 * PI, G = 9.81, Gt = 1.5;
  const wl = (r0, b, lam) => TAU * Math.sqrt((r0 * b) / lam);
  const snapLam = (x) => Math.min(0.4, Math.max(0.02, Math.round(x / 0.005) * 0.005));

  /* ---------------- wheelset-steering ---------------- */
  Q['wheelset-steering'] = [
    (r) => {
      const form = r.int(0, 1), lam = r.pick([0.025, 0.05, 0.1, 0.15, 0.2]), d = r.pick([840, 860, 880, 900, 920, 960, 1000]), r0 = d / 2000;
      if (form === 0) {
        const y = r.step(1, 7, 0.5), dr = 2 * lam * y;
        return {
          q: [`A wheelset with treads of conicity $\\lambda = ${n(lam, 3)}$ is shifted $${n(y, 1)}$ mm sideways. By how much do the rolling radii of its two wheels differ? In mm.`, `円錐度 $\\lambda = ${n(lam, 3)}$ の踏面をもつ輪軸が、横に $${n(y, 1)}$ mm ずれています。2 つの車輪の転がり半径の差はいくらですか。mm で答えてください。`],
          a: { type: 'num', v: dr, rel: 0.005, unit: ['mm', 'mm'] },
          hint: ['One wheel rolls on $r_0 + \\lambda y$, the other on $r_0 - \\lambda y$.', '一方の車輪は $r_0 + \\lambda y$、もう一方は $r_0 - \\lambda y$ で転がります。'],
          sol: [[`$r_L - r_R = 2\\lambda y = 2 \\times ${n(lam, 3)} \\times ${n(y, 1)} = ${n(dr, 3)}$ mm.`, `$r_L - r_R = 2\\lambda y = 2 \\times ${n(lam, 3)} \\times ${n(y, 1)} = ${n(dr, 3)}$ mm です。`], [`A fraction of a millimetre on a wheel of radius ${n(d / 2, 0)} mm is all the steering signal the wheelset needs.`, `半径 ${n(d / 2, 0)} mm の車輪で 1 mm にも満たない差ですが、輪軸が向きを変えるにはそれで十分です。`]],
          set: { y, lam, d },
        };
      }
      const L = wl(r0, 0.75, lam);
      return {
        q: [`Wheels of diameter $${d}$ mm with conicity $\\lambda = ${n(lam, 3)}$ run on track whose contact points are $2b = 1.5$ m apart. What is Klingel's wavelength? In metres.`, `直径 $${d}$ mm、円錐度 $\\lambda = ${n(lam, 3)}$ の車輪が、接触点の間隔 $2b = 1.5$ m の軌道を走ります。クリンゲル波長はいくらですか。m で答えてください。`],
        a: { type: 'num', v: L, rel: 0.005, unit: ['m', 'm'] },
        hint: ['$\\Lambda = 2\\pi\\sqrt{r_0 b/\\lambda}$ with $r_0$ half the diameter.', '$\\Lambda = 2\\pi\\sqrt{r_0 b/\\lambda}$ で、$r_0$ は直径の半分です。'],
        sol: [[`$r_0 b = ${n(r0, 3)} \\times 0.75 = ${n(r0 * 0.75, 4)}$ m².`, `$r_0 b = ${n(r0, 3)} \\times 0.75 = ${n(r0 * 0.75, 4)}$ m² です。`], [`$\\Lambda = 2\\pi\\sqrt{${n(r0 * 0.75, 4)}/${n(lam, 3)}} = ${n(L, 2)}$ m: the wheelset weaves once every ${n(L, 1)} m of track.`, `$\\Lambda = 2\\pi\\sqrt{${n(r0 * 0.75, 4)}/${n(lam, 3)}} = ${n(L, 2)}$ m で、輪軸は軌道 ${n(L, 1)} m ごとに 1 回蛇行します。`]],
        set: { lam, d },
      };
    },
    (r) => {
      const form = r.int(0, 2), lam = r.pick([0.025, 0.05, 0.075, 0.1, 0.15]), d = r.pick([860, 900, 920, 960]), r0 = d / 2000, b = 0.75;
      if (form === 0) {
        const y = r.step(1, 7, 0.5), R = (r0 * b) / (lam * y / 1000);
        return {
          q: [`A wheelset ($r_0 = ${n(r0, 3)}$ m, $b = 0.75$ m, $\\lambda = ${n(lam, 3)}$) sits $${n(y, 1)}$ mm off centre. What radius of curve does it follow by rolling alone? In metres.`, `輪軸（$r_0 = ${n(r0, 3)}$ m、$b = 0.75$ m、$\\lambda = ${n(lam, 3)}$）が中心から $${n(y, 1)}$ mm ずれています。転がりだけで沿う曲線の半径はいくらですか。m で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['m', 'm'] },
          hint: ['$R = r_0 b/(\\lambda y)$, with $y$ in metres.', '$R = r_0 b/(\\lambda y)$ で、$y$ は m で表します。'],
          sol: [[`$\\lambda y = ${n(lam, 3)} \\times ${n(y / 1000, 4)} = ${sig(lam * y / 1000, 3)}$ m.`, `$\\lambda y = ${n(lam, 3)} \\times ${n(y / 1000, 4)} = ${sig(lam * y / 1000, 3)}$ m です。`], [`$R = ${n(r0 * b, 4)}/${sig(lam * y / 1000, 3)} = ${n(R, 0)}$ m. The more it shifts, the tighter the curve it rounds without slipping.`, `$R = ${n(r0 * b, 4)}/${sig(lam * y / 1000, 3)} = ${n(R, 0)}$ m です。ずれが大きいほど、すべらずに曲がれる曲線は急になります。`]],
          set: { y, lam, d },
        };
      }
      if (form === 1) {
        const R = r.pick([1000, 1500, 2000, 2500, 3000, 4000, 5000]), y = ((r0 * b) / (lam * R)) * 1000;
        return {
          q: [`How far must a wheelset ($r_0 = ${n(r0, 3)}$ m, $b = 0.75$ m, $\\lambda = ${n(lam, 3)}$) shift outward to round a $${R}$ m curve by rolling alone? In mm.`, `輪軸（$r_0 = ${n(r0, 3)}$ m、$b = 0.75$ m、$\\lambda = ${n(lam, 3)}$）が $${R}$ m の曲線を転がりだけで曲がるには、外側へどれだけずれる必要がありますか。mm で答えてください。`],
          a: { type: 'num', v: y, rel: 0.005, unit: ['mm', 'mm'] },
          hint: ['Invert $R = r_0 b/(\\lambda y)$.', '$R = r_0 b/(\\lambda y)$ を $y$ について解きます。'],
          sol: [[`$y = r_0 b/(\\lambda R) = ${n(r0 * b, 4)}/(${n(lam, 3)} \\times ${R})$.`, `$y = r_0 b/(\\lambda R) = ${n(r0 * b, 4)}/(${n(lam, 3)} \\times ${R})$ です。`], [`$y = ${n(y, 2)}$ mm, ${y > 7 ? 'more than the roughly 7 mm of flange clearance, so the flange must help' : 'within the roughly 7 mm of flange clearance, so no flange contact is needed'}.`, `$y = ${n(y, 2)}$ mm で、${y > 7 ? 'フランジの遊び約 7 mm を超えるので、フランジの助けが必要です' : 'フランジの遊び約 7 mm の範囲内なので、フランジの接触は要りません'}。`]],
          set: y <= 7 ? { y: Math.round(y * 10) / 10, lam, d } : { lam, d },
        };
      }
      const l2 = r.pick([0.025, 0.05, 0.1, 0.2, 0.3].filter((x) => x !== lam)), ratio = Math.sqrt(lam / l2);
      return {
        q: [`Wear raises a wheelset's conicity from $${n(lam, 3)}$ to $${n(l2, 3)}$. By what factor does its Klingel wavelength change? (New over old.)`, `摩耗で輪軸の円錐度が $${n(lam, 3)}$ から $${n(l2, 3)}$ に変わります。クリンゲル波長は何倍になりますか（新しい値 ÷ 元の値）。`],
        a: { type: 'num', v: ratio, rel: 0.005 },
        hint: ['$\\Lambda \\propto 1/\\sqrt{\\lambda}$.', '$\\Lambda \\propto 1/\\sqrt{\\lambda}$ です。'],
        sol: [[`$\\Lambda_2/\\Lambda_1 = \\sqrt{\\lambda_1/\\lambda_2} = \\sqrt{${n(lam, 3)}/${n(l2, 3)}}$.`, `$\\Lambda_2/\\Lambda_1 = \\sqrt{\\lambda_1/\\lambda_2} = \\sqrt{${n(lam, 3)}/${n(l2, 3)}}$ です。`], [`The factor is $${n(ratio, 3)}$: ${ratio < 1 ? 'a steeper cone weaves more tightly' : 'a flatter cone weaves more gently'}.`, `倍率は $${n(ratio, 3)}$ です。${ratio < 1 ? '急な円錐ほど細かく蛇行します' : '緩い円錐ほどゆったりと蛇行します'}。`]],
        set: { lam: l2, d },
      };
    },
    (r) => {
      const form = r.int(0, 2), lam = r.pick([0.025, 0.05, 0.1, 0.15, 0.2]), r0 = r.pick([0.43, 0.44, 0.45, 0.46, 0.48]), b = 0.75;
      if (form === 0) {
        const y0 = r.int(2, 6), k = Math.sqrt(lam / (r0 * b));
        return {
          q: [`A wheelset ($r_0 = ${n(r0, 2)}$ m, $b = 0.75$ m, $\\lambda = ${n(lam, 3)}$) starts $${y0}$ mm off centre with no yaw. Rolling without slip, write its offset $y$ in mm as a function of the distance $x$ travelled in metres.`, `輪軸（$r_0 = ${n(r0, 2)}$ m、$b = 0.75$ m、$\\lambda = ${n(lam, 3)}$）が、ヨー角 0 で中心から $${y0}$ mm ずれた状態から走り始めます。すべりなしに転がるとき、ずれ $y$（mm）を走行距離 $x$（m）の関数として書いてください。`],
          a: { type: 'expr', v: `${y0}*cos(${n(k, 6)}*x)`, vars: ['x'], dom: { x: [0.3, 9] }, lhs: ['$y(x) =$', '$y(x) =$'] },
          hint: ['Solve $y\'\' = -\\lambda y/(r_0 b)$ with $y(0) = y_0$, $y\'(0) = 0$.', '$y\'\' = -\\lambda y/(r_0 b)$ を $y(0) = y_0$、$y\'(0) = 0$ で解きます。'],
          sol: [[`The wavenumber is $k = \\sqrt{\\lambda/(r_0 b)} = \\sqrt{${n(lam, 3)}/${n(r0 * b, 4)}} = ${n(k, 4)}$ per metre.`, `波数は $k = \\sqrt{\\lambda/(r_0 b)} = \\sqrt{${n(lam, 3)}/${n(r0 * b, 4)}} = ${n(k, 4)}$ m⁻¹ です。`], [`$y(x) = ${y0}\\cos(${n(k, 4)}x)$ mm, a sine wave of wavelength $2\\pi/k = ${n(TAU / k, 2)}$ m.`, `$y(x) = ${y0}\\cos(${n(k, 4)}x)$ mm で、波長 $2\\pi/k = ${n(TAU / k, 2)}$ m の正弦波です。`]],
          set: { y: y0, lam, d: Math.round(r0 * 2000 / 10) * 10 },
        };
      }
      if (form === 1) {
        const c = r.step(5, 8, 0.5), R = (r0 * b) / (lam * c / 1000);
        return {
          q: [`The flanges of a wheelset ($r_0 = ${n(r0, 2)}$ m, $b = 0.75$ m, $\\lambda = ${n(lam, 3)}$) touch the rail at $${n(c, 1)}$ mm of offset. What is the tightest curve it can round by rolling alone? In metres.`, `輪軸（$r_0 = ${n(r0, 2)}$ m、$b = 0.75$ m、$\\lambda = ${n(lam, 3)}$）のフランジは、ずれが $${n(c, 1)}$ mm になるとレールに当たります。転がりだけで曲がれる最も急な曲線の半径はいくらですか。m で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['m', 'm'] },
          hint: ['The largest offset gives the smallest radius.', '最大のずれが最小の半径を与えます。'],
          sol: [[`$R_{min} = r_0 b/(\\lambda y_{max}) = ${n(r0 * b, 4)}/(${n(lam, 3)} \\times ${n(c / 1000, 4)})$.`, `$R_{min} = r_0 b/(\\lambda y_{max}) = ${n(r0 * b, 4)}/(${n(lam, 3)} \\times ${n(c / 1000, 4)})$ です。`], [`$R_{min} = ${n(R, 0)}$ m. Any tighter curve needs flange contact or a steering bogie.`, `$R_{min} = ${n(R, 0)}$ m です。それより急な曲線では、フランジの接触か操舵台車が必要です。`]],
          set: { y: Math.min(7, c), lam },
        };
      }
      const Lw = r.step(10, 30, 0.5), lam2 = (4 * PI * PI * r0 * b) / (Lw * Lw);
      return {
        q: [`What tread conicity gives a wheelset with $r_0 = ${n(r0, 2)}$ m and $b = 0.75$ m a Klingel wavelength of $${n(Lw, 1)}$ m? Three decimals.`, `$r_0 = ${n(r0, 2)}$ m、$b = 0.75$ m の輪軸のクリンゲル波長を $${n(Lw, 1)}$ m にするには、踏面の円錐度をいくらにすればよいですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: lam2, tol: 0.0006 },
        hint: ['Square $\\Lambda = 2\\pi\\sqrt{r_0 b/\\lambda}$ and solve for $\\lambda$.', '$\\Lambda = 2\\pi\\sqrt{r_0 b/\\lambda}$ を 2 乗して $\\lambda$ について解きます。'],
        sol: [[`$\\lambda = 4\\pi^2 r_0 b/\\Lambda^2 = 39.48 \\times ${n(r0 * b, 4)}/${n(Lw, 1)}^2$.`, `$\\lambda = 4\\pi^2 r_0 b/\\Lambda^2 = 39.48 \\times ${n(r0 * b, 4)}/${n(Lw, 1)}^2$ です。`], [`$\\lambda = ${n(lam2, 4)}$, about 1 in ${n(1 / lam2, 0)}. Longer, gentler weaving needs a flatter cone.`, `$\\lambda = ${n(lam2, 4)}$ で、約 1/${n(1 / lam2, 0)} です。長くゆったりした蛇行には、緩い円錐が必要です。`]],
        set: { lam: snapLam(lam2) },
      };
    },
  ];

  /* ---------------- wheelset-hunting ---------------- */
  // characteristic quartic of the wheelset model used on the page
  const quartic = (V, lam, kp, ky = 1e6, m = 1250, I = 700, f = 10e6, r0 = 0.46, b = 0.75) => {
    const cy = (2 * f) / V, cp = (2 * f * b * b) / V;
    return [m * I, m * cp + I * cy, m * kp + cy * cp + I * ky, cy * kp + cp * ky, ky * kp + (4 * f * f * lam * b) / r0];
  };
  Q['wheelset-hunting'] = [
    (r) => {
      const form = r.int(0, 1), Vk = r.step(80, 400, 10), V = Vk / 3.6, Lw = r.step(10, 30, 0.5);
      if (form === 0) {
        const fq = V / Lw;
        return {
          q: [`A wheelset weaving with a wavelength of $${n(Lw, 1)}$ m travels at $${Vk}$ km/h. At what frequency does it swing from side to side? In Hz.`, `波長 $${n(Lw, 1)}$ m で蛇行する輪軸が $${Vk}$ km/h で走っています。左右に振れる振動数はいくらですか。Hz で答えてください。`],
          a: { type: 'num', v: fq, rel: 0.005, unit: ['Hz', 'Hz'] },
          hint: ['Frequency is speed divided by wavelength, with the speed in m/s.', '振動数は速度を波長で割ったもので、速度は m/s で表します。'],
          sol: [[`$V = ${Vk}/3.6 = ${n(V, 2)}$ m/s.`, `$V = ${Vk}/3.6 = ${n(V, 2)}$ m/s です。`], [`$f = V/\\Lambda = ${n(V, 2)}/${n(Lw, 1)} = ${n(fq, 2)}$ Hz, rising in step with speed.`, `$f = V/\\Lambda = ${n(V, 2)}/${n(Lw, 1)} = ${n(fq, 2)}$ Hz で、速度に比例して上がります。`]],
          set: Vk <= 500 ? { V: Vk } : undefined,
        };
      }
      const fq = r.step(2, 9, 0.1), Vx = fq * Lw * 3.6;
      return {
        q: [`A wheelset with a Klingel wavelength of $${n(Lw, 1)}$ m is seen swinging at $${n(fq, 1)}$ Hz. How fast is the train going? In km/h.`, `クリンゲル波長 $${n(Lw, 1)}$ m の輪軸が $${n(fq, 1)}$ Hz で振れています。列車の速度はいくらですか。km/h で答えてください。`],
        a: { type: 'num', v: Vx, rel: 0.005, unit: ['km/h', 'km/h'] },
        hint: ['$V = f\\Lambda$.', '$V = f\\Lambda$ です。'],
        sol: [[`$V = ${n(fq, 1)} \\times ${n(Lw, 1)} = ${n(fq * Lw, 2)}$ m/s.`, `$V = ${n(fq, 1)} \\times ${n(Lw, 1)} = ${n(fq * Lw, 2)}$ m/s です。`], [`That is $${n(Vx, 0)}$ km/h: a hunting frequency is a speedometer.`, `これは $${n(Vx, 0)}$ km/h です。蛇行動の振動数は速度計の役目を果たします。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const lam = r.pick([0.05, 0.1, 0.15, 0.2, 0.3]), Vk = r.step(100, 400, 10), V = Vk / 3.6, Lw = TAU * Math.sqrt(0.345 / lam), fq = V / Lw;
        return {
          q: [`A wheelset with $r_0 = 0.46$ m, $b = 0.75$ m and effective conicity $${n(lam, 2)}$ runs at $${Vk}$ km/h. At what frequency would pure rolling make it weave? In Hz.`, `$r_0 = 0.46$ m、$b = 0.75$ m、実効円錐度 $${n(lam, 2)}$ の輪軸が $${Vk}$ km/h で走ります。純転がりなら何 Hz で蛇行しますか。`],
          a: { type: 'num', v: fq, rel: 0.005, unit: ['Hz', 'Hz'] },
          hint: ['Find $\\Lambda$ first, then $f = V/\\Lambda$.', 'まず $\\Lambda$ を求め、次に $f = V/\\Lambda$ を計算します。'],
          sol: [[`$\\Lambda = 2\\pi\\sqrt{0.345/${n(lam, 2)}} = ${n(Lw, 2)}$ m and $V = ${n(V, 2)}$ m/s.`, `$\\Lambda = 2\\pi\\sqrt{0.345/${n(lam, 2)}} = ${n(Lw, 2)}$ m、$V = ${n(V, 2)}$ m/s です。`], [`$f = ${n(V, 2)}/${n(Lw, 2)} = ${n(fq, 2)}$ Hz. Near the critical speed the real hunting frequency is close to this.`, `$f = ${n(V, 2)}/${n(Lw, 2)} = ${n(fq, 2)}$ Hz です。危険速度の近くでは、実際の蛇行動の振動数はこれに近くなります。`]],
          set: { V: Vk, lam },
        };
      }
      const sgm = r.step(0.2, 4, 0.05), td = Math.log(2) / sgm, k = r.pick([2, 3, 4, 5]);
      return {
        q: [`Above its critical speed a wheelset's hunting mode grows as $e^{\\sigma t}$ with $\\sigma = ${n(sgm, 2)}$ per second. How long until a small swing is $${k}$ times larger? In seconds.`, `危険速度を超えると、輪軸の蛇行動モードは $\\sigma = ${n(sgm, 2)}$ s⁻¹ として $e^{\\sigma t}$ で成長します。小さな振れが $${k}$ 倍になるまでの時間は何秒ですか。`],
        a: { type: 'num', v: Math.log(k) / sgm, rel: 0.005, unit: ['s', 's'] },
        hint: ['Solve $e^{\\sigma t} = k$.', '$e^{\\sigma t} = k$ を解きます。'],
        sol: [[`$t = \\ln ${k}/\\sigma = ${n(Math.log(k), 4)}/${n(sgm, 2)}$.`, `$t = \\ln ${k}/\\sigma = ${n(Math.log(k), 4)}/${n(sgm, 2)}$ です。`], [`$t = ${n(Math.log(k) / sgm, 3)}$ s (it doubles every ${n(td, 2)} s), so the swing reaches the flanges within a few seconds.`, `$t = ${n(Math.log(k) / sgm, 3)}$ s です（${n(td, 2)} s ごとに 2 倍）。振れは数秒のうちにフランジに達します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const lam = r.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3]), kpM = r.pick([1, 1.5, 2, 3, 4, 5]), Vk = r.step(150, 450, 10), c = quartic(Vk / 3.6, lam, kpM * 1e6);
        const [a4, a3, a2, a1, a0] = c, h2 = a3 * a2 - a4 * a1, h3 = a1 * h2 - a3 * a3 * a0, st = h2 > 0 && h3 > 0;
        const e = (x) => sig(x, 4);
        return {
          q: [`At $${Vk}$ km/h a wheelset (conicity $${n(lam, 2)}$, yaw stiffness $${n(kpM, 1)}$ MN m/rad) has the characteristic equation $a_4s^4 + a_3s^3 + a_2s^2 + a_1s + a_0 = 0$ with $a_4 = ${e(a4)}$, $a_3 = ${e(a3)}$, $a_2 = ${e(a2)}$, $a_1 = ${e(a1)}$, $a_0 = ${e(a0)}$. Is it stable?`, `$${Vk}$ km/h で、輪軸（円錐度 $${n(lam, 2)}$、ヨー剛性 $${n(kpM, 1)}$ MN m/rad）の特性方程式は $a_4s^4 + a_3s^3 + a_2s^2 + a_1s + a_0 = 0$ で、$a_4 = ${e(a4)}$、$a_3 = ${e(a3)}$、$a_2 = ${e(a2)}$、$a_1 = ${e(a1)}$、$a_0 = ${e(a0)}$ です。安定ですか。`],
          a: { type: 'choice', opts: [['Stable: every disturbance dies away', '安定：どんな乱れも消えていく'], ['Unstable: it hunts', '不安定：蛇行動を起こす']], v: st ? 0 : 1, fixed: true },
          hint: ['For a quartic with positive coefficients, check $a_3a_2 - a_4a_1 > 0$ and $a_1(a_3a_2 - a_4a_1) - a_3^2a_0 > 0$.', '係数がすべて正の 4 次式では、$a_3a_2 - a_4a_1 > 0$ と $a_1(a_3a_2 - a_4a_1) - a_3^2a_0 > 0$ を確かめます。'],
          sol: [[`$a_3a_2 - a_4a_1 = ${e(h2)}$.`, `$a_3a_2 - a_4a_1 = ${e(h2)}$ です。`], [`$a_1(a_3a_2 - a_4a_1) - a_3^2a_0 = ${e(h3)}$, which is ${h3 > 0 ? 'positive' : 'negative'}.`, `$a_1(a_3a_2 - a_4a_1) - a_3^2a_0 = ${e(h3)}$ で、${h3 > 0 ? '正' : '負'}です。`], [st ? 'Both Hurwitz conditions hold, so all four roots lie in the left half-plane: this speed is below the critical speed.' : 'A Hurwitz condition fails, so a pair of roots has crossed into the right half-plane: this speed is above the critical speed.', st ? 'フルビッツの条件が両方とも成り立つので、4 つの根はすべて左半平面にあります。この速度は危険速度より下です。' : 'フルビッツの条件が成り立たないので、一対の根が右半平面に移っています。この速度は危険速度より上です。']],
          set: Vk <= 500 ? { V: Vk, lam, kp: kpM } : { lam, kp: kpM },
        };
      }
      const lam = r.pick([0.04, 0.05, 0.08, 0.1, 0.12, 0.2]), r0 = r.pick([0.43, 0.45, 0.46, 0.48]);
      return {
        q: [`For a massless wheelset rolling without slip ($r_0 = ${n(r0, 2)}$ m, $b = 0.75$ m, $\\lambda = ${n(lam, 2)}$), write the angular frequency $\\omega$ of its sideways motion in rad/s as a function of the speed $V$ in m/s.`, `すべりなしに転がる質量のない輪軸（$r_0 = ${n(r0, 2)}$ m、$b = 0.75$ m、$\\lambda = ${n(lam, 2)}$）について、横の運動の角振動数 $\\omega$（rad/s）を速度 $V$（m/s）の関数として書いてください。`],
        a: { type: 'expr', v: `V*sqrt(${lam}/(${r0}*0.75))`, vars: ['V'], dom: { V: [5, 90] }, lhs: ['$\\omega(V) =$', '$\\omega(V) =$'] },
        hint: ['With $x = Vt$, $\\ddot y = V^2\\,y\'\'$.', '$x = Vt$ なので $\\ddot y = V^2\\,y\'\'$ です。'],
        sol: [[`$\\ddot y = V^2 y'' = -V^2\\lambda y/(r_0 b)$, simple harmonic motion.`, `$\\ddot y = V^2 y'' = -V^2\\lambda y/(r_0 b)$ で、単振動です。`], [`$\\omega = V\\sqrt{\\lambda/(r_0 b)} = ${n(Math.sqrt(lam / (r0 * 0.75)), 4)}\\,V$. The frequency grows in proportion to speed; inertia, which grows with frequency squared, is why fast trains can hunt.`, `$\\omega = V\\sqrt{\\lambda/(r_0 b)} = ${n(Math.sqrt(lam / (r0 * 0.75)), 4)}\\,V$ です。振動数は速度に比例して上がり、振動数の 2 乗で効いてくる慣性のために、速い列車は蛇行動を起こしうるのです。`]],
        set: { lam: snapLam(lam) },
      };
    },
  ];

  /* ---------------- railway-cant ---------------- */
  const eqCant = (Vk, R) => (Gt * (Vk / 3.6) ** 2) / (G * R) * 1000;
  Q['railway-cant'] = [
    (r) => {
      const form = r.int(0, 2), R = r.step(400, 4000, 100), Vk = r.step(60, 250, 10);
      if (form === 0) {
        const E = eqCant(Vk, R);
        return {
          q: [`What cant balances a train at $${Vk}$ km/h on a $${R}$ m curve of standard-gauge track ($G = 1.5$ m)? In mm.`, `標準軌（$G = 1.5$ m）の $${R}$ m の曲線で、$${Vk}$ km/h の列車につり合うカントはいくらですか。mm で答えてください。`],
          a: { type: 'num', v: E, rel: 0.005, unit: ['mm', 'mm'] },
          hint: ['$E_{eq} = GV^2/(gR)$ with $V$ in m/s.', '$E_{eq} = GV^2/(gR)$ で、$V$ は m/s です。'],
          sol: [[`$V = ${n(Vk / 3.6, 2)}$ m/s, so $V^2/R = ${n((Vk / 3.6) ** 2 / R, 3)}$ m/s².`, `$V = ${n(Vk / 3.6, 2)}$ m/s なので、$V^2/R = ${n((Vk / 3.6) ** 2 / R, 3)}$ m/s² です。`], [`$E_{eq} = 1500 \\times ${n((Vk / 3.6) ** 2 / R, 3)}/9.81 = ${n(E, 0)}$ mm${E > 180 ? ', more than any railway would lay' : ''}.`, `$E_{eq} = 1500 \\times ${n((Vk / 3.6) ** 2 / R, 3)}/9.81 = ${n(E, 0)}$ mm です${E > 180 ? '。これはどの鉄道も敷かないほど大きな値です' : ''}。`]],
          set: Vk <= 300 && R <= 5000 ? { R, V: Vk } : undefined,
        };
      }
      if (form === 1) {
        const Eeq = r.step(100, 300, 5), E = r.step(60, 160, 5), Dd = Eeq - E;
        return {
          q: [`A train needs an equilibrium cant of $${Eeq}$ mm on a curve laid with $${E}$ mm of cant. What is its cant deficiency? In mm (negative for an excess).`, `均衡カント $${Eeq}$ mm が必要な列車が、カント $${E}$ mm の曲線を通ります。カント不足はいくらですか。mm で答えてください（超過なら負）。`],
          a: { type: 'num', v: Dd, tol: 0.5, unit: ['mm', 'mm'] },
          hint: ['$D = E_{eq} - E$.', '$D = E_{eq} - E$ です。'],
          sol: [[`$D = ${Eeq} - ${E} = ${Dd}$ mm.`, `$D = ${Eeq} - ${E} = ${Dd}$ mm です。`], [Dd >= 0 ? `The passenger is pushed outward by about $gD/G = ${n((G * Dd) / 1500, 2)}$ m/s².` : `The passenger is pushed inward by about $${n((G * -Dd) / 1500, 2)}$ m/s².`, Dd >= 0 ? `乗客は約 $gD/G = ${n((G * Dd) / 1500, 2)}$ m/s² で外側へ押されます。` : `乗客は約 $${n((G * -Dd) / 1500, 2)}$ m/s² で内側へ押されます。`]],
          set: { E },
        };
      }
      const Dd = r.step(40, 200, 5), a = (G * Dd) / 1500;
      return {
        q: [`About how much lateral acceleration does a cant deficiency of $${Dd}$ mm leave in the plane of standard-gauge track? In m/s².`, `標準軌でカント不足が $${Dd}$ mm のとき、軌道面内に残る横加速度はおよそいくらですか。m/s² で答えてください。`],
        a: { type: 'num', v: a, rel: 0.01, unit: ['m/s²', 'm/s²'] },
        hint: ['$a_q \\approx gD/G$.', '$a_q \\approx gD/G$ です。'],
        sol: [[`$a_q \\approx 9.81 \\times ${n(Dd / 1000, 3)}/1.5$.`, `$a_q \\approx 9.81 \\times ${n(Dd / 1000, 3)}/1.5$ です。`], [`$a_q \\approx ${n(a, 3)}$ m/s²; every 153 mm of deficiency is about 1 m/s².`, `$a_q \\approx ${n(a, 3)}$ m/s² で、カント不足 153 mm ごとに約 1 m/s² です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), R = r.step(500, 4000, 100), E = r.step(40, 160, 10);
      if (form === 0) {
        const Vk = r.step(80, 250, 10), V = Vk / 3.6, th = Math.asin(E / 1500), aq = (V * V / R) * Math.cos(th) - G * Math.sin(th);
        return {
          q: [`A train takes a $${R}$ m curve with $${E}$ mm of cant at $${Vk}$ km/h. What is the lateral acceleration in the plane of the track, $a_q = (V^2/R)\\cos\\theta - g\\sin\\theta$ with $\\sin\\theta = E/1500$? In m/s², three decimals.`, `列車がカント $${E}$ mm の $${R}$ m の曲線を $${Vk}$ km/h で通ります。軌道面内の横加速度 $a_q = (V^2/R)\\cos\\theta - g\\sin\\theta$（$\\sin\\theta = E/1500$）はいくらですか。m/s² で、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: aq, tol: 0.002, unit: ['m/s²', 'm/s²'] },
          hint: ['Find $\\theta$ from the cant, then resolve both accelerations along the track plane.', 'カントから $\\theta$ を求め、両方の加速度を軌道面に沿って分解します。'],
          sol: [[`$\\theta = \\arcsin(${E}/1500) = ${n(th * 180 / PI, 3)}^\\circ$ and $V^2/R = ${n(V * V / R, 4)}$ m/s².`, `$\\theta = \\arcsin(${E}/1500) = ${n(th * 180 / PI, 3)}^\\circ$、$V^2/R = ${n(V * V / R, 4)}$ m/s² です。`], [`$a_q = ${n(V * V / R, 4)} \\times ${n(Math.cos(th), 5)} - 9.81 \\times ${n(Math.sin(th), 5)} = ${n(aq, 3)}$ m/s², ${aq >= 0 ? 'outward: a cant deficiency' : 'inward: a cant excess'}.`, `$a_q = ${n(V * V / R, 4)} \\times ${n(Math.cos(th), 5)} - 9.81 \\times ${n(Math.sin(th), 5)} = ${n(aq, 3)}$ m/s² で、${aq >= 0 ? '外向き、つまりカント不足です' : '内向き、つまりカント超過です'}。`]],
          set: Vk <= 300 ? { R, E, V: Vk } : { R, E },
        };
      }
      if (form === 1) {
        const th = Math.asin(E / 1500), V = Math.sqrt(G * R * Math.tan(th)), Vk = V * 3.6;
        return {
          q: [`At what speed does a train on a $${R}$ m curve with $${E}$ mm of cant feel no sideways force (standard gauge)? In km/h.`, `カント $${E}$ mm の $${R}$ m の曲線で、列車が横向きの力を感じない速度はいくらですか（標準軌）。km/h で答えてください。`],
          a: { type: 'num', v: Vk, rel: 0.005, unit: ['km/h', 'km/h'] },
          hint: ['Balance: $V^2/R = g\\tan\\theta$ with $\\sin\\theta = E/G$.', 'つり合い：$\\sin\\theta = E/G$ として $V^2/R = g\\tan\\theta$ です。'],
          sol: [[`$\\tan\\theta = ${n(Math.tan(th), 5)}$, so $V = \\sqrt{9.81 \\times ${R} \\times ${n(Math.tan(th), 5)}} = ${n(V, 2)}$ m/s.`, `$\\tan\\theta = ${n(Math.tan(th), 5)}$ なので $V = \\sqrt{9.81 \\times ${R} \\times ${n(Math.tan(th), 5)}} = ${n(V, 2)}$ m/s です。`], [`That is $${n(Vk, 1)}$ km/h, the balancing speed; faster trains run with a deficiency, slower ones with an excess.`, `これは $${n(Vk, 1)}$ km/h で、均衡速度です。それより速い列車はカント不足、遅い列車はカント超過で走ります。`]],
          set: Vk >= 40 && Vk <= 300 ? { R, E, V: Math.round(Vk / 5) * 5 } : { R, E },
        };
      }
      const Dm = r.pick([100, 110, 130, 150]), V = Math.sqrt((G * R * (E + Dm)) / 1500), Vk = V * 3.6;
      return {
        q: [`A line allows $${Dm}$ mm of cant deficiency. What is the highest speed on a $${R}$ m curve with $${E}$ mm of cant, using $E_{eq} = GV^2/(gR)$? In km/h.`, `ある路線ではカント不足 $${Dm}$ mm まで認められています。カント $${E}$ mm の $${R}$ m の曲線での最高速度はいくらですか。$E_{eq} = GV^2/(gR)$ を使い、km/h で答えてください。`],
        a: { type: 'num', v: Vk, rel: 0.005, unit: ['km/h', 'km/h'] },
        hint: ['The allowed equilibrium cant is $E + D_{max}$.', '許される均衡カントは $E + D_{max}$ です。'],
        sol: [[`$E_{eq} = ${E} + ${Dm} = ${E + Dm}$ mm, so $V^2 = gRE_{eq}/G = 9.81 \\times ${R} \\times ${n((E + Dm) / 1000, 3)}/1.5$.`, `$E_{eq} = ${E} + ${Dm} = ${E + Dm}$ mm なので、$V^2 = gRE_{eq}/G = 9.81 \\times ${R} \\times ${n((E + Dm) / 1000, 3)}/1.5$ です。`], [`$V = ${n(V, 2)}$ m/s $= ${n(Vk, 0)}$ km/h. Speed limits on curves come straight from this.`, `$V = ${n(V, 2)}$ m/s $= ${n(Vk, 0)}$ km/h です。曲線の速度制限はここから直接決まります。`]],
        set: Vk <= 300 ? { R, E, V: Math.round(Vk / 5) * 5 } : { R, E },
      };
    },
    (r) => {
      const form = r.int(0, 2), R = r.step(600, 3000, 100);
      if (form === 0) {
        const V1 = r.step(140, 220, 10), V2 = r.step(60, 100, 10), E1 = eqCant(V1, R), E2 = eqCant(V2, R), E = (E1 + E2) / 2;
        return {
          q: [`Passenger trains take a $${R}$ m curve at $${V1}$ km/h and freight at $${V2}$ km/h. What cant makes the passenger trains' deficiency equal to the freight trains' excess? In mm.`, `$${R}$ m の曲線を旅客列車は $${V1}$ km/h、貨物列車は $${V2}$ km/h で通ります。旅客列車のカント不足と貨物列車のカント超過を等しくするカントはいくらですか。mm で答えてください。`],
          a: { type: 'num', v: E, rel: 0.005, unit: ['mm', 'mm'] },
          hint: ['Set $E_{eq,1} - E = E - E_{eq,2}$.', '$E_{eq,1} - E = E - E_{eq,2}$ とおきます。'],
          sol: [[`$E_{eq,1} = ${n(E1, 1)}$ mm and $E_{eq,2} = ${n(E2, 1)}$ mm.`, `$E_{eq,1} = ${n(E1, 1)}$ mm、$E_{eq,2} = ${n(E2, 1)}$ mm です。`], [`$E = (E_{eq,1} + E_{eq,2})/2 = ${n(E, 1)}$ mm, leaving each $${n(E1 - E, 1)}$ mm out of balance${E1 - E > 150 ? ', more than the usual limits: the curve needs a lower speed for one of them' : ''}.`, `$E = (E_{eq,1} + E_{eq,2})/2 = ${n(E, 1)}$ mm で、どちらも $${n(E1 - E, 1)}$ mm つり合いがずれます${E1 - E > 150 ? '。これは通常の限度を超えるので、どちらかの速度を下げる必要があります' : ''}。`]],
          set: E <= 180 ? { R, E: Math.round(E / 5) * 5, V: V1 } : { R, V: V1 },
        };
      }
      if (form === 1) {
        const E = r.step(60, 150, 10), s = r.pick([0.1, 0.15, 0.2, 0.25, 0.3]), ap = r.step(0.6, 1.4, 0.05), aq = ap / (1 + s), V = Math.sqrt(R * (aq + (G * E) / 1500)), Vk = V * 3.6;
        return {
          q: [`Coaches with a roll coefficient $s = ${n(s, 2)}$ should never give passengers more than $${n(ap, 2)}$ m/s² sideways. On a $${R}$ m curve with $${E}$ mm of cant, what is the speed limit? Use $a_q \\approx V^2/R - gE/G$. In km/h.`, `傾きの係数 $s = ${n(s, 2)}$ の客車で、乗客に $${n(ap, 2)}$ m/s² を超える横加速度を与えてはいけません。カント $${E}$ mm の $${R}$ m の曲線での制限速度はいくらですか。$a_q \\approx V^2/R - gE/G$ を使い、km/h で答えてください。`],
          a: { type: 'num', v: Vk, rel: 0.005, unit: ['km/h', 'km/h'] },
          hint: ['The track-plane value allowed is $a_p/(1+s)$.', '軌道面内で許される値は $a_p/(1+s)$ です。'],
          sol: [[`$a_q = ${n(ap, 2)}/${n(1 + s, 2)} = ${n(aq, 4)}$ m/s², and $gE/G = ${n((G * E) / 1500, 4)}$ m/s².`, `$a_q = ${n(ap, 2)}/${n(1 + s, 2)} = ${n(aq, 4)}$ m/s²、$gE/G = ${n((G * E) / 1500, 4)}$ m/s² です。`], [`$V = \\sqrt{${R} \\times ${n(aq + (G * E) / 1500, 4)}} = ${n(V, 2)}$ m/s $= ${n(Vk, 0)}$ km/h. Softer roll suspension lowers the limit.`, `$V = \\sqrt{${R} \\times ${n(aq + (G * E) / 1500, 4)}} = ${n(V, 2)}$ m/s $= ${n(Vk, 0)}$ km/h です。傾きやすいサスペンションほど制限速度は下がります。`]],
          set: Vk <= 300 ? { R, E, s, V: Math.round(Vk / 5) * 5 } : { R, E, s },
        };
      }
      return {
        q: [`On a $${R}$ m curve of standard-gauge track, write the equilibrium cant in mm as a function of the speed $V$ in m/s.`, `標準軌の $${R}$ m の曲線で、均衡カント（mm）を速度 $V$（m/s）の関数として書いてください。`],
        a: { type: 'expr', v: `1500*V^2/(9.81*${R})`, vars: ['V'], dom: { V: [10, 80] }, lhs: ['$E_{eq}(V) =$', '$E_{eq}(V) =$'] },
        hint: ['$E_{eq} = GV^2/(gR)$ with $G = 1500$ mm.', '$G = 1500$ mm として $E_{eq} = GV^2/(gR)$ です。'],
        sol: [[`$E_{eq} = 1500\\,V^2/(9.81 \\times ${R})$.`, `$E_{eq} = 1500\\,V^2/(9.81 \\times ${R})$ です。`], [`$E_{eq} = ${n(1500 / (G * R), 5)}\\,V^2$ mm: doubling the speed needs four times the cant, which is why fast lines need gentle curves.`, `$E_{eq} = ${n(1500 / (G * R), 5)}\\,V^2$ mm です。速度を 2 倍にするとカントは 4 倍必要になるので、高速の路線には緩やかな曲線が必要です。`]],
        set: { R },
      };
    },
  ];
})();
