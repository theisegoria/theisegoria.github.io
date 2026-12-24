'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const f3 = (x) => n(x, 3), f4 = (x) => n(x, 4), big = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, '{,}'), st = (x, s) => Math.round(x / s) * s, cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const fT = (Re) => { let s = 8; for (let i = 0; i < 60; i++) s = 2 * Math.log10(Re / s) - 0.8; return 1 / (s * s); };

  Q['tu-pipe'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const [en, ja, nu] = r.pick([['Water', '水', 1e-6], ['Air', '空気', 1.5e-5], ['Olive oil', 'オリーブ油', 8e-5]]), d = r.pick([1, 2, 5, 10]), U = r.pick([0.1, 0.2, 0.5, 1, 2]), Re = (U * d) / 100 / nu; return {
        q: [`${en} with $\\nu = ${nu === 1e-6 ? '10^{-6}' : nu === 1.5e-5 ? '1.5\\times10^{-5}' : '8\\times10^{-5}'}$ m²/s flows at $${n(U)}$ m/s through a pipe $${d}$ cm wide. What is the Reynolds number?`, `動粘性係数 $\\nu = ${nu === 1e-6 ? '10^{-6}' : nu === 1.5e-5 ? '1.5\\times10^{-5}' : '8\\times10^{-5}'}$ m²/s の${ja}が、直径 $${d}$ cm の管を毎秒 $${n(U)}$ m で流れます。レイノルズ数はいくつですか。`],
        a: { type: 'num', v: Re, rel: 0.01 }, hint: ['Convert the width to meters first.', 'まず直径をメートルに直します。'],
        sol: [[`$Re = Ud/\\nu = ${n(U)}\\cdot${n(d / 100)}/\\nu = ${big(Re)}$.`, `$Re = Ud/\\nu = ${n(U)}\\cdot${n(d / 100)}/\\nu = ${big(Re)}$ です。`], [Re < 1800 ? 'It is below $1800$, so the flow stays laminar.' : Re > 2900 ? 'It is well above $2040$, so in an ordinary pipe the flow is turbulent.' : 'It is in the range where puffs of turbulence come and go.', Re < 1800 ? '$1800$ より小さいので、流れは層流のままです。' : Re > 2900 ? '$2040$ を大きく超えるので、ふつうの管では乱流になります。' : '乱流のパフが現れたり消えたりする範囲です。']],
        ...(Re >= 502 && Re <= 19900 ? { set: { lre: st(Math.log10(Re), 0.01) } } : {}),
      }; }
      const Re = r.pick([600, 800, 1000, 1200, 1600]), v = 64 / Re;
      return {
        q: [`What is the friction factor of a pipe flow at $Re = ${Re}$?`, `$Re = ${Re}$ の管の流れの摩擦係数はいくつですか。`],
        a: { type: 'num', v, rel: 0.01 }, hint: ['The flow is laminar.', 'この流れは層流です。'],
        sol: [['Below about $1800$ the flow is laminar and $f = 64/Re$.', '約 $1800$ より下では層流で、$f = 64/Re$ です。'], [`$f = 64/${Re} = ${f4(v)}$.`, `$f = 64/${Re} = ${f4(v)}$ です。`]], set: { lre: st(Math.log10(Re), 0.01) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const d = r.pick([0.5, 1, 1.5, 2, 2.5, 4]), v = (2040 * 1e-6) / (d / 100) * 100; return {
        q: [`At which mean speed, in cm/s, does water ($\\nu = 10^{-6}$ m²/s) in a pipe $${n(d)}$ cm wide reach $Re = 2040$?`, `直径 $${n(d)}$ cm の管の中の水（$\\nu = 10^{-6}$ m²/s）が $Re = 2040$ に達するのは、平均速度が毎秒何 cm のときですか。`],
        a: { type: 'num', v, rel: 0.01, unit: ['cm/s', 'cm/s'] }, hint: ['$U = Re\\,\\nu/d$.', '$U = Re\\,\\nu/d$ です。'],
        sol: [[`$U = 2040\\cdot10^{-6}/${n(d / 100)} = ${f4(v / 100)}$ m/s.`, `$U = 2040\\cdot10^{-6}/${n(d / 100)} = ${f4(v / 100)}$ m/s です。`], [`That is $${sig(v, 3)}$ cm/s. Most household pipes run faster, so their flow is turbulent.`, `毎秒 $${sig(v, 3)}$ cm です。家庭の水道管はたいていこれより速いので、流れは乱流です。`]], set: { lre: 3.31 },
      }; }
      if (form === 1) { const a = r.pick([2, 3, 4]); return {
        q: [`In laminar flow the mean speed is raised ${a} times and the flow stays laminar. By what factor does the pressure drop grow?`, `層流のまま、平均速度を ${a} 倍にします。圧力損失は何倍になりますか。`],
        a: { type: 'num', v: a }, hint: ['$\\Delta p$ contains $f U^2$, and $f$ is proportional to $1/U$.', '$\\Delta p$ は $f U^2$ を含み、$f$ は $1/U$ に比例します。'],
        sol: [['$f = 64/Re$ falls like $1/U$, so $\\Delta p \\propto fU^2 \\propto U$.', '$f = 64/Re$ は $1/U$ に比例して減るので、$\\Delta p \\propto fU^2 \\propto U$ です。'], [`The factor is ${a}. In turbulent flow it would be close to $U^{1.75}$, about $${f3(a ** 1.75)}$.`, `答えは ${a} 倍です。乱流なら $U^{1.75}$ に近く、約 $${f3(a ** 1.75)}$ 倍になります。`]], set: { lre: 3 },
      }; }
      const s = r.pick([0.2, 0.4, 0.5, 0.6, 0.8]), v = 2 * (1 - s * s);
      return {
        q: [`In laminar pipe flow, how fast is the water at $r = ${n(s)}R$, relative to the mean speed $U$?`, `層流の管の流れで、$r = ${n(s)}R$ での水の速さは平均速度 $U$ の何倍ですか。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['The profile is a parabola with $2U$ on the axis.', '速度分布は、軸上で $2U$ となる放物線です。'],
        sol: [[`$u/U = 2(1 - ${n(s)}^2) = ${f4(v)}$.`, `$u/U = 2(1 - ${n(s)}^2) = ${f4(v)}$ です。`], ['The speed equals the mean at $r = R/\\sqrt2$.', '速さが平均に等しくなるのは $r = R/\\sqrt2$ のところです。']], set: { lre: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const Re = r.pick([4000, 5000, 8000, 10000, 15000]), f = fT(Re), v = f / (64 / Re); return {
        q: [`At $Re = ${big(Re)}$ a smooth pipe has $f = ${f4(f)}$. How many times larger is the pressure drop than it would be if the flow stayed laminar?`, `$Re = ${big(Re)}$ のなめらかな管では $f = ${f4(f)}$ です。圧力損失は、流れが層流のままだった場合の何倍ですか。`],
        a: { type: 'num', v, rel: 0.01 }, hint: ['Same pipe, same speed: only $f$ differs.', '管も速さも同じなので、違うのは $f$ だけです。'],
        sol: [[`Laminar flow would have $f = 64/${big(Re)} = ${f4(64 / Re)}$.`, `層流なら $f = 64/${big(Re)} = ${f4(64 / Re)}$ です。`], [`The ratio is $${f4(f)}/${f4(64 / Re)} = ${f3(v)}$. The extra work feeds the eddies.`, `比は $${f4(f)}/${f4(64 / Re)} = ${f3(v)}$ です。余分な仕事は渦を養っています。`]], set: { lre: st(Math.log10(Re), 0.01) },
      }; }
      return {
        q: [r.chance(0.5) ? 'A laminar flow has $u(r) = 2U(1 - r^2/R^2)$. Find the speed gradient at the wall, $-du/dr$ at $r = R$, as a function of $U$ and $R$.' : 'The pull of the wall is $\\rho\\nu$ times $-du/dr$ at $r = R$. Find this gradient for the laminar profile $u = 2U(1 - r^2/R^2)$, in terms of $U$ and $R$.', '層流の速度分布は $u(r) = 2U(1 - r^2/R^2)$ です。壁での速度勾配、つまり $r = R$ での $-du/dr$ を、$U$ と $R$ で表してください。'],
        a: { type: 'expr', v: '4*U/R', vars: ['U', 'R'] }, hint: ['Differentiate and put $r = R$.', '微分して $r = R$ を代入します。'],
        sol: [['$-du/dr = 4Ur/R^2$, which is $4U/R$ at the wall.', '$-du/dr = 4Ur/R^2$ なので、壁では $4U/R$ です。'], ['The wall force $\\rho\\nu\\cdot4U/R$ balances the pressure and gives $f = 64/Re$.', '壁の力 $\\rho\\nu\\cdot4U/R$ が圧力とつり合い、そこから $f = 64/Re$ が得られます。']], set: { lre: 3 },
      };
    },
  ];

  Q['tu-cascade'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const e = r.pick([-4, -3, -2, -1, 0, 1]), nu = r.pick([1e-6, 1.5e-5]), eta = (nu ** 3 / 10 ** e) ** 0.25; return {
        q: [`${nu === 1e-6 ? 'Water' : 'Air'} with $\\nu = ${nu === 1e-6 ? '10^{-6}' : '1.5\\times10^{-5}'}$ m²/s loses $\\varepsilon = 10^{${e}}$ W/kg to turbulence. How large is Kolmogorov’s length $\\eta$, in millimeters?`, `動粘性係数 $\\nu = ${nu === 1e-6 ? '10^{-6}' : '1.5\\times10^{-5}'}$ m²/s の${nu === 1e-6 ? '水' : '空気'}が、乱流によって $\\varepsilon = 10^{${e}}$ W/kg を失っています。コルモゴロフの長さ $\\eta$ は何ミリメートルですか。`],
        a: { type: 'num', v: eta * 1000, rel: 0.02, unit: ['mm', 'mm'] }, hint: ['$\\eta = (\\nu^3/\\varepsilon)^{1/4}$.', '$\\eta = (\\nu^3/\\varepsilon)^{1/4}$ です。'],
        sol: [['Put the numbers into $\\eta = (\\nu^3/\\varepsilon)^{1/4}$ in meters and seconds.', '$\\eta = (\\nu^3/\\varepsilon)^{1/4}$ に、メートルと秒の単位で数値を入れます。'], [`$\\eta = ${sig(eta * 1000, 3)}$ mm. The smallest eddies are a few times larger than this.`, `$\\eta = ${sig(eta * 1000, 3)}$ mm です。最も小さな渦は、この数倍の大きさです。`]],
      }; }
      const o = r.pick([[8, 'half', '半分'], [27, 'a third', '3 分の 1'], [64, 'a quarter', '4 分の 1']]), k = Math.cbrt(o[0]);
      return {
        q: [`In the cascade, how many times smaller must an eddy be for its speed to fall to ${o[1]}?`, `カスケードの中で、渦の速さが${o[2]}になるには、大きさが何分の 1 になればよいですか。分母の数を答えてください。`],
        a: { type: 'int', v: o[0] }, hint: ['$u_\\ell \\propto \\ell^{1/3}$.', '$u_\\ell \\propto \\ell^{1/3}$ です。'],
        sol: [['The speed goes as the cube root of the size.', '速さは大きさの 3 乗根に比例します。'], [`$${k}^3 = ${o[0]}$, so the size must fall by a factor of ${o[0]}.`, `$${k}^3 = ${o[0]}$ なので、大きさは ${o[0]} 分の 1 になります。`]], set: { view: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const L0 = r.pick([0.05, 0.1, 0.5, 1, 2]), u = r.pick([0.1, 0.2, 0.5, 1]), l = r.pick([0.1, 0.01]), e = u ** 3 / L0, v = Math.cbrt(e * l * L0), s = n(l * L0, 5); return {
        q: [`The largest eddies in a flow are $${n(L0)}$ m across and move at $${n(u)}$ m/s. Estimate the speed of the eddies that are $${s}$ m across, in m/s.`, `ある流れの最大の渦は大きさ $${n(L0)}$ m、速さ $${n(u)}$ m/s です。大きさ $${s}$ m の渦の速さは、およそ何 m/s ですか。`],
        a: { type: 'num', v, rel: 0.02, unit: ['m/s', 'm/s'] }, hint: ['$u_\\ell^3/\\ell$ is the same at both sizes.', '$u_\\ell^3/\\ell$ はどちらの大きさでも同じです。'],
        sol: [[`The energy passed down is $\\varepsilon \\approx ${n(u)}^3/${n(L0)} = ${sig(e, 3)}$ W/kg.`, `渡されるエネルギーは $\\varepsilon \\approx ${n(u)}^3/${n(L0)} = ${sig(e, 3)}$ W/kg です。`], [`$u_\\ell \\approx (\\varepsilon\\ell)^{1/3} = ${sig(v, 3)}$ m/s. The eddy is ${Math.round(1 / l)} times smaller but only $${f3(u / v)}$ times slower.`, `$u_\\ell \\approx (\\varepsilon\\ell)^{1/3} = ${sig(v, 3)}$ m/s です。大きさは ${Math.round(1 / l)} 分の 1 なのに、速さは $${f3(u / v)}$ 分の 1 にしかなりません。`]], set: { view: 0 },
      }; }
      const a = r.pick([2, 4, 8, 10]), v = a ** (5 / 3);
      return {
        q: [`Where the spectrum follows $k^{-5/3}$, by what factor does $E(k)$ fall when $k$ grows ${a} times?`, `スペクトルが $k^{-5/3}$ に従う範囲で、$k$ が ${a} 倍になると、$E(k)$ は何分の 1 になりますか。分母の数を答えてください。`],
        a: { type: 'num', v, rel: 0.01 }, hint: ['Raise the factor to the power $5/3$.', '倍率を $5/3$ 乗します。'],
        sol: [[`$${a}^{5/3} = ${f3(v)}$.`, `$${a}^{5/3} = ${f3(v)}$ です。`], ['On logarithmic axes this is a straight line of slope $-5/3$.', '両対数目盛では、傾き $-5/3$ の直線になります。']], set: { view: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['The rate $\\varepsilon$ is measured in m²/s³ and $\\nu$ in m²/s. From these two alone, form a time and give it as a function of $\\nu$ and $\\varepsilon$ (write e for $\\varepsilon$ and n for $\\nu$).', '$\\varepsilon$ の単位は m²/s³、$\\nu$ の単位は m²/s です。この 2 つだけから時間を作り、$\\nu$ と $\\varepsilon$ の式で表してください（$\\varepsilon$ は e、$\\nu$ は n と書いてください）。'],
        a: { type: 'expr', v: 'sqrt(n/e)', vars: ['n', 'e'] }, hint: ['Divide, and see which units are left.', '割り算をして、残る単位を調べます。'],
        sol: [['$\\nu/\\varepsilon$ has the unit s².', '$\\nu/\\varepsilon$ の単位は s² です。'], ['So the time is $\\sqrt{\\nu/\\varepsilon}$. It is the turnover time of the smallest eddies.', 'したがって時間は $\\sqrt{\\nu/\\varepsilon}$ です。最小の渦が 1 回転する時間にあたります。']],
      };
      if (form === 1) { const e = r.pick([3, 4, 5, 6, 8]), v = 10 ** (0.75 * e); return {
        q: [`The ratio of the largest eddies to $\\eta$ is about $Re^{3/4}$, with $Re = uL/\\nu$. How large is it at $Re = 10^{${e}}$?`, `最大の渦の大きさと $\\eta$ の比は、$Re = uL/\\nu$ として約 $Re^{3/4}$ です。$Re = 10^{${e}}$ ではいくつですか。`],
        a: { type: 'num', v, rel: 0.02 }, hint: ['Put $\\varepsilon = u^3/L$ into $\\eta = (\\nu^3/\\varepsilon)^{1/4}$.', '$\\eta = (\\nu^3/\\varepsilon)^{1/4}$ に $\\varepsilon = u^3/L$ を代入します。'],
        sol: [['$L/\\eta = L\\,(u^3/(L\\nu^3))^{1/4} = (uL/\\nu)^{3/4}$.', '$L/\\eta = L\\,(u^3/(L\\nu^3))^{1/4} = (uL/\\nu)^{3/4}$ です。'], [`$10^{${n(0.75 * e)}} \\approx ${sig(v, 3)}$. A computation needs about this many points in each of three directions, which is why turbulence is so costly to compute.`, `$10^{${n(0.75 * e)}} \\approx ${sig(v, 3)}$ です。計算には 3 つの方向それぞれに、およそこれだけの点が必要です。乱流の計算に大きな手間がかかるのはこのためです。`]],
      }; }
      const k = r.pick([16, 81, 256]);
      return {
        q: [`A mixer is run so that $\\varepsilon$ grows ${k} times. By what factor does $\\eta$ shrink?`, `かくはん機を強めて $\\varepsilon$ を ${k} 倍にします。$\\eta$ は何分の 1 になりますか。分母の数を答えてください。`],
        a: { type: 'int', v: Math.round(k ** 0.25) }, hint: ['$\\eta \\propto \\varepsilon^{-1/4}$.', '$\\eta \\propto \\varepsilon^{-1/4}$ です。'],
        sol: [[`$${k}^{1/4} = ${Math.round(k ** 0.25)}$.`, `$${k}^{1/4} = ${Math.round(k ** 0.25)}$ です。`], ['Finer eddies take a great deal of power, which is why fine mixing is expensive.', '渦を細かくするには大きな仕事率が必要です。細かい混合に費用がかかるのはこのためです。']],
      };
    },
  ];

  const LL = (y) => Math.log(y) / 0.41 + 5.2;
  Q['tu-wall'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const y = r.pick([1, 2, 3, 4, 40, 60, 80, 100]), v = y < 5 ? y : LL(y); return {
        q: [`What is $u^+$ at $y^+ = ${y}$?`, `$y^+ = ${y}$ での $u^+$ はいくつですか。`],
        a: { type: 'num', v, rel: 0.02 }, hint: ['First decide which layer the point is in.', 'まず、その点がどの層にあるかを考えます。'],
        sol: [y < 5 ? ['The point is in the viscous sublayer, where $u^+ = y^+$.', 'この点は粘性底層にあり、$u^+ = y^+$ です。'] : ['The point is in the logarithmic layer, $u^+ = \\frac1{0.41}\\ln y^+ + 5.2$.', 'この点は対数層にあり、$u^+ = \\frac1{0.41}\\ln y^+ + 5.2$ です。'], [`$u^+ = ${f3(v)}$.`, `$u^+ = ${f3(v)}$ です。`]], set: { ly: st(Math.log10(y), 0.02) },
      }; }
      const t = r.pick([0.1, 0.4, 0.9, 1.6, 2.5, 3.6]), v = Math.sqrt(t / 1000);
      return {
        q: [`Water ($\\rho = 1000$ kg/m³) pulls on a wall with $\\tau_w = ${n(t)}$ Pa. What is the friction speed, in cm/s?`, `水（$\\rho = 1000$ kg/m³）が壁を $\\tau_w = ${n(t)}$ Pa で引いています。摩擦速度は毎秒何 cm ですか。`],
        a: { type: 'num', v: v * 100, rel: 0.01, unit: ['cm/s', 'cm/s'] }, hint: ['$u_\\tau = \\sqrt{\\tau_w/\\rho}$.', '$u_\\tau = \\sqrt{\\tau_w/\\rho}$ です。'],
        sol: [[`$u_\\tau = \\sqrt{${n(t)}/1000} = ${f4(v)}$ m/s.`, `$u_\\tau = \\sqrt{${n(t)}/1000} = ${f4(v)}$ m/s です。`], [`That is $${f3(v * 100)}$ cm/s, a few percent of the speed of the stream.`, `毎秒 $${f3(v * 100)}$ cm で、主流の速さの数パーセントです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), u = r.pick([0.01, 0.02, 0.04, 0.05, 0.1]);
      if (form === 0) { const k = r.pick([[5, 'the viscous sublayer', '粘性底層の厚さ'], [100, 'the spacing of the streaks', '筋の間隔'], [30, 'the start of the logarithmic layer', '対数層が始まる高さ']]), v = (k[0] * 1e-6) / u * 1000; return {
        q: [`Water with $\\nu = 10^{-6}$ m²/s has friction speed $${n(u * 100)}$ cm/s. How large is ${k[1]} ($${k[0]}$ wall units), in millimeters?`, `動粘性係数 $\\nu = 10^{-6}$ m²/s の水の摩擦速度が毎秒 $${n(u * 100)}$ cm です。${k[2]}（$${k[0]}$ 壁単位）は何ミリメートルですか。`],
        a: { type: 'num', v, rel: 0.01, unit: ['mm', 'mm'] }, hint: ['One wall unit is $\\nu/u_\\tau$.', '1 壁単位は $\\nu/u_\\tau$ です。'],
        sol: [[`One wall unit is $10^{-6}/${n(u)} = ${sig((1e-6 / u) * 1e6, 3)}$ µm.`, `1 壁単位は $10^{-6}/${n(u)} = ${sig((1e-6 / u) * 1e6, 3)}$ µm です。`], [`Times $${k[0]}$ this is $${sig(v, 3)}$ mm.`, `$${k[0]}$ 倍すると $${sig(v, 3)}$ mm です。`]],
      }; }
      const y = r.pick([1, 2, 5]), yp = (y / 1000) * u / 1e-6; const Y = Math.max(40, yp), yy = (Y * 1e-6 / u) * 1000, v = u * LL(Y);
      return {
        q: [`The friction speed of water ($\\nu = 10^{-6}$ m²/s) is $${n(u * 100)}$ cm/s. How fast is the average flow $${n(yy, 3)}$ mm from the wall, in m/s?`, `水（$\\nu = 10^{-6}$ m²/s）の摩擦速度が毎秒 $${n(u * 100)}$ cm です。壁から $${n(yy, 3)}$ mm のところの平均の速さは何 m/s ですか。`],
        a: { type: 'num', v, rel: 0.02, unit: ['m/s', 'm/s'] }, hint: ['Find $y^+$ first, then use the law of the wall.', 'まず $y^+$ を求め、次に壁法則を使います。'],
        sol: [[`$y^+ = yu_\\tau/\\nu = ${n(Y, 1)}$, in the logarithmic layer.`, `$y^+ = yu_\\tau/\\nu = ${n(Y, 1)}$ で、対数層にあります。`], [`$u^+ = \\ln(${n(Y, 1)})/0.41 + 5.2 = ${f3(LL(Y))}$, so $u = ${f3(LL(Y))}\\cdot${n(u)} = ${f3(v)}$ m/s.`, `$u^+ = \\ln(${n(Y, 1)})/0.41 + 5.2 = ${f3(LL(Y))}$ なので、$u = ${f3(LL(Y))}\\cdot${n(u)} = ${f3(v)}$ m/s です。`]], ...(Y <= 109 ? { set: { ly: cl(st(Math.log10(Y), 0.02), 0, 2.04) } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['In the logarithmic layer $u = u_\\tau\\left(\\frac1{0.41}\\ln\\frac{yu_\\tau}{\\nu} + 5.2\\right)$. Find $du/dy$ as a function of $y$ and $u_\\tau$ (write w for $u_\\tau$).', '対数層では $u = u_\\tau\\left(\\frac1{0.41}\\ln\\frac{yu_\\tau}{\\nu} + 5.2\\right)$ です。$du/dy$ を $y$ と $u_\\tau$ の関数として求めてください（$u_\\tau$ は w と書いてください）。'],
        a: { type: 'expr', v: 'w/(0.41*y)', vars: ['y', 'w'] }, hint: ['Viscosity drops out when you differentiate.', '微分すると粘性は消えます。'],
        sol: [['$\\frac{d}{dy}\\ln\\frac{yu_\\tau}{\\nu} = \\frac1y$, so $du/dy = \\frac{u_\\tau}{0.41\\,y}$.', '$\\frac{d}{dy}\\ln\\frac{yu_\\tau}{\\nu} = \\frac1y$ なので、$du/dy = \\frac{u_\\tau}{0.41\\,y}$ です。'], ['Only the distance to the wall and the friction speed count here. Starting from this, one can derive the law.', 'ここで効くのは、壁までの距離と摩擦速度だけです。逆に、この式から出発して壁法則を導くこともできます。']], set: { ly: 2 },
      };
      if (form === 1) { const y1 = r.pick([50, 60, 100]), k = r.pick([2, 3, 5, 10]), v = Math.log(k) / 0.41; return {
        q: [`By how many friction speeds does the average flow speed up between $y^+ = ${y1}$ and $y^+ = ${y1 * k}$?`, `$y^+ = ${y1}$ から $y^+ = ${y1 * k}$ までに、平均の流れは摩擦速度の何倍だけ速くなりますか。`],
        a: { type: 'num', v, rel: 0.01 }, hint: ['Subtract the two logarithms.', '2 つの対数の差をとります。'],
        sol: [[`$\\Delta u^+ = \\ln(${k})/0.41 = ${f3(v)}$.`, `$\\Delta u^+ = \\ln(${k})/0.41 = ${f3(v)}$ です。`], ['Only the ratio of the distances matters, not where you start.', '効くのは距離の比だけで、どこから始めるかにはよりません。']], set: { ly: st(Math.log10(y1), 0.02) },
      }; }
      const u1 = r.pick([10, 12, 15]), y1 = r.pick([1, 2]), k = r.pick([5, 10, 20]), ut = r.pick([0.4, 0.5, 0.8]), u2 = u1 + (ut * Math.log(k)) / 0.41, v = ut;
      return {
        q: [`Wind over flat ground blows at $${n(u1)}$ m/s at a height of $${y1}$ m and at $${f3(u2)}$ m/s at $${y1 * k}$ m. Find the friction speed from the logarithmic law.`, `平らな地面の上で、風速が高さ $${y1}$ m で $${n(u1)}$ m/s、$${y1 * k}$ m で $${f3(u2)}$ m/s です。対数法則から摩擦速度を求めてください（単位は m/s）。`],
        a: { type: 'num', v, rel: 0.02, unit: ['m/s', 'm/s'] }, hint: ['The difference of the speeds is $\\frac{u_\\tau}{0.41}\\ln\\frac{y_2}{y_1}$.', '風速の差は $\\frac{u_\\tau}{0.41}\\ln\\frac{y_2}{y_1}$ です。'],
        sol: [[`$${f3(u2)} - ${n(u1)} = ${f3(u2 - u1)} = \\frac{u_\\tau}{0.41}\\ln ${k}$.`, `$${f3(u2)} - ${n(u1)} = ${f3(u2 - u1)} = \\frac{u_\\tau}{0.41}\\ln ${k}$ です。`], [`$u_\\tau = 0.41\\cdot${f3(u2 - u1)}/${f3(Math.log(k))} = ${f3(v)}$ m/s. The two heights give the pull on the ground without touching it.`, `$u_\\tau = 0.41\\cdot${f3(u2 - u1)}/${f3(Math.log(k))} = ${f3(v)}$ m/s です。2 つの高さの風速だけで、地面にはたらく力がわかります。`]],
      };
    },
  ];
})();
