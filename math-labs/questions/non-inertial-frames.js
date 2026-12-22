'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, D2R = PI / 180, R2D = 180 / PI;
  const f2 = (x) => n(x, 2), f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const SID = 23.9345, RATE = 360 / SID, LDAY = 24.8412, RE = 6.371e6, MM = 0.0123, RD = 3;
  const P2 = (c) => 1.5 * c * c - 0.5;

  /* ---------------- nif-carousel: the merry-go-round ---------------- */
  Q['nif-carousel'] = [
    (r) => {
      const form = r.int(0, 2), om = r.pick([0.4, 0.5, 0.6, 0.8, 1, 1.2]);
      if (form === 0) {
        const u = r.pick([1, 1.5, 2, 2.5, 3, 4]), a = 2 * om * u;
        return {
          q: [`A merry-go-round turns at $\\Omega = ${n(om)}$ rad/s. A puck moves across it at $${n(u)}$ m/s relative to the deck. How large is its Coriolis acceleration?`, `メリーゴーラウンドが $\\Omega = ${n(om)}$ rad/s で回っています。パックが床に対して $${n(u)}$ m/s で動いています。コリオリ加速度の大きさはいくつですか。`],
          a: { type: 'num', v: a, unit: ['m/s²', 'm/s²'] },
          hint: ['The Coriolis acceleration is $-2\\boldsymbol\\Omega\\times\\mathbf v\'$, and here $\\boldsymbol\\Omega$ is perpendicular to the deck.', 'コリオリ加速度は $-2\\boldsymbol\\Omega\\times\\mathbf v\'$ で、ここでは $\\boldsymbol\\Omega$ は床に垂直です。'],
          sol: [[`Since $\\boldsymbol\\Omega\\perp\\mathbf v'$, $|2\\boldsymbol\\Omega\\times\\mathbf v'| = 2\\Omega v' = 2\\times${n(om)}\\times${n(u)} = ${f2(a)}$ m/s².`, `$\\boldsymbol\\Omega\\perp\\mathbf v'$ なので $|2\\boldsymbol\\Omega\\times\\mathbf v'| = 2\\Omega v' = 2\\times${n(om)}\\times${n(u)} = ${f2(a)}$ m/s² です。`], ['It points at right angles to the velocity, to the right for a counterclockwise turn, so it bends the path without changing the speed.', '速度に直角で、反時計回りの回転では右向きなので、速さを変えずに経路を曲げます。']],
          set: { om, u, r0: 0, ang: 0, tau: 0 },
        };
      }
      if (form === 1) {
        const rr = r.pick([0.5, 1, 1.5, 2, 2.5, 3]), a = om * om * rr;
        return {
          q: [`On a merry-go-round turning at $\\Omega = ${n(om)}$ rad/s, how large is the centrifugal acceleration at $${n(rr)}$ m from the axis?`, `$\\Omega = ${n(om)}$ rad/s で回るメリーゴーラウンドの上で、軸から $${n(rr)}$ m の点での遠心加速度の大きさはいくつですか。`],
          a: { type: 'num', v: a, unit: ['m/s²', 'm/s²'] },
          hint: ['The centrifugal acceleration is $\\Omega^2 r$, pointing away from the axis.', '遠心加速度は $\\Omega^2 r$ で、軸から外を向きます。'],
          sol: [[`$\\Omega^2 r = ${n(om)}^2\\times${n(rr)} = ${f3(a)}$ m/s².`, `$\\Omega^2 r = ${n(om)}^2\\times${n(rr)} = ${f3(a)}$ m/s² です。`], ['It is the centripetal acceleration a body needs to go round with the deck, seen from the deck as a push outward.', 'これは床とともに回るのに必要な向心加速度で、床から見ると外向きの押しとして現れます。']],
        };
      }
      const r0 = r.pick([1, 1.5, 2, 2.5]), v = om * r0;
      return {
        q: [`A rider stands $${n(r0)}$ m from the axis of a merry-go-round turning at $\\Omega = ${n(om)}$ rad/s. At what speed does the rider move over the ground?`, `$\\Omega = ${n(om)}$ rad/s で回るメリーゴーラウンドの軸から $${n(r0)}$ m のところに乗り手が立っています。地面に対する乗り手の速さはいくつですか。`],
        a: { type: 'num', v, unit: ['m/s', 'm/s'] },
        hint: ['A point of a turning body moves at $|\\boldsymbol\\Omega\\times\\mathbf r|$.', '回る物体の点は $|\\boldsymbol\\Omega\\times\\mathbf r|$ の速さで動きます。'],
        sol: [[`$v = \\Omega r_0 = ${n(om)}\\times${n(r0)} = ${f2(v)}$ m/s, along the rim direction.`, `$v = \\Omega r_0 = ${n(om)}\\times${n(r0)} = ${f2(v)}$ m/s で、縁に沿った向きです。`], ['Anything the rider throws keeps this velocity as well as the throw, which is why aiming at the center misses.', '乗り手が投げたものは投げた速度に加えてこの速度も保つので、中心を狙うと外れます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), om = r.pick([0.4, 0.5, 0.6, 0.8, 1]);
      if (form === 0) {
        const u = r.pick([1.5, 2, 2.5, 3, 4]), t1 = RD / u, th = om * t1 * R2D;
        return {
          q: [`A puck is pushed from the center of a merry-go-round of radius 3 m, turning at $\\Omega = ${n(om)}$ rad/s, at $${n(u)}$ m/s relative to the deck. Through what angle (degrees) does the deck turn before the puck reaches the rim?`, `$\\Omega = ${n(om)}$ rad/s で回る半径 3 m のメリーゴーラウンドの中心から、パックを床に対して $${n(u)}$ m/s で押し出します。パックが縁に着くまでに床は何度回りますか。`],
          a: { type: 'num', v: th, unit: ['°', '°'] },
          hint: ['From the center the ground velocity equals the relative velocity, since $\\boldsymbol\\Omega\\times\\mathbf 0 = \\mathbf 0$, and the path over the ground is a straight radius.', '中心では $\\boldsymbol\\Omega\\times\\mathbf 0 = \\mathbf 0$ なので地面に対する速度は相対速度と同じで、地面に対する経路はまっすぐな半径です。'],
          sol: [[`The puck reaches the rim after $t_1 = 3/${n(u)} = ${f3(t1)}$ s.`, `パックは $t_1 = 3/${n(u)} = ${f3(t1)}$ 秒で縁に着きます。`], [`The deck turns by $\\Omega t_1 = ${f3(om * t1)}$ rad $= ${f2(th)}^\\circ$, so on the deck the exit point lies that far behind the direction of the push: the trail is a spiral.`, `床は $\\Omega t_1 = ${f3(om * t1)}$ rad $= ${f2(th)}^\\circ$ 回るので、床の上での出口は押した向きからその分だけ後ろにずれます。跡はらせんです。`]],
          set: { om, u, r0: 0, ang: 0, tau: 1 },
        };
      }
      if (form === 1) {
        const u = r.pick([1, 1.5, 2, 2.5]), rr = r.pick([1, 2, 3]), v = Math.sqrt(u * u + om * om * rr * rr);
        return {
          q: [`A puck pushed from the center of a frictionless merry-go-round at $${n(u)}$ m/s relative to the deck reaches $r = ${n(rr)}$ m. The deck turns at $\\Omega = ${n(om)}$ rad/s. How fast is it moving relative to the deck there?`, `摩擦のないメリーゴーラウンドの中心から床に対して $${n(u)}$ m/s で押し出したパックが $r = ${n(rr)}$ m に達します。床は $\\Omega = ${n(om)}$ rad/s で回っています。そこでの床に対する速さはいくつですか。`],
          a: { type: 'num', v, unit: ['m/s', 'm/s'] },
          hint: ['In the turning frame $\\tfrac12 v\'^2 - \\tfrac12\\Omega^2 r^2$ is conserved.', '回転座標系では $\\tfrac12 v\'^2 - \\tfrac12\\Omega^2 r^2$ が保存されます。'],
          sol: [[`The Coriolis force does no work, and the centrifugal force has potential energy $-\\tfrac12\\Omega^2r^2$ per unit mass, so $\\tfrac12v'^2 - \\tfrac12\\Omega^2r^2 = \\tfrac12u^2$.`, `コリオリ力は仕事をせず、遠心力は単位質量あたりポテンシャルエネルギー $-\\tfrac12\\Omega^2r^2$ をもつので、$\\tfrac12v'^2 - \\tfrac12\\Omega^2r^2 = \\tfrac12u^2$ です。`], [`$v' = \\sqrt{${n(u)}^2 + ${n(om)}^2\\times${n(rr)}^2} = ${f3(v)}$ m/s. From the ground the speed never changed; relative to the deck the puck gained the rim speed it does not share.`, `$v' = \\sqrt{${n(u)}^2 + ${n(om)}^2\\times${n(rr)}^2} = ${f3(v)}$ m/s です。地面から見ると速さは変わっていません。床に対しては、パックがもたない縁の速さの分だけ速くなったのです。`]],
          ...(rr === 3 ? { set: { om, u, r0: 0, ang: 0, tau: 1 } } : {}),
        };
      }
      const r0 = r.pick([2, 2.5, 2.8]), u = r.pick([2, 2.5, 3, 4]), vt = om * r0, d = (r0 * vt) / Math.hypot(u, vt);
      return {
        q: [`A rider $${n(r0)}$ m from the axis of a merry-go-round turning at $\\Omega = ${n(om)}$ rad/s slides a puck straight at the center at $${n(u)}$ m/s relative to the deck. By how much does it miss the center (closest distance, in m)?`, `$\\Omega = ${n(om)}$ rad/s で回るメリーゴーラウンドの軸から $${n(r0)}$ m の乗り手が、床に対して $${n(u)}$ m/s で中心をまっすぐ狙ってパックをすべらせます。パックは中心からどれだけ離れたところを通りますか（最も近い距離、m）。`],
        a: { type: 'num', v: d, unit: ['m', 'm'] },
        hint: ['Over the ground the puck moves in a straight line with velocity $\\mathbf u + \\boldsymbol\\Omega\\times\\mathbf r_0$.', '地面に対してパックは速度 $\\mathbf u + \\boldsymbol\\Omega\\times\\mathbf r_0$ で直線上を動きます。'],
        sol: [[`The ground velocity has $${n(u)}$ m/s toward the center and $\\Omega r_0 = ${f2(vt)}$ m/s sideways, at speed $${f3(Math.hypot(u, vt))}$ m/s.`, `地面に対する速度は中心向きに $${n(u)}$ m/s、横向きに $\\Omega r_0 = ${f2(vt)}$ m/s で、速さは $${f3(Math.hypot(u, vt))}$ m/s です。`], [`The distance of the line from the center is $r_0\\times\\dfrac{\\Omega r_0}{|\\mathbf v|} = ${n(r0)}\\times\\dfrac{${f2(vt)}}{${f3(Math.hypot(u, vt))}} = ${f3(d)}$ m. From the ride the miss looks like a Coriolis curve to the right.`, `直線と中心の距離は $r_0\\times\\dfrac{\\Omega r_0}{|\\mathbf v|} = ${n(r0)}\\times\\dfrac{${f2(vt)}}{${f3(Math.hypot(u, vt))}} = ${f3(d)}$ m です。乗り物から見ると、この外れは右へのコリオリの曲がりに見えます。`]],
        set: { om, r0, u, ang: 180, tau: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2), om = r.pick([0.5, 0.6, 0.8, 1]);
      if (form === 0) {
        const u = r.pick([1.5, 2, 2.5, 4]);
        return {
          q: [`A puck is pushed from the center of a merry-go-round turning counterclockwise at $\\Omega = ${n(om)}$ rad/s, at $${n(u)}$ m/s relative to the deck along the deck's $x'$ axis. Its trail on the deck is a curve $\\theta' = f(r')$ in polar coordinates of the deck. Give $\\theta'(r)$.`, `反時計回りに $\\Omega = ${n(om)}$ rad/s で回るメリーゴーラウンドの中心から、床の $x'$ 軸に沿って床に対して $${n(u)}$ m/s でパックを押し出します。床の上の跡は床の極座標で $\\theta' = f(r')$ という曲線です。$\\theta'(r)$ を答えてください。`],
          a: { type: 'expr', v: `-${om}*r/${u}`, vars: ['r'], dom: { r: [0.2, 2.9] }, lhs: ["$\\theta'(r) =$", "$\\theta'(r) =$"] },
          hint: ['Over the ground the puck runs out along a fixed radius at speed $u$; the deck turns under it.', '地面に対してパックは固定された半径に沿って速さ $u$ で出ていき、その下で床が回ります。'],
          sol: [['Over the ground $r = ut$ at a fixed angle $0$, while the deck has turned by $\\Omega t$.', '地面に対しては一定の角度 $0$ で $r = ut$ で、その間に床は $\\Omega t$ 回ります。'], [`So on the deck $\\theta' = -\\Omega t = -\\Omega r/u = -${n(om)}r/${n(u)}$: an Archimedean spiral, wound backward against the rotation.`, `したがって床の上では $\\theta' = -\\Omega t = -\\Omega r/u = -${n(om)}r/${n(u)}$ で、回転と逆向きに巻くアルキメデスのらせんです。`]],
          set: { om, u, r0: 0, ang: 0, tau: 1 },
        };
      }
      if (form === 1) {
        const r0 = r.pick([1.5, 2, 2.5]), u = r.pick([2.5, 3, 4, 5]), dev = Math.asin((om * r0) / u) * R2D;
        return {
          q: [`A rider $${n(r0)}$ m from the axis of a merry-go-round turning counterclockwise at $\\Omega = ${n(om)}$ rad/s wants a puck, slid at $${n(u)}$ m/s relative to the deck, to pass exactly over the center. By what angle (degrees) must the aim be turned away from the line to the center?`, `反時計回りに $\\Omega = ${n(om)}$ rad/s で回るメリーゴーラウンドの軸から $${n(r0)}$ m の乗り手が、床に対して $${n(u)}$ m/s ですべらせたパックをちょうど中心の上を通らせたいと思います。中心への線から何度ずらして狙う必要がありますか。`],
          a: { type: 'num', v: dev, unit: ['°', '°'] },
          hint: ['The ground velocity $\\mathbf u + \\boldsymbol\\Omega\\times\\mathbf r_0$ must point at the center, so the sideways part of $\\mathbf u$ must cancel $\\Omega r_0$.', '地面に対する速度 $\\mathbf u + \\boldsymbol\\Omega\\times\\mathbf r_0$ が中心を向く必要があるので、$\\mathbf u$ の横向きの成分が $\\Omega r_0$ を打ち消さなければなりません。'],
          sol: [[`The deck carries the rider sideways at $\\Omega r_0 = ${f2(om * r0)}$ m/s, so the throw needs a sideways part $u\\sin\\alpha = ${f2(om * r0)}$ m/s the other way.`, `床は乗り手を横向きに $\\Omega r_0 = ${f2(om * r0)}$ m/s で運ぶので、投げる速度には逆向きの横成分 $u\\sin\\alpha = ${f2(om * r0)}$ m/s が必要です。`], [`$\\alpha = \\arcsin(${f2(om * r0)}/${n(u)}) = ${f2(dev)}^\\circ$, aimed against the rotation. If $\\Omega r_0 > u$ no aim works: the rider cannot cancel the deck's motion.`, `$\\alpha = \\arcsin(${f2(om * r0)}/${n(u)}) = ${f2(dev)}^\\circ$ で、回転と逆の側へ狙います。$\\Omega r_0 > u$ ならどう狙ってもだめで、乗り手は床の運動を打ち消せません。`]],
          set: { om, r0, u, ang: Math.round(180 + dev) % 360, tau: 1 },
        };
      }
      const cw = r.chance(0.5);
      return {
        q: [`Seen from a merry-go-round that turns ${cw ? 'clockwise' : 'counterclockwise'} seen from above, which way does the Coriolis force bend a puck sliding across it?`, `上から見て${cw ? '時計回り' : '反時計回り'}に回るメリーゴーラウンドから見ると、その上をすべるパックはコリオリ力でどちらに曲がりますか。`],
        a: { type: 'choice', opts: [['To its right', '進む向きの右'], ['To its left', '進む向きの左'], ['Toward the axis', '軸の方'], ['Not at all, if it moves radially', '半径方向に動くなら曲がらない']], v: cw ? 1 : 0, fixed: true },
        hint: ['Take $\\boldsymbol\\Omega$ along the axis by the right-hand rule and compute $-2\\boldsymbol\\Omega\\times\\mathbf v\'$.', '右手の法則で $\\boldsymbol\\Omega$ を軸に沿ってとり、$-2\\boldsymbol\\Omega\\times\\mathbf v\'$ を計算します。'],
        sol: [[cw ? 'Clockwise from above means $\\boldsymbol\\Omega$ points down, so $-2\\boldsymbol\\Omega\\times\\mathbf v\'$ is $\\mathbf v\'$ turned a quarter turn counterclockwise: to the left.' : 'Counterclockwise from above means $\\boldsymbol\\Omega$ points up, so $-2\\boldsymbol\\Omega\\times\\mathbf v\'$ is $\\mathbf v\'$ turned a quarter turn clockwise: to the right.', cw ? '上から見て時計回りなら $\\boldsymbol\\Omega$ は下向きなので、$-2\\boldsymbol\\Omega\\times\\mathbf v\'$ は $\\mathbf v\'$ を反時計回りに 4 分の 1 回転させた向き、つまり左です。' : '上から見て反時計回りなら $\\boldsymbol\\Omega$ は上向きなので、$-2\\boldsymbol\\Omega\\times\\mathbf v\'$ は $\\mathbf v\'$ を時計回りに 4 分の 1 回転させた向き、つまり右です。'], ['The direction does not depend on which way the puck moves, radially included. This is why storms turn counterclockwise in the northern hemisphere, where the Earth turns counterclockwise under them, and clockwise in the southern.', 'この向きはパックがどちらに動くかによらず、半径方向でも同じです。これが、地球が下で反時計回りに回る北半球で嵐が反時計回りに、南半球で時計回りに渦を巻く理由です。']],
        ...(cw ? {} : { set: { om, r0: 0, u: 2, ang: 0, tau: 1 } }),
      };
    },
  ];

  /* ---------------- nif-foucault: the Foucault pendulum ---------------- */
  const PLACES = [['Paris', 'パリ', 48.85], ['London', 'ロンドン', 51.51], ['Tokyo', '東京', 35.68], ['Melbourne', 'メルボルン', -37.81], ['Singapore', 'シンガポール', 1.35], ['Oslo', 'オスロ', 59.91], ['Cape Town', 'ケープタウン', -33.92], ['Quito', 'キト', -0.18]];
  Q['nif-foucault'] = [
    (r) => {
      const form = r.int(0, 2), pl = r.pick(PLACES), lat = pl[2], s = Math.sin(lat * D2R);
      if (form === 0) return {
        q: [`At what rate (degrees per hour) does the swing plane of a Foucault pendulum in ${pl[0]} (latitude ${n(Math.abs(lat))}° ${lat >= 0 ? 'N' : 'S'}) turn? Give the size of the rate.`, `${pl[1]}（${lat >= 0 ? '北緯' : '南緯'} ${n(Math.abs(lat))}°）のフーコーの振り子の振動面は、1 時間に何度回りますか。速さの大きさを答えてください。`],
        a: { type: 'num', v: RATE * Math.abs(s), unit: ['° per hour', '°/時'] },
        hint: ['The plane turns at $\\Omega\\sin\\varphi$, with $\\Omega = 360^\\circ$ per sidereal day of 23.93 h.', '振動面は $\\Omega\\sin\\varphi$ で回ります。$\\Omega$ は恒星日 23.93 時間あたり $360^\\circ$ です。'],
        sol: [[`$\\Omega = 360^\\circ/23.93\\ \\text{h} = 15.04^\\circ$ per hour.`, `$\\Omega = 360^\\circ/23.93\\ \\text{時間} = 15.04^\\circ$/時です。`], [`$|\\Omega\\sin\\varphi| = 15.04\\times${f4(Math.abs(s))} = ${f2(RATE * Math.abs(s))}^\\circ$ per hour, ${lat >= 0 ? 'clockwise' : 'counterclockwise'} seen from above.`, `$|\\Omega\\sin\\varphi| = 15.04\\times${f4(Math.abs(s))} = ${f2(RATE * Math.abs(s))}^\\circ$/時で、上から見て${lat >= 0 ? '時計回り' : '反時計回り'}です。`]],
        set: { lat: Math.round(lat * 20) / 20 },
      };
      if (form === 1) return {
        q: [`How many hours does the swing plane of a Foucault pendulum in ${pl[0]} (latitude ${n(Math.abs(lat))}°) take to make one full turn?`, `${pl[1]}（緯度 ${n(Math.abs(lat))}°）のフーコーの振り子の振動面が一回転するのに何時間かかりますか。`],
        a: { type: 'num', v: SID / Math.abs(s), unit: ['h', '時間'] },
        hint: ['One turn takes a sidereal day divided by $|\\sin\\varphi|$.', '一回転には恒星日を $|\\sin\\varphi|$ で割った時間がかかります。'],
        sol: [[`$T = 23.93\\ \\text{h}/|\\sin\\varphi| = 23.93/${f4(Math.abs(s))}$.`, `$T = 23.93\\ \\text{時間}/|\\sin\\varphi| = 23.93/${f4(Math.abs(s))}$ です。`], [`$T = ${f2(SID / Math.abs(s))}$ h. ${Math.abs(lat) < 5 ? 'So near the equator the plane hardly turns at all.' : 'Only at the poles is it a single sidereal day.'}`, `$T = ${f2(SID / Math.abs(s))}$ 時間です。${Math.abs(lat) < 5 ? '赤道の近くでは振動面はほとんど回りません。' : 'ちょうど恒星日 1 日になるのは極だけです。'}`]],
        set: { lat: Math.round(lat * 20) / 20 },
      };
      const south = lat < 0;
      return {
        q: [`Seen from above, which way does the swing plane of a Foucault pendulum in ${pl[0]} turn?`, `上から見ると、${pl[1]}のフーコーの振り子の振動面はどちらに回りますか。`],
        a: { type: 'choice', opts: [['Clockwise', '時計回り'], ['Counterclockwise', '反時計回り'], ['It does not turn', '回らない']], v: Math.abs(lat) < 1 ? 2 : south ? 1 : 0, fixed: true },
        hint: ['The plane turns at $\\Omega\\sin\\varphi$, clockwise seen from above when this is positive.', '振動面は $\\Omega\\sin\\varphi$ で回り、これが正なら上から見て時計回りです。'],
        sol: [[Math.abs(lat) < 1 ? `At latitude ${n(lat)}°, $\\sin\\varphi\\approx${f4(s)}$: essentially no turning.` : `$\\sin\\varphi = ${f4(s)}$ is ${south ? 'negative' : 'positive'}.`, Math.abs(lat) < 1 ? `緯度 ${n(lat)}° では $\\sin\\varphi\\approx${f4(s)}$ で、実質的に回りません。` : `$\\sin\\varphi = ${f4(s)}$ は${south ? '負' : '正'}です。`], [Math.abs(lat) < 1 ? 'On the equator the local vertical does not turn about itself as the Earth spins, so the plane stays fixed relative to the ground.' : south ? 'In the southern hemisphere the ground turns clockwise under the pendulum, so the plane turns counterclockwise relative to it.' : 'In the northern hemisphere the ground turns counterclockwise under the pendulum, so the plane turns clockwise relative to it.', Math.abs(lat) < 1 ? '赤道では地球が自転しても局所的な鉛直方向がそれ自身のまわりに回らないので、振動面は地面に対して固定されたままです。' : south ? '南半球では振り子の下で地面が時計回りに回るので、振動面は地面に対して反時計回りに回ります。' : '北半球では振り子の下で地面が反時計回りに回るので、振動面は地面に対して時計回りに回ります。']],
        set: { lat: Math.round(lat * 20) / 20 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T = r.pick([26, 28, 30, 32, 36, 40, 45, 50]), lat = Math.asin(SID / T) * R2D;
        return {
          q: [`In the northern hemisphere, a Foucault pendulum's plane takes $${T}$ hours to turn once. At what latitude is it?`, `北半球で、フーコーの振り子の振動面が一回転するのに $${T}$ 時間かかります。緯度はいくつですか。`],
          a: { type: 'num', v: lat, unit: ['°', '°'] },
          hint: ['Invert $T = 23.93\\ \\text{h}/\\sin\\varphi$.', '$T = 23.93\\ \\text{時間}/\\sin\\varphi$ を逆に解きます。'],
          sol: [[`$\\sin\\varphi = 23.93/${T} = ${f4(SID / T)}$.`, `$\\sin\\varphi = 23.93/${T} = ${f4(SID / T)}$ です。`], [`$\\varphi = ${f2(lat)}^\\circ$ N. A pendulum is a clock of latitude: no turning on the equator, one sidereal day at the pole.`, `$\\varphi = ${f2(lat)}^\\circ$ N です。振り子は緯度の時計です。赤道では回らず、極では恒星日 1 日で回ります。`]],
          set: { lat: Math.round(lat * 20) / 20 },
        };
      }
      const len = r.pick([12, 20, 30, 50, 67, 98]), pl = r.pick(PLACES.slice(0, 3)), s = Math.sin(pl[2] * D2R), Tp = 2 * PI * Math.sqrt(len / 9.81), dth = RATE * s * Tp / 3600;
      if (form === 1) return {
        q: [`A Foucault pendulum of length $${len}$ m hangs in ${pl[0]} (latitude ${n(pl[2])}°). By how many degrees does its swing plane turn during one full swing? Use $g = 9.81$ m/s².`, `${pl[1]}（緯度 ${n(pl[2])}°）に長さ $${len}$ m のフーコーの振り子があります。1 往復の間に振動面は何度回りますか。$g = 9.81$ m/s² とします。`],
        a: { type: 'num', v: dth, unit: ['°', '°'] },
        hint: ['Multiply the turning rate by the period $2\\pi\\sqrt{\\ell/g}$.', '回る速さに周期 $2\\pi\\sqrt{\\ell/g}$ を掛けます。'],
        sol: [[`The period is $2\\pi\\sqrt{${len}/9.81} = ${f2(Tp)}$ s, and the plane turns at $15.04\\times${f4(s)} = ${f2(RATE * s)}^\\circ$ per hour.`, `周期は $2\\pi\\sqrt{${len}/9.81} = ${f2(Tp)}$ 秒、振動面は $15.04\\times${f4(s)} = ${f2(RATE * s)}^\\circ$/時で回ります。`], [`Per swing: $${f2(RATE * s)}\\times${f2(Tp)}/3600 = ${n(dth, 4)}^\\circ$, far too small to see in one swing, which is why the figure exaggerates $\\Omega/\\omega_0$.`, `1 往復あたり $${f2(RATE * s)}\\times${f2(Tp)}/3600 = ${n(dth, 4)}^\\circ$ で、1 回の振動では小さすぎて見えません。図で $\\Omega/\\omega_0$ を誇張しているのはこのためです。`]],
      };
      const amp = r.pick([1.5, 2, 3]), mm = amp * dth * D2R * 1000;
      return {
        q: [`A Foucault pendulum of length $${len}$ m in ${pl[0]} (latitude ${n(pl[2])}°) swings with amplitude $${n(amp)}$ m. How far (mm) does the end of the swing move sideways from one swing to the next? Use $g = 9.81$ m/s².`, `${pl[1]}（緯度 ${n(pl[2])}°）の長さ $${len}$ m のフーコーの振り子が振幅 $${n(amp)}$ m で振れています。振れの端は 1 往復ごとに横に何 mm 動きますか。$g = 9.81$ m/s² とします。`],
        a: { type: 'num', v: mm, unit: ['mm', 'mm'] },
        hint: ['The end of the swing moves along an arc of radius equal to the amplitude.', '振れの端は振幅を半径とする円弧に沿って動きます。'],
        sol: [[`In one period of $${f2(Tp)}$ s the plane turns by $${n(dth, 4)}^\\circ = ${n(dth * D2R, 6)}$ rad.`, `周期 $${f2(Tp)}$ 秒の間に振動面は $${n(dth, 4)}^\\circ = ${n(dth * D2R, 6)}$ rad 回ります。`], [`The end moves $${n(amp)}\\ \\text{m}\\times${n(dth * D2R, 6)} = ${f2(mm)}$ mm: a few millimeters a swing, which adds up to a full turn in a day and a half.`, `端は $${n(amp)}\\ \\text{m}\\times${n(dth * D2R, 6)} = ${f2(mm)}$ mm 動きます。1 往復で数ミリですが、1 日半ほどで一回転になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Carry a swing plane by parallel transport round the latitude circle $\\varphi$ of the unit sphere. Give the angle it comes back turned by, as a function of $\\varphi$ (the solid angle of the polar cap the circle encloses).', '振動面を単位球面の緯線 $\\varphi$ に沿って平行移動で一周させます。戻ってきたときに回っている角度（緯線が囲む極側の帽子の立体角）を $\\varphi$ の関数として答えてください。'],
        a: { type: 'expr', v: '2*pi*(1-sin(phi))', vars: ['phi'], dom: { phi: [0.1, 1.5] }, lhs: ['$\\text{hol}(\\varphi) =$', '$\\text{hol}(\\varphi) =$'] },
        hint: ['The holonomy of a loop is the curvature it encloses; on the unit sphere $K = 1$, so it is the enclosed area.', 'ループのホロノミーは囲む曲率で、単位球面では $K = 1$ なので囲む面積です。'],
        sol: [['The cap above latitude $\\varphi$ has area $\\int_\\varphi^{\\pi/2}2\\pi\\cos\\beta\\,d\\beta = 2\\pi(1-\\sin\\varphi)$.', '緯度 $\\varphi$ より上の帽子の面積は $\\int_\\varphi^{\\pi/2}2\\pi\\cos\\beta\\,d\\beta = 2\\pi(1-\\sin\\varphi)$ です。'], ['Modulo a full turn this is $-2\\pi\\sin\\varphi$: relative to the ground the plane has turned by $2\\pi\\sin\\varphi$ in a day, exactly the Foucault rate $\\Omega\\sin\\varphi$.', '一回転を法として $-2\\pi\\sin\\varphi$ です。地面に対して振動面は 1 日に $2\\pi\\sin\\varphi$ 回り、ちょうどフーコーの速さ $\\Omega\\sin\\varphi$ になります。']],
      };
      if (form === 1) {
        const len = r.pick([20, 67, 98]), lat = r.pick([35.68, 48.85, 51.51]), w0 = Math.sqrt(9.81 / len), ratio = (2 * 7.2921e-5 * Math.sin(lat * D2R)) / w0;
        return {
          q: [`For a Foucault pendulum of length $${len}$ m at latitude ${n(lat)}°, compare at the bottom of the swing the horizontal Coriolis acceleration $2\\Omega\\sin\\varphi\\,v_{\\max}$ with the largest restoring acceleration $\\omega_0^2a$. Give their ratio. Use $\\Omega = 7.292\\times10^{-5}$ rad/s and $g = 9.81$ m/s².`, `緯度 ${n(lat)}° の長さ $${len}$ m のフーコーの振り子で、振れの最下点での水平なコリオリ加速度 $2\\Omega\\sin\\varphi\\,v_{\\max}$ と、最大の復元加速度 $\\omega_0^2a$ を比べます。比を答えてください。$\\Omega = 7.292\\times10^{-5}$ rad/s、$g = 9.81$ m/s² とします。`],
          a: { type: 'num', v: ratio, rel: 0.01 },
          hint: ['For simple harmonic motion $v_{\\max} = \\omega_0 a$, so the amplitude cancels.', '単振動では $v_{\\max} = \\omega_0 a$ なので振幅は約分されます。'],
          sol: [[`$\\omega_0 = \\sqrt{9.81/${len}} = ${f4(w0)}$ rad/s and $v_{\\max} = \\omega_0 a$.`, `$\\omega_0 = \\sqrt{9.81/${len}} = ${f4(w0)}$ rad/s、$v_{\\max} = \\omega_0 a$ です。`], [`The ratio is $2\\Omega\\sin\\varphi/\\omega_0 = ${n(ratio * 1e4, 3)}\\times10^{-4}$: the Coriolis force is a tiny perturbation, which is why its effect accumulates only slowly, as a turning of the plane.`, `比は $2\\Omega\\sin\\varphi/\\omega_0 = ${n(ratio * 1e4, 3)}\\times10^{-4}$ です。コリオリ力はごく小さな摂動なので、その効果は振動面の回転としてゆっくりとしか積み重なりません。`]],
        };
      }
      const pl = r.pick(PLACES.filter((p) => Math.abs(p[2]) > 10)), lat = pl[2], hrs = r.pick([6, 8, 10, 12]), ang = -RATE * Math.sin(lat * D2R) * hrs;
      return {
        q: [`A Foucault pendulum in ${pl[0]} (latitude ${n(lat)}°) is started swinging north and south. After $${hrs}$ hours, through what signed angle (degrees, counterclockwise positive seen from above) has its plane turned?`, `${pl[1]}（緯度 ${n(lat)}°）でフーコーの振り子を南北に振らせ始めます。$${hrs}$ 時間後、振動面は何度回っていますか（上から見て反時計回りを正とする符号つきの角度）。`],
        a: { type: 'num', v: ang, unit: ['°', '°'] },
        hint: ['The plane turns at $-\\Omega\\sin\\varphi$ counterclockwise: clockwise in the north, counterclockwise in the south.', '振動面は反時計回りに $-\\Omega\\sin\\varphi$ で回ります。北では時計回り、南では反時計回りです。'],
        sol: [[`The rate is $-15.04\\times\\sin(${n(lat)}^\\circ) = ${f2(-RATE * Math.sin(lat * D2R))}^\\circ$ per hour.`, `速さは $-15.04\\times\\sin(${n(lat)}^\\circ) = ${f2(-RATE * Math.sin(lat * D2R))}^\\circ$/時です。`], [`After $${hrs}$ h the plane has turned by $${f2(ang)}^\\circ$, so the north-south swing now runs ${Math.abs(ang) < 90 ? 'between north-south and east-west' : 'past east-west'}.`, `$${hrs}$ 時間後には振動面は $${f2(ang)}^\\circ$ 回っていて、南北の振れは${Math.abs(ang) < 90 ? '南北と東西の間' : '東西を越えたところ'}を向いています。`]],
        set: { lat: Math.round(lat * 20) / 20 },
      };
    },
  ];

  /* ---------------- nif-tides: the equilibrium tide ---------------- */
  const amp = (dRE) => (MM * RE) / dRE ** 3;
  Q['nif-tides'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([56, 58, 60.3, 62, 63.8]), A = amp(d);
        return {
          q: [`With the Moon at $d = ${n(d)}$ Earth radii, find the lunar tide scale $\\frac{M}{M_\\oplus}\\frac{R^4}{d^3}$ in meters. Use $M/M_\\oplus = 0.0123$ and $R = 6371$ km.`, `月が $d = ${n(d)}$ 地球半径にあるとき、月の潮の大きさ $\\frac{M}{M_\\oplus}\\frac{R^4}{d^3}$ を m で求めてください。$M/M_\\oplus = 0.0123$、$R = 6371$ km とします。`],
          a: { type: 'num', v: A, unit: ['m', 'm'] },
          hint: ['Write $R^4/d^3 = R\\,(R/d)^3$.', '$R^4/d^3 = R\\,(R/d)^3$ と書きます。'],
          sol: [[`$R\\,(R/d)^3 = 6.371\\times10^6\\ \\text{m}/${n(d)}^3 = ${n(RE / d ** 3, 4)}$ m.`, `$R\\,(R/d)^3 = 6.371\\times10^6\\ \\text{m}/${n(d)}^3 = ${n(RE / d ** 3, 4)}$ m です。`], [`Times $0.0123$: $${f3(A)}$ m, the height of high water above the mean on the equator with the Moon overhead.`, `$0.0123$ を掛けると $${f3(A)}$ m で、月が真上にあるときの赤道での満潮の平均からの高さです。`]],
          set: { dist: d, dec: 0, lat: 0, sun: 0 },
        };
      }
      if (form === 1) {
        const psi = r.pick([0, 20, 30, 45, 54.74, 60, 90]), v = P2(Math.cos(psi * D2R));
        return {
          q: [`The equilibrium tide is proportional to $P_2(\\cos\\psi) = \\tfrac12(3\\cos^2\\psi - 1)$. Evaluate it at $\\psi = ${n(psi)}^\\circ$ from the point below the Moon.`, `平衡潮は $P_2(\\cos\\psi) = \\tfrac12(3\\cos^2\\psi - 1)$ に比例します。月の直下点から $\\psi = ${n(psi)}^\\circ$ のところでの値を求めてください。`],
          a: { type: 'num', v, tol: 0.003 },
          hint: ['Substitute $\\cos\\psi$ and square it.', '$\\cos\\psi$ を代入して 2 乗します。'],
          sol: [[`$\\cos^2\\psi = ${f4(Math.cos(psi * D2R) ** 2)}$, so $P_2 = \\tfrac12(3\\times${f4(Math.cos(psi * D2R) ** 2)} - 1) = ${f3(v)}$.`, `$\\cos^2\\psi = ${f4(Math.cos(psi * D2R) ** 2)}$ なので $P_2 = \\tfrac12(3\\times${f4(Math.cos(psi * D2R) ** 2)} - 1) = ${f3(v)}$ です。`], [v > 0.01 ? 'Positive: the sea stands above its mean here.' : v < -0.01 ? 'Negative: the sea is drawn down here, in the ring of low water halfway between the bulges.' : 'Zero: the sea is at its mean level on the cone $\\cos^2\\psi = 1/3$.', v > 0.01 ? '正なので、ここでは海面は平均より高くなります。' : v < -0.01 ? '負なので、ここでは海面が下がります。2 つのふくらみの中間にある干潮の帯です。' : '0 なので、円錐 $\\cos^2\\psi = 1/3$ の上では海面は平均の高さです。']],
        };
      }
      const ld = r.pick([24.8, 24.84, 24.9]), v = ld / 2;
      return {
        q: [`The Moon returns to the same meridian every $${n(ld)}$ hours. How many hours apart are successive high tides?`, `月は $${n(ld)}$ 時間ごとに同じ子午線に戻ってきます。満潮は何時間おきに来ますか。`],
        a: { type: 'num', v, unit: ['h', '時間'] },
        hint: ['There are two bulges, one under the Moon and one opposite.', 'ふくらみは月の下と反対側に 2 つあります。'],
        sol: [['A place passes under both bulges in each lunar day.', 'ある場所は太陰日ごとに両方のふくらみの下を通ります。'], [`So high water comes every $${n(ld)}/2 = ${f2(v)}$ h, about 50 minutes later each day than the day before.`, `したがって満潮は $${n(ld)}/2 = ${f2(v)}$ 時間ごとに来て、毎日前の日より約 50 分遅れます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d1 = r.pick([56, 57, 58]), d2 = r.pick([63, 63.8, 64]), v = (d2 / d1) ** 3;
        return {
          q: [`The Moon's distance varies from $${n(d1)}$ Earth radii at perigee to $${n(d2)}$ at apogee. By what factor is the lunar tide larger at perigee?`, `月の距離は近地点の $${n(d1)}$ 地球半径から遠地点の $${n(d2)}$ 地球半径まで変わります。近地点では月の潮は何倍大きくなりますか。`],
          a: { type: 'num', v },
          hint: ['The tide falls off as $1/d^3$.', '潮は $1/d^3$ で弱まります。'],
          sol: [[`The ratio is $(d_{\\text{apo}}/d_{\\text{peri}})^3 = (${n(d2)}/${n(d1)})^3$.`, `比は $(d_{\\text{遠}}/d_{\\text{近}})^3 = (${n(d2)}/${n(d1)})^3$ です。`], [`$= ${f3(v)}$: the distance changes by ${n((d2 / d1 - 1) * 100, 1)}%, the tide by ${n((v - 1) * 100, 0)}%, because only the difference of the pull across the Earth matters.`, `$= ${f3(v)}$ です。距離の変化は ${n((d2 / d1 - 1) * 100, 1)}% ですが、潮の変化は ${n((v - 1) * 100, 0)}% になります。地球の両側での引力の差だけが効くからです。`]],
          set: { dist: d1, dec: 0, lat: 0, sun: 0 },
        };
      }
      if (form === 1) {
        const H = r.pick([30, 45, 60, 120, 135, 150]), A = amp(60.3), v = A * P2(Math.cos(H * D2R));
        return {
          q: [`On the equator, with the Moon on the equator at $d = 60.3$ Earth radii (tide scale $${f4(A)}$ m), find the equilibrium tide when the Moon is $${H}^\\circ$ of longitude away from the meridian.`, `赤道上で、月が赤道上の $d = 60.3$ 地球半径にあるとき（潮の大きさ $${f4(A)}$ m）、月が子午線から経度で $${H}^\\circ$ 離れているときの平衡潮を求めてください。`],
          a: { type: 'num', v, unit: ['m', 'm'], tol: 0.002 },
          hint: ['Here $\\psi$ is just the hour angle, so $\\eta = A\\,P_2(\\cos H)$.', 'ここでは $\\psi$ は時角そのものなので $\\eta = A\\,P_2(\\cos H)$ です。'],
          sol: [[`$P_2(\\cos${H}^\\circ) = \\tfrac12(3\\times${f4(Math.cos(H * D2R) ** 2)} - 1) = ${f4(P2(Math.cos(H * D2R)))}$.`, `$P_2(\\cos${H}^\\circ) = \\tfrac12(3\\times${f4(Math.cos(H * D2R) ** 2)} - 1) = ${f4(P2(Math.cos(H * D2R)))}$ です。`], [`$\\eta = ${f4(A)}\\times${f4(P2(Math.cos(H * D2R)))} = ${f3(v)}$ m. The pattern repeats every $180^\\circ$, so ${H} and ${180 - H} degrees give the same height.`, `$\\eta = ${f4(A)}\\times${f4(P2(Math.cos(H * D2R)))} = ${f3(v)}$ m です。模様は $180^\\circ$ ごとにくり返すので、${H}° と ${180 - H}° では同じ高さになります。`]],
          set: { dist: 60.3, dec: 0, lat: 0, sun: 0 },
        };
      }
      const d = r.pick([56, 60.3, 63.8]), v = 2 * MM / d ** 3;
      return {
        q: [`Below the Moon, at $d = ${n(d)}$ Earth radii, the tidal acceleration is $2GMR/d^3$. What fraction of $g = GM_\\oplus/R^2$ is it? Use $M/M_\\oplus = 0.0123$; give the number times $10^7$.`, `月の直下で、月が $d = ${n(d)}$ 地球半径にあるとき、潮汐加速度は $2GMR/d^3$ です。これは $g = GM_\\oplus/R^2$ の何倍ですか。$M/M_\\oplus = 0.0123$ とし、$10^7$ 倍した数で答えてください。`],
        a: { type: 'num', v: v * 1e7 },
        hint: ['Divide: $\\dfrac{2GMR/d^3}{GM_\\oplus/R^2} = 2\\dfrac{M}{M_\\oplus}\\Big(\\dfrac{R}{d}\\Big)^3$.', '割り算すると $\\dfrac{2GMR/d^3}{GM_\\oplus/R^2} = 2\\dfrac{M}{M_\\oplus}\\Big(\\dfrac{R}{d}\\Big)^3$ です。'],
        sol: [[`$2\\times0.0123/${n(d)}^3 = ${n(v * 1e7, 4)}\\times10^{-7}$.`, `$2\\times0.0123/${n(d)}^3 = ${n(v * 1e7, 4)}\\times10^{-7}$ です。`], ['About a ten-millionth of gravity: far too weak to lift water directly. The tide is raised by the horizontal part of this field acting over a whole ocean.', '重力の約 1000 万分の 1 で、水を直接持ち上げるには弱すぎます。潮は、この場の水平成分が海全体に働くことで起きます。']],
        set: { dist: d, dec: 0, lat: 0, sun: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.pick([10, 20, 30, 60]);
        return {
          q: [`A Moon of unit $GM$ sits at distance $D = ${D}$ on the $x$ axis. Give the exact tidal acceleration along the axis at a point $x$ between the Earth's center and the Moon (pull at $x$ minus pull at the center).`, `$GM = 1$ の月が $x$ 軸上の距離 $D = ${D}$ にあります。地球の中心と月の間の点 $x$ での、軸に沿った厳密な潮汐加速度（$x$ での引力から中心での引力を引いたもの）を答えてください。`],
          a: { type: 'expr', v: `1/(${D}-x)^2-1/${D * D}`, vars: ['x'], dom: { x: [0.2, 2] }, lhs: ['$a(x) =$', '$a(x) =$'] },
          hint: ['The pull at $x$ toward the Moon is $1/(D-x)^2$.', '$x$ での月向きの引力は $1/(D-x)^2$ です。'],
          sol: [[`The Moon pulls at $x$ with $1/(${D}-x)^2$ and at the center with $1/${D}^2$.`, `月は $x$ で $1/(${D}-x)^2$、中心で $1/${D}^2$ の強さで引きます。`], [`So $a(x) = \\dfrac{1}{(${D}-x)^2} - \\dfrac{1}{${D * D}} \\approx \\dfrac{2x}{${D}^3}$ for small $x$: the stretch grows linearly with distance from the center and falls as $1/D^3$.`, `したがって $a(x) = \\dfrac{1}{(${D}-x)^2} - \\dfrac{1}{${D * D}}$ で、小さな $x$ では $\\approx \\dfrac{2x}{${D}^3}$ です。引き伸ばしは中心からの距離に比例して増え、$1/D^3$ で弱まります。`]],
        };
      }
      if (form === 1) {
        const s = r.pick([0.44, 0.46, 0.48]), v = (1 + s) / (1 - s);
        return {
          q: [`The solar tide is $${n(s)}$ times the lunar tide. What is the ratio of the range of spring tides to that of neap tides?`, `太陽の潮は月の潮の $${n(s)}$ 倍です。大潮と小潮の潮位差の比はいくつですか。`],
          a: { type: 'num', v },
          hint: ['At spring tides the two bulges add; at neap tides the Sun\'s bulge lies across the Moon\'s.', '大潮では 2 つのふくらみが加わり、小潮では太陽のふくらみが月のふくらみと直角に重なります。'],
          sol: [['The range of each tide is $\\tfrac32$ of its scale. At spring tides they line up and add; at neap tides the Sun\'s high water falls on the Moon\'s low water and subtracts.', 'それぞれの潮位差は大きさの $\\tfrac32$ 倍です。大潮では向きがそろって足し合わされ、小潮では太陽の満潮が月の干潮に重なって引き算になります。'], [`Ratio $= (1 + ${n(s)})/(1 - ${n(s)}) = ${f3(v)}$: spring tides have nearly three times the range of neaps.`, `比は $(1 + ${n(s)})/(1 - ${n(s)}) = ${f3(v)}$ で、大潮の潮位差は小潮の 3 倍近くになります。`]],
        };
      }
      return {
        q: ['With the Moon on the equator, at what latitude (degrees) is the equilibrium high water exactly at the mean sea level, so that the tide there only falls?', '月が赤道上にあるとき、平衡潮の満潮がちょうど平均海面になり、潮が下がるだけになるのは緯度何度ですか。'],
        a: { type: 'num', v: Math.acos(Math.sqrt(1 / 3)) * R2D, unit: ['°', '°'], tol: 0.05 },
        hint: ['High water at latitude $\\lambda$ comes when the Moon crosses the meridian, with $\\cos\\psi = \\cos\\lambda$.', '緯度 $\\lambda$ での満潮は月が子午線を通るときで、$\\cos\\psi = \\cos\\lambda$ です。'],
        sol: [['High water is $A\\,P_2(\\cos\\lambda)$, which vanishes when $3\\cos^2\\lambda = 1$.', '満潮は $A\\,P_2(\\cos\\lambda)$ で、$3\\cos^2\\lambda = 1$ のとき 0 になります。'], [`$\\lambda = \\arccos(1/\\sqrt3) = ${f2(Math.acos(Math.sqrt(1 / 3)) * R2D)}^\\circ$. Poleward of this, the semidiurnal tide dips below the mean twice a day and never rises above it.`, `$\\lambda = \\arccos(1/\\sqrt3) = ${f2(Math.acos(Math.sqrt(1 / 3)) * R2D)}^\\circ$ です。これより極側では、半日周潮は 1 日 2 回平均より下がり、上には出ません。`]],
        set: { dec: 0, lat: 55, sun: 0 },
      };
    },
  ];
})();
