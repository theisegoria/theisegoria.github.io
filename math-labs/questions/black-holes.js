'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, G = 6.6743e-11, C = 299792458, HBAR = 1.054571817e-34, KB = 1.380649e-23, MSUN = 1.98892e30, YR = 3.15576e7, EV = 1.602176634e-19;
  const RG = (G * MSUN) / (C * C) / 1000;   // GM/c^2 of the Sun in km, 1.477
  const veff = (r, l) => (1 - 2 / r) * (1 + (l * l) / (r * r));
  const TH = (m) => (HBAR * C ** 3) / (8 * PI * G * m * KB), TEV = (m) => (5120 * PI * G * G * m ** 3) / (HBAR * C ** 4);
  const UAS = 180 / PI * 3600 * 1e6, PC = 3.0856775814913673e16;

  /* ---------------- bh-orbits ---------------- */
  Q['bh-orbits'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([1, 3, 10, 30, 4e6]), v = 6 * RG * m;
        return {
          q: [`How far from the center, in km, is the innermost stable circular orbit of a non-rotating black hole of ${m >= 1e6 ? '4 million' : m} solar mass${m === 1 ? '' : 'es'}?`, `${m >= 1e6 ? '400 万' : m} 太陽質量の回転していないブラックホールの最内安定円軌道は、中心から何 km のところにありますか。`],
          a: { type: 'num', v, rel: 0.005, unit: ['km', 'km'] },
          hint: ['$r_{\\rm ISCO} = 6GM/c^2$, and $GM_\\odot/c^2 = 1.477$ km.', '$r_{\\rm ISCO} = 6GM/c^2$ で、$GM_\\odot/c^2 = 1.477$ km です。'],
          sol: [[`$6 \\times 1.477 \\times ${m >= 1e6 ? '4 \\times 10^{6}' : m}$ km.`, `$6 \\times 1.477 \\times ${m >= 1e6 ? '4 \\times 10^{6}' : m}$ km です。`], [`$${sig(v, 3)}$ km, three times the horizon radius; inside it gas cannot orbit and plunges.`, `$${sig(v, 3)}$ km で、地平線の半径の 3 倍です。その内側ではガスは周回できず、落ち込みます。`]],
        };
      }
      if (form === 1) {
        const m = r.pick([1, 5, 10, 20, 65]), v = 2 * RG * m;
        return {
          q: [`What is the Schwarzschild radius $2GM/c^2$ of a black hole of ${m} solar mass${m === 1 ? '' : 'es'}, in km?`, `${m} 太陽質量のブラックホールのシュワルツシルト半径 $2GM/c^2$ は何 km ですか。`],
          a: { type: 'num', v, rel: 0.005, unit: ['km', 'km'] },
          hint: ['About 2.95 km per solar mass.', '1 太陽質量あたり約 2.95 km です。'],
          sol: [[`$2 \\times 1.477 \\times ${m}$ km.`, `$2 \\times 1.477 \\times ${m}$ km です。`], [`$${n(v, 3)}$ km: the radius grows in proportion to the mass, so the mean density inside falls as $1/M^2$.`, `$${n(v, 3)}$ km です。半径は質量に比例して大きくなるので、内側の平均密度は $1/M^2$ のように小さくなります。`]],
        };
      }
      const l = r.pick([3.6, 4, 4.5, 5]), rr = r.pick([5, 8, 10, 15, 20]), v = veff(rr, l);
      return {
        q: [`Evaluate the effective potential $V = (1 - 2M/r)(1 + L^2/r^2)$ at $r = ${rr}M$ for $L = ${l}M$. Give four decimals.`, `$L = ${l}M$ のとき、有効ポテンシャル $V = (1 - 2M/r)(1 + L^2/r^2)$ を $r = ${rr}M$ で求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00015 },
        hint: ['Substitute directly, with $M = 1$.', '$M = 1$ として直接代入します。'],
        sol: [[`$(1 - 2/${rr})(1 + ${n(l * l, 2)}/${rr * rr})$ $= ${n(1 - 2 / rr, 4)} \\times ${n(1 + (l * l) / (rr * rr), 4)}$.`, `$(1 - 2/${rr})(1 + ${n(l * l, 2)}/${rr * rr})$ $= ${n(1 - 2 / rr, 4)} \\times ${n(1 + (l * l) / (rr * rr), 4)}$ です。`], [`$V = ${n(v, 4)}$; a particle released at rest in $r$ there has $E^2 = ${n(v, 4)}$${v < 1 ? ', below 1, so it cannot escape' : ''}.`, `$V = ${n(v, 4)}$ です。そこで動径方向に静止して放した粒子は $E^2 = ${n(v, 4)}$ をもちます${v < 1 ? '。1 より小さいので逃げられません' : ''}。`]],
        set: { L: l, r0: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = r.pick([3.6, 3.8, 4, 4.5, 5, 5.5]), q = Math.sqrt(1 - 12 / (l * l)), rs = ((l * l) / 2) * (1 + q), ru = ((l * l) / 2) * (1 - q);
        return {
          q: [`For $L = ${l}M$, find the radii of the stable and unstable circular orbits, $r = \\tfrac{L^2}{2M}\\bigl(1 \\pm \\sqrt{1 - 12M^2/L^2}\\bigr)$.`, `$L = ${l}M$ のとき、安定な円軌道と不安定な円軌道の半径 $r = \\tfrac{L^2}{2M}\\bigl(1 \\pm \\sqrt{1 - 12M^2/L^2}\\bigr)$ を求めてください。`],
          a: { type: 'tuple', v: [rs, ru], labels: ['$r_{\\rm stable}/M$', '$r_{\\rm unstable}/M$'], tol: 0.01 },
          hint: ['Set $dV/dr = 0$: it is a quadratic in $r$.', '$dV/dr = 0$ とおくと、$r$ の 2 次方程式になります。'],
          sol: [[`$L^2/2M = ${n((l * l) / 2, 3)}$ and $\\sqrt{1 - 12/${n(l * l, 2)}} = ${n(q, 4)}$.`, `$L^2/2M = ${n((l * l) / 2, 3)}$、$\\sqrt{1 - 12/${n(l * l, 2)}} = ${n(q, 4)}$ です。`], [`$r = ${n(rs, 3)}M$ (stable, the potential's minimum) and $${n(ru, 3)}M$ (unstable, its peak).`, `$r = ${n(rs, 3)}M$（安定、ポテンシャルの極小）と $${n(ru, 3)}M$（不安定、山の頂上）です。`]],
          set: { L: l, r0: Math.min(30, Math.round(rs * 10) / 10) },
        };
      }
      if (form === 1) {
        const rr = r.pick([6, 8, 10, 12, 20, 50]), E = (1 - 2 / rr) / Math.sqrt(1 - 3 / rr);
        return {
          q: [`A circular orbit at $r = ${rr}M$ has energy per unit mass $E = (1 - 2M/r)/\\sqrt{1 - 3M/r}$. What fraction of its rest energy, $1 - E$, has gas released by spiraling down to it from far away? As a percentage.`, `$r = ${rr}M$ の円軌道の単位質量あたりのエネルギーは $E = (1 - 2M/r)/\\sqrt{1 - 3M/r}$ です。遠くからこの軌道までらせんを描いて降りてきたガスは、静止エネルギーのどれだけの割合 $1 - E$ を放出しましたか。パーセントで答えてください。`],
          a: { type: 'num', v: 100 * (1 - E), rel: 0.005, unit: ['%', '%'] },
          hint: ['Far away and at rest, $E = 1$.', '遠くで静止していれば $E = 1$ です。'],
          sol: [[`$E = ${n(1 - 2 / rr, 4)}/${n(Math.sqrt(1 - 3 / rr), 4)} = ${n(E, 5)}$.`, `$E = ${n(1 - 2 / rr, 4)}/${n(Math.sqrt(1 - 3 / rr), 4)} = ${n(E, 5)}$ です。`], [`$1 - E = ${n(100 * (1 - E), 3)}\\%$${rr === 6 ? ', the maximum for a non-rotating hole, far more than the 0.7% that nuclear fusion releases' : ''}.`, `$1 - E = ${n(100 * (1 - E), 3)}\\%$ です${rr === 6 ? '。これは回転していないブラックホールでの最大値で、核融合が放出する 0.7% よりはるかに大きい値です' : ''}。`]],
        };
      }
      const rr = r.pick([8, 10, 12, 20, 50, 100]), adv = 2 * PI * (1 / Math.sqrt(1 - 6 / rr) - 1);
      return {
        q: [`For a nearly circular orbit at $r = ${rr}M$ the radial period, in orbital angle, is $2\\pi/\\sqrt{1 - 6M/r}$. By how many degrees does the periapsis advance each orbit?`, `$r = ${rr}M$ のほぼ円形の軌道では、動径方向の周期は軌道の角度で $2\\pi/\\sqrt{1 - 6M/r}$ です。近点は 1 周ごとに何度前進しますか。`],
        a: { type: 'num', v: (adv * 180) / PI, rel: 0.005, unit: ['°', '°'] },
        hint: ['Subtract one full turn from the radial period.', '動径方向の周期から 1 周分を引きます。'],
        sol: [[`$\\Delta\\varphi = 2\\pi\\bigl(1/\\sqrt{1 - 6/${rr}} - 1\\bigr) = ${n(adv, 4)}$ rad.`, `$\\Delta\\varphi = 2\\pi\\bigl(1/\\sqrt{1 - 6/${rr}} - 1\\bigr) = ${n(adv, 4)}$ rad です。`], [`$${n((adv * 180) / PI, 3)}^\\circ$ per orbit; far out this tends to the weak-field $6\\pi M/r$ $= ${n((6 * PI / rr) * 180 / PI, 3)}^\\circ$.`, `1 周あたり $${n((adv * 180) / PI, 3)}^\\circ$ です。遠くでは弱い場の $6\\pi M/r$ $= ${n((6 * PI / rr) * 180 / PI, 3)}^\\circ$ に近づきます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rr = r.pick([6, 7, 8, 10, 12, 15, 20]), l = Math.sqrt((rr * rr) / (rr - 3));
        return {
          q: [`What angular momentum $L$ (in units of $M$) puts a particle on a circular orbit at $r = ${rr}M$?`, `粒子を $r = ${rr}M$ の円軌道に乗せる角運動量 $L$（$M$ を単位として）はいくらですか。`],
          a: { type: 'num', v: l, rel: 0.003 },
          hint: ['Solve $dV/dr = 0$ for $L^2$: $L^2 = Mr^2/(r - 3M)$.', '$dV/dr = 0$ を $L^2$ について解くと $L^2 = Mr^2/(r - 3M)$ です。'],
          sol: [[`$L^2 = ${rr * rr}/${rr - 3} = ${n(l * l, 4)}$.`, `$L^2 = ${rr * rr}/${rr - 3} = ${n(l * l, 4)}$ です。`], [`$L = ${n(l, 4)}M$${rr === 6 ? ', the smallest of any stable circular orbit, $\\sqrt{12}\\,M$' : ''}. As $r \\to 3M$ the required $L$ diverges: only light can circle there.`, `$L = ${n(l, 4)}M$ です${rr === 6 ? '。これは安定な円軌道の中で最小の $\\sqrt{12}\\,M$ です' : ''}。$r \\to 3M$ では必要な $L$ が発散し、そこを周回できるのは光だけです。`]],
          set: { L: Math.min(6, Math.round(l * 100) / 100), r0: rr },
        };
      }
      if (form === 1) {
        return {
          q: ['Setting $dV/dr = 0$ for $V = (1 - 2M/r)(1 + L^2/r^2)$ with $M = 1$, write $L^2$ for a circular orbit as a function of $r$.', '$M = 1$ として $V = (1 - 2M/r)(1 + L^2/r^2)$ について $dV/dr = 0$ とおき、円軌道の $L^2$ を $r$ の関数として書いてください。'],
          a: { type: 'expr', v: 'r^2/(r-3)', vars: ['r'], dom: { r: [4, 20] }, lhs: ['$L^2 =$', '$L^2 =$'] },
          hint: ['$V = 1 - 2/r + L^2/r^2 - 2L^2/r^3$; differentiate term by term.', '$V = 1 - 2/r + L^2/r^2 - 2L^2/r^3$ を項ごとに微分します。'],
          sol: [['$dV/dr = 2/r^2 - 2L^2/r^3 + 6L^2/r^4 = 0$, so $r^2 = L^2(r - 3)$.', '$dV/dr = 2/r^2 - 2L^2/r^3 + 6L^2/r^4 = 0$ なので $r^2 = L^2(r - 3)$ です。'], ['$L^2 = r^2/(r - 3)$, which has its minimum 12 at $r = 6$: the innermost stable circular orbit.', '$L^2 = r^2/(r - 3)$ で、$r = 6$ で最小値 12 をとります。これが最内安定円軌道です。']],
        };
      }
      const PL = [['Mercury', '水星', 5.7909e10, 0.2056, 87.969], ['Venus', '金星', 1.0821e11, 0.0068, 224.70], ['Earth', '地球', 1.4960e11, 0.0167, 365.256]][r.int(0, 2)];
      const d = (6 * PI * G * MSUN) / (C * C * PL[2] * (1 - PL[3] ** 2)), arc = ((d * 36525) / PL[4]) * (180 / PI) * 3600;
      return {
        q: [`The weak-field advance per orbit is $6\\pi GM/\\bigl(c^2a(1-e^2)\\bigr)$. For ${PL[0]} ($a = ${sig(PL[2], 5)}$ m, $e = ${PL[3]}$, period ${PL[4]} days), what is it in arcseconds per century?`, `弱い場での 1 周あたりの前進は $6\\pi GM/\\bigl(c^2a(1-e^2)\\bigr)$ です。${PL[1]}（$a = ${sig(PL[2], 5)}$ m、$e = ${PL[3]}$、周期 ${PL[4]} 日）では、1 世紀あたり何秒角ですか。`],
        a: { type: 'num', v: arc, rel: 0.01, unit: ['″', '″'] },
        hint: ['Find the advance per orbit in radians, multiply by the orbits per century, then convert.', '1 周あたりの前進をラジアンで求め、1 世紀の周回数を掛けて変換します。'],
        sol: [[`Per orbit: $${sig(d, 3)}$ rad; orbits per century: $36525/${PL[4]} = ${n(36525 / PL[4], 1)}$.`, `1 周あたり $${sig(d, 3)}$ rad、1 世紀の周回数は $36525/${PL[4]} = ${n(36525 / PL[4], 1)}$ です。`], [`$${n(arc, 2)}''$ per century${PL[0] === 'Mercury' ? ', the anomaly that confirmed general relativity in 1915' : ''}.`, `1 世紀あたり $${n(arc, 2)}''$ です${PL[0] === 'Mercury' ? '。1915 年に一般相対性理論を裏づけた異常です' : ''}。`]],
      };
    },
  ];

  /* ---------------- bh-shadow ---------------- */
  const BC = 3 * Math.sqrt(3), K216 = Math.log(216 * (7 - 4 * Math.sqrt(3)));
  Q['bh-shadow'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([1, 10, 30, 100]), v = BC * RG * m;
        return {
          q: [`What is the radius of the shadow, $b_c = 3\\sqrt3\\,GM/c^2$, of a ${m} solar mass black hole, in km?`, `${m} 太陽質量のブラックホールの影の半径 $b_c = 3\\sqrt3\\,GM/c^2$ は何 km ですか。`],
          a: { type: 'num', v, rel: 0.005, unit: ['km', 'km'] },
          hint: ['$GM_\\odot/c^2 = 1.477$ km.', '$GM_\\odot/c^2 = 1.477$ km です。'],
          sol: [[`$5.196 \\times 1.477 \\times ${m}$ km.`, `$5.196 \\times 1.477 \\times ${m}$ km です。`], [`$${sig(v, 3)}$ km, against a horizon radius of $${sig(2 * RG * m, 3)}$ km.`, `$${sig(v, 3)}$ km で、地平線の半径 $${sig(2 * RG * m, 3)}$ km と比べられます。`]],
        };
      }
      if (form === 1) {
        const m = r.pick([1, 5, 10, 40]), v = 3 * RG * m;
        return {
          q: [`At what radius, in km, can light orbit a ${m} solar mass black hole (the photon sphere, $r = 3GM/c^2$)?`, `${m} 太陽質量のブラックホールのまわりを光が周回できる半径（光子球、$r = 3GM/c^2$）は何 km ですか。`],
          a: { type: 'num', v, rel: 0.005, unit: ['km', 'km'] },
          hint: ['The photon sphere is 1.5 horizon radii.', '光子球は地平線の半径の 1.5 倍です。'],
          sol: [[`$3 \\times 1.477 \\times ${m}$ km.`, `$3 \\times 1.477 \\times ${m}$ km です。`], [`$${n(v, 3)}$ km. The orbit is unstable: a photon there either falls in or escapes after some turns.`, `$${n(v, 3)}$ km です。この軌道は不安定で、そこにある光子は何周かしたあと、落ちるか逃げるかします。`]],
        };
      }
      return {
        q: ['By what factor is the radius of a Schwarzschild black hole’s shadow larger than its horizon radius?', 'シュワルツシルト・ブラックホールの影の半径は、地平線の半径の何倍ですか。'],
        a: { type: 'num', v: BC / 2, rel: 0.002, show: '3\\sqrt3/2' },
        hint: ['Compare $3\\sqrt3\\,M$ with $2M$.', '$3\\sqrt3\\,M$ と $2M$ を比べます。'],
        sol: [['$3\\sqrt3\\,M/2M = 3\\sqrt3/2$.', '$3\\sqrt3\\,M/2M = 3\\sqrt3/2$ です。'], ['About 2.598: the photon sphere, not the horizon, decides which rays are captured.', '約 2.598 です。どの光線が捕獲されるかを決めるのは、地平線ではなく光子球です。']],
        set: { b: 5.2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([1, 2, 5, 10]), RS = 6.957e8, a = (4 * G * MSUN) / (C * C * k * RS), arc = (a * 180 * 3600) / PI;
        return {
          q: [`Starlight passes the Sun at ${k === 1 ? 'its limb' : k + ' solar radii'} ($R_\\odot = 6.957 \\times 10^8$ m). Using $\\alpha = 4GM/(c^2b)$, what is the deflection in arcseconds?`, `星の光が${k === 1 ? '太陽の縁' : '太陽半径の ' + k + ' 倍のところ'}を通ります（$R_\\odot = 6.957 \\times 10^8$ m）。$\\alpha = 4GM/(c^2b)$ を使うと、曲がり角は何秒角ですか。`],
          a: { type: 'num', v: arc, rel: 0.005, unit: ['″', '″'] },
          hint: ['$4GM_\\odot/c^2 = 5.908$ km.', '$4GM_\\odot/c^2 = 5.908$ km です。'],
          sol: [[`$\\alpha = 5908/(${k} \\times 6.957 \\times 10^8) = ${sig(a, 4)}$ rad.`, `$\\alpha = 5908/(${k} \\times 6.957 \\times 10^8) = ${sig(a, 4)}$ rad です。`], [`$${n(arc, 3)}''$${k === 1 ? ', the value Eddington’s 1919 eclipse expedition set out to measure' : ''}.`, `$${n(arc, 3)}''$ です${k === 1 ? '。エディントンの 1919 年の日食観測隊が測ろうとした値です' : ''}。`]],
        };
      }
      if (form === 1) {
        const S = [['M87*', 'M87*', 6.5e9, 16.8e6], ['Sagittarius A*', 'いて座 A*', 4.0e6, 8.28e3], ["a distant giant black hole", "遠くの巨大ブラックホール", 1e10, 1e8]][r.int(0, 2)];
        const th = ((2 * BC * G * S[2] * MSUN) / (C * C) / (S[3] * PC)) * UAS;
        return {
          q: [`What angular diameter does the shadow $2b_c$ of ${S[0]} subtend on the sky, with $${sig(S[2], 2)}$ solar masses at ${S[3] >= 1e6 ? n(S[3] / 1e6, 1) + ' Mpc' : n(S[3] / 1e3, 2) + ' kpc'}? In microarcseconds.`, `$${sig(S[2], 2)}$ 太陽質量で ${S[3] >= 1e6 ? n(S[3] / 1e6, 1) + ' Mpc' : n(S[3] / 1e3, 2) + ' kpc'} 先にある${S[1]}の影 $2b_c$ の見かけの直径は、何マイクロ秒角ですか。`],
          a: { type: 'num', v: th, rel: 0.01, unit: ['μas', 'μas'] },
          hint: ['$\\theta = 2 \\times 3\\sqrt3\\,GM/(c^2D)$ in radians; 1 rad is $2.063 \\times 10^{11}$ μas.', 'ラジアンで $\\theta = 2 \\times 3\\sqrt3\\,GM/(c^2D)$ で、1 rad は $2.063 \\times 10^{11}$ μas です。'],
          sol: [[`$GM/c^2 = ${sig((G * S[2] * MSUN) / (C * C), 3)}$ m and $D = ${sig(S[3] * PC, 3)}$ m.`, `$GM/c^2 = ${sig((G * S[2] * MSUN) / (C * C), 3)}$ m、$D = ${sig(S[3] * PC, 3)}$ m です。`], [`$\\theta = ${n(th, 3)}$ μas, comparable to an orange on the Moon seen from Earth, which is why it takes a telescope the size of the Earth.`, `$\\theta = ${n(th, 3)}$ μas で、地球から見た月の上のオレンジと同じくらいで、地球ほどの大きさの望遠鏡が必要になるのはこのためです。`]],
        };
      }
      const eps = r.pick([1e-1, 1e-2, 1e-3, 1e-4]), a = -Math.log(eps) + K216 - PI;
      return {
        q: [`Use the strong-deflection formula $\\alpha \\approx -\\ln(b/b_c - 1) + \\ln[216(7 - 4\\sqrt3)] - \\pi$ for a ray with $b/b_c - 1 = ${sig(eps, 1)}$. What is the deflection in radians?`, `強い曲がりの式 $\\alpha \\approx -\\ln(b/b_c - 1) + \\ln[216(7 - 4\\sqrt3)] - \\pi$ を、$b/b_c - 1 = ${sig(eps, 1)}$ の光線に使ってください。曲がり角は何ラジアンですか。`],
        a: { type: 'num', v: a, rel: 0.005 },
        hint: ['$\\ln[216(7 - 4\\sqrt3)] = 2.7414$.', '$\\ln[216(7 - 4\\sqrt3)] = 2.7414$ です。'],
        sol: [[`$-\\ln(${sig(eps, 1)}) = ${n(-Math.log(eps), 4)}$.`, `$-\\ln(${sig(eps, 1)}) = ${n(-Math.log(eps), 4)}$ です。`], [`$\\alpha = ${n(-Math.log(eps), 4)} + 2.7414 - 3.1416 = ${n(a, 3)}$ rad, about $${n(a / (2 * PI), 2)}$ full turns: each factor $e^{2\\pi} \\approx 535$ closer to $b_c$ adds one more loop.`, `$\\alpha = ${n(-Math.log(eps), 4)} + 2.7414 - 3.1416 = ${n(a, 3)}$ rad で、約 $${n(a / (2 * PI), 2)}$ 周です。$b_c$ に $e^{2\\pi} \\approx 535$ 倍近づくごとに、もう 1 周増えます。`]],
        set: { b: Math.min(20, Math.max(5.2, Math.round(BC * (1 + eps) * 100) / 100)) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 4), a = k * PI, eps = Math.exp(K216 - PI - a);
        return {
          q: [`Using the strong-deflection formula, how close to the critical impact parameter must a ray be, $b/b_c - 1$, to be deflected by $${k}\\pi$?`, `強い曲がりの式を使うと、光線が $${k}\\pi$ 曲げられるには、臨界の衝突パラメータにどれだけ近く、つまり $b/b_c - 1$ がいくらでなければなりませんか。`],
          a: { type: 'num', v: eps, rel: 0.01 },
          hint: ['Invert: $b/b_c - 1 = \\exp(\\ln[216(7 - 4\\sqrt3)] - \\pi - \\alpha)$.', '逆に解くと $b/b_c - 1 = \\exp(\\ln[216(7 - 4\\sqrt3)] - \\pi - \\alpha)$ です。'],
          sol: [[`$\\exp(2.7414 - 3.1416 - ${n(a, 4)})$.`, `$\\exp(2.7414 - 3.1416 - ${n(a, 4)})$ です。`], [`$b/b_c - 1 = ${sig(eps, 3)}$: the rings of light that has circled the hole are exponentially thin, which is why only the first one or two are within reach of telescopes.`, `$b/b_c - 1 = ${sig(eps, 3)}$ です。ブラックホールを回った光の輪は指数関数的に細いので、望遠鏡で届きそうなのは最初の 1 本か 2 本だけです。`]],
        };
      }
      if (form === 1) {
        return {
          q: ['Write the angular radius $\\theta$ of the shadow, in radians, of a black hole of mass $m$ (in units with $G = c = 1$) seen from a distance $d \\gg m$.', '質量 $m$（$G = c = 1$ の単位）のブラックホールを距離 $d \\gg m$ から見たときの、影の見かけの半径 $\\theta$（ラジアン）を式で書いてください。'],
          a: { type: 'expr', v: '3*sqrt(3)*m/d', vars: ['m', 'd'], dom: { m: [0.5, 2], d: [50, 200] }, lhs: ['$\\theta =$', '$\\theta =$'] },
          hint: ['The edge of the shadow is the ray with the critical impact parameter.', '影の縁は、臨界の衝突パラメータをもつ光線です。'],
          sol: [['Rays that reach the observer at angle $\\theta$ from the center had impact parameter $b = d\\theta$.', '中心から角度 $\\theta$ で観測者に届く光線の衝突パラメータは $b = d\\theta$ です。'], ['The edge is $b = 3\\sqrt3\\,m$, so $\\theta = 3\\sqrt3\\,m/d$: measuring the shadow and the distance gives the mass.', '縁は $b = 3\\sqrt3\\,m$ なので $\\theta = 3\\sqrt3\\,m/d$ です。影と距離を測れば質量がわかります。']],
        };
      }
      const th = r.pick([38, 42, 46, 50, 52]), dk = r.pick([8.0, 8.3]), Mm = ((th / UAS) * dk * 1e3 * PC * C * C) / (2 * BC * G) / MSUN;
      return {
        q: [`A shadow at the center of a galaxy ${dk} kpc away measures ${th} microarcseconds across. If it is a non-rotating black hole, what is its mass in millions of solar masses?`, `${dk} kpc 先の銀河の中心にある影の差し渡しが ${th} マイクロ秒角でした。回転していないブラックホールだとすると、その質量は何百万太陽質量ですか。`],
        a: { type: 'num', v: Mm / 1e6, rel: 0.01 },
        hint: ['Invert $\\theta = 2 \\times 3\\sqrt3\\,GM/(c^2D)$.', '$\\theta = 2 \\times 3\\sqrt3\\,GM/(c^2D)$ を逆に解きます。'],
        sol: [[`$\\theta = ${th} / (2.063 \\times 10^{11}) = ${sig(th / UAS, 3)}$ rad and $D = ${sig(dk * 1e3 * PC, 3)}$ m.`, `$\\theta = ${th} / (2.063 \\times 10^{11}) = ${sig(th / UAS, 3)}$ rad、$D = ${sig(dk * 1e3 * PC, 3)}$ m です。`], [`$M = \\theta Dc^2/(2 \\times 3\\sqrt3\\,G)$ $= ${sig(Mm, 3)}\\,M_\\odot$, that is $${n(Mm / 1e6, 2)}$ million solar masses${th >= 50 ? ', close to the mass found for Sagittarius A* from stellar orbits' : ''}.`, `$M = \\theta Dc^2/(2 \\times 3\\sqrt3\\,G)$ $= ${sig(Mm, 3)}\\,M_\\odot$、つまり $${n(Mm / 1e6, 2)}$ 百万太陽質量です${th >= 50 ? '。恒星の軌道から求めたいて座 A* の質量に近い値です' : ''}。`]],
      };
    },
  ];

  /* ---------------- bh-hawking ---------------- */
  const lmSet = (m) => Math.min(40, Math.max(5, Math.round(Math.log10(m) * 20) / 20));
  Q['bh-hawking'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([1, 3, 10, 30, 1e6]), t = TH(m * MSUN) * 1e9;
        return {
          q: [`What is the Hawking temperature of a black hole of ${m >= 1e6 ? 'a million' : m} solar mass${m === 1 ? '' : 'es'}, in nanokelvin? ($T_H = 61.7$ nK for one solar mass.)`, `${m >= 1e6 ? '100 万' : m} 太陽質量のブラックホールのホーキング温度は何ナノケルビンですか。（1 太陽質量では $T_H = 61.7$ nK です。）`],
          a: { type: 'num', v: t, rel: 0.005, unit: ['nK', 'nK'] },
          hint: ['$T_H \\propto 1/M$.', '$T_H \\propto 1/M$ です。'],
          sol: [[`$T_H = 61.7/${m >= 1e6 ? '10^6' : m}$ nK.`, `$T_H = 61.7/${m >= 1e6 ? '10^6' : m}$ nK です。`], [`$${sig(t, 3)}$ nK, far colder than the 2.7 K microwave background, so this hole absorbs more than it emits.`, `$${sig(t, 3)}$ nK で、2.7 K のマイクロ波背景放射よりはるかに冷たいので、このブラックホールは放射するより多くを吸収します。`]],
          set: { lm: lmSet(m * MSUN) },
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3, 10, 0.5, 0.1]), which = r.int(0, 1), v = which ? k ** 3 : 1 / k;
        return {
          q: [`A black hole's mass is multiplied by ${k}. By what factor does its ${which ? 'evaporation time' : 'Hawking temperature'} change?`, `ブラックホールの質量が ${k} 倍になります。${which ? '蒸発時間' : 'ホーキング温度'}は何倍になりますか。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: [which ? '$t_{\\rm ev} \\propto M^3$.' : '$T_H \\propto 1/M$.', which ? '$t_{\\rm ev} \\propto M^3$ です。' : '$T_H \\propto 1/M$ です。'],
          sol: [[which ? `$${k}^3$.` : `$1/${k}$.`, which ? `$${k}^3$ です。` : `$1/${k}$ です。`], [`A factor of $${sig(v, 3)}$.`, `$${sig(v, 3)}$ 倍です。`]],
        };
      }
      return {
        q: ['What is the sign of a black hole’s heat capacity, $dE/dT$ with $E = Mc^2$?', 'ブラックホールの比熱 $dE/dT$（$E = Mc^2$）の符号はどうなりますか。'],
        a: { type: 'choice', opts: [['negative: losing energy makes it hotter', '負：エネルギーを失うと熱くなる'], ['positive, like ordinary matter', '普通の物質と同じく正'], ['zero: its temperature is fixed', '0：温度は一定'], ['it depends on the mass', '質量による']], v: 0 },
        hint: ['$T_H \\propto 1/M$.', '$T_H \\propto 1/M$ です。'],
        sol: [['$E = Mc^2$ and $T \\propto 1/M$, so $dE/dT = -Mc^2/T < 0$.', '$E = Mc^2$、$T \\propto 1/M$ なので $dE/dT = -Mc^2/T < 0$ です。'], ['So a black hole cannot sit in stable equilibrium with a large heat bath: it either grows forever or evaporates in a runaway.', 'そのためブラックホールは大きな熱浴と安定に平衡になれず、どこまでも成長するか、暴走して蒸発するかのどちらかです。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([1e9, 1e10, 1e11, 1e12, 1e14]), t = TH(m);
        return {
          q: [`Find the Hawking temperature $T_H = \\hbar c^3/(8\\pi GMk_B)$ of a black hole of mass $${sig(m, 1)}$ kg, in kelvin.`, `質量 $${sig(m, 1)}$ kg のブラックホールのホーキング温度 $T_H = \\hbar c^3/(8\\pi GMk_B)$ を、ケルビンで求めてください。`],
          a: { type: 'num', v: t, rel: 0.005, unit: ['K', 'K'] },
          hint: ['$\\hbar c^3/(8\\pi Gk_B) = 1.227 \\times 10^{23}$ K kg.', '$\\hbar c^3/(8\\pi Gk_B) = 1.227 \\times 10^{23}$ K kg です。'],
          sol: [[`$T_H = 1.227 \\times 10^{23}/${sig(m, 1)}$ K.`, `$T_H = 1.227 \\times 10^{23}/${sig(m, 1)}$ K です。`], [`$${sig(t, 3)}$ K: hot enough to emit ${t > 1e10 ? 'electrons and positrons as well as light' : 'gamma rays'}.`, `$${sig(t, 3)}$ K で、${t > 1e10 ? '光だけでなく電子と陽電子も' : 'ガンマ線を'}放出するほど熱いのです。`]],
          set: { lm: lmSet(m) },
        };
      }
      if (form === 1) {
        const m = r.pick([1e8, 1e10, 1e11, 1e12]), t = TEV(m) / YR;
        return {
          q: [`Using $t_{\\rm ev} = 5120\\pi G^2M^3/(\\hbar c^4)$, how many years does a $${sig(m, 1)}$ kg black hole take to evaporate?`, `$t_{\\rm ev} = 5120\\pi G^2M^3/(\\hbar c^4)$ を使うと、$${sig(m, 1)}$ kg のブラックホールが蒸発するのに何年かかりますか。`],
          a: { type: 'num', v: t, rel: 0.01, unit: ['years', '年'] },
          hint: ['$5120\\pi G^2/(\\hbar c^4) = 8.41 \\times 10^{-17}$ s/kg$^3$.', '$5120\\pi G^2/(\\hbar c^4) = 8.41 \\times 10^{-17}$ s/kg$^3$ です。'],
          sol: [[`$t_{\\rm ev} = 8.41 \\times 10^{-17} \\times (${sig(m, 1)})^3$ s $= ${sig(TEV(m), 3)}$ s.`, `$t_{\\rm ev} = 8.41 \\times 10^{-17} \\times (${sig(m, 1)})^3$ s $= ${sig(TEV(m), 3)}$ 秒です。`], [`$${sig(t, 3)}$ years, ${t > 1.38e10 ? 'longer' : 'shorter'} than the age of the universe.`, `$${sig(t, 3)}$ 年で、宇宙年齢より${t > 1.38e10 ? '長い' : '短い'}です。`]],
          set: { lm: lmSet(m) },
        };
      }
      const m = r.pick([1e10, 1e11, 1e12, 1e13]), T = TH(m), E = (2.821 * KB * T) / EV;
      return {
        q: [`Hawking radiation has a roughly blackbody spectrum. Using Wien's law, the photon energy at the peak of the spectrum per unit frequency is about $2.821\\,k_BT$. What is it for a $${sig(m, 1)}$ kg black hole, in MeV?`, `ホーキング放射はおおよそ黒体のスペクトルをもちます。ウィーンの法則によると、振動数あたりのスペクトルの山での光子エネルギーは約 $2.821\\,k_BT$ です。$${sig(m, 1)}$ kg のブラックホールでは何 MeV ですか。`],
        a: { type: 'num', v: E / 1e6, rel: 0.01, unit: ['MeV', 'MeV'] },
        hint: ['Find $T_H$, then $k_B = 8.617 \\times 10^{-5}$ eV/K.', '$T_H$ を求め、$k_B = 8.617 \\times 10^{-5}$ eV/K を使います。'],
        sol: [[`$T_H = ${sig(T, 3)}$ K.`, `$T_H = ${sig(T, 3)}$ K です。`], [`$2.821 \\times 8.617 \\times 10^{-5} \\times ${sig(T, 3)}$ eV $= ${sig(E / 1e6, 3)}$ MeV: gamma rays, the signal searches for evaporating primordial holes look for.`, `$2.821 \\times 8.617 \\times 10^{-5} \\times ${sig(T, 3)}$ eV $= ${sig(E / 1e6, 3)}$ MeV です。蒸発する原始ブラックホールの探索が探しているガンマ線です。`]],
        set: { lm: lmSet(m) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const tg = r.pick([[300, 'room temperature, 300 K', '室温の 300 K'], [5772, 'the Sun’s surface, 5772 K', '太陽表面の 5772 K'], [2.7255, 'the microwave background, 2.7255 K', 'マイクロ波背景放射の 2.7255 K'], [1e6, 'the solar corona, a million kelvin', '太陽コロナの 100 万 K']]), m = (HBAR * C ** 3) / (8 * PI * G * tg[0] * KB);
        return {
          q: [`What mass of black hole has a Hawking temperature equal to ${tg[1]}? In kg.`, `ホーキング温度が${tg[2]}に等しいブラックホールの質量は何 kg ですか。`],
          a: { type: 'num', v: m, rel: 0.01, unit: ['kg', 'kg'] },
          hint: ['Invert $T_H = 1.227 \\times 10^{23}\\ \\mathrm{K\\,kg}/M$.', '$T_H = 1.227 \\times 10^{23}\\ \\mathrm{K\\,kg}/M$ を逆に解きます。'],
          sol: [[`$M = 1.227 \\times 10^{23}/${tg[0]}$ kg.`, `$M = 1.227 \\times 10^{23}/${tg[0]}$ kg です。`], [`$${sig(m, 3)}$ kg, with a horizon only $${sig((2 * G * m) / (C * C), 2)}$ m across${tg[0] > 100 ? ': an asteroid’s mass in a speck far smaller than an atom' : ''}.`, `$${sig(m, 3)}$ kg で、地平線の大きさはわずか $${sig((2 * G * m) / (C * C), 2)}$ m です${tg[0] > 100 ? '。小惑星ほどの質量が、原子よりはるかに小さな点に入っています' : ''}。`]],
          set: { lm: lmSet(m) },
        };
      }
      if (form === 1) {
        return {
          q: ['If $dM/dt = -k/M^2$ and the hole vanishes at $t = t_{\\rm ev}$, write $M/M_0$ as a function of $x = t/t_{\\rm ev}$.', '$dM/dt = -k/M^2$ で、ブラックホールが $t = t_{\\rm ev}$ で消えるとき、$M/M_0$ を $x = t/t_{\\rm ev}$ の関数として書いてください。'],
          a: { type: 'expr', v: '(1-x)^(1/3)', vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$M/M_0 =$', '$M/M_0 =$'] },
          hint: ['Separate: $M^2\\,dM = -k\\,dt$.', '変数を分離すると $M^2\\,dM = -k\\,dt$ です。'],
          sol: [['Integrating, $M^3 = M_0^3 - 3kt$, and $M = 0$ at $t_{\\rm ev} = M_0^3/3k$.', '積分すると $M^3 = M_0^3 - 3kt$ で、$t_{\\rm ev} = M_0^3/3k$ で $M = 0$ です。'], ['So $M/M_0 = (1 - x)^{1/3}$: flat for most of the life, then a vertical drop at the end.', 'したがって $M/M_0 = (1 - x)^{1/3}$ です。寿命のほとんどの間は平らで、最後に垂直に落ちます。']],
        };
      }
      const fr = r.pick([0.5, 0.2, 0.1, 0.01]), v = 1 - fr ** 3;
      return {
        q: [`What fraction of its total lifetime does an evaporating black hole spend before its mass has fallen to ${fr} of the initial value?`, `蒸発するブラックホールが、質量が最初の ${fr} 倍に下がるまでに過ごすのは、寿命全体のどれだけの割合ですか。`],
        a: { type: 'num', v, rel: 0.0005 },
        hint: ['Use $M/M_0 = (1 - t/t_{\\rm ev})^{1/3}$.', '$M/M_0 = (1 - t/t_{\\rm ev})^{1/3}$ を使います。'],
        sol: [[`$1 - t/t_{\\rm ev} = (${fr})^3 = ${sig(fr ** 3, 3)}$.`, `$1 - t/t_{\\rm ev} = (${fr})^3 = ${sig(fr ** 3, 3)}$ です。`], [`$t/t_{\\rm ev} = ${sig(v, 6)}$: the hole loses the last ${n(100 * (1 - fr), 0)}% of its mass in the final $${sig(100 * fr ** 3, 3)}\\%$ of its life.`, `$t/t_{\\rm ev} = ${sig(v, 6)}$ です。ブラックホールは質量の最後の ${n(100 * (1 - fr), 0)}% を、寿命の最後の $${sig(100 * fr ** 3, 3)}\\%$ で失います。`]],
      };
    },
  ];
})();
