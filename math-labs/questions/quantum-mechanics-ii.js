'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, C = 0.0381, HB = 0.658;
  const CTX = ['Use $\\hbar^2/2m_e = 0.0381$ eV nm$^2$.', '$\\hbar^2/2m_e = 0.0381$ eV nm$^2$ を使ってください。'];
  const z0Of = (w, V0) => (w / 2) * Math.sqrt(V0 / C);
  const nb = (z0) => Math.ceil((2 * z0) / PI - 1e-12);
  const snap = (x, st, lo, hi) => Math.min(hi, Math.max(lo, Math.round(x / st) * st));
  const Tex = (E, V0, a) => {
    if (E < V0) { const s = Math.sinh(Math.sqrt((V0 - E) / C) * a); return 1 / (1 + (V0 * V0 * s * s) / (4 * E * (V0 - E))); }
    const s = Math.sin(Math.sqrt((E - V0) / C) * a); return 1 / (1 + (V0 * V0 * s * s) / (4 * E * (E - V0)));
  };

  /* ---------------- qmtwo-finite-well ---------------- */
  Q['qmtwo-finite-well'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.step(0.2, 2, 0.05), V0 = r.step(0.5, 8, 0.25), z0 = z0Of(w, V0);
        return {
          q: [`An electron sits in a square well $${n(w, 2)}$ nm wide and $${n(V0, 2)}$ eV deep. What is the well strength $z_0 = \\frac{w}{2}\\sqrt{2mV_0}/\\hbar$? ${CTX[0]} Three significant figures.`, `電子が幅 $${n(w, 2)}$ nm、深さ $${n(V0, 2)}$ eV の井戸型ポテンシャルの中にいます。井戸の強さ $z_0 = \\frac{w}{2}\\sqrt{2mV_0}/\\hbar$ はいくらですか。${CTX[1]} 有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: z0, rel: 0.005 },
          hint: ['$\\sqrt{2mV_0}/\\hbar = \\sqrt{V_0/(\\hbar^2/2m)}$, in nm$^{-1}$.', '$\\sqrt{2mV_0}/\\hbar = \\sqrt{V_0/(\\hbar^2/2m)}$ で、単位は nm$^{-1}$ です。'],
          sol: [[`$\\sqrt{${n(V0, 2)}/0.0381} = ${n(Math.sqrt(V0 / C), 3)}$ nm$^{-1}$.`, `$\\sqrt{${n(V0, 2)}/0.0381} = ${n(Math.sqrt(V0 / C), 3)}$ nm$^{-1}$ です。`], [`$z_0 = ${n(w / 2, 3)} \\times ${n(Math.sqrt(V0 / C), 3)} = ${sig(z0, 3)}$, the radius of the circle in the graphical solution.`, `$z_0 = ${n(w / 2, 3)} \\times ${n(Math.sqrt(V0 / C), 3)} = ${sig(z0, 3)}$ で、図解での円の半径です。`]],
          set: { w, V0 },
        };
      }
      if (form === 1) {
        let z0 = r.real(0.3, 14, 2); while (((2 * z0) / PI) % 1 < 0.04 || ((2 * z0) / PI) % 1 > 0.96) z0 = Number((z0 + 0.37).toFixed(2));
        const N = nb(z0);
        return {
          q: [`A finite square well has strength $z_0 = ${n(z0, 2)}$. How many bound states does it hold?`, `強さ $z_0 = ${n(z0, 2)}$ の有限の井戸型ポテンシャルには、束縛状態がいくつありますか。`],
          a: { type: 'int', v: N },
          hint: ['A new branch of $\\eta = z\\tan z$ or $\\eta = -z\\cot z$ starts at every multiple of $\\pi/2$, and the circle of radius $z_0$ meets each one it reaches.', '$\\pi/2$ の倍数ごとに $\\eta = z\\tan z$ か $\\eta = -z\\cot z$ の新しい枝が始まり、半径 $z_0$ の円は届いた枝のすべてと交わります。'],
          sol: [[`$2z_0/\\pi = ${n((2 * z0) / PI, 3)}$.`, `$2z_0/\\pi = ${n((2 * z0) / PI, 3)}$ です。`], [`Branches start at $0, \\pi/2, \\dots, ${N - 1}\\pi/2$, all below $z_0$, so $N = \\lceil 2z_0/\\pi\\rceil = ${N}$; even and odd states alternate, starting with an even ground state.`, `枝は $0, \\pi/2, \\dots, ${N - 1}\\pi/2$ で始まり、どれも $z_0$ より下なので、$N = \\lceil 2z_0/\\pi\\rceil = ${N}$ です。偶と奇の状態が交互に並び、基底状態は偶です。`]],
        };
      }
      const w = r.step(0.3, 2, 0.05), E = (C * PI * PI) / (w * w);
      return {
        q: [`What is the ground-state energy, measured from the floor, of an electron in an infinitely deep well $${n(w, 2)}$ nm wide? ${CTX[0]} In eV, three significant figures.`, `幅 $${n(w, 2)}$ nm の無限に深い井戸の中の電子の基底状態のエネルギーを、底から測って求めてください。${CTX[1]} eV で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: E, rel: 0.005, unit: ['eV', 'eV'] },
        hint: ['Half a wavelength fits across: $k = \\pi/w$ and $E = (\\hbar^2/2m)k^2$.', '幅に半波長が入るので $k = \\pi/w$、$E = (\\hbar^2/2m)k^2$ です。'],
        sol: [[`$k = \\pi/${n(w, 2)} = ${n(PI / w, 3)}$ nm$^{-1}$.`, `$k = \\pi/${n(w, 2)} = ${n(PI / w, 3)}$ nm$^{-1}$ です。`], [`$E = 0.0381 \\times ${n(PI / w, 3)}^2 = ${sig(E, 3)}$ eV. A finite well of the same width always has a lower ground state, because the wave leaks into the walls.`, `$E = 0.0381 \\times ${n(PI / w, 3)}^2 = ${sig(E, 3)}$ eV です。同じ幅の有限の井戸の基底状態は、波が壁にしみ出すので、必ずこれより低くなります。`]],
        set: { w, V0: 10 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.step(0.3, 2, 0.05), V0 = r.step(0.5, 10, 0.25), z0 = z0Of(w, V0), N = nb(z0);
        return {
          q: [`How many bound states does an electron have in a well $${n(w, 2)}$ nm wide and $${n(V0, 2)}$ eV deep? ${CTX[0]}`, `幅 $${n(w, 2)}$ nm、深さ $${n(V0, 2)}$ eV の井戸の中で、電子の束縛状態はいくつありますか。${CTX[1]}`],
          a: { type: 'int', v: N },
          hint: ['Find $z_0$, then count the multiples of $\\pi/2$ below it, including $0$.', '$z_0$ を求め、それより小さい $\\pi/2$ の倍数を $0$ も含めて数えます。'],
          sol: [[`$z_0 = ${n(w / 2, 3)}\\sqrt{${n(V0, 2)}/0.0381} = ${n(z0, 3)}$.`, `$z_0 = ${n(w / 2, 3)}\\sqrt{${n(V0, 2)}/0.0381} = ${n(z0, 3)}$ です。`], [`$2z_0/\\pi = ${n((2 * z0) / PI, 3)}$, so $N = ${N}$: the circle crosses ${N} branches.`, `$2z_0/\\pi = ${n((2 * z0) / PI, 3)}$ なので $N = ${N}$ です。円は ${N} 本の枝と交わります。`]],
          set: { w, V0 },
        };
      }
      if (form === 1) {
        const B = r.step(0.05, 3, 0.05), d = Math.sqrt(C / B);
        return {
          q: [`A bound electron sits $${n(B, 2)}$ eV below the top of its well. Over what distance does its wavefunction fall by a factor $e$ inside the wall? ${CTX[0]} In nm, three significant figures.`, `束縛された電子が井戸の上端より $${n(B, 2)}$ eV 下の準位にいます。壁の中で波動関数が $e$ 分の 1 になる距離はいくらですか。${CTX[1]} nm で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: d, rel: 0.005, unit: ['nm', 'nm'] },
          hint: ['Outside, $\\psi \\propto e^{-\\kappa|x|}$ with $\\kappa = \\sqrt{2m(V_0 - E)}/\\hbar$; the distance is $1/\\kappa$.', '外では $\\psi \\propto e^{-\\kappa|x|}$、$\\kappa = \\sqrt{2m(V_0 - E)}/\\hbar$ で、求める距離は $1/\\kappa$ です。'],
          sol: [[`$\\kappa = \\sqrt{${n(B, 2)}/0.0381} = ${n(1 / d, 3)}$ nm$^{-1}$.`, `$\\kappa = \\sqrt{${n(B, 2)}/0.0381} = ${n(1 / d, 3)}$ nm$^{-1}$ です。`], [`$1/\\kappa = ${sig(d, 3)}$ nm: the more weakly bound the state, the deeper it reaches into the wall.`, `$1/\\kappa = ${sig(d, 3)}$ nm です。束縛が弱い状態ほど、壁の奥まで入り込みます。`]],
        };
      }
      const B = r.step(0.1, 2, 0.05), dist = r.step(0.05, 0.5, 0.05), kap = Math.sqrt(B / C), ratio = Math.exp(-2 * kap * dist);
      return {
        q: [`An electron is bound $${n(B, 2)}$ eV below the top of a well. By what factor is the probability density $${n(dist, 2)}$ nm inside the wall smaller than at the wall's edge? ${CTX[0]} Give the ratio (less than 1), three significant figures.`, `電子が井戸の上端より $${n(B, 2)}$ eV 下に束縛されています。壁の中へ $${n(dist, 2)}$ nm 入ったところの確率密度は、壁の縁での値の何倍ですか。${CTX[1]} 1 より小さい比を、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.006 },
        hint: ['The density is $|\\psi|^2 \\propto e^{-2\\kappa d}$.', '確率密度は $|\\psi|^2 \\propto e^{-2\\kappa d}$ です。'],
        sol: [[`$\\kappa = \\sqrt{${n(B, 2)}/0.0381} = ${n(kap, 3)}$ nm$^{-1}$.`, `$\\kappa = \\sqrt{${n(B, 2)}/0.0381} = ${n(kap, 3)}$ nm$^{-1}$ です。`], [`$e^{-2\\times${n(kap, 3)}\\times${n(dist, 2)}} = ${sig(ratio, 3)}$: the factor 2 is there because the density is the square of the amplitude.`, `$e^{-2\\times${n(kap, 3)}\\times${n(dist, 2)}} = ${sig(ratio, 3)}$ です。密度は振幅の 2 乗なので、2 が付きます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const w = r.step(0.4, 2, 0.05), Nmax = 1 + Math.floor((w / PI) * Math.sqrt(9.8 / C)), N = r.int(2, Math.max(2, Math.min(6, Nmax))), Vmin = C * (((N - 1) * PI) / w) ** 2;
        return {
          q: [`What is the smallest depth, in eV, for which a well $${n(w, 2)}$ nm wide holds at least $${N}$ bound states for an electron? ${CTX[0]} Three significant figures.`, `幅 $${n(w, 2)}$ nm の井戸が電子の束縛状態を少なくとも $${N}$ 個もつための、最も浅い深さは何 eV ですか。${CTX[1]} 有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: Vmin, rel: 0.005, unit: ['eV', 'eV'] },
          hint: [`State number $${N - 1}$ (counting from $0$) appears when $z_0$ passes $${N - 1}\\pi/2$.`, `（$0$ から数えて）$${N - 1}$ 番目の状態は、$z_0$ が $${N - 1}\\pi/2$ を越えたときに現れます。`],
          sol: [[`Need $\\frac{w}{2}\\sqrt{V_0/0.0381} > ${N - 1}\\pi/2$, so $V_0 > 0.0381\\,(${N - 1}\\pi/w)^2$.`, `$\\frac{w}{2}\\sqrt{V_0/0.0381} > ${N - 1}\\pi/2$ が必要なので、$V_0 > 0.0381\\,(${N - 1}\\pi/w)^2$ です。`], [`$V_0 > 0.0381 \\times ${n(((N - 1) * PI) / w, 3)}^2 = ${sig(Vmin, 3)}$ eV. At exactly that depth the new state sits at $E = 0$ with $\\kappa = 0$, spread over the whole line.`, `$V_0 > 0.0381 \\times ${n(((N - 1) * PI) / w, 3)}^2 = ${sig(Vmin, 3)}$ eV です。ちょうどその深さでは、新しい状態は $E = 0$、$\\kappa = 0$ にあり、直線全体に広がっています。`]],
          set: { w, V0: snap(Vmin + 0.1, 0.05, 0.1, 10) },
        };
      }
      if (form === 1) {
        const V0 = r.step(0.5, 10, 0.25), wmin = PI * Math.sqrt(C / V0);
        return {
          q: [`A well is $${n(V0, 2)}$ eV deep. What is the smallest width, in nm, for which it binds an odd (first excited) state of an electron? ${CTX[0]} Three significant figures.`, `深さ $${n(V0, 2)}$ eV の井戸が、電子の奇の状態（第一励起状態）を束縛するための最小の幅は何 nm ですか。${CTX[1]} 有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: wmin, rel: 0.005, unit: ['nm', 'nm'] },
          hint: ['The first odd branch $\\eta = -z\\cot z$ starts at $z = \\pi/2$, so the circle must reach past it.', '最初の奇の枝 $\\eta = -z\\cot z$ は $z = \\pi/2$ から始まるので、円がそこを越えなければなりません。'],
          sol: [[`$z_0 = \\frac{w}{2}\\sqrt{V_0/0.0381} > \\frac{\\pi}{2}$ gives $w > \\pi\\sqrt{0.0381/V_0}$.`, `$z_0 = \\frac{w}{2}\\sqrt{V_0/0.0381} > \\frac{\\pi}{2}$ から $w > \\pi\\sqrt{0.0381/V_0}$ です。`], [`$w_{\\min} = \\pi\\sqrt{0.0381/${n(V0, 2)}} = ${sig(wmin, 3)}$ nm. This is exactly the width of an infinite well whose ground state has energy $V_0$.`, `$w_{\\min} = \\pi\\sqrt{0.0381/${n(V0, 2)}} = ${sig(wmin, 3)}$ nm です。これは、基底状態のエネルギーが $V_0$ になる無限に深い井戸の幅とちょうど同じです。`]],
          set: { V0, w: snap(wmin + 0.02, 0.01, 0.1, 2) },
        };
      }
      if (form === 2) {
        const k = r.pick([2, 3, 4]), w = r.step(0.4, 1.6, 0.1), V0 = r.step(0.5, 2, 0.25);
        return {
          q: [`Well A is $${n(w, 2)}$ nm wide and $${n(V0, 2)}$ eV deep. Well B is $${k}$ times narrower and $${k * k}$ times deeper. How do their numbers of bound states compare?`, `井戸 A は幅 $${n(w, 2)}$ nm、深さ $${n(V0, 2)}$ eV です。井戸 B は幅が $${k}$ 分の 1 で、深さが $${k * k}$ 倍です。束縛状態の数はどうなりますか。`],
          a: { type: 'choice', opts: [['They are equal', '等しい'], [`B has $${k}$ times as many`, `B は $${k}$ 倍`], [`B has $${k * k}$ times as many`, `B は $${k * k}$ 倍`], [`B has $1/${k}$ as many`, `B は $${k}$ 分の 1`]], v: 0 },
          hint: ['Everything about the bound states, in units of $V_0$, depends only on $z_0 = \\frac{w}{2}\\sqrt{2mV_0}/\\hbar$.', '束縛状態のすべて（$V_0$ を単位として）は、$z_0 = \\frac{w}{2}\\sqrt{2mV_0}/\\hbar$ だけで決まります。'],
          sol: [[`$z_0 \\propto w\\sqrt{V_0}$, and for B: $(w/${k})\\sqrt{${k * k}V_0} = w\\sqrt{V_0}$.`, `$z_0 \\propto w\\sqrt{V_0}$ で、B では $(w/${k})\\sqrt{${k * k}V_0} = w\\sqrt{V_0}$ です。`], [`The circle in the graphical solution is the same, so the count is the same, $${nb(z0Of(w, V0))}$, and every $E_n/V_0$ agrees; B's energies are just $${k * k}$ times larger.`, `図解の円が同じなので、数も同じ $${nb(z0Of(w, V0))}$ 個で、すべての $E_n/V_0$ が一致します。B のエネルギーは単に $${k * k}$ 倍になります。`]],
          set: { w, V0 },
        };
      }
      const b = r.pick([0.1, 0.15, 0.2, 0.25, 0.3]);
      return {
        q: [`For a weak well, $z_0 \\ll 1$, the single even state has $\\eta \\approx z_0^2$. Write the binding energy as a fraction of $V_0$, as a function of $z_0$ (write it as $s$). Then check: for $z_0 = ${b}$ the state is bound by about what fraction of $V_0$? Enter the function.`, `弱い井戸（$z_0 \\ll 1$）では、ただ一つの偶の状態は $\\eta \\approx z_0^2$ をみたします。束縛エネルギーを $V_0$ に対する割合として、$z_0$（$s$ と書きます）の関数で表してください。たとえば $z_0 = ${b}$ では、$V_0$ のおよそ何割で束縛されるでしょうか。答えには関数を入力してください。`],
        a: { type: 'expr', v: 's^2', vars: ['s'], dom: { s: [0.05, 0.4] }, lhs: ['$|E|/V_0 \\approx$', '$|E|/V_0 \\approx$'] },
        hint: ['$|E| = \\hbar^2\\kappa^2/2m$ and $V_0 = \\hbar^2 z_0^2/(2ma^2)$, so $|E|/V_0 = \\eta^2/z_0^2$.', '$|E| = \\hbar^2\\kappa^2/2m$、$V_0 = \\hbar^2 z_0^2/(2ma^2)$ なので $|E|/V_0 = \\eta^2/z_0^2$ です。'],
        sol: [[`For small $z$, $z\\tan z \\approx z^2$ and $z \\approx z_0$, so $\\eta \\approx z_0^2$.`, `$z$ が小さいとき $z\\tan z \\approx z^2$、$z \\approx z_0$ なので $\\eta \\approx z_0^2$ です。`], [`$|E|/V_0 = \\eta^2/z_0^2 \\approx z_0^2$; at $z_0 = ${b}$ that is $${n(b * b, 4)}$.`, `$|E|/V_0 = \\eta^2/z_0^2 \\approx z_0^2$ で、$z_0 = ${b}$ では $${n(b * b, 4)}$ です。`], ['The binding vanishes like $V_0^2w^2$ but never reaches zero: in one dimension every attractive well binds a state.', '束縛エネルギーは $V_0^2w^2$ のように小さくなりますが、0 にはなりません。一次元では、引力の井戸は必ず状態を束縛します。']],
      };
    },
  ];

  /* ---------------- qmtwo-tunneling ---------------- */
  Q['qmtwo-tunneling'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V0 = r.step(1, 5, 0.25), E = r.step(0.5, V0 - 0.25, 0.25), kap = Math.sqrt((V0 - E) / C);
        return {
          q: [`An electron of energy $${n(E, 2)}$ eV meets a barrier $${n(V0, 2)}$ eV high. What is the decay constant $\\kappa$ inside the barrier? ${CTX[0]} In nm$^{-1}$, three significant figures.`, `エネルギー $${n(E, 2)}$ eV の電子が、高さ $${n(V0, 2)}$ eV の障壁に当たります。障壁の中での減衰定数 $\\kappa$ はいくらですか。${CTX[1]} nm$^{-1}$ で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: kap, rel: 0.005, unit: ['nm⁻¹', 'nm⁻¹'] },
          hint: ['$\\kappa = \\sqrt{2m(V_0 - E)}/\\hbar = \\sqrt{(V_0 - E)/(\\hbar^2/2m)}$.', '$\\kappa = \\sqrt{2m(V_0 - E)}/\\hbar = \\sqrt{(V_0 - E)/(\\hbar^2/2m)}$ です。'],
          sol: [[`$V_0 - E = ${n(V0 - E, 2)}$ eV.`, `$V_0 - E = ${n(V0 - E, 2)}$ eV です。`], [`$\\kappa = \\sqrt{${n(V0 - E, 2)}/0.0381} = ${sig(kap, 3)}$ nm$^{-1}$, so the wave shrinks by $e$ every $${n(1 / kap, 3)}$ nm inside.`, `$\\kappa = \\sqrt{${n(V0 - E, 2)}/0.0381} = ${sig(kap, 3)}$ nm$^{-1}$ で、波は中で $${n(1 / kap, 3)}$ nm ごとに $e$ 分の 1 になります。`]],
          set: { E, V0 },
        };
      }
      if (form === 1) {
        const V0 = r.step(0.5, 3, 0.25), a = r.step(0.3, 1.5, 0.1), m = r.int(1, 2), E = V0 + (C * m * m * PI * PI) / (a * a);
        return {
          q: [`A barrier $${n(V0, 2)}$ eV high and $${n(a, 2)}$ nm wide becomes perfectly transparent at certain energies above it. What is resonance number $n = ${m}$? ${CTX[0]} In eV, three significant figures.`, `高さ $${n(V0, 2)}$ eV、幅 $${n(a, 2)}$ nm の障壁は、その上のある決まったエネルギーで完全に透明になります。$n = ${m}$ 番目の共鳴は何 eV ですか。${CTX[1]} 有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: E, rel: 0.005, unit: ['eV', 'eV'] },
          hint: ['Transparency needs $k\'a = n\\pi$, where $k\' = \\sqrt{2m(E - V_0)}/\\hbar$.', '透明になる条件は $k\'a = n\\pi$ で、$k\' = \\sqrt{2m(E - V_0)}/\\hbar$ です。'],
          sol: [[`$k\' = ${m}\\pi/${n(a, 2)} = ${n((m * PI) / a, 3)}$ nm$^{-1}$.`, `$k\' = ${m}\\pi/${n(a, 2)} = ${n((m * PI) / a, 3)}$ nm$^{-1}$ です。`], [`$E = ${n(V0, 2)} + 0.0381 \\times ${n((m * PI) / a, 3)}^2 = ${sig(E, 3)}$ eV, where ${m} half-wavelength${m > 1 ? 's fit' : ' fits'} across the barrier and the two edge reflections cancel.`, `$E = ${n(V0, 2)} + 0.0381 \\times ${n((m * PI) / a, 3)}^2 = ${sig(E, 3)}$ eV です。障壁の幅に半波長が ${m} 個入り、両端での反射が打ち消し合います。`]],
          set: E <= 8 ? { V0, a, E: snap(E, 0.05, 0.5, 8) } : { V0, a },
        };
      }
      const E = r.step(0.5, 8, 0.25), k = Math.sqrt(E / C), v = (2 * C * k) / HB;
      return {
        q: [`What is the group velocity of an electron wave packet of central energy $${n(E, 2)}$ eV? Use $\\hbar^2/2m_e = 0.0381$ eV nm$^2$ and $\\hbar = 0.658$ eV fs. In nm/fs, three significant figures.`, `中心エネルギー $${n(E, 2)}$ eV の電子の波束の群速度はいくらですか。$\\hbar^2/2m_e = 0.0381$ eV nm$^2$、$\\hbar = 0.658$ eV fs を使い、nm/fs で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v, rel: 0.006, unit: ['nm/fs', 'nm/fs'] },
        hint: ['$v_g = d\\omega/dk = \\frac{1}{\\hbar}\\frac{dE}{dk} = 2(\\hbar^2/2m)k/\\hbar$.', '$v_g = d\\omega/dk = \\frac{1}{\\hbar}\\frac{dE}{dk} = 2(\\hbar^2/2m)k/\\hbar$ です。'],
        sol: [[`$k = \\sqrt{${n(E, 2)}/0.0381} = ${n(k, 3)}$ nm$^{-1}$.`, `$k = \\sqrt{${n(E, 2)}/0.0381} = ${n(k, 3)}$ nm$^{-1}$ です。`], [`$v_g = 2 \\times 0.0381 \\times ${n(k, 3)}/0.658 = ${sig(v, 3)}$ nm/fs, about $${sig(v * 1e6, 2)}$ m/s, the classical speed $\\sqrt{2E/m}$.`, `$v_g = 2 \\times 0.0381 \\times ${n(k, 3)}/0.658 = ${sig(v, 3)}$ nm/fs、約 $${sig(v * 1e6, 2)}$ m/s で、古典的な速さ $\\sqrt{2E/m}$ と同じです。`]],
        set: { E },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V0 = r.step(1, 5, 0.25), E = r.step(0.5, V0 - 0.25, 0.25), a = r.step(0.1, 0.8, 0.05), kap = Math.sqrt((V0 - E) / C), T = Tex(E, V0, a);
        return {
          q: [`An electron of $${n(E, 2)}$ eV meets a rectangular barrier $${n(V0, 2)}$ eV high and $${n(a, 2)}$ nm wide. What is the transmission probability $T$? ${CTX[0]} Three significant figures.`, `$${n(E, 2)}$ eV の電子が、高さ $${n(V0, 2)}$ eV、幅 $${n(a, 2)}$ nm の矩形障壁に当たります。透過確率 $T$ はいくらですか。${CTX[1]} 有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: T, rel: 0.008 },
          hint: ['$T = \\left[1 + \\dfrac{V_0^2\\sinh^2(\\kappa a)}{4E(V_0 - E)}\\right]^{-1}$.', '$T = \\left[1 + \\dfrac{V_0^2\\sinh^2(\\kappa a)}{4E(V_0 - E)}\\right]^{-1}$ です。'],
          sol: [[`$\\kappa = \\sqrt{${n(V0 - E, 2)}/0.0381} = ${n(kap, 4)}$ nm$^{-1}$, $\\kappa a = ${n(kap * a, 4)}$.`, `$\\kappa = \\sqrt{${n(V0 - E, 2)}/0.0381} = ${n(kap, 4)}$ nm$^{-1}$、$\\kappa a = ${n(kap * a, 4)}$ です。`], [`$\\sinh^2(\\kappa a) = ${sig(Math.sinh(kap * a) ** 2, 4)}$ and $V_0^2/4E(V_0 - E) = ${n((V0 * V0) / (4 * E * (V0 - E)), 4)}$.`, `$\\sinh^2(\\kappa a) = ${sig(Math.sinh(kap * a) ** 2, 4)}$、$V_0^2/4E(V_0 - E) = ${n((V0 * V0) / (4 * E * (V0 - E)), 4)}$ です。`], [`$T = ${sig(T, 3)}$: classically the electron would never get through.`, `$T = ${sig(T, 3)}$ です。古典的には電子は決して通り抜けられません。`]],
          set: { E, V0, a },
        };
      }
      if (form === 1) {
        const V0 = r.step(0.5, 3, 0.25), E = r.step(V0 + 0.25, 8, 0.25), a = r.step(0.2, 1.5, 0.05), kp = Math.sqrt((E - V0) / C), T = Tex(E, V0, a);
        return {
          q: [`An electron of $${n(E, 2)}$ eV passes over a barrier $${n(V0, 2)}$ eV high and $${n(a, 2)}$ nm wide. What is the transmission probability? ${CTX[0]} Three significant figures.`, `$${n(E, 2)}$ eV の電子が、高さ $${n(V0, 2)}$ eV、幅 $${n(a, 2)}$ nm の障壁の上を通ります。透過確率はいくらですか。${CTX[1]} 有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: T, rel: 0.006 },
          hint: ['Above the barrier, $\\sinh$ becomes $\\sin$: $T = \\left[1 + \\dfrac{V_0^2\\sin^2(k\'a)}{4E(E - V_0)}\\right]^{-1}$.', '障壁より上では $\\sinh$ が $\\sin$ になり、$T = \\left[1 + \\dfrac{V_0^2\\sin^2(k\'a)}{4E(E - V_0)}\\right]^{-1}$ です。'],
          sol: [[`$k\' = \\sqrt{${n(E - V0, 2)}/0.0381} = ${n(kp, 4)}$ nm$^{-1}$, $k\'a = ${n(kp * a, 4)}$ rad.`, `$k\' = \\sqrt{${n(E - V0, 2)}/0.0381} = ${n(kp, 4)}$ nm$^{-1}$、$k\'a = ${n(kp * a, 4)}$ rad です。`], [`$\\sin^2(k\'a) = ${n(Math.sin(kp * a) ** 2, 4)}$, $V_0^2/4E(E - V_0) = ${n((V0 * V0) / (4 * E * (E - V0)), 4)}$.`, `$\\sin^2(k\'a) = ${n(Math.sin(kp * a) ** 2, 4)}$、$V_0^2/4E(E - V_0) = ${n((V0 * V0) / (4 * E * (E - V0)), 4)}$ です。`], [`$T = ${sig(T, 3)}$; a classical particle would pass with certainty, the wave is partly reflected at the edges.`, `$T = ${sig(T, 3)}$ です。古典的な粒子なら必ず通りますが、波は両端で一部反射されます。`]],
          set: { E, V0, a },
        };
      }
      const V0 = r.step(2, 5, 0.5), E = r.step(0.5, V0 / 2, 0.25), a = r.step(0.5, 1.5, 0.1), kap = Math.sqrt((V0 - E) / C), e = E / V0, Ta = 16 * e * (1 - e) * Math.exp(-2 * kap * a);
      return {
        q: [`For a thick barrier ($\\kappa a \\gg 1$) the transmission is close to $T \\approx 16\\frac{E}{V_0}\\bigl(1 - \\frac{E}{V_0}\\bigr)e^{-2\\kappa a}$. Use it for an electron of $${n(E, 2)}$ eV and a barrier $${n(V0, 2)}$ eV high, $${n(a, 2)}$ nm wide. ${CTX[0]} Three significant figures.`, `厚い障壁（$\\kappa a \\gg 1$）では、透過率は $T \\approx 16\\frac{E}{V_0}\\bigl(1 - \\frac{E}{V_0}\\bigr)e^{-2\\kappa a}$ でよく近似できます。$${n(E, 2)}$ eV の電子と、高さ $${n(V0, 2)}$ eV、幅 $${n(a, 2)}$ nm の障壁に使ってください。${CTX[1]} 有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: Ta, rel: 0.008 },
        hint: ['$\\sinh(\\kappa a) \\approx \\tfrac12 e^{\\kappa a}$ turns the exact formula into this one.', '$\\sinh(\\kappa a) \\approx \\tfrac12 e^{\\kappa a}$ とすると、厳密な式がこの式になります。'],
        sol: [[`$\\kappa a = ${n(kap, 4)} \\times ${n(a, 2)} = ${n(kap * a, 4)}$, so $e^{-2\\kappa a} = ${sig(Math.exp(-2 * kap * a), 4)}$.`, `$\\kappa a = ${n(kap, 4)} \\times ${n(a, 2)} = ${n(kap * a, 4)}$ なので、$e^{-2\\kappa a} = ${sig(Math.exp(-2 * kap * a), 4)}$ です。`], [`$16 \\times ${n(e, 4)} \\times ${n(1 - e, 4)} = ${n(16 * e * (1 - e), 4)}$, giving $T \\approx ${sig(Ta, 3)}$ (exact: $${sig(Tex(E, V0, a), 3)}$). The exponential does almost all the work.`, `$16 \\times ${n(e, 4)} \\times ${n(1 - e, 4)} = ${n(16 * e * (1 - e), 4)}$ で、$T \\approx ${sig(Ta, 3)}$ です（厳密には $${sig(Tex(E, V0, a), 3)}$）。ほとんどすべてを指数関数が決めています。`]],
        set: { E, V0, a },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const V0 = r.step(2, 5, 0.5), E = r.step(0.5, V0 - 1, 0.25), Tt = r.pick([1e-2, 1e-3, 1e-4, 1e-5]), kap = Math.sqrt((V0 - E) / C), e = E / V0, a = Math.log((16 * e * (1 - e)) / Tt) / (2 * kap);
        return {
          q: [`How wide must a barrier $${n(V0, 2)}$ eV high be to let through only a fraction $${sig(Tt, 1)}$ of $${n(E, 2)}$ eV electrons? Use the thick-barrier form $T \\approx 16\\frac{E}{V_0}(1 - \\frac{E}{V_0})e^{-2\\kappa a}$. ${CTX[0]} In nm, three significant figures.`, `$${n(E, 2)}$ eV の電子のうち $${sig(Tt, 1)}$ の割合しか通さないためには、高さ $${n(V0, 2)}$ eV の障壁の幅はいくら必要ですか。厚い障壁の式 $T \\approx 16\\frac{E}{V_0}(1 - \\frac{E}{V_0})e^{-2\\kappa a}$ を使ってください。${CTX[1]} nm で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: a, rel: 0.006, unit: ['nm', 'nm'] },
          hint: ['Solve for $a$: $a = \\frac{1}{2\\kappa}\\ln\\dfrac{16\\varepsilon(1 - \\varepsilon)}{T}$, $\\varepsilon = E/V_0$.', '$a$ について解くと $a = \\frac{1}{2\\kappa}\\ln\\dfrac{16\\varepsilon(1 - \\varepsilon)}{T}$、$\\varepsilon = E/V_0$ です。'],
          sol: [[`$\\kappa = \\sqrt{${n(V0 - E, 2)}/0.0381} = ${n(kap, 4)}$ nm$^{-1}$ and $16\\varepsilon(1 - \\varepsilon) = ${n(16 * e * (1 - e), 4)}$.`, `$\\kappa = \\sqrt{${n(V0 - E, 2)}/0.0381} = ${n(kap, 4)}$ nm$^{-1}$、$16\\varepsilon(1 - \\varepsilon) = ${n(16 * e * (1 - e), 4)}$ です。`], [`$a = \\ln(${sig((16 * e * (1 - e)) / Tt, 4)})/(2 \\times ${n(kap, 4)}) = ${sig(a, 3)}$ nm. Each further factor of 10 costs only $\\ln 10/2\\kappa = ${n(Math.LN10 / (2 * kap), 3)}$ nm.`, `$a = \\ln(${sig((16 * e * (1 - e)) / Tt, 4)})/(2 \\times ${n(kap, 4)}) = ${sig(a, 3)}$ nm です。さらに 10 分の 1 にするのに必要なのは、わずか $\\ln 10/2\\kappa = ${n(Math.LN10 / (2 * kap), 3)}$ nm です。`]],
          set: a <= 1.5 ? { E, V0, a: snap(a, 0.01, 0.1, 1.5) } : { E, V0 },
        };
      }
      if (form === 1) {
        const b = r.pick([4, 9, 16, 25, 36]), sb = Math.sqrt(b);
        return {
          q: [`Write the transmission over a barrier ($E > V_0$) as a function of $\\varepsilon = E/V_0$ (write it as $e$), for a barrier with $2mV_0a^2/\\hbar^2 = ${b}$.`, `$2mV_0a^2/\\hbar^2 = ${b}$ の障壁について、障壁より上（$E > V_0$）での透過率を $\\varepsilon = E/V_0$（$e$ と書きます）の関数で表してください。`],
          a: { type: 'expr', v: `1/(1 + sin(${sb}*sqrt(e - 1))^2/(4*e*(e - 1)))`, vars: ['e'], dom: { e: [1.1, 3] }, lhs: ['$T =$', '$T =$'] },
          hint: ['$k\'a = a\\sqrt{2m(E - V_0)}/\\hbar = \\sqrt{2mV_0a^2/\\hbar^2}\\,\\sqrt{\\varepsilon - 1}$, and $V_0^2/4E(E - V_0) = 1/4\\varepsilon(\\varepsilon - 1)$.', '$k\'a = a\\sqrt{2m(E - V_0)}/\\hbar = \\sqrt{2mV_0a^2/\\hbar^2}\\,\\sqrt{\\varepsilon - 1}$、$V_0^2/4E(E - V_0) = 1/4\\varepsilon(\\varepsilon - 1)$ です。'],
          sol: [[`$k\'a = ${sb}\\sqrt{\\varepsilon - 1}$.`, `$k\'a = ${sb}\\sqrt{\\varepsilon - 1}$ です。`], [`$T = \\left[1 + \\dfrac{\\sin^2(${sb}\\sqrt{\\varepsilon - 1})}{4\\varepsilon(\\varepsilon - 1)}\\right]^{-1}$, equal to 1 when $${sb}\\sqrt{\\varepsilon - 1} = n\\pi$; only the combination $2mV_0a^2/\\hbar^2$ matters.`, `$T = \\left[1 + \\dfrac{\\sin^2(${sb}\\sqrt{\\varepsilon - 1})}{4\\varepsilon(\\varepsilon - 1)}\\right]^{-1}$ で、$${sb}\\sqrt{\\varepsilon - 1} = n\\pi$ のとき 1 になります。効くのは $2mV_0a^2/\\hbar^2$ の組み合わせだけです。`]],
        };
      }
      if (form === 2) {
        const V0 = r.step(0.5, 3, 0.25), a = r.step(0.4, 1.5, 0.05), Em = r.pick([6, 7, 8]), kmax = a * Math.sqrt((Em - V0) / C), N = Math.floor(kmax / PI);
        return {
          q: [`A barrier is $${n(V0, 2)}$ eV high and $${n(a, 2)}$ nm wide. At how many energies between $V_0$ and $${Em}$ eV is it perfectly transparent? ${CTX[0]}`, `高さ $${n(V0, 2)}$ eV、幅 $${n(a, 2)}$ nm の障壁が完全に透明になるエネルギーは、$V_0$ と $${Em}$ eV の間にいくつありますか。${CTX[1]}`],
          a: { type: 'int', v: N },
          hint: ['Count the whole numbers $n \\ge 1$ with $n\\pi \\le k\'a$ at the top energy.', '上端のエネルギーでの $k\'a$ について、$n\\pi \\le k\'a$ をみたす整数 $n \\ge 1$ を数えます。'],
          sol: [[`At $${Em}$ eV, $k\'a = ${n(a, 2)}\\sqrt{${n(Em - V0, 2)}/0.0381} = ${n(kmax, 3)}$.`, `$${Em}$ eV では $k\'a = ${n(a, 2)}\\sqrt{${n(Em - V0, 2)}/0.0381} = ${n(kmax, 3)}$ です。`], [`$${n(kmax, 3)}/\\pi = ${n(kmax / PI, 3)}$, so there are $${N}$ resonances: a wider barrier packs them more closely.`, `$${n(kmax, 3)}/\\pi = ${n(kmax / PI, 3)}$ なので、共鳴は $${N}$ 個です。障壁が広いほど共鳴は密に並びます。`]],
          set: { V0, a, E: Em },
        };
      }
      const V0 = r.step(2, 5, 0.5), E = r.step(0.5, V0 - 0.5, 0.25), a = r.step(0.2, 0.7, 0.05), T1 = Tex(E, V0, a), T2 = Tex(E, V0, 2 * a), kap = Math.sqrt((V0 - E) / C);
      return {
        q: [`Doubling the width of a barrier $${n(V0, 2)}$ eV high from $${n(a, 2)}$ nm to $${n(2 * a, 2)}$ nm: by what factor does the transmission of $${n(E, 2)}$ eV electrons fall? Use the exact formula. ${CTX[0]} Give $T(${n(a, 2)})/T(${n(2 * a, 2)})$, three significant figures.`, `高さ $${n(V0, 2)}$ eV の障壁の幅を $${n(a, 2)}$ nm から $${n(2 * a, 2)}$ nm に倍にします。$${n(E, 2)}$ eV の電子の透過率は何分の 1 になりますか。厳密な式を使ってください。${CTX[1]} $T(${n(a, 2)})/T(${n(2 * a, 2)})$ を有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: T1 / T2, rel: 0.008 },
        hint: ['Compute both with $T = [1 + V_0^2\\sinh^2(\\kappa a)/4E(V_0 - E)]^{-1}$; for thick barriers the ratio approaches $e^{2\\kappa a}$.', '両方を $T = [1 + V_0^2\\sinh^2(\\kappa a)/4E(V_0 - E)]^{-1}$ で計算します。厚い障壁では比は $e^{2\\kappa a}$ に近づきます。'],
        sol: [[`$\\kappa = ${n(kap, 4)}$ nm$^{-1}$; $T(${n(a, 2)}) = ${sig(T1, 4)}$ and $T(${n(2 * a, 2)}) = ${sig(T2, 4)}$.`, `$\\kappa = ${n(kap, 4)}$ nm$^{-1}$ で、$T(${n(a, 2)}) = ${sig(T1, 4)}$、$T(${n(2 * a, 2)}) = ${sig(T2, 4)}$ です。`], [`The ratio is $${sig(T1 / T2, 3)}$, against $e^{2\\kappa a} = ${sig(Math.exp(2 * kap * a), 3)}$: doubling a width squares, roughly, the suppression, which is why tunnelling currents are so sensitive to distance.`, `比は $${sig(T1 / T2, 3)}$ で、$e^{2\\kappa a} = ${sig(Math.exp(2 * kap * a), 3)}$ と比べられます。幅を倍にすると抑制はおよそ 2 乗になります。トンネル電流が距離にこれほど敏感なのはこのためです。`]],
        set: { E, V0, a },
      };
    },
  ];

  /* ---------------- qmtwo-perturbation ---------------- */
  // closed forms, hbar = m = omega = 1
  const e1x4 = (k) => 0.75 * (2 * k * k + 2 * k + 1), e2x4 = (k) => -(34 * k ** 3 + 51 * k * k + 59 * k + 21) / 8;
  const NAMES = [['$\\lambda x^4$', '$\\lambda x^4$'], ['$\\lambda x^2$', '$\\lambda x^2$'], ['$\\lambda x$', '$\\lambda x$']];
  const UNITS = ['Units $\\hbar = m = \\omega = 1$, so $H_0 = \\tfrac12p^2 + \\tfrac12x^2$ and $x = (a + a^\\dagger)/\\sqrt2$.', '単位は $\\hbar = m = \\omega = 1$ で、$H_0 = \\tfrac12p^2 + \\tfrac12x^2$、$x = (a + a^\\dagger)/\\sqrt2$ です。'];
  Q['qmtwo-perturbation'] = [
    (r) => {
      const form = r.int(0, 2), k = r.int(0, 4);
      if (form === 0) {
        return {
          q: [`${UNITS[0]} What is the matrix element $\\langle ${k + 1}|x|${k}\\rangle$?`, `${UNITS[1]} 行列要素 $\\langle ${k + 1}|x|${k}\\rangle$ はいくらですか。`],
          a: { type: 'num', v: Math.sqrt((k + 1) / 2), rel: 0.003, show: `\\sqrt{${k + 1}/2}` },
          hint: ['$a^\\dagger|n\\rangle = \\sqrt{n+1}\\,|n+1\\rangle$ and $a|n\\rangle = \\sqrt n\\,|n-1\\rangle$.', '$a^\\dagger|n\\rangle = \\sqrt{n+1}\\,|n+1\\rangle$、$a|n\\rangle = \\sqrt n\\,|n-1\\rangle$ です。'],
          sol: [[`Only $a^\\dagger$ raises $|${k}\\rangle$ to $|${k + 1}\\rangle$, with factor $\\sqrt{${k + 1}}$.`, `$|${k}\\rangle$ を $|${k + 1}\\rangle$ に上げるのは $a^\\dagger$ だけで、係数は $\\sqrt{${k + 1}}$ です。`], [`$\\langle ${k + 1}|x|${k}\\rangle = \\sqrt{${k + 1}}/\\sqrt2 = ${n(Math.sqrt((k + 1) / 2), 4)}$; higher states have larger matrix elements because they spread further.`, `$\\langle ${k + 1}|x|${k}\\rangle = \\sqrt{${k + 1}}/\\sqrt2 = ${n(Math.sqrt((k + 1) / 2), 4)}$ です。高い状態ほど広がっているので、行列要素も大きくなります。`]],
          set: { mode: 2, n: k },
        };
      }
      if (form === 1) {
        const lam = r.step(0.01, 0.3, 0.01), e = lam * (k + 0.5);
        return {
          q: [`${UNITS[0]} The spring is stiffened by $V = \\lambda x^2$ with $\\lambda = ${n(lam, 2)}$. What is the first-order shift of level $n = ${k}$?`, `${UNITS[1]} ばねを $V = \\lambda x^2$（$\\lambda = ${n(lam, 2)}$）で硬くします。準位 $n = ${k}$ の 1 次のずれはいくらですか。`],
          a: { type: 'num', v: e, rel: 0.003 },
          hint: ['$E^{(1)} = \\lambda\\langle n|x^2|n\\rangle$, and the virial theorem gives $\\langle x^2\\rangle = n + \\tfrac12$ here.', '$E^{(1)} = \\lambda\\langle n|x^2|n\\rangle$ で、ここではビリアル定理から $\\langle x^2\\rangle = n + \\tfrac12$ です。'],
          sol: [[`$\\langle ${k}|x^2|${k}\\rangle = ${k} + \\tfrac12 = ${n(k + 0.5, 1)}$.`, `$\\langle ${k}|x^2|${k}\\rangle = ${k} + \\tfrac12 = ${n(k + 0.5, 1)}$ です。`], [`$\\Delta E = ${n(lam, 2)} \\times ${n(k + 0.5, 1)} = ${n(e, 4)}$, the start of $(n + \\tfrac12)\\sqrt{1 + 2\\lambda}$.`, `$\\Delta E = ${n(lam, 2)} \\times ${n(k + 0.5, 1)} = ${n(e, 4)}$ で、$(n + \\tfrac12)\\sqrt{1 + 2\\lambda}$ の展開の最初の項です。`]],
          set: { mode: 1, lam, n: k },
        };
      }
      const lam = r.step(0.01, 0.2, 0.01), e = lam * e1x4(k);
      return {
        q: [`${UNITS[0]} Given $\\langle n|x^4|n\\rangle = \\tfrac34(2n^2 + 2n + 1)$, what is the first-order shift of level $n = ${k}$ under $V = \\lambda x^4$ with $\\lambda = ${n(lam, 2)}$?`, `${UNITS[1]} $\\langle n|x^4|n\\rangle = \\tfrac34(2n^2 + 2n + 1)$ を使って、$V = \\lambda x^4$（$\\lambda = ${n(lam, 2)}$）による準位 $n = ${k}$ の 1 次のずれを求めてください。`],
        a: { type: 'num', v: e, rel: 0.003 },
        hint: ['First order is the expectation value of the perturbation in the unperturbed state.', '1 次の補正は、摂動のない状態での摂動の期待値です。'],
        sol: [[`$\\langle ${k}|x^4|${k}\\rangle = \\tfrac34(${2 * k * k + 2 * k + 1}) = ${n(e1x4(k), 4)}$.`, `$\\langle ${k}|x^4|${k}\\rangle = \\tfrac34(${2 * k * k + 2 * k + 1}) = ${n(e1x4(k), 4)}$ です。`], [`$\\Delta E = ${n(lam, 2)} \\times ${n(e1x4(k), 4)} = ${n(e, 4)}$; it grows like $n^2$, so high levels feel the quartic wall most.`, `$\\Delta E = ${n(lam, 2)} \\times ${n(e1x4(k), 4)} = ${n(e, 4)}$ です。$n^2$ のように増えるので、高い準位ほど 4 次の壁を強く感じます。`]],
        set: { mode: 0, lam, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.int(0, 4);
      if (form === 0) {
        const lam = r.step(0.05, 1, 0.05), e = k + 0.5 - (lam * lam) / 2;
        return {
          q: [`${UNITS[0]} A constant force adds $V = \\lambda x$ with $\\lambda = ${n(lam, 2)}$. Using second-order perturbation theory, what is the energy of level $n = ${k}$?`, `${UNITS[1]} 一定の力が $V = \\lambda x$（$\\lambda = ${n(lam, 2)}$）を加えます。2 次の摂動論で、準位 $n = ${k}$ のエネルギーを求めてください。`],
          a: { type: 'num', v: e, rel: 0.002 },
          hint: ['$E^{(2)} = \\sum_{m\\ne n}|V_{mn}|^2/(E_n - E_m)$; only $m = n \\pm 1$ contribute.', '$E^{(2)} = \\sum_{m\\ne n}|V_{mn}|^2/(E_n - E_m)$ で、寄与するのは $m = n \\pm 1$ だけです。'],
          sol: [[k === 0 ? `Only $m = 1$ contributes: $|\\langle 1|x|0\\rangle|^2 = \\tfrac12$ over $E_0 - E_1 = -1$.` : `$|\\langle ${k + 1}|x|${k}\\rangle|^2 = ${n((k + 1) / 2, 2)}$ over $-1$, plus $|\\langle ${k - 1}|x|${k}\\rangle|^2 = ${n(k / 2, 2)}$ over $+1$.`, k === 0 ? `寄与するのは $m = 1$ だけで、$|\\langle 1|x|0\\rangle|^2 = \\tfrac12$ を $E_0 - E_1 = -1$ で割ります。` : `$|\\langle ${k + 1}|x|${k}\\rangle|^2 = ${n((k + 1) / 2, 2)}$ を $-1$ で割ったものと、$|\\langle ${k - 1}|x|${k}\\rangle|^2 = ${n(k / 2, 2)}$ を $+1$ で割ったものの和です。`], [`$E^{(2)} = -\\tfrac12$ for every level, so $E = ${k} + 0.5 - ${n((lam * lam) / 2, 4)} = ${n(e, 4)}$. This is exact: completing the square shifts the parabola down by $\\lambda^2/2$.`, `どの準位でも $E^{(2)} = -\\tfrac12$ なので、$E = ${k} + 0.5 - ${n((lam * lam) / 2, 4)} = ${n(e, 4)}$ です。平方完成すると放物線が $\\lambda^2/2$ だけ下がるので、これは厳密な値です。`]],
          set: { mode: 2, lam, n: k },
        };
      }
      if (form === 1) {
        const lam = r.step(0.01, 0.1, 0.01), j = r.int(0, 2), e = j + 0.5 + lam * e1x4(j) + lam * lam * e2x4(j);
        return {
          q: [`${UNITS[0]} For $V = \\lambda x^4$ the coefficients are $E^{(1)}_n = \\tfrac34(2n^2 + 2n + 1)$ and $E^{(2)}_n = -\\tfrac18(34n^3 + 51n^2 + 59n + 21)$. What is level $n = ${j}$ to second order at $\\lambda = ${n(lam, 2)}$? Four decimals.`, `${UNITS[1]} $V = \\lambda x^4$ の係数は $E^{(1)}_n = \\tfrac34(2n^2 + 2n + 1)$、$E^{(2)}_n = -\\tfrac18(34n^3 + 51n^2 + 59n + 21)$ です。$\\lambda = ${n(lam, 2)}$ での準位 $n = ${j}$ を 2 次まで求め、小数第 4 位まで答えてください。`],
          a: { type: 'num', v: e, tol: 6e-5 },
          hint: ['$E_n \\approx n + \\tfrac12 + \\lambda E^{(1)}_n + \\lambda^2E^{(2)}_n$.', '$E_n \\approx n + \\tfrac12 + \\lambda E^{(1)}_n + \\lambda^2E^{(2)}_n$ です。'],
          sol: [[`$E^{(1)}_${j} = ${n(e1x4(j), 4)}$ and $E^{(2)}_${j} = ${n(e2x4(j), 4)}$.`, `$E^{(1)}_${j} = ${n(e1x4(j), 4)}$、$E^{(2)}_${j} = ${n(e2x4(j), 4)}$ です。`], [`$${j + 0.5} + ${n(lam * e1x4(j), 5)} - ${n(-lam * lam * e2x4(j), 5)} = ${n(e, 4)}$. Second order always lowers the ground state, because every other level lies above it.`, `$${j + 0.5} + ${n(lam * e1x4(j), 5)} - ${n(-lam * lam * e2x4(j), 5)} = ${n(e, 4)}$ です。ほかの準位はすべて上にあるので、2 次の補正は基底状態を必ず下げます。`]],
          set: { mode: 0, lam, n: j },
        };
      }
      const lam = r.step(0.02, 0.2, 0.02), c = (-lam * Math.sqrt((k + 1) * (k + 2))) / 4;
      return {
        q: [`${UNITS[0]} Under $V = \\lambda x^2$ with $\\lambda = ${n(lam, 2)}$, the state $|${k}\\rangle$ acquires a small admixture of $|${k + 2}\\rangle$. What is its first-order amplitude $c_{${k + 2}}$? Four decimals.`, `${UNITS[1]} $V = \\lambda x^2$（$\\lambda = ${n(lam, 2)}$）のもとで、状態 $|${k}\\rangle$ に $|${k + 2}\\rangle$ が少し混ざります。1 次の振幅 $c_{${k + 2}}$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v: c, tol: 6e-5 },
        hint: ['$c_m = \\lambda\\langle m|V|n\\rangle/(E_n - E_m)$, and $\\langle n+2|x^2|n\\rangle = \\tfrac12\\sqrt{(n+1)(n+2)}$.', '$c_m = \\lambda\\langle m|V|n\\rangle/(E_n - E_m)$、$\\langle n+2|x^2|n\\rangle = \\tfrac12\\sqrt{(n+1)(n+2)}$ です。'],
        sol: [[`$\\langle ${k + 2}|x^2|${k}\\rangle = \\tfrac12\\sqrt{${(k + 1) * (k + 2)}} = ${n(Math.sqrt((k + 1) * (k + 2)) / 2, 4)}$ and $E_${k} - E_${k + 2} = -2$.`, `$\\langle ${k + 2}|x^2|${k}\\rangle = \\tfrac12\\sqrt{${(k + 1) * (k + 2)}} = ${n(Math.sqrt((k + 1) * (k + 2)) / 2, 4)}$、$E_${k} - E_${k + 2} = -2$ です。`], [`$c_{${k + 2}} = ${n(lam, 2)} \\times ${n(Math.sqrt((k + 1) * (k + 2)) / 2, 4)}/(-2) = ${n(c, 4)}$: negative, so the wavefunction is squeezed, as a stiffer spring should do.`, `$c_{${k + 2}} = ${n(lam, 2)} \\times ${n(Math.sqrt((k + 1) * (k + 2)) / 2, 4)}/(-2) = ${n(c, 4)}$ です。負なので波動関数は細く絞られ、硬いばねにふさわしい形になります。`]],
        set: { mode: 1, lam, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 3), k = r.int(0, 4);
      if (form === 0) {
        return {
          q: [`${UNITS[0]} Find the exact energy of level $n = ${k}$ under $V = \\lambda x^2$, as a function of $\\lambda$ (write it as $l$).`, `${UNITS[1]} $V = \\lambda x^2$ のもとでの準位 $n = ${k}$ の厳密なエネルギーを、$\\lambda$（$l$ と書きます）の関数で求めてください。`],
          a: { type: 'expr', v: `(${k} + 1/2)*sqrt(1 + 2*l)`, vars: ['l'], dom: { l: [0.05, 1] }, lhs: [`$E_${k} =$`, `$E_${k} =$`] },
          hint: ['$\\tfrac12x^2 + \\lambda x^2 = \\tfrac12\\omega\'^2x^2$ is again an oscillator.', '$\\tfrac12x^2 + \\lambda x^2 = \\tfrac12\\omega\'^2x^2$ はやはり振動子です。'],
          sol: [[`$\\omega\'^2 = 1 + 2\\lambda$, so $\\omega\' = \\sqrt{1 + 2\\lambda}$.`, `$\\omega\'^2 = 1 + 2\\lambda$ なので $\\omega\' = \\sqrt{1 + 2\\lambda}$ です。`], [`$E_${k} = (${k} + \\tfrac12)\\sqrt{1 + 2\\lambda}$; expanding gives $(${k} + \\tfrac12)(1 + \\lambda - \\tfrac12\\lambda^2 + \\cdots)$, matching first and second order, and the series converges only for $|\\lambda| < \\tfrac12$.`, `$E_${k} = (${k} + \\tfrac12)\\sqrt{1 + 2\\lambda}$ です。展開すると $(${k} + \\tfrac12)(1 + \\lambda - \\tfrac12\\lambda^2 + \\cdots)$ となって 1 次と 2 次に一致し、級数は $|\\lambda| < \\tfrac12$ でしか収束しません。`]],
          set: { mode: 1, n: k },
        };
      }
      if (form === 1) {
        return {
          q: [`${UNITS[0]} Sum over $m = n \\pm 2$ to find the second-order coefficient $E^{(2)}_n$ for $V = \\lambda x^2$ as a function of $n$.`, `${UNITS[1]} $m = n \\pm 2$ について和をとり、$V = \\lambda x^2$ に対する 2 次の係数 $E^{(2)}_n$ を $n$ の関数として求めてください。`],
          a: { type: 'expr', v: '-(n + 1/2)/2', vars: ['n'], dom: { n: [0.5, 4] }, lhs: ['$E^{(2)}_n =$', '$E^{(2)}_n =$'] },
          hint: ['$\\langle n+2|x^2|n\\rangle = \\tfrac12\\sqrt{(n+1)(n+2)}$ and $\\langle n-2|x^2|n\\rangle = \\tfrac12\\sqrt{n(n-1)}$; the energy denominators are $\\mp2$.', '$\\langle n+2|x^2|n\\rangle = \\tfrac12\\sqrt{(n+1)(n+2)}$、$\\langle n-2|x^2|n\\rangle = \\tfrac12\\sqrt{n(n-1)}$ で、エネルギーの分母は $\\mp2$ です。'],
          sol: [['$E^{(2)}_n = \\dfrac{(n+1)(n+2)/4}{-2} + \\dfrac{n(n-1)/4}{2} = \\dfrac{-(n+1)(n+2) + n(n-1)}{8}$.', '$E^{(2)}_n = \\dfrac{(n+1)(n+2)/4}{-2} + \\dfrac{n(n-1)/4}{2} = \\dfrac{-(n+1)(n+2) + n(n-1)}{8}$ です。'], ['The numerator is $-4n - 2$, so $E^{(2)}_n = -\\tfrac12(n + \\tfrac12)$, exactly the $\\lambda^2$ term of $(n + \\tfrac12)\\sqrt{1 + 2\\lambda}$.', '分子は $-4n - 2$ なので $E^{(2)}_n = -\\tfrac12(n + \\tfrac12)$ となり、$(n + \\tfrac12)\\sqrt{1 + 2\\lambda}$ の $\\lambda^2$ の項とちょうど一致します。']],
          set: { mode: 1, n: k },
        };
      }
      if (form === 2) {
        const ls = e1x4(k) / -e2x4(k);
        return {
          q: [`${UNITS[0]} For $V = \\lambda x^4$, at what $\\lambda$ does the second-order term $\\lambda^2E^{(2)}_n$ become as large in size as the first-order term $\\lambda E^{(1)}_n$, for $n = ${k}$? (Use $E^{(1)}_n = \\tfrac34(2n^2 + 2n + 1)$, $E^{(2)}_n = -\\tfrac18(34n^3 + 51n^2 + 59n + 21)$.) Three significant figures.`, `${UNITS[1]} $V = \\lambda x^4$ で $n = ${k}$ のとき、2 次の項 $\\lambda^2E^{(2)}_n$ の大きさが 1 次の項 $\\lambda E^{(1)}_n$ と等しくなる $\\lambda$ はいくらですか。（$E^{(1)}_n = \\tfrac34(2n^2 + 2n + 1)$、$E^{(2)}_n = -\\tfrac18(34n^3 + 51n^2 + 59n + 21)$ を使ってください。）有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: ls, rel: 0.005 },
          hint: ['Set $\\lambda|E^{(2)}_n| = E^{(1)}_n$.', '$\\lambda|E^{(2)}_n| = E^{(1)}_n$ とおきます。'],
          sol: [[`$E^{(1)}_${k} = ${n(e1x4(k), 4)}$, $|E^{(2)}_${k}| = ${n(-e2x4(k), 4)}$.`, `$E^{(1)}_${k} = ${n(e1x4(k), 4)}$、$|E^{(2)}_${k}| = ${n(-e2x4(k), 4)}$ です。`], [`$\\lambda = ${sig(ls, 3)}$. Beyond roughly this point adding the second-order term makes things worse, and the scale shrinks like $1/n$: high levels need a much weaker perturbation.`, `$\\lambda = ${sig(ls, 3)}$ です。だいたいこれを越えると 2 次の項を足すとかえって悪くなり、この目安は $1/n$ のように小さくなります。高い準位ほど、ずっと弱い摂動でないと使えません。`]],
          set: { mode: 0, n: k, lam: snap(ls, 0.01, 0, 1) },
        };
      }
      return {
        q: [`Which of these perturbations of the oscillator gives a perturbation series in $\\lambda$ for the ground state that diverges for every $\\lambda \\ne 0$?`, `振動子に加える次の摂動のうち、基底状態のエネルギーの $\\lambda$ についての摂動級数が、$\\lambda \\ne 0$ のすべてで発散するものはどれですか。`],
        a: { type: 'choice', opts: [[NAMES[0][0], NAMES[0][1]], [NAMES[1][0], NAMES[1][1]], [NAMES[2][0], NAMES[2][1]], ['None of them', 'どれでもない']], v: 0, fixed: true },
        hint: ['Ask what happens to the potential when $\\lambda$ is made slightly negative.', '$\\lambda$ をわずかに負にするとポテンシャルがどうなるかを考えてください。'],
        sol: [['$\\lambda x$ gives $\\tfrac12 - \\tfrac12\\lambda^2$ exactly, a polynomial; $\\lambda x^2$ gives $\\tfrac12\\sqrt{1 + 2\\lambda}$, convergent for $|\\lambda| < \\tfrac12$.', '$\\lambda x$ では厳密に $\\tfrac12 - \\tfrac12\\lambda^2$ という多項式です。$\\lambda x^2$ では $\\tfrac12\\sqrt{1 + 2\\lambda}$ で、$|\\lambda| < \\tfrac12$ で収束します。'], ['For $\\lambda x^4$ any $\\lambda < 0$ makes the potential fall to $-\\infty$, so no analytic function can describe both signs; the coefficients $\\tfrac34, -\\tfrac{21}{8}, \\tfrac{333}{16}, \\dots$ grow like a factorial and the radius of convergence is zero.', '$\\lambda x^4$ では、$\\lambda < 0$ ならどんなに小さくてもポテンシャルが $-\\infty$ に落ちるので、両方の符号を一つの解析関数で表せません。係数 $\\tfrac34, -\\tfrac{21}{8}, \\tfrac{333}{16}, \\dots$ は階乗のように増え、収束半径は 0 です。']],
        set: { mode: 0, n: 0 },
      };
    },
  ];
})();
