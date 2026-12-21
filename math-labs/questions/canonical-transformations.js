'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, D2R = PI / 180, R2D = 180 / PI;
  const f2 = (x) => n(x, 2), f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const ellipK = (k) => { let a = 1, b = Math.sqrt(1 - k * k); for (let i = 0; i < 30; i++) { const a1 = (a + b) / 2; b = Math.sqrt(a * b); a = a1; } return PI / (2 * a); };
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];

  /* ---------------- ct-action-angle ---------------- */
  Q['ct-action-angle'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.pick([0.5, 1, 1.5, 2, 3, 4.5]), w = r.pick([0.5, 1, 2, 2.5, 4]);
        return {
          q: [`A harmonic oscillator of angular frequency $\\omega = ${n(w)}$ has energy $E = ${n(E)}$. What is its action $J$?`, `角振動数 $\\omega = ${n(w)}$ の調和振動子のエネルギーが $E = ${n(E)}$ です。アクション $J$ はいくつですか。`],
          a: { type: 'num', v: E / w },
          hint: ['The orbit is an ellipse of area $2\\pi E/\\omega$.', '軌道は面積 $2\\pi E/\\omega$ の楕円です。'],
          sol: [[`$J = \\frac{1}{2\\pi}\\oint p\\,dq = \\frac{1}{2\\pi}\\cdot\\frac{2\\pi E}{\\omega} = E/\\omega$.`, `$J = \\frac{1}{2\\pi}\\oint p\\,dq = \\frac{1}{2\\pi}\\cdot\\frac{2\\pi E}{\\omega} = E/\\omega$ です。`], [`$J = ${n(E)}/${n(w)} = ${f3(E / w)}$. In the old quantum theory this was set equal to $n\\hbar$, giving $E = n\\hbar\\omega$.`, `$J = ${n(E)}/${n(w)} = ${f3(E / w)}$ です。前期量子論ではこれを $n\\hbar$ とおき、$E = n\\hbar\\omega$ を得ました。`]],
          ...(w === 1 && E <= 1.95 ? { set: { sys: 0, E } } : {}),
        };
      }
      if (form === 1) {
        const J = r.pick([0.25, 0.5, 1, 1.5, 2]);
        return {
          q: [`An orbit has action $J = ${n(J)}$. What area does it enclose in the phase plane?`, `ある軌道のアクションは $J = ${n(J)}$ です。相平面で囲む面積はいくつですか。`],
          a: { type: 'num', v: 2 * PI * J, show: `${n(2 * J)}\\pi` },
          hint: ['$J$ is the area divided by $2\\pi$.', '$J$ は面積を $2\\pi$ で割ったものです。'],
          sol: [['$J = \\frac{1}{2\\pi}\\oint p\\,dq$ and $\\oint p\\,dq$ is the enclosed area.', '$J = \\frac{1}{2\\pi}\\oint p\\,dq$ で、$\\oint p\\,dq$ は囲まれた面積です。'], [`Area $= 2\\pi J = ${f4(2 * PI * J)}$. Since canonical maps preserve area, this number is the same in any canonical coordinates.`, `面積 $= 2\\pi J = ${f4(2 * PI * J)}$ です。正準写像は面積を保つので、この数はどんな正準座標でも同じです。`]],
          ...(J <= 1.95 ? { set: { sys: 0, E: J } } : {}),
        };
      }
      const c = r.pick([1, 2, 3]), cs = c === 1 ? '' : String(c), J = r.pick([0.25, 1, 4]), w = 1.5 * c * Math.sqrt(J);
      return {
        q: [`A system has $H(J) = ${cs}J^{3/2}$ in action-angle variables. How fast does the angle advance when $J = ${n(J)}$?`, `アクション角変数で $H(J) = ${cs}J^{3/2}$ の系があります。$J = ${n(J)}$ のとき、角度はどれだけの速さで進みますか。`],
        a: { type: 'num', v: w },
        hint: ['Hamilton\'s equation for the angle is $\\dot\\theta = \\partial H/\\partial J$.', '角度についてのハミルトンの方程式は $\\dot\\theta = \\partial H/\\partial J$ です。'],
        sol: [[`$\\dot\\theta = \\dfrac{dH}{dJ} = \\tfrac32\\cdot${c}\\,J^{1/2}$.`, `$\\dot\\theta = \\dfrac{dH}{dJ} = \\tfrac32\\cdot${c}\\,J^{1/2}$ です。`], [`At $J = ${n(J)}$: $\\omega = ${f3(w)}$, constant along the orbit, because $J$ is.`, `$J = ${n(J)}$ では $\\omega = ${f3(w)}$ で、$J$ が一定なので軌道に沿って一定です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const th = r.pick([30, 60, 90, 120, 150]), k = Math.sin((th * D2R) / 2), Tn = 4 * ellipK(k);
        return {
          q: [`A pendulum with small-swing period $2\\pi$ (so $\\omega_0 = 1$) swings with amplitude $${th}^\\circ$. Its period is $4K(k)$ with $k = \\sin(\\theta_0/2)$. Find the period.`, `小さな振れでの周期が $2\\pi$（つまり $\\omega_0 = 1$）の振り子が振幅 $${th}^\\circ$ で振れています。周期は $k = \\sin(\\theta_0/2)$ として $4K(k)$ です。周期を求めてください。`],
          a: { type: 'num', v: Tn, tol: 0.005 },
          hint: ['$K(k)$ can be computed by the arithmetic-geometric mean: $K = \\pi/(2\\,\\mathrm{AGM}(1, \\sqrt{1-k^2}))$.', '$K(k)$ は算術幾何平均で計算できます。$K = \\pi/(2\\,\\mathrm{AGM}(1, \\sqrt{1-k^2}))$ です。'],
          sol: [[`$k = \\sin${n(th / 2)}^\\circ = ${f4(k)}$ and $K(k) = ${f4(ellipK(k))}$.`, `$k = \\sin${n(th / 2)}^\\circ = ${f4(k)}$、$K(k) = ${f4(ellipK(k))}$ です。`], [`$T = 4K = ${f3(Tn)}$, ${n((Tn / (2 * PI) - 1) * 100, 1)}% longer than $2\\pi$: the frequency $\\omega = dE/dJ$ falls as the action grows.`, `$T = 4K = ${f3(Tn)}$ で、$2\\pi$ より ${n((Tn / (2 * PI) - 1) * 100, 1)}% 長くなります。アクションが増えると振動数 $\\omega = dE/dJ$ は下がります。`]],
          set: { sys: 1, E: Math.round((1 - Math.cos(th * D2R)) * 100) / 100 },
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 1, 1.5, 2]), b = r.pick([0.4, 0.8, 1.2, 3]);
        return {
          q: [`An orbit in the phase plane is the ellipse $q^2/${n(a * a)} + p^2/${n(b * b)} = 1$. What is its action?`, `相平面の軌道が楕円 $q^2/${n(a * a)} + p^2/${n(b * b)} = 1$ です。アクションはいくつですか。`],
          a: { type: 'num', v: (a * b) / 2 },
          hint: ['An ellipse with semi-axes $a$ and $b$ has area $\\pi ab$.', '半軸 $a$、$b$ の楕円の面積は $\\pi ab$ です。'],
          sol: [[`The semi-axes are $${n(a)}$ and $${n(b)}$, so the area is $\\pi\\cdot${n(a)}\\cdot${n(b)}$.`, `半軸は $${n(a)}$ と $${n(b)}$ なので、面積は $\\pi\\cdot${n(a)}\\cdot${n(b)}$ です。`], [`$J = \\pi ab/2\\pi = ab/2 = ${f3((a * b) / 2)}$.`, `$J = \\pi ab/2\\pi = ab/2 = ${f3((a * b) / 2)}$ です。`]],
        };
      }
      const m = r.pick([1, 2, 0.5]), w = r.pick([2, 3, 5]), A = r.pick([0.1, 0.2, 0.5]), E = 0.5 * m * w * w * A * A;
      return {
        q: [`A mass $m = ${n(m)}$ kg on a spring oscillates at $\\omega = ${w}$ rad/s with amplitude $${n(A)}$ m. Find its action in J·s.`, `ばねにつけた質量 $m = ${n(m)}$ kg が $\\omega = ${w}$ rad/s、振幅 $${n(A)}$ m で振動しています。アクションを J·s で求めてください。`],
        a: { type: 'num', v: E / w, unit: ['J·s', 'J·s'] },
        hint: ['Find the energy $\\tfrac12m\\omega^2A^2$ first, then use $J = E/\\omega$.', 'まずエネルギー $\\tfrac12m\\omega^2A^2$ を求め、$J = E/\\omega$ を使います。'],
        sol: [[`$E = \\tfrac12\\cdot${n(m)}\\cdot${w}^2\\cdot${n(A)}^2 = ${f4(E)}$ J.`, `$E = \\tfrac12\\cdot${n(m)}\\cdot${w}^2\\cdot${n(A)}^2 = ${f4(E)}$ J です。`], [`$J = E/\\omega = ${n(E / w, 4)}$ J·s, about $10^{${Math.round(Math.log10(E / w / 1.0546e-34))}}$ times $\\hbar$: classical actions are huge quantum numbers.`, `$J = E/\\omega = ${n(E / w, 4)}$ J·s で、$\\hbar$ の約 $10^{${Math.round(Math.log10(E / w / 1.0546e-34))}}$ 倍です。古典的なアクションは巨大な量子数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const F = r.pick([1, 2, 4]);
        return {
          q: [`A particle of unit mass moves in the potential $V = ${F === 1 ? '' : F}|q|$ (a ball bouncing between two slopes). Give its action $J$ as a function of the energy $E$.`, `単位質量の粒子がポテンシャル $V = ${F === 1 ? '' : F}|q|$（2 つの斜面の間ではねるボール）の中を動きます。アクション $J$ をエネルギー $E$ の関数として答えてください。`],
          a: { type: 'expr', v: `4*sqrt(2)*E^(3/2)/(3*pi*${F})`, vars: ['E'], dom: { E: [0.3, 3] }, lhs: ['$J(E) =$', '$J(E) =$'] },
          hint: ['By symmetry the loop integral is four times $\\int_0^{E/F}\\sqrt{2(E - Fq)}\\,dq$.', '対称性から、周回積分は $\\int_0^{E/F}\\sqrt{2(E - Fq)}\\,dq$ の 4 倍です。'],
          sol: [[`$\\int_0^{E/F}\\sqrt{2(E - Fq)}\\,dq = \\dfrac{\\sqrt2}{F}\\cdot\\tfrac23E^{3/2}$ with $F = ${F}$.`, `$F = ${F}$ として $\\int_0^{E/F}\\sqrt{2(E - Fq)}\\,dq = \\dfrac{\\sqrt2}{F}\\cdot\\tfrac23E^{3/2}$ です。`], [`$J = \\dfrac{4}{2\\pi}\\cdot\\dfrac{2\\sqrt2}{3F}E^{3/2} = \\dfrac{4\\sqrt2}{3\\pi\\cdot${F}}E^{3/2}$. Then $\\omega = dE/dJ \\propto E^{-1/2}$: higher bounces take longer, unlike the oscillator.`, `$J = \\dfrac{4}{2\\pi}\\cdot\\dfrac{2\\sqrt2}{3F}E^{3/2} = \\dfrac{4\\sqrt2}{3\\pi\\cdot${F}}E^{3/2}$ です。すると $\\omega = dE/dJ \\propto E^{-1/2}$ で、調和振動子と違い、高くはねるほど時間がかかります。`]],
        };
      }
      if (form === 1) {
        const rr = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]);
        let lo = 0, hi = 1 - 1e-12; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (PI / (2 * ellipK(m)) > rr) lo = m; else hi = m; }
        const k = (lo + hi) / 2, th = 2 * Math.asin(k) * R2D;
        return {
          q: [`A pendulum's frequency is $\\omega = \\pi\\omega_0/2K(k)$ with $k = \\sin(\\theta_0/2)$. At what amplitude $\\theta_0$ (degrees) has the frequency fallen to $${n(rr)}\\,\\omega_0$?`, `振り子の振動数は $k = \\sin(\\theta_0/2)$ として $\\omega = \\pi\\omega_0/2K(k)$ です。振動数が $${n(rr)}\\,\\omega_0$ に下がる振幅 $\\theta_0$（度）はいくつですか。`],
          a: { type: 'num', v: th, tol: 0.3, unit: ['°', '°'] },
          hint: [`Solve $K(k) = \\pi/(2\\cdot${n(rr)})$ for $k$; $K$ grows from $\\pi/2$ at $k = 0$ to infinity at $k = 1$.`, `$K(k) = \\pi/(2\\cdot${n(rr)})$ を $k$ について解きます。$K$ は $k = 0$ の $\\pi/2$ から $k = 1$ の無限大まで増えます。`],
          sol: [[`We need $K(k) = ${f4(PI / (2 * rr))}$, which by bisection gives $k = ${f4(k)}$.`, `$K(k) = ${f4(PI / (2 * rr))}$ が必要で、二分法で $k = ${f4(k)}$ を得ます。`], [`$\\theta_0 = 2\\arcsin k = ${f2(th)}^\\circ$. The frequency falls slowly at first and then plunges near $180^\\circ$, where the orbit meets the separatrix.`, `$\\theta_0 = 2\\arcsin k = ${f2(th)}^\\circ$ です。振動数ははじめゆっくり下がり、軌道がセパラトリクスに出会う $180^\\circ$ の近くで急に落ちます。`]],
          set: { sys: 1, E: Math.round(Math.min(1.95, 1 - Math.cos(th * D2R)) * 100) / 100 },
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which === 0 ? 'Is the map $(q, p) \\mapsto (Q, P) = (q, p + q^2)$ canonical?' : 'Is the map $(q, p) \\mapsto (Q, P) = (2q, 2p)$ canonical?', which === 0 ? '写像 $(q, p) \\mapsto (Q, P) = (q, p + q^2)$ は正準ですか。' : '写像 $(q, p) \\mapsto (Q, P) = (2q, 2p)$ は正準ですか。'],
        a: { type: 'choice', opts: [yes, no], v: which === 0 ? 0 : 1, fixed: true },
        hint: ['Compute the Poisson bracket $\\{Q, P\\} = \\partial_qQ\\,\\partial_pP - \\partial_pQ\\,\\partial_qP$.', 'ポアソン括弧 $\\{Q, P\\} = \\partial_qQ\\,\\partial_pP - \\partial_pQ\\,\\partial_qP$ を計算します。'],
        sol: which === 0
          ? [['$\\{Q, P\\} = 1\\cdot1 - 0\\cdot2q = 1$.', '$\\{Q, P\\} = 1\\cdot1 - 0\\cdot2q = 1$ です。'], ['So it is canonical: a shear in phase space, area preserving, generated by $F_2 = qP - q^3/3$.', 'したがって正準です。相空間のずれ変形で面積を保ち、$F_2 = qP - q^3/3$ から生成されます。']]
          : [['$\\{Q, P\\} = 2\\cdot2 - 0 = 4$.', '$\\{Q, P\\} = 2\\cdot2 - 0 = 4$ です。'], ['Not canonical: it multiplies phase-space areas by 4. (Hamilton\'s equations survive only with $H$ rescaled by 4 as well, an extended canonical map.)', '正準ではありません。相空間の面積を 4 倍します（ハミルトニアンも 4 倍すればハミルトンの方程式は保たれ、拡張された正準写像になります）。']],
      };
    },
  ];

  /* ---------------- ct-adiabatic ---------------- */
  Q['ct-adiabatic'] = [
    (r) => {
      const form = r.int(0, 2), x = r.pick([0.4, 0.5, 0.65, 1.5, 2, 2.25, 4]);
      if (form === 0) return {
        q: [`A pendulum's length is changed slowly from $\\ell_0$ to $${n(x)}\\,\\ell_0$. By what factor does its frequency change?`, `振り子の長さを $\\ell_0$ から $${n(x)}\\,\\ell_0$ へゆっくり変えます。振動数は何倍になりますか。`],
        a: { type: 'num', v: Math.sqrt(1 / x) },
        hint: ['$\\omega = \\sqrt{g/\\ell}$.', '$\\omega = \\sqrt{g/\\ell}$ です。'],
        sol: [[`$\\omega_1/\\omega_0 = \\sqrt{\\ell_0/\\ell_1} = \\sqrt{1/${n(x)}}$.`, `$\\omega_1/\\omega_0 = \\sqrt{\\ell_0/\\ell_1} = \\sqrt{1/${n(x)}}$ です。`], [`$= ${f4(Math.sqrt(1 / x))}$. This holds however fast the change is; the adiabatic theorem is about what happens to the amplitude.`, `$= ${f4(Math.sqrt(1 / x))}$ です。これは変化の速さによらず成り立ちます。断熱定理が語るのは振幅に何が起きるかです。`]],
        set: { ratio: x, tau: 20, th0: 20 },
      };
      if (form === 1) {
        const E0 = r.pick([2, 5, 10, 12]), wr = r.pick([0.5, 1.5, 2, 3]);
        return {
          q: [`An oscillator with energy $${E0}$ mJ has its frequency raised slowly by a factor $${n(wr)}$. What is its energy afterwards, in mJ?`, `エネルギー $${E0}$ mJ の振動子の振動数を、ゆっくり $${n(wr)}$ 倍にします。その後のエネルギーは何 mJ ですか。`],
          a: { type: 'num', v: E0 * wr, unit: ['mJ', 'mJ'] },
          hint: ['The action $E/\\omega$ is the adiabatic invariant.', 'アクション $E/\\omega$ が断熱不変量です。'],
          sol: [['$E/\\omega$ stays constant, so $E$ scales with $\\omega$.', '$E/\\omega$ が一定なので、$E$ は $\\omega$ に比例します。'], [`$E_1 = ${E0}\\times${n(wr)} = ${n(E0 * wr)}$ mJ: the agent changing the frequency did $${n(E0 * wr - E0)}$ mJ of work.`, `$E_1 = ${E0}\\times${n(wr)} = ${n(E0 * wr)}$ mJ です。振動数を変えたものが $${n(E0 * wr - E0)}$ mJ の仕事をしました。`]],
        };
      }
      return {
        q: ['When a pendulum\'s string is pulled up slowly through a hole, is the pendulum\'s energy conserved?', '振り子の糸を穴を通してゆっくり引き上げるとき、振り子のエネルギーは保存されますか。'],
        a: { type: 'choice', opts: [['No: it increases', 'いいえ：増える'], ['No: it decreases', 'いいえ：減る'], ['Yes', 'はい']], v: 0, fixed: true },
        hint: ['Does the hand pulling the string do work?', '糸を引く手は仕事をしていますか。'],
        sol: [['The hand pulls against the string tension, which is at least $mg\\cos\\theta$ plus the centripetal part, so it does positive work on the bob.', '手は糸の張力（少なくとも $mg\\cos\\theta$ に向心力の分を加えたもの）に逆らって引くので、おもりに正の仕事をします。'], ['The energy rises as $E \\propto \\omega \\propto \\ell^{-1/2}$; what is conserved is the action $E/\\omega$.', 'エネルギーは $E \\propto \\omega \\propto \\ell^{-1/2}$ のように増えます。保存されるのはアクション $E/\\omega$ です。']],
        set: { ratio: 0.4, tau: 20, th0: 20 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([0.4, 0.5, 0.8, 1.5, 2, 3]), th = r.pick([5, 10, 15, 20]), v = th * x ** -0.75;
        return {
          q: [`A pendulum swinging with small amplitude $${th}^\\circ$ has its length changed slowly by a factor $${n(x)}$. What is its new amplitude (degrees)?`, `振幅 $${th}^\\circ$ の小さな振れの振り子の長さを、ゆっくり $${n(x)}$ 倍にします。新しい振幅（度）はいくつですか。`],
          a: { type: 'num', v, unit: ['°', '°'] },
          hint: ['Keep $J = E/\\omega$ fixed with $E = \\tfrac12mg\\ell\\theta_{\\max}^2$ and $\\omega = \\sqrt{g/\\ell}$.', '$E = \\tfrac12mg\\ell\\theta_{\\max}^2$、$\\omega = \\sqrt{g/\\ell}$ として $J = E/\\omega$ を一定に保ちます。'],
          sol: [['$E/\\omega \\propto \\ell\\theta_{\\max}^2/\\ell^{-1/2} = \\ell^{3/2}\\theta_{\\max}^2$, so $\\theta_{\\max} \\propto \\ell^{-3/4}$.', '$E/\\omega \\propto \\ell\\theta_{\\max}^2/\\ell^{-1/2} = \\ell^{3/2}\\theta_{\\max}^2$ なので $\\theta_{\\max} \\propto \\ell^{-3/4}$ です。'], [`$\\theta_1 = ${th}^\\circ\\times${n(x)}^{-3/4} = ${f2(v)}^\\circ$: ${x < 1 ? 'shortening makes it swing wider' : 'lengthening makes it swing narrower'}.`, `$\\theta_1 = ${th}^\\circ\\times${n(x)}^{-3/4} = ${f2(v)}^\\circ$ です。${x < 1 ? '短くすると振れは大きく' : '長くすると振れは小さく'}なります。`]],
          ...(th <= 45 ? { set: { ratio: x, tau: 40, th0: th } } : {}),
        };
      }
      if (form === 1) {
        const x = r.pick([0.4, 0.5, 2, 4]);
        return {
          q: [`By what factor does a small-swing pendulum's energy change when its length is slowly multiplied by $${n(x)}$?`, `小さな振れの振り子の長さをゆっくり $${n(x)}$ 倍にすると、エネルギーは何倍になりますか。`],
          a: { type: 'num', v: x ** -0.5 },
          hint: ['$E/\\omega$ is fixed and $\\omega \\propto \\ell^{-1/2}$.', '$E/\\omega$ は一定で、$\\omega \\propto \\ell^{-1/2}$ です。'],
          sol: [['$E_1/E_0 = \\omega_1/\\omega_0 = (\\ell_1/\\ell_0)^{-1/2}$.', '$E_1/E_0 = \\omega_1/\\omega_0 = (\\ell_1/\\ell_0)^{-1/2}$ です。'], [`$= ${n(x)}^{-1/2} = ${f4(x ** -0.5)}$.`, `$= ${n(x)}^{-1/2} = ${f4(x ** -0.5)}$ です。`]],
          set: { ratio: x, tau: 40, th0: 10 },
        };
      }
      const kf = r.pick([4, 9, 16, 0.25]), A = r.pick([2, 3, 5]), v = A * kf ** -0.25;
      return {
        q: [`A mass on a spring oscillates with amplitude $${A}$ cm. The spring constant is slowly multiplied by $${n(kf)}$. What is the new amplitude in cm?`, `ばねにつけた質量が振幅 $${A}$ cm で振動しています。ばね定数をゆっくり $${n(kf)}$ 倍にします。新しい振幅は何 cm ですか。`],
        a: { type: 'num', v, unit: ['cm', 'cm'] },
        hint: ['$E = \\tfrac12kA^2$ and $\\omega = \\sqrt{k/m}$; keep $E/\\omega$ fixed.', '$E = \\tfrac12kA^2$、$\\omega = \\sqrt{k/m}$ で、$E/\\omega$ を一定に保ちます。'],
        sol: [['$E/\\omega \\propto kA^2/\\sqrt k = \\sqrt k\\,A^2$, so $A \\propto k^{-1/4}$.', '$E/\\omega \\propto kA^2/\\sqrt k = \\sqrt k\\,A^2$ なので $A \\propto k^{-1/4}$ です。'], [`$A_1 = ${A}\\times${n(kf)}^{-1/4} = ${f3(v)}$ cm.`, `$A_1 = ${A}\\times${n(kf)}^{-1/4} = ${f3(v)}$ cm です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([2, 1.5, 1.8]), x = m ** (-4 / 3);
        return {
          q: [`By what factor must a pendulum's length be changed slowly to make its small swing ${m === 2 ? 'twice' : n(m) + ' times'} as wide?`, `振り子の小さな振れを ${n(m)} 倍に大きくするには、長さを何倍にゆっくり変えればよいですか。`],
          a: { type: 'num', v: x },
          hint: ['Invert $\\theta_{\\max} \\propto \\ell^{-3/4}$.', '$\\theta_{\\max} \\propto \\ell^{-3/4}$ を逆に解きます。'],
          sol: [[`$(\\ell_1/\\ell_0)^{-3/4} = ${n(m)}$ gives $\\ell_1/\\ell_0 = ${n(m)}^{-4/3}$.`, `$(\\ell_1/\\ell_0)^{-3/4} = ${n(m)}$ から $\\ell_1/\\ell_0 = ${n(m)}^{-4/3}$ です。`], [`$= ${f4(x)}$: the string must be shortened to ${n(x * 100, 1)}% of its length.`, `$= ${f4(x)}$ で、糸を長さの ${n(x * 100, 1)}% まで短くする必要があります。`]],
          set: { ratio: Math.round(x * 20) / 20, tau: 40, th0: 10 },
        };
      }
      if (form === 1) {
        const th = r.pick([8, 10, 12, 15]);
        return {
          q: [`A pendulum swings with small amplitude $${th}^\\circ$ at length $\\ell_0$. Give its amplitude after its length is slowly changed to $x\\,\\ell_0$, as a function of $x$.`, `長さ $\\ell_0$ の振り子が振幅 $${th}^\\circ$ の小さな振れをしています。長さをゆっくり $x\\,\\ell_0$ に変えた後の振幅を $x$ の関数として答えてください。`],
          a: { type: 'expr', v: `${th}*x^(-3/4)`, vars: ['x'], dom: { x: [0.4, 3] }, lhs: ['$\\theta_{\\max}(x) =$', '$\\theta_{\\max}(x) =$'] },
          hint: ['The action $\\propto\\ell^{3/2}\\theta_{\\max}^2$ is fixed.', 'アクション $\\propto\\ell^{3/2}\\theta_{\\max}^2$ が一定です。'],
          sol: [['$x^{3/2}\\theta_{\\max}^2 = \\theta_0^2$.', '$x^{3/2}\\theta_{\\max}^2 = \\theta_0^2$ です。'], [`$\\theta_{\\max}(x) = ${th}\\,x^{-3/4}$ degrees, valid while the change is slow and the swing stays small.`, `$\\theta_{\\max}(x) = ${th}\\,x^{-3/4}$ 度で、変化がゆっくりで振れが小さい間だけ成り立ちます。`]],
        };
      }
      const L2 = r.pick([2, 3, 0.5]), v = L2 ** -2;
      return {
        q: [`A particle bounces between two walls a distance $L$ apart, and one wall is moved slowly until the gap is $${n(L2)}L$. By what factor does its kinetic energy change?`, `粒子が距離 $L$ 離れた 2 つの壁の間ではね返っていて、一方の壁をゆっくり動かして間隔を $${n(L2)}L$ にします。運動エネルギーは何倍になりますか。`],
        a: { type: 'num', v },
        hint: ['The orbit in phase space is a rectangle of width $L$ and height $2p$.', '相空間の軌道は幅 $L$、高さ $2p$ の長方形です。'],
        sol: [['$J = \\frac1{2\\pi}\\cdot2pL = pL/\\pi$ is invariant, so $p \\propto 1/L$.', '$J = \\frac1{2\\pi}\\cdot2pL = pL/\\pi$ が不変なので $p \\propto 1/L$ です。'], [`$E \\propto p^2 \\propto L^{-2}$: the factor is $${n(L2)}^{-2} = ${f4(v)}$. This is the adiabatic law of a one-dimensional gas, $TL^2 =$ const.`, `$E \\propto p^2 \\propto L^{-2}$ なので倍率は $${n(L2)}^{-2} = ${f4(v)}$ です。これは 1 次元気体の断熱則 $TL^2 =$ 一定です。`]],
      };
    },
  ];

  /* ---------------- ct-hj-wavefront ---------------- */
  Q['ct-hj-wavefront'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.pick([1, 2, 3, 5]), V = r.pick([-2, -1, 0, 0.5]), v = Math.sqrt(2 * (E - V));
        return {
          q: [`For $H = \\tfrac12|\\mathbf p|^2 + V$ at energy $E = ${E}$, how large is $|\\nabla W|$ where $V = ${V}$?`, `$H = \\tfrac12|\\mathbf p|^2 + V$、エネルギー $E = ${E}$ で、$V = ${V}$ のところでの $|\\nabla W|$ はいくつですか。`],
          a: { type: 'num', v, show: `\\sqrt{${2 * (E - V)}}` },
          hint: ['The Hamilton–Jacobi equation is $\\tfrac12|\\nabla W|^2 + V = E$.', 'ハミルトン・ヤコビ方程式は $\\tfrac12|\\nabla W|^2 + V = E$ です。'],
          sol: [[`$|\\nabla W| = |\\mathbf p| = \\sqrt{2(E - V)} = \\sqrt{${2 * (E - V)}}$.`, `$|\\nabla W| = |\\mathbf p| = \\sqrt{2(E - V)} = \\sqrt{${2 * (E - V)}}$ です。`], [`$= ${f4(v)}$: the fronts are packed closer where the particle is faster, as wavefronts are in denser glass.`, `$= ${f4(v)}$ です。粒子が速いところほど波面が密になります。密なガラスの中の波面と同じです。`]],
        };
      }
      if (form === 1) {
        const v = r.pick([0.6, 0.8, 1, 1.2, 1.4, 1.6]);
        return {
          q: [`Particles leave the origin at speed $v = ${n(v)}$ in every direction in a uniform field with $g = 1$. How high is the top of the envelope of their paths?`, `一様な場（$g = 1$）の中で、粒子が原点から速さ $v = ${n(v)}$ であらゆる方向に飛び出します。軌道の包絡線のいちばん上はどの高さですか。`],
          a: { type: 'num', v: (v * v) / 2 },
          hint: ['The highest point is reached by the particle sent straight up.', '最も高い点に達するのは真上に打ち出した粒子です。'],
          sol: [['Energy conservation: $\\tfrac12v^2 = gh$.', 'エネルギー保存より $\\tfrac12v^2 = gh$ です。'], [`$h = v^2/2g = ${f3((v * v) / 2)}$, the apex of the parabola of safety.`, `$h = v^2/2g = ${f3((v * v) / 2)}$ で、安全放物線の頂点です。`]],
          set: { mode: 0, v },
        };
      }
      return {
        q: ['At a point where a ray crosses a front $W = $ const (away from caustics), what angle do they make?', '光線が波面 $W = $ 一定と交わる点（火面から離れたところ）で、両者のなす角は何度ですか。'],
        a: { type: 'choice', opts: [['90°', '90°'], ['45°', '45°'], ['It depends on the potential', 'ポテンシャルによる'], ['0°: the ray runs along the front', '0°：光線は波面に沿う']], v: 0, fixed: true },
        hint: ['The momentum is the gradient of $W$.', '運動量は $W$ の勾配です。'],
        sol: [['$\\mathbf p = \\nabla W$, and a gradient is perpendicular to the level surfaces of its function.', '$\\mathbf p = \\nabla W$ で、勾配はその関数の等位面に垂直です。'], ['The velocity is along $\\mathbf p$, so the ray crosses every front at a right angle, whatever the potential.', '速度は $\\mathbf p$ の向きなので、ポテンシャルによらず、光線はすべての波面と直角に交わります。']],
        set: { mode: 0, v: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2), v = r.pick([0.8, 1, 1.2, 1.5]);
      if (form === 0) return {
        q: [`In a uniform field with $g = 1$, a particle of unit mass is launched straight up at $v = ${n(v)}$. How much action $W = \\int p\\,dy$ does it gather on the way to the top?`, `一様な場（$g = 1$）の中で、単位質量の粒子を真上に $v = ${n(v)}$ で打ち出します。頂点までに集める作用 $W = \\int p\\,dy$ はいくつですか。`],
        a: { type: 'num', v: (v ** 3) / 3 },
        hint: ['$p = \\sqrt{v^2 - 2gy}$ and the top is at $y = v^2/2g$.', '$p = \\sqrt{v^2 - 2gy}$ で、頂点は $y = v^2/2g$ です。'],
        sol: [['$W = \\int_0^{v^2/2}\\sqrt{v^2 - 2y}\\,dy = \\Big[-\\tfrac13(v^2 - 2y)^{3/2}\\Big]_0^{v^2/2}$.', '$W = \\int_0^{v^2/2}\\sqrt{v^2 - 2y}\\,dy = \\Big[-\\tfrac13(v^2 - 2y)^{3/2}\\Big]_0^{v^2/2}$ です。'], [`$W = v^3/3 = ${f4((v ** 3) / 3)}$; the same as $\\int v^2\\,dt$ over the rise time $v/g$.`, `$W = v^3/3 = ${f4((v ** 3) / 3)}$ で、上昇時間 $v/g$ にわたる $\\int v^2\\,dt$ と同じです。`]],
        set: { mode: 0, v },
      };
      if (form === 1) {
        const x = r.pick([0.25, 0.5, 0.75, 1]), y = (v * v) / 2 - (x * x) / (2 * v * v);
        return {
          q: [`For particles launched from the origin at $v = ${n(v)}$ with $g = 1$, how high does the parabola of safety stand at horizontal distance $x = ${n(x)}$?`, `原点から $v = ${n(v)}$ で打ち出す粒子（$g = 1$）について、水平距離 $x = ${n(x)}$ での安全放物線の高さはいくつですか。`],
          a: { type: 'num', v: y },
          hint: ['$y = \\dfrac{v^2}{2g} - \\dfrac{gx^2}{2v^2}$.', '$y = \\dfrac{v^2}{2g} - \\dfrac{gx^2}{2v^2}$ です。'],
          sol: [[`$y = ${f4((v * v) / 2)} - ${f4((x * x) / (2 * v * v))}$.`, `$y = ${f4((v * v) / 2)} - ${f4((x * x) / (2 * v * v))}$ です。`], [`$= ${f4(y)}$: no particle of this energy can be seen above it, and the fronts of constant $W$ fold there.`, `$= ${f4(y)}$ で、このエネルギーの粒子はその上には現れず、$W$ 一定の波面はそこで折れ重なります。`]],
          set: { mode: 0, v },
        };
      }
      return {
        q: [`Particles leave the origin at speed $v = ${n(v)}$ in a uniform field with $g = 1$. How far from the origin does the envelope of their paths cross the level of the source?`, `一様な場（$g = 1$）の中で、粒子が原点から速さ $v = ${n(v)}$ で飛び出します。軌道の包絡線が源の高さを横切るのは原点からどれだけ離れたところですか。`],
        a: { type: 'num', v: v * v },
        hint: ['Set $y = 0$ in the parabola of safety.', '安全放物線で $y = 0$ とおきます。'],
        sol: [['$\\dfrac{v^2}{2g} = \\dfrac{gx^2}{2v^2}$ gives $x = v^2/g$.', '$\\dfrac{v^2}{2g} = \\dfrac{gx^2}{2v^2}$ から $x = v^2/g$ です。'], [`$x = ${f3(v * v)}$, the maximum range, reached by the ray launched at $45^\\circ$.`, `$x = ${f3(v * v)}$ で、$45^\\circ$ で打ち出した光線が達する最大到達距離です。`]],
        set: { mode: 0, v },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const v = r.pick([2, 3]);
        return {
          q: [`A unit-mass particle is launched straight up at $v = ${v}$ with $g = 1$. Give the action $W(y) = \\int_0^y p\\,dy'$ gathered by height $y$ on the way up.`, `単位質量の粒子を $g = 1$ のもとで真上に $v = ${v}$ で打ち出します。上昇中に高さ $y$ までに集める作用 $W(y) = \\int_0^y p\\,dy'$ を答えてください。`],
          a: { type: 'expr', v: `(${v * v * v} - (${v * v} - 2*y)^(3/2))/3`, vars: ['y'], dom: { y: [0.2, (v * v) / 2 - 0.3] }, lhs: ['$W(y) =$', '$W(y) =$'] },
          hint: ['$p = \\sqrt{v^2 - 2y}$.', '$p = \\sqrt{v^2 - 2y}$ です。'],
          sol: [[`$W(y) = \\int_0^y\\sqrt{${v * v} - 2y'}\\,dy' = \\Big[-\\tfrac13(${v * v} - 2y')^{3/2}\\Big]_0^y$.`, `$W(y) = \\int_0^y\\sqrt{${v * v} - 2y'}\\,dy' = \\Big[-\\tfrac13(${v * v} - 2y')^{3/2}\\Big]_0^y$ です。`], [`$W(y) = \\tfrac13\\big(${v * v * v} - (${v * v} - 2y)^{3/2}\\big)$, and indeed $dW/dy = \\sqrt{${v * v} - 2y} = p$: the eikonal equation along the ray.`, `$W(y) = \\tfrac13\\big(${v * v * v} - (${v * v} - 2y)^{3/2}\\big)$ で、確かに $dW/dy = \\sqrt{${v * v} - 2y} = p$ です。光線に沿ったアイコナール方程式です。`]],
        };
      }
      if (form === 1) {
        const t = r.pick([1, 2, 4]), m = r.pick([1, 2]);
        return {
          q: [`A free particle of mass $m = ${m}$ goes from the origin to $x$ in time $t = ${t}$. Hamilton's principal function is the action along that path. Give it as a function of $x$.`, `質量 $m = ${m}$ の自由粒子が、時間 $t = ${t}$ で原点から $x$ まで進みます。ハミルトンの主関数はその経路に沿った作用です。$x$ の関数として答えてください。`],
          a: { type: 'expr', v: `${m}*x^2/(2*${t})`, vars: ['x'], dom: { x: [0.3, 2.5] }, lhs: ['$S(x) =$', '$S(x) =$'] },
          hint: ['The path is a straight line at constant speed $x/t$, and the Lagrangian is $\\tfrac12m\\dot x^2$.', '経路は一定の速さ $x/t$ の直線で、ラグランジアンは $\\tfrac12m\\dot x^2$ です。'],
          sol: [[`$S = \\int_0^t\\tfrac12m(x/t)^2\\,dt' = \\dfrac{mx^2}{2t}$.`, `$S = \\int_0^t\\tfrac12m(x/t)^2\\,dt' = \\dfrac{mx^2}{2t}$ です。`], [`With $m = ${m}$, $t = ${t}$: $S = ${m}x^2/${2 * t}$. Check: $\\partial S/\\partial x = mx/t = p$ and $\\partial S/\\partial t = -mx^2/2t^2 = -H$, so $S$ solves the Hamilton–Jacobi equation.`, `$m = ${m}$、$t = ${t}$ で $S = ${m}x^2/${2 * t}$ です。確かめると $\\partial S/\\partial x = mx/t = p$、$\\partial S/\\partial t = -mx^2/2t^2 = -H$ なので、$S$ はハミルトン・ヤコビ方程式を満たします。`]],
        };
      }
      const E = 0.5, dV = r.pick([0.25, 0.5, 1]), a1 = r.pick([30, 40, 50, 60]), n1 = Math.sqrt(2 * E), n2 = Math.sqrt(2 * (E + dV)), a2 = Math.asin((n1 / n2) * Math.sin(a1 * D2R)) * R2D;
      return {
        q: [`A particle of energy $E = \\tfrac12$ (unit mass) crosses a sharp step down in potential by $${n(dV)}$, hitting it at $${a1}^\\circ$ from the normal. At what angle from the normal does it leave?`, `エネルギー $E = \\tfrac12$（単位質量）の粒子が、ポテンシャルが $${n(dV)}$ だけ急に下がる段差に、法線から $${a1}^\\circ$ の角度で当たります。法線から何度の角度で出ていきますか。`],
        a: { type: 'num', v: a2, unit: ['°', '°'] },
        hint: ['The momentum along the step is conserved (no force along it), so $n_1\\sin\\alpha_1 = n_2\\sin\\alpha_2$ with $n = \\sqrt{2(E - V)}$.', '段差に沿った運動量は保存される（その向きに力がない）ので、$n = \\sqrt{2(E - V)}$ として $n_1\\sin\\alpha_1 = n_2\\sin\\alpha_2$ です。'],
        sol: [[`$n_1 = 1$ and $n_2 = \\sqrt{1 + ${n(2 * dV)}} = ${f4(n2)}$.`, `$n_1 = 1$、$n_2 = \\sqrt{1 + ${n(2 * dV)}} = ${f4(n2)}$ です。`], [`$\\sin\\alpha_2 = \\sin${a1}^\\circ/${f4(n2)}$, so $\\alpha_2 = ${f2(a2)}^\\circ$: the particle bends toward the normal, as light does entering glass. This is Snell's law in mechanics.`, `$\\sin\\alpha_2 = \\sin${a1}^\\circ/${f4(n2)}$ なので $\\alpha_2 = ${f2(a2)}^\\circ$ です。光がガラスに入るときと同じく、粒子は法線の方へ曲がります。力学でのスネルの法則です。`]],
        set: { mode: 1, h: -1 },
      };
    },
  ];
})();
