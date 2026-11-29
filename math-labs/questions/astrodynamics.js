'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, D = PI / 180;
  const MU = 398600.4418, RE = 6378, RGEO = 42164, G0 = 9.80665e-3, VROT = 0.4651, MUJ = 1.26687e8, RJ = 71492, VJ = 13.07;
  const vc = (r) => Math.sqrt(MU / r), vv = (r, a, mu = MU) => Math.sqrt(mu * (2 / r - 1 / a));
  const hoh = (r1, r2) => { const a = (r1 + r2) / 2, vp = vv(r1, a), va = vv(r2, a); return { a, vp, va, dv1: vp - vc(r1), dv2: vc(r2) - va, dv: vp - vc(r1) + vc(r2) - va, tof: PI * Math.sqrt(a ** 3 / MU) }; };
  const bi = (r1, r2, rb) => { const a1 = (r1 + rb) / 2, a2 = (r2 + rb) / 2, d1 = vv(r1, a1) - vc(r1), d2 = vv(rb, a2) - vv(rb, a1), d3 = vv(r2, a2) - vc(r2); return { d1, d2, d3, dv: d1 + d2 + d3 }; };
  const comb = (v1, v2, di) => Math.sqrt(v1 * v1 + v2 * v2 - 2 * v1 * v2 * Math.cos(di));
  const gto = (r1, i, al) => { const h = hoh(r1, RGEO); return { ...h, dvp: comb(vc(r1), h.vp, al), dva: comb(h.va, vc(RGEO), i - al) }; };
  const SITES = [['Cape Canaveral', 'ケープカナベラル', 28.5], ['Kourou', 'クールー', 5.2], ['Tanegashima', '種子島', 30.4], ['Baikonur', 'バイコヌール', 45.9], ['Vandenberg', 'ヴァンデンバーグ', 34.7]];
  const rd1 = (x) => Math.round(x * 10) / 10;

  /* ---------------- hohmann-transfer ---------------- */
  Q['hohmann-transfer'] = [
    (r) => {
      const form = r.int(0, 2), h1 = r.step(200, 1000, 10), r1 = RE + h1;
      if (form === 0) {
        const v = vc(r1);
        return {
          q: [`What is the circular orbital speed at an altitude of $${h1}$ km? Use $\\mu = 398600.4418\\ \\mathrm{km^3/s^2}$ and $R_\\oplus = 6378$ km. In km/s.`, `高度 $${h1}$ km での円軌道速度はいくらですか。$\\mu = 398600.4418\\ \\mathrm{km^3/s^2}$、$R_\\oplus = 6378$ km を使い、km/s で答えてください。`],
          a: { type: 'num', v, rel: 0.002, unit: ['km/s', 'km/s'] },
          hint: ['$v_c = \\sqrt{\\mu/r}$ with $r$ measured from the centre of the Earth.', '$v_c = \\sqrt{\\mu/r}$ で、$r$ は地球の中心から測ります。'],
          sol: [[`$r = 6378 + ${h1} = ${r1}$ km.`, `$r = 6378 + ${h1} = ${r1}$ km です。`], [`$v_c = \\sqrt{398600.4418/${r1}} = ${n(v, 4)}$ km/s: gravity supplies exactly the centripetal pull $v^2/r$.`, `$v_c = \\sqrt{398600.4418/${r1}} = ${n(v, 4)}$ km/s です。重力がちょうど向心力 $v^2/r$ を与えます。`]],
          set: { h1 },
        };
      }
      if (form === 1) {
        const a = r.step(10000, 30000, 500), rr = r.step(Math.max(7000, Math.round(a * 0.4 / 100) * 100), Math.min(2 * a - 1000, Math.round(a * 1.6 / 100) * 100), 100), v = vv(rr, a);
        return {
          q: [`A spacecraft is on an ellipse about the Earth with semi-major axis $a = ${a}$ km. How fast is it moving when it is $${rr}$ km from the Earth's centre? In km/s.`, `宇宙機が長半径 $a = ${a}$ km の楕円軌道で地球を回っています。地球の中心から $${rr}$ km のところでの速さはいくらですか。km/s で答えてください。`],
          a: { type: 'num', v, rel: 0.002, unit: ['km/s', 'km/s'] },
          hint: ['Vis-viva: $v^2 = \\mu(2/r - 1/a)$.', '活力積分 $v^2 = \\mu(2/r - 1/a)$ を使います。'],
          sol: [[`$v^2 = 398600.4418\\,(2/${rr} - 1/${a}) = ${n(v * v, 4)}\\ \\mathrm{km^2/s^2}$.`, `$v^2 = 398600.4418\\,(2/${rr} - 1/${a}) = ${n(v * v, 4)}\\ \\mathrm{km^2/s^2}$ です。`], [`$v = ${n(v, 4)}$ km/s. The speed depends only on where the spacecraft is and how big the orbit is, not on its shape.`, `$v = ${n(v, 4)}$ km/s です。速さは宇宙機の位置と軌道の大きさだけで決まり、軌道の形にはよりません。`]],
        };
      }
      const r2 = r.step(10000, 80000, 1000), a = (r1 + r2) / 2, T = (2 * PI * Math.sqrt(a ** 3 / MU)) / 3600;
      return {
        q: [`A transfer ellipse has perigee radius $${r1}$ km and apogee radius $${r2}$ km. What is its full orbital period? In hours.`, `近地点の半径が $${r1}$ km、遠地点の半径が $${r2}$ km の遷移楕円があります。1 周の周期は何時間ですか。`],
        a: { type: 'num', v: T, rel: 0.003, unit: ['h', '時間'] },
        hint: ['$a$ is the average of the two apsis radii; then Kepler’s third law.', '$a$ は 2 つの軌道端の半径の平均です。次にケプラーの第 3 法則を使います。'],
        sol: [[`$a = (${r1} + ${r2})/2 = ${n(a, 6)}$ km.`, `$a = (${r1} + ${r2})/2 = ${n(a, 6)}$ km です。`], [`$T = 2\\pi\\sqrt{a^3/\\mu} = ${n(T * 3600, 6)}$ s $= ${n(T, 4)}$ h; a Hohmann transfer uses half of it.`, `$T = 2\\pi\\sqrt{a^3/\\mu} = ${n(T * 3600, 6)}$ s $= ${n(T, 4)}$ 時間です。ホーマン遷移はその半分を使います。`]],
        set: { h1, r2, mode: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), h1 = r.step(200, 800, 10), r1 = RE + h1;
      if (form === 0) {
        const r2 = r.chance(0.35) ? RGEO : r.step(9000, 60000, 500), H = hoh(r1, r2);
        return {
          q: [`Find the total $\\Delta v$ of a Hohmann transfer from a circular orbit of radius $${r1}$ km to one of radius $${r2}$ km. In km/s.`, `半径 $${r1}$ km の円軌道から半径 $${r2}$ km の円軌道へのホーマン遷移の総 $\\Delta v$ を求めてください。km/s で答えてください。`],
          a: { type: 'num', v: H.dv, rel: 0.003, unit: ['km/s', 'km/s'] },
          hint: ['Find $v_p$ and $v_a$ on the ellipse with $a = (r_1 + r_2)/2$ and compare them with the two circular speeds.', '$a = (r_1 + r_2)/2$ の楕円で $v_p$ と $v_a$ を求め、2 つの円軌道速度と比べます。'],
          sol: [[`$v_{c1} = ${n(vc(r1), 4)}$, $v_p = ${n(H.vp, 4)}$ km/s, so $\\Delta v_1 = ${n(H.dv1, 4)}$ km/s.`, `$v_{c1} = ${n(vc(r1), 4)}$、$v_p = ${n(H.vp, 4)}$ km/s なので $\\Delta v_1 = ${n(H.dv1, 4)}$ km/s です。`], [`$v_a = ${n(H.va, 4)}$, $v_{c2} = ${n(vc(r2), 4)}$ km/s, so $\\Delta v_2 = ${n(H.dv2, 4)}$ km/s.`, `$v_a = ${n(H.va, 4)}$、$v_{c2} = ${n(vc(r2), 4)}$ km/s なので $\\Delta v_2 = ${n(H.dv2, 4)}$ km/s です。`], [`Total $${n(H.dv, 4)}$ km/s; the first burn is the larger one because the spacecraft is fastest there.`, `合計は $${n(H.dv, 4)}$ km/s です。宇宙機が最も速いところで行う最初の噴射のほうが大きくなります。`]],
          set: { h1, r2, mode: 0 },
        };
      }
      if (form === 1) {
        const r2 = r.step(12000, 120000, 1000), H = hoh(r1, r2), t = H.tof / 3600;
        return {
          q: [`How long does a Hohmann transfer from radius $${r1}$ km to radius $${r2}$ km take? In hours.`, `半径 $${r1}$ km から半径 $${r2}$ km へのホーマン遷移には何時間かかりますか。`],
          a: { type: 'num', v: t, rel: 0.003, unit: ['h', '時間'] },
          hint: ['Half the period of the ellipse with $a = (r_1 + r_2)/2$.', '$a = (r_1 + r_2)/2$ の楕円の周期の半分です。'],
          sol: [[`$a = ${n(H.a, 6)}$ km.`, `$a = ${n(H.a, 6)}$ km です。`], [`$t = \\pi\\sqrt{a^3/\\mu} = ${n(H.tof, 6)}$ s $= ${n(t, 4)}$ h. The launch must be timed so the target is waiting at apoapsis.`, `$t = \\pi\\sqrt{a^3/\\mu} = ${n(H.tof, 6)}$ s $= ${n(t, 4)}$ 時間です。目標が遠点で待っているよう、出発の時刻を合わせる必要があります。`]],
          set: { h1, r2, mode: 0 },
        };
      }
      const dv = r.real(1.5, 4.5, 2), isp = r.pick([220, 290, 320, 340, 450]), f = 1 - Math.exp(-dv / (isp * G0));
      return {
        q: [`A manoeuvre needs $\\Delta v = ${n(dv, 2)}$ km/s from an engine with $I_{sp} = ${isp}$ s. What percentage of the starting mass must be propellant? Use $g_0 = 9.80665\\ \\mathrm{m/s^2}$.`, `比推力 $I_{sp} = ${isp}$ s のエンジンで $\\Delta v = ${n(dv, 2)}$ km/s の軌道変更をします。最初の質量の何 % が推進剤でなければなりませんか。$g_0 = 9.80665\\ \\mathrm{m/s^2}$ を使ってください。`],
        a: { type: 'num', v: 100 * f, tol: 0.15, unit: ['%', '%'] },
        hint: ['Rocket equation: $m_0/m_f = e^{\\Delta v/I_{sp}g_0}$.', 'ロケット方程式 $m_0/m_f = e^{\\Delta v/I_{sp}g_0}$ を使います。'],
        sol: [[`$I_{sp}g_0 = ${isp}\\times9.80665 = ${n(isp * 9.80665, 5)}$ m/s, so $m_0/m_f = e^{${n(dv * 1000, 4)}/${n(isp * 9.80665, 5)}} = ${n(Math.exp(dv / (isp * G0)), 4)}$.`, `$I_{sp}g_0 = ${isp}\\times9.80665 = ${n(isp * 9.80665, 5)}$ m/s なので $m_0/m_f = e^{${n(dv * 1000, 4)}/${n(isp * 9.80665, 5)}} = ${n(Math.exp(dv / (isp * G0)), 4)}$ です。`], [`Propellant share $1 - m_f/m_0 = ${n(100 * f, 3)}\\%$: every extra km/s multiplies the mass ratio again, which is why delta-v is the currency of mission design.`, `推進剤の割合は $1 - m_f/m_0 = ${n(100 * f, 3)}\\%$ です。1 km/s 増えるごとに質量比がさらに掛け算で増えるので、デルタ v が軌道計画の通貨になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) return {
        q: ['Write the first Hohmann burn in units of the starting circular speed, $\\Delta v_1/v_{c1}$, as a function of $R = r_2/r_1$.', 'ホーマン遷移の最初の噴射を最初の円軌道速度で割った $\\Delta v_1/v_{c1}$ を、$R = r_2/r_1$ の関数として書いてください。'],
        a: { type: 'expr', v: 'sqrt(2*R/(1+R))-1', vars: ['R'], dom: { R: [1.2, 30] }, lhs: ['$\\Delta v_1/v_{c1} =$', '$\\Delta v_1/v_{c1} =$'] },
        hint: ['Vis-viva at $r_1$ with $a = (r_1 + r_2)/2$.', '$a = (r_1 + r_2)/2$ として $r_1$ で活力積分を使います。'],
        sol: [['$v_p^2 = \\mu(2/r_1 - 2/(r_1 + r_2)) = (\\mu/r_1)\\,2r_2/(r_1 + r_2)$.', '$v_p^2 = \\mu(2/r_1 - 2/(r_1 + r_2)) = (\\mu/r_1)\\,2r_2/(r_1 + r_2)$ です。'], ['So $\\Delta v_1/v_{c1} = \\sqrt{2R/(1+R)} - 1$, which tends to $\\sqrt2 - 1$ as $R \\to \\infty$: escaping costs only 41% more than circular speed.', 'したがって $\\Delta v_1/v_{c1} = \\sqrt{2R/(1+R)} - 1$ で、$R \\to \\infty$ で $\\sqrt2 - 1$ に近づきます。脱出には円軌道速度の 41% 増しで済みます。']],
      };
      if (form === 1) {
        const h1 = 300, r1 = RE + h1, R = r.pick([5, 8, 10, 13, 14, 17, 20, 25]), k = r.pick([1.5, 2, 3, 5]), r2 = Math.round(R * r1), H = hoh(r1, r2), B = bi(r1, r2, k * r2), win = B.dv < H.dv ? 1 : 0;
        return {
          q: [`From $r_1 = ${r1}$ km to $r_2 = ${r2}$ km ($R = ${R}$), which is cheaper: a Hohmann transfer, or a bi-elliptic transfer out to $r_b = ${k}r_2$?`, `$r_1 = ${r1}$ km から $r_2 = ${r2}$ km（$R = ${R}$）へ移るとき、ホーマン遷移と、$r_b = ${k}r_2$ まで出る二楕円遷移では、どちらが安いですか。`],
          a: { type: 'choice', fixed: true, v: win, opts: [['Hohmann', 'ホーマン遷移'], ['Bi-elliptic', '二楕円遷移']] },
          hint: ['Price both with vis-viva; the bi-elliptic transfer has three burns.', '両方を活力積分で値段づけします。二楕円遷移は噴射が 3 回です。'],
          sol: [[`Hohmann: $${n(H.dv1, 4)} + ${n(H.dv2, 4)} = ${n(H.dv, 4)}$ km/s.`, `ホーマン遷移：$${n(H.dv1, 4)} + ${n(H.dv2, 4)} = ${n(H.dv, 4)}$ km/s です。`], [`Bi-elliptic: $${n(B.d1, 4)} + ${n(B.d2, 4)} + ${n(B.d3, 4)} = ${n(B.dv, 4)}$ km/s.`, `二楕円遷移：$${n(B.d1, 4)} + ${n(B.d2, 4)} + ${n(B.d3, 4)} = ${n(B.dv, 4)}$ km/s です。`], [`${win ? 'The bi-elliptic transfer' : 'Hohmann'} is cheaper by $${n(Math.abs(H.dv - B.dv) * 1000, 3)}$ m/s. ${R < 11.94 ? 'Below R = 11.94 Hohmann always wins.' : R > 15.58 ? 'Above R = 15.58 every bi-elliptic transfer wins.' : 'Between 11.94 and 15.58 it depends on how far out r_b is.'}`, `${win ? '二楕円遷移' : 'ホーマン遷移'}のほうが $${n(Math.abs(H.dv - B.dv) * 1000, 3)}$ m/s 安くなります。${R < 11.94 ? 'R = 11.94 未満ではホーマン遷移が常に勝ちます。' : R > 15.58 ? 'R = 15.58 を超えると、どの二楕円遷移も勝ちます。' : '11.94 から 15.58 の間では、r_b がどれだけ遠いかによります。'}`]],
          set: { h1, r2, mode: win, k },
        };
      }
      if (form === 2) {
        const h1 = r.step(200, 600, 50), r1 = RE + h1, dv1 = r.real(0.8, 2.6, 2), x = (1 + dv1 / vc(r1)) ** 2, r2 = (x * r1) / (2 - x);
        return {
          q: [`A spacecraft in a circular orbit at $r_1 = ${r1}$ km fires prograde by $${n(dv1, 2)}$ km/s to start a Hohmann transfer. Which target radius $r_2$ does it reach? In km.`, `$r_1 = ${r1}$ km の円軌道にある宇宙機が、ホーマン遷移を始めるために進行方向に $${n(dv1, 2)}$ km/s 噴射します。どの目標半径 $r_2$ に届きますか。km で答えてください。`],
          a: { type: 'num', v: r2, rel: 0.004, unit: ['km', 'km'] },
          hint: ['Invert $v_p = v_{c1}\\sqrt{2R/(1+R)}$ for $R$.', '$v_p = v_{c1}\\sqrt{2R/(1+R)}$ を $R$ について解きます。'],
          sol: [[`$v_p/v_{c1} = 1 + ${n(dv1, 2)}/${n(vc(r1), 4)} = ${n(Math.sqrt(x), 5)}$, so $x = 2R/(1+R) = ${n(x, 5)}$.`, `$v_p/v_{c1} = 1 + ${n(dv1, 2)}/${n(vc(r1), 4)} = ${n(Math.sqrt(x), 5)}$ なので $x = 2R/(1+R) = ${n(x, 5)}$ です。`], [`$R = x/(2 - x) = ${n(r2 / r1, 5)}$, so $r_2 = ${n(r2, 6)}$ km. As $x$ approaches 2 the apoapsis runs away to infinity: that is escape.`, `$R = x/(2 - x) = ${n(r2 / r1, 5)}$ なので $r_2 = ${n(r2, 6)}$ km です。$x$ が 2 に近づくと遠点は無限に遠ざかります。それが脱出です。`]],
        };
      }
      const R = r.pick([2, 4, 9, 16, 25]), hn = Math.sqrt((2 * R) / (1 + R)) - 1 + 1 / Math.sqrt(R) - Math.sqrt(2 / (R * (1 + R))), lim = (Math.SQRT2 - 1) * (1 + 1 / Math.sqrt(R));
      return {
        q: [`For $R = r_2/r_1 = ${R}$, by how much does the bi-elliptic transfer in the limit $r_b \\to \\infty$ beat (positive) or lose to (negative) the Hohmann transfer? In units of $v_{c1}$, four decimals.`, `$R = r_2/r_1 = ${R}$ のとき、$r_b \\to \\infty$ の極限の二楕円遷移はホーマン遷移よりどれだけ安い（正）、または高い（負）ですか。$v_{c1}$ を単位として小数第 4 位まで答えてください。`],
        a: { type: 'num', v: hn - lim, tol: 0.00015 },
        hint: ['In the limit the cost is $(\\sqrt2 - 1)(1 + 1/\\sqrt R)$: escape, a free turn at infinity, and fall back.', '極限での費用は $(\\sqrt2 - 1)(1 + 1/\\sqrt R)$ です。脱出し、無限遠でただで向きを変え、落ちてきます。'],
        sol: [[`Hohmann: $\\sqrt{2R/(1+R)} - 1 + 1/\\sqrt R - \\sqrt{2/(R(1+R))} = ${n(hn, 5)}$.`, `ホーマン遷移：$\\sqrt{2R/(1+R)} - 1 + 1/\\sqrt R - \\sqrt{2/(R(1+R))} = ${n(hn, 5)}$ です。`], [`Limit: $(\\sqrt2 - 1)(1 + 1/\\sqrt{${R}}) = ${n(lim, 5)}$.`, `極限：$(\\sqrt2 - 1)(1 + 1/\\sqrt{${R}}) = ${n(lim, 5)}$ です。`], [`Difference $${n(hn - lim, 4)}$: ${hn > lim ? 'beyond R = 11.94 the long way round is cheaper' : 'below R = 11.94 Hohmann is cheaper'}.`, `差は $${n(hn - lim, 4)}$ です。${hn > lim ? 'R = 11.94 を超えると、遠回りのほうが安くなります' : 'R = 11.94 未満ではホーマン遷移のほうが安くなります'}。`]],
        set: { h1: 300, r2: Math.round(R * (RE + 300)), mode: 1, k: 8 },
      };
    },
  ];

  /* ---------------- plane-change ---------------- */
  Q['plane-change'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const v = r.real(1.5, 7.8, 2), di = r.step(5, 60, 0.5), dv = 2 * v * Math.sin((di * D) / 2);
        return {
          q: [`A spacecraft moving at $${n(v, 2)}$ km/s turns its orbital plane by $${n(di, 1)}^\\circ$ without changing speed. What $\\Delta v$ does that cost? In km/s.`, `$${n(v, 2)}$ km/s で動いている宇宙機が、速さを変えずに軌道面を $${n(di, 1)}^\\circ$ 回します。必要な $\\Delta v$ はいくらですか。km/s で答えてください。`],
          a: { type: 'num', v: dv, rel: 0.003, unit: ['km/s', 'km/s'] },
          hint: ['Two velocity vectors of equal length with angle $\\Delta i$: an isosceles triangle.', '長さの等しい 2 つの速度ベクトルの間の角が $\\Delta i$ です。二等辺三角形になります。'],
          sol: [[`$\\Delta v = 2v\\sin(\\Delta i/2) = 2\\times${n(v, 2)}\\times\\sin ${n(di / 2, 2)}^\\circ$.`, `$\\Delta v = 2v\\sin(\\Delta i/2) = 2\\times${n(v, 2)}\\times\\sin ${n(di / 2, 2)}^\\circ$ です。`], [`$\\Delta v = ${n(dv, 4)}$ km/s, ${n((100 * dv) / v, 3)}% of the speed itself.`, `$\\Delta v = ${n(dv, 4)}$ km/s で、速さそのものの ${n((100 * dv) / v, 3)}% です。`]],
        };
      }
      if (form === 1) {
        const s = r.pick(SITES), b = 1000 * VROT * Math.cos(s[2] * D);
        return {
          q: [`How much eastward speed does the Earth's rotation give a rocket launched due east from ${s[0]} (latitude $${s[2]}^\\circ$)? The equator moves at 465.1 m/s. In m/s.`, `${s[1]}（緯度 $${s[2]}^\\circ$）から真東に打ち上げるロケットは、地球の自転からどれだけ東向きの速さを得ますか。赤道は 465.1 m/s で動きます。m/s で答えてください。`],
          a: { type: 'num', v: b, rel: 0.003, unit: ['m/s', 'm/s'] },
          hint: ['The ground moves on a circle of radius $R_\\oplus\\cos\\varphi$.', '地面は半径 $R_\\oplus\\cos\\varphi$ の円の上を動きます。'],
          sol: [[`$v = 465.1\\cos ${s[2]}^\\circ$.`, `$v = 465.1\\cos ${s[2]}^\\circ$ です。`], [`$v = ${n(b, 4)}$ m/s, free speed that a westward launch would have to pay back twice over.`, `$v = ${n(b, 4)}$ m/s で、西向きに打ち上げるとその 2 倍を余分に払うことになる、ただの速さです。`]],
          set: { lat: s[2], inc: s[2], alpha: 0 },
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k ? 'A spacecraft on a transfer ellipse must change its orbital plane. Where is it cheapest to do it?' : 'Why do geostationary transfers remove most of their inclination at apogee rather than in the parking orbit?', k ? '遷移楕円上の宇宙機が軌道面を変えなければなりません。どこで行うのが最も安いですか。' : '静止トランスファーで、傾きの大部分を待機軌道ではなく遠地点で取り除くのはなぜですか。'],
        a: { type: 'choice', v: 0, opts: [[k ? 'At apoapsis, where it moves slowest' : 'The spacecraft is slowest there, and the turn costs in proportion to speed', k ? '遠点。最も遅いため' : 'そこでは宇宙機が最も遅く、回転の費用は速さに比例するため'], [k ? 'At periapsis, where gravity is strongest' : 'Gravity is weaker there, so it resists the turn less', k ? '近点。重力が最も強いため' : 'そこでは重力が弱く、回転への抵抗が小さいため'], [k ? 'Anywhere: a plane change always costs the same' : 'The Earth’s rotation helps more at high altitude', k ? 'どこでも同じ。面の変更の費用は常に等しい' : '高い高度では地球の自転がより助けになるため'], [k ? 'Where the orbit crosses the equator, whatever its speed there' : 'The engine is more efficient in vacuum far from the Earth', k ? '速さに関係なく、軌道が赤道を横切るところ' : '地球から遠い真空中ではエンジンの効率が高いため']] },
        hint: ['$\\Delta v = 2v\\sin(\\Delta i/2)$.', '$\\Delta v = 2v\\sin(\\Delta i/2)$ です。'],
        sol: [['The cost of turning a velocity is proportional to its length, $2v\\sin(\\Delta i/2)$.', '速度の向きを回す費用はその長さに比例し、$2v\\sin(\\Delta i/2)$ です。'], ['At the apogee of a geostationary transfer the speed is 1.6 km/s against 7.7 km/s in low orbit, and the turn can share the circularisation burn there. (It must also be made where the orbit crosses the target plane, on the line of nodes.)', '静止トランスファーの遠地点では速さは 1.6 km/s で、低軌道の 7.7 km/s よりずっと小さく、そこでは回転を円軌道化の噴射と共有できます。（交点線の上、すなわち軌道が目標の面を横切るところで行う必要もあります。）']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick(SITES), g = gto(RE + 300, s[2] * D, 0);
        return {
          q: [`A satellite launched due east from ${s[0]} ($${s[2]}^\\circ$) reaches apogee at geostationary radius with $v_a = ${n(g.va, 3)}$ km/s. The geostationary speed is $${n(vc(RGEO), 3)}$ km/s. What is the apogee burn that circularises and removes all the inclination at once? In km/s.`, `${s[1]}（$${s[2]}^\\circ$）から真東に打ち上げた衛星が、静止軌道の半径にある遠地点に $v_a = ${n(g.va, 3)}$ km/s で達します。静止軌道速度は $${n(vc(RGEO), 3)}$ km/s です。円軌道化と傾きの除去を一度に行う遠地点の噴射はいくらですか。km/s で答えてください。`],
          a: { type: 'num', v: g.dva, rel: 0.003, unit: ['km/s', 'km/s'] },
          hint: ['Due east from latitude $\\varphi$ gives $i = \\varphi$; then the law of cosines.', '緯度 $\\varphi$ から真東に打ち上げると $i = \\varphi$ です。次に余弦定理を使います。'],
          sol: [[`$\\Delta i = ${s[2]}^\\circ$, so $\\Delta v^2 = ${n(g.va, 3)}^2 + ${n(vc(RGEO), 3)}^2 - 2(${n(g.va, 3)})(${n(vc(RGEO), 3)})\\cos ${s[2]}^\\circ$.`, `$\\Delta i = ${s[2]}^\\circ$ なので $\\Delta v^2 = ${n(g.va, 3)}^2 + ${n(vc(RGEO), 3)}^2 - 2(${n(g.va, 3)})(${n(vc(RGEO), 3)})\\cos ${s[2]}^\\circ$ です。`], [`$\\Delta v_a = ${n(g.dva, 4)}$ km/s, against $${n(vc(RGEO) - g.va, 4)}$ km/s with no plane change: the turn adds only $${n((g.dva - vc(RGEO) + g.va) * 1000, 3)}$ m/s.`, `$\\Delta v_a = ${n(g.dva, 4)}$ km/s で、面の変更がなければ $${n(vc(RGEO) - g.va, 4)}$ km/s です。回転による増加はわずか $${n((g.dva - vc(RGEO) + g.va) * 1000, 3)}$ m/s です。`]],
          set: { lat: s[2], inc: s[2], alpha: 0 },
        };
      }
      if (form === 1) {
        const s = r.pick(SITES), i = r.step(Math.ceil(s[2]) + 3, 89, 0.5), b = Math.asin(Math.cos(i * D) / Math.cos(s[2] * D)) / D;
        return {
          q: [`At what azimuth (degrees east of north, heading north-east) must a rocket leave ${s[0]} (latitude $${s[2]}^\\circ$) to reach an orbit inclined at $${n(i, 1)}^\\circ$? One decimal.`, `${s[1]}（緯度 $${s[2]}^\\circ$）から傾斜角 $${n(i, 1)}^\\circ$ の軌道に入るには、ロケットはどの方位角（北から東回りの度、北東向き）で出発しなければなりませんか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: b, tol: 0.06, unit: ['°', '°'] },
          hint: ['$\\sin\\beta = \\cos i/\\cos\\varphi$ (spherical trigonometry at the launch site).', '$\\sin\\beta = \\cos i/\\cos\\varphi$ です（発射場での球面三角法）。'],
          sol: [[`$\\sin\\beta = \\cos ${n(i, 1)}^\\circ/\\cos ${s[2]}^\\circ = ${n(Math.cos(i * D) / Math.cos(s[2] * D), 5)}$.`, `$\\sin\\beta = \\cos ${n(i, 1)}^\\circ/\\cos ${s[2]}^\\circ = ${n(Math.cos(i * D) / Math.cos(s[2] * D), 5)}$ です。`], [`$\\beta = ${n(b, 2)}^\\circ$; the eastward part of the Earth's rotation it can use is $465.1\\cos\\varphi\\sin\\beta = ${n(465.1 * Math.cos(s[2] * D) * Math.sin(b * D), 4)}$ m/s.`, `$\\beta = ${n(b, 2)}^\\circ$ です。利用できる地球の自転の東向き成分は $465.1\\cos\\varphi\\sin\\beta = ${n(465.1 * Math.cos(s[2] * D) * Math.sin(b * D), 4)}$ m/s です。`]],
          set: { lat: s[2], inc: rd1(i), alpha: 0 },
        };
      }
      const v1 = r.real(1.4, 2.2, 3), v2 = r.real(2.8, 3.4, 3), di = r.step(5, 40, 0.5), c = comb(v1, v2, di * D), sep = v2 - v1 + 2 * v2 * Math.sin((di * D) / 2);
      return {
        q: [`A burn must raise the speed from $${n(v1, 3)}$ to $${n(v2, 3)}$ km/s and turn the plane by $${n(di, 1)}^\\circ$. How much $\\Delta v$ is saved by doing both in one burn instead of speeding up first and then turning? In m/s.`, `噴射で速さを $${n(v1, 3)}$ から $${n(v2, 3)}$ km/s に上げ、軌道面を $${n(di, 1)}^\\circ$ 回さなければなりません。先に加速してから回すのではなく、両方を 1 回の噴射で行うと、どれだけ $\\Delta v$ が節約できますか。m/s で答えてください。`],
        a: { type: 'num', v: (sep - c) * 1000, rel: 0.005, unit: ['m/s', 'm/s'] },
        hint: ['Separate: $(v_2 - v_1) + 2v_2\\sin(\\Delta i/2)$. Combined: the law of cosines.', '別々なら $(v_2 - v_1) + 2v_2\\sin(\\Delta i/2)$、一緒なら余弦定理です。'],
        sol: [[`Separate: $${n(v2 - v1, 3)} + 2\\times${n(v2, 3)}\\sin ${n(di / 2, 2)}^\\circ = ${n(sep, 4)}$ km/s.`, `別々：$${n(v2 - v1, 3)} + 2\\times${n(v2, 3)}\\sin ${n(di / 2, 2)}^\\circ = ${n(sep, 4)}$ km/s です。`], [`Combined: $\\sqrt{v_1^2 + v_2^2 - 2v_1v_2\\cos\\Delta i} = ${n(c, 4)}$ km/s.`, `一緒：$\\sqrt{v_1^2 + v_2^2 - 2v_1v_2\\cos\\Delta i} = ${n(c, 4)}$ km/s です。`], [`Saving $${n((sep - c) * 1000, 4)}$ m/s: one side of a triangle is shorter than the other two together.`, `節約は $${n((sep - c) * 1000, 4)}$ m/s です。三角形の 1 辺は他の 2 辺の和より短いからです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A plane change $\\theta$ (in radians) that keeps the speed $v$ costs $\\Delta v$. Write $\\Delta v/v$ as a function of $\\theta$.', '速さ $v$ を保ったまま軌道面を $\\theta$（ラジアン）回す費用を $\\Delta v$ とします。$\\Delta v/v$ を $\\theta$ の関数として書いてください。'],
        a: { type: 'expr', v: '2*sin(t/2)', vars: ['t'], dom: { t: [0.05, 1.5] }, lhs: ['$\\Delta v/v =$', '$\\Delta v/v =$'] },
        hint: ['The law of cosines with $v_1 = v_2 = v$.', '$v_1 = v_2 = v$ として余弦定理を使います。'],
        sol: [['$\\Delta v^2 = 2v^2(1 - \\cos\\theta) = 4v^2\\sin^2(\\theta/2)$.', '$\\Delta v^2 = 2v^2(1 - \\cos\\theta) = 4v^2\\sin^2(\\theta/2)$ です。'], ['So $\\Delta v/v = 2\\sin(\\theta/2) \\approx \\theta$ for small angles: one radian of turn costs about the whole speed, and $60^\\circ$ costs exactly the whole speed.', 'したがって $\\Delta v/v = 2\\sin(\\theta/2)$ で、小さな角では $\\approx \\theta$ です。1 ラジアンの回転は速さのほぼ全部に、$60^\\circ$ はちょうど速さの全部に相当します。']],
      };
      if (form === 1) {
        const s = r.pick(SITES.filter((q) => q[2] > 20)), i = s[2] * D, r1 = RE + 300, f = (a) => { const g = gto(r1, i, a); return g.dvp + g.dva; };
        let lo = 0, hi = i; const gr = (Math.sqrt(5) - 1) / 2; for (let k = 0; k < 120; k++) { const a = hi - gr * (hi - lo), b = lo + gr * (hi - lo); if (f(a) < f(b)) hi = b; else lo = a; }
        const ab = (lo + hi) / 2;
        return {
          q: [`From ${s[0]} ($i = ${s[2]}^\\circ$) to geostationary orbit via a 300 km parking orbit, how many degrees of the plane change should be made at perigee to minimise the total $\\Delta v$? One decimal.`, `${s[1]}（$i = ${s[2]}^\\circ$）から高度 300 km の待機軌道を経て静止軌道へ行くとき、総 $\\Delta v$ を最小にするには、面の変更のうち何度を近地点で行えばよいですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: ab / D, tol: 0.15, unit: ['°', '°'] },
          hint: ['Minimise $\\Delta v_p(\\alpha) + \\Delta v_a(i - \\alpha)$, each from the law of cosines; the two derivatives must balance.', '$\\Delta v_p(\\alpha) + \\Delta v_a(i - \\alpha)$ を最小にします。どちらも余弦定理から求め、2 つの微分がつり合うところです。'],
          sol: [[`Perigee: $v_{c1} = ${n(vc(r1), 4)}$ to $v_p = ${n(gto(r1, i, 0).vp, 4)}$ km/s; apogee: $v_a = ${n(gto(r1, i, 0).va, 4)}$ to $v_{c2} = ${n(vc(RGEO), 4)}$ km/s.`, `近地点：$v_{c1} = ${n(vc(r1), 4)}$ から $v_p = ${n(gto(r1, i, 0).vp, 4)}$ km/s、遠地点：$v_a = ${n(gto(r1, i, 0).va, 4)}$ から $v_{c2} = ${n(vc(RGEO), 4)}$ km/s です。`], [`Scanning $\\alpha$ gives the minimum at $\\alpha = ${n(ab / D, 2)}^\\circ$, total $${n(f(ab), 4)}$ km/s against $${n(f(0), 4)}$ km/s with the whole turn at apogee.`, `$\\alpha$ を動かすと $\\alpha = ${n(ab / D, 2)}^\\circ$ で最小になり、総量は $${n(f(ab), 4)}$ km/s です。すべて遠地点で回すと $${n(f(0), 4)}$ km/s です。`], ['A little turn at perigee is almost free because it is small beside the large speed change there.', '近地点での少しの回転は、そこでの大きな速さの変化に比べて小さいので、ほとんどただです。']],
          set: { lat: s[2], inc: s[2], alpha: rd1(ab / D) },
        };
      }
      const sA = r.pick(SITES), sB = r.pick(SITES.filter((q) => q !== sA)), r1 = RE + 300, ga = gto(r1, sA[2] * D, 0), gb = gto(r1, sB[2] * D, 0);
      const dA = ga.dvp + ga.dva - VROT * Math.cos(sA[2] * D), dB = gb.dvp + gb.dva - VROT * Math.cos(sB[2] * D), diff = (dA - dB) * 1000;
      return {
        q: [`Counting the eastward boost from the Earth's rotation as a saving, how much more $\\Delta v$ does a geostationary mission from ${sA[0]} ($${sA[2]}^\\circ$) need than one from ${sB[0]} ($${sB[2]}^\\circ$)? Both launch due east to a 300 km parking orbit and make the whole plane change at apogee. In m/s (negative if less).`, `地球の自転による東向きの加速を節約として数えると、${sA[1]}（$${sA[2]}^\\circ$）からの静止軌道ミッションは、${sB[1]}（$${sB[2]}^\\circ$）からのものより $\\Delta v$ がどれだけ多く必要ですか。どちらも高度 300 km の待機軌道へ真東に打ち上げ、面の変更はすべて遠地点で行います。m/s で答えてください（少なければ負）。`],
        a: { type: 'num', v: diff, tol: Math.max(1, Math.abs(diff) * 0.005), unit: ['m/s', 'm/s'] },
        hint: ['Two effects: the apogee burn grows with the latitude, and the rotation boost $465.1\\cos\\varphi$ m/s shrinks with it.', '効果は 2 つあります。遠地点の噴射は緯度とともに大きくなり、自転による加速 $465.1\\cos\\varphi$ m/s は緯度とともに小さくなります。'],
        sol: [[`Apogee burns: $${n(ga.dva, 4)}$ and $${n(gb.dva, 4)}$ km/s; the perigee burns are equal.`, `遠地点の噴射は $${n(ga.dva, 4)}$ と $${n(gb.dva, 4)}$ km/s で、近地点の噴射は同じです。`], [`Rotation boosts: $${n(1000 * VROT * Math.cos(sA[2] * D), 4)}$ and $${n(1000 * VROT * Math.cos(sB[2] * D), 4)}$ m/s.`, `自転による加速は $${n(1000 * VROT * Math.cos(sA[2] * D), 4)}$ と $${n(1000 * VROT * Math.cos(sB[2] * D), 4)}$ m/s です。`], [`Difference $${n((ga.dva - gb.dva) * 1000, 4)} + ${n(1000 * VROT * (Math.cos(sB[2] * D) - Math.cos(sA[2] * D)), 4)} = ${n(diff, 4)}$ m/s; the plane change dominates, which is why geostationary launchers favour sites near the equator.`, `差は $${n((ga.dva - gb.dva) * 1000, 4)} + ${n(1000 * VROT * (Math.cos(sB[2] * D) - Math.cos(sA[2] * D)), 4)} = ${n(diff, 4)}$ m/s です。面の変更の効果が大きく、そのため静止軌道の打ち上げには赤道に近い発射場が好まれます。`]],
        set: { lat: sA[2], inc: sA[2], alpha: 0 },
      };
    },
  ];

  /* ---------------- gravity-assist ---------------- */
  const fly = (vinf, rpR) => { const e = 1 + (rpR * RJ * vinf * vinf) / MUJ; return { e, d: 2 * Math.asin(1 / e) }; };
  Q['gravity-assist'] = [
    (r) => {
      const form = r.int(0, 2), vinf = r.step(3, 12, 0.1), rp = r.step(1.5, 20, 0.5), F = fly(vinf, rp);
      if (form === 0) return {
        q: [`A spacecraft approaches Jupiter at $v_\\infty = ${n(vinf, 1)}$ km/s and passes at $r_p = ${n(rp, 1)}R_J$. What is the eccentricity of its hyperbola? $\\mu_J = 1.26687\\times10^8\\ \\mathrm{km^3/s^2}$, $R_J = 71492$ km. Four decimals.`, `宇宙機が $v_\\infty = ${n(vinf, 1)}$ km/s で木星に近づき、$r_p = ${n(rp, 1)}R_J$ を通過します。双曲線の離心率はいくらですか。$\\mu_J = 1.26687\\times10^8\\ \\mathrm{km^3/s^2}$、$R_J = 71492$ km とし、小数第 4 位まで答えてください。`],
        a: { type: 'num', v: F.e, tol: 0.00015 },
        hint: ['$e = 1 + r_pv_\\infty^2/\\mu$.', '$e = 1 + r_pv_\\infty^2/\\mu$ です。'],
        sol: [[`$r_p = ${n(rp, 1)}\\times71492 = ${n(rp * RJ, 7)}$ km.`, `$r_p = ${n(rp, 1)}\\times71492 = ${n(rp * RJ, 7)}$ km です。`], [`$e = 1 + ${n(rp * RJ, 7)}\\times${n(vinf, 1)}^2/(1.26687\\times10^8) = ${n(F.e, 5)}$: barely more than 1, so the path is sharply bent.`, `$e = 1 + ${n(rp * RJ, 7)}\\times${n(vinf, 1)}^2/(1.26687\\times10^8) = ${n(F.e, 5)}$ です。1 をわずかに上回るだけなので、経路は鋭く曲がります。`]],
        set: { vinf, rp },
      };
      if (form === 1) {
        const e = r.real(1.05, 3, 2), d = (2 * Math.asin(1 / e)) / D;
        return {
          q: [`A flyby hyperbola has eccentricity $e = ${n(e, 2)}$. Through what angle does the planet turn the spacecraft's velocity? In degrees, one decimal.`, `フライバイの双曲線の離心率が $e = ${n(e, 2)}$ です。惑星は宇宙機の速度を何度曲げますか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.06, unit: ['°', '°'] },
          hint: ['$\\sin(\\delta/2) = 1/e$.', '$\\sin(\\delta/2) = 1/e$ です。'],
          sol: [[`$\\delta/2 = \\arcsin(1/${n(e, 2)}) = ${n(d / 2, 3)}^\\circ$.`, `$\\delta/2 = \\arcsin(1/${n(e, 2)}) = ${n(d / 2, 3)}^\\circ$ です。`], [`$\\delta = ${n(d, 2)}^\\circ$; a nearly parabolic pass ($e \\to 1$) turns the velocity right round, a fast distant one hardly at all.`, `$\\delta = ${n(d, 2)}^\\circ$ です。ほぼ放物線の通過（$e \\to 1$）では速度はほぼ逆向きになり、速く遠い通過ではほとんど曲がりません。`]],
        };
      }
      return {
        q: ['During a flyby, which of these is the same before and after the encounter, measured in the planet’s frame?', 'フライバイで、惑星の座標系で測って遭遇の前後で同じなのはどれですか。'],
        a: { type: 'choice', v: 0, opts: [['The speed $v_\\infty$; only the direction changes', '速さ $v_\\infty$。向きだけが変わる'], ['The velocity vector $\\mathbf v_\\infty$', '速度ベクトル $\\mathbf v_\\infty$'], ['Nothing: the planet adds energy in its own frame', '何もない。惑星は自分の座標系でもエネルギーを加える'], ['The heliocentric speed', '太陽中心の速さ']] },
        hint: ['In the planet’s frame the planet’s field is static, so energy is conserved.', '惑星の座標系では惑星の重力場は時間変化しないので、エネルギーが保存されます。'],
        sol: [['Far from the planet the potential energy vanishes, so equal energy means equal speed: $|\\mathbf v_\\infty^{\\rm out}| = |\\mathbf v_\\infty^{\\rm in}|$.', '惑星から遠くでは位置エネルギーはゼロなので、エネルギーが等しいことは速さが等しいことを意味します：$|\\mathbf v_\\infty^{\\rm out}| = |\\mathbf v_\\infty^{\\rm in}|$。'], ['The direction is turned by $\\delta$, and that turn, added to the planet’s velocity, is what changes the heliocentric speed.', '向きは $\\delta$ だけ回り、その回転を惑星の速度に足したものが太陽中心の速さを変えます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), vinf = r.step(4, 10, 0.1), rp = r.step(2, 15, 0.5), F = fly(vinf, rp);
      if (form === 0) return {
        q: [`A spacecraft passes Jupiter with $v_\\infty = ${n(vinf, 1)}$ km/s at $r_p = ${n(rp, 1)}R_J$. By how many degrees is its velocity turned? One decimal.`, `宇宙機が $v_\\infty = ${n(vinf, 1)}$ km/s、$r_p = ${n(rp, 1)}R_J$ で木星を通過します。速度は何度曲げられますか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: F.d / D, tol: 0.06, unit: ['°', '°'] },
        hint: ['First $e = 1 + r_pv_\\infty^2/\\mu_J$, then $\\sin(\\delta/2) = 1/e$.', 'まず $e = 1 + r_pv_\\infty^2/\\mu_J$、次に $\\sin(\\delta/2) = 1/e$ です。'],
        sol: [[`$e = 1 + ${n(rp * RJ, 7)}\\times${n(vinf, 1)}^2/1.26687\\times10^8 = ${n(F.e, 5)}$.`, `$e = 1 + ${n(rp * RJ, 7)}\\times${n(vinf, 1)}^2/1.26687\\times10^8 = ${n(F.e, 5)}$ です。`], [`$\\delta = 2\\arcsin(1/${n(F.e, 5)}) = ${n(F.d / D, 2)}^\\circ$.`, `$\\delta = 2\\arcsin(1/${n(F.e, 5)}) = ${n(F.d / D, 2)}^\\circ$ です。`]],
        set: { vinf, rp },
      };
      if (form === 1) {
        const vo = [VJ - vinf * Math.cos(F.d), -vinf * Math.sin(F.d)], s = Math.hypot(...vo);
        return {
          q: [`A spacecraft meets Jupiter (orbital speed $V_p = 13.07$ km/s) head-on from ahead, its $\\mathbf v_\\infty$ pointing exactly opposite to $\\mathbf V_p$ with $v_\\infty = ${n(vinf, 1)}$ km/s, and passes at $r_p = ${n(rp, 1)}R_J$. What is its heliocentric speed afterwards? In km/s.`, `宇宙機が木星（公転速度 $V_p = 13.07$ km/s）に前方から出会います。その $\\mathbf v_\\infty$ は $\\mathbf V_p$ とちょうど逆向きで $v_\\infty = ${n(vinf, 1)}$ km/s、通過距離は $r_p = ${n(rp, 1)}R_J$ です。通過後の太陽中心の速さはいくらですか。km/s で答えてください。`],
          a: { type: 'num', v: s, rel: 0.003, unit: ['km/s', 'km/s'] },
          hint: ['Turn $\\mathbf v_\\infty$ by $\\delta$ and add $\\mathbf V_p$.', '$\\mathbf v_\\infty$ を $\\delta$ 回して $\\mathbf V_p$ を足します。'],
          sol: [[`$e = ${n(F.e, 5)}$, $\\delta = ${n(F.d / D, 2)}^\\circ$.`, `$e = ${n(F.e, 5)}$、$\\delta = ${n(F.d / D, 2)}^\\circ$ です。`], [`$\\mathbf v_\\infty^{\\rm out} = ${n(vinf, 1)}(-\\cos\\delta, -\\sin\\delta)$, so $\\mathbf v = (${n(vo[0], 4)}, ${n(vo[1], 4)})$ km/s.`, `$\\mathbf v_\\infty^{\\rm out} = ${n(vinf, 1)}(-\\cos\\delta, -\\sin\\delta)$ なので $\\mathbf v = (${n(vo[0], 4)}, ${n(vo[1], 4)})$ km/s です。`], [`$|\\mathbf v| = ${n(s, 4)}$ km/s, up from $${n(VJ - vinf, 2)}$ km/s, with $|\\mathbf v_\\infty|$ unchanged.`, `$|\\mathbf v| = ${n(s, 4)}$ km/s で、$${n(VJ - vinf, 2)}$ km/s から増えています。$|\\mathbf v_\\infty|$ は変わりません。`]],
          set: { vinf, rp, phi: 180 },
        };
      }
      const phi = r.step(20, 340, 10), s = r.int(0, 1), sg = s ? -1 : 1, po = phi * D + sg * F.d, dE = VJ * vinf * (Math.cos(po) - Math.cos(phi * D));
      return {
        q: [`At Jupiter ($V_p = 13.07$ km/s along $+x$), a spacecraft arrives with $v_\\infty = ${n(vinf, 1)}$ km/s at $${phi}^\\circ$ from $+x$, and the flyby turns $\\mathbf v_\\infty$ ${s ? 'clockwise' : 'anticlockwise'} by $\\delta = ${n(F.d / D, 2)}^\\circ$. By how much does its specific orbital energy about the Sun change? In $\\mathrm{km^2/s^2}$.`, `木星（$V_p = 13.07$ km/s、$+x$ 方向）に、宇宙機が $v_\\infty = ${n(vinf, 1)}$ km/s、$+x$ から $${phi}^\\circ$ の向きで到着し、フライバイで $\\mathbf v_\\infty$ が${s ? '時計回り' : '反時計回り'}に $\\delta = ${n(F.d / D, 2)}^\\circ$ 回されます。太陽のまわりの比軌道エネルギーはどれだけ変わりますか。$\\mathrm{km^2/s^2}$ で答えてください。`],
        a: { type: 'num', v: dE, tol: Math.max(0.05, Math.abs(dE) * 0.004), unit: ['km²/s²', 'km²/s²'] },
        hint: ['$\\Delta E = \\mathbf V_p\\cdot(\\mathbf v_\\infty^{\\rm out} - \\mathbf v_\\infty^{\\rm in})$: only the $x$ parts matter.', '$\\Delta E = \\mathbf V_p\\cdot(\\mathbf v_\\infty^{\\rm out} - \\mathbf v_\\infty^{\\rm in})$ です。$x$ 成分だけが効きます。'],
        sol: [[`Outgoing direction $${phi}^\\circ ${s ? '-' : '+'} ${n(F.d / D, 2)}^\\circ = ${n(((po / D) % 360 + 360) % 360, 2)}^\\circ$.`, `出ていく向きは $${phi}^\\circ ${s ? '-' : '+'} ${n(F.d / D, 2)}^\\circ = ${n(((po / D) % 360 + 360) % 360, 2)}^\\circ$ です。`], [`$\\Delta E = 13.07\\times${n(vinf, 1)}\\,(\\cos${n(((po / D) % 360 + 360) % 360, 2)}^\\circ - \\cos${phi}^\\circ) = ${n(dE, 4)}\\ \\mathrm{km^2/s^2}$.`, `$\\Delta E = 13.07\\times${n(vinf, 1)}\\,(\\cos${n(((po / D) % 360 + 360) % 360, 2)}^\\circ - \\cos${phi}^\\circ) = ${n(dE, 4)}\\ \\mathrm{km^2/s^2}$ です。`], dE > 0 ? ['Positive: the turn swung $\\mathbf v_\\infty$ toward the planet’s motion, and the spacecraft leaves faster.', '正です。回転によって $\\mathbf v_\\infty$ が惑星の運動の向きへ振られ、宇宙機は速くなって出ていきます。'] : ['Negative: the turn swung $\\mathbf v_\\infty$ against the planet’s motion, and the spacecraft leaves slower, as a probe bound for Mercury wants.', '負です。回転によって $\\mathbf v_\\infty$ が惑星の運動と逆向きへ振られ、宇宙機は遅くなって出ていきます。水星へ向かう探査機が望むのはこちらです。']],
        set: { vinf, rp, phi, side: s },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const vinf = r.step(4, 12, 0.1), dd = r.step(60, 150, 5), e = 1 / Math.sin((dd * D) / 2), rp = ((e - 1) * MUJ) / (vinf * vinf) / RJ;
        return {
          q: [`A mission designer wants Jupiter to turn a $v_\\infty = ${n(vinf, 1)}$ km/s approach through $${dd}^\\circ$. At what periapsis distance must the spacecraft pass? In Jupiter radii.`, `ミッション設計者が、$v_\\infty = ${n(vinf, 1)}$ km/s の接近を木星に $${dd}^\\circ$ 曲げてもらいたいと考えています。宇宙機はどの近点距離を通らなければなりませんか。木星半径単位で答えてください。`],
          a: { type: 'num', v: rp, rel: 0.004, unit: ['Jupiter radii', '木星半径'] },
          hint: ['Invert: $e = 1/\\sin(\\delta/2)$, then $r_p = (e - 1)\\mu/v_\\infty^2$.', '逆に解きます。$e = 1/\\sin(\\delta/2)$、次に $r_p = (e - 1)\\mu/v_\\infty^2$ です。'],
          sol: [[`$e = 1/\\sin ${n(dd / 2, 1)}^\\circ = ${n(e, 5)}$.`, `$e = 1/\\sin ${n(dd / 2, 1)}^\\circ = ${n(e, 5)}$ です。`], [`$r_p = ${n(e - 1, 5)}\\times1.26687\\times10^8/${n(vinf, 1)}^2 = ${n(rp * RJ, 6)}$ km $= ${n(rp, 4)}R_J$. ${rp < 1 ? 'That is inside the planet: this turn is impossible at this speed.' : 'Any closer and the turn would be larger.'}`, `$r_p = ${n(e - 1, 5)}\\times1.26687\\times10^8/${n(vinf, 1)}^2 = ${n(rp * RJ, 6)}$ km $= ${n(rp, 4)}R_J$ です。${rp < 1 ? 'これは惑星の内部です。この速さではこの回転は不可能です。' : 'これより近いと、回転はもっと大きくなります。'}`]],
          set: rp >= 1.1 && rp <= 30 ? { vinf, rp: rd1(rp) } : { vinf },
        };
      }
      if (form === 1) {
        const vinf = r.step(5, 12, 0.5), F = fly(vinf, 1.1), dv = 2 * vinf * Math.sin(F.d / 2), vmax = Math.hypot(VJ - vinf * Math.cos(F.d), vinf * Math.sin(F.d)), esc = Math.SQRT2 * VJ;
        return {
          q: [`A spacecraft meets Jupiter head-on from ahead ($\\mathbf v_\\infty$ opposite to $\\mathbf V_p$, $V_p = 13.07$ km/s) with $v_\\infty = ${n(vinf, 1)}$ km/s and skims the cloud tops at $r_p = 1.1R_J$. Does it leave on a path that escapes the Sun? The solar escape speed there is $\\sqrt2V_p$.`, `宇宙機が前方から木星に出会い（$\\mathbf v_\\infty$ は $\\mathbf V_p$ と逆向き、$V_p = 13.07$ km/s）、$v_\\infty = ${n(vinf, 1)}$ km/s で雲頂すれすれの $r_p = 1.1R_J$ を通ります。太陽系を脱出する経路で出ていきますか。そこでの太陽系脱出速度は $\\sqrt2V_p$ です。`],
          a: { type: 'choice', fixed: true, v: vmax > esc ? 0 : 1, opts: [['Yes, it escapes the Sun', 'はい、太陽系を脱出する'], ['No, it stays bound to the Sun', 'いいえ、太陽に束縛されたまま']] },
          hint: ['Find $\\delta$ for the closest pass, turn $\\mathbf v_\\infty$, add $\\mathbf V_p$ and compare with 18.48 km/s.', '最も近い通過での $\\delta$ を求め、$\\mathbf v_\\infty$ を回して $\\mathbf V_p$ を足し、18.48 km/s と比べます。'],
          sol: [[`$e = ${n(F.e, 5)}$, $\\delta = ${n(F.d / D, 2)}^\\circ$, so $|\\Delta\\mathbf v| = 2v_\\infty\\sin(\\delta/2) = ${n(dv, 4)}$ km/s.`, `$e = ${n(F.e, 5)}$、$\\delta = ${n(F.d / D, 2)}^\\circ$ なので $|\\Delta\\mathbf v| = 2v_\\infty\\sin(\\delta/2) = ${n(dv, 4)}$ km/s です。`], [`Heliocentric speed afterwards $${n(vmax, 4)}$ km/s against $\\sqrt2\\times13.07 = ${n(esc, 4)}$ km/s.`, `通過後の太陽中心の速さは $${n(vmax, 4)}$ km/s、$\\sqrt2\\times13.07 = ${n(esc, 4)}$ km/s と比べます。`], [vmax > esc ? 'It escapes: Jupiter has thrown it out of the solar system.' : 'Still bound, but on a much larger orbit than before.', vmax > esc ? '脱出します。木星が太陽系の外へ投げ出しました。' : 'まだ束縛されていますが、以前よりずっと大きな軌道に乗っています。']],
          set: { vinf, rp: 1.1, phi: 180 },
        };
      }
      return {
        q: ['Write the turn angle $\\delta$ of a flyby (in radians) as a function of $x = r_pv_\\infty^2/\\mu$.', 'フライバイで曲がる角 $\\delta$（ラジアン）を $x = r_pv_\\infty^2/\\mu$ の関数として書いてください。'],
        a: { type: 'expr', v: '2*asin(1/(1+x))', vars: ['x'], dom: { x: [0.05, 3] }, lhs: ['$\\delta =$', '$\\delta =$'] },
        hint: ['Combine $e = 1 + r_pv_\\infty^2/\\mu$ with $\\sin(\\delta/2) = 1/e$.', '$e = 1 + r_pv_\\infty^2/\\mu$ と $\\sin(\\delta/2) = 1/e$ を組み合わせます。'],
        sol: [['$e = 1 + x$, so $\\sin(\\delta/2) = 1/(1 + x)$.', '$e = 1 + x$ なので $\\sin(\\delta/2) = 1/(1 + x)$ です。'], ['$\\delta = 2\\arcsin\\bigl(1/(1 + x)\\bigr)$: it tends to $\\pi$ as $x \\to 0$ (slow, close passes reverse the velocity) and to $2/x$ for large $x$.', '$\\delta = 2\\arcsin\\bigl(1/(1 + x)\\bigr)$ です。$x \\to 0$ で $\\pi$ に近づき（遅く近い通過では速度が逆向きになります）、$x$ が大きいと $2/x$ に近づきます。']],
      };
    },
  ];
})();
