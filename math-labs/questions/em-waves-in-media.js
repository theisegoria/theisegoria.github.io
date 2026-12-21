'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6, C = 299792458;
  const rs = (n1, n2, a) => { const ci = Math.cos(a), st = (n1 / n2) * Math.sin(a), ct = Math.sqrt(1 - st * st); return (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct); };
  const rp = (n1, n2, a) => { const ci = Math.cos(a), st = (n1 / n2) * Math.sin(a), ct = Math.sqrt(1 - st * st); return (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct); };
  const GLASS = [1.33, 1.45, 1.5, 1.52, 1.6, 1.7, 2.0, 2.42];

  /* ---------------- emw-fresnel ---------------- */
  Q['emw-fresnel'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n2 = r.pick(GLASS), R = ((n2 - 1) / (n2 + 1)) ** 2;
        return {
          q: [`Light in air falls straight onto a surface of index $n = ${n2}$. What fraction of the power is reflected?`, `空気中の光が、屈折率 $n = ${n2}$ の面に垂直に当たります。反射される光の割合はいくらですか。`],
          a: { type: 'num', v: R, rel: 0.01 },
          hint: ['At normal incidence $R = ((n_1 - n_2)/(n_1 + n_2))^2$.', '垂直入射では $R = ((n_1 - n_2)/(n_1 + n_2))^2$ です。'],
          sol: [[`$R = ((1 - ${n2})/(1 + ${n2}))^2 = (${n(1 - n2, 3)}/${n(1 + n2, 3)})^2$.`, `$R = ((1 - ${n2})/(1 + ${n2}))^2 = (${n(1 - n2, 3)}/${n(1 + n2, 3)})^2$ です。`], [`$R = ${n(R, 4)}$, about ${n(100 * R, 2)}% per surface: why uncoated lenses lose light.`, `$R = ${n(R, 4)}$、1 面あたり約 ${n(100 * R, 2)}% です。コーティングのないレンズが光を失う理由です。`]],
          set: { n1: 1, n2, th: 0 },
        };
      }
      if (form === 1) {
        const n1 = r.pick([1, 1, 1.33]), n2 = r.pick(GLASS.filter((x) => x > n1)), b = Math.atan(n2 / n1) / DEG;
        return {
          q: [`At what angle of incidence (degrees) is p-polarized light not reflected at all, going from $n_1 = ${n1}$ to $n_2 = ${n2}$?`, `$n_1 = ${n1}$ から $n_2 = ${n2}$ に入るとき、p 偏光がまったく反射されない入射角は何度ですか。`],
          a: { type: 'num', v: b, tol: 0.1, unit: ['°', '°'] },
          hint: ["Brewster's angle: $\\tan\\theta_B = n_2/n_1$.", 'ブルースター角 $\\tan\\theta_B = n_2/n_1$ です。'],
          sol: [[`$\\theta_B = \\arctan(${n2}/${n1}) = \\arctan ${n(n2 / n1, 4)}$.`, `$\\theta_B = \\arctan(${n2}/${n1}) = \\arctan ${n(n2 / n1, 4)}$ です。`], [`$\\theta_B = ${n(b, 2)}^\\circ$: reflected light there is purely s-polarized, which is how polarizing sunglasses cut glare.`, `$\\theta_B = ${n(b, 2)}^\\circ$ です。そこでの反射光は純粋に s 偏光で、偏光サングラスがぎらつきを抑える仕組みです。`]],
          set: { n1, n2, th: Math.round(b * 2) / 2, pol: 1 },
        };
      }
      const n1 = r.pick([1.33, 1.45, 1.5, 1.6, 2.42]), n2 = 1, c = Math.asin(n2 / n1) / DEG;
      return {
        q: [`Light inside a medium of index $${n1}$ meets a boundary with air. Above what angle of incidence (degrees) is it totally reflected?`, `屈折率 $${n1}$ の媒質の中の光が、空気との境界に当たります。入射角が何度を超えると全反射しますか。`],
        a: { type: 'num', v: c, tol: 0.1, unit: ['°', '°'] },
        hint: ['Snell gives $\\sin\\theta_t = (n_1/n_2)\\sin\\theta_i$, which cannot exceed 1.', 'スネルの法則 $\\sin\\theta_t = (n_1/n_2)\\sin\\theta_i$ は 1 を超えられません。'],
        sol: [[`$\\sin\\theta_c = n_2/n_1 = 1/${n1} = ${n(1 / n1, 4)}$.`, `$\\sin\\theta_c = n_2/n_1 = 1/${n1} = ${n(1 / n1, 4)}$ です。`], [`$\\theta_c = ${n(c, 2)}^\\circ$; optical fibres keep light in by staying beyond it.`, `$\\theta_c = ${n(c, 2)}^\\circ$ です。光ファイバーはこれを超える角度を保って光を閉じ込めます。`]],
        set: { n1, n2: 1, th: Math.min(89, Math.round(c * 2) / 2 + 5) },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      const n2 = r.pick([1.33, 1.5, 1.52, 1.6]), a = r.pick([20, 30, 40, 45, 50, 60, 70]), pol = r.int(0, 1);
      const rr = pol ? rp(1, n2, a * DEG) : rs(1, n2, a * DEG), R = rr * rr, tt = Math.asin(Math.sin(a * DEG) / n2);
      if (form === 0) return {
        q: [`${pol ? 'p' : 's'}-polarized light in air strikes glass of index $${n2}$ at $${a}^\\circ$. Find the reflectance $R_${pol ? 'p' : 's'}$.`, `空気中の ${pol ? 'p' : 's'} 偏光が、屈折率 $${n2}$ のガラスに $${a}^\\circ$ で当たります。反射率 $R_${pol ? 'p' : 's'}$ を求めてください。`],
        a: { type: 'num', v: R, rel: 0.01, tol: 1e-4 },
        hint: ['Find $\\theta_t$ by Snell, then use the Fresnel formula for this polarization.', 'スネルの法則で $\\theta_t$ を求め、この偏光のフレネルの式を使います。'],
        sol: [[`$\\theta_t = \\arcsin(\\sin${a}^\\circ/${n2}) = ${n(tt / DEG, 3)}^\\circ$.`, `$\\theta_t = \\arcsin(\\sin${a}^\\circ/${n2}) = ${n(tt / DEG, 3)}^\\circ$ です。`], [pol ? `$r_p = (n_2\\cos\\theta_i - \\cos\\theta_t)/(n_2\\cos\\theta_i + \\cos\\theta_t) = ${n(rr, 4)}$.` : `$r_s = (\\cos\\theta_i - n_2\\cos\\theta_t)/(\\cos\\theta_i + n_2\\cos\\theta_t) = ${n(rr, 4)}$.`, pol ? `$r_p = (n_2\\cos\\theta_i - \\cos\\theta_t)/(n_2\\cos\\theta_i + \\cos\\theta_t) = ${n(rr, 4)}$ です。` : `$r_s = (\\cos\\theta_i - n_2\\cos\\theta_t)/(\\cos\\theta_i + n_2\\cos\\theta_t) = ${n(rr, 4)}$ です。`], [`$R = r^2 = ${n(R, 4)}$, and $T = ${n(1 - R, 4)}$ goes into the glass.`, `$R = r^2 = ${n(R, 4)}$ で、$T = ${n(1 - R, 4)}$ がガラスに入ります。`]],
        set: { n1: 1, n2, th: a, pol },
      };
      const t = r.pick([30, 40, 45, 50, 60]);
      const sinT = Math.sin(t * DEG) / n2, ang = Math.asin(sinT) / DEG;
      return {
        q: [`A beam in air enters a transparent medium of index $${n2}$ at $${t}^\\circ$ from the normal. At what angle (degrees) does it travel inside?`, `空気中の光線が、屈折率 $${n2}$ の物質に法線から $${t}^\\circ$ で入ります。中では何度の角度で進みますか。`],
        a: { type: 'num', v: ang, tol: 0.1, unit: ['°', '°'] },
        hint: ['Snell: $n_1\\sin\\theta_i = n_2\\sin\\theta_t$.', 'スネルの法則 $n_1\\sin\\theta_i = n_2\\sin\\theta_t$ です。'],
        sol: [[`$\\sin\\theta_t = \\sin${t}^\\circ/${n2} = ${n(sinT, 4)}$.`, `$\\sin\\theta_t = \\sin${t}^\\circ/${n2} = ${n(sinT, 4)}$ です。`], [`$\\theta_t = ${n(ang, 2)}^\\circ$, bent toward the normal: the wave slows from $c$ to $c/${n2}$.`, `$\\theta_t = ${n(ang, 2)}^\\circ$ で、法線の方へ曲がります。波の速さが $c$ から $c/${n2}$ に落ちるからです。`]],
        set: { n1: 1, n2, th: t },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n2 = r.pick([1.33, 1.5, 1.6, 2.0]);
        return {
          q: [`Write the normal-incidence reflectance $R(n)$ of a surface of index $n$ in air, as a function of $n$.`, `空気中にある屈折率 $n$ の面の、垂直入射での反射率 $R(n)$ を $n$ の関数として書いてください。`],
          a: { type: 'expr', v: '((n-1)/(n+1))^2', vars: ['n'], dom: { n: [1.1, 3] }, lhs: ['$R(n) =$', '$R(n) =$'] },
          hint: ['Both $r_s$ and $r_p$ reduce to the same thing at $\\theta = 0$.', '$\\theta = 0$ では $r_s$ と $r_p$ は同じになります。'],
          sol: [['At $\\theta_i = \\theta_t = 0$, $r = (1 - n)/(1 + n)$.', '$\\theta_i = \\theta_t = 0$ では $r = (1 - n)/(1 + n)$ です。'], [`$R = ((n - 1)/(n + 1))^2$; for $n = ${n2}$ it is $${n(((n2 - 1) / (n2 + 1)) ** 2, 4)}$.`, `$R = ((n - 1)/(n + 1))^2$ で、$n = ${n2}$ なら $${n(((n2 - 1) / (n2 + 1)) ** 2, 4)}$ です。`]],
          set: { n1: 1, n2, th: 0 },
        };
      }
      if (form === 1) {
        const b = r.pick([53, 55, 56, 57, 58, 60, 62]), n2 = Math.tan(b * DEG);
        return {
          q: [`Reflection from a flat dielectric in air vanishes for p-polarized light at $${b}^\\circ$. What is its refractive index?`, `空気中の平らな誘電体からの p 偏光の反射が $${b}^\\circ$ で消えます。屈折率はいくつですか。`],
          a: { type: 'num', v: n2, rel: 0.005 },
          hint: ["That is Brewster's angle.", 'それがブルースター角です。'],
          sol: [[`$\\tan\\theta_B = n$, so $n = \\tan${b}^\\circ$.`, `$\\tan\\theta_B = n$ なので $n = \\tan${b}^\\circ$ です。`], [`$n = ${n(n2, 4)}$. At Brewster's angle the reflected and refracted beams are at right angles, so the dipoles in the glass cannot radiate along the reflected direction.`, `$n = ${n(n2, 4)}$ です。ブルースター角では反射光と屈折光が直角になり、ガラスの中の双極子は反射の方向へ放射できません。`]],
          set: { n1: 1, n2: Math.round(n2 * 100) / 100, th: b, pol: 1 },
        };
      }
      const n1 = r.pick([1.45, 1.5, 1.6]), a = r.pick([50, 55, 60, 70]), nn = 1 / n1, s = Math.sin(a * DEG), c = Math.cos(a * DEG), dS = 2 * Math.atan(Math.sqrt(s * s - nn * nn) / c) / DEG;
      return {
        q: [`Light in glass of index $${n1}$ is totally reflected from air at $${a}^\\circ$. By how many degrees is the s-polarized field shifted in phase? Use $\\tan(\\delta_s/2) = \\sqrt{\\sin^2\\theta - n^2}/\\cos\\theta$ with $n = n_2/n_1$.`, `屈折率 $${n1}$ のガラスの中の光が、空気との境界で $${a}^\\circ$ で全反射します。s 偏光の場の位相は何度ずれますか。$n = n_2/n_1$ として $\\tan(\\delta_s/2) = \\sqrt{\\sin^2\\theta - n^2}/\\cos\\theta$ を使います。`],
        a: { type: 'num', v: dS, tol: 0.2, unit: ['°', '°'] },
        hint: ['Check first that the angle is beyond critical; $n = 1/' + n1 + '$.', 'まず臨界角を超えていることを確かめます。$n = 1/' + n1 + '$ です。'],
        sol: [[`$n = ${n(nn, 4)}$, $\\sqrt{\\sin^2${a}^\\circ - n^2}/\\cos${a}^\\circ = ${n(Math.sqrt(s * s - nn * nn) / c, 4)}$.`, `$n = ${n(nn, 4)}$、$\\sqrt{\\sin^2${a}^\\circ - n^2}/\\cos${a}^\\circ = ${n(Math.sqrt(s * s - nn * nn) / c, 4)}$ です。`], [`$\\delta_s = ${n(dS, 2)}^\\circ$. The p shift differs, so two reflections in a Fresnel rhomb turn linear into circular polarization.`, `$\\delta_s = ${n(dS, 2)}^\\circ$ です。p 偏光のずれは異なるので、フレネルの菱面体での 2 回の反射で直線偏光が円偏光になります。`]],
        set: { n1, n2: 1, th: a, pol: 0 },
      };
    },
  ];

  /* ---------------- emw-lorentz ---------------- */
  const eps = (w, wp, g) => { const a = 1 - w * w, b = g * w, m = a * a + b * b; return [1 + (wp * wp * a) / m, (wp * wp * b) / m]; };
  const nk = (e) => { const r = Math.hypot(e[0], e[1]); return [Math.sqrt((r + e[0]) / 2), Math.sqrt((r - e[0]) / 2)]; };
  Q['emw-lorentz'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const wp = r.pick([0.4, 0.5, 0.6, 0.7, 0.8, 1]), nn = Math.sqrt(1 + wp * wp);
        return {
          q: [`A Lorentz medium has $\\omega_p = ${wp}\\,\\omega_0$. What is its refractive index for a static (very low frequency) field?`, `ローレンツ媒質で $\\omega_p = ${wp}\\,\\omega_0$ です。静的な（とても低い周波数の）場に対する屈折率はいくつですか。`],
          a: { type: 'num', v: nn },
          hint: ['At $\\omega = 0$, $\\varepsilon = 1 + \\omega_p^2/\\omega_0^2$ and $n = \\sqrt\\varepsilon$.', '$\\omega = 0$ では $\\varepsilon = 1 + \\omega_p^2/\\omega_0^2$、$n = \\sqrt\\varepsilon$ です。'],
          sol: [[`$\\varepsilon(0) = 1 + ${wp}^2 = ${n(1 + wp * wp, 4)}$.`, `$\\varepsilon(0) = 1 + ${wp}^2 = ${n(1 + wp * wp, 4)}$ です。`], [`$n = ${n(nn, 4)}$: the bound charges follow a slow field fully.`, `$n = ${n(nn, 4)}$ です。束縛電荷は遅い場には完全に追従します。`]],
          set: { wp, w: 0.2 },
        };
      }
      const w = r.pick([0.2, 0.5, 1, 1.5, 2]);
      return {
        q: [`A damped oscillator with resonance $\\omega_0$ is driven at $\\omega = ${w}\\,\\omega_0$ with light damping. Roughly how far does the induced dipole lag the field?`, `共鳴 $\\omega_0$ の弱く減衰する振動子を $\\omega = ${w}\\,\\omega_0$ で駆動します。誘起された双極子は場からおよそどれだけ遅れますか。`],
        a: { type: 'choice', opts: [['Almost in step (near 0°)', 'ほぼそろっている（約 0°）'], ['A quarter cycle (90°)', '4 分の 1 周期（90°）'], ['Almost opposite (near 180°)', 'ほぼ逆向き（約 180°）']], v: w < 1 ? 0 : w === 1 ? 1 : 2, fixed: true },
        hint: ['Compare the drive frequency with the resonance.', '駆動の周波数を共鳴と比べます。'],
        sol: [['$\\tan\\phi = \\gamma\\omega/(\\omega_0^2 - \\omega^2)$: small and positive below resonance, $90^\\circ$ at it, near $180^\\circ$ above.', '$\\tan\\phi = \\gamma\\omega/(\\omega_0^2 - \\omega^2)$ で、共鳴より下では小さな正の値、共鳴で $90^\\circ$、上では $180^\\circ$ 近くです。'], [w < 1 ? 'Below resonance the dipole follows the field: $n > 1$.' : w === 1 ? 'At resonance the lag is a quarter cycle and the energy absorbed per cycle is largest.' : 'Above resonance the dipole opposes the field, which lowers $n$.', w < 1 ? '共鳴より下では双極子は場に追従し、$n > 1$ です。' : w === 1 ? '共鳴では遅れは 4 分の 1 周期で、1 周期あたりの吸収が最大です。' : '共鳴より上では双極子は場と逆向きで、$n$ を下げます。']],
        set: { w },
      };
    },
    (r) => {
      const wp = r.pick([0.5, 0.6, 0.7, 0.8]), g = r.pick([0.05, 0.1, 0.2]), w = r.pick([0.3, 0.5, 0.7, 1.3, 1.6, 2]), e = eps(w, wp, g), q = nk(e), form = r.int(0, 1);
      return {
        q: [`For $\\omega_p = ${wp}\\,\\omega_0$ and $\\gamma = ${g}\\,\\omega_0$, find ${form ? 'the extinction coefficient $\\kappa$' : 'the refractive index $n$'} at $\\omega = ${w}\\,\\omega_0$.`, `$\\omega_p = ${wp}\\,\\omega_0$、$\\gamma = ${g}\\,\\omega_0$ のとき、$\\omega = ${w}\\,\\omega_0$ での${form ? '消衰係数 $\\kappa$' : '屈折率 $n$'}を求めてください。`],
        a: { type: 'num', v: form ? q[1] : q[0], rel: 0.01, tol: 2e-4 },
        hint: ['Compute $\\varepsilon = 1 + \\omega_p^2/(\\omega_0^2 - \\omega^2 - i\\gamma\\omega)$, then take its square root.', '$\\varepsilon = 1 + \\omega_p^2/(\\omega_0^2 - \\omega^2 - i\\gamma\\omega)$ を計算し、その平方根をとります。'],
        sol: [[`$\\varepsilon = ${n(e[0], 4)} + ${n(e[1], 4)}\\,i$.`, `$\\varepsilon = ${n(e[0], 4)} + ${n(e[1], 4)}\\,i$ です。`], [`$n = \\sqrt{(|\\varepsilon| + \\varepsilon')/2} = ${n(q[0], 4)}$, $\\kappa = \\sqrt{(|\\varepsilon| - \\varepsilon')/2} = ${n(q[1], 4)}$.`, `$n = \\sqrt{(|\\varepsilon| + \\varepsilon')/2} = ${n(q[0], 4)}$、$\\kappa = \\sqrt{(|\\varepsilon| - \\varepsilon')/2} = ${n(q[1], 4)}$ です。`]],
        set: { wp, g, w },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const wp = r.pick([0.4, 0.6, 0.8, 1, 1.2]);
        return {
          q: [`Write the real permittivity $\\varepsilon'(w)$ of an undamped Lorentz medium with $\\omega_p = ${wp}\\,\\omega_0$, as a function of $w = \\omega/\\omega_0$.`, `$\\omega_p = ${wp}\\,\\omega_0$ の減衰のないローレンツ媒質の誘電率の実部 $\\varepsilon'(w)$ を、$w = \\omega/\\omega_0$ の関数として書いてください。`],
          a: { type: 'expr', v: `1+${n(wp * wp, 6)}/(1-w^2)`, vars: ['w'], dom: { w: [0.1, 0.8] }, lhs: ["$\\varepsilon'(w) =$", "$\\varepsilon'(w) =$"] },
          hint: ['Set $\\gamma = 0$ in $\\varepsilon = 1 + \\omega_p^2/(\\omega_0^2 - \\omega^2 - i\\gamma\\omega)$.', '$\\varepsilon = 1 + \\omega_p^2/(\\omega_0^2 - \\omega^2 - i\\gamma\\omega)$ で $\\gamma = 0$ とします。'],
          sol: [[`$\\varepsilon' = 1 + ${n(wp * wp, 4)}/(1 - w^2)$.`, `$\\varepsilon' = 1 + ${n(wp * wp, 4)}/(1 - w^2)$ です。`], [`It is negative between $w = 1$ and $w = \\sqrt{1 + ${n(wp * wp, 4)}} = ${n(Math.sqrt(1 + wp * wp), 4)}$, where the medium reflects.`, `$w = 1$ と $w = \\sqrt{1 + ${n(wp * wp, 4)}} = ${n(Math.sqrt(1 + wp * wp), 4)}$ の間では負になり、媒質は反射します。`]],
          set: { wp, g: 0.02 },
        };
      }
      const k = r.pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.5]), lam = r.pick([300, 400, 500, 600]), Ld = lam / (4 * PI * k);
      return {
        q: [`At a vacuum wavelength of $${lam}$ nm a medium has $\\kappa = ${k}$. Over what distance (nm) does the intensity fall by the factor $e$?`, `真空中の波長 $${lam}$ nm で、ある媒質の $\\kappa = ${k}$ です。強度が $1/e$ になる距離は何 nm ですか。`],
        a: { type: 'num', v: Ld, rel: 0.01, unit: ['nm', 'nm'] },
        hint: ['The field goes as $e^{-\\kappa\\omega z/c}$; the intensity is its square.', '場は $e^{-\\kappa\\omega z/c}$ のように減り、強度はその 2 乗です。'],
        sol: [[`Intensity $\\propto e^{-2\\kappa\\omega z/c} = e^{-4\\pi\\kappa z/\\lambda_0}$.`, `強度は $e^{-2\\kappa\\omega z/c} = e^{-4\\pi\\kappa z/\\lambda_0}$ に比例します。`], [`$z = \\lambda_0/4\\pi\\kappa = ${lam}/(4\\pi\\times${k}) = ${n(Ld, 1)}$ nm.`, `$z = \\lambda_0/4\\pi\\kappa = ${lam}/(4\\pi\\times${k}) = ${n(Ld, 1)}$ nm です。`]],
      };
    },
  ];

  /* ---------------- emw-skin ---------------- */
  const MET = [['copper', '銅', 5.96e7, 10.8], ['aluminium', 'アルミニウム', 3.77e7, 15.8], ['sodium', 'ナトリウム', 2.1e7, 6.05]];
  Q['emw-skin'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const i = r.int(0, 2), m = MET[i], f = r.pick([50, 60, 1e3, 1e4, 1e6]), d = Math.sqrt(2 / (MU0 * m[2] * 2 * PI * f));
        return {
          q: [`Find the skin depth of ${m[0]} ($\\sigma = ${sig(m[2], 3)}$ S/m) at $${sig(f, 3)}$ Hz, in millimetres.`, `${m[1]}（$\\sigma = ${sig(m[2], 3)}$ S/m）の $${sig(f, 3)}$ Hz での表皮深さを mm で求めてください。`],
          a: { type: 'num', v: d * 1000, rel: 0.01, unit: ['mm', 'mm'] },
          hint: ['Good conductor: $\\delta = \\sqrt{2/\\mu_0\\sigma\\omega}$.', '良導体では $\\delta = \\sqrt{2/\\mu_0\\sigma\\omega}$ です。'],
          sol: [[`$\\omega = 2\\pi\\times${sig(f, 3)} = ${sig(2 * PI * f, 4)}$ rad/s.`, `$\\omega = 2\\pi\\times${sig(f, 3)} = ${sig(2 * PI * f, 4)}$ rad/s です。`], [`$\\delta = \\sqrt{2/(4\\pi\\times10^{-7}\\times${sig(m[2], 3)}\\times${sig(2 * PI * f, 4)})} = ${sig(d * 1000, 4)}$ mm.`, `$\\delta = \\sqrt{2/(4\\pi\\times10^{-7}\\times${sig(m[2], 3)}\\times${sig(2 * PI * f, 4)})} = ${sig(d * 1000, 4)}$ mm です。`]],
          set: { metal: i, lf: Math.round(Math.max(6, Math.log10(f)) * 50) / 50 },
        };
      }
      const i = r.int(0, 2), m = MET[i], lam = (1239.84 / m[3]);
      return {
        q: [`Free-electron ${m[0]} has $\\hbar\\omega_p = ${m[3]}$ eV. Below what vacuum wavelength (nm) does it become transparent?`, `自由電子模型の${m[1]}は $\\hbar\\omega_p = ${m[3]}$ eV です。真空中の波長が何 nm より短いと透明になりますか。`],
        a: { type: 'num', v: lam, rel: 0.01, unit: ['nm', 'nm'] },
        hint: ['$\\lambda_p = hc/\\hbar\\omega_p$ with $hc = 1239.84$ eV nm.', '$hc = 1239.84$ eV nm として $\\lambda_p = hc/\\hbar\\omega_p$ です。'],
        sol: [[`$\\lambda_p = 1239.84/${m[3]}$.`, `$\\lambda_p = 1239.84/${m[3]}$ です。`], [`$\\lambda_p = ${n(lam, 1)}$ nm, in the ultraviolet: below it the electrons cannot keep up and the metal lets light through.`, `$\\lambda_p = ${n(lam, 1)}$ nm で紫外域です。これより短い波長では電子が追従できず、金属は光を通します。`]],
        set: { metal: i, lf: Math.round(Math.log10(C / (lam * 1e-9)) * 50) / 50 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const i = r.int(0, 2), m = MET[i], f = r.pick([1e8, 1e9, 2.45e9, 1e10]), R = 1 - Math.sqrt((8 * EPS0 * 2 * PI * f) / m[2]);
        return {
          q: [`Use the Hagen-Rubens law $1 - R \\approx \\sqrt{8\\varepsilon_0\\omega/\\sigma}$ to find the fraction of a $${sig(f, 3)}$ Hz wave absorbed by a ${m[0]} wall ($\\sigma = ${sig(m[2], 3)}$ S/m).`, `ハーゲン・ルーベンスの法則 $1 - R \\approx \\sqrt{8\\varepsilon_0\\omega/\\sigma}$ を使って、${m[1]}の壁（$\\sigma = ${sig(m[2], 3)}$ S/m）が $${sig(f, 3)}$ Hz の波を吸収する割合を求めてください。`],
          a: { type: 'num', v: 1 - R, rel: 0.01 },
          hint: ['Everything not reflected is absorbed in the skin layer.', '反射されなかった分はすべて表皮層で吸収されます。'],
          sol: [[`$\\sqrt{8\\times8.854\\times10^{-12}\\times2\\pi\\times${sig(f, 3)}/${sig(m[2], 3)}}$.`, `$\\sqrt{8\\times8.854\\times10^{-12}\\times2\\pi\\times${sig(f, 3)}/${sig(m[2], 3)}}$ です。`], [`$1 - R = ${sig(1 - R, 3)}$: a metal mirror for microwaves is extremely good, which is why oven walls stay cold.`, `$1 - R = ${sig(1 - R, 3)}$ です。マイクロ波に対する金属の鏡はきわめて優秀で、オーブンの壁が熱くならないのはそのためです。`]],
          set: { metal: i, lf: Math.round(Math.log10(f) * 50) / 50 },
        };
      }
      const nm = r.pick([2.65e28, 8.47e28, 18.1e28, 5.86e28]), wp = Math.sqrt((nm * 1.602176634e-19 ** 2) / (EPS0 * 9.1093837015e-31)), E = (1.054571817e-34 * wp) / 1.602176634e-19;
      return {
        q: [`A metal has $${sig(nm / 1e28, 3)}\\times10^{28}$ free electrons per cubic metre. Find $\\hbar\\omega_p$ in eV.`, `ある金属は 1 立方メートルあたり $${sig(nm / 1e28, 3)}\\times10^{28}$ 個の自由電子をもちます。$\\hbar\\omega_p$ を eV で求めてください。`],
        a: { type: 'num', v: E, rel: 0.01, unit: ['eV', 'eV'] },
        hint: ['$\\omega_p = \\sqrt{Ne^2/\\varepsilon_0m}$.', '$\\omega_p = \\sqrt{Ne^2/\\varepsilon_0m}$ です。'],
        sol: [[`$\\omega_p = ${sig(wp, 4)}$ rad/s.`, `$\\omega_p = ${sig(wp, 4)}$ rad/s です。`], [`$\\hbar\\omega_p = ${n(E, 3)}$ eV, an ultraviolet photon energy for every common metal.`, `$\\hbar\\omega_p = ${n(E, 3)}$ eV で、ふつうの金属ではどれも紫外の光子のエネルギーです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const s = r.pick([1e7, 2e7, 3.5e7, 6e7]);
        return {
          q: [`Write the good-conductor skin depth $\\delta(f)$ in metres for $\\sigma = ${sig(s, 3)}$ S/m, as a function of the frequency $f$ in hertz.`, `$\\sigma = ${sig(s, 3)}$ S/m の良導体の表皮深さ $\\delta(f)$ をメートル単位で、ヘルツ単位の周波数 $f$ の関数として書いてください。`],
          a: { type: 'expr', v: `${sig(1 / Math.sqrt(PI * MU0 * s), 6).replace(' \\times 10^{', 'e').replace('}', '')}/sqrt(f)`, vars: ['f'], dom: { f: [50, 5000] }, lhs: ['$\\delta =$', '$\\delta =$'] },
          hint: ['$\\delta = \\sqrt{2/\\mu_0\\sigma\\omega}$ with $\\omega = 2\\pi f$.', '$\\omega = 2\\pi f$ として $\\delta = \\sqrt{2/\\mu_0\\sigma\\omega}$ です。'],
          sol: [['$\\delta = 1/\\sqrt{\\pi\\mu_0\\sigma f}$.', '$\\delta = 1/\\sqrt{\\pi\\mu_0\\sigma f}$ です。'], [`$\\delta = ${sig(1 / Math.sqrt(PI * MU0 * s), 4)}/\\sqrt f$: a hundredfold rise in frequency thins the skin tenfold.`, `$\\delta = ${sig(1 / Math.sqrt(PI * MU0 * s), 4)}/\\sqrt f$ です。周波数が 100 倍になると表皮は 10 分の 1 になります。`]],
        };
      }
      const i = r.int(0, 2), m = MET[i], target = r.pick([1, 0.1, 0.01]), f = 1 / (PI * MU0 * m[2] * (target * 1e-3) ** 2);
      return {
        q: [`At what frequency (Hz) is the skin depth of ${m[0]} ($\\sigma = ${sig(m[2], 3)}$ S/m) equal to $${target}$ mm?`, `${m[1]}（$\\sigma = ${sig(m[2], 3)}$ S/m）の表皮深さが $${target}$ mm になる周波数は何 Hz ですか。`],
        a: { type: 'num', v: f, rel: 0.01, unit: ['Hz', 'Hz'] },
        hint: ['Invert $\\delta = 1/\\sqrt{\\pi\\mu_0\\sigma f}$.', '$\\delta = 1/\\sqrt{\\pi\\mu_0\\sigma f}$ を逆に解きます。'],
        sol: [[`$f = 1/(\\pi\\mu_0\\sigma\\delta^2) = 1/(\\pi\\times4\\pi\\times10^{-7}\\times${sig(m[2], 3)}\\times(${target}\\times10^{-3})^2)$.`, `$f = 1/(\\pi\\mu_0\\sigma\\delta^2) = 1/(\\pi\\times4\\pi\\times10^{-7}\\times${sig(m[2], 3)}\\times(${target}\\times10^{-3})^2)$ です。`], [`$f = ${sig(f, 4)}$ Hz. Thicker conductors than this carry high-frequency current only near their surface, which is why litz wire is stranded.`, `$f = ${sig(f, 4)}$ Hz です。これより太い導体では高周波電流は表面近くしか流れず、リッツ線を細い素線に分けるのはそのためです。`]],
        set: { metal: i, lf: Math.round(clampLf(Math.log10(f)) * 50) / 50 },
      };
    },
  ];
  function clampLf(x) { return Math.min(17, Math.max(6, x)); }
})();
