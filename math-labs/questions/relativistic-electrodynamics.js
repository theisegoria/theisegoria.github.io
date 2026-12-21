'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const C = 299792458, MU0 = 1.25663706212e-6, EPS0 = 8.8541878128e-12, QE = 1.602176634e-19, ME = 0.51099895e-3, HBARC = 1.973269804e-7;
  const gam = (b) => 1 / Math.sqrt(1 - b * b);
  const deg = (x) => (x * 180) / Math.PI, rad = (x) => (x * Math.PI) / 180;

  /* ---------------- re-wire-boost ---------------- */
  Q['re-wire-boost'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const b = r.step(0.2, 0.95, 0.05), g = gam(b);
        return {
          q: [`A charge moves past a wire at $\\beta = v/c = ${n(b, 2)}$. What is its Lorentz factor $\\gamma = 1/\\sqrt{1-\\beta^2}$? Three decimals.`, `電荷が $\\beta = v/c = ${n(b, 2)}$ で導線のそばを動いています。ローレンツ因子 $\\gamma = 1/\\sqrt{1-\\beta^2}$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 0.0006 },
          hint: ['Square the speed, subtract from 1, take the square root and invert.', '速さを 2 乗して 1 から引き、平方根をとって逆数にします。'],
          sol: [[`$1-\\beta^2 = ${n(1 - b * b, 4)}$, so $\\sqrt{1-\\beta^2} = ${n(Math.sqrt(1 - b * b), 4)}$.`, `$1-\\beta^2 = ${n(1 - b * b, 4)}$ なので $\\sqrt{1-\\beta^2} = ${n(Math.sqrt(1 - b * b), 4)}$ です。`], [`$\\gamma = ${n(g, 4)}$: in the charge's frame the transverse fields are larger by this factor.`, `$\\gamma = ${n(g, 4)}$ です。電荷の系では横の場がこの因子だけ大きくなります。`]],
          set: { beta: b, view: 1 },
        };
      }
      const I = r.step(2, 30, 1), rc = r.step(0.5, 5, 0.1), B = (MU0 * I) / (2 * Math.PI * rc / 100);
      return {
        q: [`A long straight wire carries $I = ${I}$ A. What is the magnetic field $B = \\mu_0 I/2\\pi r$ at $r = ${n(rc, 1)}$ cm? In $\\mu$T, one decimal.`, `長い直線の導線に $I = ${I}$ A が流れています。$r = ${n(rc, 1)}$ cm での磁場 $B = \\mu_0 I/2\\pi r$ はいくらですか。$\\mu$T で小数第 1 位まで答えてください。`],
        a: { type: 'num', v: B * 1e6, tol: 0.06, unit: ['μT', 'μT'] },
        hint: ['$\\mu_0/2\\pi = 2\\times10^{-7}$ T m/A; put $r$ in meters.', '$\\mu_0/2\\pi = 2\\times10^{-7}$ T m/A です。$r$ はメートルにします。'],
        sol: [[`$B = 2\\times10^{-7} \\times ${I} / ${n(rc / 100, 3)} = ${sig(B, 4)}$ T.`, `$B = 2\\times10^{-7} \\times ${I} / ${n(rc / 100, 3)} = ${sig(B, 4)}$ T です。`], [`That is $${n(B * 1e6, 2)}\\ \\mu$T; the Earth's field, for comparison, is about $50\\ \\mu$T.`, `つまり $${n(B * 1e6, 2)}\\ \\mu$T です。比べると、地磁気は約 $50\\ \\mu$T です。`]],
        set: { r: rc, view: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), I = r.step(5, 20, 1), rc = r.step(0.5, 4, 0.5), b = r.step(0.3, 0.9, 0.05), g = gam(b), B = (MU0 * I) / (2 * Math.PI * rc / 100);
      if (form === 0) {
        const Ep = g * b * C * B;
        return {
          q: [`A wire carries $I = ${I}$ A. A charge moves parallel to it at $\\beta = ${n(b, 2)}$, a distance $r = ${n(rc, 1)}$ cm away. In the charge's rest frame, what electric field $E' = \\gamma v B$ does it feel? In kV/m, three significant figures.`, `$I = ${I}$ A の導線があります。電荷が導線と平行に $\\beta = ${n(b, 2)}$ で、$r = ${n(rc, 1)}$ cm の距離を動いています。電荷の静止系では、どれだけの電場 $E' = \\gamma v B$ を感じますか。kV/m で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: Ep / 1e3, rel: 0.004, unit: ['kV/m', 'kV/m'] },
          hint: ['Find $B$ in the wire frame first, then use $\\mathbf E\' = \\gamma(\\mathbf E + \\mathbf v\\times\\mathbf B)$ with $\\mathbf E = 0$.', 'まず導線の系での $B$ を求め、$\\mathbf E = 0$ として $\\mathbf E\' = \\gamma(\\mathbf E + \\mathbf v\\times\\mathbf B)$ を使います。'],
          sol: [[`$B = \\mu_0I/2\\pi r = ${sig(B, 4)}$ T and $\\gamma = ${n(g, 4)}$.`, `$B = \\mu_0I/2\\pi r = ${sig(B, 4)}$ T、$\\gamma = ${n(g, 4)}$ です。`], [`$E' = \\gamma\\beta cB = ${n(g, 4)} \\times ${n(b, 2)} \\times 3.00\\times10^8 \\times ${sig(B, 4)} = ${sig(Ep, 4)}$ V/m.`, `$E' = \\gamma\\beta cB = ${n(g, 4)} \\times ${n(b, 2)} \\times 3.00\\times10^8 \\times ${sig(B, 4)} = ${sig(Ep, 4)}$ V/m です。`], [`This is the field of the wire's net charge in that frame, and it gives the same attraction the lab calls magnetic, times $\\gamma$.`, `これはその系での導線の正味の電荷の場で、実験室で磁気力と呼ぶ引力の $\\gamma$ 倍を与えます。`]],
          set: { beta: b, r: rc, view: 1 },
        };
      }
      if (form === 1) {
        const lam = (-g * b * I) / C;
        return {
          q: [`A neutral wire carries $I = ${I}$ A. What line charge $\\lambda' = -\\gamma v I/c^2$ does it carry in a frame moving along the current at $\\beta = ${n(b, 2)}$? In nC/m, three significant figures.`, `$I = ${I}$ A が流れる中性の導線があります。電流に沿って $\\beta = ${n(b, 2)}$ で動く系では、導線はどれだけの線電荷 $\\lambda' = -\\gamma v I/c^2$ をもちますか。nC/m で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: lam * 1e9, rel: 0.004, unit: ['nC/m', 'nC/m'] },
          hint: ['$v/c^2 = \\beta/c$.', '$v/c^2 = \\beta/c$ です。'],
          sol: [[`$\\lambda' = -\\gamma\\beta I/c = -${n(g, 4)} \\times ${n(b, 2)} \\times ${I} / (3.00\\times10^8)$.`, `$\\lambda' = -\\gamma\\beta I/c = -${n(g, 4)} \\times ${n(b, 2)} \\times ${I} / (3.00\\times10^8)$ です。`], [`$\\lambda' = ${sig(lam, 4)}$ C/m: negative, because the electrons, moving faster in this frame, are more contracted than the ions.`, `$\\lambda' = ${sig(lam, 4)}$ C/m です。この系で速く動く電子の方がイオンより強く縮むので、負になります。`]],
          set: { beta: b, view: 1 },
        };
      }
      const F = QE * b * C * B;
      return {
        q: [`A proton moves at $\\beta = ${n(b, 2)}$ parallel to a wire carrying $I = ${I}$ A, at $r = ${n(rc, 1)}$ cm. The lab force is $F = qvB$. What force does the proton feel in its own rest frame? In units of $10^{-15}$ N, three significant figures.`, `陽子が $I = ${I}$ A の導線と平行に $\\beta = ${n(b, 2)}$、$r = ${n(rc, 1)}$ cm の距離で動いています。実験室での力は $F = qvB$ です。陽子自身の静止系ではどれだけの力を受けますか。$10^{-15}$ N を単位として有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: (g * F) / 1e-15, rel: 0.004 },
        hint: ['A transverse force on a particle at rest in the moving frame is $\\gamma$ times the lab force.', '動く系で静止している粒子への横向きの力は、実験室での力の $\\gamma$ 倍です。'],
        sol: [[`$F = qvB = ${sig(QE, 4)} \\times ${n(b, 2)}c \\times ${sig(B, 4)} = ${sig(F, 4)}$ N.`, `$F = qvB = ${sig(QE, 4)} \\times ${n(b, 2)}c \\times ${sig(B, 4)} = ${sig(F, 4)}$ N です。`], [`$F' = \\gamma F = ${n(g, 4)} \\times ${sig(F, 4)} = ${sig(g * F, 4)}$ N, supplied entirely by the electric field $E'$.`, `$F' = \\gamma F = ${n(g, 4)} \\times ${sig(F, 4)} = ${sig(g * F, 4)}$ N で、すべて電場 $E'$ が与えます。`]],
        set: { beta: b, r: rc, view: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lo = r.pick([0.1, 0.2]);
        return {
          q: ['In the charge\'s frame the field at the charge is $E\' = \\gamma vB$. Write $E\'/(cB)$ as a function of $b = \\beta$.', '電荷の系では電荷の位置での場は $E\' = \\gamma vB$ です。$E\'/(cB)$ を $b = \\beta$ の関数として書いてください。'],
          a: { type: 'expr', v: 'b/sqrt(1-b^2)', vars: ['b'], dom: { b: [lo, 0.9] }, lhs: ["$E'/(cB) =$", "$E'/(cB) =$"] },
          hint: ['$\\gamma = 1/\\sqrt{1-\\beta^2}$ and $v = \\beta c$.', '$\\gamma = 1/\\sqrt{1-\\beta^2}$、$v = \\beta c$ です。'],
          sol: [['$E\'/(cB) = \\gamma\\beta = \\beta/\\sqrt{1-\\beta^2}$.', '$E\'/(cB) = \\gamma\\beta = \\beta/\\sqrt{1-\\beta^2}$ です。'], ['It grows without bound as $\\beta\\to1$, but always stays below $cB\'/(cB) = \\gamma$, because $E^2-c^2B^2$ is invariant.', '$\\beta\\to1$ で限りなく大きくなりますが、$E^2-c^2B^2$ が不変なので、常に $cB\'/(cB) = \\gamma$ より小さいままです。']],
          set: { beta: 0.6, view: 1 },
        };
      }
      if (form === 1) {
        const k = r.step(0.3, 3, 0.1), b = k / Math.sqrt(1 + k * k);
        return {
          q: [`At what speed $\\beta$ must a charge move along a current so that, in its frame, the electric field of the wire is $E' = ${n(k, 1)}\\,cB$, where $B$ is the wire's field in its own frame? Three decimals.`, `電荷が電流に沿ってどれだけの速さ $\\beta$ で動けば、その系での導線の電場が $E' = ${n(k, 1)}\\,cB$ になりますか。$B$ は導線自身の系での磁場です。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: b, tol: 0.0006 },
          hint: ['Solve $\\gamma\\beta = k$ for $\\beta$.', '$\\gamma\\beta = k$ を $\\beta$ について解きます。'],
          sol: [[`$\\beta^2/(1-\\beta^2) = k^2$ gives $\\beta = k/\\sqrt{1+k^2}$.`, `$\\beta^2/(1-\\beta^2) = k^2$ から $\\beta = k/\\sqrt{1+k^2}$ です。`], [`With $k = ${n(k, 1)}$: $\\beta = ${n(b, 4)}$. Even $k > 1$ is reachable, since $\\gamma\\beta$ is unbounded.`, `$k = ${n(k, 1)}$ では $\\beta = ${n(b, 4)}$ です。$\\gamma\\beta$ には上限がないので、$k > 1$ にもできます。`]],
          set: { beta: Math.min(0.95, Math.round(b * 100) / 100), view: 1 },
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'In the wire frame the field is purely magnetic. Which statement holds in every other inertial frame?' : 'A field has $\\mathbf E\\cdot\\mathbf B = 0$ and $E > cB$ in some frame. What can a boost achieve?', which ? '導線の系では場は純粋に磁場です。ほかのすべての慣性系で成り立つのはどれですか。' : 'ある系で $\\mathbf E\\cdot\\mathbf B = 0$、$E > cB$ の場があります。ブーストで何ができますか。'],
        a: { type: 'choice', v: 0, opts: which ? [['$cB\' > E\'$: the field is never purely electric', '$cB\' > E\'$：場が純粋な電場になることはない'], ['$E\' = cB\'$ once $\\beta$ is large enough', '$\\beta$ が十分大きければ $E\' = cB\'$ になる'], ['$B\' = 0$ in the frame of the electrons', '電子の系では $B\' = 0$ になる']] : [['Remove $\\mathbf B$ entirely, leaving a pure electric field', '$\\mathbf B$ を完全に消して純粋な電場にする'], ['Remove $\\mathbf E$ entirely, leaving a pure magnetic field', '$\\mathbf E$ を完全に消して純粋な磁場にする'], ['Make $\\mathbf E$ and $\\mathbf B$ parallel', '$\\mathbf E$ と $\\mathbf B$ を平行にする']] },
        hint: ['Use the invariants $E^2-c^2B^2$ and $\\mathbf E\\cdot\\mathbf B$.', '不変量 $E^2-c^2B^2$ と $\\mathbf E\\cdot\\mathbf B$ を使います。'],
        sol: [[which ? '$E^2-c^2B^2 = -c^2B^2 < 0$ in the wire frame, and it has this value in every frame.' : '$E^2-c^2B^2 > 0$ and $\\mathbf E\\cdot\\mathbf B = 0$ in every frame.', which ? '導線の系では $E^2-c^2B^2 = -c^2B^2 < 0$ で、どの系でもこの値です。' : 'どの系でも $E^2-c^2B^2 > 0$、$\\mathbf E\\cdot\\mathbf B = 0$ です。'], [which ? 'So $cB\' > E\'$ always: a boost adds an electric part but can never remove the magnetic one.' : 'Boosting at $\\mathbf v = c^2\\,\\mathbf E\\times\\mathbf B/E^2$ removes $\\mathbf B$; $\\mathbf E$ cannot vanish because the invariant is positive, and parallel fields would need $\\mathbf E\\cdot\\mathbf B \\ne 0$.', which ? 'したがって常に $cB\' > E\'$ です。ブーストで電場の部分を加えることはできても、磁場の部分を消すことはできません。' : '$\\mathbf v = c^2\\,\\mathbf E\\times\\mathbf B/E^2$ でブーストすると $\\mathbf B$ が消えます。不変量が正なので $\\mathbf E$ は消えず、平行な場には $\\mathbf E\\cdot\\mathbf B \\ne 0$ が必要です。']],
        set: { beta: 0.9, view: 1 },
      };
    },
  ];

  /* ---------------- re-moving-charge ---------------- */
  Q['re-moving-charge'] = [
    (r) => {
      const form = r.int(0, 1), b = r.step(0.3, 0.99, 0.01), g = gam(b);
      if (form === 0) return {
        q: [`A charge moves at $\\beta = ${n(b, 2)}$. At a given distance, how many times stronger than the Coulomb field is its field in the plane perpendicular to the motion? Three decimals.`, `電荷が $\\beta = ${n(b, 2)}$ で動いています。同じ距離で、運動に垂直な面での場はクーロン場の何倍ですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: g, tol: 0.0006 },
        hint: ['Put $\\theta = 90^\\circ$ in $(1-\\beta^2)/(1-\\beta^2\\sin^2\\theta)^{3/2}$.', '$(1-\\beta^2)/(1-\\beta^2\\sin^2\\theta)^{3/2}$ に $\\theta = 90^\\circ$ を入れます。'],
        sol: [[`At $\\theta = 90^\\circ$ the factor is $(1-\\beta^2)/(1-\\beta^2)^{3/2} = \\gamma$.`, `$\\theta = 90^\\circ$ では因子は $(1-\\beta^2)/(1-\\beta^2)^{3/2} = \\gamma$ です。`], [`$\\gamma = ${n(g, 4)}$: the field is squeezed into the transverse plane.`, `$\\gamma = ${n(g, 4)}$ で、場は横の面へ押し寄せられます。`]],
        set: { beta: b },
      };
      return {
        q: [`A charge moves at $\\beta = ${n(b, 2)}$. Directly ahead of it, at a given distance, what fraction of the Coulomb field remains? Four decimals.`, `電荷が $\\beta = ${n(b, 2)}$ で動いています。そのまっすぐ前方の同じ距離では、クーロン場の何倍が残りますか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: 1 - b * b, tol: 0.00006 },
        hint: ['Along the motion $\\sin\\theta = 0$.', '運動の方向では $\\sin\\theta = 0$ です。'],
        sol: [[`With $\\theta = 0$ the factor is $1-\\beta^2 = 1/\\gamma^2$.`, `$\\theta = 0$ では因子は $1-\\beta^2 = 1/\\gamma^2$ です。`], [`$1-${n(b * b, 4)} = ${n(1 - b * b, 4)}$: the field ahead is weakened, not delayed.`, `$1-${n(b * b, 4)} = ${n(1 - b * b, 4)}$ です。前方の場は遅れるのではなく弱まります。`]],
        set: { beta: b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.step(0.5, 0.95, 0.05), th = r.step(20, 70, 5), f = (1 - b * b) / Math.pow(1 - b * b * Math.sin(rad(th)) ** 2, 1.5);
        return {
          q: [`A charge moves at $\\beta = ${n(b, 2)}$. At angle $\\theta = ${th}^\\circ$ from its direction of motion, its field is how many times the Coulomb field at the same distance? Three decimals.`, `電荷が $\\beta = ${n(b, 2)}$ で動いています。運動方向から角 $\\theta = ${th}^\\circ$ では、場は同じ距離のクーロン場の何倍ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: f, tol: 0.0006 },
          hint: ['Use $(1-\\beta^2)/(1-\\beta^2\\sin^2\\theta)^{3/2}$.', '$(1-\\beta^2)/(1-\\beta^2\\sin^2\\theta)^{3/2}$ を使います。'],
          sol: [[`$\\beta^2\\sin^2\\theta = ${n(b * b * Math.sin(rad(th)) ** 2, 4)}$, so the denominator is $${n(Math.pow(1 - b * b * Math.sin(rad(th)) ** 2, 1.5), 4)}$.`, `$\\beta^2\\sin^2\\theta = ${n(b * b * Math.sin(rad(th)) ** 2, 4)}$ なので分母は $${n(Math.pow(1 - b * b * Math.sin(rad(th)) ** 2, 1.5), 4)}$ です。`], [`The factor is $${n(1 - b * b, 4)}/${n(Math.pow(1 - b * b * Math.sin(rad(th)) ** 2, 1.5), 4)} = ${n(f, 4)}$; ${f > 1 ? 'stronger than Coulomb, inside the pancake' : 'weaker than Coulomb, outside the pancake'}.`, `因子は $${n(1 - b * b, 4)}/${n(Math.pow(1 - b * b * Math.sin(rad(th)) ** 2, 1.5), 4)} = ${n(f, 4)}$ で、${f > 1 ? 'パンケーキの内側でクーロン場より強い' : 'パンケーキの外側でクーロン場より弱い'}値です。`]],
          set: { beta: b },
        };
      }
      if (form === 1) {
        const b = r.step(0.6, 0.98, 0.02), g = gam(b), th0 = r.step(15, 60, 5), th = deg(Math.atan(g * Math.tan(rad(th0))));
        return {
          q: [`In its rest frame a field line leaves a charge at $\\theta_0 = ${th0}^\\circ$ from the $x$ axis. The charge moves along $x$ at $\\beta = ${n(b, 2)}$. At what angle $\\theta$ does the line run in the lab? Degrees, one decimal.`, `静止系で、ある力線が電荷から $x$ 軸に対して $\\theta_0 = ${th0}^\\circ$ で出ています。電荷は $x$ 方向に $\\beta = ${n(b, 2)}$ で動いています。実験室では力線はどの角 $\\theta$ で走りますか。度で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['Lengths along $x$ shrink by $\\gamma$, so $\\tan\\theta = \\gamma\\tan\\theta_0$.', '$x$ 方向の長さが $\\gamma$ 分の 1 に縮むので $\\tan\\theta = \\gamma\\tan\\theta_0$ です。'],
          sol: [[`$\\gamma = ${n(g, 4)}$, $\\tan\\theta = ${n(g, 4)} \\times ${n(Math.tan(rad(th0)), 4)} = ${n(g * Math.tan(rad(th0)), 4)}$.`, `$\\gamma = ${n(g, 4)}$、$\\tan\\theta = ${n(g, 4)} \\times ${n(Math.tan(rad(th0)), 4)} = ${n(g * Math.tan(rad(th0)), 4)}$ です。`], [`$\\theta = ${n(th, 2)}^\\circ$: the line is tipped toward the transverse plane.`, `$\\theta = ${n(th, 2)}^\\circ$ で、力線は横の面の方へ傾きます。`]],
          set: { beta: b },
        };
      }
      const g = r.step(5, 50, 5), bn = r.step(0.5, 5, 0.5), Ep = (g * 1.439964548e9) / (bn * bn);
      return {
        q: [`A particle of charge $e$ with $\\gamma = ${g}$ passes an atom at $b = ${n(bn, 1)}$ nm. What is the peak transverse field $\\gamma e/4\\pi\\varepsilon_0 b^2$ there? Use $e/4\\pi\\varepsilon_0 = 1.440$ V nm. In $10^{9}$ V/m, three significant figures.`, `電荷 $e$、$\\gamma = ${g}$ の粒子が、$b = ${n(bn, 1)}$ nm のところの原子を通り過ぎます。そこでの横の場のピーク $\\gamma e/4\\pi\\varepsilon_0 b^2$ はいくらですか。$e/4\\pi\\varepsilon_0 = 1.440$ V nm を使い、$10^{9}$ V/m を単位として有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: Ep / 1e9, rel: 0.004 },
        hint: ['$1$ V nm$/$nm$^2 = 10^9$ V/m.', '$1$ V nm$/$nm$^2 = 10^9$ V/m です。'],
        sol: [[`$e/4\\pi\\varepsilon_0b^2 = 1.440/${n(bn * bn, 2)} = ${n(1.44 / (bn * bn), 4)}\\times10^9$ V/m.`, `$e/4\\pi\\varepsilon_0b^2 = 1.440/${n(bn * bn, 2)} = ${n(1.44 / (bn * bn), 4)}\\times10^9$ V/m です。`], [`Times $\\gamma = ${g}$: $${n(Ep / 1e9, 3)}\\times10^9$ V/m, lasting only about $b/\\gamma c$.`, `$\\gamma = ${g}$ 倍して $${n(Ep / 1e9, 3)}\\times10^9$ V/m で、約 $b/\\gamma c$ しか続きません。`]],
        set: { beta: 0.99 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.step(1.5, 7, 0.5), b = Math.sqrt(1 - 1 / (k * k));
        return {
          q: [`How fast must a charge move for its transverse field to be $${n(k, 1)}$ times the Coulomb field at the same distance? Give $\\beta$ to four decimals.`, `横の場が同じ距離のクーロン場の $${n(k, 1)}$ 倍になるには、電荷はどれだけ速く動かなければなりませんか。$\\beta$ を小数第 4 位まで答えてください。`],
          a: { type: 'num', v: b, tol: 0.00006 },
          hint: ['The transverse enhancement is $\\gamma$.', '横の場の増加は $\\gamma$ 倍です。'],
          sol: [[`Set $\\gamma = ${n(k, 1)}$: $\\beta = \\sqrt{1-1/\\gamma^2} = \\sqrt{1-${n(1 / (k * k), 4)}}$.`, `$\\gamma = ${n(k, 1)}$ とおくと $\\beta = \\sqrt{1-1/\\gamma^2} = \\sqrt{1-${n(1 / (k * k), 4)}}$ です。`], [`$\\beta = ${n(b, 5)}$: large enhancements need speeds very close to $c$.`, `$\\beta = ${n(b, 5)}$ です。大きな増加には $c$ にごく近い速さが必要です。`]],
          set: { beta: Math.min(0.99, Math.round(b * 100) / 100) },
        };
      }
      if (form === 1) {
        const g = r.step(2, 40, 1), bn = r.step(1, 10, 1), b = Math.sqrt(1 - 1 / (g * g)), w = (2 * Math.sqrt(2 ** (2 / 3) - 1) * bn * 1e-9) / (g * b * C);
        return {
          q: [`A particle with $\\gamma = ${g}$ passes an electron at $b = ${bn}$ nm. The transverse pulse is $E_\\perp \\propto \\gamma/(1+\\gamma^2\\beta^2c^2t^2/b^2)^{3/2}$. What is its full width at half maximum? In units of $10^{-18}$ s, three significant figures.`, `$\\gamma = ${g}$ の粒子が $b = ${bn}$ nm のところの電子を通り過ぎます。横のパルスは $E_\\perp \\propto \\gamma/(1+\\gamma^2\\beta^2c^2t^2/b^2)^{3/2}$ です。半値全幅はいくらですか。$10^{-18}$ s を単位として有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: w / 1e-18, rel: 0.004 },
          hint: ['Half maximum where $(1+x^2)^{3/2} = 2$ with $x = \\gamma\\beta ct/b$.', '$x = \\gamma\\beta ct/b$ として $(1+x^2)^{3/2} = 2$ のところが半値です。'],
          sol: [[`$(1+x^2)^{3/2} = 2$ gives $x = \\sqrt{2^{2/3}-1} = 0.7664$, so the FWHM is $2\\times0.7664\\,b/(\\gamma\\beta c)$.`, `$(1+x^2)^{3/2} = 2$ から $x = \\sqrt{2^{2/3}-1} = 0.7664$ で、半値全幅は $2\\times0.7664\\,b/(\\gamma\\beta c)$ です。`], [`With $\\beta = ${n(b, 5)}$: $1.533 \\times ${bn}\\times10^{-9}/(${g} \\times ${n(b, 4)} \\times 3.00\\times10^8) = ${sig(w, 3)}$ s.`, `$\\beta = ${n(b, 5)}$ で $1.533 \\times ${bn}\\times10^{-9}/(${g} \\times ${n(b, 4)} \\times 3.00\\times10^8) = ${sig(w, 3)}$ s です。`]],
          set: { beta: 0.99 },
        };
      }
      return {
        q: ['In units of $q/(4\\pi\\varepsilon_0 bc)$, the time integral $\\int E_\\perp\\,dt$ of the passing pulse depends only on the speed. Write it as a function of $v = \\beta$.', '通り過ぎるパルスの時間積分 $\\int E_\\perp\\,dt$ は、$q/(4\\pi\\varepsilon_0 bc)$ を単位とすると速さだけで決まります。$v = \\beta$ の関数として書いてください。'],
        a: { type: 'expr', v: '2/v', vars: ['v'], dom: { v: [0.2, 0.95] }, lhs: ['$\\int E_\\perp\\,dt =$', '$\\int E_\\perp\\,dt =$'] },
        hint: ['Substitute $x = \\gamma\\beta ct/b$; then $\\int dx/(1+x^2)^{3/2} = 2$.', '$x = \\gamma\\beta ct/b$ と置換すると $\\int dx/(1+x^2)^{3/2} = 2$ です。'],
        sol: [['$\\int \\gamma b\\,dt/(b^2+\\gamma^2\\beta^2c^2t^2)^{3/2}$ with $x = \\gamma\\beta ct/b$ becomes $\\frac{1}{\\beta bc}\\int dx/(1+x^2)^{3/2} = \\frac{2}{\\beta bc}$.', '$x = \\gamma\\beta ct/b$ とおくと $\\int \\gamma b\\,dt/(b^2+\\gamma^2\\beta^2c^2t^2)^{3/2}$ は $\\frac{1}{\\beta bc}\\int dx/(1+x^2)^{3/2} = \\frac{2}{\\beta bc}$ になります。'], ['So the impulse is $2/\\beta$ in these units, independent of $\\gamma$: the taller pulse is exactly as much shorter.', 'したがってこの単位で力積は $2/\\beta$ で、$\\gamma$ によりません。パルスが高くなる分だけちょうど短くなるのです。']],
        set: { beta: 0.9 },
      };
    },
  ];

  /* ---------------- re-synchrotron ---------------- */
  const ringR = (E, B) => (E * Math.sqrt(1 - (ME / E) ** 2)) / (0.299792458 * B);
  Q['re-synchrotron'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const g = r.step(2, 12, 0.5);
        return {
          q: [`Synchrotron light is beamed into a cone of half-angle about $1/\\gamma$. For $\\gamma = ${n(g, 1)}$, what is that angle in degrees? Two decimals.`, `シンクロトロン光は半頂角およそ $1/\\gamma$ の円錐に集められます。$\\gamma = ${n(g, 1)}$ では、その角は何度ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: deg(1 / g), tol: 0.006, unit: ['°', '°'] },
          hint: ['$1/\\gamma$ is in radians.', '$1/\\gamma$ はラジアンです。'],
          sol: [[`$1/\\gamma = ${n(1 / g, 4)}$ rad.`, `$1/\\gamma = ${n(1 / g, 4)}$ rad です。`], [`Times $180/\\pi$: $${n(deg(1 / g), 3)}^\\circ$, the half-width of the lobe in the figure.`, `$180/\\pi$ をかけて $${n(deg(1 / g), 3)}^\\circ$ で、図の放射の形の半幅です。`]],
          set: { g },
        };
      }
      const E = r.step(0.5, 8, 0.1), g = E / ME;
      return {
        q: [`What is the Lorentz factor of an electron of energy $E = ${n(E, 1)}$ GeV? ($m_ec^2 = 0.511$ MeV.) Three significant figures.`, `エネルギー $E = ${n(E, 1)}$ GeV の電子のローレンツ因子はいくらですか（$m_ec^2 = 0.511$ MeV）。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: g, rel: 0.004 },
        hint: ['$\\gamma = E/m_ec^2$.', '$\\gamma = E/m_ec^2$ です。'],
        sol: [[`$\\gamma = ${n(E * 1000, 0)}\\ \\text{MeV}/0.511\\ \\text{MeV}$.`, `$\\gamma = ${n(E * 1000, 0)}\\ \\text{MeV}/0.511\\ \\text{MeV}$ です。`], [`$\\gamma = ${sig(g, 4)}$, so the light cone is only $${n(1000 / g, 3)}$ mrad wide.`, `$\\gamma = ${sig(g, 4)}$ で、光の円錐の幅はわずか $${n(1000 / g, 3)}$ mrad です。`]],
        set: { E },
      };
    },
    (r) => {
      const form = r.int(0, 2), E = r.step(1, 8, 0.5), B = r.step(0.5, 2, 0.1), R = ringR(E, B);
      if (form === 0) return {
        q: [`An electron ring stores $E = ${n(E, 1)}$ GeV electrons in dipoles of $B = ${n(B, 1)}$ T. What is the bending radius $R = p/eB$? In meters, three significant figures.`, `電子リングが $E = ${n(E, 1)}$ GeV の電子を $B = ${n(B, 1)}$ T の双極磁石に蓄えています。曲率半径 $R = p/eB$ はいくらですか。m で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: R, rel: 0.004, unit: ['m', 'm'] },
        hint: ['For $pc$ in GeV, $R\\,[\\mathrm m] = p\\,[\\mathrm{GeV}/c]/(0.2998\\,B\\,[\\mathrm T])$.', '$pc$ を GeV で表すと $R\\,[\\mathrm m] = p\\,[\\mathrm{GeV}/c]/(0.2998\\,B\\,[\\mathrm T])$ です。'],
        sol: [[`At these energies $pc \\approx E = ${n(E, 1)}$ GeV.`, `このエネルギーでは $pc \\approx E = ${n(E, 1)}$ GeV です。`], [`$R = ${n(E, 1)}/(0.2998 \\times ${n(B, 1)}) = ${n(R, 3)}$ m.`, `$R = ${n(E, 1)}/(0.2998 \\times ${n(B, 1)}) = ${n(R, 3)}$ m です。`]],
        set: { E, B },
      };
      if (form === 1) {
        const Ec = 0.665 * E * E * B;
        return {
          q: [`For electrons, the critical photon energy is $\\hbar\\omega_c = 0.665\\,E^2[\\mathrm{GeV}]\\,B[\\mathrm T]$ keV. What is it for $E = ${n(E, 1)}$ GeV and $B = ${n(B, 1)}$ T? In keV, three significant figures.`, `電子では臨界光子エネルギーは $\\hbar\\omega_c = 0.665\\,E^2[\\mathrm{GeV}]\\,B[\\mathrm T]$ keV です。$E = ${n(E, 1)}$ GeV、$B = ${n(B, 1)}$ T ではいくらですか。keV で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: Ec, rel: 0.004, unit: ['keV', 'keV'] },
          hint: ['Square the energy in GeV.', 'GeV で表したエネルギーを 2 乗します。'],
          sol: [[`$0.665 \\times ${n(E * E, 2)} \\times ${n(B, 1)} = ${sig(Ec, 4)}$ keV.`, `$0.665 \\times ${n(E * E, 2)} \\times ${n(B, 1)} = ${sig(Ec, 4)}$ keV です。`], [`This is $\\tfrac32\\hbar c\\gamma^3/R$ with $R = ${n(R, 3)}$ m; ${Ec > 5 ? 'hard' : 'soft'} X-rays.`, `これは $R = ${n(R, 3)}$ m での $\\tfrac32\\hbar c\\gamma^3/R$ で、${Ec > 5 ? '硬' : '軟'} X 線です。`]],
          set: { E, B },
        };
      }
      const k = r.pick([1.5, 2, 3]), g0 = r.step(2, 5, 1);
      return {
        q: [`An electron circles at fixed radius. By what factor does its radiated power grow when $\\gamma$ goes from $${g0}$ to $${n(k * g0, 1)}$? (Treat $\\beta\\approx1$.)`, `電子が一定の半径で回っています。$\\gamma$ が $${g0}$ から $${n(k * g0, 1)}$ になると、放射パワーは何倍になりますか（$\\beta\\approx1$ とします）。`],
        a: { type: 'num', v: k ** 4, rel: 0.002 },
        hint: ['$P \\propto \\beta^4\\gamma^4/R^2$.', '$P \\propto \\beta^4\\gamma^4/R^2$ です。'],
        sol: [[`At fixed $R$ and $\\beta\\approx1$, $P \\propto \\gamma^4$.`, `$R$ が一定で $\\beta\\approx1$ なら $P \\propto \\gamma^4$ です。`], [`The factor is $${n(k, 1)}^4 = ${n(k ** 4, 4)}$: this steep rise is what limits electron energies in circular machines.`, `倍率は $${n(k, 1)}^4 = ${n(k ** 4, 4)}$ です。この急な増加が円形加速器の電子のエネルギーを制限します。`]],
        set: { g: Math.min(12, k * g0) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.step(1, 6, 0.5), B = r.step(0.8, 1.8, 0.1), R = ringR(E, B), U = (88.46 * E ** 4) / R;
        return {
          q: [`Electrons of $E = ${n(E, 1)}$ GeV circle in $B = ${n(B, 1)}$ T dipoles. Using $U_0 = 88.46\\,E^4[\\mathrm{GeV}]/R[\\mathrm m]$ keV, how much energy does each lose per turn? In keV, three significant figures.`, `$E = ${n(E, 1)}$ GeV の電子が $B = ${n(B, 1)}$ T の双極磁石で回っています。$U_0 = 88.46\\,E^4[\\mathrm{GeV}]/R[\\mathrm m]$ keV を使うと、1 周あたりに失うエネルギーはいくらですか。keV で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: U, rel: 0.005, unit: ['keV', 'keV'] },
          hint: ['First find $R = p/eB$.', 'まず $R = p/eB$ を求めます。'],
          sol: [[`$R = ${n(E, 1)}/(0.2998 \\times ${n(B, 1)}) = ${n(R, 3)}$ m.`, `$R = ${n(E, 1)}/(0.2998 \\times ${n(B, 1)}) = ${n(R, 3)}$ m です。`], [`$U_0 = 88.46 \\times ${n(E ** 4, 2)}/${n(R, 3)} = ${sig(U, 4)}$ keV.`, `$U_0 = 88.46 \\times ${n(E ** 4, 2)}/${n(R, 3)} = ${sig(U, 4)}$ keV です。`], [`Since $R \\propto E/B$, $U_0 \\propto E^3B$: the cavities must restore this every turn.`, `$R \\propto E/B$ なので $U_0 \\propto E^3B$ です。高周波空洞が毎周これを補います。`]],
          set: { E, B },
        };
      }
      if (form === 1) {
        const E = r.step(1.5, 6, 0.5), Ec = r.step(2, 20, 1), B = Ec / (0.665 * E * E);
        return {
          q: [`A ring stores $E = ${n(E, 1)}$ GeV electrons. What dipole field gives a critical photon energy of $${Ec}$ keV? In tesla, three significant figures.`, `リングが $E = ${n(E, 1)}$ GeV の電子を蓄えています。臨界光子エネルギーを $${Ec}$ keV にするには、双極磁場はいくらにすればよいですか。T で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: B, rel: 0.004, unit: ['T', 'T'] },
          hint: ['Invert $\\hbar\\omega_c = 0.665\\,E^2B$ keV.', '$\\hbar\\omega_c = 0.665\\,E^2B$ keV を逆に解きます。'],
          sol: [[`$B = \\hbar\\omega_c/(0.665\\,E^2) = ${Ec}/(0.665 \\times ${n(E * E, 2)})$.`, `$B = \\hbar\\omega_c/(0.665\\,E^2) = ${Ec}/(0.665 \\times ${n(E * E, 2)})$ です。`], [`$B = ${sig(B, 4)}$ T${B > 2 ? ', beyond ordinary iron dipoles: rings use superconducting bends or wigglers for such light' : ', within reach of room-temperature iron dipoles'}.`, `$B = ${sig(B, 4)}$ T で、${B > 2 ? '普通の鉄の双極磁石では届かないので、超伝導の曲げ磁石やウィグラーを使います' : '常温の鉄の双極磁石で届く範囲です'}。`]],
          set: { E, B: Math.min(2, Math.max(0.3, Math.round(B * 20) / 20)) },
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'At fixed dipole field, a ring\'s electron energy is doubled. By what factor does the energy radiated per turn change?' : 'At fixed dipole field, a ring\'s electron energy is doubled. By what factor does the critical photon energy change?', which ? '双極磁場を固定したまま、リングの電子のエネルギーを 2 倍にします。1 周あたりの放射エネルギーは何倍になりますか。' : '双極磁場を固定したまま、リングの電子のエネルギーを 2 倍にします。臨界光子エネルギーは何倍になりますか。'],
        a: { type: 'int', v: which ? 8 : 4 },
        hint: ['$R \\propto E/B$; combine with $\\omega_c \\propto \\gamma^3/R$ and $U_0 \\propto \\gamma^4/R$.', '$R \\propto E/B$ を $\\omega_c \\propto \\gamma^3/R$、$U_0 \\propto \\gamma^4/R$ と組み合わせます。'],
        sol: [['Doubling $E$ at fixed $B$ doubles $R$.', '$B$ を固定して $E$ を 2 倍にすると $R$ も 2 倍になります。'], [which ? '$U_0 \\propto \\gamma^4/R$ grows by $2^4/2 = 8$.' : '$\\omega_c \\propto \\gamma^3/R$ grows by $2^3/2 = 4$.', which ? '$U_0 \\propto \\gamma^4/R$ は $2^4/2 = 8$ 倍になります。' : '$\\omega_c \\propto \\gamma^3/R$ は $2^3/2 = 4$ 倍になります。']],
        set: { E: 6, B: 1.3 },
      };
    },
  ];
})();
