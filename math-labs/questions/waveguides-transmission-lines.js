'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const C = 299792458, A = 22.86, B = 10.16;
  const G = (Z, Z0 = 50) => (Z - Z0) / (Z + Z0);

  /* ---------------- wg-tline ---------------- */
  Q['wg-tline'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const RL = r.pick([0, 10, 25, 50, 75, 100, 150, 200, 450]), g = G(RL);
        return {
          q: [`A 50 Ω line ends in a $${RL}$ Ω resistor. What is the reflection coefficient $\\Gamma_L$?`, `50 Ω の線路の終端に $${RL}$ Ω の抵抗があります。反射係数 $\\Gamma_L$ はいくつですか。`],
          a: { type: 'num', v: g, tol: 1e-3 },
          hint: ['$\\Gamma_L = (Z_L - Z_0)/(Z_L + Z_0)$.', '$\\Gamma_L = (Z_L - Z_0)/(Z_L + Z_0)$ です。'],
          sol: [[`$\\Gamma_L = (${RL} - 50)/(${RL} + 50)$.`, `$\\Gamma_L = (${RL} - 50)/(${RL} + 50)$ です。`], [`$\\Gamma_L = ${n(g, 4)}$${RL === 0 ? ': a short sends the pulse back inverted' : RL === 50 ? ': a matched load absorbs everything' : g > 0 ? ': the reflection has the same sign' : ': the reflection is inverted'}.`, `$\\Gamma_L = ${n(g, 4)}$ です${RL === 0 ? '。短絡はパルスを反転させて返します' : RL === 50 ? '。整合した負荷はすべてを吸収します' : g > 0 ? '。反射は同じ符号です' : '。反射は反転します'}。`]],
          set: { RL, open: 0 },
        };
      }
      const kind = r.int(0, 2);
      return {
        q: [`A pulse reaches the ${['open', 'shorted', 'matched'][kind]} end of a line. What comes back?`, `パルスが線路の${['開放', '短絡', '整合'][kind]}端に届きます。何が戻ってきますか。`],
        a: { type: 'choice', opts: [['The same pulse, upright', '同じパルスがそのまま'], ['The same pulse, inverted', '同じパルスが反転して'], ['Nothing', '何も戻らない']], v: kind, fixed: true },
        hint: ['Think about what the end forces: no current (open), no voltage (short), or the line\'s own ratio of V to I (matched).', '端が何を強いるかを考えます。開放では電流が 0、短絡では電圧が 0、整合では線路自身の電圧と電流の比です。'],
        sol: [[['$Z_L\\to\\infty$ gives $\\Gamma_L = +1$: the reflected voltage adds, so the current cancels.', '$Z_L = 0$ gives $\\Gamma_L = -1$: the reflected voltage cancels the incident one at the short.', '$Z_L = Z_0$ gives $\\Gamma_L = 0$: the load looks like more line.'][kind], ['$Z_L\\to\\infty$ で $\\Gamma_L = +1$ です。反射した電圧が加わり、電流が打ち消し合います。', '$Z_L = 0$ で $\\Gamma_L = -1$ です。短絡点で反射電圧が入射電圧を打ち消します。', '$Z_L = Z_0$ で $\\Gamma_L = 0$ です。負荷は線路の続きに見えます。'][kind]], [['An upright copy returns.', 'An inverted copy returns.', 'Nothing returns.'][kind], ['そのままの複製が戻ります。', '反転した複製が戻ります。', '何も戻りません。'][kind]]],
        set: kind === 0 ? { open: 1 } : { open: 0, RL: kind === 1 ? 0 : 50 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const RL = r.pick([20, 25, 75, 100, 150, 200]), g = Math.abs(G(RL)), s = (1 + g) / (1 - g);
        return {
          q: [`Find the voltage standing-wave ratio on a 50 Ω line terminated in $${RL}$ Ω.`, `$${RL}$ Ω で終端した 50 Ω の線路の電圧定在波比を求めてください。`],
          a: { type: 'num', v: s },
          hint: ['VSWR $= (1 + |\\Gamma|)/(1 - |\\Gamma|)$.', '電圧定在波比は $(1 + |\\Gamma|)/(1 - |\\Gamma|)$ です。'],
          sol: [[`$|\\Gamma| = |${RL} - 50|/(${RL} + 50) = ${n(g, 4)}$.`, `$|\\Gamma| = |${RL} - 50|/(${RL} + 50) = ${n(g, 4)}$ です。`], [`VSWR $= ${n(s, 4)}$; for a resistive load it is simply the larger of $Z_L/Z_0$ and $Z_0/Z_L$.`, `電圧定在波比は $${n(s, 4)}$ です。抵抗の負荷では $Z_L/Z_0$ と $Z_0/Z_L$ の大きい方に等しくなります。`]],
          set: { RL, open: 0 },
        };
      }
      const RL = r.pick([25, 100, 150, 200]), RS = r.pick([10, 25, 50, 100]), gl = G(RL), gs = G(RS), vp = 50 / (50 + RS), second = vp * gl * gs;
      return {
        q: [`A source with $Z_s = ${RS}$ Ω drives a 50 Ω line ending in $${RL}$ Ω. A pulse of height $V_s$ is launched. What is the height of the pulse after it has reflected from the load and then from the source, as a multiple of $V_s$?`, `$Z_s = ${RS}$ Ω の電源が、$${RL}$ Ω で終わる 50 Ω の線路を駆動します。高さ $V_s$ のパルスを送ります。負荷で反射し、さらに電源で反射したあとのパルスの高さは $V_s$ の何倍ですか。`],
        a: { type: 'num', v: second, tol: 1e-3 },
        hint: ['Launch amplitude $Z_0/(Z_0 + Z_s)$, then multiply by $\\Gamma_L$ and $\\Gamma_S$.', '送り出す振幅は $Z_0/(Z_0 + Z_s)$ で、それに $\\Gamma_L$ と $\\Gamma_S$ をかけます。'],
        sol: [[`Launched: $50/(50 + ${RS}) = ${n(vp, 4)}$; $\\Gamma_L = ${n(gl, 4)}$, $\\Gamma_S = ${n(gs, 4)}$.`, `送り出す振幅は $50/(50 + ${RS}) = ${n(vp, 4)}$、$\\Gamma_L = ${n(gl, 4)}$、$\\Gamma_S = ${n(gs, 4)}$ です。`], [`$${n(vp, 4)}\\times${n(gl, 4)}\\times${n(gs, 4)} = ${n(second, 4)}\\,V_s$${RS === 50 ? ': a matched source swallows the echo' : ''}.`, `$${n(vp, 4)}\\times${n(gl, 4)}\\times${n(gs, 4)} = ${n(second, 4)}\\,V_s$ です${RS === 50 ? '。整合した電源はこだまを吸収します' : ''}。`]],
        set: { RL, RS, open: 0, t: 2.4 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const RL = r.pick([20, 25, 75, 100, 200, 300]), RS = r.pick([10, 20, 75, 100]);
        return {
          q: [`A step of $V_s$ from a source of $${RS}$ Ω drives a 50 Ω line into $${RL}$ Ω. After all the reflections die out, what is the load voltage as a multiple of $V_s$?`, `$${RS}$ Ω の電源からの高さ $V_s$ のステップが、50 Ω の線路を通して $${RL}$ Ω を駆動します。反射がすべて収まったあと、負荷の電圧は $V_s$ の何倍ですか。`],
          a: { type: 'num', v: RL / (RL + RS), tol: 1e-3 },
          hint: ['Sum the geometric series of bounces, or simply ask what d.c. sees.', '反射の等比級数を足すか、単に直流で何が見えるかを考えます。'],
          sol: [['At d.c. the line is just a wire, so the source and load form a divider; the bounce series sums to the same answer.', '直流では線路はただの導線なので、電源と負荷は分圧器になります。反射の級数もこれと同じ答えに収束します。'], [`$V = V_sZ_L/(Z_L + Z_s) = ${RL}/(${RL} + ${RS}) = ${n(RL / (RL + RS), 4)}\\,V_s$, whatever $Z_0$ is.`, `$V = V_sZ_L/(Z_L + Z_s) = ${RL}/(${RL} + ${RS}) = ${n(RL / (RL + RS), 4)}\\,V_s$ で、$Z_0$ によりません。`]],
          set: { RL, RS, open: 0 },
        };
      }
      const g = r.pick([-0.6, -0.5, -0.2, 0.2, 1 / 3, 0.5, 0.6]), RL = (50 * (1 + g)) / (1 - g);
      return {
        q: [`Write the load resistance $Z_L$ on a line of impedance $Z_0$ that gives reflection coefficient $\\Gamma$, as a function of $\\Gamma$ (with $Z_0 = 50$).`, `インピーダンス $Z_0$ の線路で反射係数 $\\Gamma$ を与える負荷抵抗 $Z_L$ を、$\\Gamma$ の関数として書いてください（$Z_0 = 50$）。`],
        a: { type: 'expr', v: '50*(1+G)/(1-G)', vars: ['G'], dom: { G: [-0.8, 0.8] }, lhs: ['$Z_L =$', '$Z_L =$'] },
        hint: ['Solve $\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$ for $Z_L$.', '$\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$ を $Z_L$ について解きます。'],
        sol: [['$\\Gamma(Z_L + Z_0) = Z_L - Z_0$, so $Z_L(1 - \\Gamma) = Z_0(1 + \\Gamma)$.', '$\\Gamma(Z_L + Z_0) = Z_L - Z_0$ より $Z_L(1 - \\Gamma) = Z_0(1 + \\Gamma)$ です。'], [`$Z_L = 50(1 + \\Gamma)/(1 - \\Gamma)$; for example $\\Gamma = ${n(g, 3)}$ needs $${n(RL, 2)}$ Ω.`, `$Z_L = 50(1 + \\Gamma)/(1 - \\Gamma)$ です。たとえば $\\Gamma = ${n(g, 3)}$ には $${n(RL, 2)}$ Ω が必要です。`]],
      };
    },
  ];

  /* ---------------- wg-rect ---------------- */
  const fc = (m, nn, a = A, b = B) => (C / 2) * Math.hypot(m / (a / 1000), nn / (b / 1000)) / 1e9;
  const MODES = [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], MN = ['TE_{10}', 'TE_{20}', 'TE_{01}', 'TE_{11}', 'TE_{21}'];
  Q['wg-rect'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.pick([22.86, 15.8, 34.85, 47.55, 72.14]), f = fc(1, 0, a, a / 2);
        return {
          q: [`A rectangular guide is $${a}$ mm wide. What is the cutoff frequency of its $\\mathrm{TE_{10}}$ mode, in GHz?`, `方形導波管の幅は $${a}$ mm です。$\\mathrm{TE_{10}}$ モードのしゃ断周波数は何 GHz ですか。`],
          a: { type: 'num', v: f, unit: ['GHz', 'GHz'] },
          hint: ['$f_c = c/2a$: half a wavelength just fits across the guide.', '$f_c = c/2a$ です。半波長がちょうど幅に収まります。'],
          sol: [[`$f_c = 2.998\\times10^8/(2\\times${a}\\times10^{-3})$.`, `$f_c = 2.998\\times10^8/(2\\times${a}\\times10^{-3})$ です。`], [`$f_c = ${n(f, 4)}$ GHz; lower frequencies cannot travel down this guide at all.`, `$f_c = ${n(f, 4)}$ GHz です。これより低い周波数はこの導波管をまったく進めません。`]],
          ...(a === 22.86 ? { set: { mode: 0, f: Math.round(f * 20) / 20 } } : {}),
        };
      }
      const f = r.pick([5, 8, 12, 14, 16, 20]), list = MODES.filter(([m, nn]) => fc(m, nn) < f).length;
      return {
        q: [`How many of the modes $\\mathrm{TE_{10}}$, $\\mathrm{TE_{20}}$, $\\mathrm{TE_{01}}$, $\\mathrm{TE_{11}}$, $\\mathrm{TE_{21}}$ of a WR-90 guide (22.86 mm by 10.16 mm) propagate at $${f}$ GHz?`, `WR-90 導波管（22.86 mm × 10.16 mm）の $\\mathrm{TE_{10}}$、$\\mathrm{TE_{20}}$、$\\mathrm{TE_{01}}$、$\\mathrm{TE_{11}}$、$\\mathrm{TE_{21}}$ のうち、$${f}$ GHz で伝わるモードはいくつですか。`],
        a: { type: 'int', v: list },
        hint: ['A mode propagates when $f$ is above its cutoff $f_c = (c/2)\\sqrt{(m/a)^2 + (n/b)^2}$.', 'モードは $f$ がしゃ断周波数 $f_c = (c/2)\\sqrt{(m/a)^2 + (n/b)^2}$ より上なら伝わります。'],
        sol: [[`Cutoffs: ${MODES.map(([m, nn], i) => `$\\mathrm{${MN[i]}}$ ${n(fc(m, nn), 2)}`).join(', ')} GHz.`, `しゃ断周波数は ${MODES.map(([m, nn], i) => `$\\mathrm{${MN[i]}}$ ${n(fc(m, nn), 2)}`).join('、')} GHz です。`], [`${list} of them are below $${f}$ GHz.`, `そのうち $${f}$ GHz より下にあるのは ${list} 個です。`]],
        set: { f },
      };
    },
    (r) => {
      const form = r.int(0, 1), f = r.pick([8, 9, 10, 11, 12]), fc0 = fc(1, 0), rr = Math.sqrt(1 - (fc0 / f) ** 2);
      if (form === 0) {
        const lg = (C / (f * 1e9)) / rr * 1000;
        return {
          q: [`Find the guide wavelength $\\lambda_g$ of the $\\mathrm{TE_{10}}$ mode in WR-90 ($a = 22.86$ mm) at $${f}$ GHz, in mm.`, `WR-90（$a = 22.86$ mm）の $\\mathrm{TE_{10}}$ モードの、$${f}$ GHz での管内波長 $\\lambda_g$ を mm で求めてください。`],
          a: { type: 'num', v: lg, unit: ['mm', 'mm'] },
          hint: ['$\\lambda_g = \\lambda_0/\\sqrt{1 - (f_c/f)^2}$ with $f_c = 6.557$ GHz.', '$f_c = 6.557$ GHz として $\\lambda_g = \\lambda_0/\\sqrt{1 - (f_c/f)^2}$ です。'],
          sol: [[`$\\lambda_0 = c/f = ${n((C / (f * 1e9)) * 1000, 3)}$ mm and $\\sqrt{1 - (6.557/${f})^2} = ${n(rr, 4)}$.`, `$\\lambda_0 = c/f = ${n((C / (f * 1e9)) * 1000, 3)}$ mm、$\\sqrt{1 - (6.557/${f})^2} = ${n(rr, 4)}$ です。`], [`$\\lambda_g = ${n(lg, 2)}$ mm, longer than in free space: the wave zigzags down the guide.`, `$\\lambda_g = ${n(lg, 2)}$ mm で、自由空間より長くなります。波は導波管の中をジグザグに進むからです。`]],
          set: { mode: 0, f },
        };
      }
      return {
        q: [`What is the group velocity of the $\\mathrm{TE_{10}}$ mode in WR-90 at $${f}$ GHz, as a fraction of $c$?`, `WR-90 の $\\mathrm{TE_{10}}$ モードの、$${f}$ GHz での群速度は $c$ の何倍ですか。`],
        a: { type: 'num', v: rr },
        hint: ['$v_g = c\\sqrt{1 - (f_c/f)^2}$.', '$v_g = c\\sqrt{1 - (f_c/f)^2}$ です。'],
        sol: [[`$v_g/c = \\sqrt{1 - (6.557/${f})^2}$.`, `$v_g/c = \\sqrt{1 - (6.557/${f})^2}$ です。`], [`$v_g = ${n(rr, 4)}\\,c$, and $v_p = c^2/v_g = ${n(1 / rr, 4)}\\,c$.`, `$v_g = ${n(rr, 4)}\\,c$、$v_p = c^2/v_g = ${n(1 / rr, 4)}\\,c$ です。`]],
        set: { mode: 0, f },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const fcv = r.pick([6.557, 5, 10, 3]);
        return {
          q: [`Write the group velocity $v_g/c$ of a mode with cutoff $${fcv}$ GHz as a function of the frequency $f$ in GHz.`, `しゃ断周波数 $${fcv}$ GHz のモードの群速度 $v_g/c$ を、GHz 単位の周波数 $f$ の関数として書いてください。`],
          a: { type: 'expr', v: `sqrt(1-(${fcv}/f)^2)`, vars: ['f'], dom: { f: [fcv * 1.1, fcv * 4] }, lhs: ['$v_g/c =$', '$v_g/c =$'] },
          hint: ['$\\omega^2 = c^2\\beta^2 + \\omega_c^2$; differentiate.', '$\\omega^2 = c^2\\beta^2 + \\omega_c^2$ を微分します。'],
          sol: [['$v_g = d\\omega/d\\beta = c^2\\beta/\\omega = c\\sqrt{1 - \\omega_c^2/\\omega^2}$.', '$v_g = d\\omega/d\\beta = c^2\\beta/\\omega = c\\sqrt{1 - \\omega_c^2/\\omega^2}$ です。'], [`$v_g/c = \\sqrt{1 - (${fcv}/f)^2}$: zero at cutoff, approaching 1 far above it.`, `$v_g/c = \\sqrt{1 - (${fcv}/f)^2}$ です。しゃ断で 0、それよりずっと上で 1 に近づきます。`]],
        };
      }
      const f = r.pick([4, 5, 5.5, 6]), fc0 = fc(1, 0), alpha = (2 * Math.PI * 1e9 / C) * Math.sqrt(fc0 ** 2 - f ** 2), L = 1000 / alpha;
      return {
        q: [`A $${f}$ GHz signal enters WR-90 below the $\\mathrm{TE_{10}}$ cutoff of 6.557 GHz. Over what length (mm) does its field fall by the factor $e$?`, `$${f}$ GHz の信号が、$\\mathrm{TE_{10}}$ のしゃ断周波数 6.557 GHz より下で WR-90 に入ります。場が $1/e$ になる長さは何 mm ですか。`],
        a: { type: 'num', v: L, unit: ['mm', 'mm'] },
        hint: ['Below cutoff $\\beta$ is imaginary: $\\alpha = (2\\pi/c)\\sqrt{f_c^2 - f^2}$.', 'しゃ断より下では $\\beta$ が虚数になり、$\\alpha = (2\\pi/c)\\sqrt{f_c^2 - f^2}$ です。'],
        sol: [[`$\\alpha = (2\\pi/c)\\sqrt{6.557^2 - ${f}^2}\\times10^9 = ${n(alpha, 2)}$ per meter.`, `$\\alpha = (2\\pi/c)\\sqrt{6.557^2 - ${f}^2}\\times10^9 = ${n(alpha, 2)}$ m$^{-1}$ です。`], [`$1/\\alpha = ${n(L, 2)}$ mm: a few centimeters of guide is an excellent filter below cutoff, which is how a microwave oven's door mesh works.`, `$1/\\alpha = ${n(L, 2)}$ mm です。数センチの導波管はしゃ断より下の優れたフィルターになり、電子レンジの扉の網の仕組みもこれです。`]],
        set: { mode: 0, f },
      };
    },
  ];

  /* ---------------- wg-cavity ---------------- */
  const fmnp = (m, nn, p, d) => (C / 2) * Math.sqrt((m / (A / 1000)) ** 2 + (nn / (B / 1000)) ** 2 + (p / (d / 1000)) ** 2) / 1e9;
  Q['wg-cavity'] = [
    (r) => {
      const form = r.int(0, 1), d = r.pick([20, 25, 30, 40, 50]);
      if (form === 0) {
        const f = fmnp(1, 0, 1, d);
        return {
          q: [`A copper box is 22.86 mm by 10.16 mm by $${d}$ mm. Find the frequency of its $\\mathrm{TE_{101}}$ mode, in GHz.`, `銅の箱は 22.86 mm × 10.16 mm × $${d}$ mm です。$\\mathrm{TE_{101}}$ モードの周波数を GHz で求めてください。`],
          a: { type: 'num', v: f, unit: ['GHz', 'GHz'] },
          hint: ['$f_{101} = (c/2)\\sqrt{1/a^2 + 1/d^2}$.', '$f_{101} = (c/2)\\sqrt{1/a^2 + 1/d^2}$ です。'],
          sol: [[`$f = 1.499\\times10^8\\sqrt{1/0.02286^2 + 1/${n(d / 1000, 4)}^2}$.`, `$f = 1.499\\times10^8\\sqrt{1/0.02286^2 + 1/${n(d / 1000, 4)}^2}$ です。`], [`$f = ${n(f, 4)}$ GHz: half a wavelength across $a$ and half along $d$.`, `$f = ${n(f, 4)}$ GHz です。$a$ 方向に半波長、$d$ 方向に半波長です。`]],
          set: { d, sel: 0 },
        };
      }
      return {
        q: ['In a rectangular cavity with $z$ along $d$, which of these cannot exist: $\\mathrm{TE_{110}}$, $\\mathrm{TM_{110}}$, $\\mathrm{TE_{101}}$?', '$z$ を $d$ 方向にとった方形空洞で、$\\mathrm{TE_{110}}$、$\\mathrm{TM_{110}}$、$\\mathrm{TE_{101}}$ のうち存在できないのはどれですか。'],
        a: { type: 'choice', opts: [['$\\mathrm{TE_{110}}$', '$\\mathrm{TE_{110}}$'], ['$\\mathrm{TM_{110}}$', '$\\mathrm{TM_{110}}$'], ['$\\mathrm{TE_{101}}$', '$\\mathrm{TE_{101}}$']], v: 0, fixed: true },
        hint: ['A TE field lies across $z$; it must vanish on both end walls.', 'TE の場は $z$ を横切る向きで、両端の壁で 0 にならなければなりません。'],
        sol: [['For TE modes the transverse field goes as $\\sin(p\\pi z/d)$, which is zero everywhere if $p = 0$.', 'TE モードの横方向の場は $\\sin(p\\pi z/d)$ に比例し、$p = 0$ ならいたるところで 0 です。'], ['So $\\mathrm{TE_{110}}$ does not exist, while $\\mathrm{TM_{110}}$, with $E$ along $z$ and uniform in $z$, does.', 'よって $\\mathrm{TE_{110}}$ は存在せず、$E$ が $z$ 方向で $z$ について一様な $\\mathrm{TM_{110}}$ は存在します。']],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.pick([30, 40, 50, 60]), m = r.pick([1, 2]), p = r.pick([1, 2, 3]), f = fmnp(m, 0, p, d);
        return {
          q: [`Find the frequency of the $\\mathrm{TE_{${m}0${p}}}$ mode of a 22.86 mm by 10.16 mm by $${d}$ mm cavity, in GHz.`, `22.86 mm × 10.16 mm × $${d}$ mm の空洞の $\\mathrm{TE_{${m}0${p}}}$ モードの周波数を GHz で求めてください。`],
          a: { type: 'num', v: f, unit: ['GHz', 'GHz'] },
          hint: ['$f_{mnp} = (c/2)\\sqrt{(m/a)^2 + (n/b)^2 + (p/d)^2}$.', '$f_{mnp} = (c/2)\\sqrt{(m/a)^2 + (n/b)^2 + (p/d)^2}$ です。'],
          sol: [[`$(m/a)^2 + (p/d)^2 = (${m}/0.02286)^2 + (${p}/${n(d / 1000, 3)})^2 = ${n((m / 0.02286) ** 2 + (p / (d / 1000)) ** 2, 1)}$.`, `$(m/a)^2 + (p/d)^2 = (${m}/0.02286)^2 + (${p}/${n(d / 1000, 3)})^2 = ${n((m / 0.02286) ** 2 + (p / (d / 1000)) ** 2, 1)}$ です。`], [`$f = 1.499\\times10^8\\times\\sqrt{${n((m / 0.02286) ** 2 + (p / (d / 1000)) ** 2, 1)}} = ${n(f, 4)}$ GHz.`, `$f = 1.499\\times10^8\\times\\sqrt{${n((m / 0.02286) ** 2 + (p / (d / 1000)) ** 2, 1)}} = ${n(f, 4)}$ GHz です。`]],
          set: { d },
        };
      }
      const f0 = r.pick([8, 9, 10]), a = A / 1000, dd = 1 / Math.sqrt((2 * f0 * 1e9 / C) ** 2 - 1 / a ** 2) * 1000;
      return {
        q: [`How long must a WR-90 cavity (22.86 mm by 10.16 mm) be for its $\\mathrm{TE_{101}}$ mode to resonate at $${f0}$ GHz? Give $d$ in mm.`, `WR-90 の空洞（22.86 mm × 10.16 mm）の $\\mathrm{TE_{101}}$ モードを $${f0}$ GHz で共振させるには、長さ $d$ を何 mm にすればよいですか。`],
        a: { type: 'num', v: dd, unit: ['mm', 'mm'] },
        hint: ['Solve $(2f/c)^2 = 1/a^2 + 1/d^2$ for $d$.', '$(2f/c)^2 = 1/a^2 + 1/d^2$ を $d$ について解きます。'],
        sol: [[`$1/d^2 = (2\\times${f0}\\times10^9/c)^2 - 1/0.02286^2 = ${n((2 * f0 * 1e9 / C) ** 2 - 1 / a ** 2, 1)}$.`, `$1/d^2 = (2\\times${f0}\\times10^9/c)^2 - 1/0.02286^2 = ${n((2 * f0 * 1e9 / C) ** 2 - 1 / a ** 2, 1)}$ です。`], [`$d = ${n(dd, 2)}$ mm. Tuning a cavity means moving a wall, as the figure lets you do.`, `$d = ${n(dd, 2)}$ mm です。空洞の同調とは壁を動かすことで、図ではそれができます。`]],
        set: { d: Math.round(Math.min(60, Math.max(10, dd)) * 2) / 2, sel: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const L = r.pick([0.3, 0.5, 1, 2]);
        return {
          q: [`Write Weyl's leading estimate of the number of electromagnetic modes below frequency $f$ (GHz) in a cube of side $${L}$ m.`, `一辺 $${L}$ m の立方体の中で、周波数 $f$（GHz）より下にある電磁波のモードの数に対するワイルの主要項を書いてください。`],
          a: { type: 'expr', v: `${n((8 * Math.PI * L ** 3 * 1e27) / (3 * C ** 3), 8)}*f^3`, vars: ['f'], dom: { f: [1, 5] }, lhs: ['$N(f) \\approx$', '$N(f) \\approx$'] },
          hint: ['$N \\approx 8\\pi Vf^3/3c^3$, two polarizations included; convert GHz to Hz.', '2 つの偏光を含めて $N \\approx 8\\pi Vf^3/3c^3$ です。GHz を Hz に直します。'],
          sol: [[`$V = ${n(L ** 3, 4)}\\ \\mathrm{m^3}$, and $f$ in GHz brings a factor $10^{27}$.`, `$V = ${n(L ** 3, 4)}\\ \\mathrm{m^3}$ で、$f$ を GHz で測ると $10^{27}$ の因子がつきます。`], [`$N \\approx ${n((8 * Math.PI * L ** 3 * 1e27) / (3 * C ** 3), 3)}\\,f^3$: the density of modes grows as $f^2$, the Rayleigh–Jeans count behind black-body radiation.`, `$N \\approx ${n((8 * Math.PI * L ** 3 * 1e27) / (3 * C ** 3), 3)}\\,f^3$ です。モード密度は $f^2$ に比例して増え、黒体放射のレイリー・ジーンズの数え方になります。`]],
        };
      }
      return {
        q: ['Two modes $\\mathrm{TE_{111}}$ and $\\mathrm{TM_{111}}$ of a rectangular cavity have the same frequency. Is that a coincidence of this box?', '方形空洞の $\\mathrm{TE_{111}}$ と $\\mathrm{TM_{111}}$ は同じ周波数です。これはこの箱の偶然ですか。'],
        a: { type: 'choice', opts: [['No: for every $m, n, p \\ge 1$ there is one TE and one TM mode at the same frequency', 'いいえ。$m, n, p \\ge 1$ のどれにも、同じ周波数の TE と TM のモードが 1 つずつある'], ['Yes, it depends on the ratio of the sides', 'はい。辺の比による'], ['Only in a cube', '立方体のときだけ']], v: 0 },
        hint: ['The frequency depends only on $(m, n, p)$; count the independent field patterns for each.', '周波数は $(m, n, p)$ だけで決まります。それぞれに独立な場の模様がいくつあるか数えます。'],
        sol: [['$f_{mnp}$ depends only on the wave vector $(m\\pi/a, n\\pi/b, p\\pi/d)$, and a transverse wave has two polarizations.', '$f_{mnp}$ は波数ベクトル $(m\\pi/a, n\\pi/b, p\\pi/d)$ だけで決まり、横波には 2 つの偏光があります。'], ['When all three indices are nonzero both polarizations survive the walls, giving one TE and one TM mode: this is the factor two in Weyl\'s law.', '3 つの添字がすべて 0 でないとき、両方の偏光が壁の条件を満たし、TE と TM のモードが 1 つずつになります。これがワイルの法則の 2 倍の因子です。']],
      };
    },
  ];
})();
