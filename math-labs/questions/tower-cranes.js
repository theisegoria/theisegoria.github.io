'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, TAU = 2 * PI, G = 9.81, MH = 0.85, MR = 177, RHO = 1.25;
  const rated = (r) => Math.max(0, Math.min(8, MR / r - MH));

  /* ---------------- crane-load-chart ---------------- */
  Q['crane-load-chart'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.step(0.5, 8, 0.1), rr = r.step(5, 50, 0.5), M = (m + MH) * rr;
        return {
          q: [`A crane's trolley and hook block weigh $0.85$ t together. What moment about the mast do they and a $${n(m, 1)}$ t load make at a radius of $${n(rr, 1)}$ m? In t m.`, `クレーンのトロリーとフックブロックは合わせて $0.85$ t です。それらと $${n(m, 1)}$ t の荷が、作業半径 $${n(rr, 1)}$ m でマストのまわりにつくるモーメントはいくらですか。t m で答えてください。`],
          a: { type: 'num', v: M, rel: 0.005, unit: ['t m', 't m'] },
          hint: ['Moment is mass times horizontal distance from the mast.', 'モーメントは、質量とマストからの水平距離の積です。'],
          sol: [[`$(m + m_h)\\,r = (${n(m, 1)} + 0.85) \\times ${n(rr, 1)}$.`, `$(m + m_h)\\,r = (${n(m, 1)} + 0.85) \\times ${n(rr, 1)}$ です。`], [`$${n(M, 2)}$ t m, or $${n(M * G, 0)}$ kN m: ${M > MR ? 'more than the 177 t m the chart allows' : 'within the 177 t m the chart allows'}.`, `$${n(M, 2)}$ t m、つまり $${n(M * G, 0)}$ kN m で、定格の 177 t m ${M > MR ? 'を超えています' : 'の範囲内です'}。`]],
          set: { r: rr, m },
        };
      }
      const rr = r.step(5, 60, 0.5), mr = rated(rr);
      return {
        q: [`The load chart is $m_{\\max} = \\min(8,\\ 177/r - 0.85)$ t. What is the rated load at $${n(rr, 1)}$ m? In tonnes, two decimals.`, `定格荷重表は $m_{\\max} = \\min(8,\\ 177/r - 0.85)$ t です。$${n(rr, 1)}$ m での定格荷重はいくらですか。t で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: mr, tol: 0.006, unit: ['t', 't'] },
        hint: ['Evaluate the moment curve, then apply the 8 t cap.', 'モーメントの曲線を計算し、8 t の上限を当てはめます。'],
        sol: [[`$177/${n(rr, 1)} - 0.85 = ${n(MR / rr - MH, 3)}$ t.`, `$177/${n(rr, 1)} - 0.85 = ${n(MR / rr - MH, 3)}$ t です。`], [MR / rr - MH > 8 ? 'That is more than 8 t, so the hoist limit governs: 8 t.' : `That is under 8 t, so the moment governs: $${n(mr, 2)}$ t.`, MR / rr - MH > 8 ? 'これは 8 t より大きいので、巻上げの限度で決まり、8 t です。' : `これは 8 t より小さいので、モーメントで決まり、$${n(mr, 2)}$ t です。`]],
        set: { r: rr, m: Math.round(mr * 10) / 10 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const rr = r.step(5, 55, 0.5), m = Math.round(r.real(0, rated(rr), 1) * 10) / 10, cw = r.step(18, 28, 0.5), net = (m + MH) * rr + 243 - 42 - cw * 12.5;
        return {
          q: [`The jib makes $243$ t m forward and the counter-jib $42$ t m back; the counterweight of $${n(cw, 1)}$ t acts $12.5$ m behind the mast. With $${n(m, 1)}$ t at $${n(rr, 1)}$ m (plus $0.85$ t of trolley and hook block), what is the net moment on the mast? In kN m, positive towards the jib.`, `ジブは前向きに $243$ t m、カウンタージブは後ろ向きに $42$ t m のモーメントをつくり、$${n(cw, 1)}$ t のカウンターウェイトはマストの $12.5$ m 後ろにあります。$${n(rr, 1)}$ m に $${n(m, 1)}$ t（とトロリーとフックブロックの $0.85$ t）があるとき、マストにかかる正味のモーメントはいくらですか。ジブ向きを正として kN m で答えてください。`],
          a: { type: 'num', v: net * G, tol: Math.max(1, Math.abs(net * G) * 0.005), unit: ['kN m', 'kN m'] },
          hint: ['Add forward moments, subtract backward ones, then multiply by $g$.', '前向きのモーメントを足し、後ろ向きを引いてから、$g$ を掛けます。'],
          sol: [[`Forward: $${n((m + MH) * rr, 2)} + 243$; back: $42 + ${n(cw * 12.5, 2)}$ t m.`, `前向き：$${n((m + MH) * rr, 2)} + 243$、後ろ向き：$42 + ${n(cw * 12.5, 2)}$ t m です。`], [`Net $${n(net, 2)}$ t m $\\times 9.81 = ${n(net * G, 0)}$ kN m, ${net >= 0 ? 'leaning the mast towards the jib' : 'leaning it back towards the counterweight'}.`, `正味 $${n(net, 2)}$ t m $\\times 9.81 = ${n(net * G, 0)}$ kN m で、マストを${net >= 0 ? 'ジブ側' : 'カウンターウェイト側'}へ傾けます。`]],
          set: { r: rr, m, cw },
        };
      }
      const m = r.step(2.2, 8, 0.1), rmax = MR / (m + MH);
      return {
        q: [`With a rated moment of $177$ t m (load plus $0.85$ t of trolley and hook block), how far out can the trolley take $${n(m, 1)}$ t? In meters.`, `定格モーメントが $177$ t m（荷とトロリー、フックブロックの $0.85$ t を含む）のとき、トロリーは $${n(m, 1)}$ t をどこまで外に運べますか。m で答えてください。`],
        a: { type: 'num', v: Math.min(60, rmax), rel: 0.005, unit: ['m', 'm'] },
        hint: ['Solve $(m + 0.85)\\,r = 177$ for $r$.', '$(m + 0.85)\\,r = 177$ を $r$ について解きます。'],
        sol: [[`$r = 177/(${n(m, 1)} + 0.85) = ${n(rmax, 2)}$ m.`, `$r = 177/(${n(m, 1)} + 0.85) = ${n(rmax, 2)}$ m です。`], [rmax > 60 ? 'That is beyond the 60 m jib, so this load can go right to the tip.' : `Past $${n(rmax, 1)}$ m the moment limiter stops the trolley.`, rmax > 60 ? 'これは 60 m のジブより先なので、この荷は先端まで運べます。' : `$${n(rmax, 1)}$ m を超えると、モーメントリミッターがトロリーを止めます。`]],
        set: { m, r: Math.min(60, Math.floor(rmax * 2) / 2) },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Mj = r.step(180, 320, 5), Mcj = r.step(30, 60, 2), Mr = r.step(120, 220, 5), mh = r.pick([0.6, 0.75, 0.85, 1.0]), rmin = r.pick([2.5, 3]), xcw = r.step(10, 15, 0.5);
        const cw = (Mj - Mcj + (Mr + mh * rmin) / 2) / xcw;
        return {
          q: [`A crane's jib makes $${Mj}$ t m, its counter-jib $${Mcj}$ t m the other way, its rated moment is $${Mr}$ t m and the trolley with hook block ($${n(mh, 2)}$ t) parks at $${n(rmin, 1)}$ m. What counterweight $${n(xcw, 1)}$ m behind the mast makes the full-chart and empty-hook mast moments equal and opposite? In tonnes.`, `あるクレーンのジブは $${Mj}$ t m、カウンタージブは逆向きに $${Mcj}$ t m のモーメントをつくり、定格モーメントは $${Mr}$ t m、トロリーとフックブロック（$${n(mh, 2)}$ t）は $${n(rmin, 1)}$ m に止まります。満載の表と空のフックでのマストのモーメントを、大きさが等しく向きが逆になるようにするには、マストの $${n(xcw, 1)}$ m 後ろにどれだけのカウンターウェイトが必要ですか。t で答えてください。`],
          a: { type: 'num', v: cw, rel: 0.005, unit: ['t', 't'] },
          hint: ['Set $M_r + J - B = -(m_h r_{\\min} + J - B)$, where $J$ is the jib moment and $B$ everything behind.', '$J$ をジブのモーメント、$B$ を後方のすべてとして、$M_r + J - B = -(m_h r_{\\min} + J - B)$ とおきます。'],
          sol: [[`$B = J + \\tfrac12(M_r + m_h r_{\\min}) = ${Mj} + \\tfrac12(${Mr} + ${n(mh * rmin, 3)}) = ${n(Mj + (Mr + mh * rmin) / 2, 2)}$ t m.`, `$B = J + \\tfrac12(M_r + m_h r_{\\min}) = ${Mj} + \\tfrac12(${Mr} + ${n(mh * rmin, 3)}) = ${n(Mj + (Mr + mh * rmin) / 2, 2)}$ t m です。`], [`The counterweight supplies $B - ${Mcj}$, so $m_{cw} = ${n(Mj + (Mr + mh * rmin) / 2 - Mcj, 2)}/${n(xcw, 1)} = ${n(cw, 2)}$ t, and the mast then sees $\\pm ${n((Mr - mh * rmin) / 2, 1)}$ t m.`, `カウンターウェイトが $B - ${Mcj}$ を受け持つので、$m_{cw} = ${n(Mj + (Mr + mh * rmin) / 2 - Mcj, 2)}/${n(xcw, 1)} = ${n(cw, 2)}$ t で、マストは $\\pm ${n((Mr - mh * rmin) / 2, 1)}$ t m を受けます。`]],
        };
      }
      const Mr = r.step(120, 220, 1), mh = r.pick([0.6, 0.75, 0.85, 1.0]), mmax = r.pick([5, 6, 8, 10]), r0 = Mr / (mmax + mh);
      return {
        q: [`A crane's rated moment is $${Mr}$ t m including its $${n(mh, 2)}$ t trolley and hook block. Write the rated load in tonnes as a function of the radius $r$ in meters, beyond the radius where the $${mmax}$ t hoist limit stops applying.`, `あるクレーンの定格モーメントは、$${n(mh, 2)}$ t のトロリーとフックブロックを含めて $${Mr}$ t m です。$${mmax}$ t の巻上げの限度がはたらかなくなる半径より外側で、定格荷重（t）を半径 $r$（m）の関数として書いてください。`],
        a: { type: 'expr', v: `${Mr}/r-${mh}`, vars: ['r'], dom: { r: [Math.ceil(r0) + 1, 60] }, lhs: ['$m_{\\max}(r) =$', '$m_{\\max}(r) =$'] },
        hint: ['The load plus trolley and hook block, times $r$, equals the rated moment.', '荷とトロリーとフックブロックの和に $r$ を掛けると、定格モーメントになります。'],
        sol: [[`$(m_{\\max} + ${n(mh, 2)})\\,r = ${Mr}$.`, `$(m_{\\max} + ${n(mh, 2)})\\,r = ${Mr}$ です。`], [`$m_{\\max}(r) = ${Mr}/r - ${n(mh, 2)}$, a hyperbola; it meets the $${mmax}$ t cap at $r = ${Mr}/${n(mmax + mh, 2)} = ${n(r0, 1)}$ m.`, `$m_{\\max}(r) = ${Mr}/r - ${n(mh, 2)}$ で、双曲線です。$r = ${Mr}/${n(mmax + mh, 2)} = ${n(r0, 1)}$ m で $${mmax}$ t の上限と交わります。`]],
      };
    },
  ];

  /* ---------------- crane-hook-swing ---------------- */
  Q['crane-hook-swing'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const l = r.int(5, 60), Tp = TAU * Math.sqrt(l / G);
        return {
          q: [`A load hangs on $${l}$ m of rope below the trolley. What is its swing period? In seconds.`, `荷がトロリーの下に $${l}$ m のロープで吊られています。揺れの周期は何秒ですか。`],
          a: { type: 'num', v: Tp, rel: 0.005, unit: ['s', 's'] },
          hint: ['$T = 2\\pi\\sqrt{\\ell/g}$.', '$T = 2\\pi\\sqrt{\\ell/g}$ です。'],
          sol: [[`$T = 2\\pi\\sqrt{${l}/9.81}$.`, `$T = 2\\pi\\sqrt{${l}/9.81}$ です。`], [`$T = ${n(Tp, 2)}$ s, whatever the load weighs.`, `$T = ${n(Tp, 2)}$ s で、荷の重さにはよりません。`]],
          set: { L: l },
        };
      }
      const Tp = r.step(5, 15, 0.1), l = G * (Tp / TAU) ** 2;
      return {
        q: [`An operator times the hook's swing at $${n(Tp, 1)}$ s per cycle. How long is the rope? In meters.`, `オペレーターがフックの揺れを計ると、1 周期 $${n(Tp, 1)}$ s でした。ロープの長さは何 m ですか。`],
        a: { type: 'num', v: l, rel: 0.005, unit: ['m', 'm'] },
        hint: ['Invert $T = 2\\pi\\sqrt{\\ell/g}$.', '$T = 2\\pi\\sqrt{\\ell/g}$ を $\\ell$ について解きます。'],
        sol: [[`$\\ell = g\\,(T/2\\pi)^2 = 9.81 \\times (${n(Tp, 1)}/6.2832)^2$.`, `$\\ell = g\\,(T/2\\pi)^2 = 9.81 \\times (${n(Tp, 1)}/6.2832)^2$ です。`], [`$\\ell = ${n(l, 2)}$ m: a crane's control system can read the rope length from the hoist drum instead.`, `$\\ell = ${n(l, 2)}$ m です。クレーンの制御装置は、代わりに巻上げドラムからロープの長さを読み取れます。`]],
        set: l >= 5 && l <= 60 ? { L: Math.round(l) } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const l = r.int(8, 60), v = r.step(0.4, 1.5, 0.05), ta = r.step(1, 8, 0.5), w = Math.sqrt(G / l), th = ((2 * v) / (G * ta)) * Math.abs(Math.sin((w * ta) / 2));
        return {
          q: [`The trolley ramps from rest to $${n(v, 2)}$ m/s in $${n(ta, 1)}$ s with $${l}$ m of rope. How far does the hook then swing either side of the trolley, $\\ell\\theta$? In meters, two decimals.`, `ロープ $${l}$ m で、トロリーが静止から $${n(ta, 1)}$ s かけて $${n(v, 2)}$ m/s まで加速します。その後フックはトロリーの両側にどれだけ揺れますか（$\\ell\\theta$）。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: l * th, tol: 0.006, unit: ['m', 'm'] },
          hint: ['$\\theta = (2v/gt_a)\\,|\\sin(\\omega t_a/2)|$ with $\\omega = \\sqrt{g/\\ell}$.', '$\\omega = \\sqrt{g/\\ell}$ として $\\theta = (2v/gt_a)\\,|\\sin(\\omega t_a/2)|$ です。'],
          sol: [[`$\\omega = \\sqrt{9.81/${l}} = ${n(w, 4)}$ rad/s, so $\\omega t_a/2 = ${n((w * ta) / 2, 4)}$.`, `$\\omega = \\sqrt{9.81/${l}} = ${n(w, 4)}$ rad/s なので、$\\omega t_a/2 = ${n((w * ta) / 2, 4)}$ です。`], [`$\\theta = ${n((2 * v) / (G * ta), 4)} \\times ${n(Math.abs(Math.sin((w * ta) / 2)), 4)} = ${n(th, 4)}$ rad, so $\\ell\\theta = ${n(l * th, 2)}$ m.`, `$\\theta = ${n((2 * v) / (G * ta), 4)} \\times ${n(Math.abs(Math.sin((w * ta) / 2)), 4)} = ${n(th, 4)}$ rad なので、$\\ell\\theta = ${n(l * th, 2)}$ m です。`]],
          set: { L: l, v, ta, zv: 0 },
        };
      }
      const l = r.int(5, 60), Tp = TAU * Math.sqrt(l / G);
      return {
        q: [`A zero-vibration shaper splits each speed change into two halves. How long after the first half must the second come, with $${l}$ m of rope? In seconds.`, `ゼロ振動整形は、速度の変化をそれぞれ 2 つの半分に分けます。ロープが $${l}$ m のとき、後半は前半の何秒後に来なければなりませんか。`],
        a: { type: 'num', v: Tp / 2, rel: 0.005, unit: ['s', 's'] },
        hint: ['The second swing must be exactly out of phase with the first.', '2 つ目の揺れが、1 つ目とちょうど逆位相でなければなりません。'],
        sol: [[`$T = 2\\pi\\sqrt{${l}/9.81} = ${n(Tp, 3)}$ s.`, `$T = 2\\pi\\sqrt{${l}/9.81} = ${n(Tp, 3)}$ s です。`], [`Half a period: $${n(Tp / 2, 2)}$ s. Each half starts a swing of half the size, and half a cycle apart they cancel.`, `半周期の $${n(Tp / 2, 2)}$ s です。それぞれの半分が半分の大きさの揺れを始め、半周期ずれているので打ち消し合います。`]],
        set: { L: l, zv: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const l = r.int(5, 60), k = r.pick([1, 2]), ta = k * TAU * Math.sqrt(l / G);
        return {
          q: [`Without input shaping, how long must an acceleration ramp last to leave no swing at all with $${l}$ m of rope, if it must be ${k === 1 ? 'as short as possible' : 'the second-shortest such ramp'}? In seconds.`, `入力整形なしで、ロープ $${l}$ m のとき揺れをまったく残さない加速は、${k === 1 ? 'できるだけ短くするには' : '2 番目に短いものにするには'}何秒続けなければなりませんか。`],
          a: { type: 'num', v: ta, rel: 0.005, unit: ['s', 's'] },
          hint: ['The residual $|\\sin(\\omega t_a/2)|$ vanishes when $\\omega t_a/2$ is a multiple of $\\pi$.', '残留揺れの $|\\sin(\\omega t_a/2)|$ は、$\\omega t_a/2$ が $\\pi$ の倍数のとき 0 になります。'],
          sol: [[`$\\omega t_a = ${2 * k}\\pi$, so $t_a = ${k}T$ with $T = ${n(ta / k, 3)}$ s.`, `$\\omega t_a = ${2 * k}\\pi$ なので、$T = ${n(ta / k, 3)}$ s として $t_a = ${k}T$ です。`], [`$t_a = ${n(ta, 2)}$ s, compared with the shaper's extra $${n(ta / k / 2, 2)}$ s: that is why shaping wins.`, `$t_a = ${n(ta, 2)}$ s です。整形で余分にかかる $${n(ta / k / 2, 2)}$ s と比べると、整形が有利な理由がわかります。`]],
          set: ta <= 8 ? { L: l, ta: Math.round(ta * 10) / 10, zv: 0 } : { L: l, zv: 0 },
        };
      }
      const l = r.int(8, 50), a = r.step(0.1, 0.5, 0.05), w = Math.sqrt(G / l);
      return {
        q: [`From rest, the trolley accelerates steadily at $${n(a, 2)}$ m/s² with $${l}$ m of rope. Write the rope angle $\\theta$ (radians, positive in the direction of travel) as a function of time $t$ in seconds during the ramp.`, `静止から、ロープ $${l}$ m でトロリーが一定の加速度 $${n(a, 2)}$ m/s² で加速します。加速中のロープの角度 $\\theta$（ラジアン、進行方向を正）を時間 $t$（s）の関数として書いてください。`],
        a: { type: 'expr', v: `-(${a}/9.81)*(1-cos(${n(w, 6)}*t))`, vars: ['t'], dom: { t: [0.3, 8] }, lhs: ['$\\theta(t) =$', '$\\theta(t) =$'] },
        hint: ['Solve $\\ddot\\theta + \\omega^2\\theta = -a/\\ell$ with $\\theta(0) = \\dot\\theta(0) = 0$.', '$\\theta(0) = \\dot\\theta(0) = 0$ で $\\ddot\\theta + \\omega^2\\theta = -a/\\ell$ を解きます。'],
        sol: [[`The particular solution is $-a/(\\ell\\omega^2) = -a/g = -${n(a / G, 5)}$, and $\\omega = ${n(w, 4)}$ rad/s.`, `特解は $-a/(\\ell\\omega^2) = -a/g = -${n(a / G, 5)}$ で、$\\omega = ${n(w, 4)}$ rad/s です。`], [`$\\theta(t) = -${n(a / G, 5)}\\,(1 - \\cos ${n(w, 4)}t)$: the load lags behind, swinging between upright and twice the tilt $a/g$ of a steady pull.`, `$\\theta(t) = -${n(a / G, 5)}\\,(1 - \\cos ${n(w, 4)}t)$ です。荷は後ろに遅れ、鉛直と、一定の加速での傾き $a/g$ の 2 倍の間を揺れます。`]],
        set: { L: l },
      };
    },
  ];

  /* ---------------- crane-mast ---------------- */
  Q['crane-mast'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const U = r.step(8, 45, 0.5), q = 0.5 * RHO * U * U;
        return {
          q: [`What is the wind pressure $q = \\tfrac12\\rho U^2$ at $${n(U, 1)}$ m/s, with $\\rho = 1.25$ kg/m³? In pascals.`, `$\\rho = 1.25$ kg/m³ として、風速 $${n(U, 1)}$ m/s での風圧 $q = \\tfrac12\\rho U^2$ はいくらですか。Pa で答えてください。`],
          a: { type: 'num', v: q, rel: 0.005, unit: ['Pa', 'Pa'] },
          hint: ['Square the speed, then halve and multiply by the density.', '速度を 2 乗し、半分にして密度を掛けます。'],
          sol: [[`$q = 0.5 \\times 1.25 \\times ${n(U, 1)}^2$.`, `$q = 0.5 \\times 1.25 \\times ${n(U, 1)}^2$ です。`], [`$q = ${n(q, 1)}$ Pa: doubling the wind quadruples it.`, `$q = ${n(q, 1)}$ Pa です。風速が 2 倍になると 4 倍になります。`]],
          set: { U },
        };
      }
      const W = r.step(400, 800, 10), Mk = r.step(200, 2000, 10), lee = W / 4 + Mk / 3.6;
      return {
        q: [`At one section a mast with chords $a = 1.8$ m apart carries $W = ${W}$ kN of weight and a moment of $${Mk}$ kN m. What does each leeward chord carry? In kN.`, `主柱の間隔 $a = 1.8$ m のマストのある断面が、重さ $W = ${W}$ kN とモーメント $${Mk}$ kN m を受けています。風下側の主柱はそれぞれいくら受けますか。kN で答えてください。`],
        a: { type: 'num', v: lee, rel: 0.005, unit: ['kN', 'kN'] },
        hint: ['$W/4 + M/2a$.', '$W/4 + M/2a$ です。'],
        sol: [[`$W/4 = ${n(W / 4, 1)}$ kN and $M/2a = ${Mk}/3.6 = ${n(Mk / 3.6, 1)}$ kN.`, `$W/4 = ${n(W / 4, 1)}$ kN、$M/2a = ${Mk}/3.6 = ${n(Mk / 3.6, 1)}$ kN です。`], [`$${n(lee, 1)}$ kN in compression; the windward chords carry $${n(W / 4 - Mk / 3.6, 1)}$ kN${W / 4 - Mk / 3.6 < 0 ? ', that is, tension' : ''}.`, `圧縮 $${n(lee, 1)}$ kN です。風上側の主柱は $${n(W / 4 - Mk / 3.6, 1)}$ kN を受けます${W / 4 - Mk / 3.6 < 0 ? '。つまり引張です' : ''}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const U = r.step(10, 40, 0.5), A = r.step(10, 60, 1), F = 0.5 * RHO * U * U * 1.6 * A / 1000;
        return {
          q: [`Wind at $${n(U, 1)}$ m/s blows on $${A}$ m² of solid lattice area with a force coefficient of $1.6$. What force does it exert? In kN.`, `$${n(U, 1)}$ m/s の風が、風力係数 $1.6$ のラチス構造の充実面積 $${A}$ m² に吹きつけます。風の力はいくらですか。kN で答えてください。`],
          a: { type: 'num', v: F, rel: 0.005, unit: ['kN', 'kN'] },
          hint: ['$F = qC_fA$ with $q = \\tfrac12\\rho U^2$ and $\\rho = 1.25$.', '$\\rho = 1.25$ として $q = \\tfrac12\\rho U^2$、$F = qC_fA$ です。'],
          sol: [[`$q = 0.625 \\times ${n(U, 1)}^2 = ${n(0.625 * U * U, 1)}$ Pa.`, `$q = 0.625 \\times ${n(U, 1)}^2 = ${n(0.625 * U * U, 1)}$ Pa です。`], [`$F = ${n(0.625 * U * U, 1)} \\times 1.6 \\times ${A} = ${n(F, 2)}$ kN.`, `$F = ${n(0.625 * U * U, 1)} \\times 1.6 \\times ${A} = ${n(F, 2)}$ kN です。`]],
          set: { U, mode: 0 },
        };
      }
      const F = r.step(5, 40, 0.5), H = r.int(25, 60), z = r.int(0, Math.floor(H / 2)), Mc = r.step(-800, 900, 10), Mw = F * (H + 2.5 - z), Mt = Mc + (Mc >= 0 ? 1 : -1) * Mw;
      return {
        q: [`Wind pushes the top of a crane with $${n(F, 1)}$ kN at height $${n(H + 2.5, 1)}$ m, in the same sense as the crane's own moment of $${Mc}$ kN m. Ignoring the wind on the mast, what is the bending moment at $z = ${z}$ m? In kN m (magnitude).`, `風がクレーンの頂部を、高さ $${n(H + 2.5, 1)}$ m で $${n(F, 1)}$ kN の力で、クレーン自身のモーメント $${Mc}$ kN m と同じ向きに押します。マストにかかる風を無視すると、$z = ${z}$ m での曲げモーメントはいくらですか。大きさを kN m で答えてください。`],
        a: { type: 'num', v: Math.abs(Mt), rel: 0.005, unit: ['kN m', 'kN m'] },
        hint: ['The wind adds force times lever arm $(z_{\\rm top} - z)$ to the crane moment.', '風は、力とてこの腕 $(z_{\\rm top} - z)$ の積をクレーンのモーメントに加えます。'],
        sol: [[`Wind moment: $${n(F, 1)} \\times (${n(H + 2.5, 1)} - ${z}) = ${n(Mw, 1)}$ kN m.`, `風のモーメント：$${n(F, 1)} \\times (${n(H + 2.5, 1)} - ${z}) = ${n(Mw, 1)}$ kN m です。`], [`$|M| = ${n(Math.abs(Mc), 0)} + ${n(Mw, 1)} = ${n(Math.abs(Mt), 1)}$ kN m: lower sections carry more.`, `$|M| = ${n(Math.abs(Mc), 0)} + ${n(Mw, 1)} = ${n(Math.abs(Mt), 1)}$ kN m で、下の断面ほど大きくなります。`]],
        set: { H, z, Mc, mode: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const W = r.step(500, 750, 10), Mc = r.step(300, 900, 10), k = r.step(1.5, 4, 0.1), Fa = r.step(900, 1400, 10), U = Math.sqrt(((Fa - W / 4) * 3.6 - Mc) / k);
        return {
          q: [`A mast base carries $W = ${W}$ kN and a crane moment of $${Mc}$ kN m; wind adds $${n(k, 1)}\\,U^2$ kN m with $U$ in m/s. The chords $1.8$ m apart may carry $${Fa}$ kN. At what wind speed does the most compressed chord reach that limit? In m/s.`, `マストの根元が $W = ${W}$ kN とクレーンのモーメント $${Mc}$ kN m を受け、風は $U$（m/s）として $${n(k, 1)}\\,U^2$ kN m を加えます。間隔 $1.8$ m の主柱は $${Fa}$ kN まで受けられます。最も圧縮される主柱がその限度に達する風速はいくらですか。m/s で答えてください。`],
          a: { type: 'num', v: U, rel: 0.005, unit: ['m/s', 'm/s'] },
          hint: ['Set $W/4 + (M_c + kU^2)/3.6$ equal to the limit and solve for $U$.', '$W/4 + (M_c + kU^2)/3.6$ を限度に等しいとおき、$U$ について解きます。'],
          sol: [[`$(M_c + kU^2) = (${Fa} - ${n(W / 4, 1)}) \\times 3.6 = ${n((Fa - W / 4) * 3.6, 1)}$ kN m.`, `$(M_c + kU^2) = (${Fa} - ${n(W / 4, 1)}) \\times 3.6 = ${n((Fa - W / 4) * 3.6, 1)}$ kN m です。`], [`$U = \\sqrt{(${n((Fa - W / 4) * 3.6, 1)} - ${Mc})/${n(k, 1)}} = ${n(U, 2)}$ m/s. Because the moment grows with $U^2$, a little more wind uses up the margin quickly.`, `$U = \\sqrt{(${n((Fa - W / 4) * 3.6, 1)} - ${Mc})/${n(k, 1)}} = ${n(U, 2)}$ m/s です。モーメントは $U^2$ で増えるので、少し風が強まるだけで余裕はすぐになくなります。`]],
        };
      }
      const w = r.step(0.3, 1.5, 0.1), H = r.int(25, 60);
      return {
        q: [`A uniform wind load of $${n(w, 1)}$ kN per meter acts on a mast $${H}$ m tall, with nothing at the top. Write the bending moment in kN m at height $z$ in meters.`, `高さ $${H}$ m のマストに、1 m あたり $${n(w, 1)}$ kN の一様な風荷重がかかり、頂部には何もありません。高さ $z$（m）での曲げモーメント（kN m）を書いてください。`],
        a: { type: 'expr', v: `${w}*(${H}-z)^2/2`, vars: ['z'], dom: { z: [0.5, H - 1] }, lhs: ['$M(z) =$', '$M(z) =$'] },
        hint: ['The load above $z$ is $w(H - z)$, acting at its midpoint.', '$z$ より上の荷重は $w(H - z)$ で、その中点にはたらきます。'],
        sol: [[`Force above $z$: $${n(w, 1)}(${H} - z)$ kN, lever arm $(${H} - z)/2$.`, `$z$ より上の力は $${n(w, 1)}(${H} - z)$ kN、てこの腕は $(${H} - z)/2$ です。`], [`$M(z) = ${n(w / 2, 2)}\\,(${H} - z)^2$ kN m, growing with the square of the depth, $${n((w * H * H) / 2, 0)}$ kN m at the base.`, `$M(z) = ${n(w / 2, 2)}\\,(${H} - z)^2$ kN m で、深さの 2 乗で増え、根元では $${n((w * H * H) / 2, 0)}$ kN m です。`]],
        set: { H },
      };
    },
  ];
})();
