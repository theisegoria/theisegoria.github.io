'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, S3 = Math.sqrt(3), rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, f1 = (x) => n(x, 1), f2 = (x) => n(x, 2), f4 = (x) => n(x, 4);
  const DG = ['°', '°'], CC = ['cm³', 'cm³'];
  const STR = [['Intake', '吸入'], ['Compression', '圧縮'], ['Power', '燃焼・膨張'], ['Exhaust', '排気']];

  /* ---------------- 1. strokes ---------------- */
  Q['wk-engine'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(0, 1), a = k ? r.int(1, 12) * 30 : r.int(1, 36) * 30, v = k ? 3 * a : a / 3;
        return {
          q: k ? [`The rotor of a Wankel engine has turned $${a}^\\circ$. How far has the shaft turned?`, `ヴァンケルエンジンのローターが $${a}^\\circ$ 回りました。軸は何度回りましたか。`] : [`The shaft of a Wankel engine has turned $${a}^\\circ$. How far has the rotor turned?`, `ヴァンケルエンジンの軸が $${a}^\\circ$ 回りました。ローターは何度回りましたか。`],
          a: { type: 'num', v, unit: DG, tol: 0.05 }, hint: ['The shaft turns three times as fast as the rotor.', '軸はローターの 3 倍の速さで回ります。'],
          sol: [['The gears make the shaft turn three times while the rotor turns once.', '歯車により、ローターが 1 回転する間に軸は 3 回転します。'], [k ? `So the shaft has turned $3\\cdot ${a}^\\circ = ${v}^\\circ$.` : `So the rotor has turned $${a}^\\circ/3 = ${n(v, 2)}^\\circ$.`, k ? `したがって軸は $3\\cdot ${a}^\\circ = ${v}^\\circ$ 回りました。` : `したがってローターは $${a}^\\circ/3 = ${n(v, 2)}^\\circ$ 回りました。`]],
          set: { al: k ? Math.min(1080, v) : a },
        };
      }
      if (form === 1) {
        const N = r.int(1, 4), rpm = r.int(2, 16) * 500, v = N * rpm;
        return {
          q: [`A Wankel engine with ${N} rotor${N > 1 ? 's' : ''} runs at $${rpm}$ turns of the shaft per minute. How many power strokes does it have per minute?`, `ローターが ${N} 個のヴァンケルエンジンが、軸の回転数毎分 $${rpm}$ 回転で動いています。膨張行程は毎分何回ありますか。`],
          a: { type: 'int', v }, hint: ['Each rotor gives one power stroke per turn of the shaft.', '各ローターは軸 1 回転に 1 回の膨張行程をもちます。'],
          sol: [['A rotor has three faces and turns once for three turns of the shaft, so it gives one power stroke per turn of the shaft.', 'ローターには 3 つの面があり、軸 3 回転に 1 回転するので、軸 1 回転に 1 回の膨張行程があります。'], [`That makes $${N}\\cdot ${rpm} = ${v}$ per minute. A four-stroke engine with ${N} cylinder${N > 1 ? 's' : ''} has half as many.`, `合わせて毎分 $${N}\\cdot ${rpm} = ${v}$ 回です。シリンダーが ${N} 個の 4 ストロークエンジンでは、この半分です。`]],
        };
      }
      if (form === 2) {
        const s = r.int(0, 3), a0 = [630, 0, 90, 360][s], len = s === 1 ? 90 : 270, al = a0 + 5 * r.int(2, len / 5 - 2);
        return {
          q: [`In the figure one chamber is at its least volume when the shaft stands at $90^\\circ$, just as the mixture is lit. Which stroke is this chamber in at a shaft angle of $${al}^\\circ$?`, `図の 1 つの空間は、軸の角度が $90^\\circ$ のとき体積が最小で、ちょうど点火します。軸の角度が $${al}^\\circ$ のとき、この空間はどの行程にありますか。`],
          a: { type: 'choice', opts: [STR[s], ...STR.filter((_, i) => i !== s)], v: 0 }, hint: ['Each stroke takes $270^\\circ$ of the shaft: power, exhaust, intake, compression.', '各行程には軸の $270^\\circ$ がかかります。燃焼・膨張、排気、吸入、圧縮の順です。'],
          sol: [['After ignition at $90^\\circ$ come power until $360^\\circ$, exhaust until $630^\\circ$, intake until $900^\\circ$ and compression until $1170^\\circ$, which is $90^\\circ$ again.', '$90^\\circ$ で点火したあと、$360^\\circ$ まで燃焼・膨張、$630^\\circ$ まで排気、$900^\\circ$ まで吸入、$1170^\\circ$（つまり再び $90^\\circ$）まで圧縮です。'], [`At $${al}^\\circ$ the chamber is in the ${STR[s][0].toLowerCase()} stroke.`, `$${al}^\\circ$ では${STR[s][1]}の行程です。`]],
          set: { al, show: 1 },
        };
      }
      const z = r.int(8, 24) * 2, v = (z * 3) / 2;
      return {
        q: [`The fixed gear of a Wankel engine has $${z}$ teeth. How many teeth has the ring gear in the rotor?`, `ヴァンケルエンジンの固定歯車の歯数は $${z}$ です。ローターの内歯車の歯数はいくつですか。`],
        a: { type: 'int', v }, hint: ['The ring gear is one and a half times as large.', '内歯車は 1.5 倍の大きさです。'],
        sol: [['The pitch circles have the radii $3e$ and $2e$, and the teeth have the same size.', 'ピッチ円の半径は $3e$ と $2e$ で、歯の大きさは同じです。'], [`So the ring gear has $\\tfrac32\\cdot ${z} = ${v}$ teeth.`, `したがって内歯車の歯数は $\\tfrac32\\cdot ${z} = ${v}$ です。`]], set: { show: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const e = r.int(10, 18), R = r.int(75, 130), a = r.int(0, 4), b = r.int(8, 20) * 5, v = (3 * S3 * e * (R + a) * b) / 1000;
        return {
          q: [`A Wankel engine has $e = ${e}$ mm, $R = ${R}$ mm, seal tips of radius $a = ${a}$ mm and a rotor $b = ${b}$ mm wide. What volume, in cm³, does each chamber sweep?`, `ヴァンケルエンジンの寸法は $e = ${e}$ mm、$R = ${R}$ mm、シール先端の半径 $a = ${a}$ mm、ローターの幅 $b = ${b}$ mm です。1 室の排気量は何 cm³ ですか。`],
          a: { type: 'num', v, unit: CC }, hint: ['$V_s = 3\\sqrt3\\,e\\,(R+a)\\,b$, and $1$ cm³ is $1000$ mm³.', '$V_s = 3\\sqrt3\\,e\\,(R+a)\\,b$ です。$1$ cm³ は $1000$ mm³ です。'],
          sol: [[`$V_s = 3\\sqrt3\\cdot ${e}\\cdot ${R + a}\\cdot ${b} = ${n(v * 1000, 0)}$ mm³.`, `$V_s = 3\\sqrt3\\cdot ${e}\\cdot ${R + a}\\cdot ${b} = ${n(v * 1000, 0)}$ mm³ です。`], [`That is $${f1(v)}$ cm³ for each of the three chambers.`, `3 室のそれぞれについて $${f1(v)}$ cm³ です。`]],
        };
      }
      const al = r.int(0, 71) * 15, Vm = r.pick([70, 75, 80, 82, 90]), Vs = 654.7, th = al / 3 + 60, v = Vm + (Vs / 2) * (1 + Math.cos(2 * rad(th)));
      return {
        q: [`A chamber of the 13B sweeps $V_s = 654.7$ cm³ and has the least volume $${Vm}$ cm³, which it reaches at a shaft angle of $90^\\circ$. What is its volume, in cm³, at $${al}^\\circ$?`, `13B の 1 室の排気量は $V_s = 654.7$ cm³、最小体積は $${Vm}$ cm³ で、軸の角度 $90^\\circ$ で最小になります。$${al}^\\circ$ での体積は何 cm³ ですか。`],
        a: { type: 'num', v, unit: CC, tol: 0.6 }, hint: ['The face points in the direction $\\theta = \\alpha/3 + 60^\\circ$.', '面の向きは $\\theta = \\alpha/3 + 60^\\circ$ です。'],
        sol: [[`$\\theta = ${al}^\\circ/3 + 60^\\circ = ${n(th, 1)}^\\circ$ and $\\cos2\\theta = ${f4(Math.cos(2 * rad(th)))}$.`, `$\\theta = ${al}^\\circ/3 + 60^\\circ = ${n(th, 1)}^\\circ$、$\\cos2\\theta = ${f4(Math.cos(2 * rad(th)))}$ です。`], [`$V = ${Vm} + 327.35\\,(1 + \\cos2\\theta) = ${f1(v)}$ cm³.`, `$V = ${Vm} + 327.35\\,(1 + \\cos2\\theta) = ${f1(v)}$ cm³ です。`]],
        set: { al, show: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Vs = r.int(3, 9) * 100;
        return {
          q: [`A chamber sweeps $V_s = ${Vs}$ cm³. Write $dV/d\\alpha$, in cm³ per radian of the shaft, as a function of the direction $\\theta$ of its face, in radians.`, `1 室の排気量は $V_s = ${Vs}$ cm³ です。$dV/d\\alpha$（軸 1 ラジアンあたりの cm³）を、面の向き $\\theta$（ラジアン）の関数で書いてください。`],
          a: { type: 'expr', v: `-${Vs}/3*sin(2*theta)`, vars: ['theta'], lhs: ['$dV/d\\alpha =$', '$dV/d\\alpha =$'] }, hint: ['Use the chain rule. $\\theta$ grows by one third of $\\alpha$.', '合成関数の微分を使います。$\\theta$ は $\\alpha$ の 3 分の 1 の速さで増えます。'],
          sol: [[`$V = V_{\\min} + ${Vs / 2}(1+\\cos2\\theta)$ gives $dV/d\\theta = -${Vs}\\sin2\\theta$.`, `$V = V_{\\min} + ${Vs / 2}(1+\\cos2\\theta)$ から $dV/d\\theta = -${Vs}\\sin2\\theta$ です。`], [`With $d\\theta/d\\alpha = \\tfrac13$ this is $-\\tfrac{${Vs}}3\\sin2\\theta$.`, `$d\\theta/d\\alpha = \\tfrac13$ を掛けて $-\\tfrac{${Vs}}3\\sin2\\theta$ です。`]],
        };
      }
      if (form === 1) {
        const N = r.int(1, 4), Vs = r.pick([245, 294, 300, 400, 498, 573, 654.7]), rpm = r.int(4, 18) * 500, v = (N * Vs * rpm) / 1e6;
        return {
          q: [`A Wankel engine has ${N} rotor${N > 1 ? 's' : ''}, each chamber sweeping $${Vs}$ cm³. How many cubic meters of mixture does it draw in per minute at $${rpm}$ turns of the shaft, if every chamber fills completely?`, `ローターが ${N} 個で、1 室の排気量が $${Vs}$ cm³ のヴァンケルエンジンがあります。どの空間も完全に満たされるとして、軸が毎分 $${rpm}$ 回転のとき、毎分何立方メートルの混合気を吸い込みますか。`],
          a: { type: 'num', v, unit: ['m³', 'm³'] }, hint: ['Each rotor fills one chamber per turn of the shaft.', '各ローターは軸 1 回転に 1 室を満たします。'],
          sol: [[`Per turn of the shaft the engine takes in $${N}\\cdot ${Vs} = ${n(N * Vs, 1)}$ cm³.`, `軸 1 回転に $${N}\\cdot ${Vs} = ${n(N * Vs, 1)}$ cm³ を吸い込みます。`], [`In a minute that is $${n(N * Vs, 1)}\\cdot ${rpm}$ cm³ $= ${n(v, 3)}$ m³. A four-stroke piston engine would need twice the displacement for this.`, `1 分間では $${n(N * Vs, 1)}\\cdot ${rpm}$ cm³ $= ${n(v, 3)}$ m³ です。4 ストロークのピストンエンジンなら 2 倍の排気量が必要です。`]],
        };
      }
      const f = r.pick([[0.25, '\\tfrac14'], [0.5, '\\tfrac12'], [0.75, '\\tfrac34'], [0.1, '\\tfrac1{10}'], [0.9, '\\tfrac9{10}'], [0.2, '\\tfrac15'], [0.8, '\\tfrac45']]), th = Math.acos(2 * f[0] - 1), v = 1.5 * deg(PI - th);
      return {
        q: [`A chamber fires at its least volume. How many degrees must the shaft turn before the chamber has opened through $${f[1]}$ of its swept volume?`, `ある空間が最小体積で点火します。排気量の $${f[1]}$ だけ膨らむまでに、軸は何度回りますか。`],
        a: { type: 'num', v, unit: DG, tol: 0.1 }, hint: ['Solve $\\tfrac12(1+\\cos2\\theta)$ for $\\theta$, counted from the least volume, and multiply the turn of the rotor by three.', '$\\tfrac12(1+\\cos2\\theta)$ を最小体積のところから $\\theta$ について解き、ローターの回転を 3 倍します。'],
        sol: [[`Let the rotor turn by $\\psi$ from the least volume. The share opened is $\\tfrac12(1-\\cos2\\psi) = \\sin^2\\psi$.`, `最小体積からローターが $\\psi$ 回ったとします。膨らんだ割合は $\\tfrac12(1-\\cos2\\psi) = \\sin^2\\psi$ です。`], [`$\\sin^2\\psi = ${f[1]}$ gives $\\psi = ${f2(v / 3)}^\\circ$.`, `$\\sin^2\\psi = ${f[1]}$ から $\\psi = ${f2(v / 3)}^\\circ$ です。`], [`The shaft turns three times as far, $${f2(v)}^\\circ$, out of the $270^\\circ$ of the whole stroke.`, `軸はその 3 倍の $${f2(v)}^\\circ$ 回ります。行程全体は $270^\\circ$ です。`]],
        set: { al: Math.min(1080, Math.round((90 + v) / 5) * 5), show: 1 },
      };
    },
  ];

  /* ---------------- 2. the curve ---------------- */
  Q['wk-trochoid'] = [
    (r) => {
      const form = r.int(0, 2), e = r.int(8, 17), R = r.int(82, 130);
      if (form === 0) {
        const v = deg(Math.asin((3 * e) / R));
        return {
          q: [`A Wankel engine has $e = ${e}$ mm and $R = ${R}$ mm. What is the greatest lean of its corner seals?`, `ヴァンケルエンジンの寸法が $e = ${e}$ mm、$R = ${R}$ mm です。角のシールの最大の傾きは何度ですか。`],
          a: { type: 'num', v, unit: DG, tol: 0.06 }, hint: ['$\\sin\\varphi_{\\max} = 3e/R$.', '$\\sin\\varphi_{\\max} = 3e/R$ です。'],
          sol: [[`$3e/R = ${3 * e}/${R} = ${f4((3 * e) / R)}$.`, `$3e/R = ${3 * e}/${R} = ${f4((3 * e) / R)}$ です。`], [`So $\\varphi_{\\max} = ${f2(v)}^\\circ$, reached to both sides on each trip round the housing.`, `したがって $\\varphi_{\\max} = ${f2(v)}^\\circ$ で、ハウジングを一周する間に左右両側へこの角度まで傾きます。`]],
          set: { e, R },
        };
      }
      if (form === 1) {
        const a = r.int(0, 5), k = r.int(0, 1), v = k ? 2 * (R - e + a) : 2 * (R + e + a);
        return {
          q: k ? [`How wide, in mm, is the inside of the housing across its waist when $e = ${e}$, $R = ${R}$ and $a = ${a}$ mm?`, `$e = ${e}$、$R = ${R}$、$a = ${a}$ mm のとき、ハウジングの内側のくびれたところの幅は何 mm ですか。`] : [`How long, in mm, is the inside of the housing from end to end when $e = ${e}$, $R = ${R}$ and $a = ${a}$ mm?`, `$e = ${e}$、$R = ${R}$、$a = ${a}$ mm のとき、ハウジングの内側の端から端までの長さは何 mm ですか。`],
          a: { type: 'num', v, unit: ['mm', 'mm'], tol: 0.05 }, hint: ['At the ends the throw adds to the arm, at the waist it is taken away.', '端では偏心が腕の長さに加わり、くびれでは引かれます。'],
          sol: [[k ? 'At the waist the corner is $R - e$ from the axis, and the wall lies $a$ farther out.' : 'At an end the corner is $R + e$ from the axis, and the wall lies $a$ farther out.', k ? 'くびれでは角が軸から $R - e$ の距離にあり、壁はさらに $a$ だけ外側です。' : '端では角が軸から $R + e$ の距離にあり、壁はさらに $a$ だけ外側です。'], [`Twice that is $2(${R} ${k ? '-' : '+'} ${e} + ${a}) = ${v}$ mm.`, `その 2 倍は $2(${R} ${k ? '-' : '+'} ${e} + ${a}) = ${v}$ mm です。`]],
          set: { e, R, a },
        };
      }
      const K1 = r.pick([5, 5.5, 6, 6.5]), K2 = r.pick([8, 8.5, 9, 10]), w = r.int(0, 2);
      const qs = [[['Which engine has the seals that lean less?', 'シールの傾きが小さいのはどちらのエンジンですか。'], 1, ['The lean goes up to $\\arcsin(3/K)$, which falls as $K$ grows.', '傾きの最大値 $\\arcsin(3/K)$ は、$K$ が大きいほど小さくなります。']], [['Which shape allows the higher compression ratio?', '圧縮比をより高くできるのはどちらの形ですか。'], 1, ['With a larger $K$ the rotor fills the narrow side more completely.', '$K$ が大きいほど、ローターは狭い側をよりすき間なく埋めます。']], [['Both rotors have the same $R$ and the same width. Which engine sweeps more?', 'どちらのローターも $R$ と幅が同じです。排気量が大きいのはどちらですか。'], 0, ['The swept volume is proportional to $e$, and at the same $R$ the smaller $K$ has the larger $e$.', '排気量は $e$ に比例し、$R$ が同じなら $K$ が小さい方が $e$ は大きくなります。']]][w];
      return {
        q: [`Engine A has $K = R/e = ${K1}$, engine B has $K = ${K2}$. ${qs[0][0]}`, `エンジン A は $K = R/e = ${K1}$、エンジン B は $K = ${K2}$ です。${qs[0][1]}`],
        a: { type: 'choice', opts: [['Engine A', 'エンジン A'], ['Engine B', 'エンジン B'], ['Both the same', 'どちらも同じ']], v: qs[1], fixed: true }, hint: ['Move the sliders for $R$ and $e$ and watch the graphs.', '$R$ と $e$ のスライダーを動かしてグラフを見てください。'],
        sol: [qs[2], [`So the answer is engine ${'AB'[qs[1]]}.`, `したがって答えはエンジン ${'AB'[qs[1]]} です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), e = r.int(8, 17), R = r.int(82, 130);
      if (form === 0) {
        const a = r.pick([90, 180, 270, 360, 450, 540, 630, 720, 810, 900, 990]), x = e * Math.cos(rad(a)) + R * Math.cos(rad(a / 3)), y = e * Math.sin(rad(a)) + R * Math.sin(rad(a / 3)), z = (q) => (Math.abs(q) < 1e-9 ? 0 : q);
        return {
          q: [`Where is the pen when the shaft has turned $${a}^\\circ$, for $e = ${e}$ mm and $R = ${R}$ mm? Give both coordinates in mm.`, `$e = ${e}$ mm、$R = ${R}$ mm のとき、軸が $${a}^\\circ$ 回ったところでペンはどこにありますか。座標を mm で答えてください。`],
          a: { type: 'tuple', v: [z(x), z(y)], labels: ['$x$', '$y$'], tol: 0.06 }, hint: ['The arm has turned by $\\alpha/3$ only.', '腕は $\\alpha/3$ しか回っていません。'],
          sol: [[`The center of the ring is at $${e}\\,(\\cos ${a}^\\circ, \\sin ${a}^\\circ)$, and the arm points in the direction $${a / 3}^\\circ$.`, `輪の中心は $${e}\\,(\\cos ${a}^\\circ, \\sin ${a}^\\circ)$ にあり、腕は $${a / 3}^\\circ$ の方向を向いています。`], [`Adding $${R}\\,(\\cos ${a / 3}^\\circ, \\sin ${a / 3}^\\circ)$ gives $(${f2(z(x))}, ${f2(z(y))})$.`, `$${R}\\,(\\cos ${a / 3}^\\circ, \\sin ${a / 3}^\\circ)$ を加えると $(${f2(z(x))}, ${f2(z(y))})$ です。`]],
          set: { e, R },
        };
      }
      if (form === 1) {
        const m = r.pick([20, 22, 24, 25, 26, 28, 30]), v = (3 * e) / Math.sin(rad(m));
        return {
          q: [`The seals of an engine with $e = ${e}$ mm must not lean by more than $${m}^\\circ$. What is the shortest arm $R$, in mm, that allows this?`, `$e = ${e}$ mm のエンジンで、シールの傾きを $${m}^\\circ$ 以下にします。必要な腕の長さ $R$ は最短で何 mm ですか。`],
          a: { type: 'num', v, unit: ['mm', 'mm'] }, hint: ['Solve $\\sin\\varphi = 3e/R$ for $R$.', '$\\sin\\varphi = 3e/R$ を $R$ について解きます。'],
          sol: [[`At the limit $R = 3e/\\sin ${m}^\\circ = ${3 * e}/${f4(Math.sin(rad(m)))}$.`, `限界では $R = 3e/\\sin ${m}^\\circ = ${3 * e}/${f4(Math.sin(rad(m)))}$ です。`], [`So $R = ${f2(v)}$ mm, which is $K = ${f2(v / e)}$.`, `したがって $R = ${f2(v)}$ mm で、$K = ${f2(v / e)}$ です。`]],
          set: v >= 80 && v <= 130 ? { e, R: Math.round(v) } : { e },
        };
      }
      const b = r.int(8, 20) * 5, a = r.int(0, 4), V = r.int(3, 9) * 100, v = (V * 1000) / (3 * S3 * (R + a) * b);
      return {
        q: [`A chamber is to sweep $${V}$ cm³ with $R = ${R}$ mm, $a = ${a}$ mm and $b = ${b}$ mm. What throw $e$, in mm, is needed?`, `$R = ${R}$ mm、$a = ${a}$ mm、$b = ${b}$ mm で、1 室の排気量を $${V}$ cm³ にします。偏心 $e$ は何 mm 必要ですか。`],
        a: { type: 'num', v, unit: ['mm', 'mm'] }, hint: ['Solve $V_s = 3\\sqrt3\\,e(R+a)b$ for $e$, in cubic millimeters.', '$V_s = 3\\sqrt3\\,e(R+a)b$ を、立方ミリメートルで $e$ について解きます。'],
        sol: [[`$e = ${V * 1000}/(3\\sqrt3\\cdot ${R + a}\\cdot ${b})$.`, `$e = ${V * 1000}/(3\\sqrt3\\cdot ${R + a}\\cdot ${b})$ です。`], [`That is $${f2(v)}$ mm, with a greatest lean of the seals of ${3 * v < R ? `$${f1(deg(Math.asin((3 * v) / R)))}^\\circ$` : 'more than any seal could take'}.`, `これは $${f2(v)}$ mm で、シールの最大の傾きは${3 * v < R ? ` $${f1(deg(Math.asin((3 * v) / R)))}^\\circ$ です。` : 'どんなシールでも耐えられない大きさです。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), e = r.int(5, 17), R = r.int(80, 130);
      if (form === 0) {
        const E = r.int(1, 4), q = r.int(5, 12) * E;
        return {
          q: [`For $e = ${E}$ and $R = ${q}$, write the square of the pen's distance from the axis as a function of the shaft angle $\\alpha$ (in radians).`, `$e = ${E}$、$R = ${q}$ のとき、軸の中心からペンまでの距離の 2 乗を、軸の角度 $\\alpha$（ラジアン）の関数で書いてください。`],
          a: { type: 'expr', v: `${E * E + q * q}+${2 * E * q}*cos(2*alpha/3)`, vars: ['alpha'], lhs: ['$x^2+y^2 =$', '$x^2+y^2 =$'] }, hint: ['Add two vectors of lengths $e$ and $R$ that make the angle $\\alpha - \\alpha/3$.', '長さ $e$ と $R$ で、なす角が $\\alpha - \\alpha/3$ の 2 つのベクトルを足します。'],
          sol: [['The two vectors point in the directions $\\alpha$ and $\\alpha/3$, so the angle between them is $2\\alpha/3$.', '2 つのベクトルの向きは $\\alpha$ と $\\alpha/3$ なので、なす角は $2\\alpha/3$ です。'], [`By the law of cosines $x^2+y^2 = e^2 + R^2 + 2eR\\cos\\tfrac{2\\alpha}3 = ${E * E + q * q} + ${2 * E * q}\\cos\\tfrac{2\\alpha}3$.`, `余弦定理から $x^2+y^2 = e^2 + R^2 + 2eR\\cos\\tfrac{2\\alpha}3 = ${E * E + q * q} + ${2 * E * q}\\cos\\tfrac{2\\alpha}3$ です。`], ['It swings twice while $\\alpha$ runs through three turns: two ends and two waists.', '$\\alpha$ が 3 回転する間に 2 回振れます。端が 2 つ、くびれが 2 つあるからです。']],
        };
      }
      if (form === 1) {
        const v = R - 2 * e;
        return {
          q: [`The middle of a rotor face just clears the waist of the housing. How far, in mm, is it from the center of the rotor when $e = ${e}$ and $R = ${R}$ mm (taking $a = 0$)?`, `ローターの面の中央は、ハウジングのくびれにちょうど触れずに通ります。$e = ${e}$、$R = ${R}$ mm のとき、面の中央はローターの中心から何 mm 離れていますか（$a = 0$ とします）。`],
          a: { type: 'num', v, unit: ['mm', 'mm'], tol: 0.05 }, hint: ['When the face stands at the waist, the center of the rotor has moved toward that side by $e$.', '面がくびれに向いたとき、ローターの中心はその側へ $e$ だけ動いています。'],
          sol: [['The waist is $R - e$ from the axis.', 'くびれは軸から $R - e$ の距離にあります。'], [`The center of the rotor is $e$ nearer to it, so the face can be $R - 2e = ${v}$ mm from the center.`, `ローターの中心はそれより $e$ だけ近くにあるので、面の中央は中心から $R - 2e = ${v}$ mm まで張り出せます。`], [`A straight-sided triangle would reach only $R/2 = ${n(R / 2, 1)}$ mm, which is why the sides bulge.`, `辺がまっすぐな三角形なら $R/2 = ${n(R / 2, 1)}$ mm しかありません。だから辺が膨らんでいるのです。`]],
          set: { e, R, a: 0 },
        };
      }
      const rpm = r.int(4, 18) * 500, om = (rpm * 2 * PI) / 60, at = r.int(0, 1), sp = ((at ? R / 3 + e : R / 3 - e) * om) / 1000;
      return {
        q: [`The shaft runs at $${rpm}$ turns per minute, with $e = ${e}$ and $R = ${R}$ mm. How fast, in m/s, does the corner of the rotor slide past the ${at ? 'long end' : 'waist'} of the housing?`, `軸が毎分 $${rpm}$ 回転していて、$e = ${e}$、$R = ${R}$ mm です。ローターの角は、ハウジングの${at ? '端（最も遠いところ）' : 'くびれ'}を秒速何メートルで滑りますか。`],
        a: { type: 'num', v: sp, unit: ['m/s', 'm/s'] }, hint: [`Differentiate the curve: the arm contributes $R\\omega/3$, the throw $e\\omega$, ${at ? 'in the same direction' : 'in opposite directions'} there.`, `曲線を微分します。腕が $R\\omega/3$、偏心が $e\\omega$ で、そこでは${at ? '同じ向き' : '逆向き'}です。`],
        sol: [[`The shaft has $\\omega = ${rpm}\\cdot2\\pi/60 = ${f1(om)}$ per second.`, `軸の角速度は $\\omega = ${rpm}\\cdot2\\pi/60 = ${f1(om)}$ 毎秒です。`], [`The speed is $\\omega\\,(R/3 ${at ? '+' : '-'} e) = ${f1(om)}\\cdot ${n(R / 3 + (at ? e : -e), 2)}$ mm/s $= ${f2(sp)}$ m/s.`, `速さは $\\omega\\,(R/3 ${at ? '+' : '-'} e) = ${f1(om)}\\cdot ${n(R / 3 + (at ? e : -e), 2)}$ mm/s $= ${f2(sp)}$ m/s です。`], ['The seal rubs fastest at the ends and slowest at the waist.', 'シールは端で最も速く、くびれで最も遅くこすれます。']],
        set: { e, R },
      };
    },
  ];

  /* ---------------- 3. the cycle ---------------- */
  const RS = [7, 7.5, 8, 8.5, 9, 9.4, 9.7, 10, 10.5, 11];
  Q['wk-cycle'] = [
    (r) => {
      const form = r.int(0, 2), c = r.pick(RS);
      if (form === 0) {
        const v = 100 * (1 - c ** -0.4);
        return {
          q: [`What is the ideal efficiency, in percent, of an engine with compression ratio $r = ${c}$ ($\\gamma = 1.4$)?`, `圧縮比 $r = ${c}$ のエンジンの理想的な効率は何パーセントですか（$\\gamma = 1.4$）。`],
          a: { type: 'num', v, unit: ['%', '%'], tol: 0.06 }, hint: ['$\\eta = 1 - r^{-0.4}$.', '$\\eta = 1 - r^{-0.4}$ です。'],
          sol: [[`$${c}^{-0.4} = ${f4(c ** -0.4)}$.`, `$${c}^{-0.4} = ${f4(c ** -0.4)}$ です。`], [`So $\\eta = ${f2(v)}\\%$. The rest of the heat leaves with the exhaust, even in an ideal engine.`, `したがって $\\eta = ${f2(v)}\\%$ です。理想的なエンジンでも、残りの熱は排気とともに出ていきます。`]],
          set: { r: c },
        };
      }
      if (form === 1) {
        const p = r.pick([0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]), v = p * c ** 1.4;
        return {
          q: [`Mixture at $${p}$ bar is compressed to one part in $${c}$ of its volume without losing heat. What is its pressure then, in bar ($\\gamma = 1.4$)?`, `$${p}$ バールの混合気を、熱を逃がさずに体積の $${c}$ 分の 1 に圧縮します。圧力は何バールになりますか（$\\gamma = 1.4$）。`],
          a: { type: 'num', v, unit: ['bar', 'バール'] }, hint: ['$pV^\\gamma$ stays constant.', '$pV^\\gamma$ は一定です。'],
          sol: [[`The pressure grows by the factor $${c}^{1.4} = ${f2(c ** 1.4)}$.`, `圧力は $${c}^{1.4} = ${f2(c ** 1.4)}$ 倍になります。`], [`So it reaches $${p}\\cdot ${f2(c ** 1.4)} = ${f2(v)}$ bar.`, `したがって $${p}\\cdot ${f2(c ** 1.4)} = ${f2(v)}$ バールです。`]],
          set: { r: c, load: p },
        };
      }
      const Vs = r.pick([245, 294, 400, 498, 573, 654.7]), v = Vs / (c - 1);
      return {
        q: [`A chamber sweeps $${Vs}$ cm³ and has the compression ratio $${c}$. How large, in cm³, is its least volume?`, `1 室の排気量が $${Vs}$ cm³、圧縮比が $${c}$ です。最小の体積は何 cm³ ですか。`],
        a: { type: 'num', v, unit: CC }, hint: ['The ratio is $(V_{\\min}+V_s)/V_{\\min}$.', '圧縮比は $(V_{\\min}+V_s)/V_{\\min}$ です。'],
        sol: [[`From $${c} = 1 + V_s/V_{\\min}$ follows $V_{\\min} = V_s/${n(c - 1, 1)}$.`, `$${c} = 1 + V_s/V_{\\min}$ から $V_{\\min} = V_s/${n(c - 1, 1)}$ です。`], [`That is $${f2(v)}$ cm³, which includes the pocket cut into the face of the rotor.`, `これは $${f2(v)}$ cm³ で、ローターの面につけたくぼみも含みます。`]],
        set: { r: c },
      };
    },
    (r) => {
      const form = r.int(0, 2), c = r.pick(RS);
      if (form === 0) {
        const dT = r.int(12, 24) * 100, T2 = 300 * c ** 0.4, v = (c ** 1.4 * (T2 + dT)) / T2;
        return {
          q: [`Mixture at $1$ bar and $300$ K is compressed with $r = ${c}$, and burning then adds $${dT}$ K at constant volume. What is the peak pressure in bar ($\\gamma = 1.4$)?`, `$1$ バール、$300$ K の混合気を $r = ${c}$ で圧縮し、燃焼で体積一定のまま $${dT}$ K 上がります。最高圧力は何バールですか（$\\gamma = 1.4$）。`],
          a: { type: 'num', v, unit: ['bar', 'バール'] }, hint: ['First pressure and temperature after compression, then scale the pressure with the temperature.', 'まず圧縮後の圧力と温度を求め、次に圧力を温度に比例させます。'],
          sol: [[`After compression $T_2 = 300\\cdot ${c}^{0.4} = ${f1(T2)}$ K and $p_2 = ${c}^{1.4} = ${f2(c ** 1.4)}$ bar.`, `圧縮後は $T_2 = 300\\cdot ${c}^{0.4} = ${f1(T2)}$ K、$p_2 = ${c}^{1.4} = ${f2(c ** 1.4)}$ バールです。`], [`At constant volume $p$ grows with $T$: $p_3 = ${f2(c ** 1.4)}\\cdot ${f1(T2 + dT)}/${f1(T2)} = ${f2(v)}$ bar.`, `体積が一定なら $p$ は $T$ に比例するので、$p_3 = ${f2(c ** 1.4)}\\cdot ${f1(T2 + dT)}/${f1(T2)} = ${f2(v)}$ バールです。`]],
          set: dT === 1800 ? { r: c, load: 1 } : { r: c },
        };
      }
      if (form === 1) {
        const p = r.int(5, 60), th = r.pick([100, 105, 110, 120, 130, 135, 140, 150, 160]), dV = -(654.7 / 3) * Math.sin(2 * rad(th)), v = (p - 1) * 0.1 * dV;
        return {
          q: [`In a chamber of the 13B ($V_s = 654.7$ cm³) the pressure is $${p}$ bar while its face points in the direction $\\theta = ${th}^\\circ$. What torque, in N·m, does this chamber give the shaft against an outside pressure of $1$ bar?`, `13B（$V_s = 654.7$ cm³）の 1 室で、面の向きが $\\theta = ${th}^\\circ$ のとき圧力が $${p}$ バールです。外の圧力を $1$ バールとして、この空間が軸に与えるトルクは何 N·m ですか。`],
          a: { type: 'num', v, unit: ['N·m', 'N·m'] }, hint: ['$M = (p-p_0)\\,dV/d\\alpha$, and $1$ bar times $1$ cm³ is $0.1$ J.', '$M = (p-p_0)\\,dV/d\\alpha$ です。$1$ バール × $1$ cm³ は $0.1$ J です。'],
          sol: [[`$dV/d\\alpha = -\\tfrac{654.7}3\\sin ${2 * th}^\\circ = ${f2(dV)}$ cm³ per radian.`, `$dV/d\\alpha = -\\tfrac{654.7}3\\sin ${2 * th}^\\circ = ${f2(dV)}$ cm³ 毎ラジアンです。`], [`$M = ${p - 1}\\cdot ${f2(dV)}\\cdot0.1 = ${f1(v)}$ N·m. The chamber is growing, so the gas drives the shaft.`, `$M = ${p - 1}\\cdot ${f2(dV)}\\cdot0.1 = ${f1(v)}$ N·m です。空間が広がっているので、気体が軸を回します。`]],
        };
      }
      const W = r.int(20, 80) * 10, N = r.int(1, 4), v = (N * W) / (2 * PI);
      return {
        q: [`Each cycle in a chamber gives $${W}$ J of work. What is the mean torque, in N·m, of an engine with ${N} rotor${N > 1 ? 's' : ''}?`, `1 室の 1 サイクルの仕事は $${W}$ J です。ローターが ${N} 個のエンジンの平均トルクは何 N·m ですか。`],
        a: { type: 'num', v, unit: ['N·m', 'N·m'] }, hint: ['Each rotor completes one cycle per turn of the shaft, and work is torque times angle.', '各ローターは軸 1 回転に 1 サイクルを終えます。仕事はトルクと角度の積です。'],
        sol: [[`Per turn of the shaft the engine does $${N}\\cdot ${W} = ${N * W}$ J.`, `軸 1 回転の仕事は $${N}\\cdot ${W} = ${N * W}$ J です。`], [`A turn is $2\\pi$ radians, so the mean torque is $${N * W}/2\\pi = ${f2(v)}$ N·m.`, `1 回転は $2\\pi$ ラジアンなので、平均トルクは $${N * W}/2\\pi = ${f2(v)}$ N·m です。`]],
        set: N <= 3 ? { N } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([45, 48, 50, 52, 54, 55, 56, 58, 60, 62]), v = (1 - p / 100) ** -2.5;
        return {
          q: [`What compression ratio would an ideal engine need for an efficiency of $${p}\\%$ ($\\gamma = 1.4$)?`, `理想的なエンジンで効率を $${p}\\%$ にするには、圧縮比をいくつにすればよいですか（$\\gamma = 1.4$）。`],
          a: { type: 'num', v }, hint: ['Solve $1 - r^{-0.4} = \\eta$. The inverse of the power $0.4$ is the power $2.5$.', '$1 - r^{-0.4} = \\eta$ を解きます。$0.4$ 乗の逆は $2.5$ 乗です。'],
          sol: [[`$r^{-0.4} = 1 - ${p / 100} = ${n(1 - p / 100, 2)}$.`, `$r^{-0.4} = 1 - ${p / 100} = ${n(1 - p / 100, 2)}$ です。`], [`So $r = ${n(1 - p / 100, 2)}^{-2.5} = ${f2(v)}$.${v > 11 ? ' Gasoline would ignite by itself long before that in most engines.' : ''}`, `したがって $r = ${n(1 - p / 100, 2)}^{-2.5} = ${f2(v)}$ です。${v > 11 ? 'たいていのエンジンでは、そこまで圧縮する前にガソリンが自然に発火してしまいます。' : ''}`]],
          set: v >= 7 && v <= 11 ? { r: Math.round(v * 10) / 10 } : undefined,
        };
      }
      if (form === 1) {
        const g = r.pick([1.25, 1.3, 1.35, 1.4, 1.67]);
        return r.chance(0.5) ? {
          q: [`Write the ideal efficiency as a function of the compression ratio $r$ for a gas with $\\gamma = ${g}$.`, `$\\gamma = ${g}$ の気体について、理想的な効率を圧縮比 $r$ の関数で書いてください。`],
          a: { type: 'expr', v: `1-r^(${n(1 - g, 2).replace('−', '-')})`, vars: ['r'], dom: { r: [2, 14] }, lhs: ['$\\eta(r) =$', '$\\eta(r) =$'] }, hint: ['The exponent is $1 - \\gamma$.', '指数は $1 - \\gamma$ です。'],
          sol: [['Heat enters at $T_2$ to $T_3$ and leaves at $T_4$ to $T_1$, and both temperature ratios are $r^{\\gamma-1}$.', '熱は $T_2$ から $T_3$ で入り、$T_4$ から $T_1$ で出ます。温度の比はどちらも $r^{\\gamma-1}$ です。'], [`So $\\eta = 1 - r^{1-\\gamma} = 1 - r^{-${n(g - 1, 2)}}$.`, `したがって $\\eta = 1 - r^{1-\\gamma} = 1 - r^{-${n(g - 1, 2)}}$ です。`]],
        } : {
          q: [`Find the derivative $d\\eta/dr$ of the ideal efficiency for $\\gamma = ${g}$.`, `$\\gamma = ${g}$ のとき、理想的な効率の微分 $d\\eta/dr$ を求めてください。`],
          a: { type: 'expr', v: `${n(g - 1, 2)}*r^(-${g})`, vars: ['r'], dom: { r: [2, 14] }, lhs: ['$d\\eta/dr =$', '$d\\eta/dr =$'] }, hint: ['Differentiate $1 - r^{1-\\gamma}$.', '$1 - r^{1-\\gamma}$ を微分します。'],
          sol: [[`$\\dfrac{d}{dr}\\bigl(1 - r^{1-\\gamma}\\bigr) = (\\gamma-1)\\,r^{-\\gamma}$.`, `$\\dfrac{d}{dr}\\bigl(1 - r^{1-\\gamma}\\bigr) = (\\gamma-1)\\,r^{-\\gamma}$ です。`], [`For $\\gamma = ${g}$ that is $${n(g - 1, 2)}\\,r^{-${g}}$. It falls quickly: each further step in compression gains less.`, `$\\gamma = ${g}$ では $${n(g - 1, 2)}\\,r^{-${g}}$ です。急に小さくなるので、圧縮比を上げる効果はしだいに減ります。`]],
        };
      }
      const N = r.int(2, 6), v = 360 / N;
      return {
        q: [`An engine has $${N}$ rotors, evenly spaced round the shaft. How many degrees of shaft lie between one ignition and the next?`, `$${N}$ 個のローターを軸のまわりに等間隔にずらして取りつけたエンジンがあります。点火から次の点火まで、軸は何度回りますか。`],
        a: { type: 'num', v, unit: DG, tol: 0.05 }, hint: ['Every rotor fires once per turn of the shaft.', '各ローターは軸 1 回転に 1 回点火します。'],
        sol: [[`In $360^\\circ$ of shaft there are $${N}$ ignitions.`, `軸の $360^\\circ$ の間に $${N}$ 回点火します。`], [`Evenly spaced, that is $360^\\circ/${N} = ${n(v, 2)}^\\circ$. A four-stroke piston engine needs $${2 * N}$ cylinders for the same rhythm.`, `等間隔なので $360^\\circ/${N} = ${n(v, 2)}^\\circ$ ごとです。4 ストロークのピストンエンジンで同じ間隔にするには、シリンダーが $${2 * N}$ 個必要です。`]],
        set: N <= 3 ? { N } : undefined,
      };
    },
  ];
})();
