'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, TAU = 2 * PI, G = 9.81, C = 2.998e8, HBAR = 1.0546e-34, H = 6.626e-34, ME = 9.109e-31;
  const refl = (z) => (1 - z) / (1 + z), trans = (z) => 2 / (1 + z), powT = (z) => (4 * z) / (1 + z) ** 2;
  const pct = (x) => n(100 * x, 2);

  /* Bessel functions by backward recurrence and their zeros, for the drum questions */
  function besselJn(x, M) {
    const out = new Float64Array(M + 1);
    if (x === 0) { out[0] = 1; return out; }
    const N = 2 * Math.ceil((Math.max(M, x) + 16 + Math.sqrt(40 * Math.max(x, 1))) / 2);
    let jp1 = 0, j = 1e-30, sum = 0;
    for (let k = N; k >= 1; k--) {
      const jm1 = ((2 * k) / x) * j - jp1; jp1 = j; j = jm1;
      if (k - 1 <= M) out[k - 1] = j;
      if (k - 1 > 0 && (k - 1) % 2 === 0) sum += 2 * j;
      if (Math.abs(j) > 1e200) { j *= 1e-200; jp1 *= 1e-200; sum *= 1e-200; for (let q = k - 1; q <= M; q++) out[q] *= 1e-200; }
    }
    sum += j;
    for (let q = 0; q <= M; q++) out[q] /= sum;
    return out;
  }
  const J = (m, x) => besselJn(x, m)[m];
  const ZC = {};
  function zeros(m, count = 5) {
    if (ZC[m]) return ZC[m];
    const zs = []; let a = m + 0.5, fa = J(m, a);
    for (let x = a + 0.1; zs.length < count; x += 0.1) {
      const fb = J(m, x);
      if (fa * fb < 0) { let lo = x - 0.1, hi = x, flo = fa; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2, fm = J(m, mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } } zs.push((lo + hi) / 2); }
      fa = fb;
    }
    return (ZC[m] = zs);
  }
  const jz = (m, k) => zeros(m)[k - 1];
  const J01 = () => jz(0, 1);
  const tag = (m, k) => `$(${m},${k})$`;
  // all modes (m <= 8, n <= 5) sorted by frequency
  const ladder = () => { const L = []; for (let m = 0; m <= 8; m++) for (let k = 1; k <= 5; k++) L.push({ m, k, j: jz(m, k) }); return L.sort((a, b) => a.j - b.j); };

  /* ---------------- 1. junction ---------------- */
  const ZS = [0.25, 0.5, 2, 3, 4, 9];
  Q['linwave-junction'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form <= 1) {
        const z = r.pick(ZS), R = refl(z), T = trans(z), isR = form === 0;
        return {
          q: [`A pulse on a string meets a second string whose impedance is $Z_2 = ${n(z)}\\,Z_1$. What is the ${isR ? 'reflection' : 'transmission'} coefficient ${isR ? '$R$' : '$T$'} (the ratio of the ${isR ? 'reflected' : 'transmitted'} to the incident amplitude, with sign)?`, `弦の上のパルスが、インピーダンス $Z_2 = ${n(z)}\\,Z_1$ の第 2 の弦に出会います。${isR ? '反射係数 $R$（入射振幅に対する反射振幅の比、符号つき）' : '透過係数 $T$（入射振幅に対する透過振幅の比、符号つき）'}はいくらですか。`],
          a: { type: 'num', v: isR ? R : T, tol: 0.002, show: n(isR ? R : T, 4) },
          hint: [isR ? '$R = (Z_1 - Z_2)/(Z_1 + Z_2)$.' : '$T = 2Z_1/(Z_1 + Z_2)$.', isR ? '$R = (Z_1 - Z_2)/(Z_1 + Z_2)$ です。' : '$T = 2Z_1/(Z_1 + Z_2)$ です。'],
          sol: [[isR ? `$R = (1 - ${n(z)})/(1 + ${n(z)}) = ${n(R, 4)}$.` : `$T = 2/(1 + ${n(z)}) = ${n(T, 4)}$.`, isR ? `$R = (1 - ${n(z)})/(1 + ${n(z)}) = ${n(R, 4)}$ です。` : `$T = 2/(1 + ${n(z)}) = ${n(T, 4)}$ です。`],
            [isR ? (R < 0 ? 'The sign is negative: off a heavier string the pulse comes back upside down.' : 'The sign is positive: off a lighter string the pulse comes back the right way up.') : `It satisfies $T = 1 + R$, which keeps the string joined at the junction.`, isR ? (R < 0 ? '符号が負なので、重い弦からはパルスが上下逆さまに戻ります。' : '符号が正なので、軽い弦からはパルスが上下そのまま戻ります。') : 'これは $T = 1 + R$ を満たし、接合点で弦がつながったままになります。']],
          set: { end: 0, z },
        };
      }
      if (form === 2) {
        const Tn = r.step(40, 200, 10), mu = r.pick([2, 3, 5, 8, 12]), Z = Math.sqrt(Tn * mu / 1000);
        return {
          q: [`A string under tension $${Tn}$ N has a mass of $${mu}$ g per metre. What is its characteristic impedance $Z = \\sqrt{\\tau\\mu}$? In kg/s.`, `張力 $${Tn}$ N、1 m あたりの質量 $${mu}$ g の弦があります。特性インピーダンス $Z = \\sqrt{\\tau\\mu}$ はいくらですか。kg/s で答えてください。`],
          a: { type: 'num', v: Z, rel: 0.004, unit: ['kg/s', 'kg/s'] },
          hint: ['Convert the mass per length to kg/m first.', 'まず線密度を kg/m に直します。'],
          sol: [[`$\\mu = ${n(mu / 1000, 4)}$ kg/m, so $Z = \\sqrt{${Tn}\\times${n(mu / 1000, 4)}} = ${n(Z, 4)}$ kg/s.`, `$\\mu = ${n(mu / 1000, 4)}$ kg/m なので $Z = \\sqrt{${Tn}\\times${n(mu / 1000, 4)}} = ${n(Z, 4)}$ kg/s です。`], [`Equivalently $Z = \\tau/c = \\mu c$, with wave speed $c = ${n(Math.sqrt(Tn / (mu / 1000)), 4)}$ m/s; it is the ratio of the transverse force to the transverse velocity in a travelling wave.`, `同じことですが $Z = \\tau/c = \\mu c$ で、波の速さは $c = ${n(Math.sqrt(Tn / (mu / 1000)), 4)}$ m/s です。進行波での横向きの力と横向きの速度の比です。`]],
        };
      }
      const fixed = r.chance(0.5);
      return {
        q: [`A pulse travelling along a string reaches ${fixed ? 'a fixed end, tied to a wall' : 'a free end, a weightless ring sliding on a smooth rod'}. What comes back?`, `弦を進むパルスが${fixed ? '壁に結ばれた固定端' : 'なめらかな棒の上を滑る質量のない輪、つまり自由端'}に届きます。何が戻ってきますか。`],
        a: { type: 'choice', opts: [[fixed ? 'The same pulse upside down, with front and back swapped' : 'The same pulse the right way up, with front and back swapped', fixed ? '上下逆さまで、前後が入れ替わった同じパルス' : '上下そのままで、前後が入れ替わった同じパルス'], [fixed ? 'The same pulse the right way up, with front and back swapped' : 'The same pulse upside down, with front and back swapped', fixed ? '上下そのままで、前後が入れ替わった同じパルス' : '上下逆さまで、前後が入れ替わった同じパルス'], ['Nothing: the end absorbs it', '何も戻らない（端が吸収する）'], ['A pulse of twice the height', '高さが 2 倍のパルス']], v: 0 },
        hint: [fixed ? 'The end cannot move: what must the reflected wave do there?' : 'The rod exerts no vertical force, so the slope at the end must stay zero.', fixed ? '端は動けません。反射波はそこで何をしなければなりませんか。' : '棒は縦向きの力を及ぼさないので、端での傾きは 0 のままでなければなりません。'],
        sol: [[fixed ? 'At the wall the displacement is always zero, so the reflected wave must cancel the incident one there: $R = -1$.' : 'At the ring the slope is always zero, so the reflected wave must cancel the incident slope there: $R = +1$.', fixed ? '壁では変位が常に 0 なので、反射波はそこで入射波を打ち消さなければなりません。$R = -1$ です。' : '輪では傾きが常に 0 なので、反射波はそこで入射波の傾きを打ち消さなければなりません。$R = +1$ です。'], ['The reflection is a mirror image travelling the other way, so the steep front of an asymmetric pulse now leads on the left.', '反射は逆向きに進む鏡像なので、非対称なパルスの急な前面は今度は左側を先頭にします。']],
        set: { end: fixed ? 1 : 2 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const z = r.pick(ZS), p = powT(z);
        return {
          q: [`A wave on a string reaches a junction with a second string of impedance $Z_2 = ${n(z)}\\,Z_1$. What percentage of the incident power is transmitted?`, `弦の上の波が、インピーダンス $Z_2 = ${n(z)}\\,Z_1$ の第 2 の弦との接合点に届きます。入射パワーの何 % が透過しますか。`],
          a: { type: 'num', v: 100 * p, tol: 0.15, unit: ['%', '%'] },
          hint: ['Power is proportional to $Z$ times amplitude squared, so the transmitted share is $(Z_2/Z_1)T^2$.', 'パワーは $Z$ と振幅の 2 乗の積に比例するので、透過する割合は $(Z_2/Z_1)T^2$ です。'],
          sol: [[`$T = 2/(1 + ${n(z)}) = ${n(trans(z), 4)}$, so the transmitted share is $${n(z)}\\times${n(trans(z), 4)}^2 = ${n(p, 4)}$.`, `$T = 2/(1 + ${n(z)}) = ${n(trans(z), 4)}$ なので、透過する割合は $${n(z)}\\times${n(trans(z), 4)}^2 = ${n(p, 4)}$ です。`], [`Check: $R^2 = ${n(refl(z) ** 2, 4)}$, and $${n(refl(z) ** 2, 4)} + ${n(p, 4)} = 1$. ${pct(p)}% goes on and the rest is reflected; the transmitted amplitude can exceed 1 while carrying less power.`, `確認：$R^2 = ${n(refl(z) ** 2, 4)}$ で、$${n(refl(z) ** 2, 4)} + ${n(p, 4)} = 1$ です。${pct(p)}% が先へ進み、残りは反射します。透過振幅が 1 を超えても、運ぶパワーは小さくなり得ます。`]],
          set: { end: 0, z },
        };
      }
      if (form === 1) {
        const z = r.pick(ZS), R = refl(z), s = (1 + Math.abs(R)) / (1 - Math.abs(R));
        return {
          q: [`A steady wave on a string is partly reflected at a junction with $Z_2 = ${n(z)}\\,Z_1$. What is the standing-wave ratio, the largest envelope amplitude divided by the smallest, on the incident side?`, `弦の上の定常な波が、$Z_2 = ${n(z)}\\,Z_1$ の接合点で一部反射します。入射側での定在波比（包絡線の最大振幅を最小振幅で割ったもの）はいくらですか。`],
          a: { type: 'num', v: s, rel: 0.003 },
          hint: ['Incident and reflected amplitudes add to $1 + |R|$ at the maxima and subtract to $1 - |R|$ at the minima.', '極大では入射と反射の振幅が足されて $1 + |R|$、極小では引かれて $1 - |R|$ になります。'],
          sol: [[`$|R| = |1 - ${n(z)}|/(1 + ${n(z)}) = ${n(Math.abs(R), 4)}$.`, `$|R| = |1 - ${n(z)}|/(1 + ${n(z)}) = ${n(Math.abs(R), 4)}$ です。`], [`SWR $= (1 + ${n(Math.abs(R), 4)})/(1 - ${n(Math.abs(R), 4)}) = ${n(s, 4)}$, which is exactly ${z > 1 ? '$z$' : '$1/z$'}: the ratio of the impedances can be read off the envelope.`, `定在波比 $= (1 + ${n(Math.abs(R), 4)})/(1 - ${n(Math.abs(R), 4)}) = ${n(s, 4)}$ で、ちょうど ${z > 1 ? '$z$' : '$1/z$'} です。インピーダンスの比は包絡線から読み取れます。`]],
          set: { end: 0, z },
        };
      }
      if (form === 2) {
        const m1 = r.pick([1, 2, 4]), q = r.pick([4, 9, 16, 0.25]), m2 = m1 * q, z = Math.sqrt(q), R = refl(z);
        return {
          q: [`Two strings under the same tension are joined. The first has $${m1}$ g/m, the second $${n(m2)}$ g/m. A pulse arrives along the first. What is the reflection coefficient $R$?`, `同じ張力の 2 本の弦がつながっています。第 1 の弦は $${m1}$ g/m、第 2 の弦は $${n(m2)}$ g/m です。パルスが第 1 の弦を進んできます。反射係数 $R$ はいくらですか。`],
          a: { type: 'num', v: R, tol: 0.002, show: n(R, 4) },
          hint: ['With equal tension $Z = \\sqrt{\\tau\\mu}$, so $Z_2/Z_1 = \\sqrt{\\mu_2/\\mu_1}$.', '張力が等しければ $Z = \\sqrt{\\tau\\mu}$ なので $Z_2/Z_1 = \\sqrt{\\mu_2/\\mu_1}$ です。'],
          sol: [[`$z = \\sqrt{${n(m2)}/${m1}} = ${n(z, 4)}$.`, `$z = \\sqrt{${n(m2)}/${m1}} = ${n(z, 4)}$ です。`], [`$R = (1 - ${n(z, 4)})/(1 + ${n(z, 4)}) = ${n(R, 4)}$: ${R < 0 ? 'the heavier string reflects the pulse upside down' : 'the lighter string reflects it the right way up'}, and the wave on the second string moves at $1/${n(z, 4)}$ of the speed on the first.`, `$R = (1 - ${n(z, 4)})/(1 + ${n(z, 4)}) = ${n(R, 4)}$ です。${R < 0 ? '重い弦はパルスを上下逆さまに反射し' : '軽い弦はパルスを上下そのまま反射し'}、第 2 の弦の上の波は第 1 の弦の $1/${n(z, 4)}$ の速さで進みます。`]],
          set: { end: 0, z },
        };
      }
      const lam = r.pick([0.8, 1.2, 1.6, 2, 3]), z = r.pick(ZS), heavy = z > 1, d = heavy ? lam / 2 : lam / 4;
      return {
        q: [`A wave of wavelength $${n(lam)}$ m on a string reaches a junction with $Z_2 = ${n(z)}\\,Z_1$. On the incident side, how far from the junction is the nearest minimum of the standing-wave envelope that is not at the junction itself? In m.`, `弦の上の波長 $${n(lam)}$ m の波が、$Z_2 = ${n(z)}\\,Z_1$ の接合点に届きます。入射側で、接合点そのものを除いて、定在波の包絡線の極小のうち接合点に最も近いものは何 m 離れていますか。`],
        a: { type: 'num', v: d, rel: 0.003, unit: ['m', 'm'] },
        hint: ['The envelope is $\\sqrt{1 + R^2 + 2R\\cos 2kx}$; find where $\\cos 2kx = -\\operatorname{sign}R$.', '包絡線は $\\sqrt{1 + R^2 + 2R\\cos 2kx}$ です。$\\cos 2kx = -\\operatorname{sign}R$ となる場所を探します。'],
        sol: [[`$R = ${n(refl(z), 4)}$ is ${heavy ? 'negative, so the minima are where $\\cos 2kx = 1$: at the junction and every half wavelength from it' : 'positive, so the minima are where $\\cos 2kx = -1$: a quarter wavelength from the junction and every half wavelength after that'}.`, `$R = ${n(refl(z), 4)}$ は${heavy ? '負なので、極小は $\\cos 2kx = 1$ となる所、つまり接合点とそこから半波長ごとです' : '正なので、極小は $\\cos 2kx = -1$ となる所、つまり接合点から 4 分の 1 波長の所と、その後の半波長ごとです'}。`], [`So the distance is $${heavy ? '\\lambda/2' : '\\lambda/4'} = ${n(d, 4)}$ m. Locating the minima tells whether the far side is heavier or lighter.`, `よって距離は $${heavy ? '\\lambda/2' : '\\lambda/4'} = ${n(d, 4)}$ m です。極小の位置から、向こう側が重いか軽いかがわかります。`]],
        set: { end: 0, z },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) return {
        q: ['Two strings with impedance ratio $z = Z_2/Z_1$ are joined. Write the fraction of the incident power that is transmitted as a function of $z$.', 'インピーダンス比 $z = Z_2/Z_1$ の 2 本の弦がつながっています。入射パワーのうち透過する割合を $z$ の関数として書いてください。'],
        a: { type: 'expr', v: '4z/(1+z)^2', vars: ['z'], dom: { z: [0.2, 5] }, lhs: ['$P_T/P_I =$', '$P_T/P_I =$'] },
        hint: ['Transmitted power is $(Z_2/Z_1)T^2$ times the incident power, with $T = 2/(1+z)$.', '透過パワーは入射パワーの $(Z_2/Z_1)T^2$ 倍で、$T = 2/(1+z)$ です。'],
        sol: [['$P_T/P_I = z\\,T^2 = z\\cdot 4/(1+z)^2 = 4z/(1+z)^2$.', '$P_T/P_I = z\\,T^2 = z\\cdot 4/(1+z)^2 = 4z/(1+z)^2$ です。'], ['It is unchanged by $z \\to 1/z$: a step up in impedance passes exactly as much power as the same step down, and only $z = 1$ passes it all.', 'これは $z \\to 1/z$ で変わりません。インピーダンスの上りの段差と同じ大きさの下りの段差は、ちょうど同じだけのパワーを通し、すべてを通すのは $z = 1$ だけです。']],
      };
      if (form === 1) {
        const s = r.pick([1.5, 2, 2.5, 3, 4, 5]), q = s * s;
        return {
          q: [`Two strings under equal tension are joined; the second is the heavier. On the first string the standing-wave ratio of a steady wave is measured as $${n(s)}$. What is the ratio of the masses per length $\\mu_2/\\mu_1$?`, `等しい張力の 2 本の弦がつながっていて、第 2 の弦のほうが重いとします。第 1 の弦の上で定常な波の定在波比を測ると $${n(s)}$ でした。線密度の比 $\\mu_2/\\mu_1$ はいくらですか。`],
          a: { type: 'num', v: q, rel: 0.003 },
          hint: ['Show that the standing-wave ratio equals $z$ when $z > 1$.', '$z > 1$ のとき定在波比が $z$ に等しいことを示します。'],
          sol: [['For $z > 1$, $|R| = (z-1)/(z+1)$, so $(1+|R|)/(1-|R|) = (2z)/2 = z$.', '$z > 1$ では $|R| = (z-1)/(z+1)$ なので $(1+|R|)/(1-|R|) = (2z)/2 = z$ です。'], [`So $z = ${n(s)}$, and with equal tension $z = \\sqrt{\\mu_2/\\mu_1}$, giving $\\mu_2/\\mu_1 = ${n(q)}$. A slotted line measures a load impedance in exactly this way.`, `よって $z = ${n(s)}$ で、張力が等しければ $z = \\sqrt{\\mu_2/\\mu_1}$ なので $\\mu_2/\\mu_1 = ${n(q)}$ です。スロット線路は、まさにこの方法で負荷のインピーダンスを測ります。`]],
          set: s <= 20 ? { end: 0, z: s } : undefined,
        };
      }
      if (form === 2) {
        const z = r.pick([1.5, 3, 4, 9]), p = powT(z), zz = (2 - p + 2 * Math.sqrt(1 - p)) / p;
        return {
          q: [`Exactly $${n(100 * p, 4)}\\%$ of the power of a wave passes a junction into a heavier string ($z = Z_2/Z_1 > 1$). Find $z$.`, `波のパワーのちょうど $${n(100 * p, 4)}\\%$ が、接合点を通って重い弦（$z = Z_2/Z_1 > 1$）へ透過します。$z$ を求めてください。`],
          a: { type: 'num', v: zz, rel: 0.003 },
          hint: ['Solve $4z/(1+z)^2 = p$, a quadratic in $z$, and take the root above 1.', '$z$ の 2 次方程式 $4z/(1+z)^2 = p$ を解き、1 より大きい根を取ります。'],
          sol: [[`$p z^2 + (2p - 4) z + p = 0$ with $p = ${n(p, 4)}$.`, `$p = ${n(p, 4)}$ として $p z^2 + (2p - 4) z + p = 0$ です。`], [`$z = \\bigl(2 - p \\pm 2\\sqrt{1-p}\\bigr)/p$; the roots are $${n(zz, 4)}$ and $${n(1 / zz, 4)}$, reciprocals of each other.`, `$z = \\bigl(2 - p \\pm 2\\sqrt{1-p}\\bigr)/p$ で、根は $${n(zz, 4)}$ と $${n(1 / zz, 4)}$ の互いに逆数の組です。`], [`The heavier string has $z = ${n(zz, 4)}$; the lighter one with $z = ${n(1 / zz, 4)}$ would pass the same power.`, `重い弦では $z = ${n(zz, 4)}$ です。$z = ${n(1 / zz, 4)}$ の軽い弦でも同じパワーが通ります。`]],
          set: { end: 0, z },
        };
      }
      return {
        q: ['Two strings under the same tension are joined, and the second has $q$ times the mass per length of the first. Write the reflection coefficient $R$ for a wave arriving along the first, as a function of $q$.', '同じ張力の 2 本の弦がつながっていて、第 2 の弦の線密度は第 1 の弦の $q$ 倍です。第 1 の弦を進んでくる波の反射係数 $R$ を $q$ の関数として書いてください。'],
        a: { type: 'expr', v: '(1-sqrt(q))/(1+sqrt(q))', vars: ['q'], dom: { q: [0.2, 6] }, lhs: ['$R =$', '$R =$'] },
        hint: ['Impedance is $Z = \\sqrt{\\tau\\mu}$; the tension cancels in the ratio.', 'インピーダンスは $Z = \\sqrt{\\tau\\mu}$ で、比をとると張力は消えます。'],
        sol: [['$Z_2/Z_1 = \\sqrt{\\tau q\\mu_1}/\\sqrt{\\tau\\mu_1} = \\sqrt q$.', '$Z_2/Z_1 = \\sqrt{\\tau q\\mu_1}/\\sqrt{\\tau\\mu_1} = \\sqrt q$ です。'], ['$R = (1 - \\sqrt q)/(1 + \\sqrt q)$: negative for a heavier second string, positive for a lighter one, and $\\pm1$ in the limits of a wall and a free end.', '$R = (1 - \\sqrt q)/(1 + \\sqrt q)$ です。第 2 の弦が重ければ負、軽ければ正で、壁と自由端の極限では $\\pm1$ になります。']],
      };
    },
  ];

  /* ---------------- 2. dispersion ---------------- */
  Q['linwave-dispersion'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([0.5, 2, 4, 8, 12.5, 20]), w = r.pick([3, 6, 10, 15, 24, 40]), vp = w / k;
        return {
          q: [`A sinusoidal wave has angular frequency $\\omega = ${w}$ rad/s and wavenumber $k = ${n(k)}$ rad/m. At what speed do its crests move? In m/s.`, `角周波数 $\\omega = ${w}$ rad/s、波数 $k = ${n(k)}$ rad/m の正弦波があります。山は何 m/s で動きますか。`],
          a: { type: 'num', v: vp, rel: 0.003, unit: ['m/s', 'm/s'] },
          hint: ['A crest is a point of constant phase $kx - \\omega t$.', '山は位相 $kx - \\omega t$ が一定の点です。'],
          sol: [[`Constant $kx - \\omega t$ means $x = (\\omega/k)t + $ const, so $v_p = \\omega/k$.`, `$kx - \\omega t$ が一定なら $x = (\\omega/k)t + $ 定数なので $v_p = \\omega/k$ です。`], [`$v_p = ${w}/${n(k)} = ${n(vp, 4)}$ m/s. This is the phase velocity; a packet of such waves may move at a different speed.`, `$v_p = ${w}/${n(k)} = ${n(vp, 4)}$ m/s です。これは位相速度で、このような波の束は別の速さで動くことがあります。`]],
        };
      }
      if (form === 1) {
        const lam = r.pick([2, 5, 10, 20, 50, 100, 200]), k = TAU / lam, vp = Math.sqrt(G / k);
        return {
          q: [`Ocean waves of wavelength $${lam}$ m travel on deep water, where $\\omega^2 = gk$. How fast do the crests move? Use $g = 9.81\\ \\mathrm{m/s^2}$; in m/s.`, `波長 $${lam}$ m の海の波が、$\\omega^2 = gk$ が成り立つ深い水の上を進みます。山は何 m/s で動きますか。$g = 9.81\\ \\mathrm{m/s^2}$ を使ってください。`],
          a: { type: 'num', v: vp, rel: 0.004, unit: ['m/s', 'm/s'] },
          hint: ['$v_p = \\omega/k = \\sqrt{g/k}$ with $k = 2\\pi/\\lambda$.', '$v_p = \\omega/k = \\sqrt{g/k}$、$k = 2\\pi/\\lambda$ です。'],
          sol: [[`$k = 2\\pi/${lam} = ${n(k, 4)}$ rad/m.`, `$k = 2\\pi/${lam} = ${n(k, 4)}$ rad/m です。`], [`$v_p = \\sqrt{9.81/${n(k, 4)}} = ${n(vp, 4)}$ m/s: longer waves are faster, so a storm’s long swell outruns its short chop.`, `$v_p = \\sqrt{9.81/${n(k, 4)}} = ${n(vp, 4)}$ m/s です。長い波ほど速いので、嵐の長いうねりは短い波より先に届きます。`]],
          set: { mode: 1 },
        };
      }
      const cases = [[1, 'a stretched string, $\\omega = ck$', '張った弦、$\\omega = ck$', 0], [0.5, 'gravity waves on deep water, $\\omega = \\sqrt{gk}$', '深水の重力波、$\\omega = \\sqrt{gk}$', 1], [2, 'a free quantum particle, $\\omega = \\hbar k^2/2m$', '自由な量子粒子、$\\omega = \\hbar k^2/2m$', 3], [1.5, 'capillary ripples, $\\omega = \\sqrt{\\gamma k^3/\\rho}$', '表面張力波、$\\omega = \\sqrt{\\gamma k^3/\\rho}$', null]];
      const [p, en, ja, mode] = r.pick(cases);
      return {
        q: [`For ${en}, what is the ratio $v_g/v_p$ of group velocity to phase velocity?`, `${ja}について、群速度と位相速度の比 $v_g/v_p$ はいくらですか。`],
        a: { type: 'num', v: p, tol: 0.001, show: n(p) },
        hint: ['If $\\omega \\propto k^p$ then $d\\omega/dk = p\\,\\omega/k$.', '$\\omega \\propto k^p$ なら $d\\omega/dk = p\\,\\omega/k$ です。'],
        sol: [[`Here $\\omega \\propto k^{${n(p)}}$.`, `ここでは $\\omega \\propto k^{${n(p)}}$ です。`], [`So $v_g = d\\omega/dk = ${n(p)}\\,\\omega/k = ${n(p)}\\,v_p$, and the ratio is $${n(p)}$: ${p === 1 ? 'no dispersion, the packet keeps its shape' : p < 1 ? 'crests run forward through the packet' : 'crests drift backward through the packet'}.`, `よって $v_g = d\\omega/dk = ${n(p)}\\,\\omega/k = ${n(p)}\\,v_p$ で、比は $${n(p)}$ です。${p === 1 ? '分散がなく、波束は形を保ちます' : p < 1 ? '山は波束の中を前へ走ります' : '山は波束の中を後ろへ下がります'}。`]],
        set: mode === null ? undefined : { mode },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const Tp = r.pick([6, 8, 10, 12, 14, 16]), w = TAU / Tp, vg = G / (2 * w), lam = (TAU * G) / (w * w);
        return {
          q: [`A swell arrives at a beach with a period of $${Tp}$ s, generated on deep water ($\\omega^2 = gk$) far away. At what speed did its energy cross the ocean? Use $g = 9.81\\ \\mathrm{m/s^2}$; in m/s.`, `周期 $${Tp}$ s のうねりが浜に届きます。遠くの深い水（$\\omega^2 = gk$）の上で生まれたものです。そのエネルギーは何 m/s で海を渡ってきましたか。$g = 9.81\\ \\mathrm{m/s^2}$ を使ってください。`],
          a: { type: 'num', v: vg, rel: 0.004, unit: ['m/s', 'm/s'] },
          hint: ['Energy travels at the group velocity $v_g = d\\omega/dk$; write it in terms of $\\omega$.', 'エネルギーは群速度 $v_g = d\\omega/dk$ で進みます。それを $\\omega$ で書きます。'],
          sol: [[`$\\omega = 2\\pi/${Tp} = ${n(w, 4)}$ rad/s, and from $\\omega^2 = gk$, $v_p = \\omega/k = g/\\omega = ${n(2 * vg, 4)}$ m/s (wavelength $${n(lam, 4)}$ m).`, `$\\omega = 2\\pi/${Tp} = ${n(w, 4)}$ rad/s で、$\\omega^2 = gk$ から $v_p = \\omega/k = g/\\omega = ${n(2 * vg, 4)}$ m/s（波長 $${n(lam, 4)}$ m）です。`], [`$v_g = g/(2\\omega) = ${n(vg, 4)}$ m/s, half the crest speed. Surf forecasters time a swell's arrival with this speed, not the crest speed.`, `$v_g = g/(2\\omega) = ${n(vg, 4)}$ m/s で、山の速さの半分です。うねりの到着時刻は、山の速さではなくこの速さで予測します。`]],
          set: { mode: 1 },
        };
      }
      if (form === 1) {
        const fc = r.pick([6.56, 9.49, 14.05, 21.08]), ratio = r.pick([1.2, 1.25, 1.5, 2, 2.5]), f = fc * ratio, vg = Math.sqrt(1 - 1 / (ratio * ratio)), asks = r.chance(0.5);
        return {
          q: [`A microwave waveguide has cutoff frequency $f_c = ${fc}$ GHz, and in it $\\omega^2 = \\omega_c^2 + c^2k^2$. A signal at $${n(f, 4)}$ GHz is sent down it. What is its ${asks ? 'group' : 'phase'} velocity as a fraction of $c$?`, `遮断周波数 $f_c = ${fc}$ GHz のマイクロ波導波管の中では $\\omega^2 = \\omega_c^2 + c^2k^2$ が成り立ちます。$${n(f, 4)}$ GHz の信号を送ります。その${asks ? '群速度' : '位相速度'}は $c$ の何倍ですか。`],
          a: { type: 'num', v: asks ? vg : 1 / vg, rel: 0.003 },
          hint: ['Differentiate $\\omega^2 = \\omega_c^2 + c^2k^2$: $\\omega\\,d\\omega = c^2k\\,dk$, so $v_pv_g = c^2$.', '$\\omega^2 = \\omega_c^2 + c^2k^2$ を微分すると $\\omega\\,d\\omega = c^2k\\,dk$ なので $v_pv_g = c^2$ です。'],
          sol: [[`$ck = \\sqrt{\\omega^2 - \\omega_c^2}$, so $v_g = c^2k/\\omega = c\\sqrt{1 - (f_c/f)^2} = c\\sqrt{1 - 1/${n(ratio * ratio, 4)}} = ${n(vg, 4)}\\,c$.`, `$ck = \\sqrt{\\omega^2 - \\omega_c^2}$ なので $v_g = c^2k/\\omega = c\\sqrt{1 - (f_c/f)^2} = c\\sqrt{1 - 1/${n(ratio * ratio, 4)}} = ${n(vg, 4)}\\,c$ です。`], [`$v_p = c^2/v_g = ${n(1 / vg, 4)}\\,c$: the crests outrun light, but the signal travels at $v_g < c$.`, `$v_p = c^2/v_g = ${n(1 / vg, 4)}\\,c$ です。山は光より速く進みますが、信号は $v_g < c$ で伝わります。`]],
          set: { mode: 2 },
        };
      }
      if (form === 2) {
        const lam = r.pick([0.1, 0.2, 0.5, 1, 2]), vp = H / (2 * ME * lam * 1e-9), asksG = r.chance(0.5);
        return {
          q: [`An electron has de Broglie wavelength $${n(lam)}$ nm. For a free particle $\\omega = \\hbar k^2/2m$. What is the ${asksG ? 'group' : 'phase'} velocity of its wave? Use $h = 6.626\\times10^{-34}$ J s and $m = 9.109\\times10^{-31}$ kg; in m/s.`, `電子のド・ブロイ波長が $${n(lam)}$ nm です。自由粒子では $\\omega = \\hbar k^2/2m$ です。その波の${asksG ? '群速度' : '位相速度'}は何 m/s ですか。$h = 6.626\\times10^{-34}$ J s、$m = 9.109\\times10^{-31}$ kg を使ってください。`],
          a: { type: 'num', v: asksG ? 2 * vp : vp, rel: 0.004, unit: ['m/s', 'm/s'] },
          hint: ['$v_p = \\omega/k = \\hbar k/2m$ and $v_g = d\\omega/dk = \\hbar k/m$, with $\\hbar k = h/\\lambda$.', '$v_p = \\omega/k = \\hbar k/2m$、$v_g = d\\omega/dk = \\hbar k/m$ で、$\\hbar k = h/\\lambda$ です。'],
          sol: [[`$\\hbar k = h/\\lambda = ${sig(H / (lam * 1e-9), 4)}$ kg m/s, so $v_g = \\hbar k/m = ${sig(2 * vp, 4)}$ m/s.`, `$\\hbar k = h/\\lambda = ${sig(H / (lam * 1e-9), 4)}$ kg m/s なので $v_g = \\hbar k/m = ${sig(2 * vp, 4)}$ m/s です。`], [`$v_p = v_g/2 = ${sig(vp, 4)}$ m/s. The group velocity is the electron's classical velocity $p/m$; the phase velocity has no direct meaning.`, `$v_p = v_g/2 = ${sig(vp, 4)}$ m/s です。群速度が電子の古典的な速度 $p/m$ で、位相速度には直接の意味はありません。`]],
          set: { mode: 3 },
        };
      }
      const k = r.step(3, 8, 0.1), vg = k / Math.sqrt(k * k + 9);
      return {
        q: [`A Klein–Gordon wave has $\\omega = \\sqrt{c^2k^2 + \\mu^2}$ with $c = 1$ and $\\mu = 3$. Find the group velocity of a packet centred on $k_0 = ${n(k, 1)}$.`, `クライン–ゴルドン波は $\\omega = \\sqrt{c^2k^2 + \\mu^2}$ で、$c = 1$、$\\mu = 3$ です。$k_0 = ${n(k, 1)}$ を中心とする波束の群速度を求めてください。`],
        a: { type: 'num', v: vg, tol: 0.002 },
        hint: ['$v_g = d\\omega/dk = c^2k/\\omega$.', '$v_g = d\\omega/dk = c^2k/\\omega$ です。'],
        sol: [[`$\\omega = \\sqrt{${n(k * k, 4)} + 9} = ${n(Math.sqrt(k * k + 9), 4)}$.`, `$\\omega = \\sqrt{${n(k * k, 4)} + 9} = ${n(Math.sqrt(k * k + 9), 4)}$ です。`], [`$v_g = ${n(k, 1)}/${n(Math.sqrt(k * k + 9), 4)} = ${n(vg, 4)}$, below $c$, while $v_p = ${n(1 / vg, 4)}$ is above it; their product is $c^2 = 1$.`, `$v_g = ${n(k, 1)}/${n(Math.sqrt(k * k + 9), 4)} = ${n(vg, 4)}$ で $c$ より小さく、$v_p = ${n(1 / vg, 4)}$ は $c$ より大きく、その積は $c^2 = 1$ です。`]],
        set: { mode: 2, k0: Math.round(k * 10) / 10 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const s = r.pick([2, 3, 5, 8]);
        return {
          q: [`Short ripples obey $\\omega = \\sqrt{${s}\\,k^3}$ (surface tension dominating). Write the group velocity $v_g$ as a function of $k$.`, `短いさざ波は $\\omega = \\sqrt{${s}\\,k^3}$（表面張力が支配的）に従います。群速度 $v_g$ を $k$ の関数として書いてください。`],
          a: { type: 'expr', v: `1.5*sqrt(${s}*k)`, vars: ['k'], dom: { k: [0.5, 6] }, lhs: ['$v_g =$', '$v_g =$'] },
          hint: ['Write $\\omega = \\sqrt{s}\\,k^{3/2}$ and differentiate.', '$\\omega = \\sqrt{s}\\,k^{3/2}$ と書いて微分します。'],
          sol: [[`$v_g = \\tfrac32\\sqrt{${s}}\\,k^{1/2} = \\tfrac32\\sqrt{${s}k}$.`, `$v_g = \\tfrac32\\sqrt{${s}}\\,k^{1/2} = \\tfrac32\\sqrt{${s}k}$ です。`], [`$v_p = \\omega/k = \\sqrt{${s}k}$, so $v_g = \\tfrac32 v_p$: a packet of ripples outruns its crests, which appear at its front and fall back through it, the opposite of gravity waves.`, `$v_p = \\omega/k = \\sqrt{${s}k}$ なので $v_g = \\tfrac32 v_p$ です。さざ波の束は山より速く進み、山は前で生まれて後ろへ下がります。重力波とは逆です。`]],
        };
      }
      if (form === 1) {
        const lam = r.pick([10, 20, 40, 60, 100]), ell = r.pick([5, 8, 10, 12]) * lam, vp = Math.sqrt((G * lam) / TAU), tt = ell / (vp / 2);
        return {
          q: [`A group of deep-water waves of wavelength $${lam}$ m is $${ell}$ m long. A crest appears at the back of the group. How long until it vanishes at the front? Use $g = 9.81\\ \\mathrm{m/s^2}$; in s.`, `波長 $${lam}$ m の深水波の群の長さが $${ell}$ m です。群の後ろに山が現れます。前で消えるまで何秒かかりますか。$g = 9.81\\ \\mathrm{m/s^2}$ を使ってください。`],
          a: { type: 'num', v: tt, rel: 0.005, unit: ['s', '秒'] },
          hint: ['The crest moves at $v_p$ and the group at $v_g = v_p/2$; what matters is their difference.', '山は $v_p$、群は $v_g = v_p/2$ で動きます。大事なのはその差です。'],
          sol: [[`$v_p = \\sqrt{g\\lambda/2\\pi} = ${n(vp, 4)}$ m/s and $v_g = ${n(vp / 2, 4)}$ m/s.`, `$v_p = \\sqrt{g\\lambda/2\\pi} = ${n(vp, 4)}$ m/s、$v_g = ${n(vp / 2, 4)}$ m/s です。`], [`Relative to the group the crest moves at $v_p - v_g = ${n(vp / 2, 4)}$ m/s, so it crosses $${ell}$ m in $${n(tt, 4)}$ s.`, `群に対して山は $v_p - v_g = ${n(vp / 2, 4)}$ m/s で動くので、$${ell}$ m を $${n(tt, 4)}$ 秒で横切ります。`], ['Watching a single crest in a group at sea, you see it grow from nothing, peak in the middle and die away.', '海で群の中の 1 つの山を見ていると、それが何もない所から育ち、真ん中で最も高くなり、消えていくのが見えます。']],
          set: { mode: 1 },
        };
      }
      if (form === 2) {
        const s0 = r.pick([0.5, 1, 2, 5]), alpha = HBAR / (2 * ME), tt = (Math.sqrt(3) * (s0 * 1e-9) ** 2) / alpha;
        return {
          q: [`A free electron is described by a Gaussian packet of width $\\sigma_0 = ${n(s0)}$ nm, whose width grows as $\\sigma_0\\sqrt{1 + (\\hbar t/2m\\sigma_0^2)^2}$. How long until the width has doubled? Use $\\hbar = 1.0546\\times10^{-34}$ J s and $m = 9.109\\times10^{-31}$ kg; in s.`, `自由電子が幅 $\\sigma_0 = ${n(s0)}$ nm のガウス波束で表され、その幅は $\\sigma_0\\sqrt{1 + (\\hbar t/2m\\sigma_0^2)^2}$ のように広がります。幅が 2 倍になるまで何秒かかりますか。$\\hbar = 1.0546\\times10^{-34}$ J s、$m = 9.109\\times10^{-31}$ kg を使ってください。`],
          a: { type: 'num', v: tt, rel: 0.005, unit: ['s', '秒'] },
          hint: ['Set the square root equal to 2: the bracket must equal $\\sqrt3$.', '平方根を 2 とおくと、括弧の中は $\\sqrt3$ に等しくなります。'],
          sol: [[`$\\hbar t/2m\\sigma_0^2 = \\sqrt3$, so $t = 2\\sqrt3\\,m\\sigma_0^2/\\hbar$.`, `$\\hbar t/2m\\sigma_0^2 = \\sqrt3$ なので $t = 2\\sqrt3\\,m\\sigma_0^2/\\hbar$ です。`], [`$\\hbar/2m = ${sig(alpha, 4)}\\ \\mathrm{m^2/s}$, so $t = \\sqrt3\\,(${sig(s0 * 1e-9, 3)})^2/${sig(alpha, 4)} = ${sig(tt, 3)}$ s.`, `$\\hbar/2m = ${sig(alpha, 4)}\\ \\mathrm{m^2/s}$ なので $t = \\sqrt3\\,(${sig(s0 * 1e-9, 3)})^2/${sig(alpha, 4)} = ${sig(tt, 3)}$ s です。`], ['The time grows as $\\sigma_0^2$: a narrower packet contains a wider spread of momenta and spreads faster.', 'この時間は $\\sigma_0^2$ に比例します。狭い波束ほど運動量の広がりが大きく、速く広がります。']],
          set: { mode: 3 },
        };
      }
      const mu = r.pick([1, 2, 3, 5]);
      return {
        q: [`For $\\omega = \\sqrt{k^2 + ${mu * mu}}$ (Klein–Gordon with $c = 1$), write the group velocity $v_g$ as a function of $k$.`, `$\\omega = \\sqrt{k^2 + ${mu * mu}}$（$c = 1$ のクライン–ゴルドン）について、群速度 $v_g$ を $k$ の関数として書いてください。`],
        a: { type: 'expr', v: `k/sqrt(k^2+${mu * mu})`, vars: ['k'], dom: { k: [0.3, 6] }, lhs: ['$v_g =$', '$v_g =$'] },
        hint: ['Differentiate the square root with the chain rule.', '連鎖律で平方根を微分します。'],
        sol: [[`$v_g = \\dfrac{d}{dk}\\sqrt{k^2 + ${mu * mu}} = \\dfrac{k}{\\sqrt{k^2 + ${mu * mu}}}$.`, `$v_g = \\dfrac{d}{dk}\\sqrt{k^2 + ${mu * mu}} = \\dfrac{k}{\\sqrt{k^2 + ${mu * mu}}}$ です。`], ['It is always below 1 and tends to 1 for $k \\gg ' + mu + '$, while $v_p = \\sqrt{k^2+' + mu * mu + '}/k$ is always above 1: their product is exactly 1.', '常に 1 より小さく、$k \\gg ' + mu + '$ で 1 に近づきます。一方 $v_p = \\sqrt{k^2+' + mu * mu + '}/k$ は常に 1 より大きく、その積はちょうど 1 です。']],
        set: mu === 3 ? { mode: 2 } : undefined,
      };
    },
  ];

  /* ---------------- 3. drum ---------------- */
  const MODES3 = [[0, 2], [0, 3], [1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [3, 1], [3, 2], [4, 1], [5, 1], [6, 1]];
  Q['linwave-drum'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [m, k] = r.pick(MODES3), asksC = r.chance(0.5);
        return {
          q: [`A circular drumhead vibrates in the mode ${tag(m, k)}, with shape $J_{${m}}(j_{${m}${k}}r/a)\\cos ${m}\\theta$. How many nodal ${asksC ? 'circles does it have inside the rim' : 'diameters does it have'}?`, `円形のドラムヘッドが形 $J_{${m}}(j_{${m}${k}}r/a)\\cos ${m}\\theta$ のモード ${tag(m, k)} で振動しています。${asksC ? '縁の内側に節円は何本ありますか' : '節直径は何本ありますか'}。`],
          a: { type: 'int', v: asksC ? k - 1 : m },
          hint: ['$\\cos m\\theta$ vanishes on $m$ diameters; $J_m(j_{mn}r/a)$ vanishes at the $n$ radii where $j_{mn}r/a$ is a zero of $J_m$.', '$\\cos m\\theta$ は $m$ 本の直径の上で 0 になり、$J_m(j_{mn}r/a)$ は $j_{mn}r/a$ が $J_m$ の零点となる $n$ 個の半径で 0 になります。'],
          sol: [[`$\\cos ${m}\\theta = 0$ on ${m} diameter${m === 1 ? '' : 's'}; $J_{${m}}(j_{${m}${k}}r/a) = 0$ at $r/a = j_{${m}i}/j_{${m}${k}}$ for $i = 1, \\dots, ${k}$, the last being the rim.`, `$\\cos ${m}\\theta = 0$ となるのは直径 ${m} 本の上で、$J_{${m}}(j_{${m}${k}}r/a) = 0$ となるのは $i = 1, \\dots, ${k}$ について $r/a = j_{${m}i}/j_{${m}${k}}$ で、最後のものが縁です。`], [`So ${asksC ? `$${k - 1}$ nodal circle${k === 2 ? '' : 's'} inside the rim` : `$${m}$ nodal diameter${m === 1 ? '' : 's'}`}. The labels $(m, n)$ count diameters and circles including the rim.`, `よって${asksC ? `縁の内側の節円は $${k - 1}$ 本` : `節直径は $${m}$ 本`}です。$(m, n)$ のラベルは、直径の数と縁を含めた円の数を数えています。`]],
          set: { mode: 1, m, n: k },
        };
      }
      if (form === 1) {
        const [m, k] = r.pick(MODES3), f01 = r.step(80, 260, 5), j = jz(m, k), f = (f01 * j) / J01();
        return {
          q: [`A drum's fundamental, the mode $(0,1)$, sounds at $${f01}$ Hz. At what frequency does the mode ${tag(m, k)} ring? Use $j_{01} = ${n(J01(), 4)}$ and $j_{${m}${k}} = ${n(j, 4)}$; in Hz.`, `太鼓の基本振動、モード $(0,1)$ は $${f01}$ Hz で鳴ります。モード ${tag(m, k)} は何 Hz で鳴りますか。$j_{01} = ${n(J01(), 4)}$、$j_{${m}${k}} = ${n(j, 4)}$ を使ってください。`],
          a: { type: 'num', v: f, rel: 0.003, unit: ['Hz', 'Hz'] },
          hint: ['Every mode has $f_{mn} = j_{mn}c/2\\pi a$; the drum constants cancel in a ratio.', 'すべてのモードで $f_{mn} = j_{mn}c/2\\pi a$ で、比をとると太鼓の定数は消えます。'],
          sol: [[`$f_{${m}${k}}/f_{01} = ${n(j, 4)}/${n(J01(), 4)} = ${n(j / J01(), 4)}$.`, `$f_{${m}${k}}/f_{01} = ${n(j, 4)}/${n(J01(), 4)} = ${n(j / J01(), 4)}$ です。`], [`$f_{${m}${k}} = ${n(j / J01(), 4)}\\times${f01} = ${n(f, 4)}$ Hz, which is not a whole multiple of the fundamental.`, `$f_{${m}${k}} = ${n(j / J01(), 4)}\\times${f01} = ${n(f, 4)}$ Hz で、基本振動の整数倍ではありません。`]],
          set: { mode: 1, m, n: k },
        };
      }
      const Tn = r.step(1000, 5000, 250), s = r.pick([0.2, 0.25, 0.3, 0.35, 0.4]), c = Math.sqrt(Tn / s);
      return {
        q: [`A drumhead has tension $${Tn}$ N/m and mass per area $${n(s)}$ kg/m². At what speed do transverse waves cross it? In m/s.`, `張力 $${Tn}$ N/m、面密度 $${n(s)}$ kg/m² のドラムヘッドがあります。横波は何 m/s で伝わりますか。`],
        a: { type: 'num', v: c, rel: 0.003, unit: ['m/s', 'm/s'] },
        hint: ['The membrane wave equation is $\\sigma u_{tt} = T\\nabla^2u$.', '膜の波動方程式は $\\sigma u_{tt} = T\\nabla^2u$ です。'],
        sol: [[`$c^2 = T/\\sigma = ${Tn}/${n(s)} = ${n(Tn / s, 5)}\\ \\mathrm{m^2/s^2}$.`, `$c^2 = T/\\sigma = ${Tn}/${n(s)} = ${n(Tn / s, 5)}\\ \\mathrm{m^2/s^2}$ です。`], [`$c = ${n(c, 4)}$ m/s; tension here is force per unit length of a cut across the head, which is why its unit is N/m.`, `$c = ${n(c, 4)}$ m/s です。ここでの張力はヘッドを横切る切り口の単位長さあたりの力なので、単位は N/m です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const d = r.pick([10, 12, 13, 14, 16]), a = (d * 0.0254) / 2, Tn = r.step(1500, 4000, 250), s = r.pick([0.2, 0.26, 0.3]), f = (J01() * Math.sqrt(Tn / s)) / (TAU * a);
        return {
          q: [`A ${d}-inch drumhead (radius $a = ${n(a, 4)}$ m) has tension $${Tn}$ N/m and mass per area $${n(s)}$ kg/m². Ignoring the air, what is its fundamental frequency? Use $j_{01} = 2.4048$; in Hz.`, `${d} インチのドラムヘッド（半径 $a = ${n(a, 4)}$ m）の張力は $${Tn}$ N/m、面密度は $${n(s)}$ kg/m² です。空気を無視すると、基本振動の周波数は何 Hz ですか。$j_{01} = 2.4048$ を使ってください。`],
          a: { type: 'num', v: f, rel: 0.004, unit: ['Hz', 'Hz'] },
          hint: ['$f_{01} = j_{01}c/2\\pi a$ with $c = \\sqrt{T/\\sigma}$.', '$f_{01} = j_{01}c/2\\pi a$、$c = \\sqrt{T/\\sigma}$ です。'],
          sol: [[`$c = \\sqrt{${Tn}/${n(s)}} = ${n(Math.sqrt(Tn / s), 4)}$ m/s.`, `$c = \\sqrt{${Tn}/${n(s)}} = ${n(Math.sqrt(Tn / s), 4)}$ m/s です。`], [`$f_{01} = 2.4048\\times${n(Math.sqrt(Tn / s), 4)}/(2\\pi\\times${n(a, 4)}) = ${n(f, 4)}$ Hz. A real drum sounds lower, because the head must also push the air.`, `$f_{01} = 2.4048\\times${n(Math.sqrt(Tn / s), 4)}/(2\\pi\\times${n(a, 4)}) = ${n(f, 4)}$ Hz です。実際の太鼓は、ヘッドが空気も押さなければならないので、これより低く鳴ります。`]],
        };
      }
      if (form === 1) {
        const Tn = r.step(1500, 3500, 250), semis = r.pick([1, 2, 3, 4, 5, 7, 12]), up = r.chance(0.6), ratio = 2 ** ((up ? 1 : -1) * semis / 12), T2 = Tn * ratio * ratio;
        return {
          q: [`A drummer wants to ${up ? 'raise' : 'lower'} the pitch of a drum by ${semis} semitone${semis === 1 ? '' : 's'} (a frequency ratio of $2^{${up ? '' : '-'}${semis}/12}$). The head is at $${Tn}$ N/m now. What tension is needed? In N/m.`, `ドラマーが太鼓の音程を ${semis} 半音${up ? '上げ' : '下げ'}たいと考えています（周波数の比は $2^{${up ? '' : '-'}${semis}/12}$）。いまのヘッドの張力は $${Tn}$ N/m です。必要な張力は何 N/m ですか。`],
          a: { type: 'num', v: T2, rel: 0.004, unit: ['N/m', 'N/m'] },
          hint: ['Every mode frequency is proportional to $\\sqrt T$.', 'すべてのモードの周波数は $\\sqrt T$ に比例します。'],
          sol: [[`$f \\propto \\sqrt T$, so $T_2/T_1 = (f_2/f_1)^2 = 2^{${up ? '' : '-'}${semis}/6} = ${n(ratio * ratio, 4)}$.`, `$f \\propto \\sqrt T$ なので $T_2/T_1 = (f_2/f_1)^2 = 2^{${up ? '' : '-'}${semis}/6} = ${n(ratio * ratio, 4)}$ です。`], [`$T_2 = ${n(T2, 5)}$ N/m. All the modes move together, so the drum keeps its character while its pitch changes.`, `$T_2 = ${n(T2, 5)}$ N/m です。すべてのモードがそろって動くので、音程が変わっても太鼓の音色は保たれます。`]],
        };
      }
      if (form === 2) {
        const target = r.pick([1.5, 2, 2.5, 3]), lad = ladder().filter((q) => q.j / J01() < 4.2 && !(q.m === 0 && q.k === 1));
        const best = lad.reduce((a, b) => (Math.abs(b.j / J01() - target) < Math.abs(a.j / J01() - target) ? b : a));
        const others = r.sample(lad.filter((q) => q !== best && Math.abs(q.j / J01() - target) < 1.3), 3);
        const opts = [best, ...others].map((q) => [`${tag(q.m, q.k)}, $f/f_{01} = ${n(q.j / J01(), 3)}$`, `${tag(q.m, q.k)}、$f/f_{01} = ${n(q.j / J01(), 3)}$`]);
        return {
          q: [`Which mode of a circular drumhead lies closest to ${target === 2 ? 'the second harmonic,' : ''} $${n(target)}f_{01}$?`, `円形のドラムヘッドのどのモードが${target === 2 ? '第 2 倍音' : ''} $${n(target)}f_{01}$ に最も近いですか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['Compare $j_{mn}/j_{01}$ with the target.', '$j_{mn}/j_{01}$ を目標の値と比べます。'],
          sol: [[`The ratios $j_{mn}/j_{01}$ are listed with the options; the nearest to $${n(target)}$ is ${tag(best.m, best.k)} at $${n(best.j / J01(), 3)}$.`, `比 $j_{mn}/j_{01}$ は選択肢に書いてあります。$${n(target)}$ に最も近いのは $${n(best.j / J01(), 3)}$ の ${tag(best.m, best.k)} です。`], ['None of them is a whole multiple: the overtones of a membrane are inharmonic, unlike those of a string.', 'どれも整数倍ではありません。膜の倍音は、弦とは違って非調和です。']],
          set: { mode: 1, m: best.m, n: best.k },
        };
      }
      const [m1, k1] = r.pick(MODES3), [m2, k2] = r.pick(MODES3.filter((q) => q[0] !== m1 || q[1] !== k1)), rr = jz(m1, k1) / jz(m2, k2);
      return {
        q: [`What is the ratio of the frequency of mode ${tag(m1, k1)} to that of mode ${tag(m2, k2)} on a circular drumhead? Use $j_{${m1}${k1}} = ${n(jz(m1, k1), 4)}$ and $j_{${m2}${k2}} = ${n(jz(m2, k2), 4)}$.`, `円形のドラムヘッドで、モード ${tag(m1, k1)} の周波数とモード ${tag(m2, k2)} の周波数の比はいくらですか。$j_{${m1}${k1}} = ${n(jz(m1, k1), 4)}$、$j_{${m2}${k2}} = ${n(jz(m2, k2), 4)}$ を使ってください。`],
        a: { type: 'num', v: rr, tol: 0.002 },
        hint: ['$f_{mn} \\propto j_{mn}$.', '$f_{mn} \\propto j_{mn}$ です。'],
        sol: [[`$f_{${m1}${k1}}/f_{${m2}${k2}} = j_{${m1}${k1}}/j_{${m2}${k2}} = ${n(jz(m1, k1), 4)}/${n(jz(m2, k2), 4)}$.`, `$f_{${m1}${k1}}/f_{${m2}${k2}} = j_{${m1}${k1}}/j_{${m2}${k2}} = ${n(jz(m1, k1), 4)}/${n(jz(m2, k2), 4)}$ です。`], [`$= ${n(rr, 4)}$, independent of the size, tension and material of the head.`, `$= ${n(rr, 4)}$ で、ヘッドの大きさ、張力、材質にはよりません。`]],
        set: { mode: 1, m: m1, n: k1 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const cs = [[0, 2, 1], [0, 3, 2], [0, 3, 1], [1, 2, 1], [2, 2, 1], [1, 3, 2]], [m, k, i] = r.pick(cs), rr = jz(m, i) / jz(m, k);
        return {
          q: [`Where should a drum be struck so that the mode ${tag(m, k)} is not excited at all, using its nodal circle ${k === 3 ? (i === 1 ? 'nearest the centre' : 'nearest the rim') : 'inside the rim'}? Give $r/a$. (Zeros: $j_{${m}${i}} = ${n(jz(m, i), 4)}$, $j_{${m}${k}} = ${n(jz(m, k), 4)}$.)`, `モード ${tag(m, k)} をまったく励起しないためには、その${k === 3 ? (i === 1 ? '中心に最も近い' : '縁に最も近い') : '縁の内側の'}節円を使って、太鼓のどこを打てばよいですか。$r/a$ で答えてください。（零点：$j_{${m}${i}} = ${n(jz(m, i), 4)}$、$j_{${m}${k}} = ${n(jz(m, k), 4)}$）`],
          a: { type: 'num', v: rr, tol: 0.002 },
          hint: ['A strike puts energy into a mode in proportion to the square of the mode shape at the strike point.', '打撃がモードに与えるエネルギーは、打点でのモードの形の 2 乗に比例します。'],
          sol: [[`The mode is $J_{${m}}(j_{${m}${k}}r/a)\\cos ${m}\\theta$, which vanishes where $j_{${m}${k}}r/a = j_{${m}${i}}$.`, `モードは $J_{${m}}(j_{${m}${k}}r/a)\\cos ${m}\\theta$ で、$j_{${m}${k}}r/a = j_{${m}${i}}$ となる所で 0 になります。`], [`$r/a = ${n(jz(m, i), 4)}/${n(jz(m, k), 4)} = ${n(rr, 4)}$. Struck anywhere on that circle the mode gets nothing, just as a string plucked at a node of a harmonic leaves that harmonic out.`, `$r/a = ${n(jz(m, i), 4)}/${n(jz(m, k), 4)} = ${n(rr, 4)}$ です。この円の上のどこを打ってもそのモードには何も入りません。倍音の節で弾いた弦がその倍音を欠くのと同じです。`]],
          set: { mode: 0, r0: Math.round(rr * 100) / 100 },
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3]), opts = [[`$(0,${k})$`, `$(0,${k})$`], ['$(1,1)$', '$(1,1)$'], ['$(2,1)$', '$(2,1)$'], [`$(1,${k})$`, `$(1,${k})$`]];
        return {
          q: ['A drum is struck exactly at the centre of its head. Which of these modes is excited?', '太鼓のヘッドのちょうど中心を打ちます。次のモードのうち励起されるのはどれですか。'],
          a: { type: 'choice', opts, v: 0 },
          hint: ['Which modes do not vanish at $r = 0$?', '$r = 0$ で 0 にならないモードはどれですか。'],
          sol: [['$J_m(0) = 0$ for every $m \\ge 1$, so each of those modes has a nodal point at the centre (where its nodal diameters cross).', 'すべての $m \\ge 1$ について $J_m(0) = 0$ なので、それらのモードはどれも中心（節直径の交点）が節になっています。'], [`Only the axisymmetric modes $(0,n)$, with $J_0(0) = 1$, can be excited, so of these only $(0,${k})$. That is why a drum struck dead centre sounds dull: its overtones are few and widely spaced.`, `$J_0(0) = 1$ である軸対称なモード $(0,n)$ だけが励起されるので、この中では $(0,${k})$ だけです。真ん中を打った太鼓の音が鈍いのはこのためで、倍音が少なく、間隔も広いのです。`]],
          set: { mode: 0, r0: 0 },
        };
      }
      if (form === 2) {
        const [m, k] = r.pick(MODES3), j = jz(m, k), a = r.pick([0.15, 0.1778, 0.2, 0.2286]), s = r.pick([0.2, 0.264, 0.3]), f = r.step(200, 700, 10), Tn = s * ((TAU * a * f) / j) ** 2;
        return {
          q: [`On a drumhead of radius $${a}$ m and mass per area $${s}$ kg/m², the mode ${tag(m, k)} is measured at $${f}$ Hz. Ignoring the air, what is the tension? Use $j_{${m}${k}} = ${n(j, 4)}$; in N/m.`, `半径 $${a}$ m、面密度 $${s}$ kg/m² のドラムヘッドで、モード ${tag(m, k)} が $${f}$ Hz と測られました。空気を無視すると張力は何 N/m ですか。$j_{${m}${k}} = ${n(j, 4)}$ を使ってください。`],
          a: { type: 'num', v: Tn, rel: 0.005, unit: ['N/m', 'N/m'] },
          hint: ['Invert $f = j\\sqrt{T/\\sigma}/2\\pi a$.', '$f = j\\sqrt{T/\\sigma}/2\\pi a$ を逆に解きます。'],
          sol: [[`$c = 2\\pi a f/j = 2\\pi\\times${a}\\times${f}/${n(j, 4)} = ${n((TAU * a * f) / j, 4)}$ m/s.`, `$c = 2\\pi a f/j = 2\\pi\\times${a}\\times${f}/${n(j, 4)} = ${n((TAU * a * f) / j, 4)}$ m/s です。`], [`$T = \\sigma c^2 = ${s}\\times${n(((TAU * a * f) / j) ** 2, 5)} = ${n(Tn, 5)}$ N/m. Any one mode tells you the tension, provided you know which mode it is.`, `$T = \\sigma c^2 = ${s}\\times${n(((TAU * a * f) / j) ** 2, 5)} = ${n(Tn, 5)}$ N/m です。どのモードかさえわかれば、1 つのモードから張力がわかります。`]],
          set: { mode: 1, m, n: k },
        };
      }
      const X = r.pick([2, 2.5, 3, 3.5, 4]), lim = X * J01(), cnt = ladder().filter((q) => q.j < lim).length;
      return {
        q: [`How many distinct mode frequencies does a circular drumhead have below $${n(X)}f_{01}$, counting the fundamental? (A mode with $m \\ge 1$ comes as a $\\cos m\\theta$ and $\\sin m\\theta$ pair with one frequency; count it once.)`, `円形のドラムヘッドには、基本振動を含めて $${n(X)}f_{01}$ より下に異なるモード周波数がいくつありますか。（$m \\ge 1$ のモードは同じ周波数の $\\cos m\\theta$ と $\\sin m\\theta$ の組になりますが、1 つと数えます。）`],
        a: { type: 'int', v: cnt },
        hint: [`List the zeros $j_{mn}$ below $${n(X)}\\times2.405 = ${n(lim, 4)}$ for $m = 0, 1, 2, \\dots$`, `$m = 0, 1, 2, \\dots$ について、$${n(X)}\\times2.405 = ${n(lim, 4)}$ より小さい零点 $j_{mn}$ を挙げます。`],
        sol: [[`The zeros below $${n(lim, 4)}$ are ${ladder().filter((q) => q.j < lim).map((q) => `$j_{${q.m}${q.k}} = ${n(q.j, 3)}$`).join(', ')}.`, `$${n(lim, 4)}$ より小さい零点は ${ladder().filter((q) => q.j < lim).map((q) => `$j_{${q.m}${q.k}} = ${n(q.j, 3)}$`).join('、')} です。`], [`That makes $${cnt}$ frequencies, crowding closer together as they rise, unlike the evenly spaced harmonics of a string.`, `よって $${cnt}$ 個です。弦の等間隔の倍音とは違い、高くなるほど密に詰まっていきます。`]],
      };
    },
  ];
})();
