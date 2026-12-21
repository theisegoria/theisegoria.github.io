'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, GK = 4.30091e-6, KPC_KMS_MYR = 977.8, AS = (180 * 3600) / PI, RS_PC = (2 * 1.476625) / 3.085678e13;

  /* ---------------- gd-rotation ---------------- */
  Q['gd-rotation'] = [
    (r) => {
      const form = r.int(0, 1), v = r.step(150, 300, 10), rr = r.int(5, 40);
      if (form === 0) {
        const M = (v * v * rr) / GK;
        return {
          q: [`Stars at $r = ${rr}$ kpc orbit at $v = ${v}$ km/s. What mass lies inside their orbit, in $M_\\odot$? ($G = 4.30\\times10^{-6}$ kpc (km/s)$^2/M_\\odot$)`, `$r = ${rr}$ kpc の星が $v = ${v}$ km/s で公転しています。軌道の内側にある質量は何 $M_\\odot$ ですか。（$G = 4.30\\times10^{-6}$ kpc (km/s)$^2/M_\\odot$）`],
          a: { type: 'num', v: M, rel: 0.01, unit: ['M☉', 'M☉'] },
          hint: ['Balance $v^2/r$ against $GM/r^2$.', '$v^2/r$ と $GM/r^2$ をつり合わせます。'],
          sol: [[`$M = v^2r/G = ${v}^2\\times${rr}/4.30\\times10^{-6}$.`, `$M = v^2r/G = ${v}^2\\times${rr}/4.30\\times10^{-6}$ です。`], [`$M = ${sig(M)}\\,M_\\odot$, whatever form the mass takes.`, `$M = ${sig(M)}\\,M_\\odot$ で、質量がどんな形のものであってもかまいません。`]],
          set: { r: rr },
        };
      }
      const Pm = (2 * PI * rr * KPC_KMS_MYR) / v;
      return {
        q: [`How long does one orbit take at $r = ${rr}$ kpc and $v = ${v}$ km/s, in millions of years? (1 kpc/(km/s) $= 977.8$ Myr)`, `$r = ${rr}$ kpc、$v = ${v}$ km/s で 1 周するのに何百万年かかりますか。（1 kpc/(km/s) $= 977.8$ 百万年）`],
        a: { type: 'num', v: Pm, rel: 0.01, unit: ['Myr', '百万年'] },
        hint: ['The period is the circumference over the speed.', '周期は円周を速さで割ったものです。'],
        sol: [[`$2\\pi r/v = 2\\pi\\times${rr}/${v} = ${n((2 * PI * rr) / v, 4)}$ kpc/(km/s).`, `$2\\pi r/v = 2\\pi\\times${rr}/${v} = ${n((2 * PI * rr) / v, 4)}$ kpc/(km/s) です。`], [`Times 977.8 gives ${sig(Pm)} Myr: the Sun has gone round only about twenty times since it formed.`, `977.8 をかけて ${sig(Pm)} 百万年です。太陽は誕生してから 20 周ほどしかしていません。`]],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const v = r.step(180, 260, 5), vd = r.step(60, 150, 5), vh = Math.sqrt(v * v - vd * vd);
        return {
          q: [`At some radius a galaxy rotates at $${v}$ km/s, but its stars and gas alone would give only $${vd}$ km/s. What speed must the dark halo supply, in km/s?`, `ある半径で銀河は $${v}$ km/s で回転していますが、星とガスだけでは $${vd}$ km/s にしかなりません。暗黒物質のハローはどれだけの速さを与えなければなりませんか（km/s）。`],
          a: { type: 'num', v: vh, rel: 0.005, unit: ['km/s', 'km/s'] },
          hint: ['Masses add, so squared speeds add.', '質量が足し合わされるので、速さの 2 乗が足し合わされます。'],
          sol: [[`$v_{\\rm halo}^2 = ${v}^2 - ${vd}^2 = ${n(vh * vh)}$.`, `$v_{\\rm halo}^2 = ${v}^2 - ${vd}^2 = ${n(vh * vh)}$ です。`], [`$v_{\\rm halo} = ${sig(vh)}$ km/s: the halo holds ${n(100 * (vh * vh) / (v * v), 3)} percent of the mass inside this radius.`, `$v_{\\rm halo} = ${sig(vh)}$ km/s で、ハローはこの半径の内側の質量の ${n(100 * (vh * vh) / (v * v), 3)} パーセントを担います。`]],
        };
      }
      if (form === 1) {
        const v1 = r.step(150, 220, 10), r1 = r.int(8, 12), r2 = r1 * r.pick([2, 3, 4]), v2 = v1 * Math.sqrt(r1 / r2);
        return {
          q: [`Beyond the edge of the stars, if there were no dark matter, how fast would gas orbit at $${r2}$ kpc, given $${v1}$ km/s at $${r1}$ kpc?`, `星の分布の端より外で、暗黒物質がなければ、$${r1}$ kpc で $${v1}$ km/s のとき、$${r2}$ kpc のガスはどれだけの速さで公転しますか。`],
          a: { type: 'num', v: v2, rel: 0.005, unit: ['km/s', 'km/s'] },
          hint: ['With the mass fixed, $v \\propto r^{-1/2}$.', '質量が一定なら $v \\propto r^{-1/2}$ です。'],
          sol: [[`$v_2 = v_1\\sqrt{r_1/r_2} = ${v1}\\sqrt{${r1}/${r2}}$.`, `$v_2 = v_1\\sqrt{r_1/r_2} = ${v1}\\sqrt{${r1}/${r2}}$ です。`], [`$v_2 = ${sig(v2)}$ km/s. Observed curves stay near ${v1} km/s instead, which is the evidence for the halo.`, `$v_2 = ${sig(v2)}$ km/s です。実際に観測される曲線は ${v1} km/s 付近にとどまり、これがハローの証拠です。`]],
        };
      }
      const v = r.step(150, 250, 10), rr = r.int(5, 30), rho = (v * v) / (4 * PI * GK * rr * rr) / 1e9;
      return {
        q: [`An isothermal halo with a flat curve of $${v}$ km/s has density $\\rho = v^2/4\\pi Gr^2$. What is $\\rho$ at $r = ${rr}$ kpc, in $M_\\odot$ per cubic parsec?`, `平らな曲線 $${v}$ km/s を与える等温ハローの密度は $\\rho = v^2/4\\pi Gr^2$ です。$r = ${rr}$ kpc での $\\rho$ は 1 立方パーセクあたり何 $M_\\odot$ ですか。`],
        a: { type: 'num', v: rho, rel: 0.01 },
        hint: ['Work in kpc, then divide by $10^9$ to convert per cubic kpc to per cubic pc.', 'kpc で計算し、$10^9$ で割って立方 kpc あたりを立方 pc あたりに直します。'],
        sol: [[`$\\rho = ${v}^2/(4\\pi\\times4.30\\times10^{-6}\\times${rr}^2) = ${sig(rho * 1e9)}\\,M_\\odot\\,\\mathrm{kpc^{-3}}$.`, `$\\rho = ${v}^2/(4\\pi\\times4.30\\times10^{-6}\\times${rr}^2) = ${sig(rho * 1e9)}\\,M_\\odot\\,\\mathrm{kpc^{-3}}$ です。`], [`That is $${sig(rho)}\\,M_\\odot\\,\\mathrm{pc^{-3}}$, thin compared with the stars near the Sun but spread over a vast volume.`, `これは $${sig(rho)}\\,M_\\odot\\,\\mathrm{pc^{-3}}$ で、太陽近くの星に比べれば希薄ですが、広大な体積に広がっています。`]],
        set: { r: rr },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        return {
          q: ['A galaxy has a perfectly flat rotation curve at speed $v$. Write the mass $M(r)$ enclosed within radius $r$.', '銀河の回転曲線が速さ $v$ で完全に平らです。半径 $r$ の内側の質量 $M(r)$ を書いてください。'],
          a: { type: 'expr', v: 'v^2*r/G', vars: ['v', 'r', 'G'], lhs: ['$M(r) =$', '$M(r) =$'] },
          hint: ['Circular orbits: $v^2/r = GM(r)/r^2$.', '円軌道では $v^2/r = GM(r)/r^2$ です。'],
          sol: [['$v^2/r = GM(r)/r^2$ gives $M(r) = v^2 r/G$.', '$v^2/r = GM(r)/r^2$ から $M(r) = v^2 r/G$ です。'], ['With $v$ fixed, $M$ grows linearly in $r$, and $dM/dr = 4\\pi r^2\\rho$ then gives $\\rho \\propto r^{-2}$: the isothermal halo.', '$v$ が一定なら $M$ は $r$ に比例して増え、$dM/dr = 4\\pi r^2\\rho$ から $\\rho \\propto r^{-2}$、つまり等温ハローになります。']],
        };
      }
      const Rp = r.step(4, 12, 0.1), Rd = Rp / 2.15;
      return {
        q: [`The contribution of an exponential disk to the rotation curve peaks at $r = ${n(Rp)}$ kpc. What is the disk scale length $R_d$, in kpc?`, `指数関数円盤の回転曲線への寄与が $r = ${n(Rp)}$ kpc で最大になります。円盤の長さの尺度 $R_d$ は何 kpc ですか。`],
        a: { type: 'num', v: Rd, rel: 0.01, unit: ['kpc', 'kpc'] },
        hint: ['Freeman’s disk peaks at $2.15\\,R_d$.', 'フリーマンの円盤は $2.15\\,R_d$ で最大になります。'],
        sol: [[`$R_d = ${n(Rp)}/2.15 = ${sig(Rd)}$ kpc.`, `$R_d = ${n(Rp)}/2.15 = ${sig(Rd)}$ kpc です。`], ['Photometry gives $R_d$ independently, so the disk part of the curve is fixed by the light, and whatever is left over is the halo.', '測光から $R_d$ は独立に分かるので、曲線の円盤の部分は光で決まり、残りがハローです。']],
        set: Rd >= 1 && Rd <= 6 ? { rd: Math.round(Rd * 10) / 10 } : undefined,
      };
    },
  ];

  /* ---------------- gd-virial ---------------- */
  Q['gd-virial'] = [
    (r) => {
      const form = r.int(0, 1), x = r.step(1, 9, 0.5), e = r.int(58, 62);
      if (form === 0) return {
        q: [`A relaxed cluster has potential energy $W = -${n(x)}\\times10^{${e}}$ erg. What is its kinetic energy $K$, in units of $10^{${e}}$ erg?`, `緩和した銀河団の位置エネルギーが $W = -${n(x)}\\times10^{${e}}$ erg です。運動エネルギー $K$ は $10^{${e}}$ erg を単位としていくらですか。`],
        a: { type: 'num', v: x / 2, rel: 0.001 },
        hint: ['$2K + W = 0$.', '$2K + W = 0$ です。'],
        sol: [[`$K = -W/2 = ${n(x)}/2$.`, `$K = -W/2 = ${n(x)}/2$ です。`], [`$K = ${n(x / 2)}\\times10^{${e}}$ erg.`, `$K = ${n(x / 2)}\\times10^{${e}}$ erg です。`]],
      };
      return {
        q: [`A relaxed cluster has kinetic energy $K = ${n(x)}\\times10^{${e}}$ erg. What is its total energy, in units of $10^{${e}}$ erg?`, `緩和した銀河団の運動エネルギーが $K = ${n(x)}\\times10^{${e}}$ erg です。全エネルギーは $10^{${e}}$ erg を単位としていくらですか。`],
        a: { type: 'num', v: -x, rel: 0.001 },
        hint: ['Use $W = -2K$ in $E = K + W$.', '$E = K + W$ に $W = -2K$ を使います。'],
        sol: [[`$E = K - 2K = -K$.`, `$E = K - 2K = -K$ です。`], [`$E = -${n(x)}\\times10^{${e}}$ erg: negative, as a bound system must be.`, `$E = -${n(x)}\\times10^{${e}}$ erg で、束縛系にふさわしく負です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), s = r.step(500, 1200, 50), R = r.step(500, 1500, 100), M = (3 * PI * s * s * R) / GK;
      if (form === 0) return {
        q: [`A cluster has line-of-sight velocity dispersion $\\sigma = ${s}$ km/s and projected harmonic radius $R_H = ${R}$ kpc. What is its virial mass $3\\pi\\sigma^2R_H/G$, in $M_\\odot$? ($G = 4.30\\times10^{-6}$ kpc (km/s)$^2/M_\\odot$)`, `視線方向の速度分散 $\\sigma = ${s}$ km/s、投影した調和半径 $R_H = ${R}$ kpc の銀河団のビリアル質量 $3\\pi\\sigma^2R_H/G$ は何 $M_\\odot$ ですか。（$G = 4.30\\times10^{-6}$ kpc (km/s)$^2/M_\\odot$）`],
        a: { type: 'num', v: M, rel: 0.01, unit: ['M☉', 'M☉'] },
        hint: ['Use kpc and km/s throughout, with $G$ in those units.', 'すべて kpc と km/s で計算し、$G$ もその単位で使います。'],
        sol: [[`$\\sigma^2R_H = ${s}^2\\times${R} = ${sig(s * s * R)}$.`, `$\\sigma^2R_H = ${s}^2\\times${R} = ${sig(s * s * R)}$ です。`], [`$M = 3\\pi\\times${sig(s * s * R)}/4.30\\times10^{-6} = ${sig(M)}\\,M_\\odot$.`, `$M = 3\\pi\\times${sig(s * s * R)}/4.30\\times10^{-6} = ${sig(M)}\\,M_\\odot$ です。`]],
      };
      const Lum = r.step(2, 9, 1) * 1e12, ML = M / Lum;
      return {
        q: [`A cluster with $\\sigma = ${s}$ km/s and $R_H = ${R}$ kpc shines with $${sig(Lum)}\\,L_\\odot$. What is its mass-to-light ratio in solar units? ($G = 4.30\\times10^{-6}$ kpc (km/s)$^2/M_\\odot$)`, `$\\sigma = ${s}$ km/s、$R_H = ${R}$ kpc の銀河団の光度が $${sig(Lum)}\\,L_\\odot$ です。質量光度比は太陽単位でいくらですか。（$G = 4.30\\times10^{-6}$ kpc (km/s)$^2/M_\\odot$）`],
        a: { type: 'num', v: ML, rel: 0.01 },
        hint: ['First find $M = 3\\pi\\sigma^2R_H/G$.', 'まず $M = 3\\pi\\sigma^2R_H/G$ を求めます。'],
        sol: [[`$M = ${sig(M)}\\,M_\\odot$.`, `$M = ${sig(M)}\\,M_\\odot$ です。`], [`$M/L = ${sig(M)}/${sig(Lum)} = ${sig(ML)}$, against a few for the stars themselves: most of the mass is dark.`, `$M/L = ${sig(M)}/${sig(Lum)} = ${sig(ML)}$ で、星そのものの数倍という値と比べると、質量の大部分は暗黒物質です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const q0 = r.step(0, 1.2, 0.1), ratio = 1 / (2 - q0);
        return {
          q: [`A cluster starts with virial ratio $Q_0 = 2K/|W| = ${n(q0)}$ and relaxes without losing energy. If its structure keeps the same shape, so that $|W| \\propto 1/R$, what is $R_{\\rm final}/R_0$? (3 decimals)`, `銀河団がビリアル比 $Q_0 = 2K/|W| = ${n(q0)}$ で出発し、エネルギーを失わずに緩和します。構造の形が同じで $|W| \\propto 1/R$ とすると、$R_{\\rm final}/R_0$ はいくらですか。（小数第 3 位まで）`],
          a: { type: 'num', v: ratio, tol: 0.0015 },
          hint: ['Conserve $E$: initially $E = -|W_0|(1 - Q_0/2)$, finally $E = W_f/2$.', '$E$ を保存します。はじめは $E = -|W_0|(1 - Q_0/2)$、最後は $E = W_f/2$ です。'],
          sol: [[`$|W_f| = 2|W_0|(1 - ${n(q0)}/2) = ${n(2 - q0)}\\,|W_0|$.`, `$|W_f| = 2|W_0|(1 - ${n(q0)}/2) = ${n(2 - q0)}\\,|W_0|$ です。`], [`$R_f/R_0 = |W_0|/|W_f| = 1/${n(2 - q0)} = ${n(ratio, 3)}$: a cold cluster shrinks to half its starting size.`, `$R_f/R_0 = |W_0|/|W_f| = 1/${n(2 - q0)} = ${n(ratio, 3)}$ で、冷たい銀河団ははじめの半分の大きさまで縮みます。`]],
          set: { q0, ts: 16 },
        };
      }
      const M = r.step(2, 20, 1) * 1e14, R = r.step(500, 1500, 100), s = Math.sqrt((GK * M) / (3 * PI * R));
      return {
        q: [`What line-of-sight velocity dispersion, in km/s, should a relaxed cluster of $${sig(M)}\\,M_\\odot$ with $R_H = ${R}$ kpc show?`, `$${sig(M)}\\,M_\\odot$、$R_H = ${R}$ kpc の緩和した銀河団は、視線方向にどれだけの速度分散を示すはずですか（km/s）。`],
        a: { type: 'num', v: s, rel: 0.01, unit: ['km/s', 'km/s'] },
        hint: ['Invert $M = 3\\pi\\sigma^2R_H/G$.', '$M = 3\\pi\\sigma^2R_H/G$ を逆に解きます。'],
        sol: [[`$\\sigma^2 = GM/3\\pi R_H = 4.30\\times10^{-6}\\times${sig(M)}/(3\\pi\\times${R}) = ${sig(s * s)}$.`, `$\\sigma^2 = GM/3\\pi R_H = 4.30\\times10^{-6}\\times${sig(M)}/(3\\pi\\times${R}) = ${sig(s * s)}$ です。`], [`$\\sigma = ${sig(s)}$ km/s.`, `$\\sigma = ${sig(s)}$ km/s です。`]],
      };
    },
  ];

  /* ---------------- gd-lensing ---------------- */
  Q['gd-lensing'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const lm = r.int(10, 14), mm = r.pick([1, 2, 5]), M = mm * 10 ** lm, th = Math.sqrt((2 * RS_PC * M * 1e9) / (1e9 * 2e9)) * AS;
        return {
          q: [`A lens of $${mm}\\times10^{${lm}}\\,M_\\odot$ lies at $D_l = 1$ Gpc, with the source at $D_s = 2$ Gpc and $D_{ls} = 1$ Gpc. What is the Einstein radius in arcseconds? ($4GM_\\odot/c^2 = 1.914\\times10^{-13}$ pc)`, `$${mm}\\times10^{${lm}}\\,M_\\odot$ のレンズが $D_l = 1$ Gpc にあり、光源は $D_s = 2$ Gpc、$D_{ls} = 1$ Gpc です。アインシュタイン半径は何秒角ですか。（$4GM_\\odot/c^2 = 1.914\\times10^{-13}$ pc）`],
          a: { type: 'num', v: th, rel: 0.01, unit: ['″', '″'] },
          hint: ['$\\theta_E = \\sqrt{(4GM/c^2)\\,D_{ls}/(D_lD_s)}$, then multiply radians by 206265.', '$\\theta_E = \\sqrt{(4GM/c^2)\\,D_{ls}/(D_lD_s)}$ を求め、ラジアンに 206265 をかけます。'],
          sol: [[`$4GM/c^2 = ${sig(1.914e-13 * M)}$ pc, and $D_{ls}/(D_lD_s) = 5\\times10^{-10}\\ \\mathrm{pc^{-1}}$.`, `$4GM/c^2 = ${sig(1.914e-13 * M)}$ pc、$D_{ls}/(D_lD_s) = 5\\times10^{-10}\\ \\mathrm{pc^{-1}}$ です。`], [`$\\theta_E = ${sig(th / AS)}$ rad $= ${sig(th)}''$.`, `$\\theta_E = ${sig(th / AS)}$ rad $= ${sig(th)}''$ です。`]],
          set: { scale: lm >= 13 ? 2 : 1 },
        };
      }
      const th = r.step(0.5, 3, 0.1);
      return {
        q: [`A galaxy modelled as an isothermal sphere has Einstein radius $\\theta_E = ${n(th)}''$. How far apart are its two images, in arcseconds?`, `等温球とみなした銀河のアインシュタイン半径が $\\theta_E = ${n(th)}''$ です。二つの像は何秒角離れていますか。`],
        a: { type: 'num', v: 2 * th, rel: 0.001, unit: ['″', '″'] },
        hint: ['The images sit at $\\beta + \\theta_E$ and $\\beta - \\theta_E$.', '像は $\\beta + \\theta_E$ と $\\beta - \\theta_E$ にあります。'],
        sol: [[`The separation is $(\\beta + \\theta_E) - (\\beta - \\theta_E) = 2\\theta_E$, whatever $\\beta$ is.`, `間隔は $(\\beta + \\theta_E) - (\\beta - \\theta_E) = 2\\theta_E$ で、$\\beta$ によりません。`], [`So $${n(2 * th)}''$, which gives the lens mass directly.`, `したがって $${n(2 * th)}''$ で、これからレンズの質量が直接分かります。`]],
        set: { model: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 1), u = r.step(0.1, 2, 0.05);
      if (form === 0) {
        const tp = (u + Math.sqrt(u * u + 4)) / 2;
        return {
          q: [`A point lens has a source at $\\beta = ${n(u)}\\,\\theta_E$. Where is the brighter image, in units of $\\theta_E$? (3 decimals)`, `点質量レンズの光源が $\\beta = ${n(u)}\\,\\theta_E$ にあります。明るい方の像は $\\theta_E$ を単位としてどこにありますか。（小数第 3 位まで）`],
          a: { type: 'num', v: tp, tol: 0.0015 },
          hint: ['Solve $\\beta = \\theta - 1/\\theta$ and take the positive root.', '$\\beta = \\theta - 1/\\theta$ を解き、正の根をとります。'],
          sol: [[`$\\theta^2 - \\beta\\theta - 1 = 0$ gives $\\theta_+ = \\tfrac12(${n(u)} + \\sqrt{${n(u * u + 4, 4)}})$.`, `$\\theta^2 - \\beta\\theta - 1 = 0$ から $\\theta_+ = \\tfrac12(${n(u)} + \\sqrt{${n(u * u + 4, 4)}})$ です。`], [`$\\theta_+ = ${n(tp, 3)}\\,\\theta_E$, outside the ring; the fainter image is at $${n(-1 / tp, 3)}\\,\\theta_E$.`, `$\\theta_+ = ${n(tp, 3)}\\,\\theta_E$ でリングの外にあります。暗い方の像は $${n(-1 / tp, 3)}\\,\\theta_E$ にあります。`]],
          set: { model: 0, bx: u, by: 0 },
        };
      }
      const A = (u * u + 2) / (u * Math.sqrt(u * u + 4));
      return {
        q: [`During a microlensing event the source passes $u = ${n(u)}$ Einstein radii from a point lens. What is the total magnification $A$ then? (3 decimals)`, `マイクロレンズ現象で、光源が点質量レンズから $u = ${n(u)}$ アインシュタイン半径のところを通ります。そのときの全増光率 $A$ はいくらですか。（小数第 3 位まで）`],
        a: { type: 'num', v: A, tol: 0.0015 },
        hint: ['$A = (u^2 + 2)/(u\\sqrt{u^2 + 4})$.', '$A = (u^2 + 2)/(u\\sqrt{u^2 + 4})$ です。'],
        sol: [[`$A = (${n(u * u, 4)} + 2)/(${n(u)}\\sqrt{${n(u * u + 4, 4)}})$.`, `$A = (${n(u * u, 4)} + 2)/(${n(u)}\\sqrt{${n(u * u + 4, 4)}})$ です。`], [`$A = ${n(A, 3)}$${u < 1 ? ', more than the 1.34 at the Einstein radius' : ''}.`, `$A = ${n(A, 3)}$ です${u < 1 ? '。アインシュタイン半径での 1.34 より大きくなります' : ''}。`]],
        set: { model: 0, bx: u, by: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.step(1.5, 20, 0.5), u = Math.sqrt(2 * (A / Math.sqrt(A * A - 1) - 1));
        return {
          q: [`A microlensing light curve peaks at magnification $A_{\\max} = ${n(A)}$. What was the closest approach $u_0$ of the source, in Einstein radii? (3 decimals)`, `マイクロレンズの光度曲線が増光率 $A_{\\max} = ${n(A)}$ で最大になりました。光源の最接近距離 $u_0$ はアインシュタイン半径の何倍でしたか。（小数第 3 位まで）`],
          a: { type: 'num', v: u, tol: 0.0015 },
          hint: ['Invert $A = (u^2 + 2)/(u\\sqrt{u^2 + 4})$: it gives $u^2 = 2\\bigl(A/\\sqrt{A^2 - 1} - 1\\bigr)$.', '$A = (u^2 + 2)/(u\\sqrt{u^2 + 4})$ を逆に解くと $u^2 = 2\\bigl(A/\\sqrt{A^2 - 1} - 1\\bigr)$ です。'],
          sol: [[`$A/\\sqrt{A^2 - 1} = ${n(A / Math.sqrt(A * A - 1), 5)}$.`, `$A/\\sqrt{A^2 - 1} = ${n(A / Math.sqrt(A * A - 1), 5)}$ です。`], [`$u_0 = \\sqrt{2(${n(A / Math.sqrt(A * A - 1), 5)} - 1)} = ${n(u, 3)}$. A high peak means a near-perfect alignment, $u_0 \\approx 1/A_{\\max}$.`, `$u_0 = \\sqrt{2(${n(A / Math.sqrt(A * A - 1), 5)} - 1)} = ${n(u, 3)}$ です。ピークが高いほど整列はほぼ完全で、$u_0 \\approx 1/A_{\\max}$ です。`]],
          set: u <= 2.4 ? { model: 0, bx: 0, by: Math.round(u * 100) / 100 } : undefined,
        };
      }
      if (form === 1) {
        const th = r.step(5, 60, 1), M = ((th / AS) ** 2 * 1e9 * 2e9) / (2 * RS_PC * 1e9);
        return {
          q: [`A galaxy cluster at $D_l = 1$ Gpc lenses a source at $D_s = 2$ Gpc ($D_{ls} = 1$ Gpc) into an arc of radius $${th}''$. How much mass lies inside the arc, in $M_\\odot$? ($4GM_\\odot/c^2 = 1.914\\times10^{-13}$ pc)`, `$D_l = 1$ Gpc の銀河団が $D_s = 2$ Gpc（$D_{ls} = 1$ Gpc）の光源を半径 $${th}''$ の弧にしています。弧の内側には何 $M_\\odot$ の質量がありますか。（$4GM_\\odot/c^2 = 1.914\\times10^{-13}$ pc）`],
          a: { type: 'num', v: M, rel: 0.01, unit: ['M☉', 'M☉'] },
          hint: ['$M = \\theta_E^2\\,(c^2/4G)\\,D_lD_s/D_{ls}$; convert arcseconds to radians first.', '$M = \\theta_E^2\\,(c^2/4G)\\,D_lD_s/D_{ls}$ です。先に秒角をラジアンに直します。'],
          sol: [[`$\\theta_E = ${th}/206265 = ${sig(th / AS)}$ rad and $\\theta_E^2D_lD_s/D_{ls} = ${sig((th / AS) ** 2 * 2e9)}$ pc.`, `$\\theta_E = ${th}/206265 = ${sig(th / AS)}$ rad、$\\theta_E^2D_lD_s/D_{ls} = ${sig((th / AS) ** 2 * 2e9)}$ pc です。`], [`Dividing by $1.914\\times10^{-13}$ pc per $M_\\odot$ gives $${sig(M)}\\,M_\\odot$, ten times more than its galaxies show.`, `$M_\\odot$ あたり $1.914\\times10^{-13}$ pc で割ると $${sig(M)}\\,M_\\odot$ で、銀河として見える量の 10 倍です。`]],
          set: { scale: 2 },
        };
      }
      return {
        q: ['For a point lens with lengths in units of $\\theta_E$, find the position $\\theta_+$ of the outer image as a function of the source position $b$.', '長さを $\\theta_E$ 単位とした点質量レンズで、外側の像の位置 $\\theta_+$ を光源の位置 $b$ の関数として求めてください。'],
        a: { type: 'expr', v: '(b+sqrt(b^2+4))/2', vars: ['b'], dom: { b: [0.1, 2.4] }, lhs: ['$\\theta_+ =$', '$\\theta_+ =$'] },
        hint: ['The lens equation is $b = \\theta - 1/\\theta$.', 'レンズ方程式は $b = \\theta - 1/\\theta$ です。'],
        sol: [['Multiply by $\\theta$: $\\theta^2 - b\\theta - 1 = 0$.', '$\\theta$ をかけると $\\theta^2 - b\\theta - 1 = 0$ です。'], ['The positive root is $\\theta_+ = \\tfrac12\\bigl(b + \\sqrt{b^2 + 4}\\bigr)$; as $b \\to 0$ it tends to 1, the Einstein ring.', '正の根は $\\theta_+ = \\tfrac12\\bigl(b + \\sqrt{b^2 + 4}\\bigr)$ で、$b \\to 0$ で 1、つまりアインシュタインリングに近づきます。']],
        set: { model: 0 },
      };
    },
  ];
})();
