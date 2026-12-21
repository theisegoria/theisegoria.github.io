'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, G = 9.81, RHO = 1000, CV = 0.98, KC = 1 + 0.9 * Math.cos((15 * PI) / 180);
  const V1 = (H) => CV * Math.sqrt(2 * G * H);

  /* ---------------- hydro-pelton ---------------- */
  Q['hydro-pelton'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const H = r.step(50, 1000, 10), v = V1(H);
        return {
          q: [`A Pelton nozzle works under a net head of $${H}$ m with velocity coefficient $C_v = 0.98$. How fast is the jet? In m/s, one decimal.`, `ペルトン水車のノズルが有効落差 $${H}$ m、速度係数 $C_v = 0.98$ で働いています。ジェットの速さはいくらですか。m/s で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.06, unit: ['m/s', 'm/s'] },
          hint: ['All the head becomes speed: $V_1 = C_v\\sqrt{2gH}$.', '落差のすべてが速さになります。$V_1 = C_v\\sqrt{2gH}$ です。'],
          sol: [[`$\\sqrt{2 \\times 9.81 \\times ${H}} = ${n(Math.sqrt(2 * G * H), 2)}$ m/s.`, `$\\sqrt{2 \\times 9.81 \\times ${H}} = ${n(Math.sqrt(2 * G * H), 2)}$ m/s です。`], [`$V_1 = 0.98 \\times ${n(Math.sqrt(2 * G * H), 2)} = ${n(v, 1)}$ m/s, ${v > 100 ? 'faster than a racing car' : 'motorway speed or more'}.`, `$V_1 = 0.98 \\times ${n(Math.sqrt(2 * G * H), 2)} = ${n(v, 1)}$ m/s で、${v > 100 ? 'レーシングカーより速い速さ' : '高速道路の車の速さ以上'}です。`]],
          set: { H },
        };
      }
      const H = r.step(100, 1000, 50), d = r.step(80, 200, 5), v = V1(H), Qf = (PI / 4) * (d / 1000) ** 2 * v;
      return {
        q: [`A jet $${d}$ mm in diameter leaves a nozzle at $${n(v, 1)}$ m/s. What flow does it carry? In m³/s, three decimals.`, `直径 $${d}$ mm のジェットが $${n(v, 1)}$ m/s でノズルから出ます。流量はいくらですか。m³/s で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Qf, tol: 0.0015, unit: ['m³/s', 'm³/s'] },
        hint: ['Flow is area times speed.', '流量は断面積と速さの積です。'],
        sol: [[`$A = \\tfrac{\\pi}{4}(${n(d / 1000, 3)})^2 = ${sig((PI / 4) * (d / 1000) ** 2, 4)}$ m².`, `$A = \\tfrac{\\pi}{4}(${n(d / 1000, 3)})^2 = ${sig((PI / 4) * (d / 1000) ** 2, 4)}$ m² です。`], [`$Q = ${sig((PI / 4) * (d / 1000) ** 2, 4)} \\times ${n(v, 1)} = ${n(Qf, 3)}$ m³/s.`, `$Q = ${sig((PI / 4) * (d / 1000) ** 2, 4)} \\times ${n(v, 1)} = ${n(Qf, 3)}$ m³/s です。`]],
        set: { H },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const H = r.step(100, 1000, 50), Qf = r.step(0.3, 3, 0.1), phi = r.step(0.3, 0.7, 0.01), v = V1(H), u = phi * v, F = RHO * Qf * (v - u) * KC, Pw = F * u;
        return {
          q: [`Head $${H}$ m ($C_v = 0.98$), flow $${n(Qf, 1)}$ m³/s, buckets at $\\phi = u/V_1 = ${n(phi, 2)}$, with $k = 0.9$ and $\\beta_2 = 15^\\circ$. What shaft power does the runner give? In MW, two decimals.`, `落差 $${H}$ m（$C_v = 0.98$）、流量 $${n(Qf, 1)}$ m³/s、バケットの速度比 $\\phi = u/V_1 = ${n(phi, 2)}$、$k = 0.9$、$\\beta_2 = 15^\\circ$ です。ランナーの軸出力はいくらですか。MW で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: Pw / 1e6, tol: 0.006, unit: ['MW', 'MW'] },
          hint: ['$P = \\rho Q u (V_1 - u)(1 + k\\cos\\beta_2)$.', '$P = \\rho Q u (V_1 - u)(1 + k\\cos\\beta_2)$ です。'],
          sol: [[`$V_1 = ${n(v, 2)}$ m/s and $u = ${n(u, 2)}$ m/s, so $V_1 - u = ${n(v - u, 2)}$ m/s.`, `$V_1 = ${n(v, 2)}$ m/s、$u = ${n(u, 2)}$ m/s なので、$V_1 - u = ${n(v - u, 2)}$ m/s です。`], [`$F = 1000 \\times ${n(Qf, 1)} \\times ${n(v - u, 2)} \\times ${n(KC, 4)} = ${n(F / 1000, 1)}$ kN.`, `$F = 1000 \\times ${n(Qf, 1)} \\times ${n(v - u, 2)} \\times ${n(KC, 4)} = ${n(F / 1000, 1)}$ kN です。`], [`$P = F u = ${n(Pw / 1e6, 2)}$ MW, an efficiency of $${n(Pw / (RHO * G * Qf * H), 3)}$ on the water's $\\rho g Q H$.`, `$P = F u = ${n(Pw / 1e6, 2)}$ MW で、水の $\\rho g Q H$ に対する効率は $${n(Pw / (RHO * G * Qf * H), 3)}$ です。`]],
          set: { H, phi },
        };
      }
      if (form === 1) {
        const H = r.step(100, 1000, 10), phi = r.step(0.4, 0.5, 0.01), Dp = r.step(0.8, 3, 0.05), u = phi * V1(H), rpm = (60 * u) / (PI * Dp);
        return {
          q: [`Buckets on a $${n(Dp, 2)}$ m pitch circle run at $\\phi = ${n(phi, 2)}$ of the jet speed, under $${H}$ m of head ($C_v = 0.98$). How fast does the shaft turn? In rpm, to the nearest rpm.`, `ピッチ円の直径 $${n(Dp, 2)}$ m のバケットが、落差 $${H}$ m（$C_v = 0.98$）のもとで、ジェットの速さの $\\phi = ${n(phi, 2)}$ 倍で動きます。軸の回転数はいくらですか。rpm で、1 rpm の位まで答えてください。`],
          a: { type: 'num', v: rpm, tol: 0.6, unit: ['rpm', 'rpm'] },
          hint: ['$u = \\phi V_1$ and $n = 60u/(\\pi D)$.', '$u = \\phi V_1$、$n = 60u/(\\pi D)$ です。'],
          sol: [[`$u = ${n(phi, 2)} \\times ${n(V1(H), 2)} = ${n(u, 2)}$ m/s.`, `$u = ${n(phi, 2)} \\times ${n(V1(H), 2)} = ${n(u, 2)}$ m/s です。`], [`$n = 60 \\times ${n(u, 2)}/(\\pi \\times ${n(Dp, 2)}) = ${n(rpm, 0)}$ rpm; a generator would be built for the nearest synchronous speed.`, `$n = 60 \\times ${n(u, 2)}/(\\pi \\times ${n(Dp, 2)}) = ${n(rpm, 0)}$ rpm です。発電機は最も近い同期速度に合わせて作られます。`]],
          set: { H, phi },
        };
      }
      const phi = r.step(0.1, 0.9, 0.01), e = 2 * CV * CV * phi * (1 - phi) * KC;
      return {
        q: [`With $C_v = 0.98$, $k = 0.9$ and $\\beta_2 = 15^\\circ$, what is the hydraulic efficiency $\\eta_h = 2C_v^2\\phi(1 - \\phi)(1 + k\\cos\\beta_2)$ at $\\phi = ${n(phi, 2)}$? Three decimals.`, `$C_v = 0.98$、$k = 0.9$、$\\beta_2 = 15^\\circ$ のとき、$\\phi = ${n(phi, 2)}$ での水力効率 $\\eta_h = 2C_v^2\\phi(1 - \\phi)(1 + k\\cos\\beta_2)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: e, tol: 0.0015 },
        hint: [`$1 + 0.9\\cos 15^\\circ = ${n(KC, 4)}$.`, `$1 + 0.9\\cos 15^\\circ = ${n(KC, 4)}$ です。`],
        sol: [[`$2 \\times 0.9604 \\times ${n(phi, 2)} \\times ${n(1 - phi, 2)} \\times ${n(KC, 4)}$.`, `$2 \\times 0.9604 \\times ${n(phi, 2)} \\times ${n(1 - phi, 2)} \\times ${n(KC, 4)}$ です。`], [`$\\eta_h = ${n(e, 3)}$, against a best of $0.898$ at $\\phi = 0.5$.`, `$\\eta_h = ${n(e, 3)}$ で、最良は $\\phi = 0.5$ での $0.898$ です。`]],
        set: { phi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the hydraulic efficiency of a Pelton wheel as a function of $x = u/V_1$, with $C_v = 0.98$, $k = 0.9$ and $\\beta_2 = 15^\\circ$ (use the numbers).', '$C_v = 0.98$、$k = 0.9$、$\\beta_2 = 15^\\circ$ として、ペルトン水車の水力効率を $x = u/V_1$ の関数として書いてください（数値を使ってください）。'],
        a: { type: 'expr', v: `2*0.9604*x*(1-x)*${KC}`, vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$\\eta_h =$', '$\\eta_h =$'] },
        hint: ['Power $\\rho Q u(V_1 - u)(1 + k\\cos\\beta_2)$ over $\\rho gQH = \\rho Q V_1^2/2C_v^2$.', '出力 $\\rho Q u(V_1 - u)(1 + k\\cos\\beta_2)$ を $\\rho gQH = \\rho Q V_1^2/2C_v^2$ で割ります。'],
        sol: [['Dividing, $\\eta_h = 2C_v^2 x(1 - x)(1 + k\\cos\\beta_2)$.', '割り算をすると $\\eta_h = 2C_v^2 x(1 - x)(1 + k\\cos\\beta_2)$ です。'], [`With the numbers, $\\eta_h = ${n(2 * 0.9604 * KC, 4)}\\,x(1 - x)$, a parabola that peaks at $x = \\tfrac12$ with $${n(0.5 * 0.9604 * KC, 3)}$.`, `数値を入れると $\\eta_h = ${n(2 * 0.9604 * KC, 4)}\\,x(1 - x)$ で、$x = \\tfrac12$ で最大値 $${n(0.5 * 0.9604 * KC, 3)}$ をとる放物線です。`]],
      };
      if (form === 1) {
        const H = r.step(200, 1000, 10), pp = r.int(3, 10), nrpm = 3000 / pp, Dp = (60 * 0.47 * V1(H)) / (PI * nrpm);
        return {
          q: [`A Pelton wheel under $${H}$ m ($C_v = 0.98$) drives a $${pp}$-pole-pair generator on a 50 Hz grid. What pitch diameter makes the buckets run at $0.47$ of the jet speed? In m, two decimals.`, `落差 $${H}$ m（$C_v = 0.98$）のペルトン水車が、50 Hz の系統につながる $${pp}$ 極対の発電機を回します。バケットがジェットの速さの $0.47$ 倍で動くようにするには、ピッチ円の直径をいくらにすればよいですか。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: Dp, tol: 0.006, unit: ['m', 'm'] },
          hint: ['The grid fixes $n = 3000/p$ rpm; then $D = 60u/(\\pi n)$ with $u = 0.47V_1$.', '系統が $n = 3000/p$ rpm を決めます。そして $u = 0.47V_1$ として $D = 60u/(\\pi n)$ です。'],
          sol: [[`$n = 3000/${pp} = ${n(nrpm, 1)}$ rpm and $u = 0.47 \\times ${n(V1(H), 2)} = ${n(0.47 * V1(H), 2)}$ m/s.`, `$n = 3000/${pp} = ${n(nrpm, 1)}$ rpm、$u = 0.47 \\times ${n(V1(H), 2)} = ${n(0.47 * V1(H), 2)}$ m/s です。`], [`$D = 60 \\times ${n(0.47 * V1(H), 2)}/(\\pi \\times ${n(nrpm, 1)}) = ${n(Dp, 2)}$ m: the head sets the bucket speed and the grid sets the size of the wheel.`, `$D = 60 \\times ${n(0.47 * V1(H), 2)}/(\\pi \\times ${n(nrpm, 1)}) = ${n(Dp, 2)}$ m です。落差がバケットの速さを、系統が車輪の大きさを決めます。`]],
          set: { H, phi: 0.47 },
        };
      }
      const phi = r.pick([0.1, 0.2, 0.25, 0.3, 0.45, 0.47, 0.5, 0.7, 0.8, 0.9]), c = phi - 0.9 * (1 - phi) * Math.cos((15 * PI) / 180), v = c < -0.15 ? 0 : c > 0.15 ? 2 : 1;
      return {
        q: [`A Pelton bucket turns the relative flow back at $15^\\circ$ and keeps $90\\%$ of its relative speed. At $\\phi = u/V_1 = ${n(phi, 2)}$, how does the water leave the wheel, seen from the ground?`, `ペルトン水車のバケットは相対流を $15^\\circ$ の角度で折り返し、相対速度の $90\\%$ を残します。$\\phi = u/V_1 = ${n(phi, 2)}$ のとき、地面から見て水はどのように車輪を離れますか？`],
        a: { type: 'choice', opts: [['Thrown back toward the nozzle', 'ノズルの方へ投げ返される'], ['Almost straight sideways, with little speed along the jet', 'ジェット方向の速さはほとんどなく、ほぼ真横へ'], ['Still moving forward with the buckets', 'バケットとともにまだ前へ動いている']], v, fixed: true },
        hint: ['The forward component is $c_{2u} = u - k(V_1 - u)\\cos\\beta_2$.', '前向きの成分は $c_{2u} = u - k(V_1 - u)\\cos\\beta_2$ です。'],
        sol: [[`$c_{2u}/V_1 = ${n(phi, 2)} - 0.9 \\times ${n(1 - phi, 2)} \\times 0.966 = ${n(c, 3)}$.`, `$c_{2u}/V_1 = ${n(phi, 2)} - 0.9 \\times ${n(1 - phi, 2)} \\times 0.966 = ${n(c, 3)}$ です。`], [v === 1 ? 'Nearly zero: this is the efficient regime, where the water has given almost all its energy to the runner.' : v === 0 ? 'Negative: the buckets are too slow and fling the water back still carrying energy.' : 'Positive: the buckets run away from the jet and the water is carried forward with energy unused.', v === 1 ? 'ほぼ 0 です。水がエネルギーのほぼすべてをランナーに渡す、効率のよい状態です。' : v === 0 ? '負です。バケットが遅すぎて、水をエネルギーを残したまま投げ返します。' : '正です。バケットがジェットから逃げ、水は使われないエネルギーをもったまま前へ運ばれます。']],
        set: { phi },
      };
    },
  ];

  /* ---------------- hydro-runner-choice ---------------- */
  const PkW = (Qf, H) => (0.9 * RHO * G * Qf * H) / 1000;
  const Nsf = (nr, Qf, H) => (nr * Math.sqrt(PkW(Qf, H))) / Math.pow(H, 1.25);
  const kind = (Ns, H) => (Ns < 70 ? (H >= 50 ? 0 : 3) : Ns < 350 ? (H <= 700 && H >= 10 ? 1 : 3) : Ns < 1000 ? (H <= 70 ? 2 : 3) : 3);
  Q['hydro-runner-choice'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const pp = r.int(1, 60), nr = 3000 / pp;
        return {
          q: [`A generator with $${pp}$ pole pairs is connected to a 50 Hz grid. At what speed must the turbine turn? In rpm, one decimal.`, `$${pp}$ 極対の発電機が 50 Hz の系統につながっています。水車は何 rpm で回らなければなりませんか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: nr, tol: 0.06, unit: ['rpm', 'rpm'] },
          hint: ['The field turns once per $p$ cycles: $n = 60f/p$.', '磁界は $p$ 周期で 1 回転します。$n = 60f/p$ です。'],
          sol: [[`$n = 60 \\times 50/${pp}$.`, `$n = 60 \\times 50/${pp}$ です。`], [`$n = ${n(nr, 1)}$ rpm. Only these synchronous speeds are allowed, which is why the choice of runner is made with pole pairs in hand.`, `$n = ${n(nr, 1)}$ rpm です。許されるのはこうした同期速度だけなので、ランナーは極対数とあわせて選ばれます。`]],
          set: { p: pp },
        };
      }
      const H = r.step(5, 1500, 5), Qf = r.step(1, 300, 1), Pm = PkW(Qf, H) / 1000;
      return {
        q: [`A site has a head of $${H}$ m and a flow of $${Qf}$ m³/s. With an overall efficiency of $0.9$, what power can it give? In MW, two decimals.`, `落差 $${H}$ m、流量 $${Qf}$ m³/s の地点があります。総合効率を $0.9$ とすると、出せる出力はいくらですか。MW で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: Pm, rel: 0.003, unit: ['MW', 'MW'] },
        hint: ['$P = \\eta\\rho gQH$.', '$P = \\eta\\rho gQH$ です。'],
        sol: [[`$P = 0.9 \\times 1000 \\times 9.81 \\times ${Qf} \\times ${H}$ W.`, `$P = 0.9 \\times 1000 \\times 9.81 \\times ${Qf} \\times ${H}$ W です。`], [`$P = ${n(Pm, 2)}$ MW; head and flow trade off one for one, so a low dam with a big river can match a high dam on a stream.`, `$P = ${n(Pm, 2)}$ MW です。落差と流量は 1 対 1 で効くので、大河の低いダムが、細い流れの高いダムに匹敵することもあります。`]],
        set: { H: Math.min(1800, H), Q: Qf },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      const H = r.pick([8, 15, 30, 60, 100, 200, 400, 700, 1000]), pp = r.int(3, 40), nr = 3000 / pp, Qf = r.step(1, H > 300 ? 10 : 200, 1), Ns = Nsf(nr, Qf, H);
      if (form === 0) return {
        q: [`Head $${H}$ m, flow $${Qf}$ m³/s, efficiency $0.9$, generator speed $${n(nr, 1)}$ rpm. What is the specific speed $N_s = n\\sqrt{P_{\\rm kW}}/H^{5/4}$? One decimal.`, `落差 $${H}$ m、流量 $${Qf}$ m³/s、効率 $0.9$、発電機の回転数 $${n(nr, 1)}$ rpm です。比速度 $N_s = n\\sqrt{P_{\\rm kW}}/H^{5/4}$ はいくらですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: Ns, rel: 0.003 },
        hint: ['Power in kilowatts first, then the formula.', '先に kW 単位の出力を求め、それから式に入れます。'],
        sol: [[`$P = ${n(PkW(Qf, H), 0)}$ kW, $\\sqrt{P} = ${n(Math.sqrt(PkW(Qf, H)), 2)}$, $H^{5/4} = ${n(Math.pow(H, 1.25), 2)}$.`, `$P = ${n(PkW(Qf, H), 0)}$ kW、$\\sqrt{P} = ${n(Math.sqrt(PkW(Qf, H)), 2)}$、$H^{5/4} = ${n(Math.pow(H, 1.25), 2)}$ です。`], [`$N_s = ${n(nr, 1)} \\times ${n(Math.sqrt(PkW(Qf, H)), 2)}/${n(Math.pow(H, 1.25), 2)} = ${n(Ns, 1)}$.`, `$N_s = ${n(nr, 1)} \\times ${n(Math.sqrt(PkW(Qf, H)), 2)}/${n(Math.pow(H, 1.25), 2)} = ${n(Ns, 1)}$ です。`]],
        set: { H, Q: Qf, p: pp },
      };
      if (form === 1) {
        const k = kind(Ns, H);
        return {
          q: [`Head $${H}$ m, flow $${Qf}$ m³/s, generator speed $${n(nr, 1)}$ rpm (efficiency $0.9$). Which runner fits? Use $N_s < 70$ Pelton (head at least 50 m), $70$ to $350$ Francis (heads 10 to 700 m), $350$ to $1000$ Kaplan (heads up to 70 m).`, `落差 $${H}$ m、流量 $${Qf}$ m³/s、発電機の回転数 $${n(nr, 1)}$ rpm（効率 $0.9$）です。どのランナーが合いますか。$N_s < 70$ はペルトン（落差 50 m 以上）、$70$ から $350$ はフランシス（落差 10 m から 700 m）、$350$ から $1000$ はカプラン（落差 70 m まで）とします。`],
          a: { type: 'choice', opts: [['Pelton', 'ペルトン'], ['Francis', 'フランシス'], ['Kaplan', 'カプラン'], ['None of these at this speed', 'この回転数ではどれも合わない']], v: k, fixed: true },
          hint: ['Compute $N_s$, then check the head range as well.', '$N_s$ を計算し、落差の範囲も確かめます。'],
          sol: [[`$N_s = ${n(Ns, 1)}$.`, `$N_s = ${n(Ns, 1)}$ です。`], [k === 3 ? `No family covers $N_s = ${n(Ns, 0)}$ at $${H}$ m: change the speed or split the flow between machines.` : `That band, with a head of $${H}$ m inside its limits, gives a ${['Pelton wheel', 'Francis runner', 'Kaplan runner'][k]}.`, k === 3 ? `$${H}$ m で $N_s = ${n(Ns, 0)}$ に合う系統はありません。回転数を変えるか、流量を複数の機械に分けます。` : `その帯で、落差 $${H}$ m がその範囲内にあるので、${['ペルトン水車', 'フランシス水車', 'カプラン水車'][k]}になります。`]],
          set: { H, Q: Qf, p: pp },
        };
      }
      const om = (((nr * 2 * PI) / 60) * Math.sqrt((PkW(Qf, H) * 1000) / RHO)) / Math.pow(G * H, 1.25);
      return {
        q: [`Head $${H}$ m, flow $${Qf}$ m³/s, efficiency $0.9$, speed $${n(nr, 1)}$ rpm. What is the dimensionless power specific speed $\\Omega_s = \\omega\\sqrt{P/\\rho}/(gH)^{5/4}$? Three significant figures.`, `落差 $${H}$ m、流量 $${Qf}$ m³/s、効率 $0.9$、回転数 $${n(nr, 1)}$ rpm です。無次元の出力比速度 $\\Omega_s = \\omega\\sqrt{P/\\rho}/(gH)^{5/4}$ はいくらですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: om, rel: 0.004 },
        hint: ['Use SI throughout: $\\omega$ in rad/s, $P$ in watts.', 'すべて SI 単位で、$\\omega$ は rad/s、$P$ は W で計算します。'],
        sol: [[`$\\omega = ${n((nr * 2 * PI) / 60, 3)}$ rad/s and $\\sqrt{P/\\rho} = ${n(Math.sqrt((PkW(Qf, H) * 1000) / RHO), 2)}$.`, `$\\omega = ${n((nr * 2 * PI) / 60, 3)}$ rad/s、$\\sqrt{P/\\rho} = ${n(Math.sqrt((PkW(Qf, H) * 1000) / RHO), 2)}$ です。`], [`$(gH)^{5/4} = ${n(Math.pow(G * H, 1.25), 1)}$, so $\\Omega_s = ${sig(om, 3)}$, which is $0.00603$ times $N_s = ${n(Ns, 1)}$.`, `$(gH)^{5/4} = ${n(Math.pow(G * H, 1.25), 1)}$ なので $\\Omega_s = ${sig(om, 3)}$ で、これは $N_s = ${n(Ns, 1)}$ の $0.00603$ 倍です。`]],
        set: { H, Q: Qf, p: pp },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['At a site, the flow and the generator speed stay fixed while the head is multiplied by $x$. By what factor does the specific speed change? Write it as a function of $x$.', 'ある地点で、流量と発電機の回転数を変えずに、落差を $x$ 倍にします。比速度は何倍になりますか。$x$ の関数として書いてください。'],
        a: { type: 'expr', v: 'x^(-0.75)', vars: ['x'], dom: { x: [0.3, 4] }, lhs: ['factor $=$', '倍率 $=$'] },
        hint: ['$P \\propto QH$, so $\\sqrt{P} \\propto H^{1/2}$.', '$P \\propto QH$ なので、$\\sqrt{P} \\propto H^{1/2}$ です。'],
        sol: [['$N_s \\propto \\sqrt{P}/H^{5/4} \\propto H^{1/2}/H^{5/4} = H^{-3/4}$.', '$N_s \\propto \\sqrt{P}/H^{5/4} \\propto H^{1/2}/H^{5/4} = H^{-3/4}$ です。'], ['The factor is $x^{-3/4}$: higher heads push a site toward Pelton wheels, lower heads toward Kaplan propellers.', '倍率は $x^{-3/4}$ です。落差が高いほどペルトン水車へ、低いほどカプランのプロペラへ近づきます。']],
      };
      if (form === 1) {
        const H = r.pick([50, 80, 100, 150, 200, 300, 400]), Qf = r.step(10, 100, 5), target = r.pick([120, 150, 200, 250]), nr = (target * Math.pow(H, 1.25)) / Math.sqrt(PkW(Qf, H));
        return {
          q: [`For a Francis runner a designer wants $N_s = ${target}$ at a site with $${H}$ m of head and $${Qf}$ m³/s (efficiency $0.9$). What shaft speed is that? In rpm, one decimal.`, `落差 $${H}$ m、流量 $${Qf}$ m³/s（効率 $0.9$）の地点で、設計者はフランシス水車を $N_s = ${target}$ にしたいと考えています。軸の回転数はいくらですか。rpm で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: nr, rel: 0.002, unit: ['rpm', 'rpm'] },
          hint: ['Solve $N_s = n\\sqrt{P}/H^{5/4}$ for $n$.', '$N_s = n\\sqrt{P}/H^{5/4}$ を $n$ について解きます。'],
          sol: [[`$P = ${n(PkW(Qf, H), 0)}$ kW, so $n = ${target} \\times ${n(Math.pow(H, 1.25), 2)}/${n(Math.sqrt(PkW(Qf, H)), 2)}$.`, `$P = ${n(PkW(Qf, H), 0)}$ kW なので、$n = ${target} \\times ${n(Math.pow(H, 1.25), 2)}/${n(Math.sqrt(PkW(Qf, H)), 2)}$ です。`], [`$n = ${n(nr, 1)}$ rpm; the nearest synchronous speed is $${n(3000 / Math.max(1, Math.round(3000 / nr)), 1)}$ rpm with $${Math.max(1, Math.round(3000 / nr))}$ pole pairs.`, `$n = ${n(nr, 1)}$ rpm です。最も近い同期速度は、$${Math.max(1, Math.round(3000 / nr))}$ 極対での $${n(3000 / Math.max(1, Math.round(3000 / nr)), 1)}$ rpm です。`]],
          set: { H, Q: Qf, p: Math.min(60, Math.max(1, Math.round(3000 / nr))) },
        };
      }
      const H = r.pick([40, 60, 100, 150, 250, 400]), pp = r.int(6, 30), nr = 3000 / pp, Qf = r.step(10, 120, 5), Ns = Nsf(nr, Qf, H), Ku = 0.31 + 2.488e-3 * Ns, Dm = (60 * Ku * Math.sqrt(2 * G * H)) / (PI * nr);
      return {
        q: [`A Francis runner works at $${H}$ m and $${n(nr, 1)}$ rpm with $N_s = ${n(Ns, 1)}$. Using the peripheral-speed coefficient $K_u = 0.31 + 0.002488N_s$, what is its diameter $D = 60K_u\\sqrt{2gH}/(\\pi n)$? In m, two decimals.`, `フランシス水車が落差 $${H}$ m、$${n(nr, 1)}$ rpm、$N_s = ${n(Ns, 1)}$ で働きます。周速係数 $K_u = 0.31 + 0.002488N_s$ を使うと、直径 $D = 60K_u\\sqrt{2gH}/(\\pi n)$ はいくらですか。m で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: Dm, tol: 0.006, unit: ['m', 'm'] },
        hint: ['$K_u$ is the ratio of the runner rim speed to $\\sqrt{2gH}$.', '$K_u$ は、ランナーの外周の速さと $\\sqrt{2gH}$ の比です。'],
        sol: [[`$K_u = ${n(Ku, 4)}$ and $\\sqrt{2gH} = ${n(Math.sqrt(2 * G * H), 2)}$ m/s.`, `$K_u = ${n(Ku, 4)}$、$\\sqrt{2gH} = ${n(Math.sqrt(2 * G * H), 2)}$ m/s です。`], [`$D = 60 \\times ${n(Ku, 4)} \\times ${n(Math.sqrt(2 * G * H), 2)}/(\\pi \\times ${n(nr, 1)}) = ${n(Dm, 2)}$ m.`, `$D = 60 \\times ${n(Ku, 4)} \\times ${n(Math.sqrt(2 * G * H), 2)}/(\\pi \\times ${n(nr, 1)}) = ${n(Dm, 2)}$ m です。`]],
        set: { H, Q: Qf, p: pp },
      };
    },
  ];

  /* ---------------- hydro-dam-hammer ---------------- */
  const wave = (D, e, E = 200e9, K = 2.2e9) => Math.sqrt(K / RHO / (1 + (K * D) / (E * e)));
  Q['hydro-dam-hammer'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const h = r.int(10, 150), F = 0.5 * RHO * G * h * h;
        return {
          q: [`Water stands $${h}$ m deep against a vertical dam face. What is the horizontal thrust on each meter of dam? In MN/m, two decimals.`, `水深 $${h}$ m の水が、鉛直なダムの面に接しています。ダム 1 m あたりの水平方向の推力はいくらですか。MN/m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: F / 1e6, tol: 0.006, unit: ['MN/m', 'MN/m'] },
          hint: ['Average pressure $\\rho gh/2$ times the wetted height $h$.', '平均の圧力 $\\rho gh/2$ に、水に接する高さ $h$ を掛けます。'],
          sol: [[`$F = \\tfrac12 \\times 1000 \\times 9.81 \\times ${h}^2$.`, `$F = \\tfrac12 \\times 1000 \\times 9.81 \\times ${h}^2$ です。`], [`$F = ${n(F / 1e6, 2)}$ MN per meter, acting $${n(h / 3, 1)}$ m above the base.`, `$F = ${n(F / 1e6, 2)}$ MN/m で、底から $${n(h / 3, 1)}$ m の高さに作用します。`]],
          set: { h },
        };
      }
      const a = r.step(900, 1400, 10), v0 = r.step(1, 8, 0.1), dH = (a * v0) / G;
      return {
        q: [`Water at $${n(v0, 1)}$ m/s is stopped suddenly in a pipe whose wave speed is $${a}$ m/s. How much does the head rise? In m, to the nearest meter.`, `波の速さが $${a}$ m/s の管の中で、$${n(v0, 1)}$ m/s の水が急に止められます。水頭はどれだけ上がりますか。m で、1 m の位まで答えてください。`],
        a: { type: 'num', v: dH, tol: 0.6, unit: ['m', 'm'] },
        hint: ['Joukowsky: $\\Delta H = a v_0/g$.', 'ジュコーフスキーの式 $\\Delta H = a v_0/g$ です。'],
        sol: [[`$\\Delta H = ${a} \\times ${n(v0, 1)}/9.81$.`, `$\\Delta H = ${a} \\times ${n(v0, 1)}/9.81$ です。`], [`$\\Delta H = ${n(dH, 0)}$ m, a pressure rise of $${n((RHO * G * dH) / 1e6, 2)}$ MPa from merely stopping a modest flow.`, `$\\Delta H = ${n(dH, 0)}$ m で、ほどほどの流れを止めるだけで $${n((RHO * G * dH) / 1e6, 2)}$ MPa の圧力上昇になります。`]],
        set: { v0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.step(1, 5, 0.5), e = r.step(10, 50, 5) / 1000, a = wave(D, e);
        return {
          q: [`A steel penstock ($E = 200$ GPa) is $${n(D, 1)}$ m across with walls $${n(e * 1000, 0)}$ mm thick, full of water ($K = 2.2$ GPa, $\\rho = 1000$ kg/m³). What is the water-hammer wave speed? In m/s, to the nearest m/s.`, `鋼（$E = 200$ GPa）の水圧管路は直径 $${n(D, 1)}$ m、管厚 $${n(e * 1000, 0)}$ mm で、水（$K = 2.2$ GPa、$\\rho = 1000$ kg/m³）で満たされています。水撃の波の速さはいくらですか。m/s で、1 m/s の位まで答えてください。`],
          a: { type: 'num', v: a, tol: 0.6, unit: ['m/s', 'm/s'] },
          hint: ['$a = \\sqrt{(K/\\rho)/(1 + KD/Ee)}$.', '$a = \\sqrt{(K/\\rho)/(1 + KD/Ee)}$ です。'],
          sol: [[`$KD/(Ee) = 2.2 \\times ${n(D, 1)}/(200 \\times ${n(e, 3)}) = ${n((2.2 * D) / (200 * e), 4)}$.`, `$KD/(Ee) = 2.2 \\times ${n(D, 1)}/(200 \\times ${n(e, 3)}) = ${n((2.2 * D) / (200 * e), 4)}$ です。`], [`$a = \\sqrt{2.2 \\times 10^6/${n(1 + (2.2 * D) / (200 * e), 4)}} = ${n(a, 0)}$ m/s, below the $1483$ m/s of water in a rigid pipe because the wall stretches.`, `$a = \\sqrt{2.2 \\times 10^6/${n(1 + (2.2 * D) / (200 * e), 4)}} = ${n(a, 0)}$ m/s で、管壁が伸びるので、剛な管の中の水の $1483$ m/s より遅くなります。`]],
        };
      }
      if (form === 1) {
        const Lp = r.step(100, 2000, 50), a = r.step(900, 1300, 10), tc = r.step(0.2, 8, 0.1), Tr = (2 * Lp) / a, fast = tc < Tr;
        return {
          q: [`A penstock $${Lp}$ m long has wave speed $${a}$ m/s and its valve closes in $${n(tc, 1)}$ s. Is this a rapid closure, giving the full Joukowsky rise?`, `長さ $${Lp}$ m の水圧管路の波の速さは $${a}$ m/s で、弁は $${n(tc, 1)}$ s で閉じます。これはジュコーフスキーの上昇がそのまま現れる急閉鎖ですか？`],
          a: { type: 'choice', opts: [['Yes, it closes within one round trip of the wave', 'はい、波の 1 往復のうちに閉じます'], ['No, reflections return while it is still closing', 'いいえ、閉じている途中で反射波が戻ってきます']], v: fast ? 0 : 1, fixed: true },
          hint: ['Compare $t_c$ with $2L/a$.', '$t_c$ と $2L/a$ を比べます。'],
          sol: [[`$2L/a = 2 \\times ${Lp}/${a} = ${n(Tr, 3)}$ s.`, `$2L/a = 2 \\times ${Lp}/${a} = ${n(Tr, 3)}$ s です。`], [fast ? `$t_c = ${n(tc, 1)}$ s is shorter, so the valve is shut before relief arrives: the full $a v_0/g$.` : `$t_c = ${n(tc, 1)}$ s is longer, so returning low-pressure waves limit the rise.`, fast ? `$t_c = ${n(tc, 1)}$ s の方が短いので、和らげる波が届く前に弁が閉じ、$a v_0/g$ がそのまま現れます。` : `$t_c = ${n(tc, 1)}$ s の方が長いので、戻ってくる低圧の波が上昇を抑えます。`]],
        };
      }
      const H = r.int(200, 900), D = r.step(1.5, 4, 0.5), e = r.step(15, 50, 5) / 1000, p = (RHO * G * H) / 1e6, s = (p * D) / (2 * e);
      return {
        q: [`During a surge the head in a $${n(D, 1)}$ m penstock with $${n(e * 1000, 0)}$ mm walls reaches $${H}$ m. What is the hoop stress in the steel? In MPa, to the nearest MPa.`, `サージの間、直径 $${n(D, 1)}$ m、管厚 $${n(e * 1000, 0)}$ mm の水圧管路の水頭が $${H}$ m に達します。鋼の円周応力はいくらですか。MPa で、1 MPa の位まで答えてください。`],
        a: { type: 'num', v: s, tol: 0.6, unit: ['MPa', 'MPa'] },
        hint: ['$p = \\rho gH$ and $\\sigma = pD/2e$.', '$p = \\rho gH$、$\\sigma = pD/2e$ です。'],
        sol: [[`$p = 1000 \\times 9.81 \\times ${H} = ${n(p, 3)}$ MPa.`, `$p = 1000 \\times 9.81 \\times ${H} = ${n(p, 3)}$ MPa です。`], [`$\\sigma = ${n(p, 3)} \\times ${n(D, 1)}/(2 \\times ${n(e, 3)}) = ${n(s, 0)}$ MPa${s > 250 ? ', close to or beyond the yield of ordinary structural steel' : ''}.`, `$\\sigma = ${n(p, 3)} \\times ${n(D, 1)}/(2 \\times ${n(e, 3)}) = ${n(s, 0)}$ MPa です${s > 250 ? '。普通の構造用鋼の降伏点に近いか、それを超えています' : ''}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the overturning moment of the water on a vertical dam face, per meter of dam, about its base, as a function of the depth $h$ in meters. Give it in MN m (with $\\rho g = 9810$ N/m³).', '鉛直なダムの面にかかる水による、底のまわりの転倒モーメント（ダム 1 m あたり）を、水深 $h$（m）の関数として書いてください。単位は MN m とします（$\\rho g = 9810$ N/m³）。'],
        a: { type: 'expr', v: '9810*h^3/6/1000000', vars: ['h'], dom: { h: [10, 150] }, lhs: ['$M =$', '$M =$'] },
        hint: ['Thrust $\\rho gh^2/2$ acting at $h/3$.', '推力 $\\rho gh^2/2$ が $h/3$ の高さに作用します。'],
        sol: [['$M = \\tfrac12\\rho gh^2 \\cdot \\tfrac h3 = \\rho gh^3/6$.', '$M = \\tfrac12\\rho gh^2 \\cdot \\tfrac h3 = \\rho gh^3/6$ です。'], ['In MN m: $M = 0.001635\\,h^3$. Doubling the depth multiplies the moment by eight, which is why dam sections widen so quickly toward the base.', 'MN m で $M = 0.001635\\,h^3$ です。水深を 2 倍にするとモーメントは 8 倍になるので、ダムの断面は底に向かって急に広がります。']],
      };
      if (form === 1) {
        const a = r.step(900, 1300, 10), dHa = r.step(50, 400, 10), v0 = (G * dHa) / a;
        return {
          q: [`A penstock with wave speed $${a}$ m/s must never see a surge of more than $${dHa}$ m, even if its valve slams shut. What is the highest flow speed it may carry? In m/s, two decimals.`, `波の速さが $${a}$ m/s の水圧管路では、弁が急に閉まってもサージが $${dHa}$ m を超えてはなりません。流してよい最大の流速はいくらですか。m/s で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: v0, tol: 0.006, unit: ['m/s', 'm/s'] },
          hint: ['Invert Joukowsky: $v_0 = g\\Delta H/a$.', 'ジュコーフスキーの式を逆に解きます。$v_0 = g\\Delta H/a$ です。'],
          sol: [[`$v_0 = 9.81 \\times ${dHa}/${a}$.`, `$v_0 = 9.81 \\times ${dHa}/${a}$ です。`], [`$v_0 = ${n(v0, 2)}$ m/s. Designers either keep the flow slow, which means a fat and costly pipe, or guarantee a slow closure, or add a surge tank to shorten the effective pipe.`, `$v_0 = ${n(v0, 2)}$ m/s です。設計者は流れを遅く保つか（太くて高価な管が必要になります）、ゆっくりした閉鎖を保証するか、サージタンクを設けて実質的な管の長さを短くします。`]],
          set: { v0: Math.min(8, Math.max(1, Math.round(v0 * 10) / 10)) },
        };
      }
      const Lp = r.step(300, 1500, 50), v0 = r.step(2, 6, 0.5), dHa = r.step(20, 80, 5), tc = (2 * Lp * v0) / (G * dHa);
      return {
        q: [`A $${Lp}$ m penstock carries water at $${n(v0, 1)}$ m/s. Using the slow-closure estimate $\\Delta H \\approx 2Lv_0/(gt_c)$, how long must the valve take to close to keep the surge below $${dHa}$ m? In s, one decimal.`, `長さ $${Lp}$ m の水圧管路が $${n(v0, 1)}$ m/s で水を流しています。ゆっくり閉じる場合の見積もり $\\Delta H \\approx 2Lv_0/(gt_c)$ を使うと、サージを $${dHa}$ m 未満に抑えるには、弁を閉じるのに何 s かければよいですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: tc, tol: 0.06, unit: ['s', 's'] },
        hint: ['Solve for $t_c$.', '$t_c$ について解きます。'],
        sol: [[`$t_c = 2 \\times ${Lp} \\times ${n(v0, 1)}/(9.81 \\times ${dHa})$.`, `$t_c = 2 \\times ${Lp} \\times ${n(v0, 1)}/(9.81 \\times ${dHa})$ です。`], [`$t_c = ${n(tc, 1)}$ s, many times the wave's round trip, so the estimate applies (and errs on the safe side).`, `$t_c = ${n(tc, 1)}$ s で、波の往復時間の何倍もあるので、この見積もりが使え、しかも安全側になります。`]],
      };
    },
  ];
})();
