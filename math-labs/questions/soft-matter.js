'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, KB = 1.380649e-23, KT = KB * 298.15, KTPN = KT * 1e21, QE = 1.602176634e-19, NA = 6.02214076e23, EPS = 78.4 * 8.8541878128e-12;
  const lang = (x) => (Math.abs(x) < 1e-3 ? x / 3 : 1 / Math.tanh(x) - 1 / x);
  const invLang = (y) => { let lo = 0, hi = 1 / (1 - y) + 3; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (lang(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; };
  const POLY = [['polyisoprene', 'ポリイソプレン', 0.82], ['polyethylene', 'ポリエチレン', 1.4], ['polystyrene', 'ポリスチレン', 1.8], ['double-stranded DNA', '二本鎖 DNA', 100]];
  const debye = (cM, z) => 1e9 / Math.sqrt((2 * z * z * QE * QE * NA * cM * 1000) / (EPS * KT));   // nm
  const snap = (x, s, lo, hi) => Math.min(hi, Math.max(lo, Math.round(x / s) * s));
  const P2 = (c) => 1.5 * c * c - 0.5;

  /* ---------------- soft-polymer-chain ---------------- */
  Q['soft-polymer-chain'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pi = r.int(0, 3), p = POLY[pi], N = pi === 3 ? r.pick([25, 49, 100, 144, 165]) : r.pick([100, 400, 900, 2500, 10000]), R = p[2] * Math.sqrt(N);
        return {
          q: [`A chain of ${p[0]} has $N = ${N}$ Kuhn segments of length $b = ${p[2]}$ nm. What is its root-mean-square end-to-end distance $\\sqrt{\\langle R^2\\rangle}$ with no force? In nm.`, `${p[1]}の鎖が長さ $b = ${p[2]}$ nm のクーン線分 $N = ${N}$ 個からなります。力がないときの両端の距離の二乗平均平方根 $\\sqrt{\\langle R^2\\rangle}$ はいくらですか。nm で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['nm', 'nm'] },
          hint: ['For a random walk the squared displacements of independent steps add.', 'ランダムウォークでは、独立な歩みの変位の 2 乗が足し合わされます。'],
          sol: [[`$\\langle R^2\\rangle = Nb^2$, so $\\sqrt{\\langle R^2\\rangle} = b\\sqrt N = ${p[2]} \\times \\sqrt{${N}}$.`, `$\\langle R^2\\rangle = Nb^2$ なので $\\sqrt{\\langle R^2\\rangle} = b\\sqrt N = ${p[2]} \\times \\sqrt{${N}}$ です。`], [`That is $${n(R, 1)}$ nm, only $1/\\sqrt N = ${n(1 / Math.sqrt(N), 3)}$ of the contour length $${n(N * p[2], 0)}$ nm.`, `これは $${n(R, 1)}$ nm で、輪郭長 $${n(N * p[2], 0)}$ nm の $1/\\sqrt N = ${n(1 / Math.sqrt(N), 3)}$ 倍にすぎません。`]],
          set: { x: 0, poly: pi },
        };
      }
      if (form === 1) {
        const pi = r.int(0, 3), p = POLY[pi], f = pi === 3 ? r.pick([0.05, 0.1, 0.2, 0.3]) : r.pick([5, 10, 20, 40]), x = (f * p[2]) / KTPN;
        return {
          q: [`At 25 °C ($kT = 4.116$ pN nm), what is the dimensionless pull $x = fb/kT$ on a chain of ${p[0]} ($b = ${p[2]}$ nm) held with $f = ${f}$ pN?`, `25 °C（$kT = 4.116$ pN nm）で、${p[1]}（$b = ${p[2]}$ nm）の鎖を $f = ${f}$ pN で引くとき、無次元の引っ張り $x = fb/kT$ はいくらですか。`],
          a: { type: 'num', v: x, rel: 0.005 },
          hint: ['Multiply force by length to get an energy, then compare it with $kT$.', '力に長さを掛けてエネルギーにし、それを $kT$ と比べます。'],
          sol: [[`$x = ${f} \\times ${p[2]}/4.116$.`, `$x = ${f} \\times ${p[2]}/4.116$ です。`], [`$x = ${n(x, 3)}$: ${x > 1 ? 'the work done turning one segment is more than the thermal energy, so the chain is well stretched' : 'less than the thermal energy per segment, so the chain is only gently biased'}.`, `$x = ${n(x, 3)}$ です。${x > 1 ? '1 個の線分を回す仕事が熱エネルギーより大きいので、鎖はかなり伸びています' : '線分 1 個あたりの熱エネルギーより小さいので、鎖はわずかに偏るだけです'}。`]],
          set: { x: snap(x, 0.05, 0, 20), poly: pi },
        };
      }
      const N = r.pick([16, 25, 64, 100, 400]);
      return {
        q: [`A random coil has $N = ${N}$ segments. By what factor is its contour length $Nb$ larger than its typical size $b\\sqrt N$?`, `ランダムな糸まりが $N = ${N}$ 個の線分をもちます。輪郭長 $Nb$ は典型的な大きさ $b\\sqrt N$ の何倍ですか。`],
        a: { type: 'num', v: Math.sqrt(N), rel: 0.001 },
        hint: ['Divide $Nb$ by $b\\sqrt N$.', '$Nb$ を $b\\sqrt N$ で割ります。'],
        sol: [[`$Nb/(b\\sqrt N) = \\sqrt N = \\sqrt{${N}}$.`, `$Nb/(b\\sqrt N) = \\sqrt N = \\sqrt{${N}}$ です。`], [`The factor is $${Math.sqrt(N)}$; long chains are crumpled far below their full length, which is what lets them stretch.`, `倍率は $${Math.sqrt(N)}$ です。長い鎖は全長よりはるかに縮こまっていて、だからこそ伸びることができます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10]), Lx = lang(x);
        return {
          q: [`A freely jointed chain is pulled with $x = fb/kT = ${x}$. What fraction of its contour length is its mean extension $\\langle X\\rangle/Nb$? Give three decimals.`, `自由連結鎖を $x = fb/kT = ${x}$ で引きます。平均の伸び $\\langle X\\rangle/Nb$ は輪郭長の何割ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Lx, tol: 0.0015 },
          hint: ['Each segment has weight $e^{x\\cos\\theta}$; its average $\\cos\\theta$ is the Langevin function.', '各線分の重みは $e^{x\\cos\\theta}$ で、その $\\cos\\theta$ の平均がランジュバン関数です。'],
          sol: [[`$\\mathcal L(x) = \\coth x - 1/x$ $= ${n(1 / Math.tanh(x), 4)} - ${n(1 / x, 4)}$.`, `$\\mathcal L(x) = \\coth x - 1/x$ $= ${n(1 / Math.tanh(x), 4)} - ${n(1 / x, 4)}$ です。`], [`$\\langle X\\rangle/Nb = ${n(Lx, 3)}$, against the Gaussian estimate $x/3 = ${n(x / 3, 3)}$${x / 3 > 1 ? ', which is impossible' : ''}.`, `$\\langle X\\rangle/Nb = ${n(Lx, 3)}$ で、ガウスの見積もり $x/3 = ${n(x / 3, 3)}$ と比べられます${x / 3 > 1 ? '。後者はありえない値です' : ''}。`]],
          set: { x },
        };
      }
      if (form === 1) {
        const G = r.pick([0.2, 0.3, 0.4, 0.5, 0.8]), lam = r.pick([1.5, 2, 2.5, 3, 0.8, 0.5]), s = G * (lam - lam ** -2);
        return {
          q: [`A rubber with $nkT = ${G}$ MPa is ${lam < 1 ? 'compressed' : 'stretched'} to $\\lambda = ${lam}$ at constant volume. What is the nominal stress $\\sigma$? In MPa (negative for compression).`, `$nkT = ${G}$ MPa のゴムを体積を変えずに $\\lambda = ${lam}$ まで${lam < 1 ? '圧縮' : '伸長'}します。公称応力 $\\sigma$ はいくらですか。MPa で答えてください（圧縮なら負）。`],
          a: { type: 'num', v: s, rel: 0.005, unit: ['MPa', 'MPa'] },
          hint: ['$\\sigma = nkT(\\lambda - \\lambda^{-2})$ for an affine network.', 'アフィン網目では $\\sigma = nkT(\\lambda - \\lambda^{-2})$ です。'],
          sol: [[`$\\lambda - \\lambda^{-2} = ${lam} - ${n(lam ** -2, 4)} = ${n(lam - lam ** -2, 4)}$.`, `$\\lambda - \\lambda^{-2} = ${lam} - ${n(lam ** -2, 4)} = ${n(lam - lam ** -2, 4)}$ です。`], [`$\\sigma = ${G} \\times ${n(lam - lam ** -2, 4)} = ${n(s, 3)}$ MPa, far from the linear guess $3nkT(\\lambda-1) = ${n(3 * G * (lam - 1), 3)}$ MPa.`, `$\\sigma = ${G} \\times ${n(lam - lam ** -2, 4)} = ${n(s, 3)}$ MPa で、線形の見積もり $3nkT(\\lambda-1) = ${n(3 * G * (lam - 1), 3)}$ MPa とは大きく違います。`]],
          set: { lam },
        };
      }
      const Lc = r.pick([5, 10, 16.5, 20, 48.5]), Nk = (Lc * 1000) / 100, k = (3 * KTPN) / (Nk * 100 * 100) * 1000;
      return {
        q: [`A DNA molecule of contour length ${Lc} μm has Kuhn length 100 nm. For small forces it acts as a spring of stiffness $3kT/(Nb^2)$. Find the stiffness in pN/μm ($kT = 4.116$ pN nm).`, `輪郭長 ${Lc} μm の DNA 分子のクーン長は 100 nm です。小さな力ではこの分子は剛性 $3kT/(Nb^2)$ のばねとしてふるまいます。剛性を pN/μm で求めてください（$kT = 4.116$ pN nm）。`],
        a: { type: 'num', v: k, rel: 0.005, unit: ['pN/μm', 'pN/μm'] },
        hint: ['$N = L_c/b$; then $Nb^2 = L_cb$.', '$N = L_c/b$ なので $Nb^2 = L_cb$ です。'],
        sol: [[`$N = ${Lc * 1000}/100 = ${n(Nk, 0)}$ and $Nb^2 = L_c b = ${n(Lc * 1000 * 100, 0)}$ nm$^2$.`, `$N = ${Lc * 1000}/100 = ${n(Nk, 0)}$、$Nb^2 = L_c b = ${n(Lc * 1000 * 100, 0)}$ nm$^2$ です。`], [`$3kT/(Nb^2) = 12.35/${n(Lc * 1e5, 0)}$ pN/nm $= ${n(k, 4)}$ pN/μm: a spring softer than any machined one, set entirely by temperature.`, `$3kT/(Nb^2) = 12.35/${n(Lc * 1e5, 0)}$ pN/nm $= ${n(k, 4)}$ pN/μm です。どんな加工したばねよりも柔らかく、温度だけで決まるばねです。`]],
        set: { poly: 3, x: 0.5 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pi = r.int(0, 3), p = POLY[pi], X = r.pick([0.5, 0.6, 0.7, 0.8, 0.9, 0.95]), x = invLang(X), f = (x * KTPN) / p[2];
        return {
          q: [`What force, in pN, holds a chain of ${p[0]} ($b = ${p[2]}$ nm) at a mean extension of ${n(100 * X, 0)}% of its contour length at 25 °C ($kT = 4.116$ pN nm)?`, `25 °C（$kT = 4.116$ pN nm）で、${p[1]}（$b = ${p[2]}$ nm）の鎖の平均の伸びを輪郭長の ${n(100 * X, 0)}% に保つ力は何 pN ですか。`],
          a: { type: 'num', v: f, rel: 0.01, unit: ['pN', 'pN'] },
          hint: ['Invert the Langevin function numerically, then $f = x\\,kT/b$.', 'ランジュバン関数を数値的に逆に解き、$f = x\\,kT/b$ とします。'],
          sol: [[`Solve $\\coth x - 1/x = ${X}$: $x = ${n(x, 3)}$${X >= 0.9 ? `, close to $1/(1-${X}) = ${n(1 / (1 - X), 1)}$ as the chain nears full length` : ''}.`, `$\\coth x - 1/x = ${X}$ を解くと $x = ${n(x, 3)}$ です${X >= 0.9 ? `。鎖が全長に近いので、$1/(1-${X}) = ${n(1 / (1 - X), 1)}$ に近い値です` : ''}。`], [`$f = ${n(x, 3)} \\times 4.116/${p[2]} = ${sig(f, 3)}$ pN.`, `$f = ${n(x, 3)} \\times 4.116/${p[2]} = ${sig(f, 3)}$ pN です。`], [`The Gaussian coil would have needed only $3 \\times ${X} = ${n(3 * X, 2)}$ in place of $${n(x, 2)}$: finite length makes the last stretch expensive.`, `ガウス鎖なら $${n(x, 2)}$ の代わりに $3 \\times ${X} = ${n(3 * X, 2)}$ で済んだはずです。長さが有限なので、最後の伸びには大きな力が要ります。`]],
          set: { x: snap(x, 0.05, 0, 20), poly: pi },
        };
      }
      if (form === 1) {
        return {
          q: ['Expand the Langevin function $\\mathcal L(x) = \\coth x - 1/x$ for small $x$, keeping the terms in $x$ and $x^3$.', 'ランジュバン関数 $\\mathcal L(x) = \\coth x - 1/x$ を小さな $x$ について展開し、$x$ と $x^3$ の項まで求めてください。'],
          a: { type: 'expr', v: 'x/3 - x^3/45', vars: ['x'], dom: { x: [0.2, 1.5] }, lhs: ['$\\mathcal L(x) \\approx$', '$\\mathcal L(x) \\approx$'] },
          hint: ['Use $\\coth x = 1/x + x/3 - x^3/45 + \\cdots$.', '$\\coth x = 1/x + x/3 - x^3/45 + \\cdots$ を使います。'],
          sol: [['The $1/x$ terms cancel, leaving $\\mathcal L(x) = x/3 - x^3/45 + 2x^5/945 - \\cdots$.', '$1/x$ の項が打ち消し合い、$\\mathcal L(x) = x/3 - x^3/45 + 2x^5/945 - \\cdots$ が残ります。'], ['The linear term is the Gaussian spring; the negative cubic term is the first sign that the chain cannot stretch forever.', '線形の項がガウスのばねで、負の 3 次の項は、鎖がいくらでも伸びることはできないという最初の兆しです。']],
        };
      }
      return {
        q: ['A rubber network has nominal stress $\\sigma = nkT(\\lambda - \\lambda^{-2})$ under uniaxial stretch at constant volume. Find the true stress (force per current area) as a function of $\\lambda$, in units of $nkT$.', '体積一定の 1 軸伸長で、ゴムの網目の公称応力は $\\sigma = nkT(\\lambda - \\lambda^{-2})$ です。真応力（現在の断面積あたりの力）を $\\lambda$ の関数として、$nkT$ を単位にして求めてください。'],
        a: { type: 'expr', v: 'l^2 - 1/l', vars: ['l'], dom: { l: [0.5, 3] }, lhs: ['$\\sigma_{\\rm true}/nkT =$ (write $\\lambda$ as l)', '$\\sigma_{\\rm true}/nkT =$（$\\lambda$ は l と書いてください）'] },
        hint: ['At constant volume the cross-section shrinks to $A_0/\\lambda$.', '体積一定なので、断面積は $A_0/\\lambda$ に縮みます。'],
        sol: [['Force over current area is the nominal stress times $\\lambda$, because the area is $A_0/\\lambda$.', '断面積が $A_0/\\lambda$ なので、現在の断面積あたりの力は公称応力の $\\lambda$ 倍です。'], ['$\\sigma_{\\rm true} = nkT(\\lambda^2 - \\lambda^{-1})$, which grows like $\\lambda^2$ at large stretch.', '$\\sigma_{\\rm true} = nkT(\\lambda^2 - \\lambda^{-1})$ で、大きな伸びでは $\\lambda^2$ のように増えます。']],
        set: { lam: 2 },
      };
    },
  ];

  /* ---------------- soft-dlvo-colloids ---------------- */
  Q['soft-dlvo-colloids'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([1, 3, 10, 30, 100, 300]), z = r.int(1, 2), d = debye(c / 1000, z);
        return {
          q: [`What is the Debye length in water at 25 °C for ${c} mM of a ${z}:${z} salt? In nm.`, `25 °C の水中で、${z}:${z} 塩 ${c} mM のデバイ長はいくらですか。nm で答えてください。`],
          a: { type: 'num', v: d, rel: 0.01, unit: ['nm', 'nm'] },
          hint: ['For a 1:1 salt in water $\\kappa^{-1} \\approx 0.304/\\sqrt{c/\\mathrm{M}}$ nm; a $z$:$z$ salt divides it by $z$.', '水中の 1:1 塩では $\\kappa^{-1} \\approx 0.304/\\sqrt{c/\\mathrm{M}}$ nm で、$z$:$z$ 塩ではそれが $z$ で割られます。'],
          sol: [[`$\\kappa^{-1} = 0.304/(${z}\\sqrt{${n(c / 1000, 3)}})$ nm.`, `$\\kappa^{-1} = 0.304/(${z}\\sqrt{${n(c / 1000, 3)}})$ nm です。`], [`$\\kappa^{-1} = ${n(d, 3)}$ nm, the range over which the ion cloud screens the surface charge.`, `$\\kappa^{-1} = ${n(d, 3)}$ nm で、イオンの雲が表面電荷を遮蔽する距離です。`]],
          set: { lc: snap(Math.log10(c), 0.05, -1, 3), z },
        };
      }
      if (form === 1) {
        const z = r.int(2, 3);
        return {
          q: [`By Schulze and Hardy's rule, the critical coagulation concentration of a ${z}:${z} salt is what fraction of that of a 1:1 salt, at high surface potential?`, `シュルツェ・ハーディの規則によると、高い表面電位では、${z}:${z} 塩の臨界凝集濃度は 1:1 塩の何倍ですか。`],
          a: { type: 'num', v: z ** -6, rel: 0.005, show: `1/${z ** 6}` },
          hint: ['The rule is $c_{\\rm ccc} \\propto z^{-6}$.', '規則は $c_{\\rm ccc} \\propto z^{-6}$ です。'],
          sol: [[`$${z}^{-6} = 1/${z ** 6}$.`, `$${z}^{-6} = 1/${z ** 6}$ です。`], [`So about $${sig(z ** -6, 3)}$: a little ${z === 2 ? 'magnesium sulfate' : 'trivalent salt'} does what a great deal of table salt does, which is why alum clears muddy water.`, `したがって約 $${sig(z ** -6, 3)}$ 倍です。少量の${z === 2 ? '硫酸マグネシウム' : '3 価の塩'}が大量の食塩と同じはたらきをします。ミョウバンが濁った水を澄ませるのはこのためです。`]],
          set: { z },
        };
      }
      const up = r.chance(0.5);
      return {
        q: [up ? 'Salt is added to a stable colloid. What happens to the double-layer barrier between two particles?' : 'A colloid is diluted with pure water, lowering its salt concentration. What happens to the barrier?', up ? '安定なコロイドに塩を加えます。2 つの粒子の間の二重層の障壁はどうなりますか。' : 'コロイドを純水で薄めて塩濃度を下げます。障壁はどうなりますか。'],
        a: { type: 'choice', opts: [['it falls, because the Debye length shrinks', 'デバイ長が縮むので下がる'], ['it rises, because the Debye length grows', 'デバイ長が伸びるので上がる'], ['it rises, because more ions add more charge to the surfaces', 'イオンが増えて表面の電荷が増えるので上がる'], ['nothing, because the van der Waals force does not depend on salt', 'ファンデルワールス力は塩によらないので変わらない']], v: up ? 0 : 1 },
        hint: ['Salt sets $\\kappa$, and the repulsion decays as $e^{-\\kappa h}$.', '塩が $\\kappa$ を決め、斥力は $e^{-\\kappa h}$ のように減衰します。'],
        sol: [['$\\kappa^2 \\propto c$, so salt makes the double layer thinner and the repulsion shorter ranged, while the van der Waals attraction is unchanged.', '$\\kappa^2 \\propto c$ なので、塩は二重層を薄くし、斥力の届く距離を短くします。ファンデルワールス引力は変わりません。'], [up ? 'The barrier falls, and at the critical coagulation concentration it disappears.' : 'The barrier rises and the colloid becomes more stable.', up ? '障壁は下がり、臨界凝集濃度で消えます。' : '障壁は上がり、コロイドはより安定になります。']],
        set: { lc: up ? 2.2 : 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.pick([0.5, 1, 2, 4]), a = r.pick([50, 100, 200, 500]), h = r.pick([1, 2, 5, 10]), V = (A * 1e-20 * a * 1e-9) / (12 * h * 1e-9) / KT;
        return {
          q: [`Two spheres of radius $a = ${a}$ nm with Hamaker constant $A = ${A} \\times 10^{-20}$ J are $h = ${h}$ nm apart. Using the close-approach form $V = -Aa/12h$, what is the van der Waals energy in units of $kT$ at 25 °C?`, `半径 $a = ${a}$ nm、ハマカー定数 $A = ${A} \\times 10^{-20}$ J の 2 つの球が $h = ${h}$ nm 離れています。近距離の式 $V = -Aa/12h$ を使うと、25 °C でのファンデルワールスのエネルギーは $kT$ を単位としていくらですか。`],
          a: { type: 'num', v: -V, rel: 0.01 },
          hint: ['$kT = 4.116 \\times 10^{-21}$ J at 25 °C; $a/h$ is a pure number.', '25 °C で $kT = 4.116 \\times 10^{-21}$ J で、$a/h$ は無次元の数です。'],
          sol: [[`$Aa/12h = ${A} \\times 10^{-20} \\times ${a}/(12 \\times ${h})$ J $= ${sig(V * KT, 3)}$ J.`, `$Aa/12h = ${A} \\times 10^{-20} \\times ${a}/(12 \\times ${h})$ J $= ${sig(V * KT, 3)}$ J です。`], [`Dividing by $kT$: $V = ${n(-V, 2)}\\,kT$, ${V > 10 ? 'far deeper than thermal energy, so particles that get this close stay stuck' : 'comparable with thermal energy at this range'}.`, `$kT$ で割ると $V = ${n(-V, 2)}\\,kT$ です。${V > 10 ? '熱エネルギーよりはるかに深いので、ここまで近づいた粒子はくっついたままです' : 'この距離では熱エネルギーと同じ程度です'}。`]],
        };
      }
      if (form === 1) {
        const Vb = r.pick([10, 15, 20, 25]), ka = r.pick([20, 50, 100, 200]), W = Math.exp(Vb) / (2 * ka);
        return {
          q: [`For a barrier much higher than $kT$ and narrow compared with the particle, Reerink and Overbeek's estimate is $W \\approx e^{V_{\\max}/kT}/(2\\kappa a)$. Find $\\log_{10} W$ for $V_{\\max} = ${Vb}\\,kT$ and $\\kappa a = ${ka}$.`, `障壁が $kT$ よりずっと高く、粒子に比べて幅が狭いとき、リーリンクとオーバービークの見積もりは $W \\approx e^{V_{\\max}/kT}/(2\\kappa a)$ です。$V_{\\max} = ${Vb}\\,kT$、$\\kappa a = ${ka}$ のときの $\\log_{10} W$ を求めてください。`],
          a: { type: 'num', v: Math.log10(W), tol: 0.02 },
          hint: ['$\\log_{10} e^{V} = V/\\ln 10$.', '$\\log_{10} e^{V} = V/\\ln 10$ です。'],
          sol: [[`$\\log_{10} W = ${Vb}/2.3026 - \\log_{10}(${2 * ka})$ $= ${n(Vb / Math.LN10, 3)} - ${n(Math.log10(2 * ka), 3)}$.`, `$\\log_{10} W = ${Vb}/2.3026 - \\log_{10}(${2 * ka})$ $= ${n(Vb / Math.LN10, 3)} - ${n(Math.log10(2 * ka), 3)}$ です。`], [`$\\log_{10} W = ${n(Math.log10(W), 2)}$: each extra $kT$ of barrier multiplies the lifetime of the dispersion by $e$.`, `$\\log_{10} W = ${n(Math.log10(W), 2)}$ です。障壁が $kT$ 一つ分高くなるごとに、分散の寿命は $e$ 倍になります。`]],
        };
      }
      const z = r.int(1, 3), c = r.pick([0.5, 1, 5, 10, 50]), d = debye(c / 1000, z), h0 = r.pick([1, 2, 3, 5, 8]), h = h0 / d > 6 ? Math.max(0.1, Math.round(3 * d * 10) / 10) : h0, fr = Math.exp(-h / d);
      return {
        q: [`In ${c} mM of a ${z}:${z} salt, by what factor has the double-layer repulsion fallen at a gap of $${n(h, 2)}$ nm compared with contact ($h = 0$)? Use the Debye length from $0.304/(z\\sqrt{c/\\mathrm M})$ nm.`, `${z}:${z} 塩 ${c} mM の中で、すき間 $${n(h, 2)}$ nm での二重層の斥力は、接触（$h = 0$）に比べて何倍に下がっていますか。デバイ長は $0.304/(z\\sqrt{c/\\mathrm M})$ nm から求めてください。`],
        a: { type: 'num', v: fr, rel: 0.02 },
        hint: ['The repulsion goes as $e^{-\\kappa h}$.', '斥力は $e^{-\\kappa h}$ のように変わります。'],
        sol: [[`$\\kappa^{-1} = ${n(d, 3)}$ nm, so $\\kappa h = ${n(h / d, 2)}$.`, `$\\kappa^{-1} = ${n(d, 3)}$ nm なので $\\kappa h = ${n(h / d, 2)}$ です。`], [`$e^{-\\kappa h} = ${sig(fr, 3)}$: the repulsion is effectively gone a few Debye lengths out.`, `$e^{-\\kappa h} = ${sig(fr, 3)}$ です。デバイ長の数倍離れると、斥力は実質的になくなります。`]],
        set: { lc: snap(Math.log10(c), 0.05, -1, 3), z },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.pick([0.5, 1, 2, 3]), z = r.int(1, 3), k = (384 * PI * EPS * (KT / (z * QE)) ** 2) / (Math.E * A * 1e-20), c = (k * k * EPS * KT) / (2 * z * z * QE * QE * NA);
        return {
          q: [`In the flat-plate (Derjaguin) limit at high surface potential, where $\\tanh(ze\\psi_0/4kT) \\to 1$, the barrier vanishes when $\\kappa = 384\\pi\\varepsilon (kT/ze)^2/(eA)$, with $e$ here Euler's number. For $A = ${A} \\times 10^{-20}$ J, water at 25 °C ($\\varepsilon = 78.4\\varepsilon_0$) and a ${z}:${z} salt, what is the critical coagulation concentration in mM?`, `高い表面電位で $\\tanh(ze\\psi_0/4kT) \\to 1$ となる平板（デルヤーギン）の極限では、$\\kappa = 384\\pi\\varepsilon (kT/ze)^2/(eA)$ で障壁が消えます。ここで $e$ はネイピア数です。$A = ${A} \\times 10^{-20}$ J、25 °C の水（$\\varepsilon = 78.4\\varepsilon_0$）、${z}:${z} 塩のとき、臨界凝集濃度は何 mM ですか。`],
          a: { type: 'num', v: c, rel: 0.02, unit: ['mM', 'mM'] },
          hint: ['Find $\\kappa$, then invert $\\kappa^2 = 2z^2e^2N_Ac/(\\varepsilon kT)$.', '$\\kappa$ を求め、$\\kappa^2 = 2z^2e^2N_Ac/(\\varepsilon kT)$ を逆に解きます。'],
          sol: [[`$\\kappa = ${sig(k, 3)}$ m$^{-1}$, a Debye length of $${n(1e9 / k, 3)}$ nm.`, `$\\kappa = ${sig(k, 3)}$ m$^{-1}$ で、デバイ長は $${n(1e9 / k, 3)}$ nm です。`], [`$c = \\varepsilon kT\\kappa^2/(2z^2e^2N_A) = ${sig(c, 3)}$ mM.`, `$c = \\varepsilon kT\\kappa^2/(2z^2e^2N_A) = ${sig(c, 3)}$ mM です。`], [`Because $c \\propto 1/(A^2z^6)$, a stickier material or a more highly charged ion coagulates the colloid with far less salt. Real colloids rarely reach this limit, so their critical concentrations are lower than this.`, `$c \\propto 1/(A^2z^6)$ なので、くっつきやすい物質や価数の高いイオンでは、はるかに少ない塩でコロイドが凝集します。実際のコロイドがこの極限に達することはまれで、臨界濃度はこれより低くなります。`]],
          set: { z },
        };
      }
      if (form === 1) {
        return {
          q: ['Near the critical coagulation concentration the interaction is approximately $V(h) = Be^{-\\kappa h} - C/h$. At the CCC the barrier top touches zero: $V = 0$ and $V\' = 0$ at the same gap. Find that gap as a function of $\\kappa$ (write $\\kappa$ as k).', '臨界凝集濃度の近くでは、相互作用はおよそ $V(h) = Be^{-\\kappa h} - C/h$ です。臨界凝集濃度では障壁の頂上がちょうど 0 に触れ、同じすき間で $V = 0$ と $V\' = 0$ が成り立ちます。そのすき間を $\\kappa$ の関数として求めてください（$\\kappa$ は k と書いてください）。'],
          a: { type: 'expr', v: '1/k', vars: ['k'], dom: { k: [0.3, 3] }, lhs: ['$h =$', '$h =$'] },
          hint: ['From $V = 0$, $Be^{-\\kappa h} = C/h$; substitute into $V\' = 0$.', '$V = 0$ から $Be^{-\\kappa h} = C/h$ です。これを $V\' = 0$ に代入します。'],
          sol: [['$V\' = -\\kappa Be^{-\\kappa h} + C/h^2 = 0$, and $V = 0$ gives $Be^{-\\kappa h} = C/h$.', '$V\' = -\\kappa Be^{-\\kappa h} + C/h^2 = 0$ で、$V = 0$ から $Be^{-\\kappa h} = C/h$ です。'], ['So $-\\kappa C/h + C/h^2 = 0$, that is $h = 1/\\kappa$: particles start to stick when the barrier sits one Debye length from contact, which leads directly to the Schulze-Hardy rule.', 'したがって $-\\kappa C/h + C/h^2 = 0$、つまり $h = 1/\\kappa$ です。障壁が接触からデバイ長一つ分のところにあるときに粒子がくっつき始め、ここからシュルツェ・ハーディの規則が直接導かれます。']],
        };
      }
      const d = r.pick([0.5, 1, 2, 3, 5, 10]), c = (0.304 / d) ** 2 * 1000;
      return {
        q: [`What concentration of a 1:1 salt gives a Debye length of ${d} nm in water at 25 °C? In mM.`, `25 °C の水中でデバイ長を ${d} nm にする 1:1 塩の濃度はいくらですか。mM で答えてください。`],
        a: { type: 'num', v: c, rel: 0.01, unit: ['mM', 'mM'] },
        hint: ['Invert $\\kappa^{-1} = 0.304/\\sqrt{c/\\mathrm M}$ nm.', '$\\kappa^{-1} = 0.304/\\sqrt{c/\\mathrm M}$ nm を逆に解きます。'],
        sol: [[`$c = (0.304/${d})^2$ M $= ${sig(c / 1000, 3)}$ M.`, `$c = (0.304/${d})^2$ M $= ${sig(c / 1000, 3)}$ M です。`], [`That is $${sig(c, 3)}$ mM. Halving the Debye length takes four times the salt, which is why colloids tolerate small additions but not seawater.`, `つまり $${sig(c, 3)}$ mM です。デバイ長を半分にするには 4 倍の塩が要ります。コロイドが少しの塩には耐えても海水には耐えられないのはこのためです。`]],
        set: { lc: snap(Math.log10(c), 0.05, -1, 3), z: 1 },
      };
    },
  ];

  /* ---------------- soft-nematic-order ---------------- */
  const TC6 = 0.220194;   // Maier-Saupe k T_NI / (z eps)
  Q['soft-nematic-order'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const th = r.pick([0, 10, 20, 30, 40, 45, 60, 70, 90]), v = P2(Math.cos((th * PI) / 180));
        return {
          q: [`A rod makes an angle of ${th}° with the director. What is $P_2(\\cos\\theta) = \\tfrac12(3\\cos^2\\theta - 1)$ for it? Give three decimals.`, `棒が配向ベクトルと ${th}° の角をなしています。この棒の $P_2(\\cos\\theta) = \\tfrac12(3\\cos^2\\theta - 1)$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['Square the cosine first.', 'まず余弦を 2 乗します。'],
          sol: [[`$\\cos^2 ${th}^\\circ = ${n(Math.cos((th * PI) / 180) ** 2, 4)}$.`, `$\\cos^2 ${th}^\\circ = ${n(Math.cos((th * PI) / 180) ** 2, 4)}$ です。`], [`$P_2 = ${n(v, 3)}$${th === 90 ? ': a rod at right angles counts against the order' : th < 54 ? ': it adds to the order' : ': past the magic angle it counts against the order'}.`, `$P_2 = ${n(v, 3)}$ です${th === 90 ? '。直角を向いた棒は秩序を下げます' : th < 54 ? '。秩序に寄与します' : '。マジック角を過ぎているので秩序を下げます'}。`]],
        };
      }
      if (form === 1) {
        return {
          q: ['At what angle to the director (in degrees) does $P_2(\\cos\\theta)$ vanish?', '配向ベクトルとなす角が何度のとき、$P_2(\\cos\\theta)$ は 0 になりますか。'],
          a: { type: 'num', v: (Math.acos(1 / Math.sqrt(3)) * 180) / PI, tol: 0.05, unit: ['°', '°'] },
          hint: ['Set $3\\cos^2\\theta = 1$.', '$3\\cos^2\\theta = 1$ とおきます。'],
          sol: [['$\\cos\\theta = 1/\\sqrt3$, so $\\theta = \\arccos(1/\\sqrt3)$.', '$\\cos\\theta = 1/\\sqrt3$ なので $\\theta = \\arccos(1/\\sqrt3)$ です。'], ['$\\theta = 54.74^\\circ$, the magic angle of NMR, where dipolar couplings between aligned molecules also vanish.', '$\\theta = 54.74^\\circ$ で、NMR のマジック角です。ここでは、そろった分子どうしの双極子結合も消えます。']],
        };
      }
      const k = r.int(0, 2), opts = [['$S = 1$', '$S = 1$'], ['$S = 0$', '$S = 0$'], ['$S = -1/2$', '$S = -1/2$'], ['$S = 1/2$', '$S = 1/2$']];
      const cases = [['all rods are exactly parallel to the director', 'すべての棒が配向ベクトルにちょうど平行'], ['the rods point in random directions', '棒が無作為な向きを向いている'], ['every rod lies in the plane perpendicular to the director, at random within it', 'すべての棒が配向ベクトルに垂直な平面内にあり、その中で無作為な向きを向いている']];
      return {
        q: [`What is the order parameter $S$ when ${cases[k][0]}?`, `${cases[k][1]}とき、秩序変数 $S$ はいくらですか。`],
        a: { type: 'choice', opts, v: k === 0 ? 0 : k === 1 ? 1 : 2, fixed: true },
        hint: ['Average $\\tfrac12(3\\cos^2\\theta - 1)$; for random directions $\\langle\\cos^2\\theta\\rangle = 1/3$.', '$\\tfrac12(3\\cos^2\\theta - 1)$ を平均します。無作為な向きでは $\\langle\\cos^2\\theta\\rangle = 1/3$ です。'],
        sol: [[k === 0 ? '$\\cos\\theta = 1$ for every rod, so $P_2 = 1$.' : k === 1 ? '$\\langle\\cos^2\\theta\\rangle = 1/3$, so $\\langle P_2\\rangle = 0$.' : '$\\cos\\theta = 0$ for every rod, so $P_2 = -1/2$.', k === 0 ? 'すべての棒で $\\cos\\theta = 1$ なので $P_2 = 1$ です。' : k === 1 ? '$\\langle\\cos^2\\theta\\rangle = 1/3$ なので $\\langle P_2\\rangle = 0$ です。' : 'すべての棒で $\\cos\\theta = 0$ なので $P_2 = -1/2$ です。'], [k === 2 ? 'Negative $S$ describes rods avoiding an axis, as in some discotic phases.' : 'These are the two ends of the scale used in the figure.', k === 2 ? '負の $S$ は、棒がある軸を避ける状態を表し、ディスコチック相の一部に見られます。' : 'これが図で使っている尺度の両端です。']],
        ...(k < 2 ? { set: { T: k === 0 ? 0.4 : 1.6 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = r.pick([4, 6, 8, 12]), Tc = TC6 * z;
        return {
          q: [`Maier-Saupe mean field gives $kT_{NI} = 0.2202\\,z\\varepsilon$ for rods with $z$ neighbors and pair energy $-\\varepsilon P_2$. What is $kT_{NI}/\\varepsilon$ for a lattice with $z = ${z}$?`, `マイヤー・ザウペの平均場は、隣が $z$ 個でペアのエネルギーが $-\\varepsilon P_2$ の棒について $kT_{NI} = 0.2202\\,z\\varepsilon$ を与えます。$z = ${z}$ の格子では $kT_{NI}/\\varepsilon$ はいくらですか。`],
          a: { type: 'num', v: Tc, rel: 0.003 },
          hint: ['Mean field sees only the total field $z\\varepsilon S$ from the neighbors.', '平均場が見るのは、隣の棒からの場の合計 $z\\varepsilon S$ だけです。'],
          sol: [[`$kT_{NI}/\\varepsilon = 0.2202 \\times ${z}$.`, `$kT_{NI}/\\varepsilon = 0.2202 \\times ${z}$ です。`], [`$${n(Tc, 4)}$${z === 6 ? ', against 1.1232 from simulation of the cubic lattice' : ''}; mean field always grows in proportion to the number of neighbors.`, `$${n(Tc, 4)}$ です${z === 6 ? '。立方格子のシミュレーションでは 1.1232 です' : ''}。平均場の値は常に隣の数に比例して増えます。`]],
          ...(z === 6 ? { set: { T: 1.32 } } : {}),
        };
      }
      if (form === 1) {
        const p = r.pick([0.2, 0.4, 0.5, 0.6, 0.8]), S = p - (1 - p) / 2;
        return {
          q: [`In a crude picture, a fraction ${p} of the rods point exactly along the director and the rest lie flat in the perpendicular plane. What is $S$?`, `大まかな描像として、棒の ${p} の割合が配向ベクトルにちょうど沿って向き、残りは垂直な平面内に寝ているとします。$S$ はいくらですか。`],
          a: { type: 'num', v: S, tol: 0.002 },
          hint: ['$P_2 = 1$ along the director and $-1/2$ perpendicular to it; average with the fractions as weights.', '配向ベクトルに沿うと $P_2 = 1$、垂直だと $-1/2$ です。割合を重みとして平均します。'],
          sol: [[`$S = ${p} \\times 1 + ${n(1 - p, 1)} \\times (-\\tfrac12)$.`, `$S = ${p} \\times 1 + ${n(1 - p, 1)} \\times (-\\tfrac12)$ です。`], [`$S = ${n(S, 3)}$. A real nematic near its transition has $S \\approx 0.3$ to $0.4$, so most rods are only loosely aligned.`, `$S = ${n(S, 3)}$ です。転移近くの実際のネマチックは $S \\approx 0.3$ から $0.4$ なので、ほとんどの棒はゆるくそろっているだけです。`]],
        };
      }
      const z = r.pick([4, 6, 8]);
      return {
        q: [`In the Lebwohl-Lasher model each rod has $z = ${z}$ neighbors and each pair contributes $-\\varepsilon P_2(\\cos\\theta_{ij})$. What is the energy per rod, in units of $\\varepsilon$, of the perfectly ordered state?`, `レボール・ラッシャー模型で、各棒は $z = ${z}$ 個の隣をもち、各ペアは $-\\varepsilon P_2(\\cos\\theta_{ij})$ を与えます。完全に秩序のある状態での棒 1 本あたりのエネルギーは、$\\varepsilon$ を単位としていくらですか。`],
        a: { type: 'num', v: -z / 2, tol: 0.001 },
        hint: ['Each bond is shared by two rods.', 'それぞれの結合は 2 本の棒に共有されています。'],
        sol: [[`There are $z/2 = ${z / 2}$ bonds per rod, each with $P_2(1) = 1$.`, `棒 1 本あたりの結合は $z/2 = ${z / 2}$ 本で、それぞれ $P_2(1) = 1$ です。`], [`$E/N = ${-z / 2}\\,\\varepsilon$; in the random state the average is 0, so melting the order costs $${z / 2}\\,\\varepsilon$ per rod.`, `$E/N = ${-z / 2}\\,\\varepsilon$ です。無作為な状態では平均は 0 なので、秩序をとかすには 1 本あたり $${z / 2}\\,\\varepsilon$ が必要です。`]],
        ...(z === 6 ? { set: { T: 0.4 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: ['In mean field each rod feels the potential $-mkT\\,P_2(\\cos\\theta)$. For a weak field, find $S = \\langle P_2\\rangle$ to first order in $m$.', '平均場では、各棒はポテンシャル $-mkT\\,P_2(\\cos\\theta)$ を感じます。弱い場について、$S = \\langle P_2\\rangle$ を $m$ の 1 次まで求めてください。'],
          a: { type: 'expr', v: 'm/5', vars: ['m'], dom: { m: [0.05, 0.5] }, lhs: ['$S \\approx$', '$S \\approx$'] },
          hint: ['Expand $e^{mP_2} \\approx 1 + mP_2$ and use $\\int_0^1 P_2^2\\,dx = 1/5$.', '$e^{mP_2} \\approx 1 + mP_2$ と展開し、$\\int_0^1 P_2^2\\,dx = 1/5$ を使います。'],
          sol: [['$\\langle P_2\\rangle \\approx \\int_0^1 P_2(1 + mP_2)\\,dx \\big/ \\int_0^1 (1 + mP_2)\\,dx$, with $\\int_0^1 P_2\\,dx = 0$.', '$\\int_0^1 P_2\\,dx = 0$ なので $\\langle P_2\\rangle \\approx \\int_0^1 P_2(1 + mP_2)\\,dx \\big/ \\int_0^1 (1 + mP_2)\\,dx$ です。'], ['$S \\approx m/5$. With $m = zS\\varepsilon/kT$ this reads $S = (z\\varepsilon/5kT)S$, so the isotropic state becomes unstable at $kT = z\\varepsilon/5$, below the first-order transition.', '$S \\approx m/5$ です。$m = zS\\varepsilon/kT$ とおくと $S = (z\\varepsilon/5kT)S$ となり、等方状態は 1 次転移より低い $kT = z\\varepsilon/5$ で不安定になります。']],
        };
      }
      if (form === 1) {
        const z = r.pick([4, 6, 8, 12]);
        return {
          q: [`Linearized mean field gives $S = (z\\varepsilon/5kT)\\,S$. Below what $kT/\\varepsilon$ can a supercooled isotropic liquid on a lattice with $z = ${z}$ no longer survive?`, `線形化した平均場では $S = (z\\varepsilon/5kT)\\,S$ です。$z = ${z}$ の格子で、過冷却された等方相の液体が存在できなくなるのは $kT/\\varepsilon$ がいくらより下のときですか。`],
          a: { type: 'num', v: z / 5, rel: 0.002 },
          hint: ['A nonzero $S$ first solves the linear equation when the coefficient reaches 1.', '係数が 1 に達したとき、はじめて 0 でない $S$ が線形の式を満たします。'],
          sol: [[`The coefficient $z\\varepsilon/5kT$ equals 1 at $kT/\\varepsilon = ${z}/5$.`, `係数 $z\\varepsilon/5kT$ は $kT/\\varepsilon = ${z}/5$ で 1 になります。`], [`$kT/\\varepsilon = ${n(z / 5, 2)}$, below the mean-field transition $${n(TC6 * z, 4)}$: between them the isotropic liquid is metastable, the hallmark of a first-order transition.`, `$kT/\\varepsilon = ${n(z / 5, 2)}$ で、平均場の転移 $${n(TC6 * z, 4)}$ より下です。その間で等方相の液体は準安定で、これが 1 次転移の特徴です。`]],
          ...(z === 6 ? { set: { T: 1.2 } } : {}),
        };
      }
      const Tk = r.pick([308, 320, 335, 350, 400]), kB = 8.617333e-5, eps = (kB * Tk) / 1.1232 * 1000;
      return {
        q: [`A nematic clears at $T_{NI} = ${Tk}$ K. Treating it as a Lebwohl-Lasher lattice with $kT_{NI} = 1.1232\\,\\varepsilon$, estimate the pair energy $\\varepsilon$ in meV.`, `あるネマチックは $T_{NI} = ${Tk}$ K で透明になります。$kT_{NI} = 1.1232\\,\\varepsilon$ のレボール・ラッシャー格子とみなして、ペアのエネルギー $\\varepsilon$ を meV で見積もってください。`],
        a: { type: 'num', v: eps, rel: 0.005, unit: ['meV', 'meV'] },
        hint: ['$k = 8.617 \\times 10^{-5}$ eV/K.', '$k = 8.617 \\times 10^{-5}$ eV/K です。'],
        sol: [[`$kT_{NI} = 8.617 \\times 10^{-5} \\times ${Tk} = ${n(kB * Tk * 1000, 2)}$ meV.`, `$kT_{NI} = 8.617 \\times 10^{-5} \\times ${Tk} = ${n(kB * Tk * 1000, 2)}$ meV です。`], [`$\\varepsilon = ${n(kB * Tk * 1000, 2)}/1.1232 = ${n(eps, 2)}$ meV. Using mean field ($1.3212$) instead would give $${n((kB * Tk * 1000) / 1.3212, 2)}$ meV, too small by 15%.`, `$\\varepsilon = ${n(kB * Tk * 1000, 2)}/1.1232 = ${n(eps, 2)}$ meV です。代わりに平均場（$1.3212$）を使うと $${n((kB * Tk * 1000) / 1.3212, 2)}$ meV となり、15% 小さすぎます。`]],
        set: { T: 1.12 },
      };
    },
  ];
})();
