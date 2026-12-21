'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const DEG = Math.PI / 180;
  const mp = 0.93827, mpi = 0.13957, mmu = 0.10566, mK = 0.49368, mLam = 1.11568, mD = 1.86484, mDp = 1.86966, mpi0 = 0.13498;
  const lam = (a, b, c) => a * a + b * b + c * c - 2 * a * b - 2 * a * c - 2 * b * c;
  const pst = (M, m1, m2) => Math.sqrt(lam(M * M, m1 * m1, m2 * m2)) / (2 * M);
  const est = (M, m1, m2) => (M * M + m1 * m1 - m2 * m2) / (2 * M);
  const DK = [
    { M: mLam, m1: mp, m2: mpi, t: ['\\Lambda', 'p', '\\pi^-'], dec: 0 },
    { M: mpi, m1: mmu, m2: 0, t: ['\\pi^+', '\\mu^+', '\\nu_\\mu'], dec: 1 },
    { M: mK, m1: mmu, m2: 0, t: ['K^+', '\\mu^+', '\\nu_\\mu'], dec: 2 },
    { M: mD, m1: mK, m2: mpi, t: ['D^0', 'K^-', '\\pi^+'], dec: 3 },
  ];
  const dn = (d) => `$${d.t[0]} \\to ${d.t[1]}${d.t[2]}$`;

  /* ---------------- two-body-decay ---------------- */
  Q['two-body-decay'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.pick([DK[1], DK[2]]), p = pst(d.M, d.m1, 0) * 1000;
        return {
          q: [`In ${dn(d)} at rest ($M = ${n(d.M * 1000, 2)}$ MeV, $m_\\mu = ${n(mmu * 1000, 2)}$ MeV, massless neutrino), what momentum does the muon carry? In MeV/c, two decimals.`, `静止した ${dn(d)}（$M = ${n(d.M * 1000, 2)}$ MeV、$m_\\mu = ${n(mmu * 1000, 2)}$ MeV、ニュートリノは質量ゼロ）で、ミューオンがもつ運動量はいくらですか。MeV/c で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: p, tol: 0.006, unit: ['MeV/c', 'MeV/c'] },
          hint: ['With one massless daughter, $p^* = (M^2 - m^2)/2M$.', '娘粒子の一方が質量ゼロなら、$p^* = (M^2 - m^2)/2M$ です。'],
          sol: [[`$p^* = (${n(d.M * 1000, 2)}^2 - ${n(mmu * 1000, 2)}^2)/(2 \\times ${n(d.M * 1000, 2)})$.`, `$p^* = (${n(d.M * 1000, 2)}^2 - ${n(mmu * 1000, 2)}^2)/(2 \\times ${n(d.M * 1000, 2)})$ です。`], [`$p^* = ${n(p, 2)}$ MeV/c, the same in every decay: a two-body decay at rest gives a single line, not a spectrum.`, `$p^* = ${n(p, 2)}$ MeV/c で、どの崩壊でも同じです。静止した 2 体崩壊はスペクトルではなく 1 本の線を与えます。`]],
          set: { dec: d.dec, p: 0 },
        };
      }
      const d = r.pick(DK), Pm = r.step(0.2, 5, 0.1), g = Math.sqrt(Pm * Pm + d.M * d.M) / d.M;
      return {
        q: [`A $${d.t[0]}$ ($M = ${n(d.M, 4)}$ GeV) has momentum $${n(Pm, 1)}$ GeV/c. What is its Lorentz factor $\\gamma$? Three decimals.`, `$${d.t[0]}$（$M = ${n(d.M, 4)}$ GeV）の運動量は $${n(Pm, 1)}$ GeV/c です。ローレンツ因子 $\\gamma$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: g, tol: 0.0006 },
        hint: ['$\\gamma = E/M$ with $E = \\sqrt{P^2 + M^2}$.', '$E = \\sqrt{P^2 + M^2}$ として $\\gamma = E/M$ です。'],
        sol: [[`$E = \\sqrt{${n(Pm, 1)}^2 + ${n(d.M, 4)}^2} = ${n(g * d.M, 4)}$ GeV.`, `$E = \\sqrt{${n(Pm, 1)}^2 + ${n(d.M, 4)}^2} = ${n(g * d.M, 4)}$ GeV です。`], [`$\\gamma = ${n(g * d.M, 4)}/${n(d.M, 4)} = ${n(g, 3)}$, and $\\beta = P/E = ${n(Pm / (g * d.M), 4)}$.`, `$\\gamma = ${n(g * d.M, 4)}/${n(d.M, 4)} = ${n(g, 3)}$ で、$\\beta = P/E = ${n(Pm / (g * d.M), 4)}$ です。`]],
        set: { dec: d.dec, p: Pm },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.pick(DK), Pm = r.step(0.3, 4, 0.1), ts = r.pick([0, 30, 60, 90, 120, 180]), E = Math.sqrt(Pm * Pm + d.M * d.M), b = Pm / E, g = E / d.M, ps = pst(d.M, d.m1, d.m2), Es = est(d.M, d.m1, d.m2), El = g * (Es + b * ps * Math.cos(ts * DEG));
        return {
          q: [`In ${dn(d)} the parent has momentum $${n(Pm, 1)}$ GeV/c and the $${d.t[1]}$ leaves at $\\theta^* = ${ts}^\\circ$ in the rest frame. What is its lab energy? In GeV, four decimals.`, `${dn(d)} で親粒子の運動量は $${n(Pm, 1)}$ GeV/c で、$${d.t[1]}$ は静止系で $\\theta^* = ${ts}^\\circ$ の向きに出ます。実験室系でのエネルギーはいくらですか。GeV で、小数第 4 位まで答えてください。`],
          a: { type: 'num', v: El, tol: 0.00006, unit: ['GeV', 'GeV'] },
          hint: ['$E = \\gamma(E^* + \\beta p^* \\cos\\theta^*)$.', '$E = \\gamma(E^* + \\beta p^* \\cos\\theta^*)$ です。'],
          sol: [[`$p^* = ${n(ps, 4)}$ GeV, $E^* = ${n(Es, 4)}$ GeV, $\\gamma = ${n(g, 4)}$, $\\beta = ${n(b, 4)}$.`, `$p^* = ${n(ps, 4)}$ GeV、$E^* = ${n(Es, 4)}$ GeV、$\\gamma = ${n(g, 4)}$、$\\beta = ${n(b, 4)}$ です。`], [`$E = ${n(g, 4)}(${n(Es, 4)} + ${n(b, 4)} \\times ${n(ps, 4)} \\times ${n(Math.cos(ts * DEG), 3)}) = ${n(El, 4)}$ GeV.`, `$E = ${n(g, 4)}(${n(Es, 4)} + ${n(b, 4)} \\times ${n(ps, 4)} \\times ${n(Math.cos(ts * DEG), 3)}) = ${n(El, 4)}$ GeV です。`]],
          set: { dec: d.dec, p: Pm, ts },
        };
      }
      const d = r.pick([DK[0], DK[3]]), Pm = r.step(1, 5, 0.5), which = r.int(1, 2), m = which === 1 ? d.m1 : d.m2, ps = pst(d.M, d.m1, d.m2), bg = Pm / d.M, s = ps / m / bg;
      if (s >= 1) return { q: [`In ${dn(d)} with parent momentum $${n(Pm, 1)}$ GeV/c, can the $${which === 1 ? d.t[1] : d.t[2]}$ go backward in the lab?`, `${dn(d)} で親粒子の運動量が $${n(Pm, 1)}$ GeV/c のとき、$${which === 1 ? d.t[1] : d.t[2]}$ は実験室系で後ろへ進めますか。`], a: { type: 'choice', fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']], v: 0 }, hint: ['Compare $p^*/m$ with $\\beta\\gamma = P/M$.', '$p^*/m$ と $\\beta\\gamma = P/M$ を比べます。'], sol: [[`$p^*/m = ${n(ps / m, 3)}$ and $\\beta\\gamma = ${n(bg, 3)}$.`, `$p^*/m = ${n(ps / m, 3)}$、$\\beta\\gamma = ${n(bg, 3)}$ です。`], ['The daughter is faster in the rest frame than the parent in the lab, so the ellipsoid encloses the origin: yes.', '娘粒子は静止系で、実験室系の親粒子より速いので、楕円体は原点を囲みます。はい、進めます。']], set: { dec: d.dec, p: Pm } };
      const th = Math.asin(s) / DEG;
      return {
        q: [`In ${dn(d)} with parent momentum $${n(Pm, 1)}$ GeV/c, what is the largest lab angle of the $${which === 1 ? d.t[1] : d.t[2]}$? In degrees, two decimals.`, `${dn(d)} で親粒子の運動量が $${n(Pm, 1)}$ GeV/c のとき、$${which === 1 ? d.t[1] : d.t[2]}$ の実験室系での最大の角度はいくらですか。度で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: th, tol: 0.006, unit: ['°', '°'] },
        hint: ['$\\sin\\theta_{\\max} = (p^*/m)/(\\beta\\gamma)$ with $\\beta\\gamma = P/M$.', '$\\beta\\gamma = P/M$ として $\\sin\\theta_{\\max} = (p^*/m)/(\\beta\\gamma)$ です。'],
        sol: [[`$p^* = ${n(ps, 4)}$ GeV, so $p^*/m = ${n(ps / m, 4)}$; $\\beta\\gamma = ${n(Pm, 1)}/${n(d.M, 4)} = ${n(bg, 4)}$.`, `$p^* = ${n(ps, 4)}$ GeV なので $p^*/m = ${n(ps / m, 4)}$、$\\beta\\gamma = ${n(Pm, 1)}/${n(d.M, 4)} = ${n(bg, 4)}$ です。`], [`$\\sin\\theta_{\\max} = ${n(s, 4)}$, $\\theta_{\\max} = ${n(th, 2)}^\\circ$: every such daughter lies inside this cone.`, `$\\sin\\theta_{\\max} = ${n(s, 4)}$、$\\theta_{\\max} = ${n(th, 2)}^\\circ$ で、このような娘粒子はすべてこの円錐の中にあります。`]],
        set: { dec: d.dec, p: Pm },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A particle of mass $M$ at rest decays to a particle of mass $m$ and a massless one. Write the momentum $p^*$ of either daughter in terms of $M$ and $m$.', '静止した質量 $M$ の粒子が、質量 $m$ の粒子と質量ゼロの粒子に崩壊します。どちらかの娘粒子の運動量 $p^*$ を $M$ と $m$ で書いてください。'],
        a: { type: 'expr', v: '(M^2-m^2)/(2*M)', vars: ['M', 'm'], dom: { M: [2, 4], m: [0.1, 1.5] }, lhs: ['$p^* =$', '$p^* =$'] },
        hint: ['Energy: $\\sqrt{p^2 + m^2} + p = M$.', 'エネルギー：$\\sqrt{p^2 + m^2} + p = M$ です。'],
        sol: [['$\\sqrt{p^2 + m^2} = M - p$; squaring gives $m^2 = M^2 - 2Mp$.', '$\\sqrt{p^2 + m^2} = M - p$ で、2 乗すると $m^2 = M^2 - 2Mp$ です。'], ['$p^* = (M^2 - m^2)/2M$; for $\\pi^+ \\to \\mu^+\\nu$ this is 29.8 MeV/c.', '$p^* = (M^2 - m^2)/2M$ で、$\\pi^+ \\to \\mu^+\\nu$ では 29.8 MeV/c です。']],
      };
      if (form === 1) {
        const d = DK[0], which = r.int(1, 2), m = which === 1 ? d.m1 : d.m2, ps = pst(d.M, d.m1, d.m2), Pc = (d.M * ps) / m;
        return {
          q: [`Above what $\\Lambda$ momentum can the $${which === 1 ? 'p' : '\\pi^-'}$ from $\\Lambda \\to p\\pi^-$ no longer go backward in the lab? In GeV/c, three decimals.`, `$\\Lambda \\to p\\pi^-$ の $${which === 1 ? 'p' : '\\pi^-'}$ が実験室系で後ろへ進めなくなるのは、$\\Lambda$ の運動量がいくらより大きいときですか。GeV/c で、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: Pc, tol: 0.0006, unit: ['GeV/c', 'GeV/c'] },
          hint: ['The ellipsoid just touches the origin when $\\beta\\gamma = p^*/m$, and $\\beta\\gamma = P/M$.', '楕円体がちょうど原点に触れるのは $\\beta\\gamma = p^*/m$ のときで、$\\beta\\gamma = P/M$ です。'],
          sol: [[`$p^* = ${n(ps, 4)}$ GeV, $p^*/m = ${n(ps / m, 4)}$.`, `$p^* = ${n(ps, 4)}$ GeV、$p^*/m = ${n(ps / m, 4)}$ です。`], [`$P = M p^*/m = ${n(d.M, 4)} \\times ${n(ps / m, 4)} = ${n(Pc, 3)}$ GeV/c; above it the ${which === 1 ? 'proton' : 'pion'} is confined to a forward cone.`, `$P = M p^*/m = ${n(d.M, 4)} \\times ${n(ps / m, 4)} = ${n(Pc, 3)}$ GeV/c で、それより上では${which === 1 ? '陽子' : 'パイ中間子'}は前方の円錐に閉じ込められます。`]],
          set: { dec: 0, p: Math.min(5, Math.round(Pc * 100) / 100) },
        };
      }
      const d = r.pick([DK[1], DK[2]]), Pm = r.step(0.5, 5, 0.5), E = Math.sqrt(Pm * Pm + d.M * d.M), b = Pm / E, g = E / d.M, ps = pst(d.M, d.m1, 0), w = 2 * g * b * ps;
      return {
        q: [`A beam of $${d.t[0]}$ of momentum $${n(Pm, 1)}$ GeV/c decays in flight to $\\mu^+\\nu_\\mu$. Over what range of energy, $E_{\\max} - E_{\\min}$, are the muons spread? In GeV, four decimals.`, `運動量 $${n(Pm, 1)}$ GeV/c の $${d.t[0]}$ のビームが飛行中に $\\mu^+\\nu_\\mu$ に崩壊します。ミューオンのエネルギーはどれだけの幅 $E_{\\max} - E_{\\min}$ に広がりますか。GeV で、小数第 4 位まで答えてください。`],
        a: { type: 'num', v: w, tol: 0.00006, unit: ['GeV', 'GeV'] },
        hint: ['$E$ is linear in $\\cos\\theta^*$; the ends are $\\cos\\theta^* = \\pm1$.', '$E$ は $\\cos\\theta^*$ の 1 次式で、両端は $\\cos\\theta^* = \\pm1$ です。'],
        sol: [[`$E_{\\max} - E_{\\min} = 2\\gamma\\beta p^* = 2 \\times ${n(g * b, 4)} \\times ${n(ps, 5)}$.`, `$E_{\\max} - E_{\\min} = 2\\gamma\\beta p^* = 2 \\times ${n(g * b, 4)} \\times ${n(ps, 5)}$ です。`], [`$= ${n(w, 4)}$ GeV, with every energy in between equally likely for an unpolarized parent.`, `$= ${n(w, 4)}$ GeV で、偏極していない親粒子なら、その間のどのエネルギーも同じ確からしさです。`]],
        set: { dec: d.dec, p: Pm },
      };
    },
  ];

  /* ---------------- threshold-energy ---------------- */
  const RX = [
    { ma: mp, mb: mp, sum: 4 * mp, t: 'pp \\to ppp\\bar p', rx: 0 },
    { ma: mp, mb: mp, sum: 2 * mp + mpi0, t: 'pp \\to pp\\pi^0', rx: 1 },
    { ma: mpi, mb: mp, sum: 0.49761 + mLam, t: '\\pi^- p \\to K^0\\Lambda', rx: 2 },
    { ma: mp, mb: mp, sum: 2 * mp + 2 * mpi, t: 'pp \\to pp\\pi^+\\pi^-', rx: null },
    { ma: mp, mb: mp, sum: mp + mLam + mK, t: 'pp \\to p\\Lambda K^+', rx: null },
  ];
  Q['threshold-energy'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const E = r.pick([10, 20, 50, 100, 400, 1000]), s = Math.sqrt(mp * mp * 2 + 2 * E * mp);
        return {
          q: [`A proton beam of total energy $${E}$ GeV hits protons at rest. What is $\\sqrt s$? In GeV, two decimals ($m_p = 0.938$ GeV).`, `全エネルギー $${E}$ GeV の陽子ビームが静止した陽子に当たります。$\\sqrt s$ はいくらですか。GeV で、小数第 2 位まで答えてください（$m_p = 0.938$ GeV）。`],
          a: { type: 'num', v: s, tol: 0.006, unit: ['GeV', 'GeV'] },
          hint: ['$s = 2m_p^2 + 2Em_p$.', '$s = 2m_p^2 + 2Em_p$ です。'],
          sol: [[`$s = 2 \\times 0.938^2 + 2 \\times ${E} \\times 0.938 = ${n(s * s, 3)}\\ \\mathrm{GeV^2}$.`, `$s = 2 \\times 0.938^2 + 2 \\times ${E} \\times 0.938 = ${n(s * s, 3)}\\ \\mathrm{GeV^2}$ です。`], [`$\\sqrt s = ${n(s, 2)}$ GeV, only ${n((100 * s) / (E + mp), 1)}% of the energy brought in.`, `$\\sqrt s = ${n(s, 2)}$ GeV で、持ち込んだエネルギーの ${n((100 * s) / (E + mp), 1)}% にすぎません。`]],
          set: { rx: 0, logE: Math.round(Math.log10(E) * 100) / 100 },
        };
      }
      const E = r.pick([3.5, 7, 45.6, 104.5, 3500, 6800]);
      return {
        q: [`Two beams of $${E}$ GeV each collide head on. What is $\\sqrt s$, in GeV?`, `それぞれ $${E}$ GeV の 2 本のビームが正面衝突します。$\\sqrt s$ は何 GeV ですか。`],
        a: { type: 'num', v: 2 * E, rel: 0.001, unit: ['GeV', 'GeV'] },
        hint: ['The total momentum is zero, so all the energy is available.', '全運動量はゼロなので、エネルギー全部が使えます。'],
        sol: [['$s = (E + E)^2 - 0^2$.', '$s = (E + E)^2 - 0^2$ です。'], [`$\\sqrt s = ${n(2 * E, 1)}$ GeV.`, `$\\sqrt s = ${n(2 * E, 1)}$ GeV です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), R = r.pick(RX), Eth = (R.sum ** 2 - R.ma ** 2 - R.mb ** 2) / (2 * R.mb);
      if (form === 0) return {
        q: [`What beam kinetic energy is needed for $${R.t}$ on a target at rest? In GeV, three decimals.`, `静止した標的で $${R.t}$ を起こすには、ビームの運動エネルギーはいくら必要ですか。GeV で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Eth - R.ma, tol: 0.0006, unit: ['GeV', 'GeV'] },
        hint: ['Set $s = (\\sum m_f)^2$, solve for the total beam energy, then subtract the beam’s rest energy.', '$s = (\\sum m_f)^2$ とおいてビームの全エネルギーを求め、ビームの静止エネルギーを引きます。'],
        sol: [[`$\\sum m_f = ${n(R.sum, 4)}$ GeV, so $E = (${n(R.sum, 4)}^2 - ${n(R.ma, 4)}^2 - ${n(R.mb, 4)}^2)/(2 \\times ${n(R.mb, 4)}) = ${n(Eth, 4)}$ GeV.`, `$\\sum m_f = ${n(R.sum, 4)}$ GeV なので、$E = (${n(R.sum, 4)}^2 - ${n(R.ma, 4)}^2 - ${n(R.mb, 4)}^2)/(2 \\times ${n(R.mb, 4)}) = ${n(Eth, 4)}$ GeV です。`], [`Kinetic energy $${n(Eth, 4)} - ${n(R.ma, 4)} = ${n(Eth - R.ma, 3)}$ GeV, against a mass increase of only $${n(R.sum - R.ma - R.mb, 3)}$ GeV.`, `運動エネルギーは $${n(Eth, 4)} - ${n(R.ma, 4)} = ${n(Eth - R.ma, 3)}$ GeV で、質量の増加はわずか $${n(R.sum - R.ma - R.mb, 3)}$ GeV です。`]],
        set: R.rx !== null ? { rx: R.rx } : undefined,
      };
      const Ec = R.sum / 2;
      return {
        q: [`For $${R.t}$ (equal beam particles), how many times more total beam energy does a fixed-target machine need than each beam of a symmetric collider? Two decimals.`, `$${R.t}$（ビーム粒子は同じ）について、固定標的の加速器は、対称な衝突型加速器の各ビームの何倍のビームの全エネルギーを必要としますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: Eth / Ec, tol: 0.006 },
        hint: ['Collider threshold: each beam carries $\\tfrac12\\sum m_f$.', '衝突型のしきい値では、各ビームが $\\tfrac12\\sum m_f$ を運びます。'],
        sol: [[`Fixed target: $E = ${n(Eth, 4)}$ GeV. Collider: $${n(Ec, 4)}$ GeV per beam.`, `固定標的：$E = ${n(Eth, 4)}$ GeV。衝突型：各ビーム $${n(Ec, 4)}$ GeV です。`], [`Ratio $${n(Eth / Ec, 2)}$; it grows without limit as the final mass increases.`, `比は $${n(Eth / Ec, 2)}$ で、終状態の質量が大きくなるにつれて限りなく大きくなります。`]],
        set: R.rx !== null ? { rx: R.rx } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A proton beam of total energy $x$ (GeV) hits protons at rest ($m_p = 0.938$ GeV). Write $\\sqrt s$ as a function of $x$.', '全エネルギー $x$（GeV）の陽子ビームが静止した陽子に当たります（$m_p = 0.938$ GeV）。$\\sqrt s$ を $x$ の関数として書いてください。'],
        a: { type: 'expr', v: 'sqrt(2*0.938^2+2*0.938*x)', vars: ['x'], dom: { x: [1, 50] }, lhs: ['$\\sqrt s =$', '$\\sqrt s =$'] },
        hint: ['$s = (p_a + p_b)^2 = m_a^2 + m_b^2 + 2E m_b$ for a target at rest.', '静止した標的では $s = (p_a + p_b)^2 = m_a^2 + m_b^2 + 2E m_b$ です。'],
        sol: [['$s = 2(0.938)^2 + 2(0.938)x$.', '$s = 2(0.938)^2 + 2(0.938)x$ です。'], ['$\\sqrt s = \\sqrt{1.760 + 1.876x}$, which grows only like $\\sqrt x$ at high energy.', '$\\sqrt s = \\sqrt{1.760 + 1.876x}$ で、高エネルギーでは $\\sqrt x$ のようにしか増えません。']],
      };
      if (form === 1) {
        const Ec = r.pick([7, 45.6, 100, 450, 6800]), Ef = (4 * Ec * Ec - 2 * mp * mp) / (2 * mp);
        return {
          q: [`A proton collider has two beams of $${Ec}$ GeV. What beam energy on a fixed proton target would give the same $\\sqrt s$? Answer in GeV, three significant figures.`, `陽子の衝突型加速器に $${Ec}$ GeV のビームが 2 本あります。固定した陽子標的で同じ $\\sqrt s$ を得るには、ビームのエネルギーはいくら必要ですか。GeV で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: Ef, rel: 0.005, unit: ['GeV', 'GeV'] },
          hint: ['Set $2m_p^2 + 2Em_p = (2E_c)^2$.', '$2m_p^2 + 2Em_p = (2E_c)^2$ とおきます。'],
          sol: [[`$s = (2 \\times ${Ec})^2 = ${n(4 * Ec * Ec, 1)}\\ \\mathrm{GeV^2}$.`, `$s = (2 \\times ${Ec})^2 = ${n(4 * Ec * Ec, 1)}\\ \\mathrm{GeV^2}$ です。`], [`$E = (s - 2m_p^2)/2m_p = ${sig(Ef, 3)}$ GeV, about $${sig(Ef / Ec, 3)}$ times one collider beam.`, `$E = (s - 2m_p^2)/2m_p = ${sig(Ef, 3)}$ GeV で、衝突型のビーム 1 本の約 $${sig(Ef / Ec, 3)}$ 倍です。`]],
        };
      }
      const opts = [['Most of a fixed-target beam’s energy goes into the forward motion of the center of mass, which cannot become new mass.', '固定標的のビームのエネルギーの大部分は重心の前向きの運動に使われ、それは新しい質量になれない。'], ['Colliding beams have higher rest mass.', '衝突ビームの静止質量の方が大きい。'], ['A fixed target absorbs the beam energy as heat before the collision.', '固定標的は衝突の前にビームのエネルギーを熱として吸収する。'], ['Colliders can only make particles at rest.', '衝突型加速器は静止した粒子しか作れない。']];
      return {
        q: ['Why have frontier particle accelerators been colliders rather than fixed-target machines?', '最先端の粒子加速器が、固定標的型ではなく衝突型であるのはなぜですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['What is the total momentum in each case?', 'それぞれの場合の全運動量はいくらですか。'],
        sol: [['On a fixed target the products must keep the beam’s momentum, so $\\sqrt s \\approx \\sqrt{2Em_b}$ and most of $E$ is kinetic energy of the whole system.', '固定標的では生成物がビームの運動量を保たなければならないので、$\\sqrt s \\approx \\sqrt{2Em_b}$ で、$E$ の大部分は系全体の運動エネルギーです。'], ['In a symmetric collider the total momentum is zero and $\\sqrt s = 2E$.', '対称な衝突型加速器では全運動量はゼロで、$\\sqrt s = 2E$ です。']],
      };
    },
  ];

  /* ---------------- dalitz-plot ---------------- */
  const DM = mDp, Dm = [mK, mpi, mpi], SUM = DM * DM + Dm.reduce((a, m) => a + m * m, 0);
  const yRange = (x) => { const [m1, m2, m3] = Dm, m12 = Math.sqrt(x); const E1 = (x + m1 * m1 - m2 * m2) / (2 * m12), E3 = (DM * DM - x - m3 * m3) / (2 * m12), p1 = Math.sqrt(Math.max(0, E1 * E1 - m1 * m1)), p3 = Math.sqrt(Math.max(0, E3 * E3 - m3 * m3)); return [(E1 + E3) ** 2 - (p1 + p3) ** 2, (E1 + E3) ** 2 - (p1 - p3) ** 2]; };
  Q['dalitz-plot'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x = r.step(0.5, 1.6, 0.05), y = r.step(0.5, 1.6, 0.05), z = SUM - x - y;
        return {
          q: [`In $D^+ \\to K^-\\pi^+\\pi^+$ the three invariant masses squared add up to $${n(SUM, 4)}\\ \\mathrm{GeV^2}$. If $m^2_{K\\pi_a} = ${n(x, 2)}$ and $m^2_{K\\pi_b} = ${n(y, 2)}\\ \\mathrm{GeV^2}$, what is $m^2_{\\pi\\pi}$? In GeV², four decimals.`, `$D^+ \\to K^-\\pi^+\\pi^+$ では、3 つの不変質量の 2 乗の和は $${n(SUM, 4)}\\ \\mathrm{GeV^2}$ です。$m^2_{K\\pi_a} = ${n(x, 2)}$、$m^2_{K\\pi_b} = ${n(y, 2)}\\ \\mathrm{GeV^2}$ のとき、$m^2_{\\pi\\pi}$ はいくらですか。GeV² で、小数第 4 位まで答えてください。`],
          a: { type: 'num', v: z, tol: 0.00006 },
          hint: ['$m_{12}^2 + m_{13}^2 + m_{23}^2 = M^2 + m_1^2 + m_2^2 + m_3^2$.', '$m_{12}^2 + m_{13}^2 + m_{23}^2 = M^2 + m_1^2 + m_2^2 + m_3^2$ です。'],
          sol: [[`$m^2_{\\pi\\pi} = ${n(SUM, 4)} - ${n(x, 2)} - ${n(y, 2)}$.`, `$m^2_{\\pi\\pi} = ${n(SUM, 4)} - ${n(x, 2)} - ${n(y, 2)}$ です。`], [`$= ${n(z, 4)}\\ \\mathrm{GeV^2}$: only two of the three are independent.`, `$= ${n(z, 4)}\\ \\mathrm{GeV^2}$ です。3 つのうち独立なのは 2 つだけです。`]],
          set: { x, y },
        };
      }
      const lo = (mK + mpi) ** 2;
      return {
        q: ['What is the smallest possible value of $m^2_{K\\pi}$ in $D^+ \\to K^-\\pi^+\\pi^+$? In GeV², four decimals ($m_K = 0.49368$, $m_\\pi = 0.13957$ GeV).', '$D^+ \\to K^-\\pi^+\\pi^+$ で $m^2_{K\\pi}$ のとりうる最小の値はいくらですか。GeV² で、小数第 4 位まで答えてください（$m_K = 0.49368$、$m_\\pi = 0.13957$ GeV）。'],
        a: { type: 'num', v: lo, tol: 0.00006 },
        hint: ['The invariant mass of a pair is smallest when the two move together, with no relative motion.', '組の不変質量は、2 つが相対運動なしに一緒に動くとき最小です。'],
        sol: [['$m_{K\\pi} \\ge m_K + m_\\pi = 0.63325$ GeV.', '$m_{K\\pi} \\ge m_K + m_\\pi = 0.63325$ GeV です。'], [`$m^2_{K\\pi} \\ge ${n(lo, 4)}\\ \\mathrm{GeV^2}$, the left edge of the plot.`, `$m^2_{K\\pi} \\ge ${n(lo, 4)}\\ \\mathrm{GeV^2}$ で、プロットの左端です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x = r.step(0.5, 2.5, 0.05), E3 = (DM * DM + mpi * mpi - x) / (2 * DM);
        return {
          q: [`In the $D^+$ rest frame, what is the energy of $\\pi^+_b$ when $m^2_{K\\pi_a} = ${n(x, 2)}\\ \\mathrm{GeV^2}$? In GeV, four decimals ($M = 1.86966$ GeV).`, `$D^+$ の静止系で、$m^2_{K\\pi_a} = ${n(x, 2)}\\ \\mathrm{GeV^2}$ のとき、$\\pi^+_b$ のエネルギーはいくらですか。GeV で、小数第 4 位まで答えてください（$M = 1.86966$ GeV）。`],
          a: { type: 'num', v: E3, tol: 0.00006, unit: ['GeV', 'GeV'] },
          hint: ['$E_3 = (M^2 + m_3^2 - m_{12}^2)/2M$: the recoil of particle 3 against the pair.', '$E_3 = (M^2 + m_3^2 - m_{12}^2)/2M$ で、組に対する粒子 3 の反跳です。'],
          sol: [[`$E_3 = (${n(DM, 5)}^2 + ${n(mpi, 5)}^2 - ${n(x, 2)})/(2 \\times ${n(DM, 5)})$.`, `$E_3 = (${n(DM, 5)}^2 + ${n(mpi, 5)}^2 - ${n(x, 2)})/(2 \\times ${n(DM, 5)})$ です。`], [`$E_3 = ${n(E3, 4)}$ GeV: a vertical line in the plot is a line of fixed $\\pi_b$ energy.`, `$E_3 = ${n(E3, 4)}$ GeV です。プロットの縦の線は、$\\pi_b$ のエネルギーが一定の線です。`]],
          set: { x },
        };
      }
      const R = r.pick([['K^*(892)', 0.89167], ['K^*_0(1430)', 1.425], ['K^*_2(1430)', 1.4273]]);
      return {
        q: [`At what value of $m^2_{K\\pi}$ does a $${R[0]}$ resonance (mass $${R[1]}$ GeV) make its band? In GeV², three decimals.`, `$${R[0]}$ 共鳴（質量 $${R[1]}$ GeV）は、$m^2_{K\\pi}$ がいくらのところに帯を作りますか。GeV² で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: R[1] ** 2, tol: 0.0006 },
        hint: ['The pair coming from the resonance has invariant mass equal to its mass.', '共鳴から生じた組の不変質量は、その質量に等しくなります。'],
        sol: [[`$m^2 = ${R[1]}^2$.`, `$m^2 = ${R[1]}^2$ です。`], [`$= ${n(R[1] ** 2, 3)}\\ \\mathrm{GeV^2}$, a band of width about $2m\\Gamma$ across the plot.`, `$= ${n(R[1] ** 2, 3)}\\ \\mathrm{GeV^2}$ で、プロットを横切る幅およそ $2m\\Gamma$ の帯です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.step(0.6, 2.6, 0.1), [ylo, yhi] = yRange(x), y = r.chance(0.5) ? r.step(0.45, 2.95, 0.05) : Math.round(((ylo + yhi) / 2) * 100) / 100, inside = y >= ylo && y <= yhi;
        return {
          q: [`Is the point $m^2_{K\\pi_a} = ${n(x, 2)}$, $m^2_{K\\pi_b} = ${n(y, 2)}\\ \\mathrm{GeV^2}$ inside the Dalitz region of $D^+ \\to K^-\\pi^+\\pi^+$?`, `点 $m^2_{K\\pi_a} = ${n(x, 2)}$、$m^2_{K\\pi_b} = ${n(y, 2)}\\ \\mathrm{GeV^2}$ は、$D^+ \\to K^-\\pi^+\\pi^+$ のダリッツ領域の内側にありますか。`],
          a: { type: 'choice', fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']], v: inside ? 0 : 1 },
          hint: ['Find the allowed range of $m^2_{K\\pi_b}$ at this $m^2_{K\\pi_a}$ from the collinear configurations.', 'この $m^2_{K\\pi_a}$ での $m^2_{K\\pi_b}$ の許される範囲を、一直線の配置から求めます。'],
          sol: [[`At $m^2_{K\\pi_a} = ${n(x, 2)}$ the range is $${n(ylo, 3)} \\le m^2_{K\\pi_b} \\le ${n(yhi, 3)}\\ \\mathrm{GeV^2}$.`, `$m^2_{K\\pi_a} = ${n(x, 2)}$ では範囲は $${n(ylo, 3)} \\le m^2_{K\\pi_b} \\le ${n(yhi, 3)}\\ \\mathrm{GeV^2}$ です。`], [inside ? 'The point lies within it: a real decay can have these invariant masses.' : 'The point lies outside it: no set of momenta conserving energy and momentum gives these invariant masses.', inside ? '点はその中にあります。実際の崩壊がこれらの不変質量をもちえます。' : '点はその外にあります。エネルギーと運動量を保存するどんな運動量の組も、これらの不変質量を与えません。']],
          set: { x, y: Math.min(3, Math.max(0.4, y)) },
        };
      }
      if (form === 1) {
        const z = r.step(0.2, 1.8, 0.1), E1 = (DM * DM + mK * mK - z) / (2 * DM), p1 = Math.sqrt(E1 * E1 - mK * mK);
        return {
          q: [`When $m^2_{\\pi\\pi} = ${n(z, 1)}\\ \\mathrm{GeV^2}$ in $D^+ \\to K^-\\pi^+\\pi^+$, what is the kaon’s momentum in the $D^+$ rest frame? In GeV/c, four decimals.`, `$D^+ \\to K^-\\pi^+\\pi^+$ で $m^2_{\\pi\\pi} = ${n(z, 1)}\\ \\mathrm{GeV^2}$ のとき、$D^+$ の静止系でのケイオンの運動量はいくらですか。GeV/c で、小数第 4 位まで答えてください。`],
          a: { type: 'num', v: p1, tol: 0.00006, unit: ['GeV/c', 'GeV/c'] },
          hint: ['The kaon recoils against the $\\pi\\pi$ pair as in a two-body decay: $E_K = (M^2 + m_K^2 - m^2_{\\pi\\pi})/2M$.', 'ケイオンは 2 体崩壊のように $\\pi\\pi$ の組に対して反跳します。$E_K = (M^2 + m_K^2 - m^2_{\\pi\\pi})/2M$ です。'],
          sol: [[`$E_K = (${n(DM, 5)}^2 + ${n(mK, 5)}^2 - ${n(z, 1)})/(2 \\times ${n(DM, 5)}) = ${n(E1, 5)}$ GeV.`, `$E_K = (${n(DM, 5)}^2 + ${n(mK, 5)}^2 - ${n(z, 1)})/(2 \\times ${n(DM, 5)}) = ${n(E1, 5)}$ GeV です。`], [`$p_K = \\sqrt{E_K^2 - m_K^2} = ${n(p1, 4)}$ GeV/c; it is largest when the two pions move together.`, `$p_K = \\sqrt{E_K^2 - m_K^2} = ${n(p1, 4)}$ GeV/c です。2 つのパイ中間子が一緒に動くとき最大になります。`]],
        };
      }
      const hi = (DM - mpi) ** 2;
      return {
        q: ['What is the largest possible $m^2_{K\\pi}$ in $D^+ \\to K^-\\pi^+\\pi^+$, and what is the other pion doing then? Give the value in GeV², four decimals.', '$D^+ \\to K^-\\pi^+\\pi^+$ で $m^2_{K\\pi}$ のとりうる最大の値はいくらですか。そのとき、もう一方のパイ中間子はどうしていますか。値を GeV² で、小数第 4 位まで答えてください。'],
        a: { type: 'num', v: hi, tol: 0.00006 },
        hint: ['The pair takes as much energy as possible when the third particle is left at rest.', '3 つ目の粒子が静止して取り残されるとき、組は最大のエネルギーを得ます。'],
        sol: [['With $\\pi_b$ at rest in the $D^+$ frame, the $K\\pi_a$ pair carries everything else: $m_{K\\pi} = M - m_\\pi$.', '$\\pi_b$ が $D^+$ の系で静止していれば、$K\\pi_a$ の組が残りすべてを運びます。$m_{K\\pi} = M - m_\\pi$ です。'], [`$m^2_{K\\pi} = (${n(DM, 5)} - ${n(mpi, 5)})^2 = ${n(hi, 4)}\\ \\mathrm{GeV^2}$, the right-hand tip of the plot.`, `$m^2_{K\\pi} = (${n(DM, 5)} - ${n(mpi, 5)})^2 = ${n(hi, 4)}\\ \\mathrm{GeV^2}$ で、プロットの右端の先です。`]],
      };
    },
  ];
})();
