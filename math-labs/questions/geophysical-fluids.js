'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, OM = 7.292e-5, RHO = 1.2;
  const fE = (lat) => 2 * OM * Math.sin(lat * DEG);
  const OMS = '7.292 \\times 10^{-5}\\ \\mathrm{s^{-1}}';
  const hemi = (lat) => (lat >= 0 ? ['N', '北緯'] : ['S', '南緯']);
  const latTxt = (lat) => [`$${Math.abs(lat)}^\\circ$ ${hemi(lat)[0]}`, `${hemi(lat)[1]} $${Math.abs(lat)}^\\circ$`];

  /* ---------------- coriolis-turntable ---------------- */
  Q['coriolis-turntable'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.pick([10, 20, 30, 40, 45, 50, 60, 70]), f = fE(lat);
        return {
          q: [`What is the Coriolis parameter $f = 2\\Omega\\sin\\varphi$ at latitude $${lat}^\\circ$? Use $\\Omega = ${OMS}$; answer in $\\mathrm{s^{-1}}$, three significant figures.`, `緯度 $${lat}^\\circ$ でのコリオリパラメーター $f = 2\\Omega\\sin\\varphi$ はいくらですか。$\\Omega = ${OMS}$ を使い、$\\mathrm{s^{-1}}$ で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: f, rel: 0.005, unit: ['1/s', '1/s'] },
          hint: ['Only the vertical part of the rotation, $\\Omega\\sin\\varphi$, turns horizontal motion.', '水平な運動を曲げるのは回転の鉛直成分 $\\Omega\\sin\\varphi$ だけです。'],
          sol: [[`$\\sin ${lat}^\\circ = ${n(Math.sin(lat * DEG), 4)}$.`, `$\\sin ${lat}^\\circ = ${n(Math.sin(lat * DEG), 4)}$ です。`], [`$f = 2 \\times 7.292 \\times 10^{-5} \\times ${n(Math.sin(lat * DEG), 4)} = ${sig(f, 3)}\\ \\mathrm{s^{-1}}$, smaller towards the equator.`, `$f = 2 \\times 7.292 \\times 10^{-5} \\times ${n(Math.sin(lat * DEG), 4)} = ${sig(f, 3)}\\ \\mathrm{s^{-1}}$ で、赤道に近いほど小さくなります。`]],
        };
      }
      if (form === 1) {
        const Om = r.pick([0.5, 1, 1.5, 2, 2.5, 3]), Tf = PI / Om;
        return {
          q: [`A parabolic turntable spins at $\\Omega = ${Om}$ rad/s. How long does a puck take to go once round its inertial circle? In seconds, three significant figures.`, `放物面のターンテーブルが $\\Omega = ${Om}$ rad/s で回っています。パックが慣性円を 1 周するのに何秒かかりますか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: Tf, rel: 0.005, unit: ['s', 's'] },
          hint: ['On the dish $f = 2\\Omega$, and the period is $2\\pi/f$.', '皿の上では $f = 2\\Omega$ で、周期は $2\\pi/f$ です。'],
          sol: [[`$f = 2\\Omega = ${n(2 * Om, 2)}\\ \\mathrm{s^{-1}}$.`, `$f = 2\\Omega = ${n(2 * Om, 2)}\\ \\mathrm{s^{-1}}$ です。`], [`$T = 2\\pi/f = ${sig(Tf, 3)}$ s: half a turn of the table, so two circles per revolution.`, `$T = 2\\pi/f = ${sig(Tf, 3)}$ s で、テーブルの半回転分なので、1 回転で 2 周します。`]],
          set: { dish: 0, Om },
        };
      }
      const rpm = r.pick([6, 10, 12, 15, 20, 24, 30]), f = (2 * 2 * PI * rpm) / 60;
      return {
        q: [`A turntable makes $${rpm}$ revolutions per minute. What is its Coriolis parameter $f = 2\\Omega$? In $\\mathrm{s^{-1}}$, three significant figures.`, `ターンテーブルが毎分 $${rpm}$ 回転しています。コリオリパラメーター $f = 2\\Omega$ はいくらですか。$\\mathrm{s^{-1}}$ で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: f, rel: 0.005, unit: ['1/s', '1/s'] },
        hint: ['Convert to radians per second: $\\Omega = 2\\pi \\times \\text{rpm}/60$.', 'ラジアン毎秒に直します。$\\Omega = 2\\pi \\times \\text{rpm}/60$ です。'],
        sol: [[`$\\Omega = 2\\pi \\times ${rpm}/60 = ${n((2 * PI * rpm) / 60, 4)}$ rad/s.`, `$\\Omega = 2\\pi \\times ${rpm}/60 = ${n((2 * PI * rpm) / 60, 4)}$ rad/s です。`], [`$f = 2\\Omega = ${sig(f, 3)}\\ \\mathrm{s^{-1}}$, some $10^4$ times the Earth's value.`, `$f = 2\\Omega = ${sig(f, 3)}\\ \\mathrm{s^{-1}}$ で、地球の値のおよそ $10^4$ 倍です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Om = r.pick([1, 1.5, 2, 2.5, 3]), U = r.step(5, 40, 1), R = U / (2 * Om);
        return {
          q: [`On a parabolic turntable turning at $\\Omega = ${Om}$ rad/s, a puck is launched at $${U}$ cm/s relative to the table. What is the radius of its inertial circle? In cm, three significant figures.`, `$\\Omega = ${Om}$ rad/s で回る放物面のターンテーブルで、パックをテーブルに対して $${U}$ cm/s で打ち出します。慣性円の半径は何 cm ですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['cm', 'cm'] },
          hint: ['The Coriolis acceleration $fU$ supplies the centripetal acceleration $U^2/R$.', 'コリオリの加速度 $fU$ が向心加速度 $U^2/R$ をまかないます。'],
          sol: [[`$f = 2\\Omega = ${n(2 * Om, 2)}\\ \\mathrm{s^{-1}}$.`, `$f = 2\\Omega = ${n(2 * Om, 2)}\\ \\mathrm{s^{-1}}$ です。`], [`$fU = U^2/R$ gives $R = U/f = ${U}/${n(2 * Om, 2)} = ${sig(R, 3)}$ cm, independent of where the puck starts.`, `$fU = U^2/R$ から $R = U/f = ${U}/${n(2 * Om, 2)} = ${sig(R, 3)}$ cm で、パックの出発点にはよりません。`]],
          set: { dish: 0, Om, U, r0: 10, alpha: 90 },
        };
      }
      if (form === 1) {
        const lat = r.pick([20, 30, 40, 45, 50, 60]), U = r.pick([0.1, 0.2, 0.3, 0.5, 1]), f = fE(lat), R = U / f / 1000;
        return {
          q: [`An ocean current of $${U}$ m/s at latitude ${latTxt(lat)[0]} is left to itself. What is the radius of the inertial circle it swings round? Use $\\Omega = ${OMS}$; in km, three significant figures.`, `${latTxt(lat)[1]} の $${U}$ m/s の海流を放っておきます。それが回る慣性円の半径は何 km ですか。$\\Omega = ${OMS}$ を使い、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: R, rel: 0.006, unit: ['km', 'km'] },
          hint: ['$R = U/f$ with $f = 2\\Omega\\sin\\varphi$.', '$f = 2\\Omega\\sin\\varphi$ として $R = U/f$ です。'],
          sol: [[`$f = 2\\Omega\\sin ${lat}^\\circ = ${sig(f, 4)}\\ \\mathrm{s^{-1}}$.`, `$f = 2\\Omega\\sin ${lat}^\\circ = ${sig(f, 4)}\\ \\mathrm{s^{-1}}$ です。`], [`$R = ${U}/${sig(f, 4)} = ${sig(U / f, 4)}$ m $= ${sig(R, 3)}$ km: inertial oscillations in the ocean are a few kilometres across.`, `$R = ${U}/${sig(f, 4)} = ${sig(U / f, 4)}$ m $= ${sig(R, 3)}$ km です。海の慣性振動の大きさは数 km です。`]],
        };
      }
      const lat = r.pick([15, 20, 30, 40, 45, 50, 60, 75, 90]), Th = (2 * PI) / fE(lat) / 3600;
      return {
        q: [`What is the inertial period $2\\pi/f$ at latitude $${lat}^\\circ$? Use $\\Omega = ${OMS}$; in hours, three significant figures.`, `緯度 $${lat}^\\circ$ での慣性周期 $2\\pi/f$ は何時間ですか。$\\Omega = ${OMS}$ を使い、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: Th, rel: 0.005, unit: ['h', '時間'] },
        hint: ['$2\\pi/(2\\Omega\\sin\\varphi)$ is half a pendulum day.', '$2\\pi/(2\\Omega\\sin\\varphi)$ は振り子の日の半分です。'],
        sol: [[`$f = ${sig(fE(lat), 4)}\\ \\mathrm{s^{-1}}$, so $2\\pi/f = ${sig((2 * PI) / fE(lat), 4)}$ s.`, `$f = ${sig(fE(lat), 4)}\\ \\mathrm{s^{-1}}$ なので、$2\\pi/f = ${sig((2 * PI) / fE(lat), 4)}$ s です。`], [`That is $${sig(Th, 3)}$ hours${lat === 90 ? ', the shortest possible, at the pole' : ', longer than at the pole, where it is 11.97 hours'}.`, `これは $${sig(Th, 3)}$ 時間で、${lat === 90 ? '極での値で、これが最短です' : '極での値 11.97 時間より長くなります'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Th = r.pick([14, 16, 18, 20, 24, 30, 36]), lat = Math.asin(PI / (OM * Th * 3600)) / DEG;
        return {
          q: [`At what latitude is the inertial period exactly $${Th}$ hours? Use $\\Omega = ${OMS}$; in degrees, one decimal.`, `慣性周期がちょうど $${Th}$ 時間になるのは緯度何度ですか。$\\Omega = ${OMS}$ を使い、度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: lat, tol: 0.15, unit: ['°', '°'] },
          hint: ['Solve $2\\pi/(2\\Omega\\sin\\varphi) = T$ for $\\sin\\varphi$.', '$2\\pi/(2\\Omega\\sin\\varphi) = T$ を $\\sin\\varphi$ について解きます。'],
          sol: [[`$\\sin\\varphi = \\pi/(\\Omega T) = \\pi/(7.292 \\times 10^{-5} \\times ${Th * 3600}) = ${n(Math.sin(lat * DEG), 4)}$.`, `$\\sin\\varphi = \\pi/(\\Omega T) = \\pi/(7.292 \\times 10^{-5} \\times ${Th * 3600}) = ${n(Math.sin(lat * DEG), 4)}$ です。`], [`$\\varphi = ${n(lat, 1)}^\\circ$. Periods shorter than 11.97 h never occur, and towards the equator the period grows without limit.`, `$\\varphi = ${n(lat, 1)}^\\circ$ です。11.97 時間より短い周期はどこにもなく、赤道に近づくと周期は限りなく長くなります。`]],
        };
      }
      if (form === 1) {
        const Om = r.pick([1, 1.5, 2, 2.5]), r0 = r.int(4, 16), U = Om * r0;
        return {
          q: [`On a parabolic turntable turning anticlockwise at $\\Omega = ${Om}$ rad/s, a puck at radius $${r0}$ cm is given a velocity of $${n(U, 1)}$ cm/s relative to the table, straight against the rotation, so that it is at rest in the room. What is the radius of the circle it draws in the rotating frame? In cm.`, `$\\Omega = ${Om}$ rad/s で反時計回りに回る放物面のターンテーブルで、半径 $${r0}$ cm にあるパックに、テーブルに対して回転と逆向きに $${n(U, 1)}$ cm/s の速度を与え、部屋に対して静止させます。回転系でパックが描く円の半径は何 cm ですか。`],
          a: { type: 'num', v: r0 / 2, rel: 0.005, unit: ['cm', 'cm'] },
          hint: ['Every launch on the dish gives a circle of radius $U/f$ in the rotating frame.', '皿の上では、どう打ち出しても回転系では半径 $U/f$ の円になります。'],
          sol: [[`Being at rest in the room needs $U = \\Omega r_0 = ${n(U, 1)}$ cm/s, as stated.`, `部屋に対して静止するには $U = \\Omega r_0 = ${n(U, 1)}$ cm/s が必要で、問題のとおりです。`], [`$R = U/f = \\Omega r_0/2\\Omega = r_0/2 = ${n(r0 / 2, 1)}$ cm. From the room the puck slides straight through the centre and back, $X = r_0\\cos\\Omega t$, and the table turning beneath it turns that line into a circle through the centre.`, `$R = U/f = \\Omega r_0/2\\Omega = r_0/2 = ${n(r0 / 2, 1)}$ cm です。部屋から見るとパックは $X = r_0\\cos\\Omega t$ で中心を通って往復し、その下でテーブルが回るので、この直線は中心を通る円になります。`]],
          set: { dish: 0, Om, r0, U, alpha: 270 },
        };
      }
      const lat = r.pick([30, 45, 60]), f = fE(lat), k = 1 / f / 1000;
      return {
        q: [`Write the radius of the inertial circle at latitude $${lat}^\\circ$, in km, as a function of the current speed $U$ in m/s. Use $\\Omega = ${OMS}$.`, `緯度 $${lat}^\\circ$ での慣性円の半径（km）を、流れの速さ $U$（m/s）の関数として書いてください。$\\Omega = ${OMS}$ を使います。`],
        a: { type: 'expr', v: `${k}*U`, vars: ['U'], dom: { U: [0.1, 20] }, lhs: ['$R(U) =$', '$R(U) =$'] },
        hint: ['$R = U/f$; convert metres to kilometres.', '$R = U/f$ で、メートルをキロメートルに直します。'],
        sol: [[`$f = 2\\Omega\\sin ${lat}^\\circ = ${sig(f, 4)}\\ \\mathrm{s^{-1}}$.`, `$f = 2\\Omega\\sin ${lat}^\\circ = ${sig(f, 4)}\\ \\mathrm{s^{-1}}$ です。`], [`$R = U/f$ metres $= ${n(k, 3)}\\,U$ km: linear in the speed, so a faster current swings round a proportionally larger circle in the same time.`, `$R = U/f$ m $= ${n(k, 3)}\\,U$ km です。速さに比例するので、速い流れは同じ時間で比例して大きな円を回ります。`]],
      };
    },
  ];

  /* ---------------- geostrophic-wind ---------------- */
  Q['geostrophic-wind'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const south = r.chance(0.5), lat = (south ? -1 : 1) * r.pick([25, 35, 45, 55]);
        return {
          q: [`At latitude ${latTxt(lat)[0]} you stand with the wind at your back, far above the ground. On which side is the low pressure?`, `${latTxt(lat)[1]} で、地面から十分高いところに、風を背に受けて立っています。低気圧はどちら側にありますか。`],
          a: { type: 'choice', fixed: true, v: south ? 1 : 0, opts: [['On the left', '左手'], ['On the right', '右手'], ['Straight ahead, where the wind is going', '風の向かう正面'], ['Directly behind', '真後ろ']] },
          hint: ['The wind blows along the isobars with the Coriolis force balancing the pressure force.', '風は等圧線に沿って吹き、コリオリ力が気圧の力と釣り合っています。'],
          sol: [[`The Coriolis force points to the ${south ? 'left' : 'right'} of the wind in the ${south ? 'southern' : 'northern'} hemisphere, so the pressure force, which balances it, points to the ${south ? 'right' : 'left'}.`, `${south ? '南' : '北'}半球ではコリオリ力は風の${south ? '左' : '右'}向きなので、それと釣り合う気圧の力は${south ? '右' : '左'}向きです。`], [`The pressure force points towards low pressure, so the low is on your ${south ? 'right' : 'left'}: Buys Ballot's law.`, `気圧の力は低圧側を向くので、低気圧は${south ? '右' : '左'}手にあります。これがバイス・バロットの法則です。`]],
          set: { lat, k: 0 },
        };
      }
      if (form === 1) {
        const south = r.chance(0.5), lat = (south ? -1 : 1) * r.pick([20, 40, 60]), high = r.chance(0.5);
        const anti = south !== high;   // north low: anticlockwise; north high: clockwise; reversed in the south
        return {
          q: [`Which way does the geostrophic wind circle a ${high ? 'high' : 'low'} at latitude ${latTxt(lat)[0]}, seen from above?`, `${latTxt(lat)[1]} で、上から見ると地衡風は${high ? '高気圧' : '低気圧'}のまわりをどちら向きに回りますか。`],
          a: { type: 'choice', fixed: true, v: anti ? 0 : 1, opts: [['Anticlockwise', '反時計回り'], ['Clockwise', '時計回り'], ['Straight outwards', 'まっすぐ外向き'], ['Straight inwards', 'まっすぐ内向き']] },
          hint: ['The pressure force points to low pressure; the Coriolis force must point the other way.', '気圧の力は低圧側を向き、コリオリ力はその逆を向かなければなりません。'],
          sol: [[`Round a ${high ? 'high' : 'low'} the pressure force points ${high ? 'outwards' : 'inwards'}, so the Coriolis force must point ${high ? 'inwards' : 'outwards'}.`, `${high ? '高気圧' : '低気圧'}のまわりでは気圧の力は${high ? '外' : '内'}向きなので、コリオリ力は${high ? '内' : '外'}向きでなければなりません。`], [`In the ${south ? 'south' : 'north'} the Coriolis force is to the ${south ? 'left' : 'right'} of the wind, which gives ${anti ? 'anticlockwise' : 'clockwise'} flow.`, `${south ? '南' : '北'}半球ではコリオリ力は風の${south ? '左' : '右'}向きなので、流れは${anti ? '反時計回り' : '時計回り'}になります。`]],
          set: { lat, k: 0 },
        };
      }
      const lat = r.pick([5, 15, 30, 45, 60, 75]), ratio = Math.sin(45 * DEG) / Math.sin(lat * DEG);
      return {
        q: [`For the same pressure gradient, how many times stronger is the geostrophic wind at latitude $${lat}^\\circ$ than at $45^\\circ$? Three significant figures.`, `同じ気圧傾度のとき、緯度 $${lat}^\\circ$ の地衡風は $45^\\circ$ の何倍の強さですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.005 },
        hint: ['$|\\mathbf u_g| \\propto 1/\\sin\\varphi$.', '$|\\mathbf u_g| \\propto 1/\\sin\\varphi$ です。'],
        sol: [[`$|\\mathbf u_g| = |\\nabla p|/(2\\rho\\Omega\\sin\\varphi)$, so the ratio is $\\sin 45^\\circ/\\sin ${lat}^\\circ$.`, `$|\\mathbf u_g| = |\\nabla p|/(2\\rho\\Omega\\sin\\varphi)$ なので、比は $\\sin 45^\\circ/\\sin ${lat}^\\circ$ です。`], [`$${n(Math.sin(45 * DEG), 4)}/${n(Math.sin(lat * DEG), 4)} = ${sig(ratio, 3)}$. ${lat < 20 ? 'Near the equator the balance demands absurd speeds, a sign that it no longer holds.' : 'The weaker the rotation, the faster the wind must blow for the Coriolis force to keep up.'}`, `$${n(Math.sin(45 * DEG), 4)}/${n(Math.sin(lat * DEG), 4)} = ${sig(ratio, 3)}$ です。${lat < 20 ? '赤道付近では釣り合いがありえないほどの速さを要求し、それは釣り合いが成り立たなくなっているしるしです。' : '回転が弱いほど、コリオリ力が追いつくには風が速く吹かなければなりません。'}`]],
        set: { lat, k: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.pick([30, 35, 40, 45, 50, 55, 60]), dp = r.pick([2, 4, 8]), dx = r.pick([100, 200, 250, 300, 400, 500]), g = (dp * 100) / (dx * 1000), V = g / (RHO * fE(lat));
        return {
          q: [`Isobars $${dp}$ hPa apart are $${dx}$ km apart at latitude $${lat}^\\circ$. With $\\rho = 1.2\\ \\mathrm{kg/m^3}$ and $\\Omega = ${OMS}$, what is the geostrophic wind speed? In m/s, three significant figures.`, `緯度 $${lat}^\\circ$ で、$${dp}$ hPa ごとの等圧線が $${dx}$ km 間隔で並んでいます。$\\rho = 1.2\\ \\mathrm{kg/m^3}$、$\\Omega = ${OMS}$ として、地衡風速はいくらですか。m/s で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: V, rel: 0.006, unit: ['m/s', 'm/s'] },
          hint: ['$|\\mathbf u_g| = |\\nabla p|/\\rho f$, with the gradient in Pa per metre.', '$|\\mathbf u_g| = |\\nabla p|/\\rho f$ で、傾度は Pa 毎メートルで入れます。'],
          sol: [[`$|\\nabla p| = ${dp * 100}\\ \\mathrm{Pa}/${dx * 1000}\\ \\mathrm{m} = ${sig(g, 3)}$ Pa/m and $f = ${sig(fE(lat), 4)}\\ \\mathrm{s^{-1}}$.`, `$|\\nabla p| = ${dp * 100}\\ \\mathrm{Pa}/${dx * 1000}\\ \\mathrm{m} = ${sig(g, 3)}$ Pa/m、$f = ${sig(fE(lat), 4)}\\ \\mathrm{s^{-1}}$ です。`], [`$|\\mathbf u_g| = ${sig(g, 3)}/(1.2 \\times ${sig(fE(lat), 4)}) = ${sig(V, 3)}$ m/s, along the isobars.`, `$|\\mathbf u_g| = ${sig(g, 3)}/(1.2 \\times ${sig(fE(lat), 4)}) = ${sig(V, 3)}$ m/s で、等圧線に沿った向きです。`]],
          set: { lat, k: 0 },
        };
      }
      if (form === 1) {
        const lat = r.pick([35, 40, 45, 50, 55]), V = r.pick([10, 15, 20, 25, 30, 40]), g = V * RHO * fE(lat), per = g * 1e5 / 100;
        return {
          q: [`A jet of $${V}$ m/s in geostrophic balance at latitude $${lat}^\\circ$: how large is the pressure change across it, in hPa per 100 km? Use $\\rho = 1.2\\ \\mathrm{kg/m^3}$, $\\Omega = ${OMS}$; three significant figures.`, `緯度 $${lat}^\\circ$ で地衡風の釣り合いにある $${V}$ m/s のジェットがあります。それを横切る気圧の変化は 100 km あたり何 hPa ですか。$\\rho = 1.2\\ \\mathrm{kg/m^3}$、$\\Omega = ${OMS}$ とし、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: per, rel: 0.006, unit: ['hPa', 'hPa'] },
          hint: ['Invert the balance: $|\\nabla p| = \\rho f U$.', '釣り合いを逆に解きます。$|\\nabla p| = \\rho f U$ です。'],
          sol: [[`$|\\nabla p| = 1.2 \\times ${sig(fE(lat), 4)} \\times ${V} = ${sig(g, 3)}$ Pa/m.`, `$|\\nabla p| = 1.2 \\times ${sig(fE(lat), 4)} \\times ${V} = ${sig(g, 3)}$ Pa/m です。`], [`Over $10^5$ m that is $${sig(g * 1e5, 3)}$ Pa $= ${sig(per, 3)}$ hPa: a few hPa per 100 km drives the strongest winds on a weather map.`, `$10^5$ m では $${sig(g * 1e5, 3)}$ Pa $= ${sig(per, 3)}$ hPa です。天気図で最も強い風も、100 km あたり数 hPa の差で吹いています。`]],
          set: { lat, k: 0 },
        };
      }
      const lat = r.pick([10, 20, 30, 45, 60]), U = r.pick([5, 10, 20, 30]), Lk = r.pick([200, 500, 1000, 2000]), Ro = U / (fE(lat) * Lk * 1000);
      return {
        q: [`Winds of $${U}$ m/s blow round a weather system $${Lk}$ km across at latitude $${lat}^\\circ$. What is its Rossby number $U/fL$? Use $\\Omega = ${OMS}$; three significant figures.`, `緯度 $${lat}^\\circ$ で、大きさ $${Lk}$ km の気象系のまわりを $${U}$ m/s の風が吹いています。ロスビー数 $U/fL$ はいくらですか。$\\Omega = ${OMS}$ を使い、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: Ro, rel: 0.006 },
        hint: ['The Rossby number compares the acceleration $U^2/L$ with the Coriolis term $fU$.', 'ロスビー数は、加速度 $U^2/L$ をコリオリの項 $fU$ と比べたものです。'],
        sol: [[`$fL = ${sig(fE(lat), 4)} \\times ${Lk * 1000} = ${sig(fE(lat) * Lk * 1000, 3)}$ m/s.`, `$fL = ${sig(fE(lat), 4)} \\times ${Lk * 1000} = ${sig(fE(lat) * Lk * 1000, 3)}$ m/s です。`], [`$\\mathrm{Ro} = ${U}/${sig(fE(lat) * Lk * 1000, 3)} = ${sig(Ro, 3)}$: ${Ro < 0.3 ? 'small, so the flow is close to geostrophic' : Ro < 1 ? 'not small, so the balance is only rough' : 'larger than one, so the geostrophic balance does not hold'}.`, `$\\mathrm{Ro} = ${U}/${sig(fE(lat) * Lk * 1000, 3)} = ${sig(Ro, 3)}$ です。${Ro < 0.3 ? '小さいので、流れは地衡風に近いものです' : Ro < 1 ? '小さくはないので、釣り合いはおおまかにしか成り立ちません' : '1 より大きいので、地衡風の釣り合いは成り立ちません'}。`]],
        set: { lat },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lat = r.pick([30, 40, 45, 50, 60]), k = r.pick([1, 2, 3, 4, 5, 6]), ang = Math.atan((k * 1e-5) / fE(lat)) / DEG;
        return {
          q: [`Near the ground a linear drag $k = ${k} \\times 10^{-5}\\ \\mathrm{s^{-1}}$ acts on the wind at latitude $${lat}^\\circ$. At what angle does the steady wind cross the isobars towards low pressure? Use $\\Omega = ${OMS}$; in degrees, one decimal.`, `緯度 $${lat}^\\circ$ の地面近くで、風に線形の抵抗 $k = ${k} \\times 10^{-5}\\ \\mathrm{s^{-1}}$ がはたらきます。定常な風は低圧側へ何度の角で等圧線を横切りますか。$\\Omega = ${OMS}$ を使い、度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: ang, tol: 0.15, unit: ['°', '°'] },
          hint: ['Pressure force, Coriolis force and friction form a closed right-angled triangle.', '気圧の力、コリオリ力、摩擦が閉じた直角三角形をつくります。'],
          sol: [[`Coriolis $fU$ and friction $kU$ are at right angles and together balance the pressure force, so the wind leans towards the low by $\\alpha$ with $\\tan\\alpha = k/f$.`, `コリオリ力 $fU$ と摩擦 $kU$ は直角で、合わせて気圧の力と釣り合うので、風は $\\tan\\alpha = k/f$ の角 $\\alpha$ だけ低気圧側に傾きます。`], [`$\\tan\\alpha = ${k} \\times 10^{-5}/${sig(fE(lat), 4)} = ${n((k * 1e-5) / fE(lat), 4)}$, so $\\alpha = ${n(ang, 1)}^\\circ$. Air spirals into the low, rises and fills it.`, `$\\tan\\alpha = ${k} \\times 10^{-5}/${sig(fE(lat), 4)} = ${n((k * 1e-5) / fE(lat), 4)}$ なので、$\\alpha = ${n(ang, 1)}^\\circ$ です。空気はらせんを描いて低気圧に吹き込み、上昇して低気圧を埋めます。`]],
          set: { lat, k },
        };
      }
      if (form === 1) {
        const g = r.pick([0.5, 0.8, 1, 1.2, 1.5]) * 1e-3, V = r.pick([30, 40, 50, 60]), s = g / (RHO * 2 * OM * V);
        const lat = Math.asin(s) / DEG;
        return {
          q: [`A pressure gradient of $${n(g * 1000, 1)} \\times 10^{-3}$ Pa/m would need a geostrophic wind of $${V}$ m/s. At what latitude does that happen? Use $\\rho = 1.2\\ \\mathrm{kg/m^3}$ and $\\Omega = ${OMS}$; degrees, one decimal.`, `$${n(g * 1000, 1)} \\times 10^{-3}$ Pa/m の気圧傾度が $${V}$ m/s の地衡風を必要とするのは緯度何度ですか。$\\rho = 1.2\\ \\mathrm{kg/m^3}$、$\\Omega = ${OMS}$ とし、度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: lat, tol: 0.15, unit: ['°', '°'] },
          hint: ['Solve $|\\nabla p| = 2\\rho\\Omega U\\sin\\varphi$ for $\\sin\\varphi$.', '$|\\nabla p| = 2\\rho\\Omega U\\sin\\varphi$ を $\\sin\\varphi$ について解きます。'],
          sol: [[`$\\sin\\varphi = |\\nabla p|/(2\\rho\\Omega U) = ${sig(g, 3)}/(2 \\times 1.2 \\times 7.292 \\times 10^{-5} \\times ${V}) = ${n(s, 4)}$.`, `$\\sin\\varphi = |\\nabla p|/(2\\rho\\Omega U) = ${sig(g, 3)}/(2 \\times 1.2 \\times 7.292 \\times 10^{-5} \\times ${V}) = ${n(s, 4)}$ です。`], [`$\\varphi = ${n(lat, 1)}^\\circ$. Closer to the equator the same gradient would demand even faster winds, so in practice the balance gives way there.`, `$\\varphi = ${n(lat, 1)}^\\circ$ です。これより赤道寄りでは同じ傾度がさらに速い風を要求するので、実際にはそこで釣り合いが崩れます。`]],
          set: { lat: Math.round(lat), k: 0 },
        };
      }
      const g = r.pick([0.6, 1, 1.4, 2]) * 1e-3, c = g / (RHO * 2 * OM);
      return {
        q: [`Write the geostrophic speed (m/s) for a pressure gradient of $${n(g * 1000, 1)} \\times 10^{-3}$ Pa/m as a function of the latitude $\\varphi$ in radians. Use $\\rho = 1.2\\ \\mathrm{kg/m^3}$, $\\Omega = ${OMS}$.`, `$${n(g * 1000, 1)} \\times 10^{-3}$ Pa/m の気圧傾度に対する地衡風速（m/s）を、ラジアンで表した緯度 $\\varphi$ の関数として書いてください。$\\rho = 1.2\\ \\mathrm{kg/m^3}$、$\\Omega = ${OMS}$ とします。`],
        a: { type: 'expr', v: `${c}/sin(x)`, vars: ['x'], dom: { x: [0.3, 1.4] }, lhs: ['$U_g(x) =$', '$U_g(x) =$'] },
        hint: ['Write $\\varphi$ as $x$. $U_g = |\\nabla p|/(\\rho\\, 2\\Omega\\sin x)$.', '$\\varphi$ を $x$ と書きます。$U_g = |\\nabla p|/(\\rho\\, 2\\Omega\\sin x)$ です。'],
        sol: [[`$|\\nabla p|/(2\\rho\\Omega) = ${sig(g, 3)}/(2 \\times 1.2 \\times 7.292 \\times 10^{-5}) = ${n(c, 3)}$ m/s.`, `$|\\nabla p|/(2\\rho\\Omega) = ${sig(g, 3)}/(2 \\times 1.2 \\times 7.292 \\times 10^{-5}) = ${n(c, 3)}$ m/s です。`], [`$U_g = ${n(c, 3)}/\\sin x$: finite at the pole, and growing without bound as $x \\to 0$, where geostrophy fails.`, `$U_g = ${n(c, 3)}/\\sin x$ です。極では有限で、$x \\to 0$ では限りなく大きくなり、そこで地衡風は成り立たなくなります。`]],
      };
    },
  ];

  /* ---------------- lorenz-convection ---------------- */
  const B = 8 / 3;
  Q['lorenz-convection'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rho = r.pick([4, 7, 10, 13, 16, 19, 22, 28, 31, 37, 46]), x = Math.sqrt(B * (rho - 1));
        return {
          q: [`In the Lorenz equations with $\\beta = 8/3$ and $\\rho = ${rho}$, what is the $x$ coordinate of the steady convection state $C_+$? Three significant figures.`, `$\\beta = 8/3$、$\\rho = ${rho}$ のローレンツ方程式で、定常な対流の状態 $C_+$ の $x$ 座標はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: x, rel: 0.005 },
          hint: ['At a fixed point $x = y$ and $xy = \\beta z$ with $z = \\rho - 1$.', '固定点では $x = y$、$z = \\rho - 1$ で $xy = \\beta z$ です。'],
          sol: [[`$\\dot x = 0$ gives $y = x$; $\\dot y = 0$ then gives $z = \\rho - 1 = ${rho - 1}$.`, `$\\dot x = 0$ から $y = x$、すると $\\dot y = 0$ から $z = \\rho - 1 = ${rho - 1}$ です。`], [`$\\dot z = 0$ gives $x^2 = \\beta(\\rho - 1) = ${n(B * (rho - 1), 3)}$, so $x = ${sig(x, 3)}$: the steady roll turns faster the harder the layer is heated.`, `$\\dot z = 0$ から $x^2 = \\beta(\\rho - 1) = ${n(B * (rho - 1), 3)}$ なので、$x = ${sig(x, 3)}$ です。強く温めるほど定常なロールは速く回ります。`]],
          set: { rho },
        };
      }
      if (form === 1) {
        const s = r.pick([4, 6, 8, 10, 12, 14, 16, 20]);
        return {
          q: [`For the Lorenz system with $\\sigma = ${s}$ and $\\beta = 8/3$, what is the divergence $\\nabla\\cdot\\mathbf F$ of the flow? Three significant figures.`, `$\\sigma = ${s}$、$\\beta = 8/3$ のローレンツ系で、流れの発散 $\\nabla\\cdot\\mathbf F$ はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: -(s + 1 + B), rel: 0.005 },
          hint: ['Add $\\partial\\dot x/\\partial x$, $\\partial\\dot y/\\partial y$ and $\\partial\\dot z/\\partial z$.', '$\\partial\\dot x/\\partial x$、$\\partial\\dot y/\\partial y$、$\\partial\\dot z/\\partial z$ を足します。'],
          sol: [[`The three derivatives are $-\\sigma$, $-1$ and $-\\beta$.`, `3 つの微分は $-\\sigma$、$-1$、$-\\beta$ です。`], [`$\\nabla\\cdot\\mathbf F = -(${s} + 1 + 8/3) = ${sig(-(s + 1 + B), 3)}$, the same everywhere, so every volume of states shrinks at this rate.`, `$\\nabla\\cdot\\mathbf F = -(${s} + 1 + 8/3) = ${sig(-(s + 1 + B), 3)}$ で、どこでも同じなので、状態のどの体積もこの割合で縮みます。`]],
          set: { sigma: s },
        };
      }
      const rho = r.pick([2, 5, 8, 12, 20, 28, 35, 45]);
      return {
        q: [`At what height $z$ do the steady rolls $C_\\pm$ of the Lorenz system sit when $\\rho = ${rho}$?`, `$\\rho = ${rho}$ のとき、ローレンツ系の定常なロール $C_\\pm$ はどの高さ $z$ にありますか。`],
        a: { type: 'num', v: rho - 1, tol: 0.01 },
        hint: ['Use $\\dot y = x(\\rho - z) - y = 0$ with $y = x \\ne 0$.', '$y = x \\ne 0$ として $\\dot y = x(\\rho - z) - y = 0$ を使います。'],
        sol: [[`With $y = x \\neq 0$, $x(\\rho - z) = x$ gives $\\rho - z = 1$.`, `$y = x \\neq 0$ なので、$x(\\rho - z) = x$ から $\\rho - z = 1$ です。`], [`$z = \\rho - 1 = ${rho - 1}$, independent of $\\sigma$ and $\\beta$; the heat carried is $\\mathrm{Nu} = 1 + 2z/\\rho = ${n(1 + (2 * (rho - 1)) / rho, 3)}$ times conduction.`, `$z = \\rho - 1 = ${rho - 1}$ で、$\\sigma$ にも $\\beta$ にもよりません。運ばれる熱は伝導の $\\mathrm{Nu} = 1 + 2z/\\rho = ${n(1 + (2 * (rho - 1)) / rho, 3)}$ 倍です。`]],
        set: { rho },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick([6, 8, 10, 12, 14, 16, 18, 20]), rH = (s * (s + B + 3)) / (s - B - 1);
        return {
          q: [`For $\\sigma = ${s}$ and $\\beta = 8/3$, at what value of $\\rho$ do the steady rolls $C_\\pm$ lose their stability (the Hopf bifurcation)? Three significant figures.`, `$\\sigma = ${s}$、$\\beta = 8/3$ のとき、定常なロール $C_\\pm$ が安定性を失う（ホップ分岐）のは $\\rho$ がいくらのときですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: rH, rel: 0.005 },
          hint: ['$\\rho_H = \\sigma(\\sigma + \\beta + 3)/(\\sigma - \\beta - 1)$.', '$\\rho_H = \\sigma(\\sigma + \\beta + 3)/(\\sigma - \\beta - 1)$ です。'],
          sol: [[`$\\sigma + \\beta + 3 = ${n(s + B + 3, 4)}$ and $\\sigma - \\beta - 1 = ${n(s - B - 1, 4)}$.`, `$\\sigma + \\beta + 3 = ${n(s + B + 3, 4)}$、$\\sigma - \\beta - 1 = ${n(s - B - 1, 4)}$ です。`], [`$\\rho_H = ${s} \\times ${n(s + B + 3, 4)}/${n(s - B - 1, 4)} = ${sig(rH, 3)}$. Above it a pair of eigenvalues at $C_\\pm$ has positive real part and steady convection gives way to irregular reversals.`, `$\\rho_H = ${s} \\times ${n(s + B + 3, 4)}/${n(s - B - 1, 4)} = ${sig(rH, 3)}$ です。これより上では $C_\\pm$ の固有値の組の実部が正になり、定常な対流は不規則な反転に道を譲ります。`]],
          set: { sigma: s, rho: Math.min(50, Math.round(rH * 10) / 10) },
        };
      }
      if (form === 1) {
        const s = r.pick([8, 10, 12]), t = r.pick([0.1, 0.2, 0.25, 0.5, 1]), k = Math.exp(-(s + 1 + B) * t);
        return {
          q: [`A small blob of initial states of the Lorenz system ($\\sigma = ${s}$, $\\beta = 8/3$) is followed for $t = ${t}$. By what factor has its volume been multiplied? Three significant figures.`, `ローレンツ系（$\\sigma = ${s}$、$\\beta = 8/3$）の初期状態の小さな塊を $t = ${t}$ だけ追います。体積は何倍になりますか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: k, rel: 0.006 },
          hint: ['$dV/dt = (\\nabla\\cdot\\mathbf F)V$ with a constant divergence.', '発散が一定なので $dV/dt = (\\nabla\\cdot\\mathbf F)V$ です。'],
          sol: [[`$\\nabla\\cdot\\mathbf F = -(\\sigma + 1 + \\beta) = ${n(-(s + 1 + B), 4)}$.`, `$\\nabla\\cdot\\mathbf F = -(\\sigma + 1 + \\beta) = ${n(-(s + 1 + B), 4)}$ です。`], [`$V(t)/V(0) = e^{${n(-(s + 1 + B), 4)} \\times ${t}} = ${sig(k, 3)}$, even though the blob is being stretched into a long filament.`, `$V(t)/V(0) = e^{${n(-(s + 1 + B), 4)} \\times ${t}} = ${sig(k, 3)}$ です。塊は細長い糸に引き伸ばされていますが、体積は縮みます。`]],
          set: { sigma: s },
        };
      }
      const e0 = r.pick([-4, -5, -6, -7, -8, -9]), tol = r.pick([0.1, 1]), lam = 0.906, t = Math.log(tol / 10 ** e0) / lam;
      return {
        q: [`On the Lorenz attractor ($\\rho = 28$), errors grow like $e^{\\lambda t}$ with $\\lambda = 0.906$. How long until an initial error of $10^{${e0}}$ reaches $${tol}$? Three significant figures, in time units.`, `ローレンツ・アトラクター上（$\\rho = 28$）では、誤差は $\\lambda = 0.906$ として $e^{\\lambda t}$ のように増えます。$10^{${e0}}$ の初期誤差が $${tol}$ に達するまでの時間はいくらですか。有効数字 3 桁で、時間単位で答えてください。`],
        a: { type: 'num', v: t, rel: 0.006 },
        hint: ['Solve $10^{' + e0 + '}e^{\\lambda t} = ' + tol + '$.', '$10^{' + e0 + '}e^{\\lambda t} = ' + tol + '$ を解きます。'],
        sol: [[`$t = \\ln(${tol}/10^{${e0}})/\\lambda = ${n(Math.log(tol / 10 ** e0), 4)}/0.906$.`, `$t = \\ln(${tol}/10^{${e0}})/\\lambda = ${n(Math.log(tol / 10 ** e0), 4)}/0.906$ です。`], [`$t = ${sig(t, 3)}$. The horizon grows only with the logarithm of the initial accuracy.`, `$t = ${sig(t, 3)}$ です。予報の限界は、初期の精度の対数でしか延びません。`]],
        set: { rho: 28, sigma: 10, sep: e0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = 10, rho = r.pick([0.5, 0.8, 3, 8, 14, 20, 23, 26, 28, 35, 45]), rH = (s * (s + B + 3)) / (s - B - 1), v = rho < 1 ? 0 : rho < rH ? 1 : 2;
        return {
          q: [`For $\\sigma = 10$, $\\beta = 8/3$ and $\\rho = ${rho}$, what does a typical solution of the Lorenz system do in the long run?`, `$\\sigma = 10$、$\\beta = 8/3$、$\\rho = ${rho}$ のとき、ローレンツ系の典型的な解は長い時間の後どうなりますか。`],
          a: { type: 'choice', fixed: true, v, opts: [['Decays to rest at the origin: pure conduction', '原点の静止状態に減衰する：純粋な伝導'], ['Settles on a steady roll $C_+$ or $C_-$', '定常なロール $C_+$ か $C_-$ に落ち着く'], ['Wanders chaotically on the strange attractor', 'ストレンジ・アトラクターの上をカオス的にさまよう'], ['Grows without bound', '限りなく大きくなる']] },
          hint: ['Compare $\\rho$ with $1$ and with $\\rho_H = 24.74$.', '$\\rho$ を $1$ と $\\rho_H = 24.74$ と比べます。'],
          sol: [[`Rest loses stability at $\\rho = 1$ and the steady rolls at $\\rho_H = ${n(rH, 2)}$.`, `静止状態は $\\rho = 1$ で、定常なロールは $\\rho_H = ${n(rH, 2)}$ で安定性を失います。`], [`$\\rho = ${rho}$ is ${v === 0 ? 'below 1, so the fluid just conducts' : v === 1 ? 'between them, so convection is steady' : 'above $\\rho_H$, so the motion is chaotic'}. No solution grows without bound: volumes shrink and the flow points inwards far from the origin.`, `$\\rho = ${rho}$ は${v === 0 ? ' 1 より下なので、流体は伝導するだけです' : v === 1 ? 'その間なので、対流は定常です' : ' $\\rho_H$ より上なので、運動はカオス的です'}。限りなく大きくなる解はありません。体積は縮み、原点から遠くでは流れは内向きです。`]],
          set: { sigma: 10, rho },
        };
      }
      if (form === 1) {
        const s = r.pick([6, 8, 10, 12, 16]);
        return {
          q: [`Write the positive eigenvalue of the Lorenz system at the origin, for $\\sigma = ${s}$, as a function of $\\rho$ (valid for $\\rho > 1$).`, `$\\sigma = ${s}$ のとき、原点でのローレンツ系の正の固有値を $\\rho$ の関数として書いてください（$\\rho > 1$ で有効）。`],
          a: { type: 'expr', v: `(-(${s}+1)+sqrt((${s}+1)^2+4*${s}*(r-1)))/2`, vars: ['r'], dom: { r: [1.5, 40] }, lhs: ['$\\lambda_+(r) =$', '$\\lambda_+(r) =$'] },
          hint: ['Write $\\rho$ as $r$. At the origin the $x$, $y$ block is $\\begin{pmatrix}-\\sigma & \\sigma\\\\ \\rho & -1\\end{pmatrix}$.', '$\\rho$ を $r$ と書きます。原点での $x$、$y$ のブロックは $\\begin{pmatrix}-\\sigma & \\sigma\\\\ \\rho & -1\\end{pmatrix}$ です。'],
          sol: [[`The characteristic equation is $\\lambda^2 + (\\sigma + 1)\\lambda + \\sigma(1 - \\rho) = 0$; the third eigenvalue is $-\\beta$.`, `固有方程式は $\\lambda^2 + (\\sigma + 1)\\lambda + \\sigma(1 - \\rho) = 0$ で、3 つ目の固有値は $-\\beta$ です。`], [`$\\lambda_+ = \\tfrac12\\bigl(-${s + 1} + \\sqrt{${(s + 1) ** 2} + ${4 * s}(r - 1)}\\bigr)$, positive exactly when $r > 1$: the state of rest becomes unstable and convection starts.`, `$\\lambda_+ = \\tfrac12\\bigl(-${s + 1} + \\sqrt{${(s + 1) ** 2} + ${4 * s}(r - 1)}\\bigr)$ で、$r > 1$ のときちょうど正になります。静止状態が不安定になり、対流が始まります。`]],
          set: { sigma: s },
        };
      }
      const k = r.pick([2, 4, 10, 100, 1000]), lam = r.pick([0.906, 0.5, 1.5]), dt = Math.log(k) / lam;
      return {
        q: [`Errors grow like $e^{\\lambda t}$ with $\\lambda = ${lam}$ per time unit. If the initial state is measured $${k}$ times more accurately, how much longer does the forecast stay within the same tolerance? Three significant figures.`, `誤差は 1 時間単位あたり $\\lambda = ${lam}$ として $e^{\\lambda t}$ のように増えます。初期状態を $${k}$ 倍正確に測ると、予報が同じ許容範囲に収まる時間はどれだけ延びますか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: dt, rel: 0.006 },
        hint: ['The time to reach the tolerance is $\\ln(\\Delta/\\delta_0)/\\lambda$.', '許容範囲に達する時間は $\\ln(\\Delta/\\delta_0)/\\lambda$ です。'],
        sol: [[`Dividing $\\delta_0$ by $${k}$ adds $\\ln ${k}/\\lambda$ to $\\ln(\\Delta/\\delta_0)/\\lambda$.`, `$\\delta_0$ を $${k}$ で割ると、$\\ln(\\Delta/\\delta_0)/\\lambda$ に $\\ln ${k}/\\lambda$ が加わります。`], [`$\\ln ${k}/${lam} = ${sig(dt, 3)}$ time units, whatever the starting accuracy: exponential growth turns huge gains in measurement into modest gains in forecast range.`, `$\\ln ${k}/${lam} = ${sig(dt, 3)}$ 時間単位で、最初の精度にはよりません。指数関数的な増大は、測定の大きな改善を予報期間のわずかな改善にしか変えません。`]],
      };
    },
  ];
})();
