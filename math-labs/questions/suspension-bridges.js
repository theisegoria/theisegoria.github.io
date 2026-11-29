'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, G = 9.81;
  const rd = (x, d = 3) => +x.toFixed(d);
  const ES = 200e3 / 450;                                         // E / sigma used by the deck-modes lab
  const lam2 = (s, es = ES) => (64 * s * s * es) / (1 + 8 * s * s);
  const symRoot = (l2) => { const c = 4 / l2, h = (y) => Math.tan(y) - y + c * y ** 3; let lo = PI / 2 + 1e-9, hi = 1.5 * PI - 1e-9; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (h(m) < 0) lo = m; else hi = m; } return lo + hi; };
  const FL = { B: 11.9, f0: 0.2, I: 1.6e5, rho: 1.225, D: 2.44, St: 0.11, V0: 4, slope: 0.0327 };
  const K4 = (FL.rho * FL.B ** 4) / (4 * FL.I);                    // rho B^4 / 4I
  const W0 = 2 * PI * FL.f0;
  const A2H = (U) => FL.slope * (U / (FL.f0 * FL.B) - FL.V0);

  /* ---------------- suspension-cable ---------------- */
  Q['suspension-cable'] = [
    (r) => {
      const form = r.int(0, 2), L = r.step(400, 2000, 10), s = rd(r.step(0.08, 0.14, 0.002)), w = r.step(80, 300, 10), f = s * L;
      if (form === 0) {
        const H = (w * L * L) / (8 * f) / 1000;
        return {
          q: [`A main cable spans $L = ${L}$ m with sag $f = ${n(f, 2)}$ m and carries a deck load of $w = ${w}$ kN/m. What is the horizontal tension $H$? In MN.`, `主ケーブルが径間 $L = ${L}$ m、サグ $f = ${n(f, 2)}$ m で、床版の荷重 $w = ${w}$ kN/m を支えています。水平張力 $H$ はいくらですか。MN で答えてください。`],
          a: { type: 'num', v: H, rel: 0.004, unit: ['MN', 'MN'] },
          hint: ['$H = wL^2/8f$.', '$H = wL^2/8f$ です。'],
          sol: [[`$H = ${w}\\times${L}^2/(8\\times${n(f, 2)}) = ${n(H * 1000, 5)}$ kN.`, `$H = ${w}\\times${L}^2/(8\\times${n(f, 2)}) = ${n(H * 1000, 5)}$ kN です。`], [`That is $${n(H, 4)}$ MN, the pull every cross-section of the cable carries horizontally and the anchorage must resist.`, `これは $${n(H, 4)}$ MN で、ケーブルのどの断面も水平方向に運び、アンカレイジが抵抗しなければならない引張です。`]],
          set: { L, n: s, s: 0, w },
        };
      }
      if (form === 1) {
        const th = (Math.atan(4 * s) * 180) / PI;
        return {
          q: [`A parabolic cable has sag ratio $n = f/L = ${n(s, 3)}$. At what angle to the horizontal does it meet the towers? In degrees, one decimal.`, `サグ比 $n = f/L = ${n(s, 3)}$ の放物線のケーブルは、塔に水平から何度の角度で達しますか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['Differentiate $y = 4fx^2/L^2$ at $x = L/2$.', '$y = 4fx^2/L^2$ を $x = L/2$ で微分します。'],
          sol: [[`$y^{\\prime}(L/2) = 8f(L/2)/L^2 = 4f/L = ${n(4 * s, 3)}$.`, `$y^{\\prime}(L/2) = 8f(L/2)/L^2 = 4f/L = ${n(4 * s, 3)}$ です。`], [`$\\theta = \\arctan ${n(4 * s, 3)} = ${n(th, 2)}^\\circ$, the steepest point of the cable.`, `$\\theta = \\arctan ${n(4 * s, 3)} = ${n(th, 2)}^\\circ$ で、ケーブルの最も急な点です。`]],
          set: { L, n: s, s: 0 },
        };
      }
      return {
        q: ['Where along the main span is the tension in a suspension bridge cable largest?', '吊り橋の主ケーブルの張力が中央径間で最も大きいのはどこですか。'],
        a: { type: 'choice', v: 0, opts: [['At the towers, where the cable is steepest', '塔のところ。ケーブルが最も急なため'], ['At midspan, where the sag is deepest', '中央。サグが最も深いため'], ['It is the same everywhere, because H is constant', 'どこでも同じ。H が一定なため'], ['At the quarter points, where the bending is largest', '4 分の 1 点。曲げが最も大きいため']] },
        hint: ['$T = H\\sqrt{1+y^{\\prime 2}}$ and $H$ is constant.', '$T = H\\sqrt{1+y^{\\prime 2}}$ で、$H$ は一定です。'],
        sol: [['The horizontal component $H$ is the same everywhere; the vertical component $Hy^{\\prime}$ grows with the slope.', '水平成分 $H$ はどこでも同じで、鉛直成分 $Hy^{\\prime}$ は傾きとともに大きくなります。'], ['So $T = H\\sqrt{1+y^{\\prime 2}}$ is least at midspan (where $T = H$) and greatest at the towers, where the cable carries the whole weight of its half span.', 'したがって $T = H\\sqrt{1+y^{\\prime 2}}$ は中央で最も小さく（そこで $T = H$）、半径間の重さをすべて受ける塔のところで最も大きくなります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), L = r.step(400, 2000, 10), s = rd(r.step(0.08, 0.14, 0.002)), w = r.step(80, 300, 10), f = s * L, H = (w * L * L) / (8 * f);
      if (form === 0) {
        const T = (H * Math.sqrt(1 + 16 * s * s)) / 1000;
        return {
          q: [`Span $${L}$ m, sag ratio $n = ${n(s, 3)}$, deck load $${w}$ kN/m per cable. Find the cable tension at the towers, in MN.`, `径間 $${L}$ m、サグ比 $n = ${n(s, 3)}$、ケーブル 1 本あたりの床版荷重 $${w}$ kN/m です。塔でのケーブルの張力を MN で求めてください。`],
          a: { type: 'num', v: T, rel: 0.004, unit: ['MN', 'MN'] },
          hint: ['First $H$, then the slope $4n$ at the tower.', 'まず $H$ を求め、次に塔での傾き $4n$ を使います。'],
          sol: [[`$H = wL^2/8f = wL/8n = ${n(H / 1000, 4)}$ MN.`, `$H = wL^2/8f = wL/8n = ${n(H / 1000, 4)}$ MN です。`], [`$T_{\\max} = H\\sqrt{1 + 16n^2} = ${n(H / 1000, 4)}\\times\\sqrt{${n(1 + 16 * s * s, 4)}} = ${n(T, 4)}$ MN, about $${n(100 * (Math.sqrt(1 + 16 * s * s) - 1), 2)}\\%$ more than at midspan.`, `$T_{\\max} = H\\sqrt{1 + 16n^2} = ${n(H / 1000, 4)}\\times\\sqrt{${n(1 + 16 * s * s, 4)}} = ${n(T, 4)}$ MN で、中央より約 $${n(100 * (Math.sqrt(1 + 16 * s * s) - 1), 2)}\\%$ 大きくなります。`]],
          set: { L, n: s, s: 0, w },
        };
      }
      if (form === 1) {
        const extra = (8 / 3) * s * s * L;
        return {
          q: [`Using the first two terms of $s = L(1 + \\tfrac83n^2 - \\cdots)$, how much longer than the span $${L}$ m is a parabolic cable with $n = ${n(s, 3)}$? In metres.`, `$s = L(1 + \\tfrac83n^2 - \\cdots)$ の最初の 2 項を使うと、$n = ${n(s, 3)}$ の放物線のケーブルは径間 $${L}$ m よりどれだけ長いですか。m で答えてください。`],
          a: { type: 'num', v: extra, rel: 0.004, unit: ['m', 'm'] },
          hint: ['$s - L \\approx \\tfrac83n^2L$.', '$s - L \\approx \\tfrac83n^2L$ です。'],
          sol: [[`$\\tfrac83\\times${n(s, 3)}^2\\times${L} = ${n(extra, 4)}$ m.`, `$\\tfrac83\\times${n(s, 3)}^2\\times${L} = ${n(extra, 4)}$ m です。`], ['The next term, $-\\tfrac{32}{5}n^4L$, changes this by well under a metre: the cable is only a few per cent longer than the span.', '次の項 $-\\tfrac{32}{5}n^4L$ による変化は 1 m よりずっと小さく、ケーブルは径間より数 % 長いだけです。']],
          set: { L, n: s },
        };
      }
      const tb = rd((0.008 + s) / 0.3, 3), V = (2 * H * (4 * s + tb)) / 1000;
      return {
        q: [`Span $${L}$ m, $n = ${n(s, 3)}$, $${w}$ kN/m per cable. Each backstay leaves the saddle at slope $\\tan\\beta = ${n(tb, 3)}$ and the saddles carry no horizontal force. What vertical force do the two cables put on one tower? In MN.`, `径間 $${L}$ m、$n = ${n(s, 3)}$、ケーブル 1 本あたり $${w}$ kN/m です。バックステイはサドルから傾き $\\tan\\beta = ${n(tb, 3)}$ で出ていき、サドルは水平力を受けません。2 本のケーブルが 1 基の塔に加える鉛直力は何 MN ですか。`],
        a: { type: 'num', v: V, rel: 0.004, unit: ['MN', 'MN'] },
        hint: ['Each side of a saddle pulls with horizontal part $H$; add the vertical parts.', 'サドルの両側はどちらも水平成分 $H$ で引きます。鉛直成分を足し合わせます。'],
        sol: [[`$H = wL/8n = ${n(H / 1000, 4)}$ MN, and the backstay also has horizontal part $H$ so the horizontal pulls cancel.`, `$H = wL/8n = ${n(H / 1000, 4)}$ MN で、バックステイの水平成分も $H$ なので水平の引きは打ち消し合います。`], [`Per cable $V = H(\\tan\\theta + \\tan\\beta) = H(${n(4 * s, 3)} + ${n(tb, 3)})$; for two cables $${n(V, 4)}$ MN pushes straight down the tower.`, `ケーブル 1 本あたり $V = H(\\tan\\theta + \\tan\\beta) = H(${n(4 * s, 3)} + ${n(tb, 3)})$ で、2 本分の $${n(V, 4)}$ MN が塔をまっすぐ下へ押します。`]],
        set: { L, n: s, s: 0, w },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) return {
        q: ['For a parabolic cable, write $H/(wL)$ as a function of the sag ratio $n = f/L$.', '放物線のケーブルについて、$H/(wL)$ をサグ比 $n = f/L$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/(8*n)', vars: ['n'], dom: { n: [0.05, 0.2] }, lhs: ['$H/(wL) =$', '$H/(wL) =$'] },
        hint: ['Take moments about the tower for half the span.', '半径間について塔のまわりのモーメントをとります。'],
        sol: [['Half the span carries $wL/2$ acting at $L/4$ from the tower; $H$ acts with lever arm $f$ about the cable’s point at the tower.', '半径間には $wL/2$ が塔から $L/4$ の位置にはたらき、$H$ は塔でのケーブルの点のまわりに腕の長さ $f$ ではたらきます。'], ['$Hf = (wL/2)(L/4)$ gives $H = wL^2/8f$, so $H/(wL) = 1/(8n)$: halving the sag ratio doubles the pull.', '$Hf = (wL/2)(L/4)$ より $H = wL^2/8f$ なので $H/(wL) = 1/(8n)$ です。サグ比を半分にすると引張は 2 倍になります。']],
      };
      if (form === 1) {
        const L = r.step(600, 1800, 100), w = r.step(100, 250, 10), s0 = r.step(0.08, 0.14, 0.01);
        const T = Math.round((w * L * Math.sqrt(1 + 16 * s0 * s0)) / (8 * s0) / 5000) * 5;        // MN, rounded to 5
        const wl = w * L / 1000, sAns = wl / Math.sqrt(64 * T * T - 16 * wl * wl);
        return {
          q: [`A cable of span $${L}$ m carries $${w}$ kN/m and may take at most $${T}$ MN. What is the smallest sag ratio $n$ that keeps the tension at the towers within that? Four decimals.`, `径間 $${L}$ m のケーブルが $${w}$ kN/m を支え、許される張力は最大 $${T}$ MN です。塔での張力をそれ以下に保つ最小のサグ比 $n$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: sAns, tol: 0.00015 },
          hint: ['Solve $\\frac{wL}{8n}\\sqrt{1+16n^2} = T$ for $n$.', '$\\frac{wL}{8n}\\sqrt{1+16n^2} = T$ を $n$ について解きます。'],
          sol: [[`Square: $(wL)^2(1 + 16n^2) = 64n^2T^2$ with $wL = ${n(wl, 4)}$ MN.`, `2 乗すると $(wL)^2(1 + 16n^2) = 64n^2T^2$、ここで $wL = ${n(wl, 4)}$ MN です。`], [`$n = wL/\\sqrt{64T^2 - 16(wL)^2} = ${n(sAns, 5)}$.`, `$n = wL/\\sqrt{64T^2 - 16(wL)^2} = ${n(sAns, 5)}$ です。`], ['Any deeper sag lowers the tension further; shallower would overload the cable.', 'これより深いサグなら張力はさらに下がり、浅ければケーブルが過負荷になります。']],
        };
      }
      if (form === 2) {
        const L = r.step(400, 2000, 10), s = rd(r.step(0.06, 0.16, 0.002)), f = s * L, gap = (f * s * s) / 3;
        return {
          q: [`A cable of span $${L}$ m and sag ratio $${n(s, 3)}$ hangs under its own weight (a catenary). To leading order, by how much does it depart from the parabola with the same span and sag? In metres.`, `径間 $${L}$ m、サグ比 $${n(s, 3)}$ のケーブルが自重で垂れています（カテナリー）。最低次の近似で、同じ径間とサグの放物線からどれだけずれますか。m で答えてください。`],
          a: { type: 'num', v: gap, rel: 0.02, unit: ['m', 'm'] },
          hint: ['Expand $\\cosh$ to $x^4$; the largest gap is about $fn^2/3$.', '$\\cosh$ を $x^4$ まで展開します。最大のずれは約 $fn^2/3$ です。'],
          sol: [['$a(\\cosh(x/a) - 1) = x^2/2a + x^4/24a^3 + \\cdots$; matching the sag leaves a quartic correction that peaks at $x^2 = L^2/8$.', '$a(\\cosh(x/a) - 1) = x^2/2a + x^4/24a^3 + \\cdots$ で、サグを合わせると 4 次の補正が残り、$x^2 = L^2/8$ で最大になります。'], [`Its size is $f n^2/3 = ${n(f, 2)}\\times${n(s, 3)}^2/3 = ${n(gap, 4)}$ m, only $${n((100 * s * s) / 3, 3)}\\%$ of the sag: the two curves agree to second order in $n$.`, `その大きさは $f n^2/3 = ${n(f, 2)}\\times${n(s, 3)}^2/3 = ${n(gap, 4)}$ m で、サグのわずか $${n((100 * s * s) / 3, 3)}\\%$ です。二つの曲線は $n$ の 2 次まで一致します。`]],
          set: { L, n: s, s: 1 },
        };
      }
      return {
        q: ['Write the length of a parabolic cable divided by its span, $s/L$, to second order in the sag ratio $n$.', '放物線のケーブルの長さを径間で割った $s/L$ を、サグ比 $n$ の 2 次まで書いてください。'],
        a: { type: 'expr', v: '1+8*n^2/3', vars: ['n'], dom: { n: [0.05, 0.2] }, lhs: ['$s/L \\approx$', '$s/L \\approx$'] },
        hint: ['$\\sqrt{1+y^{\\prime 2}} \\approx 1 + \\tfrac12 y^{\\prime 2}$ with $y^{\\prime} = 8fx/L^2$.', '$y^{\\prime} = 8fx/L^2$ として $\\sqrt{1+y^{\\prime 2}} \\approx 1 + \\tfrac12 y^{\\prime 2}$ です。'],
        sol: [['$s \\approx \\int_{-L/2}^{L/2}\\bigl(1 + 32f^2x^2/L^4\\bigr)dx = L + \\tfrac{8}{3}f^2/L$.', '$s \\approx \\int_{-L/2}^{L/2}\\bigl(1 + 32f^2x^2/L^4\\bigr)dx = L + \\tfrac{8}{3}f^2/L$ です。'], ['Dividing by $L$: $s/L \\approx 1 + \\tfrac83 n^2$. The cable stretches by $\\tfrac{16}{3}n\\,\\delta n\\,L$ when the sag ratio grows by $\\delta n$, which is why sag is so sensitive to temperature.', '$L$ で割ると $s/L \\approx 1 + \\tfrac83 n^2$ です。サグ比が $\\delta n$ 増えるとケーブルは $\\tfrac{16}{3}n\\,\\delta n\\,L$ 伸びる必要があり、そのためサグは温度にとても敏感です。']],
      };
    },
  ];

  /* ---------------- deck-modes ---------------- */
  Q['deck-modes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const L = r.step(400, 2000, 1), s = rd(r.step(0.07, 0.15, 0.001)), f = s * L, f1 = Math.sqrt(G / (8 * f));
        return {
          q: [`A suspended span of $${L}$ m has sag $${n(f, 2)}$ m. Its whole weight hangs from the cables. What is the frequency of the first antisymmetric vertical mode? In Hz, three decimals.`, `径間 $${L}$ m の吊り径間のサグは $${n(f, 2)}$ m で、重さはすべてケーブルに吊られています。最初の逆対称鉛直モードの振動数は何 Hz ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: f1, tol: 0.0006, unit: ['Hz', 'Hz'] },
          hint: ['$f_1 = \\sqrt{g/8f}$.', '$f_1 = \\sqrt{g/8f}$ です。'],
          sol: [[`$c^2 = gL^2/8f$ and the mode has one full wave, $\\omega = 2\\pi c/L$, so $f_1 = \\sqrt{g/8f}$.`, `$c^2 = gL^2/8f$ で、このモードは 1 波長分なので $\\omega = 2\\pi c/L$、よって $f_1 = \\sqrt{g/8f}$ です。`], [`$\\sqrt{9.81/(8\\times${n(f, 2)})} = ${n(f1, 4)}$ Hz, a period of $${n(1 / f1, 3)}$ s, set by the sag alone.`, `$\\sqrt{9.81/(8\\times${n(f, 2)})} = ${n(f1, 4)}$ Hz、周期は $${n(1 / f1, 3)}$ s で、サグだけで決まります。`]],
          set: { kind: 0, mode: 1, L, n: s },
        };
      }
      if (form === 1) {
        const f1 = rd(r.real(0.09, 0.2, 3), 3), j = r.int(2, 4);
        return {
          q: [`The first antisymmetric vertical mode of a span is at $${n(f1, 3)}$ Hz. What is the frequency of the antisymmetric mode with $${2 * j}$ half-waves? In Hz.`, `ある径間の最初の逆対称鉛直モードは $${n(f1, 3)}$ Hz です。半波が $${2 * j}$ 個の逆対称モードの振動数は何 Hz ですか。`],
          a: { type: 'num', v: j * f1, rel: 0.003, unit: ['Hz', 'Hz'] },
          hint: ['Antisymmetric modes do not stretch the cable: they are taut-string modes.', '逆対称モードはケーブルを伸ばさないので、張った弦のモードです。'],
          sol: [['For a taut string the frequency is proportional to the number of half-waves.', '張った弦では振動数は半波の数に比例します。'], [`$${2 * j}/2\\times${n(f1, 3)} = ${n(j * f1, 4)}$ Hz.`, `$${2 * j}/2\\times${n(f1, 3)} = ${n(j * f1, 4)}$ Hz です。`]],
        };
      }
      return {
        q: ['Which kind of deck mode has to stretch the main cable?', '主ケーブルを伸ばさなければならないのは、どの種類の床版のモードですか。'],
        a: { type: 'choice', v: 0, opts: [['A symmetric mode, which raises or lowers the span as a whole on balance', '対称モード。差し引きで径間全体を上げたり下げたりするため'], ['An antisymmetric mode, because it has a node at midspan', '逆対称モード。中央に節があるため'], ['Every mode stretches the cable equally', 'すべてのモードが同じだけケーブルを伸ばす'], ['Only torsional modes', 'ねじれモードだけ']] },
        hint: ['The cable stretches when the area under the displaced shape is not zero.', '変位した形の下の面積がゼロでないとき、ケーブルは伸びます。'],
        sol: [['An antisymmetric shape lifts one half as much as it lowers the other, so the net area and the change in cable length are zero.', '逆対称の形は片側を上げた分だけもう片側を下げるので、正味の面積もケーブル長の変化もゼロです。'], ['A symmetric shape has a net area, so it lengthens or shortens the cable, which steel strongly resists: that is the extra stiffness measured by $\\lambda^2$.', '対称の形には正味の面積があるので、ケーブルを伸ばしたり縮めたりし、鋼はそれに強く抵抗します。それが $\\lambda^2$ で測られる追加の剛性です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const L = r.step(400, 2000, 1), s = rd(r.step(0.07, 0.15, 0.001)), gam = rd(r.step(0, 1.5, 0.05), 2), f1 = Math.sqrt(G / (8 * s * L)), ft = f1 * Math.sqrt(2 * (1 + gam));
        return {
          q: [`Span $${L}$ m, sag ratio $${n(s, 3)}$, deck torsional stiffness ratio $\\gamma = ${n(gam, 2)}$, mass radius of gyration $r^2 = B^2/8$. What is the period of the first antisymmetric torsional mode? In seconds.`, `径間 $${L}$ m、サグ比 $${n(s, 3)}$、床版のねじり剛性比 $\\gamma = ${n(gam, 2)}$、質量の回転半径 $r^2 = B^2/8$ です。最初の逆対称ねじれモードの周期は何秒ですか。`],
          a: { type: 'num', v: 1 / ft, rel: 0.004, unit: ['s', 's'] },
          hint: ['The torsional wave speed is $c\\sqrt{2(1+\\gamma)}$.', 'ねじれの波の速さは $c\\sqrt{2(1+\\gamma)}$ です。'],
          sol: [[`The vertical mode is at $\\sqrt{g/8f} = \\sqrt{9.81/(8\\times${n(s * L, 2)})} = ${n(f1, 4)}$ Hz.`, `鉛直モードは $\\sqrt{g/8f} = \\sqrt{9.81/(8\\times${n(s * L, 2)})} = ${n(f1, 4)}$ Hz です。`], [`Torsion multiplies it by $\\sqrt{2(1+${n(gam, 2)})} = ${n(Math.sqrt(2 * (1 + gam)), 4)}$: $${n(ft, 4)}$ Hz, a period of $${n(1 / ft, 4)}$ s.`, `ねじれではそれが $\\sqrt{2(1+${n(gam, 2)})} = ${n(Math.sqrt(2 * (1 + gam)), 4)}$ 倍になり、$${n(ft, 4)}$ Hz、周期は $${n(1 / ft, 4)}$ s です。`]],
          set: { kind: 1, mode: 1, L, n: s, gam },
        };
      }
      if (form === 1) {
        const L = r.step(400, 2000, 1), s = rd(r.step(0.06, 0.16, 0.001)), l2 = lam2(s);
        return {
          q: [`Find Irvine's $\\lambda^2 = (8n)^2 (E/\\sigma)(L/L_e)$ for sag ratio $n = ${n(s, 3)}$, with $E = 200$ GPa, dead-load stress $\\sigma = 450$ MPa and $L_e = L(1 + 8n^2)$.`, `サグ比 $n = ${n(s, 3)}$、$E = 200$ GPa、死荷重での応力 $\\sigma = 450$ MPa、$L_e = L(1 + 8n^2)$ のとき、アーヴァインの $\\lambda^2 = (8n)^2 (E/\\sigma)(L/L_e)$ を求めてください。`],
          a: { type: 'num', v: l2, rel: 0.004 },
          hint: ['$E/\\sigma = 444.4$.', '$E/\\sigma = 444.4$ です。'],
          sol: [[`$(8\\times${n(s, 3)})^2 = ${n(64 * s * s, 5)}$ and $L/L_e = 1/${n(1 + 8 * s * s, 5)}$.`, `$(8\\times${n(s, 3)})^2 = ${n(64 * s * s, 5)}$、$L/L_e = 1/${n(1 + 8 * s * s, 5)}$ です。`], [`$\\lambda^2 = ${n(64 * s * s, 5)}\\times444.4/${n(1 + 8 * s * s, 5)} = ${n(l2, 4)}$, well above $4\\pi^2 = 39.5$, so the lowest mode is antisymmetric.`, `$\\lambda^2 = ${n(64 * s * s, 5)}\\times444.4/${n(1 + 8 * s * s, 5)} = ${n(l2, 4)}$ で、$4\\pi^2 = 39.5$ を大きく上回るので、最も低いモードは逆対称です。`]],
          set: { kind: 0, L, n: s },
        };
      }
      const L = r.step(400, 2000, 1), s = rd(r.step(0.06, 0.16, 0.001)), c = Math.sqrt((G * L) / (8 * s));
      return {
        q: [`With the whole weight on the cables, what is the speed $c = \\sqrt{2H/m}$ of a vertical wave along a $${L}$ m span with sag ratio $${n(s, 3)}$? In m/s.`, `重さがすべてケーブルにかかっているとき、サグ比 $${n(s, 3)}$、径間 $${L}$ m の径間に沿った鉛直の波の速さ $c = \\sqrt{2H/m}$ は何 m/s ですか。`],
        a: { type: 'num', v: c, rel: 0.004, unit: ['m/s', 'm/s'] },
        hint: ['Two cables each with $H = mgL^2/16f$.', 'ケーブル 2 本がそれぞれ $H = mgL^2/16f$ を受け持ちます。'],
        sol: [['$2H/m = gL^2/8f = gL/8n$, independent of the mass.', '$2H/m = gL^2/8f = gL/8n$ で、質量によりません。'], [`$c = \\sqrt{9.81\\times${L}/(8\\times${n(s, 3)})} = ${n(c, 4)}$ m/s; a wave crosses the span in $${n(L / c, 3)}$ s.`, `$c = \\sqrt{9.81\\times${L}/(8\\times${n(s, 3)})} = ${n(c, 4)}$ m/s で、波は $${n(L / c, 3)}$ s で径間を渡ります。`]],
        set: { kind: 0, L, n: s },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const sig = r.step(300, 800, 50), es = 200e3 / sig, s = Math.sqrt((4 * PI * PI) / (64 * es - 32 * PI * PI));
        return {
          q: [`Cables at $E = 200$ GPa carry a dead-load stress of $${sig}$ MPa, and $L_e = L(1 + 8n^2)$. Below what sag ratio does the lowest vertical mode become symmetric, that is, where is $\\lambda^2 = 4\\pi^2$? Four decimals.`, `$E = 200$ GPa のケーブルが死荷重で $${sig}$ MPa の応力を受け、$L_e = L(1 + 8n^2)$ です。サグ比がいくら未満になると最も低い鉛直モードが対称になりますか。すなわち $\\lambda^2 = 4\\pi^2$ となるのはどこですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.00012 },
          hint: ['Solve $64n^2(E/\\sigma)/(1 + 8n^2) = 4\\pi^2$.', '$64n^2(E/\\sigma)/(1 + 8n^2) = 4\\pi^2$ を解きます。'],
          sol: [[`$E/\\sigma = ${n(es, 4)}$, so $n^2(64E/\\sigma - 32\\pi^2) = 4\\pi^2$.`, `$E/\\sigma = ${n(es, 4)}$ なので $n^2(64E/\\sigma - 32\\pi^2) = 4\\pi^2$ です。`], [`$n = ${n(s, 5)}$. Real bridges sag far more than this, so their lowest mode is antisymmetric; only a very flat cable, such as a stay or a power line, has a symmetric lowest mode.`, `$n = ${n(s, 5)}$ です。実際の橋のサグはこれよりはるかに大きいので、最も低いモードは逆対称です。最も低いモードが対称になるのは、斜張ケーブルや送電線のようなとても平らなケーブルだけです。`]],
        };
      }
      if (form === 1) return {
        q: ['Write the frequency in Hz of the first antisymmetric vertical mode as a function of the sag $f$ in metres ($g = 9.81$).', '最初の逆対称鉛直モードの振動数（Hz）を、サグ $f$（m）の関数として書いてください（$g = 9.81$）。'],
        a: { type: 'expr', v: 'sqrt(9.81/(8*f))', vars: ['f'], dom: { f: [20, 250] }, lhs: ['$f_1 =$', '$f_1 =$'] },
        hint: ['$\\omega = 2\\pi c/L$ with $c^2 = gL^2/8f$.', '$c^2 = gL^2/8f$ として $\\omega = 2\\pi c/L$ です。'],
        sol: [['$f_1 = \\omega/2\\pi = c/L = \\sqrt{gL^2/8f}/L$.', '$f_1 = \\omega/2\\pi = c/L = \\sqrt{gL^2/8f}/L$ です。'], ['$f_1 = \\sqrt{9.81/(8f)}$: the span length and the mass drop out, just as for a pendulum, whose length here is $8f/4\\pi^2$.', '$f_1 = \\sqrt{9.81/(8f)}$ で、径間の長さと質量は消えます。振り子と同じで、その長さはここでは $8f/4\\pi^2$ です。']],
      };
      let l2 = r.real(8, 200, 1); if (l2 > 32 && l2 < 48) l2 += 20;
      const b = symRoot(l2), sym = b < 2 * PI;
      return {
        q: [`A cable has $\\lambda^2 = ${n(l2, 1)}$. Is its lowest vertical mode symmetric or antisymmetric?`, `$\\lambda^2 = ${n(l2, 1)}$ のケーブルの最も低い鉛直モードは対称ですか、逆対称ですか。`],
        a: { type: 'choice', fixed: true, v: sym ? 0 : 1, opts: [['Symmetric', '対称'], ['Antisymmetric', '逆対称']] },
        hint: ['Compare $\\lambda^2$ with $4\\pi^2$, where the first symmetric root reaches $2\\pi$.', '$\\lambda^2$ を、最初の対称の根が $2\\pi$ に達する $4\\pi^2$ と比べます。'],
        sol: [[`The first symmetric root of $\\tan\\frac{\\beta}{2} = \\frac{\\beta}{2} - \\frac{4}{\\lambda^2}\\bigl(\\frac{\\beta}{2}\\bigr)^3$ is $\\beta = ${n(b / PI, 4)}\\pi$; the first antisymmetric mode has $\\beta = 2\\pi$.`, `$\\tan\\frac{\\beta}{2} = \\frac{\\beta}{2} - \\frac{4}{\\lambda^2}\\bigl(\\frac{\\beta}{2}\\bigr)^3$ の最初の対称の根は $\\beta = ${n(b / PI, 4)}\\pi$ で、最初の逆対称モードは $\\beta = 2\\pi$ です。`], [sym ? [`$\\lambda^2 = ${n(l2, 1)} < 4\\pi^2 = 39.48$: the cable stretches easily enough that the symmetric mode is lower.`, `$\\lambda^2 = ${n(l2, 1)} < 4\\pi^2 = 39.48$ で、ケーブルが十分伸びやすいので対称モードの方が低くなります。`] : [`$\\lambda^2 = ${n(l2, 1)} > 4\\pi^2 = 39.48$: stretching is so stiff that the antisymmetric mode, which needs none, is lower.`, `$\\lambda^2 = ${n(l2, 1)} > 4\\pi^2 = 39.48$ で、伸びがとても硬いので、伸びを必要としない逆対称モードの方が低くなります。`]][0]],
      };
    },
  ];

  /* ---------------- torsional-flutter ---------------- */
  Q['torsional-flutter'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const U = r.step(5, 40, 0.5), Vr = U / (FL.f0 * FL.B);
        return {
          q: [`A deck $B = 11.9$ m wide twists at $f = 0.2$ Hz in a $${n(U, 1)}$ m/s wind. What is the reduced speed $U/fB$? Two decimals.`, `幅 $B = 11.9$ m の床版が、風速 $${n(U, 1)}$ m/s の風の中で $f = 0.2$ Hz でねじれています。換算風速 $U/fB$ はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: Vr, tol: 0.006 },
          hint: ['The number of deck widths the air travels in one cycle.', '1 周期の間に空気が進む距離を床版の幅で数えたものです。'],
          sol: [[`$fB = 0.2\\times11.9 = 2.38$ m/s.`, `$fB = 0.2\\times11.9 = 2.38$ m/s です。`], [`$U/fB = ${n(U, 1)}/2.38 = ${n(Vr, 3)}$: the air moves $${n(Vr, 2)}$ deck widths per oscillation.`, `$U/fB = ${n(U, 1)}/2.38 = ${n(Vr, 3)}$ で、空気は 1 振動ごとに床版の幅の $${n(Vr, 2)}$ 倍進みます。`]],
          set: { U, sec: 0 },
        };
      }
      if (form === 1) {
        const U = r.step(5, 30, 0.5), fs = (FL.St * U) / FL.D;
        return {
          q: [`Estimate the vortex-shedding frequency from 2.44 m deep girders in a $${n(U, 1)}$ m/s wind, with Strouhal number 0.11. In Hz.`, `ストローハル数 0.11 として、風速 $${n(U, 1)}$ m/s で高さ 2.44 m のガーダーから渦が放出される振動数を見積もってください。Hz で答えてください。`],
          a: { type: 'num', v: fs, rel: 0.004, unit: ['Hz', 'Hz'] },
          hint: ['$f_s = \\mathrm{St}\\,U/D$.', '$f_s = \\mathrm{St}\\,U/D$ です。'],
          sol: [[`$f_s = 0.11\\times${n(U, 1)}/2.44 = ${n(fs, 4)}$ Hz.`, `$f_s = 0.11\\times${n(U, 1)}/2.44 = ${n(fs, 4)}$ Hz です。`], [`Compared with the 0.2 Hz torsional mode this is ${fs > 0.3 ? 'far too fast to be a resonance' : 'in range only at low wind, where the deck was not unstable'}.`, `0.2 Hz のねじれモードと比べると、これは${fs > 0.3 ? '共振にしては速すぎます' : '弱い風のときだけ近く、そのとき床版は不安定ではありませんでした'}。`]],
          set: { U },
        };
      }
      const z = rd(-r.step(0.1, 1, 0.1) / 100, 4), ratio = Math.exp(-2 * PI * z);
      return {
        q: [`The net damping ratio of a twisting deck is $${n(100 * z, 1)}\\%$. By what factor does the amplitude change in one cycle? Use $e^{-2\\pi\\zeta}$; four decimals.`, `ねじれる床版の正味の減衰比が $${n(100 * z, 1)}\\%$ です。1 周期で振幅は何倍になりますか。$e^{-2\\pi\\zeta}$ を使い、小数第 4 位まで答えてください。`],
        a: { type: 'num', v: ratio, tol: 0.00012 },
        hint: ['Negative damping gives a factor above one.', '負の減衰なら 1 より大きい倍率になります。'],
        sol: [[`$e^{-2\\pi(${n(z, 4)})} = e^{${n(-2 * PI * z, 5)}} = ${n(ratio, 5)}$.`, `$e^{-2\\pi(${n(z, 4)})} = e^{${n(-2 * PI * z, 5)}} = ${n(ratio, 5)}$ です。`], [`Small per cycle, but it compounds: after 100 cycles (about 8 minutes at 0.2 Hz) the amplitude is $${n(ratio ** 100, 3)}$ times larger.`, `1 周期では小さくても積み重なります。100 周期後（0.2 Hz で約 8 分）には振幅は $${n(ratio ** 100, 3)}$ 倍になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a2 = rd(r.real(-0.2, 0.35, 3), 3), zs = rd(r.step(0.3, 2, 0.1), 1), zn = zs / 100 - K4 * a2;
        return {
          q: [`For the Tacoma deck $\\rho B^4/4I = 1/${n(1 / K4, 2)}$. With $\\zeta_s = ${n(zs, 1)}\\%$ and $A_2^* = ${n(a2, 3)}$, what is the net damping ratio? In %, two decimals.`, `タコマ橋の床版では $\\rho B^4/4I = 1/${n(1 / K4, 2)}$ です。$\\zeta_s = ${n(zs, 1)}\\%$、$A_2^* = ${n(a2, 3)}$ のとき、正味の減衰比はいくらですか。% で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: 100 * zn, tol: 0.006, unit: ['%', '%'] },
          hint: ['$\\zeta = \\zeta_s - \\rho B^4A_2^*/4I$.', '$\\zeta = \\zeta_s - \\rho B^4A_2^*/4I$ です。'],
          sol: [[`The wind adds $-${n(a2, 3)}/${n(1 / K4, 2)} = ${n(-100 * K4 * a2, 4)}\\%$.`, `風は $-${n(a2, 3)}/${n(1 / K4, 2)} = ${n(-100 * K4 * a2, 4)}\\%$ を加えます。`], [`$\\zeta = ${n(zs, 1)}\\% ${-K4 * a2 >= 0 ? '+' : '-'} ${n(Math.abs(100 * K4 * a2), 4)}\\% = ${n(100 * zn, 4)}\\%$: ${zn < 0 ? 'negative, so the twist grows' : 'positive, so the twist dies away'}.`, `$\\zeta = ${n(zs, 1)}\\% ${-K4 * a2 >= 0 ? '+' : '-'} ${n(Math.abs(100 * K4 * a2), 4)}\\% = ${n(100 * zn, 4)}\\%$ で、${zn < 0 ? '負なのでねじれは成長します' : '正なのでねじれは減衰します'}。`]],
        };
      }
      if (form === 1) {
        const U = r.step(10, 32, 0.5), zs = rd(r.step(0.3, 1.5, 0.1), 1), a2 = A2H(U), zn = zs / 100 - K4 * a2;
        return {
          q: [`The H-section has $A_2^* = 0.0327(U/fB - 4)$, with $fB = 2.38$ m/s and $\\rho B^4/4I = 1/${n(1 / K4, 2)}$. At $U = ${n(U, 1)}$ m/s with $\\zeta_s = ${n(zs, 1)}\\%$, what is the net damping ratio? In %, two decimals.`, `H 形断面では $A_2^* = 0.0327(U/fB - 4)$、$fB = 2.38$ m/s、$\\rho B^4/4I = 1/${n(1 / K4, 2)}$ です。$U = ${n(U, 1)}$ m/s、$\\zeta_s = ${n(zs, 1)}\\%$ のとき、正味の減衰比はいくらですか。% で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: 100 * zn, tol: 0.006, unit: ['%', '%'] },
          hint: ['Reduced speed first, then $A_2^*$, then the damping.', 'まず換算風速、次に $A_2^*$、それから減衰を求めます。'],
          sol: [[`$U/fB = ${n(U / (FL.f0 * FL.B), 4)}$, so $A_2^* = ${n(a2, 4)}$.`, `$U/fB = ${n(U / (FL.f0 * FL.B), 4)}$ なので $A_2^* = ${n(a2, 4)}$ です。`], [`$\\zeta = ${n(zs, 1)}\\% - ${n(a2, 4)}/${n(1 / K4, 2)} = ${n(100 * zn, 4)}\\%$, ${zn < 0 ? 'past the flutter onset' : 'still stable'}.`, `$\\zeta = ${n(zs, 1)}\\% - ${n(a2, 4)}/${n(1 / K4, 2)} = ${n(100 * zn, 4)}\\%$ で、${zn < 0 ? 'フラッターの発生風速を超えています' : 'まだ安定です'}。`]],
          set: { U, zeta: zs, sec: 0 },
        };
      }
      const a2 = rd(r.real(0.05, 0.4, 3), 3), zs = rd(r.step(0.3, 2, 0.1), 1), ratio = (K4 * a2) / (zs / 100);
      return {
        q: [`Per cycle of twisting, the wind does work $\\pi\\omega\\theta_0^2\\cdot\\tfrac12\\rho B^4\\omega A_2^*$ and the structure dissipates $\\pi\\omega\\theta_0^2\\cdot 2I\\zeta_s\\omega$. With $\\rho B^4/4I = 1/${n(1 / K4, 2)}$, $A_2^* = ${n(a2, 3)}$ and $\\zeta_s = ${n(zs, 1)}\\%$, what is the ratio of energy in to energy out?`, `ねじれの 1 周期あたり、風がする仕事は $\\pi\\omega\\theta_0^2\\cdot\\tfrac12\\rho B^4\\omega A_2^*$、構造が散逸するのは $\\pi\\omega\\theta_0^2\\cdot 2I\\zeta_s\\omega$ です。$\\rho B^4/4I = 1/${n(1 / K4, 2)}$、$A_2^* = ${n(a2, 3)}$、$\\zeta_s = ${n(zs, 1)}\\%$ のとき、入力と散逸のエネルギーの比はいくらですか。`],
        a: { type: 'num', v: ratio, rel: 0.005 },
        hint: ['The common factors cancel: the ratio is $\\rho B^4A_2^*/4I\\zeta_s$.', '共通因子は消え、比は $\\rho B^4A_2^*/4I\\zeta_s$ です。'],
        sol: [[`Ratio $= \\dfrac{\\rho B^4A_2^*}{4I\\zeta_s} = \\dfrac{${n(a2, 3)}/${n(1 / K4, 2)}}{${n(zs / 100, 4)}}$.`, `比 $= \\dfrac{\\rho B^4A_2^*}{4I\\zeta_s} = \\dfrac{${n(a2, 3)}/${n(1 / K4, 2)}}{${n(zs / 100, 4)}}$ です。`], [`$= ${n(ratio, 4)}$. ${ratio > 1 ? 'Above one: each cycle ends with more energy than it started with, which is flutter.' : 'Below one: the structure dissipates more than the wind supplies, so the motion decays.'}`, `$= ${n(ratio, 4)}$ です。${ratio > 1 ? '1 を超えているので、各周期の終わりには始めより多くのエネルギーがあり、これがフラッターです。' : '1 未満なので、構造が風の供給より多く散逸し、運動は減衰します。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const zs = rd(r.step(0.3, 1.5, 0.1), 1), Vr = FL.V0 + (zs / 100) / (K4 * FL.slope), Uc = Vr * FL.f0 * FL.B;
        return {
          q: [`The H-section has $A_2^* = 0.0327(U/fB - 4)$, with $fB = 2.38$ m/s and $\\rho B^4/4I = 1/${n(1 / K4, 2)}$. With $\\zeta_s = ${n(zs, 1)}\\%$, at what wind speed does torsional flutter begin? In m/s.`, `H 形断面では $A_2^* = 0.0327(U/fB - 4)$、$fB = 2.38$ m/s、$\\rho B^4/4I = 1/${n(1 / K4, 2)}$ です。$\\zeta_s = ${n(zs, 1)}\\%$ のとき、ねじれフラッターは何 m/s の風速で始まりますか。`],
          a: { type: 'num', v: Uc, rel: 0.004, unit: ['m/s', 'm/s'] },
          hint: ['Net damping zero: $A_2^* = 4I\\zeta_s/\\rho B^4$.', '正味の減衰がゼロ：$A_2^* = 4I\\zeta_s/\\rho B^4$ です。'],
          sol: [[`Onset needs $A_2^* = ${n(1 / K4, 2)}\\times${n(zs / 100, 4)} = ${n(zs / 100 / K4, 4)}$.`, `発生には $A_2^* = ${n(1 / K4, 2)}\\times${n(zs / 100, 4)} = ${n(zs / 100 / K4, 4)}$ が必要です。`], [`$U/fB = 4 + ${n(zs / 100 / K4, 4)}/0.0327 = ${n(Vr, 4)}$, so $U_c = 2.38\\times${n(Vr, 4)} = ${n(Uc, 4)}$ m/s.`, `$U/fB = 4 + ${n(zs / 100 / K4, 4)}/0.0327 = ${n(Vr, 4)}$ なので $U_c = 2.38\\times${n(Vr, 4)} = ${n(Uc, 4)}$ m/s です。`], ['Extra damping buys only a modest rise in the onset speed; changing the section’s aerodynamics changes it far more.', '減衰を増やしても発生風速はわずかしか上がりません。断面の空力特性を変える方がはるかに効きます。']],
          set: { zeta: zs, sec: 0, U: Math.min(40, Math.round(Uc * 2) / 2) },
        };
      }
      if (form === 1) {
        const zs = rd(r.step(0.3, 0.8, 0.1), 1), Vc = FL.V0 + (zs / 100) / (K4 * FL.slope), Uc = Vc * FL.f0 * FL.B, U = Math.min(40, Math.round((Uc + r.step(3, 10, 0.5)) * 2) / 2);
        const zn = zs / 100 - K4 * A2H(U), t2 = Math.log(2) / (-zn * W0);
        return {
          q: [`With the H-section ($A_2^* = 0.0327(U/fB - 4)$, $fB = 2.38$ m/s, $\\rho B^4/4I = 1/${n(1 / K4, 2)}$, $f = 0.2$ Hz) and $\\zeta_s = ${n(zs, 1)}\\%$, how long does a small twist take to double at $U = ${n(U, 1)}$ m/s? In seconds.`, `H 形断面（$A_2^* = 0.0327(U/fB - 4)$、$fB = 2.38$ m/s、$\\rho B^4/4I = 1/${n(1 / K4, 2)}$、$f = 0.2$ Hz）で $\\zeta_s = ${n(zs, 1)}\\%$ のとき、$U = ${n(U, 1)}$ m/s で小さなねじれが 2 倍になるのに何秒かかりますか。`],
          a: { type: 'num', v: t2, rel: 0.006, unit: ['s', 's'] },
          hint: ['The envelope is $e^{-\\zeta\\omega t}$; set it equal to 2.', '包絡線は $e^{-\\zeta\\omega t}$ です。それを 2 とおきます。'],
          sol: [[`$A_2^* = ${n(A2H(U), 4)}$, so $\\zeta = ${n(zs / 100, 4)} - ${n(K4 * A2H(U), 5)} = ${n(zn, 5)}$.`, `$A_2^* = ${n(A2H(U), 4)}$ なので $\\zeta = ${n(zs / 100, 4)} - ${n(K4 * A2H(U), 5)} = ${n(zn, 5)}$ です。`], [`$t_2 = \\ln 2/(|\\zeta|\\omega) = 0.6931/(${n(-zn, 5)}\\times${n(W0, 4)}) = ${n(t2, 4)}$ s.`, `$t_2 = \\ln 2/(|\\zeta|\\omega) = 0.6931/(${n(-zn, 5)}\\times${n(W0, 4)}) = ${n(t2, 4)}$ s です。`], ['Growth by doubling every few minutes is slow at first and then relentless, which matches the hour-long build-up before the collapse only qualitatively: the real amplitude was limited by nonlinear effects this model leaves out.', '数分ごとに 2 倍になる成長は、初めはゆっくりで、やがて容赦なく進みます。崩壊前の約 1 時間の成長とは定性的にしか合いません。実際の振幅は、このモデルが含まない非線形な効果で制限されていました。']],
          set: { U, zeta: zs, sec: 0 },
        };
      }
      const Ut = r.step(22, 38, 1), Vr = Ut / (FL.f0 * FL.B), zreq = K4 * FL.slope * (Vr - FL.V0);
      return {
        q: [`With the H-section ($A_2^* = 0.0327(U/fB - 4)$, $fB = 2.38$ m/s, $\\rho B^4/4I = 1/${n(1 / K4, 2)}$), what structural damping ratio would push the flutter onset up to $${Ut}$ m/s? In %, two decimals.`, `H 形断面（$A_2^* = 0.0327(U/fB - 4)$、$fB = 2.38$ m/s、$\\rho B^4/4I = 1/${n(1 / K4, 2)}$）で、フラッターの発生風速を $${Ut}$ m/s まで上げるには、構造減衰比がいくら必要ですか。% で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: 100 * zreq, tol: 0.006, unit: ['%', '%'] },
        hint: ['At onset $\\zeta_s = \\rho B^4A_2^*/4I$ at that speed.', '発生風速では、その風速で $\\zeta_s = \\rho B^4A_2^*/4I$ です。'],
        sol: [[`$U/fB = ${Ut}/2.38 = ${n(Vr, 4)}$, $A_2^* = 0.0327\\times${n(Vr - FL.V0, 4)} = ${n(FL.slope * (Vr - FL.V0), 4)}$.`, `$U/fB = ${Ut}/2.38 = ${n(Vr, 4)}$、$A_2^* = 0.0327\\times${n(Vr - FL.V0, 4)} = ${n(FL.slope * (Vr - FL.V0), 4)}$ です。`], [`$\\zeta_s = ${n(FL.slope * (Vr - FL.V0), 4)}/${n(1 / K4, 2)} = ${n(100 * zreq, 4)}\\%$. Steel bridges rarely have more than 1 to 2%, which is why the cure is a deck that the wind damps.`, `$\\zeta_s = ${n(FL.slope * (Vr - FL.V0), 4)}/${n(1 / K4, 2)} = ${n(100 * zreq, 4)}\\%$ です。鋼の橋の減衰は 1 から 2% を超えることがまれなので、対策は風が減衰させる床版にすることです。`]],
        set: { zeta: rd(Math.min(3, Math.max(0.2, Math.round(1000 * zreq) / 10)), 1), sec: 0, U: Ut },
      };
    },
  ];
})();
