'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, D = PI / 180, G = 9.81, MB = 0.02;
  const r2 = (x) => Math.round(x * 100) / 100, r1 = (x) => Math.round(x * 10) / 10;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  /* ---------------- lagr-bead-hoop: R (m), omega (rad/s), th0 (deg) ---------------- */
  // a radius and a spin rate above (up = true) or below the critical rate sqrt(g/R)
  const hoopCase = (r, up) => {
    const R = r.step(0.12, 0.45, 0.01), Oc = Math.sqrt(G / R);
    const omega = up ? r1(Math.min(20, Oc * r.real(1.25, 2.2, 2))) : r1(Oc * r.real(0.3, 0.8, 2));
    return { R, Oc, omega };
  };
  Q['lagr-bead-hoop'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.step(0.1, 0.5, 0.01), Oc = Math.sqrt(G / R);
        return {
          q: [`A bead slides on a vertical hoop of radius $R = ${R}$ m spun about its vertical diameter. Above what spin rate $\\Omega_c$ does the bottom stop being stable? Use $g = 9.81\\ \\mathrm{m/s^2}$. In rad/s.`, `半径 $R = ${R}$ m の鉛直な輪を鉛直な直径のまわりに回し、その上をビーズが滑ります。回転の速さ $\\Omega_c$ がいくらを超えると、底が安定でなくなりますか。$g = 9.81\\ \\mathrm{m/s^2}$ とし、rad/s で答えてください。`],
          a: { type: 'num', v: Oc, rel: 0.003, unit: ['rad/s', 'rad/s'] },
          hint: ['Compare the two terms of $U_{\\rm eff}$ near $\\theta = 0$: gravity $\\tfrac12 gR\\theta^2$ against the centrifugal $-\\tfrac12R^2\\Omega^2\\theta^2$.', '$\\theta = 0$ の近くで $U_{\\rm eff}$ の二つの項、重力の $\\tfrac12 gR\\theta^2$ と遠心力の $-\\tfrac12R^2\\Omega^2\\theta^2$ を比べます。'],
          sol: [[`Near the bottom $U_{\\rm eff} \\approx \\tfrac12R^2(g/R - \\Omega^2)\\theta^2$, which stops being a well when $\\Omega^2 = g/R$.`, `底の近くで $U_{\\rm eff} \\approx \\tfrac12R^2(g/R - \\Omega^2)\\theta^2$ で、$\\Omega^2 = g/R$ になると井戸でなくなります。`], [`$\\Omega_c = \\sqrt{9.81/${R}} = ${n(Oc, 4)}$ rad/s: a bigger hoop needs a slower spin to fling the bead out.`, `$\\Omega_c = \\sqrt{9.81/${R}} = ${n(Oc, 4)}$ rad/s です。大きな輪ほど、遅い回転でビーズが外へ振り出されます。`]],
          set: { R, omega: r1(Math.min(20, Oc)) },
        };
      }
      if (form === 1) {
        const { R, omega } = hoopCase(r, true), t = Math.acos(G / (R * omega * omega)) / D;
        return {
          q: [`The hoop has $R = ${R}$ m and spins at $\\Omega = ${omega}$ rad/s. At what angle $\\theta^*$ from the bottom can the bead ride round at rest relative to the hoop? In degrees.`, `輪は $R = ${R}$ m で、$\\Omega = ${omega}$ rad/s で回っています。ビーズが輪に対して静止したまま回り続けられる、底からの角度 $\\theta^*$ は何度ですか。`],
          a: { type: 'num', v: t, tol: 0.3, unit: ['°', '°'] },
          hint: ['Set $dU_{\\rm eff}/d\\theta = 0$ away from $\\theta = 0$.', '$\\theta = 0$ 以外で $dU_{\\rm eff}/d\\theta = 0$ とおきます。'],
          sol: [[`$dU_{\\rm eff}/d\\theta = R\\sin\\theta\\,(g - R\\Omega^2\\cos\\theta) = 0$ gives $\\cos\\theta^* = g/(R\\Omega^2) = 9.81/(${R}\\times${omega}^2) = ${n(G / (R * omega * omega), 4)}$.`, `$dU_{\\rm eff}/d\\theta = R\\sin\\theta\\,(g - R\\Omega^2\\cos\\theta) = 0$ より $\\cos\\theta^* = g/(R\\Omega^2) = 9.81/(${R}\\times${omega}^2) = ${n(G / (R * omega * omega), 4)}$ です。`], [`$\\theta^* = ${n(t, 2)}^\\circ$: there the hoop's push supplies exactly the centripetal force the bead's circle needs.`, `$\\theta^* = ${n(t, 2)}^\\circ$ です。そこでは輪の押す力が、ビーズの円運動に必要な向心力をちょうど与えます。`]],
          set: { R, omega, th0: Math.round(t) },
        };
      }
      const up = r.chance(0.5), { R, Oc, omega } = hoopCase(r, up);
      return {
        q: [`A hoop of radius $R = ${R}$ m spins at $\\Omega = ${omega}$ rad/s. Is the bottom of the hoop a stable resting place for the bead?`, `半径 $R = ${R}$ m の輪が $\\Omega = ${omega}$ rad/s で回っています。輪の底はビーズにとって安定な静止位置ですか。`],
        a: { type: 'choice', fixed: true, v: up ? 1 : 0, opts: [['Yes', 'はい'], ['No', 'いいえ']] },
        hint: ['Compare $\\Omega$ with $\\sqrt{g/R}$.', '$\\Omega$ と $\\sqrt{g/R}$ を比べます。'],
        sol: [[`$\\Omega_c = \\sqrt{9.81/${R}} = ${n(Oc, 3)}$ rad/s, and $\\Omega = ${omega}$ is ${up ? 'above' : 'below'} it.`, `$\\Omega_c = \\sqrt{9.81/${R}} = ${n(Oc, 3)}$ rad/s で、$\\Omega = ${omega}$ はそれより${up ? '大きい' : '小さい'}です。`], [up ? 'So $g/R - \\Omega^2 < 0$: the bottom is a hilltop of $U_{\\rm eff}$ and the bead slides off to one of the two side equilibria.' : 'So $g/R - \\Omega^2 > 0$: the bottom is still the floor of the well of $U_{\\rm eff}$.', up ? 'したがって $g/R - \\Omega^2 < 0$ で、底は $U_{\\rm eff}$ の山の頂上になり、ビーズは左右二つの平衡点のどちらかへ滑り出します。' : 'したがって $g/R - \\Omega^2 > 0$ で、底はまだ $U_{\\rm eff}$ の井戸の底です。']],
        set: { R, omega, th0: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const { R, omega } = hoopCase(r, false), w = Math.sqrt(G / R - omega * omega), T = (2 * PI) / w;
        return {
          q: [`With $R = ${R}$ m and $\\Omega = ${omega}$ rad/s, the bead makes small oscillations about the bottom. What is their period? In seconds.`, `$R = ${R}$ m、$\\Omega = ${omega}$ rad/s のとき、ビーズは底のまわりで小さく振動します。その周期は何秒ですか。`],
          a: { type: 'num', v: T, rel: 0.004, unit: ['s', 's'] },
          hint: ['Linearise $\\ddot\\theta = \\sin\\theta\\,(\\Omega^2\\cos\\theta - g/R)$ at $\\theta = 0$.', '$\\ddot\\theta = \\sin\\theta\\,(\\Omega^2\\cos\\theta - g/R)$ を $\\theta = 0$ で線形化します。'],
          sol: [[`Near the bottom $\\ddot\\theta \\approx -(g/R - \\Omega^2)\\theta$, so $\\omega^2 = 9.81/${R} - ${omega}^2 = ${n(w * w, 4)}\\ \\mathrm{s^{-2}}$.`, `底の近くで $\\ddot\\theta \\approx -(g/R - \\Omega^2)\\theta$ なので $\\omega^2 = 9.81/${R} - ${omega}^2 = ${n(w * w, 4)}\\ \\mathrm{s^{-2}}$ です。`], [`$T = 2\\pi/\\omega = ${n(T, 4)}$ s, longer than the still hoop's $${n(2 * PI * Math.sqrt(R / G), 4)}$ s: spinning softens the well.`, `$T = 2\\pi/\\omega = ${n(T, 4)}$ s で、静止した輪での $${n(2 * PI * Math.sqrt(R / G), 4)}$ s より長くなります。回転が井戸を浅くするからです。`]],
          set: { R, omega, th0: 5 },
        };
      }
      if (form === 1) {
        const { R, omega } = hoopCase(r, true), c = G / (R * omega * omega), w = omega * Math.sqrt(1 - c * c);
        return {
          q: [`With $R = ${R}$ m and $\\Omega = ${omega}$ rad/s the bead settles at $\\theta^*$ off the bottom. What is the angular frequency of small oscillations about $\\theta^*$? In rad/s.`, `$R = ${R}$ m、$\\Omega = ${omega}$ rad/s のとき、ビーズは底から外れた $\\theta^*$ に落ち着きます。$\\theta^*$ のまわりの小さな振動の角振動数は何 rad/s ですか。`],
          a: { type: 'num', v: w, rel: 0.004, unit: ['rad/s', 'rad/s'] },
          hint: ['$U_{\\rm eff}\'\'(\\theta)/R^2 = (g/R)\\cos\\theta - \\Omega^2\\cos2\\theta$; evaluate it at $\\cos\\theta^* = g/R\\Omega^2$.', '$U_{\\rm eff}\'\'(\\theta)/R^2 = (g/R)\\cos\\theta - \\Omega^2\\cos2\\theta$ を $\\cos\\theta^* = g/R\\Omega^2$ で求めます。'],
          sol: [[`$\\cos\\theta^* = 9.81/(${R}\\times${omega}^2) = ${n(c, 4)}$.`, `$\\cos\\theta^* = 9.81/(${R}\\times${omega}^2) = ${n(c, 4)}$ です。`], [`$\\omega^2 = \\Omega^2(\\cos^2\\theta^* - \\cos2\\theta^*) = \\Omega^2\\sin^2\\theta^*$, so $\\omega = ${omega}\\times${n(Math.sqrt(1 - c * c), 4)} = ${n(w, 4)}$ rad/s.`, `$\\omega^2 = \\Omega^2(\\cos^2\\theta^* - \\cos2\\theta^*) = \\Omega^2\\sin^2\\theta^*$ なので $\\omega = ${omega}\\times${n(Math.sqrt(1 - c * c), 4)} = ${n(w, 4)}$ rad/s です。`], ['Just past $\\Omega_c$ this frequency is near zero: the new well is very shallow, the signature of a pitchfork.', '$\\Omega_c$ を越えた直後はこの振動数がほぼ 0 です。新しい井戸がとても浅いためで、熊手型分岐の特徴です。']],
          set: { R, omega, th0: Math.round(Math.acos(c) / D) },
        };
      }
      if (form === 2) {
        const { R, omega } = hoopCase(r, true), N = MB * R * omega * omega, t = Math.acos(G / (R * omega * omega));
        return {
          q: [`A 20 g bead rides at rest relative to a hoop ($R = ${R}$ m, $\\Omega = ${omega}$ rad/s) at $\\theta^*$. How large is the hoop's force on it? In mN.`, `20 g のビーズが輪（$R = ${R}$ m、$\\Omega = ${omega}$ rad/s）に対して $\\theta^*$ で静止しています。輪がビーズに及ぼす力の大きさは何 mN ですか。`],
          a: { type: 'num', v: 1000 * N, rel: 0.004, unit: ['mN', 'mN'] },
          hint: ['With $\\dot\\theta = 0$, $N_r = -m(R\\Omega^2\\sin^2\\theta + g\\cos\\theta)$ and $N_\\varphi = 0$.', '$\\dot\\theta = 0$ では $N_r = -m(R\\Omega^2\\sin^2\\theta + g\\cos\\theta)$、$N_\\varphi = 0$ です。'],
          sol: [[`At $\\theta^*$, $g\\cos\\theta^* = R\\Omega^2\\cos^2\\theta^*$, so $|N_r| = m(R\\Omega^2\\sin^2\\theta^* + R\\Omega^2\\cos^2\\theta^*) = mR\\Omega^2$.`, `$\\theta^*$ では $g\\cos\\theta^* = R\\Omega^2\\cos^2\\theta^*$ なので $|N_r| = m(R\\Omega^2\\sin^2\\theta^* + R\\Omega^2\\cos^2\\theta^*) = mR\\Omega^2$ です。`], [`$N = 0.02\\times${R}\\times${omega}^2 = ${n(1000 * N, 4)}$ mN, pointing at the centre of the hoop (here at $\\theta^* = ${n(t / D, 1)}^\\circ$): its vertical part holds the bead up, its horizontal part bends its path into a circle.`, `$N = 0.02\\times${R}\\times${omega}^2 = ${n(1000 * N, 4)}$ mN で、輪の中心を向きます（ここでは $\\theta^* = ${n(t / D, 1)}^\\circ$）。鉛直成分がビーズを支え、水平成分が経路を円に曲げます。`]],
          set: { R, omega, th0: Math.round(t / D) },
        };
      }
      const R = r.step(0.15, 0.4, 0.01), omega = r.step(4, 14, 0.5), th = r.step(15, 75, 5), wd = r.real(1.5, 6, 1), N = 2 * MB * R * omega * wd * Math.cos(th * D);
      return {
        q: [`A 20 g bead passes $\\theta = ${th}^\\circ$ moving up the hoop at $\\dot\\theta = ${wd}$ rad/s ($R = ${R}$ m, $\\Omega = ${omega}$ rad/s). What force does the hoop exert on it perpendicular to the hoop's plane? In mN.`, `20 g のビーズが $\\theta = ${th}^\\circ$ を $\\dot\\theta = ${wd}$ rad/s で上向きに通過しています（$R = ${R}$ m、$\\Omega = ${omega}$ rad/s）。輪がビーズに及ぼす、輪の面に垂直な力は何 mN ですか。`],
        a: { type: 'num', v: 1000 * N, rel: 0.004, unit: ['mN', 'mN'] },
        hint: ['The bead\'s distance from the axis, $R\\sin\\theta$, is growing; the hoop must speed it up sideways: $N_\\varphi = 2mR\\Omega\\dot\\theta\\cos\\theta$.', 'ビーズの軸からの距離 $R\\sin\\theta$ が増えているので、輪はビーズを横向きに加速しなければなりません。$N_\\varphi = 2mR\\Omega\\dot\\theta\\cos\\theta$ です。'],
        sol: [[`$N_\\varphi = 2\\times0.02\\times${R}\\times${omega}\\times${wd}\\times\\cos${th}^\\circ$.`, `$N_\\varphi = 2\\times0.02\\times${R}\\times${omega}\\times${wd}\\times\\cos${th}^\\circ$ です。`], [`$= ${n(1000 * N, 4)}$ mN. This is the force through which the motor does work on the bead, which is why the bead's energy is not conserved.`, `$= ${n(1000 * N, 4)}$ mN です。この力を通してモーターがビーズに仕事をするので、ビーズのエネルギーは保存されません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        let R, omega, th0, q2;
        do { ({ R, omega } = hoopCase(r, false)); th0 = r.step(20, 80, 5); q2 = 2 * ((G / R) * (1 - Math.cos(th0 * D)) - 0.5 * omega * omega * Math.sin(th0 * D) ** 2); } while (q2 <= 0.05);
        const w = Math.sqrt(q2);
        return {
          q: [`The bead is released from rest at $\\theta_0 = ${th0}^\\circ$ on a hoop with $R = ${R}$ m spinning at $\\Omega = ${omega}$ rad/s. How fast is $\\theta$ changing as it passes the bottom? In rad/s.`, `ビーズを、$\\Omega = ${omega}$ rad/s で回る半径 $R = ${R}$ m の輪の $\\theta_0 = ${th0}^\\circ$ から静かに放します。底を通過するとき、$\\theta$ の変化の速さは何 rad/s ですか。`],
          a: { type: 'num', v: w, rel: 0.004, unit: ['rad/s', 'rad/s'] },
          hint: ['Energy is not conserved, but the Jacobi integral $h = \\tfrac12R^2\\dot\\theta^2 + U_{\\rm eff}(\\theta)$ is.', 'エネルギーは保存されませんが、ヤコビ積分 $h = \\tfrac12R^2\\dot\\theta^2 + U_{\\rm eff}(\\theta)$ は保存されます。'],
          sol: [[`$h$ is the same at release and at the bottom: $\\tfrac12R^2\\dot\\theta^2 = U_{\\rm eff}(\\theta_0) - U_{\\rm eff}(0)$.`, `放した点と底で $h$ は等しく、$\\tfrac12R^2\\dot\\theta^2 = U_{\\rm eff}(\\theta_0) - U_{\\rm eff}(0)$ です。`], [`$\\dot\\theta^2 = 2[(g/R)(1 - \\cos\\theta_0) - \\tfrac12\\Omega^2\\sin^2\\theta_0] = 2[${n((G / R) * (1 - Math.cos(th0 * D)), 4)} - ${n(0.5 * omega * omega * Math.sin(th0 * D) ** 2, 4)}] = ${n(q2, 4)}$.`, `$\\dot\\theta^2 = 2[(g/R)(1 - \\cos\\theta_0) - \\tfrac12\\Omega^2\\sin^2\\theta_0] = 2[${n((G / R) * (1 - Math.cos(th0 * D)), 4)} - ${n(0.5 * omega * omega * Math.sin(th0 * D) ** 2, 4)}] = ${n(q2, 4)}$ です。`], [`$\\dot\\theta = ${n(w, 4)}$ rad/s, slower than on a still hoop: the spin's centrifugal hill takes back part of the fall.`, `$\\dot\\theta = ${n(w, 4)}$ rad/s で、静止した輪より遅くなります。回転による遠心力の丘が、落下で得た分の一部を取り戻すからです。`]],
          set: { R, omega, th0 },
        };
      }
      if (form === 1) {
        const R = r.step(0.12, 0.45, 0.01), th = r.step(20, 70, 5), W = Math.sqrt(G / (R * Math.cos(th * D)));
        return {
          q: [`How fast must a hoop of radius $R = ${R}$ m spin for the bead to ride at rest at $\\theta^* = ${th}^\\circ$ from the bottom? In rad/s.`, `半径 $R = ${R}$ m の輪で、ビーズが底から $\\theta^* = ${th}^\\circ$ の位置に静止したまま回り続けるには、輪をどれだけの速さで回せばよいですか。rad/s で答えてください。`],
          a: { type: 'num', v: W, rel: 0.004, unit: ['rad/s', 'rad/s'] },
          hint: ['Invert $\\cos\\theta^* = g/(R\\Omega^2)$.', '$\\cos\\theta^* = g/(R\\Omega^2)$ を逆に解きます。'],
          sol: [[`$\\Omega^2 = g/(R\\cos\\theta^*) = 9.81/(${R}\\times${n(Math.cos(th * D), 4)}) = ${n(W * W, 4)}$.`, `$\\Omega^2 = g/(R\\cos\\theta^*) = 9.81/(${R}\\times${n(Math.cos(th * D), 4)}) = ${n(W * W, 4)}$ です。`], [`$\\Omega = ${n(W, 4)}$ rad/s. As $\\theta^* \\to 90^\\circ$ the required spin grows without bound: the bead can never reach the hoop's equator.`, `$\\Omega = ${n(W, 4)}$ rad/s です。$\\theta^* \\to 90^\\circ$ では必要な回転が限りなく大きくなり、ビーズは輪の赤道に届きません。`]],
          ...(W <= 20 ? { set: { R, omega: r1(W), th0: th } } : {}),
        };
      }
      if (form === 2) {
        const R = r.step(0.15, 0.4, 0.05), omega = r.step(3, 15, 1), o2 = omega * omega, gR = G / R;
        return {
          q: [`Write $\\ddot\\theta$ as a function of $\\theta$ for the bead on a hoop with $R = ${R}$ m spinning at $\\Omega = ${omega}$ rad/s ($g = 9.81\\ \\mathrm{m/s^2}$).`, `$\\Omega = ${omega}$ rad/s で回る半径 $R = ${R}$ m の輪の上のビーズについて、$\\ddot\\theta$ を $\\theta$ の関数として書いてください（$g = 9.81\\ \\mathrm{m/s^2}$）。`],
          a: { type: 'expr', v: `sin(theta)*(${o2}*cos(theta)-${n(gR, 6)})`, vars: ['theta'], dom: { theta: [-3, 3] }, lhs: ['$\\ddot\\theta =$', '$\\ddot\\theta =$'] },
          hint: ['Euler–Lagrange with $L = \\tfrac m2R^2(\\dot\\theta^2 + \\Omega^2\\sin^2\\theta) + mgR\\cos\\theta$.', '$L = \\tfrac m2R^2(\\dot\\theta^2 + \\Omega^2\\sin^2\\theta) + mgR\\cos\\theta$ にオイラー・ラグランジュ方程式を使います。'],
          sol: [[`$\\partial L/\\partial\\dot\\theta = mR^2\\dot\\theta$ and $\\partial L/\\partial\\theta = mR^2\\Omega^2\\sin\\theta\\cos\\theta - mgR\\sin\\theta$.`, `$\\partial L/\\partial\\dot\\theta = mR^2\\dot\\theta$、$\\partial L/\\partial\\theta = mR^2\\Omega^2\\sin\\theta\\cos\\theta - mgR\\sin\\theta$ です。`], [`So $\\ddot\\theta = \\sin\\theta\\,(\\Omega^2\\cos\\theta - g/R) = \\sin\\theta\\,(${o2}\\cos\\theta - ${n(gR, 4)})$. The mass and the constraint force have dropped out: that is what generalized coordinates buy.`, `したがって $\\ddot\\theta = \\sin\\theta\\,(\\Omega^2\\cos\\theta - g/R) = \\sin\\theta\\,(${o2}\\cos\\theta - ${n(gR, 4)})$ です。質量も拘束力も消えました。これが一般化座標の利点です。`]],
          set: { R, omega },
        };
      }
      const { R, omega } = hoopCase(r, r.chance(0.5));
      return {
        q: [`The hoop ($R = ${R}$ m) is kept spinning at exactly $\\Omega = ${omega}$ rad/s by its motor while the bead slides. Which quantity stays constant during the motion?`, `輪（$R = ${R}$ m）はモーターによって正確に $\\Omega = ${omega}$ rad/s で回され続け、その上をビーズが滑ります。運動のあいだ一定に保たれるのはどれですか。`],
        a: { type: 'choice', v: 0, opts: [['The Jacobi integral $\\tfrac12mR^2\\dot\\theta^2 - \\tfrac12mR^2\\Omega^2\\sin^2\\theta - mgR\\cos\\theta$', 'ヤコビ積分 $\\tfrac12mR^2\\dot\\theta^2 - \\tfrac12mR^2\\Omega^2\\sin^2\\theta - mgR\\cos\\theta$'], ['The kinetic plus gravitational energy of the bead', 'ビーズの運動エネルギーと重力のエネルギーの和'], ['The bead\'s angular momentum about the axis', '軸のまわりのビーズの角運動量'], ['Nothing at all, because the constraint moves', '拘束が動くので、何も保存されない']] },
        hint: ['Which symmetry does $L(\\theta, \\dot\\theta)$ have? It has no explicit $t$.', '$L(\\theta, \\dot\\theta)$ はどんな対称性をもつでしょうか。$t$ を陽に含みません。'],
        sol: [['$L$ does not depend on $t$ explicitly, so $h = \\dot\\theta\\,\\partial L/\\partial\\dot\\theta - L$ is conserved; it equals the Jacobi integral.', '$L$ は $t$ を陽に含まないので、$h = \\dot\\theta\\,\\partial L/\\partial\\dot\\theta - L$ が保存され、これがヤコビ積分です。'], ['$h$ differs from the energy by $mR^2\\Omega^2\\sin^2\\theta$. The energy changes because the hoop pushes the bead sideways while it moves sideways, and the angular momentum $mR^2\\Omega\\sin^2\\theta$ changes because the motor applies a torque.', '$h$ はエネルギーと $mR^2\\Omega^2\\sin^2\\theta$ だけ違います。エネルギーが変わるのは、横向きに動くビーズを輪が横向きに押すからで、角運動量 $mR^2\\Omega\\sin^2\\theta$ が変わるのはモーターがトルクを加えるからです。']],
        set: { R, omega },
      };
    },
  ];

  /* ---------------- lagr-normal-modes: n, k (N/m), a, mu, start; l = 1 m, m = 1 kg ---------------- */
  const pair = (r) => { const k = r.step(1, 10, 0.5), a = r.step(0.3, 1, 0.05), kap = k * a * a, w1 = Math.sqrt(G), w2 = Math.sqrt(G + 2 * kap); return { k, a, kap, w1, w2, Tb: (2 * PI) / (w2 - w1) }; };
  const setup = ['Two identical pendulums ($\\ell = 1$ m, $m = 1$ kg) are joined by a spring', '同じ 2 本の振り子（$\\ell = 1$ m、$m = 1$ kg）を、ばね'];
  Q['lagr-normal-modes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0 || form === 1) {
        const { k, a, kap, w1, w2 } = pair(r), hi = form === 1, w = hi ? w2 : w1;
        return {
          q: [`${setup[0]} of stiffness $k = ${k}$ N/m clamped $${a}$ m below the pivots. What is the angular frequency of the ${hi ? 'out-of-phase' : 'in-phase'} normal mode? Use $g = 9.81\\ \\mathrm{m/s^2}$. In rad/s.`, `${setup[1]}（$k = ${k}$ N/m）で支点から $${a}$ m 下につなぎます。${hi ? '逆位相' : '同位相'}の基準振動の角振動数は何 rad/s ですか。$g = 9.81\\ \\mathrm{m/s^2}$ を使ってください。`],
          a: { type: 'num', v: w, rel: 0.003, unit: ['rad/s', 'rad/s'] },
          hint: [hi ? 'In the out-of-phase mode the spring is stretched by $2a\\theta$, and each pendulum feels $2ka^2\\theta$ extra restoring torque.' : 'In the in-phase mode the spring never stretches.', hi ? '逆位相の基準振動ではばねが $2a\\theta$ 伸び、各振り子には $2ka^2\\theta$ の復元トルクが余分にかかります。' : '同位相の基準振動では、ばねは決して伸びません。'],
          sol: hi ? [[`$\\omega_2^2 = g/\\ell + 2ka^2/(m\\ell^2) = 9.81 + 2\\times${k}\\times${a}^2 = ${n(G + 2 * kap, 4)}$.`, `$\\omega_2^2 = g/\\ell + 2ka^2/(m\\ell^2) = 9.81 + 2\\times${k}\\times${a}^2 = ${n(G + 2 * kap, 4)}$ です。`], [`$\\omega_2 = ${n(w2, 4)}$ rad/s, faster than a lone pendulum because the spring adds stiffness.`, `$\\omega_2 = ${n(w2, 4)}$ rad/s で、ばねが硬さを加えるので 1 本だけの振り子より速く振れます。`]]
            : [['Both pendulums swing together, so the spring keeps its length and does nothing.', '2 本がそろって振れるので、ばねは長さを変えず、何もしません。'], [`$\\omega_1 = \\sqrt{g/\\ell} = \\sqrt{9.81} = ${n(w1, 4)}$ rad/s, whatever the spring: that is a lone pendulum.`, `ばねによらず $\\omega_1 = \\sqrt{g/\\ell} = \\sqrt{9.81} = ${n(w1, 4)}$ rad/s で、1 本だけの振り子と同じです。`]],
          set: { n: 2, k, a, mu: 1, start: hi ? 2 : 1 },
        };
      }
      const j = r.int(1, 3), want = [1, 0, -2][j - 1], k = r.step(1, 10, 0.5), a = r.step(0.3, 1, 0.05);
      return {
        q: [`Three identical pendulums hang in a row, neighbours joined by identical springs ($k = ${k}$ N/m at $a = ${a}$ m). In normal mode ${j} (counting from the lowest frequency), what is the middle pendulum's amplitude divided by an end pendulum's?`, `同じ 3 本の振り子が一列に並び、隣どうしが同じばね（$k = ${k}$ N/m、$a = ${a}$ m）でつながっています。振動数の低い方から数えて ${j} 番目の基準振動で、真ん中の振り子の振幅を端の振り子の振幅で割るといくらですか。`],
        a: { type: 'int', v: want },
        hint: ['The mode shapes are the eigenvectors of the path Laplacian $\\begin{pmatrix}1&-1&0\\\\-1&2&-1\\\\0&-1&1\\end{pmatrix}$, eigenvalues $0, 1, 3$.', '基準振動の形は、経路グラフのラプラシアン $\\begin{pmatrix}1&-1&0\\\\-1&2&-1\\\\0&-1&1\\end{pmatrix}$ の固有ベクトルで、固有値は $0, 1, 3$ です。'],
        sol: [[`The shapes are $(1, 1, 1)$, $(1, 0, -1)$ and $(1, -2, 1)$, with $\\omega_j^2 = g/\\ell + (ka^2/m\\ell^2)\\lambda_j$, $\\lambda_j = 0, 1, 3$.`, `形は $(1, 1, 1)$、$(1, 0, -1)$、$(1, -2, 1)$ で、$\\omega_j^2 = g/\\ell + (ka^2/m\\ell^2)\\lambda_j$、$\\lambda_j = 0, 1, 3$ です。`], [`Mode ${j} is $${['(1, 1, 1)', '(1, 0, -1)', '(1, -2, 1)'][j - 1]}$, so the ratio is $${want}$: ${['all swing together', 'the middle one stays still while the ends swing against each other', 'the middle one swings twice as far, against both ends'][j - 1]}.`, `基準振動 ${j} は $${['(1, 1, 1)', '(1, 0, -1)', '(1, -2, 1)'][j - 1]}$ なので比は $${want}$ です。${['3 本がそろって振れます', '真ん中は止まったまま、両端が逆向きに振れます', '真ん中が両端と逆向きに 2 倍の幅で振れます'][j - 1]}。`]],
        set: { n: 3, k, a, mu: 1, start: j },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form <= 1) {
        const { k, a, kap, w1, w2, Tb } = pair(r), half = form === 1, v = half ? Tb / 2 : Tb;
        return {
          q: [`${setup[0]} ($k = ${k}$ N/m, clamped at $a = ${a}$ m). Pendulum 1 is pulled aside and released; pendulum 2 starts at rest. ${half ? 'After how long has all the motion passed to pendulum 2' : 'What is the beat period, after which pendulum 1 is swinging fully again'}? In seconds.`, `${setup[1]}（$k = ${k}$ N/m、$a = ${a}$ m）でつなぎます。振り子 1 を横に引いて放し、振り子 2 は静止から始めます。${half ? '運動がすべて振り子 2 に移るのは何秒後ですか' : '振り子 1 が再び大きく振れるようになるまでのうなりの周期は何秒ですか'}。`],
          a: { type: 'num', v, rel: 0.004, unit: ['s', 's'] },
          hint: ['Pendulum 1 alone is half mode 1 plus half mode 2; the two drift out of phase at the rate $\\omega_2 - \\omega_1$.', '振り子 1 だけの状態は基準振動 1 と 2 を半分ずつ足したもので、二つは $\\omega_2 - \\omega_1$ の割合で位相がずれていきます。'],
          sol: [[`$\\omega_1 = \\sqrt{9.81} = ${n(w1, 4)}$, $\\omega_2 = \\sqrt{9.81 + 2\\times${n(kap, 4)}} = ${n(w2, 4)}$ rad/s.`, `$\\omega_1 = \\sqrt{9.81} = ${n(w1, 4)}$、$\\omega_2 = \\sqrt{9.81 + 2\\times${n(kap, 4)}} = ${n(w2, 4)}$ rad/s です。`], [`$\\theta_1 = A\\cos\\tfrac{(\\omega_1 + \\omega_2)t}2\\cos\\tfrac{(\\omega_2 - \\omega_1)t}2$, whose envelope repeats after $T_b = 2\\pi/(\\omega_2 - \\omega_1) = ${n(Tb, 4)}$ s.`, `$\\theta_1 = A\\cos\\tfrac{(\\omega_1 + \\omega_2)t}2\\cos\\tfrac{(\\omega_2 - \\omega_1)t}2$ で、その包絡線は $T_b = 2\\pi/(\\omega_2 - \\omega_1) = ${n(Tb, 4)}$ s ごとに繰り返します。`], [half ? `Pendulum 1 is still after half of that, $${n(Tb / 2, 4)}$ s, and pendulum 2 then holds all the energy.` : `So pendulum 1 swings fully again every $${n(Tb, 4)}$ s; weaker coupling means slower beats.`, half ? `その半分の $${n(Tb / 2, 4)}$ s で振り子 1 は止まり、振り子 2 がすべてのエネルギーをもちます。` : `したがって振り子 1 は $${n(Tb, 4)}$ s ごとに再び大きく振れます。結合が弱いほどうなりは遅くなります。`]],
          set: { n: 2, k, a, mu: 1, start: 0 },
        };
      }
      if (form === 2) {
        const k = r.step(1, 10, 0.5), a = r.step(0.3, 1, 0.05), mu = r.pick([0.5, 0.75, 1.25, 1.5, 2]), kap = k * a * a, w2 = Math.sqrt(G + (kap * (1 + mu)) / mu);
        return {
          q: [`Two pendulums of length 1 m, of masses $1$ kg and $${mu}$ kg, are joined by a spring ($k = ${k}$ N/m at $a = ${a}$ m). Find the higher normal-mode frequency. In rad/s.`, `長さ 1 m、質量 $1$ kg と $${mu}$ kg の 2 本の振り子を、ばね（$k = ${k}$ N/m、$a = ${a}$ m）でつなぎます。高い方の基準振動数を求めてください。rad/s で答えてください。`],
          a: { type: 'num', v: w2, rel: 0.003, unit: ['rad/s', 'rad/s'] },
          hint: ['$M = \\mathrm{diag}(1, \\mu)$, $K = \\begin{pmatrix}g + \\kappa & -\\kappa\\\\ -\\kappa & \\mu g + \\kappa\\end{pmatrix}$ with $\\kappa = ka^2$; one root of $\\det(K - \\omega^2M) = 0$ is $\\omega^2 = g$.', '$M = \\mathrm{diag}(1, \\mu)$、$K = \\begin{pmatrix}g + \\kappa & -\\kappa\\\\ -\\kappa & \\mu g + \\kappa\\end{pmatrix}$（$\\kappa = ka^2$）です。$\\det(K - \\omega^2M) = 0$ の根の一つは $\\omega^2 = g$ です。'],
          sol: [[`$\\kappa = ${k}\\times${a}^2 = ${n(kap, 4)}$. The product of the roots is $\\det K/\\det M = g^2 + g\\kappa(1 + \\mu)/\\mu$, and one root is $g$.`, `$\\kappa = ${k}\\times${a}^2 = ${n(kap, 4)}$ です。根の積は $\\det K/\\det M = g^2 + g\\kappa(1 + \\mu)/\\mu$ で、根の一つは $g$ です。`], [`So $\\omega_2^2 = g + \\kappa(1 + \\mu)/\\mu = 9.81 + ${n((kap * (1 + mu)) / mu, 4)} = ${n(w2 * w2, 4)}$.`, `したがって $\\omega_2^2 = g + \\kappa(1 + \\mu)/\\mu = 9.81 + ${n((kap * (1 + mu)) / mu, 4)} = ${n(w2 * w2, 4)}$ です。`], [`$\\omega_2 = ${n(w2, 4)}$ rad/s. The light pendulum does most of the swinging in this mode, so it feels the spring more.`, `$\\omega_2 = ${n(w2, 4)}$ rad/s です。この基準振動では軽い振り子が大きく振れるので、ばねの影響を強く受けます。`]],
          set: { n: 2, k, a, mu, start: 2 },
        };
      }
      const k = r.step(1, 10, 0.5), a = r.step(0.3, 1, 0.05), kap = k * a * a, w3 = Math.sqrt(G + 3 * kap);
      return {
        q: [`Three identical pendulums ($\\ell = 1$ m, $m = 1$ kg) in a row are joined by springs $k = ${k}$ N/m at $a = ${a}$ m. What is the highest normal-mode frequency? In rad/s.`, `一列に並んだ同じ 3 本の振り子（$\\ell = 1$ m、$m = 1$ kg）が、ばね $k = ${k}$ N/m（$a = ${a}$ m）でつながっています。最も高い基準振動数は何 rad/s ですか。`],
        a: { type: 'num', v: w3, rel: 0.003, unit: ['rad/s', 'rad/s'] },
        hint: ['In the shape $(1, -2, 1)$ each end spring is stretched by $3a\\theta$.', '形 $(1, -2, 1)$ では、それぞれのばねが $3a\\theta$ 伸びます。'],
        sol: [[`For $(1, -2, 1)$ the end pendulum feels $ka^2(\\theta_1 - \\theta_2) = 3ka^2\\theta_1$, so $\\omega_3^2 = g/\\ell + 3ka^2 = 9.81 + 3\\times${n(kap, 4)}$.`, `$(1, -2, 1)$ では端の振り子に $ka^2(\\theta_1 - \\theta_2) = 3ka^2\\theta_1$ がかかるので、$\\omega_3^2 = g/\\ell + 3ka^2 = 9.81 + 3\\times${n(kap, 4)}$ です。`], [`$\\omega_3 = ${n(w3, 4)}$ rad/s: the mode in which neighbours fight hardest is the fastest.`, `$\\omega_3 = ${n(w3, 4)}$ rad/s です。隣どうしが最も強く逆らい合う基準振動が最も速くなります。`]],
        set: { n: 3, k, a, mu: 1, start: 3 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const { k, a, Tb } = pair(r), Ts = Number(Tb.toPrecision(4)), dw = (2 * PI) / Ts, kap = ((Math.sqrt(G) + dw) ** 2 - G) / 2, kk = kap / (a * a);
        return {
          q: [`${setup[0]} clamped at $a = ${a}$ m. What spring stiffness gives a beat period of $${Ts}$ s? In N/m.`, `${setup[1]}で支点から $a = ${a}$ m のところにつなぎます。うなりの周期を $${Ts}$ s にするには、ばね定数をいくらにすればよいですか。N/m で答えてください。`],
          a: { type: 'num', v: kk, rel: 0.005, unit: ['N/m', 'N/m'] },
          hint: ['Work backwards: $\\omega_2 = \\omega_1 + 2\\pi/T_b$, then $2ka^2 = \\omega_2^2 - g$.', '逆にたどります。$\\omega_2 = \\omega_1 + 2\\pi/T_b$、次に $2ka^2 = \\omega_2^2 - g$ です。'],
          sol: [[`$\\omega_2 = \\sqrt{9.81} + 2\\pi/${Ts} = ${n(Math.sqrt(G) + dw, 5)}$ rad/s.`, `$\\omega_2 = \\sqrt{9.81} + 2\\pi/${Ts} = ${n(Math.sqrt(G) + dw, 5)}$ rad/s です。`], [`$2ka^2 = \\omega_2^2 - g = ${n(2 * kap, 5)}$, so $k = ${n(2 * kap, 5)}/(2\\times${a}^2) = ${n(kk, 4)}$ N/m.`, `$2ka^2 = \\omega_2^2 - g = ${n(2 * kap, 5)}$ なので $k = ${n(2 * kap, 5)}/(2\\times${a}^2) = ${n(kk, 4)}$ N/m です。`], ['Because only $ka^2$ enters, the same beats come from a weaker spring clamped lower.', '効くのは $ka^2$ だけなので、弱いばねを低い位置につないでも同じうなりになります。']],
          set: { n: 2, k, a, mu: 1, start: 0 },
        };
      }
      if (form === 1) {
        const { k, a, w1, w2 } = pair(r), A = r.pick([0.05, 0.08, 0.1, 0.12]);
        return {
          q: [`${setup[0]} ($k = ${k}$ N/m at $a = ${a}$ m). Pendulum 1 is released from $\\theta_1 = ${A}$ rad, pendulum 2 from rest at $0$. Write $\\theta_1(t)$ in radians, $t$ in seconds.`, `${setup[1]}（$k = ${k}$ N/m、$a = ${a}$ m）でつなぎます。振り子 1 を $\\theta_1 = ${A}$ rad から、振り子 2 を $0$ から静かに放します。$\\theta_1(t)$ をラジアンで、$t$ を秒として書いてください。`],
          a: { type: 'expr', v: `${A / 2}*cos(${n(w1, 7)}*t)+${A / 2}*cos(${n(w2, 7)}*t)`, vars: ['t'], dom: { t: [0, 6] }, lhs: ['$\\theta_1(t) =$', '$\\theta_1(t) =$'] },
          hint: ['Split the start into modes: $(A, 0) = \\tfrac A2(1, 1) + \\tfrac A2(1, -1)$.', '初期状態を基準振動に分けます。$(A, 0) = \\tfrac A2(1, 1) + \\tfrac A2(1, -1)$ です。'],
          sol: [[`$\\omega_1 = \\sqrt{9.81} = ${n(w1, 4)}$ and $\\omega_2 = \\sqrt{9.81 + 2\\times${k}\\times${a}^2} = ${n(w2, 4)}$ rad/s.`, `$\\omega_1 = \\sqrt{9.81} = ${n(w1, 4)}$、$\\omega_2 = \\sqrt{9.81 + 2\\times${k}\\times${a}^2} = ${n(w2, 4)}$ rad/s です。`], [`Each mode starts at rest and oscillates as a cosine: $\\theta_1 = ${A / 2}\\cos(${n(w1, 4)}t) + ${A / 2}\\cos(${n(w2, 4)}t)$.`, `各基準振動は静止から始まり余弦で振動するので、$\\theta_1 = ${A / 2}\\cos(${n(w1, 4)}t) + ${A / 2}\\cos(${n(w2, 4)}t)$ です。`], ['The sum of two nearby cosines is a fast swing inside a slow envelope: the beats on the figure.', '近い二つの余弦の和は、ゆっくりした包絡線の中の速い振動になります。図に見えるうなりです。']],
          set: { n: 2, k, a, mu: 1, start: 0 },
        };
      }
      if (form === 2) {
        let x; do { x = [r.int(-6, 9), r.int(-6, 6), r.int(-6, 9)]; } while (x.every((q) => q === 0));
        const c = [(x[0] + x[1] + x[2]) / 3, (x[0] - x[2]) / 2, (x[0] - 2 * x[1] + x[2]) / 6];
        return {
          q: [`Three identical coupled pendulums start from rest at angles $(${x.join(',\\ ')})$ degrees. Write the start as $c_1(1,1,1) + c_2(1,0,-1) + c_3(1,-2,1)$ and give $c_1, c_2, c_3$ in degrees.`, `同じ 3 本の結合振り子を、角度 $(${x.join(',\\ ')})$ 度から静かに放します。初期状態を $c_1(1,1,1) + c_2(1,0,-1) + c_3(1,-2,1)$ と書いたときの $c_1, c_2, c_3$ を度で答えてください。`],
          a: { type: 'tuple', v: c, labels: ['$c_1$', '$c_2$', '$c_3$'], tol: 0.01 },
          hint: ['The three shapes are orthogonal, so each coefficient is a projection: $c_j = \\mathbf v_j\\cdot\\boldsymbol\\theta_0/\\mathbf v_j\\cdot\\mathbf v_j$.', '三つの形は直交しているので、各係数は射影 $c_j = \\mathbf v_j\\cdot\\boldsymbol\\theta_0/\\mathbf v_j\\cdot\\mathbf v_j$ です。'],
          sol: [[`$c_1 = (${x[0]} + ${x[1]} + ${x[2]})/3 = ${n(c[0], 4)}$ and $c_2 = (${x[0]} - ${x[2]})/2 = ${n(c[1], 4)}$.`, `$c_1 = (${x[0]} + ${x[1]} + ${x[2]})/3 = ${n(c[0], 4)}$、$c_2 = (${x[0]} - ${x[2]})/2 = ${n(c[1], 4)}$ です。`], [`$c_3 = (${x[0]} - 2\\times${x[1]} + ${x[2]})/6 = ${n(c[2], 4)}$.`, `$c_3 = (${x[0]} - 2\\times${x[1]} + ${x[2]})/6 = ${n(c[2], 4)}$ です。`], ['Each mode then swings at its own frequency with that amplitude for ever; with equal masses $M$ is a multiple of the identity, so plain dot products do the projecting.', 'その後、各基準振動はその振幅で自分の振動数のまま振れ続けます。質量が等しいと $M$ は単位行列の定数倍なので、ふつうの内積で射影できます。']],
        };
      }
      const f = r.pick([0.5, 2]), k = r.step(1, 10, 0.5), a = f > 1 ? r.step(0.3, 0.5, 0.05) : r.step(0.4, 1, 0.1), Tb = (2 * PI) / (Math.sqrt(G + 2 * k * a * a) - Math.sqrt(G)), a2 = Math.round(a * f * 100) / 100, w2n = Math.sqrt(G + 2 * k * a2 * a2), Tn = (2 * PI) / (w2n - Math.sqrt(G));
      return {
        q: [`${setup[0]} ($k = ${k}$ N/m) clamped at $a = ${a}$ m; the beat period is $${n(Tb, 4)}$ s. The clamp is moved to $a = ${n(a2, 3)}$ m. What is the new beat period? In seconds.`, `${setup[1]}（$k = ${k}$ N/m）で $a = ${a}$ m につなぐと、うなりの周期は $${n(Tb, 4)}$ s です。留め具を $a = ${n(a2, 3)}$ m に動かすと、新しいうなりの周期は何秒ですか。`],
        a: { type: 'num', v: Tn, rel: 0.005, unit: ['s', 's'] },
        hint: ['The coupling is $ka^2$, so moving the clamp changes it by the square of the factor.', '結合は $ka^2$ なので、留め具を動かすと倍率の 2 乗で変わります。'],
        sol: [[`$ka^2$ becomes $${k}\\times${n(a2, 3)}^2 = ${n(k * a2 * a2, 4)}$, so $\\omega_2 = \\sqrt{9.81 + 2\\times${n(k * a2 * a2, 4)}} = ${n(w2n, 5)}$ rad/s.`, `$ka^2$ は $${k}\\times${n(a2, 3)}^2 = ${n(k * a2 * a2, 4)}$ になるので $\\omega_2 = \\sqrt{9.81 + 2\\times${n(k * a2 * a2, 4)}} = ${n(w2n, 5)}$ rad/s です。`], [`$T_b = 2\\pi/(\\omega_2 - ${n(Math.sqrt(G), 5)}) = ${n(Tn, 4)}$ s. For weak coupling $T_b \\approx 2\\pi\\sqrt{g}/(ka^2)$, so ${f < 1 ? 'halving $a$ makes the beats about four times slower' : 'doubling $a$ makes the beats roughly four times faster'}.`, `$T_b = 2\\pi/(\\omega_2 - ${n(Math.sqrt(G), 5)}) = ${n(Tn, 4)}$ s です。結合が弱いと $T_b \\approx 2\\pi\\sqrt{g}/(ka^2)$ なので、${f < 1 ? '$a$ を半分にするとうなりはおよそ 4 倍遅くなります' : '$a$ を 2 倍にするとうなりはおよそ 4 倍速くなります'}。`]],
        set: { n: 2, k, a: a2, mu: 1, start: 0 },
      };
    },
  ];

  /* ---------------- lagr-central-force: n (exponent), de = E - E_c; m = l = 1, V = r^n/n ---------------- */
  const units = ['A particle of unit mass and unit angular momentum moves in the potential $V(r) = r^n/n$', '質量 1、角運動量 1 の粒子がポテンシャル $V(r) = r^n/n$ の中を運動します'];
  const nGrid = (r, lo = -1.7, hi = 3) => { let x; do { x = r2(r.step(lo, hi, 0.05)); } while (Math.abs(x) < 1e-9); return x; };
  Q['lagr-central-force'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const l = r.pick([0.5, 0.8, 1.5, 2, 3]), nn = r.pick([-1, -0.5, 0.5, 1, 2, 3]), rc = l ** (2 / (nn + 2));
        return {
          q: [`A particle of unit mass with angular momentum $\\ell = ${l}$ moves in $V(r) = r^{${nn}}/(${nn})$. At what radius is its circular orbit?`, `質量 1、角運動量 $\\ell = ${l}$ の粒子が $V(r) = r^{${nn}}/(${nn})$ の中を運動します。円軌道の半径はいくらですか。`],
          a: { type: 'num', v: rc, rel: 0.003 },
          hint: ['The circular orbit sits at the minimum of $U(r) = \\ell^2/2r^2 + V(r)$.', '円軌道は $U(r) = \\ell^2/2r^2 + V(r)$ の最小点にあります。'],
          sol: [[`$U'(r) = -\\ell^2/r^3 + r^{n-1} = 0$ gives $r_c^{n+2} = \\ell^2$, so $r_c = \\ell^{2/(n+2)} = ${l}^{${n(2 / (nn + 2), 4)}}$.`, `$U'(r) = -\\ell^2/r^3 + r^{n-1} = 0$ より $r_c^{n+2} = \\ell^2$ なので $r_c = \\ell^{2/(n+2)} = ${l}^{${n(2 / (nn + 2), 4)}}$ です。`], [`$r_c = ${n(rc, 4)}$: there the pull of the force exactly supplies the centripetal force $\\ell^2/r^3$.`, `$r_c = ${n(rc, 4)}$ です。そこでは力の引きが、向心力 $\\ell^2/r^3$ をちょうど与えます。`]],
        };
      }
      if (form === 1) {
        const nn = nGrid(r), dp = 180 / Math.sqrt(nn + 2);
        return {
          q: [`${units[0]} with $n = ${nn}$. For a nearly circular orbit, through what angle does the particle turn from pericentre to the next apocentre? In degrees.`, `${units[1]}（$n = ${nn}$）。円に近い軌道で、近点から次の遠点までに粒子は何度回りますか。`],
          a: { type: 'num', v: dp, tol: 0.2, unit: ['°', '°'] },
          hint: ['Compare the radial frequency $\\sqrt{U\'\'(r_c)}$ with the angular one $\\ell/r_c^2$.', '動径方向の振動数 $\\sqrt{U\'\'(r_c)}$ と、角度方向の $\\ell/r_c^2$ を比べます。'],
          sol: [[`At $r_c = 1$, $\\omega_r^2 = U''(1) = 3 + (n - 1) = n + 2$, while $\\omega_\\varphi = 1$.`, `$r_c = 1$ で $\\omega_r^2 = U''(1) = 3 + (n - 1) = n + 2$、一方 $\\omega_\\varphi = 1$ です。`], [`Half a radial oscillation takes $\\pi/\\omega_r$, during which the angle advances $\\pi/\\sqrt{n + 2} = 180^\\circ/\\sqrt{${n(nn + 2, 3)}} = ${n(dp, 3)}^\\circ$${Math.abs(dp - 180) < 1e-9 || Math.abs(dp - 90) < 1e-9 ? ', one of the two closing values' : ''}.`, `動径方向の振動の半周期は $\\pi/\\omega_r$ で、その間に角度は $\\pi/\\sqrt{n + 2} = 180^\\circ/\\sqrt{${n(nn + 2, 3)}} = ${n(dp, 3)}^\\circ$ 進みます${Math.abs(dp - 180) < 1e-9 || Math.abs(dp - 90) < 1e-9 ? '。軌道が閉じる二つの値の一つです' : ''}。`]],
          set: { n: nn, de: 0.01 },
        };
      }
      if (form === 2) {
        const right = r.pick([-1, 2]), wrong = r.sample([-2, 1, 3, 0, -0.5, 0.5, -1.5], 3);
        const opts = [right, ...wrong].map((x) => [`$n = ${x}$`, `$n = ${x}$`]);
        return {
          q: ['For a power-law potential $V \\propto r^n$, which exponent below makes every bound orbit close on itself?', 'べき乗則のポテンシャル $V \\propto r^n$ で、すべての束縛軌道が閉じるのは次のうちどの指数ですか。'],
          a: { type: 'choice', v: 0, opts },
          hint: ['Bertrand\'s theorem allows exactly two exponents.', 'ベルトランの定理が許す指数はちょうど二つです。'],
          sol: [['Bertrand\'s theorem: only gravity and electrostatics ($n = -1$) and the isotropic spring ($n = 2$) give closed bound orbits for every energy.', 'ベルトランの定理によれば、すべてのエネルギーで閉じた束縛軌道を与えるのは、重力や静電気力（$n = -1$）と等方的なばね（$n = 2$）だけです。'], [`So the answer is $n = ${right}$; ${right === -1 ? 'its orbits are ellipses with the centre of force at a focus' : 'its orbits are ellipses centred on the centre of force'}.`, `したがって答えは $n = ${right}$ です。${right === -1 ? 'その軌道は力の中心を焦点とする楕円です' : 'その軌道は力の中心を中心とする楕円です'}。`]],
          set: { n: right, de: 0.3 },
        };
      }
      const nn = nGrid(r), Ec = 0.5 + 1 / nn;
      return {
        q: [`${units[0]} with $n = ${nn}$. What is the energy of the circular orbit?`, `${units[1]}（$n = ${nn}$）。円軌道のエネルギーはいくらですか。`],
        a: { type: 'num', v: Ec, tol: 0.002 },
        hint: ['With $\\ell = 1$ the circular orbit is at $r_c = 1$; evaluate $U$ there.', '$\\ell = 1$ なので円軌道は $r_c = 1$ にあります。そこで $U$ を求めます。'],
        sol: [['$U(r) = 1/2r^2 + r^n/n$ has its minimum at $r = 1$.', '$U(r) = 1/2r^2 + r^n/n$ は $r = 1$ で最小になります。'], [`$E_c = U(1) = 1/2 + 1/(${nn}) = ${n(Ec, 4)}$: the lowest energy any orbit with this angular momentum can have.`, `$E_c = U(1) = 1/2 + 1/(${nn}) = ${n(Ec, 4)}$ です。この角運動量をもつ軌道がとれる最も低いエネルギーです。`]],
        set: { n: nn, de: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const de = r2(r.step(0.05, 0.45, 0.05)), E = -0.5 + de, s = Math.sqrt(1 + 2 * E), rmin = (-1 + s) / (2 * E), rmax = (-1 - s) / (2 * E);
        return {
          q: [`${units[0]} with $n = -1$ (Kepler). Its energy is $E = ${n(E, 2)}$. Find the turning points $r_{\\min}$ and $r_{\\max}$.`, `${units[1]}（$n = -1$、ケプラー）。エネルギーは $E = ${n(E, 2)}$ です。折り返し点 $r_{\\min}$ と $r_{\\max}$ を求めてください。`],
          a: { type: 'tuple', v: [rmin, rmax], labels: ['$r_{\\min}$', '$r_{\\max}$'], tol: 0.003 },
          hint: ['Solve $E = 1/2r^2 - 1/r$, a quadratic in $r$.', '$E = 1/2r^2 - 1/r$ を解きます。$r$ の 2 次方程式です。'],
          sol: [[`$2Er^2 + 2r - 1 = 0$, so $r = (-1 \\pm \\sqrt{1 + 2E})/(2E)$ with $\\sqrt{1 + 2E} = ${n(s, 4)}$.`, `$2Er^2 + 2r - 1 = 0$ なので $r = (-1 \\pm \\sqrt{1 + 2E})/(2E)$ で、$\\sqrt{1 + 2E} = ${n(s, 4)}$ です。`], [`$r_{\\min} = ${n(rmin, 4)}$, $r_{\\max} = ${n(rmax, 4)}$. Their sum $-1/E = ${n(-1 / E, 4)}$ is the major axis $2a$, which depends on the energy alone.`, `$r_{\\min} = ${n(rmin, 4)}$、$r_{\\max} = ${n(rmax, 4)}$ です。和 $-1/E = ${n(-1 / E, 4)}$ は長軸 $2a$ で、エネルギーだけで決まります。`]],
          set: { n: -1, de },
        };
      }
      if (form === 1) {
        let nn; do { nn = nGrid(r, -1.5, 3); } while (Math.abs(nn + 1) < 1e-9 || Math.abs(nn - 2) < 1e-9);
        const adv = 360 / Math.sqrt(nn + 2) - 360;
        return {
          q: [`${units[0]} with $n = ${nn}$. A nearly circular orbit precesses: by how much does the pericentre move each radial period? In degrees (positive means in the direction of motion).`, `${units[1]}（$n = ${nn}$）。円に近い軌道は歳差運動します。動径方向の 1 周期ごとに近点は何度動きますか（運動の向きを正とします）。`],
          a: { type: 'num', v: adv, tol: 0.3, unit: ['°', '°'] },
          hint: ['One radial period turns the particle through $2\\Delta\\varphi = 360^\\circ/\\sqrt{n + 2}$.', '動径方向の 1 周期で粒子は $2\\Delta\\varphi = 360^\\circ/\\sqrt{n + 2}$ 回ります。'],
          sol: [[`$2\\Delta\\varphi = 360^\\circ/\\sqrt{${n(nn + 2, 3)}} = ${n(adv + 360, 3)}^\\circ$.`, `$2\\Delta\\varphi = 360^\\circ/\\sqrt{${n(nn + 2, 3)}} = ${n(adv + 360, 3)}^\\circ$ です。`], [`The pericentre moves $${n(adv + 360, 3)}^\\circ - 360^\\circ = ${n(adv, 3)}^\\circ$ per radial period: ${adv > 0 ? 'forwards, as for a force that weakens faster than gravity' : 'backwards, as for a force stiffer than gravity'}.`, `近点は動径 1 周期ごとに $${n(adv + 360, 3)}^\\circ - 360^\\circ = ${n(adv, 3)}^\\circ$ 動きます。${adv > 0 ? '前向きで、重力より速く弱まる力の場合です' : '後ろ向きで、重力より硬い力の場合です'}。`]],
          set: { n: nn, de: 0.01 },
        };
      }
      if (form === 2) {
        const de = r1(r.step(0.1, 2.5, 0.1)), E = 1 + de, s = Math.sqrt(E * E - 1), rmin = Math.sqrt(E - s), rmax = Math.sqrt(E + s);
        return {
          q: [`${units[0]} with $n = 2$ (an isotropic spring). Its energy is $E = ${n(E, 2)}$. Find the turning points $r_{\\min}$ and $r_{\\max}$.`, `${units[1]}（$n = 2$、等方的なばね）。エネルギーは $E = ${n(E, 2)}$ です。折り返し点 $r_{\\min}$ と $r_{\\max}$ を求めてください。`],
          a: { type: 'tuple', v: [rmin, rmax], labels: ['$r_{\\min}$', '$r_{\\max}$'], tol: 0.003 },
          hint: ['$E = 1/2r^2 + r^2/2$ is a quadratic in $r^2$.', '$E = 1/2r^2 + r^2/2$ は $r^2$ の 2 次方程式です。'],
          sol: [[`$r^4 - 2Er^2 + 1 = 0$, so $r^2 = E \\pm \\sqrt{E^2 - 1} = ${n(E, 2)} \\pm ${n(s, 4)}$.`, `$r^4 - 2Er^2 + 1 = 0$ なので $r^2 = E \\pm \\sqrt{E^2 - 1} = ${n(E, 2)} \\pm ${n(s, 4)}$ です。`], [`$r_{\\min} = ${n(rmin, 4)}$, $r_{\\max} = ${n(rmax, 4)}$, and $r_{\\min}r_{\\max} = 1$: the semi-axes of an ellipse centred on the origin.`, `$r_{\\min} = ${n(rmin, 4)}$、$r_{\\max} = ${n(rmax, 4)}$ で、$r_{\\min}r_{\\max} = 1$ です。原点を中心とする楕円の半軸です。`]],
          set: { n: 2, de },
        };
      }
      const nn = nGrid(r), q = Math.sqrt(nn + 2);
      return {
        q: [`${units[0]} with $n = ${nn}$. For small oscillations about the circular orbit, what is the ratio of the radial frequency to the angular frequency, $\\omega_r/\\omega_\\varphi$?`, `${units[1]}（$n = ${nn}$）。円軌道のまわりの小さな振動について、動径方向の振動数と角度方向の振動数の比 $\\omega_r/\\omega_\\varphi$ はいくらですか。`],
        a: { type: 'num', v: q, rel: 0.003 },
        hint: ['$\\omega_r^2 = U\'\'(r_c)$ and $\\omega_\\varphi = \\ell/r_c^2$.', '$\\omega_r^2 = U\'\'(r_c)$、$\\omega_\\varphi = \\ell/r_c^2$ です。'],
        sol: [['$U\'\'(r) = 3/r^4 + (n - 1)r^{n-2}$, which at $r_c = 1$ is $n + 2$.', '$U\'\'(r) = 3/r^4 + (n - 1)r^{n-2}$ で、$r_c = 1$ では $n + 2$ です。'], [`$\\omega_r/\\omega_\\varphi = \\sqrt{${n(nn + 2, 3)}} = ${n(q, 4)}$. When this ratio is rational the near-circular orbit closes; Bertrand's theorem asks for more, closure at every energy.`, `$\\omega_r/\\omega_\\varphi = \\sqrt{${n(nn + 2, 3)}} = ${n(q, 4)}$ です。この比が有理数なら円に近い軌道は閉じます。ベルトランの定理は、それよりも強く、すべてのエネルギーで閉じることを求めます。`]],
        set: { n: nn, de: 0.01 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        let nn; do { nn = nGrid(r, -1.6, 3); } while (Math.abs(nn + 1) < 1e-9 || Math.abs(nn - 2) < 1e-9);
        const dp = Number((180 / Math.sqrt(nn + 2)).toPrecision(5)), ans = (180 / dp) ** 2 - 2;
        return {
          q: [`In a power-law potential $V = r^n/n$, nearly circular orbits turn through $\\Delta\\varphi = ${dp}^\\circ$ from pericentre to apocentre. What is $n$?`, `べき乗則のポテンシャル $V = r^n/n$ で、円に近い軌道が近点から遠点までに $\\Delta\\varphi = ${dp}^\\circ$ 回ります。$n$ はいくらですか。`],
          a: { type: 'num', v: ans, tol: 0.01 },
          hint: ['Invert $\\Delta\\varphi = 180^\\circ/\\sqrt{n + 2}$.', '$\\Delta\\varphi = 180^\\circ/\\sqrt{n + 2}$ を逆に解きます。'],
          sol: [[`$\\sqrt{n + 2} = 180/${dp} = ${n(180 / dp, 5)}$, so $n + 2 = ${n((180 / dp) ** 2, 5)}$.`, `$\\sqrt{n + 2} = 180/${dp} = ${n(180 / dp, 5)}$ なので $n + 2 = ${n((180 / dp) ** 2, 5)}$ です。`], [`$n = ${n(ans, 3)}$. Measuring how far orbits precess is how a force law is read off from orbits, the method that tested gravity's inverse square.`, `$n = ${n(ans, 3)}$ です。軌道の歳差の大きさから力の法則を読み取るこの方法は、重力の逆 2 乗則を確かめるのに使われました。`]],
          set: { n: nn, de: 0.01 },
        };
      }
      if (form === 1) {
        const cases = [[-1.75, 1, 2], [0.25, 3, 2], [2, 2, 1], [-1, 1, 1], [-0.4375, 5, 4], [1.0625, 7, 4], [-1.36, 4, 5], [-0.04, 7, 5]];
        const [nn, p, q] = r.pick(cases), askRev = r.chance(0.5), onGrid = Math.abs(nn * 20 - Math.round(nn * 20)) < 1e-9;
        return {
          q: [`For $n = ${nn}$, a nearly circular orbit has $\\omega_r/\\omega_\\varphi = \\sqrt{n + 2}$. After how many ${askRev ? 'revolutions round the centre' : 'radial oscillations'} does it first close?`, `$n = ${nn}$ では、円に近い軌道の $\\omega_r/\\omega_\\varphi$ は $\\sqrt{n + 2}$ です。軌道は${askRev ? '中心のまわりを何周' : '動径方向に何回振動'}したところで初めて閉じますか。`],
          a: { type: 'int', v: askRev ? q : p },
          hint: ['Write $\\sqrt{n + 2} = p/q$ in lowest terms and ask when a whole number of radial periods is a whole number of turns.', '$\\sqrt{n + 2} = p/q$（既約分数）と書き、動径方向の周期の整数倍が何周の整数倍になるかを考えます。'],
          sol: [[`$\\sqrt{${n(nn + 2, 4)}} = ${p}/${q}$, so each radial period turns the particle through $2\\pi\\cdot${q}/${p}$.`, `$\\sqrt{${n(nn + 2, 4)}} = ${p}/${q}$ なので、動径方向の 1 周期で粒子は $2\\pi\\cdot${q}/${p}$ 回ります。`], [`$N$ radial periods give $${q}N/${p}$ turns, first a whole number at $N = ${p}$, which is $${q}$ turn${q > 1 ? 's' : ''}.`, `動径 $N$ 周期で $${q}N/${p}$ 周になり、初めて整数になるのは $N = ${p}$ のときで、そのとき $${q}$ 周です。`], ['This holds only for small eccentricity: away from $n = -1$ and $n = 2$, larger orbits change their apsidal angle and stop closing.', 'これは離心率が小さいときだけ成り立ちます。$n = -1$ と $n = 2$ 以外では、大きな軌道ほど軌道端の間の角が変わり、閉じなくなります。']],
          ...(onGrid ? { set: { n: nn, de: 0.01 } } : {}),
        };
      }
      if (form === 2) {
        const nn = r.pick([-1, -1.5, -0.5, 0.5, 1, 2, 3]), rad = r.chance(0.5);
        return rad ? {
          q: [`${units[0]} with $n = ${nn}$. Write the radial equation of motion, $\\ddot r$ as a function of $r$.`, `${units[1]}（$n = ${nn}$）。動径方向の運動方程式として、$\\ddot r$ を $r$ の関数で書いてください。`],
          a: { type: 'expr', v: `1/r^3 - r^(${nn - 1})`, vars: ['r'], dom: { r: [0.5, 2] }, lhs: ['$\\ddot r =$', '$\\ddot r =$'] },
          hint: ['$L = \\tfrac12(\\dot r^2 + r^2\\dot\\varphi^2) - V(r)$; eliminate $\\dot\\varphi$ with $r^2\\dot\\varphi = \\ell = 1$.', '$L = \\tfrac12(\\dot r^2 + r^2\\dot\\varphi^2) - V(r)$ で、$r^2\\dot\\varphi = \\ell = 1$ を使って $\\dot\\varphi$ を消します。'],
          sol: [['The $r$ equation is $\\ddot r = r\\dot\\varphi^2 - V\'(r)$, and $\\dot\\varphi = 1/r^2$.', '$r$ の方程式は $\\ddot r = r\\dot\\varphi^2 - V\'(r)$ で、$\\dot\\varphi = 1/r^2$ です。'], [`So $\\ddot r = 1/r^3 - r^{${nn - 1}}$ $= -U'(r)$: the first term is the centrifugal push of the angular-momentum barrier.`, `したがって $\\ddot r = 1/r^3 - r^{${nn - 1}}$ $= -U'(r)$ です。第 1 項が角運動量の障壁による遠心的な押しです。`]],
          set: { n: nn, de: nn < 0 ? 0.1 : 0.6 },
        } : {
          q: [`${units[0]} with $n = ${nn}$. Write the effective potential $U(r)$.`, `${units[1]}（$n = ${nn}$）。有効ポテンシャル $U(r)$ を書いてください。`],
          a: { type: 'expr', v: `1/(2*r^2) + r^(${nn})/(${nn})`, vars: ['r'], dom: { r: [0.5, 2] }, lhs: ['$U(r) =$', '$U(r) =$'] },
          hint: ['The kinetic energy of the angular motion, $\\ell^2/2r^2$, acts as a potential once $\\ell$ is fixed.', '$\\ell$ を固定すると、角度方向の運動エネルギー $\\ell^2/2r^2$ がポテンシャルのように働きます。'],
          sol: [['$E = \\tfrac12\\dot r^2 + \\tfrac12r^2\\dot\\varphi^2 + V = \\tfrac12\\dot r^2 + \\ell^2/2r^2 + V$ with $\\ell = 1$.', '$E = \\tfrac12\\dot r^2 + \\tfrac12r^2\\dot\\varphi^2 + V = \\tfrac12\\dot r^2 + \\ell^2/2r^2 + V$（$\\ell = 1$）です。'], [`$U(r) = 1/2r^2 + r^{${nn}}/(${nn})$, a one-dimensional problem whose minimum at $r = 1$ is the circular orbit.`, `$U(r) = 1/2r^2 + r^{${nn}}/(${nn})$ で、1 次元の問題になります。$r = 1$ の最小点が円軌道です。`]],
          set: { n: nn, de: nn < 0 ? 0.1 : 0.6 },
        };
      }
      let nn, de, E; do { nn = nGrid(r, -1.8, -0.2); de = r2(r.step(0.05, 2.5, 0.05)); E = 0.5 + 1 / nn + de; } while (Math.abs(E) < 0.03);
      const bound = E < 0;
      return {
        q: [`${units[0]} with $n = ${nn}$, at energy $E_c + ${de}$ where $E_c$ is the circular orbit's energy. Is the orbit bound?`, `${units[1]}（$n = ${nn}$）。エネルギーは $E_c + ${de}$ で、$E_c$ は円軌道のエネルギーです。軌道は束縛されていますか。`],
        a: { type: 'choice', fixed: true, v: bound ? 0 : 1, opts: [['Bound', '束縛されている'], ['Unbound', '束縛されていない']] },
        hint: ['For $n < 0$, $U(r) \\to 0$ from below as $r \\to \\infty$: compare $E$ with $0$.', '$n < 0$ では $r \\to \\infty$ で $U(r)$ は下から $0$ に近づきます。$E$ と $0$ を比べます。'],
        sol: [[`$E_c = 1/2 + 1/(${nn}) = ${n(0.5 + 1 / nn, 4)}$, so $E = ${n(E, 4)}$.`, `$E_c = 1/2 + 1/(${nn}) = ${n(0.5 + 1 / nn, 4)}$ なので $E = ${n(E, 4)}$ です。`], [bound ? '$E$ is negative, so $E = U(r)$ has a second root $r_{\\max}$ and the particle is trapped between two turning points.' : '$E$ is not negative, so there is no outer turning point: the particle comes in once, turns at $r_{\\min}$ and escapes.', bound ? '$E$ は負なので、$E = U(r)$ には二つめの根 $r_{\\max}$ があり、粒子は二つの折り返し点の間に閉じ込められます。' : '$E$ は負でないので外側の折り返し点はなく、粒子は一度近づき、$r_{\\min}$ で向きを変えて逃げていきます。']],
        set: { n: nn, de },
      };
    },
  ];
})();
