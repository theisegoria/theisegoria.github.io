'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const G = 6.6743e-8, C = 2.99792458e10, HB = 1.054571817e-27, ME = 9.1093837e-28, MU = 1.66053907e-24, MSUN = 1.98841e33, KM = 1e5, YR = 3.15576e7;
  const RS1 = (2 * G * MSUN) / (C * C) / KM;   // Schwarzschild radius of the Sun, km
  const LAM = HB / (ME * C);                    // reduced Compton wavelength, cm
  const ML2 = 6.987;                            // Landau mass times mu_e^2

  /* ---------------- co-fermi-landau ---------------- */
  Q['co-fermi-landau'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.step(0.4, 1.3, 0.1), mue = r.pick([2, 2.15]), N = (m * MSUN) / (mue * MU);
        return {
          q: [`How many electrons does a white dwarf of $${n(m)}\\,M_\\odot$ with $\\mu_e = ${mue}$ contain? ($M_\\odot = 1.988\\times10^{33}$ g, $m_u = 1.661\\times10^{-24}$ g)`, `$\\mu_e = ${mue}$ で $${n(m)}\\,M_\\odot$ の白色矮星には電子がいくつありますか。（$M_\\odot = 1.988\\times10^{33}$ g、$m_u = 1.661\\times10^{-24}$ g）`],
          a: { type: 'num', v: N, rel: 0.01 },
          hint: ['Each electron comes with $\\mu_e$ nucleons, which carry the mass.', '電子 1 個には質量を担う核子が $\\mu_e$ 個ついてきます。'],
          sol: [[`$N = M/(\\mu_e m_u) = ${sig(m * MSUN)}/(${mue}\\times1.661\\times10^{-24})$.`, `$N = M/(\\mu_e m_u) = ${sig(m * MSUN)}/(${mue}\\times1.661\\times10^{-24})$ です。`], [`$N = ${sig(N)}$ electrons, each needing its own momentum state.`, `$N = ${sig(N)}$ 個で、それぞれが自分の運動量状態を必要とします。`]],
          set: { M: Math.min(2.2, m), mue: mue === 2 ? 0 : 1 },
        };
      }
      const mue = r.pick([1, 2, 2.15, 2.5]), ML = ML2 / (mue * mue);
      return {
        q: [`Landau's estimate gives $M_L = 6.99\\,M_\\odot/\\mu_e^2$. What is $M_L$ for $\\mu_e = ${mue}$, in solar masses?`, `ランダウの見積もりは $M_L = 6.99\\,M_\\odot/\\mu_e^2$ です。$\\mu_e = ${mue}$ のとき $M_L$ は太陽質量の何倍ですか。`],
        a: { type: 'num', v: ML, rel: 0.01 },
        hint: ['The mass scales as the inverse square of the mass per electron.', '質量は電子 1 個あたりの質量の 2 乗に反比例します。'],
        sol: [[`$M_L = 6.99/${mue}^2 = ${sig(ML)}\\,M_\\odot$.`, `$M_L = 6.99/${mue}^2 = ${sig(ML)}\\,M_\\odot$ です。`], [mue === 1 ? 'With one nucleon per electron the limit is four times that of carbon, but pure hydrogen ignites long before it can become degenerate.' : 'More nucleons per electron means more weight for the same electron pressure, so the limit falls.', mue === 1 ? '電子 1 個あたり核子 1 個なら限界は炭素の 4 倍ですが、純粋な水素は縮退するずっと前に燃え始めます。' : '電子 1 個あたりの核子が多いほど、同じ電子の圧力にかかる重さが増えるので、限界は下がります。']],
        set: mue === 2 ? { mue: 0 } : mue === 2.15 ? { mue: 1 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.step(0.3, 1.5, 0.1), lx = r.step(-0.3, 0.8, 0.01), x = 10 ** lx, N = (m * MSUN) / (2 * MU), R = (LAM * Math.cbrt((9 * PI * N) / 4)) / x / KM;
        return {
          q: [`A star of $${n(m)}\\,M_\\odot$ ($\\mu_e = 2$) is compressed until $x = p_F/m_ec = ${n(x, 3)}$. What is its radius in km? ($\\hbar/m_ec = 3.862\\times10^{-11}$ cm)`, `$${n(m)}\\,M_\\odot$（$\\mu_e = 2$）の星を $x = p_F/m_ec = ${n(x, 3)}$ まで圧縮します。半径は何 km ですか。（$\\hbar/m_ec = 3.862\\times10^{-11}$ cm）`],
          a: { type: 'num', v: R, rel: 0.01, unit: ['km', 'km'] },
          hint: ['Use $R = (\\hbar/m_ecx)(9\\pi N/4)^{1/3}$ with $N = M/2m_u$.', '$N = M/2m_u$ として $R = (\\hbar/m_ecx)(9\\pi N/4)^{1/3}$ を使います。'],
          sol: [[`$N = ${sig(N)}$, so $(9\\pi N/4)^{1/3} = ${sig(Math.cbrt((9 * PI * N) / 4))}$.`, `$N = ${sig(N)}$ なので $(9\\pi N/4)^{1/3} = ${sig(Math.cbrt((9 * PI * N) / 4))}$ です。`], [`$R = 3.862\\times10^{-11}\\times${sig(Math.cbrt((9 * PI * N) / 4))}/${n(x, 3)}$ cm $= ${sig(R)}$ km.`, `$R = 3.862\\times10^{-11}\\times${sig(Math.cbrt((9 * PI * N) / 4))}/${n(x, 3)}$ cm $= ${sig(R)}$ km です。`], ['A larger Fermi momentum means a smaller star: $R$ falls as $1/x$.', 'フェルミ運動量が大きいほど星は小さく、$R$ は $1/x$ で小さくなります。']],
          set: { M: m, lx, mue: 0 },
        };
      }
      if (form === 1) {
        const lx = r.step(-0.5, 1.2, 0.01), x = 10 ** lx, v = x / Math.sqrt(1 + x * x);
        return {
          q: [`The Fermi momentum is $x = p_F/m_ec = ${n(x, 3)}$. How fast do the fastest electrons move, as a fraction of $c$? (3 decimals)`, `フェルミ運動量が $x = p_F/m_ec = ${n(x, 3)}$ です。最も速い電子の速さは $c$ の何倍ですか。（小数第 3 位まで）`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['For a relativistic particle $v/c = p/\\sqrt{p^2 + m^2c^2}$.', '相対論的な粒子では $v/c = p/\\sqrt{p^2 + m^2c^2}$ です。'],
          sol: [[`$v/c = x/\\sqrt{1 + x^2} = ${n(x, 3)}/${n(Math.sqrt(1 + x * x), 4)}$.`, `$v/c = x/\\sqrt{1 + x^2} = ${n(x, 3)}/${n(Math.sqrt(1 + x * x), 4)}$ です。`], [`$v/c = ${n(v, 3)}$: ${x > 1 ? 'past $x = 1$ the electrons are relativistic and the pressure softens' : 'below $x = 1$ the electrons are still slow'}.`, `$v/c = ${n(v, 3)}$ です。${x > 1 ? '$x = 1$ を超えると電子は相対論的になり、圧力が弱まります' : '$x = 1$ より下では電子はまだ遅いです'}。`]],
          set: { lx },
        };
      }
      const x = r.step(0.05, 0.3, 0.01), e = 0.3 * x * x * 511;
      return {
        q: [`For slow electrons the mean kinetic energy of a Fermi sphere is $\\tfrac{3}{10}x^2 m_ec^2$. What is it in keV for $x = ${n(x)}$? ($m_ec^2 = 511$ keV)`, `遅い電子では、フェルミ球の平均運動エネルギーは $\\tfrac{3}{10}x^2 m_ec^2$ です。$x = ${n(x)}$ のとき何 keV ですか。（$m_ec^2 = 511$ keV）`],
        a: { type: 'num', v: e, rel: 0.01, unit: ['keV', 'keV'] },
        hint: ['It is $\\tfrac35$ of the Fermi energy $p_F^2/2m_e$.', 'フェルミエネルギー $p_F^2/2m_e$ の $\\tfrac35$ です。'],
        sol: [[`$\\tfrac{3}{10}\\times${n(x)}^2\\times511 = ${sig(e)}$ keV.`, `$\\tfrac{3}{10}\\times${n(x)}^2\\times511 = ${sig(e)}$ keV です。`], ['This energy is set by density alone, not temperature: it is why a cold star can still push back.', 'このエネルギーは温度ではなく密度だけで決まります。冷えた星が押し返せるのはこのためです。']],
        set: { lx: Math.round(Math.log10(x) * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: ['In the non-relativistic limit $\\langle\\varepsilon\\rangle = \\tfrac{3}{10}x^2$ and the energy per electron is $\\tfrac{3}{10}x^2 - gx$ with $g = \\tfrac34 m^{2/3}$, $m = M/M_L$. Find the equilibrium $x$ as a function of $m$.', '非相対論的な極限では $\\langle\\varepsilon\\rangle = \\tfrac{3}{10}x^2$ で、電子 1 個あたりのエネルギーは $\\tfrac{3}{10}x^2 - gx$、$g = \\tfrac34 m^{2/3}$、$m = M/M_L$ です。平衡の $x$ を $m$ の関数として求めてください。'],
          a: { type: 'expr', v: '1.25*m^(2/3)', vars: ['m'], dom: { m: [0.02, 0.4] }, lhs: ['$x =$', '$x =$'] },
          hint: ['Set the derivative with respect to $x$ to zero.', '$x$ についての微分を 0 とおきます。'],
          sol: [['$\\tfrac35 x - g = 0$ gives $x = \\tfrac53 g$.', '$\\tfrac35 x - g = 0$ から $x = \\tfrac53 g$ です。'], ['$x = \\tfrac53\\cdot\\tfrac34 m^{2/3} = \\tfrac54 m^{2/3}$.', '$x = \\tfrac53\\cdot\\tfrac34 m^{2/3} = \\tfrac54 m^{2/3}$ です。'], ['Since $R \\propto N^{1/3}/x \\propto m^{1/3}/m^{2/3}$, this is $R \\propto M^{-1/3}$: heavier white dwarfs are smaller.', '$R \\propto N^{1/3}/x \\propto m^{1/3}/m^{2/3}$ なので $R \\propto M^{-1/3}$ となり、重い白色矮星ほど小さくなります。']],
        };
      }
      if (form === 1) {
        const m1 = r.step(0.02, 0.1, 0.01), k = r.pick([2, 3, 4, 5]), m2 = Math.round(m1 * k * 100) / 100, ratio = Math.cbrt(m1 / m2);
        return {
          q: [`Two light white dwarfs (slow electrons) have masses $${n(m1)}$ and $${n(m2)}\\,M_\\odot$. What is $R_2/R_1$? (3 decimals)`, `電子が遅い軽い白色矮星が二つあり、質量は $${n(m1)}$ と $${n(m2)}\\,M_\\odot$ です。$R_2/R_1$ はいくらですか。（小数第 3 位まで）`],
          a: { type: 'num', v: ratio, tol: 0.0015 },
          hint: ['In the non-relativistic limit $R \\propto M^{-1/3}$.', '非相対論的な極限では $R \\propto M^{-1/3}$ です。'],
          sol: [[`$R_2/R_1 = (M_1/M_2)^{1/3} = (${n(m1)}/${n(m2)})^{1/3}$.`, `$R_2/R_1 = (M_1/M_2)^{1/3} = (${n(m1)}/${n(m2)})^{1/3}$ です。`], [`$R_2/R_1 = ${n(ratio, 3)}$: the heavier star is the smaller one.`, `$R_2/R_1 = ${n(ratio, 3)}$ で、重い方の星が小さくなります。`]],
        };
      }
      const m = r.pick([r.step(1.2, 1.7, 0.05), r.step(1.8, 2.2, 0.05)]), g = 0.75 * Math.pow(m / 1.747, 2 / 3), stable = g < 0.75;
      return {
        q: [`With ultra-relativistic electrons the energy per electron is $(\\tfrac34 - g)x\\,m_ec^2$, where $g = \\tfrac34(M/M_L)^{2/3}$ and $M_L = 1.75\\,M_\\odot$. For $M = ${n(m)}\\,M_\\odot$, what happens as the star is squeezed to large $x$?`, `超相対論的な電子では、電子 1 個あたりのエネルギーは $(\\tfrac34 - g)x\\,m_ec^2$ で、$g = \\tfrac34(M/M_L)^{2/3}$、$M_L = 1.75\\,M_\\odot$ です。$M = ${n(m)}\\,M_\\odot$ の星を大きな $x$ まで押し縮めると何が起こりますか。`],
        a: { type: 'choice', opts: [['The energy rises, so the star bounces back to an equilibrium', 'エネルギーが上がるので、星は平衡まで押し戻されます'], ['The energy falls without limit, so the star collapses', 'エネルギーが際限なく下がるので、星は崩壊します']], v: stable ? 0 : 1, fixed: true },
        hint: ['Compare $g$ with $\\tfrac34$.', '$g$ と $\\tfrac34$ を比べます。'],
        sol: [[`$g = \\tfrac34(${n(m)}/1.75)^{2/3} = ${n(g, 3)}$.`, `$g = \\tfrac34(${n(m)}/1.75)^{2/3} = ${n(g, 3)}$ です。`], [stable ? `$g < \\tfrac34$, so the coefficient of $x$ is positive and compression costs energy: an equilibrium exists.` : `$g > \\tfrac34$, so the coefficient of $x$ is negative and shrinking releases energy forever: the star collapses.`, stable ? '$g < \\tfrac34$ なので $x$ の係数は正で、圧縮にはエネルギーが要り、平衡が存在します。' : '$g > \\tfrac34$ なので $x$ の係数は負で、縮むほどエネルギーが放出され続け、星は崩壊します。']],
        set: { M: m, lx: 1.2, mue: 0 },
      };
    },
  ];

  /* ---------------- co-tov ---------------- */
  Q['co-tov'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.step(0.6, 2.4, 0.1), rs = RS1 * m;
        return {
          q: [`What is the Schwarzschild radius $2GM/c^2$ of a $${n(m)}\\,M_\\odot$ neutron star, in km? (the Sun's is $2.953$ km)`, `$${n(m)}\\,M_\\odot$ の中性子星のシュワルツシルト半径 $2GM/c^2$ は何 km ですか。（太陽は $2.953$ km）`],
          a: { type: 'num', v: rs, rel: 0.005, unit: ['km', 'km'] },
          hint: ['It is proportional to the mass.', '質量に比例します。'],
          sol: [[`$2GM/c^2 = 2.953\\times${n(m)} = ${sig(rs)}$ km.`, `$2GM/c^2 = 2.953\\times${n(m)} = ${sig(rs)}$ km です。`], ['A neutron star is only two to three times larger than the black hole of the same mass.', '中性子星は、同じ質量のブラックホールの 2 倍から 3 倍の大きさしかありません。']],
        };
      }
      const m = r.step(1.0, 2.2, 0.1), R = r.step(10, 14, 0.5), cmp = (RS1 / 2) * m / R;
      return {
        q: [`What is the compactness $GM/Rc^2$ of a neutron star with $M = ${n(m)}\\,M_\\odot$ and $R = ${n(R)}$ km? ($GM_\\odot/c^2 = 1.477$ km, 3 decimals)`, `$M = ${n(m)}\\,M_\\odot$、$R = ${n(R)}$ km の中性子星のコンパクトさ $GM/Rc^2$ はいくらですか。（$GM_\\odot/c^2 = 1.477$ km、小数第 3 位まで）`],
        a: { type: 'num', v: cmp, tol: 0.0015 },
        hint: ['Divide the mass in length units by the radius.', '長さの単位で表した質量を半径で割ります。'],
        sol: [[`$GM/c^2 = 1.477\\times${n(m)} = ${n(1.4766 * m, 3)}$ km.`, `$GM/c^2 = 1.477\\times${n(m)} = ${n(1.4766 * m, 3)}$ km です。`], [`$GM/Rc^2 = ${n(1.4766 * m, 3)}/${n(R)} = ${n(cmp, 3)}$, a hundred thousand times the Sun's.`, `$GM/Rc^2 = ${n(1.4766 * m, 3)}/${n(R)} = ${n(cmp, 3)}$ で、太陽の 10 万倍です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), m = r.step(1.0, 2.2, 0.1), R = r.step(10, 14, 0.5), cmp = (RS1 / 2) * m / R;
      if (form === 0) {
        const z = 1 / Math.sqrt(1 - 2 * cmp) - 1;
        return {
          q: [`Light leaves the surface of a $${n(m)}\\,M_\\odot$, $${n(R)}$ km neutron star. What is its gravitational redshift $z$? ($GM_\\odot/c^2 = 1.477$ km, 3 decimals)`, `$${n(m)}\\,M_\\odot$、半径 $${n(R)}$ km の中性子星の表面から光が出ます。重力赤方偏移 $z$ はいくらですか。（$GM_\\odot/c^2 = 1.477$ km、小数第 3 位まで）`],
          a: { type: 'num', v: z, tol: 0.0015 },
          hint: ['$1 + z = (1 - 2GM/Rc^2)^{-1/2}$.', '$1 + z = (1 - 2GM/Rc^2)^{-1/2}$ です。'],
          sol: [[`$2GM/Rc^2 = 2\\times1.477\\times${n(m)}/${n(R)} = ${n(2 * cmp, 4)}$.`, `$2GM/Rc^2 = 2\\times1.477\\times${n(m)}/${n(R)} = ${n(2 * cmp, 4)}$ です。`], [`$1 + z = (1 - ${n(2 * cmp, 4)})^{-1/2} = ${n(1 + z, 4)}$, so $z = ${n(z, 3)}$.`, `$1 + z = (1 - ${n(2 * cmp, 4)})^{-1/2} = ${n(1 + z, 4)}$ なので $z = ${n(z, 3)}$ です。`], ['Spectral lines from the surface arrive shifted by this factor, which measures $M/R$ directly.', '表面からのスペクトル線はこの割合だけずれて届き、$M/R$ を直接測ります。']],
        };
      }
      const v = Math.sqrt(2 * cmp);
      return {
        q: [`What is the escape speed from the surface of a $${n(m)}\\,M_\\odot$, $${n(R)}$ km neutron star, as a fraction of $c$? (3 decimals)`, `$${n(m)}\\,M_\\odot$、半径 $${n(R)}$ km の中性子星の表面からの脱出速度は $c$ の何倍ですか。（小数第 3 位まで）`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['$v_{\\rm esc}/c = \\sqrt{2GM/Rc^2}$, which holds in the Schwarzschild geometry for a static observer.', '$v_{\\rm esc}/c = \\sqrt{2GM/Rc^2}$ で、シュワルツシルト時空の静止した観測者にも成り立ちます。'],
        sol: [[`$2GM/Rc^2 = ${n(2 * cmp, 4)}$.`, `$2GM/Rc^2 = ${n(2 * cmp, 4)}$ です。`], [`$v_{\\rm esc} = \\sqrt{${n(2 * cmp, 4)}}\\,c = ${n(v, 3)}\\,c$: more than half the speed of light.`, `$v_{\\rm esc} = \\sqrt{${n(2 * cmp, 4)}}\\,c = ${n(v, 3)}\\,c$ で、光速の半分を超えます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R = r.step(8, 14, 0.5), mmax = ((4 / 9) * R) / (RS1 / 2);
        return {
          q: [`Buchdahl's theorem says no static star can have $GM/Rc^2 > \\tfrac49$. What is the largest mass, in $M_\\odot$, that a star of radius $${n(R)}$ km could have? ($GM_\\odot/c^2 = 1.477$ km)`, `ブーフダールの定理によれば、静的な星は $GM/Rc^2 > \\tfrac49$ をとれません。半径 $${n(R)}$ km の星がもちうる最大の質量は何 $M_\\odot$ ですか。（$GM_\\odot/c^2 = 1.477$ km）`],
          a: { type: 'num', v: mmax, rel: 0.005 },
          hint: ['Solve $GM/c^2 = \\tfrac49 R$ for $M$.', '$GM/c^2 = \\tfrac49 R$ を $M$ について解きます。'],
          sol: [[`$GM/c^2 = \\tfrac49\\times${n(R)} = ${n((4 / 9) * R, 3)}$ km.`, `$GM/c^2 = \\tfrac49\\times${n(R)} = ${n((4 / 9) * R, 3)}$ km です。`], [`$M = ${n((4 / 9) * R, 3)}/1.477 = ${sig(mmax)}\\,M_\\odot$.`, `$M = ${n((4 / 9) * R, 3)}/1.477 = ${sig(mmax)}\\,M_\\odot$ です。`], ['This bound holds for any matter; real equations of state stop well below it, at the turnover of the TOV curve.', 'この上限はどんな物質にも成り立ちます。実際の状態方程式はそれよりかなり下、TOV 曲線の折り返しで止まります。']],
        };
      }
      const z = r.step(0.15, 0.45, 0.01), m = r.pick([1.2, 1.4, 1.6, 2.0]), R = (2 * 1.4766 * m) / (1 - 1 / (1 + z) ** 2);
      return {
        q: [`A $${n(m)}\\,M_\\odot$ neutron star shows surface lines redshifted by $z = ${n(z)}$. What is its radius in km? ($GM_\\odot/c^2 = 1.477$ km)`, `$${n(m)}\\,M_\\odot$ の中性子星の表面のスペクトル線が $z = ${n(z)}$ だけ赤方偏移しています。半径は何 km ですか。（$GM_\\odot/c^2 = 1.477$ km）`],
        a: { type: 'num', v: R, rel: 0.005, unit: ['km', 'km'] },
        hint: ['Invert $(1 + z)^{-2} = 1 - 2GM/Rc^2$.', '$(1 + z)^{-2} = 1 - 2GM/Rc^2$ を逆に解きます。'],
        sol: [[`$2GM/Rc^2 = 1 - ${n(1 + z)}^{-2} = ${n(1 - 1 / (1 + z) ** 2, 4)}$.`, `$2GM/Rc^2 = 1 - ${n(1 + z)}^{-2} = ${n(1 - 1 / (1 + z) ** 2, 4)}$ です。`], [`$R = 2\\times1.477\\times${n(m)}/${n(1 - 1 / (1 + z) ** 2, 4)} = ${sig(R)}$ km.`, `$R = 2\\times1.477\\times${n(m)}/${n(1 - 1 / (1 + z) ** 2, 4)} = ${sig(R)}$ km です。`], ['Redshift plus a mass from orbital timing pins the radius, which constrains the equation of state.', '赤方偏移と軌道の測定から得た質量を組み合わせると半径が決まり、状態方程式に制約がかかります。']],
      };
    },
  ];

  /* ---------------- co-pulsar ---------------- */
  const pulsar = (r) => { const lp = r.step(-2.4, 0.6, 0.01), lpd = r.step(-19, -12, 0.01); return { lp, lpd, P: 10 ** lp, Pd: 10 ** lpd }; };
  Q['co-pulsar'] = [
    (r) => {
      const form = r.int(0, 1), s = pulsar(r);
      if (form === 0) {
        const tau = s.P / (2 * s.Pd) / YR;
        return {
          q: [`A pulsar has $P = ${sig(s.P)}$ s and $\\dot P = ${sig(s.Pd)}$. What is its characteristic age $\\tau = P/2\\dot P$ in years? (1 yr $= 3.156\\times10^7$ s)`, `パルサーの $P = ${sig(s.P)}$ s、$\\dot P = ${sig(s.Pd)}$ です。特性年齢 $\\tau = P/2\\dot P$ は何年ですか。（1 年 $= 3.156\\times10^7$ s）`],
          a: { type: 'num', v: tau, rel: 0.01, unit: ['yr', '年'] },
          hint: ['Divide the period by twice the spin-down rate, then convert seconds to years.', '周期を周期の増加率の 2 倍で割り、秒を年に直します。'],
          sol: [[`$\\tau = ${sig(s.P)}/(2\\times${sig(s.Pd)})$ s $= ${sig(s.P / (2 * s.Pd))}$ s.`, `$\\tau = ${sig(s.P)}/(2\\times${sig(s.Pd)})$ s $= ${sig(s.P / (2 * s.Pd))}$ s です。`], [`$\\tau = ${sig(tau)}$ yr, the age if the star was born spinning much faster.`, `$\\tau = ${sig(tau)}$ 年で、星がずっと速く回って生まれたとした場合の年齢です。`]],
          set: { lp: s.lp, lpd: s.lpd },
        };
      }
      const RL = (C * s.P) / (2 * PI) / KM;
      return {
        q: [`Where is the light cylinder of a pulsar with $P = ${sig(s.P)}$ s, in km?`, `$P = ${sig(s.P)}$ s のパルサーの光円柱は何 km のところにありますか。`],
        a: { type: 'num', v: RL, rel: 0.005, unit: ['km', 'km'] },
        hint: ['Corotation reaches $c$ at $R_{LC} = cP/2\\pi$.', '共回転の速さは $R_{LC} = cP/2\\pi$ で $c$ に達します。'],
        sol: [[`$R_{LC} = 2.998\\times10^5\\ \\mathrm{km/s}\\times${sig(s.P)}\\ \\mathrm s/2\\pi$.`, `$R_{LC} = 2.998\\times10^5\\ \\mathrm{km/s}\\times${sig(s.P)}\\ \\mathrm s/2\\pi$ です。`], [`$R_{LC} = ${sig(RL)}$ km: field lines that reach farther cannot corotate and stay open.`, `$R_{LC} = ${sig(RL)}$ km です。これより遠くに届く磁力線は共回転できず、開いたままになります。`]],
        set: { lp: s.lp },
      };
    },
    (r) => {
      const form = r.int(0, 2), s = pulsar(r);
      if (form === 0) {
        const B = 3.2e19 * Math.sqrt(s.P * s.Pd);
        return {
          q: [`Estimate the surface magnetic field, in gauss, of a pulsar with $P = ${sig(s.P)}$ s and $\\dot P = ${sig(s.Pd)}$.`, `$P = ${sig(s.P)}$ s、$\\dot P = ${sig(s.Pd)}$ のパルサーの表面磁場をガウスで見積もってください。`],
          a: { type: 'num', v: B, rel: 0.01, unit: ['G', 'G'] },
          hint: ['$B = 3.2\\times10^{19}\\sqrt{P\\dot P}$ G.', '$B = 3.2\\times10^{19}\\sqrt{P\\dot P}$ G です。'],
          sol: [[`$P\\dot P = ${sig(s.P * s.Pd)}$, so $\\sqrt{P\\dot P} = ${sig(Math.sqrt(s.P * s.Pd))}$.`, `$P\\dot P = ${sig(s.P * s.Pd)}$ なので $\\sqrt{P\\dot P} = ${sig(Math.sqrt(s.P * s.Pd))}$ です。`], [`$B = ${sig(B)}$ G, ${B > 1e14 ? 'a magnetar' : B > 1e11 ? 'a normal young or middle-aged pulsar' : 'a weak field typical of recycled pulsars'}.`, `$B = ${sig(B)}$ G で、${B > 1e14 ? 'マグネターです' : B > 1e11 ? 'ふつうの若いか中年のパルサーです' : '再加速されたパルサーに典型的な弱い磁場です'}。`]],
          set: { lp: s.lp, lpd: s.lpd },
        };
      }
      if (form === 1) {
        const E = (4 * PI * PI * 1e45 * s.Pd) / s.P ** 3;
        return {
          q: [`How much rotational energy per second does a pulsar with $P = ${sig(s.P)}$ s, $\\dot P = ${sig(s.Pd)}$ and $I = 10^{45}\\ \\mathrm{g\\,cm^2}$ lose, in erg/s?`, `$P = ${sig(s.P)}$ s、$\\dot P = ${sig(s.Pd)}$、$I = 10^{45}\\ \\mathrm{g\\,cm^2}$ のパルサーは、毎秒どれだけの回転エネルギーを失いますか（erg/s）。`],
          a: { type: 'num', v: E, rel: 0.01, unit: ['erg/s', 'erg/s'] },
          hint: ['$\\dot E = -\\frac{d}{dt}\\tfrac12 I\\Omega^2 = 4\\pi^2 I\\dot P/P^3$.', '$\\dot E = -\\frac{d}{dt}\\tfrac12 I\\Omega^2 = 4\\pi^2 I\\dot P/P^3$ です。'],
          sol: [[`$\\dot E = 4\\pi^2\\times10^{45}\\times${sig(s.Pd)}/${sig(s.P)}^3$.`, `$\\dot E = 4\\pi^2\\times10^{45}\\times${sig(s.Pd)}/${sig(s.P)}^3$ です。`], [`$\\dot E = ${sig(E)}$ erg/s, compared with $3.8\\times10^{33}$ erg/s for the Sun.`, `$\\dot E = ${sig(E)}$ erg/s で、太陽の $3.8\\times10^{33}$ erg/s と比べられます。`]],
          set: { lp: s.lp, lpd: s.lpd },
        };
      }
      const P = 10 ** s.lp, rho = 1.5 * Math.sqrt(Math.min(3e7, 0.2 * (C * P) / (2 * PI)) / ((C * P) / (2 * PI)));
      return {
        q: [`With emission at $r_{\\rm em} = 300$ km, the beam half-angle is $\\rho = 1.5\\sqrt{r_{\\rm em}/R_{LC}}$. What is $\\rho$ in degrees for $P = ${sig(P)}$ s?`, `放射の高さを $r_{\\rm em} = 300$ km とすると、ビームの半開き角は $\\rho = 1.5\\sqrt{r_{\\rm em}/R_{LC}}$ です。$P = ${sig(P)}$ s のとき $\\rho$ は何度ですか。`],
        a: { type: 'num', v: rho / DEG, rel: 0.01, unit: ['°', '°'] },
        hint: ['First find $R_{LC} = cP/2\\pi$; if 300 km is beyond a fifth of it, use a fifth instead.', 'まず $R_{LC} = cP/2\\pi$ を求めます。300 km がその 5 分の 1 より遠ければ、5 分の 1 を使います。'],
        sol: [[`$R_{LC} = ${sig((C * P) / (2 * PI) / KM)}$ km, so $r_{\\rm em} = ${sig(Math.min(3e7, 0.2 * (C * P) / (2 * PI)) / KM)}$ km.`, `$R_{LC} = ${sig((C * P) / (2 * PI) / KM)}$ km なので $r_{\\rm em} = ${sig(Math.min(3e7, 0.2 * (C * P) / (2 * PI)) / KM)}$ km です。`], [`$\\rho = ${n(rho, 4)}$ rad $= ${sig(rho / DEG)}^\\circ$: slow pulsars have narrow beams.`, `$\\rho = ${n(rho, 4)}$ rad $= ${sig(rho / DEG)}^\\circ$ で、遅いパルサーほどビームは細くなります。`]],
        set: { lp: s.lp },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const al = r.int(20, 70), ze = al + r.pick([-1, 1]) * r.int(3, 12), rho = r.int(14, 25), q = (Math.cos(rho * DEG) - Math.cos(al * DEG) * Math.cos(ze * DEG)) / (Math.sin(al * DEG) * Math.sin(ze * DEG)), W = (2 * Math.acos(q)) / DEG;
        return {
          q: [`A pulsar has $\\alpha = ${al}^\\circ$, the Earth lies at $\\zeta = ${ze}^\\circ$ and the beam half-angle is $\\rho = ${rho}^\\circ$. How wide is the pulse $W$, in degrees of rotation?`, `パルサーが $\\alpha = ${al}^\\circ$、地球が $\\zeta = ${ze}^\\circ$ の方向にあり、ビームの半開き角が $\\rho = ${rho}^\\circ$ です。パルス幅 $W$ は自転の何度分ですか。`],
          a: { type: 'num', v: W, rel: 0.01, unit: ['°', '°'] },
          hint: ['The pulse edge is where $\\psi = \\rho$: $\\cos\\rho = \\cos\\alpha\\cos\\zeta + \\sin\\alpha\\sin\\zeta\\cos\\tfrac W2$.', 'パルスの縁は $\\psi = \\rho$ のところで、$\\cos\\rho = \\cos\\alpha\\cos\\zeta + \\sin\\alpha\\sin\\zeta\\cos\\tfrac W2$ です。'],
          sol: [[`$\\cos\\tfrac W2 = (${n(Math.cos(rho * DEG), 4)} - ${n(Math.cos(al * DEG) * Math.cos(ze * DEG), 4)})/${n(Math.sin(al * DEG) * Math.sin(ze * DEG), 4)} = ${n(q, 4)}$.`, `$\\cos\\tfrac W2 = (${n(Math.cos(rho * DEG), 4)} - ${n(Math.cos(al * DEG) * Math.cos(ze * DEG), 4)})/${n(Math.sin(al * DEG) * Math.sin(ze * DEG), 4)} = ${n(q, 4)}$ です。`], [`$W = 2\\arccos(${n(q, 4)}) = ${sig(W)}^\\circ$, so the duty cycle is ${n(W / 3.6, 3)} percent.`, `$W = 2\\arccos(${n(q, 4)}) = ${sig(W)}^\\circ$ なので、デューティ比は ${n(W / 3.6, 3)} パーセントです。`]],
          set: { alpha: al, zeta: ze },
        };
      }
      if (form === 1) {
        const al = r.int(10, 80), d = r.int(5, 40), ze = Math.min(180, al + d), rho = r.int(8, 30), seen = d <= rho;
        return {
          q: [`A pulsar with $\\alpha = ${al}^\\circ$ and beam half-angle $\\rho = ${rho}^\\circ$ is viewed from $\\zeta = ${ze}^\\circ$. Does the near pole's beam ever reach the Earth?`, `$\\alpha = ${al}^\\circ$、ビームの半開き角 $\\rho = ${rho}^\\circ$ のパルサーを $\\zeta = ${ze}^\\circ$ から見ます。近い方の極のビームは地球に届きますか。`],
          a: { type: 'choice', opts: [['Yes: pulses are seen', 'はい：パルスが見えます'], ['No: the beam always misses', 'いいえ：ビームはいつも外れます']], v: seen ? 0 : 1, fixed: true },
          hint: ['The closest approach of the pole to the line of sight is $|\\alpha - \\zeta|$, at $\\phi = 0$.', '磁極が視線に最も近づくのは $\\phi = 0$ のときで、角度は $|\\alpha - \\zeta|$ です。'],
          sol: [[`At $\\phi = 0$, $\\psi = |\\alpha - \\zeta| = ${d}^\\circ$.`, `$\\phi = 0$ で $\\psi = |\\alpha - \\zeta| = ${d}^\\circ$ です。`], [seen ? `$${d}^\\circ \\le ${rho}^\\circ$, so the beam sweeps across the Earth once a turn.` : `$${d}^\\circ > ${rho}^\\circ$, so the beam passes by without touching us and this pulsar is invisible here.`, seen ? `$${d}^\\circ \\le ${rho}^\\circ$ なので、ビームは 1 回転に 1 度地球を横切ります。` : `$${d}^\\circ > ${rho}^\\circ$ なので、ビームは私たちに触れずに通り過ぎ、このパルサーはここからは見えません。`]],
          set: { alpha: al, zeta: ze },
        };
      }
      const B = 10 ** r.int(10, 13) * r.pick([1, 2, 3, 5]), lp = r.step(-1.5, 0.5, 0.01), P = 10 ** lp, Pd = (B / 3.2e19) ** 2 / P;
      return {
        q: [`A pulsar with $P = ${sig(P)}$ s has a surface field of $${sig(B)}$ G. What spin-down rate $\\dot P$ should it show?`, `$P = ${sig(P)}$ s のパルサーの表面磁場が $${sig(B)}$ G です。周期の増加率 $\\dot P$ はいくらになるはずですか。`],
        a: { type: 'num', v: Pd, rel: 0.01 },
        hint: ['Invert $B = 3.2\\times10^{19}\\sqrt{P\\dot P}$.', '$B = 3.2\\times10^{19}\\sqrt{P\\dot P}$ を逆に解きます。'],
        sol: [[`$P\\dot P = (B/3.2\\times10^{19})^2 = ${sig((B / 3.2e19) ** 2)}$.`, `$P\\dot P = (B/3.2\\times10^{19})^2 = ${sig((B / 3.2e19) ** 2)}$ です。`], [`$\\dot P = ${sig((B / 3.2e19) ** 2)}/${sig(P)} = ${sig(Pd)}$: on the diagram the pulsar sits on the line of constant $B$, which slopes down to the right.`, `$\\dot P = ${sig((B / 3.2e19) ** 2)}/${sig(P)} = ${sig(Pd)}$ です。図ではパルサーは右下がりの $B$ 一定の線上にあります。`]],
        set: Math.log10(Pd) >= -21 && Math.log10(Pd) <= -11 ? { lp, lpd: Math.round(Math.log10(Pd) * 100) / 100 } : { lp },
      };
    },
  ];
})();
