'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, DEG = PI / 180, NO = 1.6584, NE = 1.4864;
  const mod180 = (a) => ((a % 180) + 180) % 180;

  /* ---------------- jones-waveplate ---------------- */
  Q['jones-waveplate'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [mat, dn] = r.pick([['quartz', 0.0091], ['mica', 0.0050], ['calcite', 0.172]]), lam = r.pick([0.532, 0.589, 0.633, 0.78, 1.064]), frac = r.pick([[4, 'quarter', '4 分の 1'], [2, 'half', '2 分の 1']]), d = lam / (frac[0] * dn);
        const ja = { quartz: '水晶', mica: '雲母', calcite: '方解石' }[mat];
        return {
          q: [`How thick must a zero-order ${frac[1]}-wave plate of ${mat} ($\\Delta n = ${dn}$) be at $\\lambda = ${lam}\\ \\mu$m? In micrometres.`, `${ja}（$\\Delta n = ${dn}$）でできた 0 次の ${frac[2]} 波長板は、$\\lambda = ${lam}\\ \\mu$m で厚さがいくら必要ですか。マイクロメートルで答えてください。`],
          a: { type: 'num', v: d, rel: 0.005, unit: ['µm', 'µm'] },
          hint: ['The retardance $2\\pi\\,\\Delta n\\,d/\\lambda$ must equal the required fraction of $2\\pi$.', '位相差 $2\\pi\\,\\Delta n\\,d/\\lambda$ が、必要な $2\\pi$ の割合に等しくなるようにします。'],
          sol: [[`A ${frac[1]}-wave plate needs $\\Delta n\\,d = \\lambda/${frac[0]}$.`, `${frac[2]} 波長板では $\\Delta n\\,d = \\lambda/${frac[0]}$ が必要です。`], [`$d = ${lam}/(${frac[0]} \\times ${dn}) = ${n(d, 3)}\\ \\mu$m, ${d < 5 ? 'too thin to polish easily, which is why multi-order or compound plates are common' : 'a thin slice that has to be polished flat'}.`, `$d = ${lam}/(${frac[0]} \\times ${dn}) = ${n(d, 3)}\\ \\mu$m で、${d < 5 ? '磨くのが難しいほど薄いので、多次の板や貼り合わせの板がよく使われます' : '平らに磨き上げる必要のある薄い板です'}。`]],
          set: { G: 1 / frac[0] },
        };
      }
      const k = r.int(0, 2), a = r.pick([0.4, 0.5, 0.6, 0.75, 0.8]), opts = [['linear', '直線偏光'], ['circular', '円偏光'], ['elliptical', '楕円偏光']];
      const vec = k === 0 ? `(${n(a, 2)},\\ ${n(Math.sqrt(1 - a * a), 2)})` : k === 1 ? '\\tfrac{1}{\\sqrt2}(1,\\ i)' : `(${n(a, 2)},\\ ${n(Math.sqrt(1 - a * a), 2)}\\,i)`;
      return {
        q: [`What polarization does the Jones vector $${vec}$ describe?`, `ジョーンズベクトル $${vec}$ はどんな偏光を表しますか。`],
        a: { type: 'choice', opts, v: k, fixed: true },
        hint: ['Look at the relative phase of the two components and their sizes.', '2 つの成分の相対位相と大きさを見ます。'],
        sol: [[k === 0 ? 'Both components are real, so they are in phase: the field oscillates along a fixed line.' : k === 1 ? 'The components are equal in size and a quarter period apart ($i = e^{i\\pi/2}$).' : 'The components are a quarter period apart but unequal in size.', k === 0 ? '2 つの成分はどちらも実数で同位相なので、電場は一定の直線に沿って振動します。' : k === 1 ? '2 つの成分は大きさが等しく、4 分の 1 周期ずれています（$i = e^{i\\pi/2}$）。' : '2 つの成分は 4 分の 1 周期ずれていますが、大きさが違います。'], [k === 0 ? 'So the light is linearly polarized.' : k === 1 ? 'So the tip of the field runs round a circle: circular polarization.' : 'So the tip of the field traces an ellipse with its axes along $x$ and $y$.', k === 0 ? 'したがって直線偏光です。' : k === 1 ? 'したがって電場の先端は円を描き、円偏光です。' : 'したがって電場の先端は、軸が $x$ と $y$ に沿った楕円を描きます。']],
        set: k === 1 ? { th: 45, G: 0.25, phi: 0 } : k === 0 ? { G: 0 } : { th: Math.round(Math.acos(a) / DEG), G: 0.25, phi: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const phi = r.int(10, 170), d = r.pick([-40, -35, -25, -20, -15, -10, 10, 15, 20, 25, 30, 35, 40]), th = mod180(phi + d);
        return {
          q: [`Light polarized at $\\theta = ${th}^\\circ$ passes a quarter-wave plate with its fast axis at $\\varphi = ${phi}^\\circ$. What is the ellipticity angle $\\chi$ of the output, in degrees (positive for anticlockwise looking into the beam)?`, `$\\theta = ${th}^\\circ$ に偏光した光が、進相軸を $\\varphi = ${phi}^\\circ$ にした 4 分の 1 波長板を通ります。出力の楕円率角 $\\chi$ は何度ですか（ビームを正面から見て反時計回りを正とします）。`],
          a: { type: 'num', v: d, tol: 0.3, unit: ['°', '°'] },
          hint: ['In the plate frame the input is $(\\cos\\delta, \\sin\\delta)$ with $\\delta = \\theta - \\varphi$, and the plate multiplies the slow component by $i$.', '波長板の座標では入力は $(\\cos\\delta, \\sin\\delta)$、$\\delta = \\theta - \\varphi$ で、波長板は遅相成分に $i$ を掛けます。'],
          sol: [[`Relative to the fast axis the input is at $\\delta = ${th} - ${phi} \\equiv ${d}^\\circ$.`, `進相軸から測ると、入力は $\\delta = ${th} - ${phi} \\equiv ${d}^\\circ$ にあります。`], [`After the plate the field is $(\\cos\\delta,\\ i\\sin\\delta)$ in the plate frame: an ellipse with axes along the plate's axes and $\\tan\\chi = \\tan\\delta$.`, `波長板のあとの電場は、波長板の座標で $(\\cos\\delta,\\ i\\sin\\delta)$ です。軸が波長板の軸に沿った楕円で、$\\tan\\chi = \\tan\\delta$ です。`], [`So $\\chi = ${d}^\\circ$ and the axis ratio is $\\tan${Math.abs(d)}^\\circ = ${n(Math.tan(Math.abs(d) * DEG), 3)}$.`, `したがって $\\chi = ${d}^\\circ$ で、軸比は $\\tan${Math.abs(d)}^\\circ = ${n(Math.tan(Math.abs(d) * DEG), 3)}$ です。`]],
          set: { th, G: 0.25, phi },
        };
      }
      if (form === 1) {
        const th = r.int(0, 179), phi = r.int(0, 179), out = mod180(2 * phi - th);
        return {
          q: [`Linear light at $\\theta = ${th}^\\circ$ passes a half-wave plate with its fast axis at $\\varphi = ${phi}^\\circ$. At what angle (between $0^\\circ$ and $180^\\circ$) is the output polarized?`, `$\\theta = ${th}^\\circ$ の直線偏光が、進相軸を $\\varphi = ${phi}^\\circ$ にした 2 分の 1 波長板を通ります。出力は何度（$0^\\circ$ から $180^\\circ$）の向きに偏光していますか。`],
          a: { type: 'num', v: out, tol: 0.3, unit: ['°', '°'] },
          hint: ['A half-wave plate reflects the polarization direction in its fast axis.', '2 分の 1 波長板は、偏光の向きを進相軸について折り返します。'],
          sol: [[`Reflecting $\\theta$ in the line at $\\varphi$ gives $2\\varphi - \\theta = ${2 * phi - th}^\\circ$.`, `$\\theta$ を $\\varphi$ の直線について折り返すと $2\\varphi - \\theta = ${2 * phi - th}^\\circ$ です。`], [`Reduced to $[0^\\circ, 180^\\circ)$ that is $${out}^\\circ$; turning the plate by $\\alpha$ turns the output by $2\\alpha$.`, `$[0^\\circ, 180^\\circ)$ に直すと $${out}^\\circ$ です。波長板を $\\alpha$ 回すと、出力は $2\\alpha$ 回ります。`]],
          set: { th, G: 0.5, phi },
        };
      }
      const th = r.pick([10, 15, 20, 30, 35, 40, 50, 60, 70]), G = r.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]), S3 = Math.sin(2 * th * DEG) * Math.sin(2 * PI * G);
      return {
        q: [`Light polarized at $\\theta = ${th}^\\circ$ passes a retarder of $\\Gamma = ${G}$ waves with its fast axis along $x$. What is $S_3/S_0$ of the output? Three decimals.`, `$\\theta = ${th}^\\circ$ に偏光した光が、進相軸を $x$ に沿わせた位相差 $\\Gamma = ${G}$ 波長の位相板を通ります。出力の $S_3/S_0$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: S3, tol: 0.0006 },
        hint: ['The output is $(\\cos\\theta,\\ e^{i\\Gamma}\\sin\\theta)$; use $S_3 = 2\\,\\mathrm{Im}(E_x^*E_y)$.', '出力は $(\\cos\\theta,\\ e^{i\\Gamma}\\sin\\theta)$ です。$S_3 = 2\\,\\mathrm{Im}(E_x^*E_y)$ を使います。'],
        sol: [[`$S_3 = 2\\cos\\theta\\sin\\theta\\,\\sin\\Gamma = \\sin2\\theta\\,\\sin\\Gamma$ with $\\Gamma = ${n(360 * G, 0)}^\\circ$.`, `$S_3 = 2\\cos\\theta\\sin\\theta\\,\\sin\\Gamma = \\sin2\\theta\\,\\sin\\Gamma$ で、$\\Gamma = ${n(360 * G, 0)}^\\circ$ です。`], [`$S_3/S_0 = \\sin${2 * th}^\\circ \\times \\sin${n(360 * G, 0)}^\\circ = ${n(S3, 3)}$, so $\\chi = \\tfrac12\\arcsin(${n(S3, 3)}) = ${n(Math.asin(S3) / 2 / DEG, 1)}^\\circ$.`, `$S_3/S_0 = \\sin${2 * th}^\\circ \\times \\sin${n(360 * G, 0)}^\\circ = ${n(S3, 3)}$ で、$\\chi = \\tfrac12\\arcsin(${n(S3, 3)}) = ${n(Math.asin(S3) / 2 / DEG, 1)}^\\circ$ です。`]],
        set: { th, G, phi: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const G = r.pick([['0.25', 1, 'quarter', '4 分の 1'], ['0.5', 0, 'half', '2 分の 1']]);
        if (G[1] === 1) return {
          q: ['Light polarized at angle $\\theta$ passes a quarter-wave plate with its fast axis along $x$. Write $S_3/S_0$ of the output as a function of $x = \\theta$ (radians).', '角度 $\\theta$ に偏光した光が、進相軸を $x$ 軸に沿わせた 4 分の 1 波長板を通ります。出力の $S_3/S_0$ を $x = \\theta$（ラジアン）の関数として書いてください。'],
          a: { type: 'expr', v: 'sin(2x)', vars: ['x'], dom: { x: [0.1, 1.4] }, lhs: ['$S_3/S_0 =$', '$S_3/S_0 =$'] },
          hint: ['The output is $(\\cos\\theta,\\ i\\sin\\theta)$.', '出力は $(\\cos\\theta,\\ i\\sin\\theta)$ です。'],
          sol: [['$E_x^*E_y = \\cos\\theta \\cdot i\\sin\\theta$, whose imaginary part is $\\cos\\theta\\sin\\theta$.', '$E_x^*E_y = \\cos\\theta \\cdot i\\sin\\theta$ で、その虚部は $\\cos\\theta\\sin\\theta$ です。'], ['$S_3 = 2\\cos\\theta\\sin\\theta = \\sin2\\theta$ and $S_0 = 1$.', '$S_3 = 2\\cos\\theta\\sin\\theta = \\sin2\\theta$、$S_0 = 1$ です。'], ['It reaches $\\pm1$, circular light, at $\\theta = \\pm45^\\circ$, and vanishes when the input lies along an axis.', '$\\theta = \\pm45^\\circ$ で $\\pm1$、つまり円偏光になり、入力が軸に沿うときに 0 になります。']],
          set: { G: 0.25, phi: 0 },
        };
        return {
          q: ['Light polarized at angle $\\theta$ passes a half-wave plate with its fast axis along $x$. Write $S_2/S_0$ of the output as a function of $x = \\theta$ (radians).', '角度 $\\theta$ に偏光した光が、進相軸を $x$ 軸に沿わせた 2 分の 1 波長板を通ります。出力の $S_2/S_0$ を $x = \\theta$（ラジアン）の関数として書いてください。'],
          a: { type: 'expr', v: '-sin(2x)', vars: ['x'], dom: { x: [0.1, 1.4] }, lhs: ['$S_2/S_0 =$', '$S_2/S_0 =$'] },
          hint: ['The output is $(\\cos\\theta,\\ -\\sin\\theta)$.', '出力は $(\\cos\\theta,\\ -\\sin\\theta)$ です。'],
          sol: [['A half-wave plate multiplies the slow component by $e^{i\\pi} = -1$, giving $(\\cos\\theta,\\ -\\sin\\theta)$.', '2 分の 1 波長板は遅相成分に $e^{i\\pi} = -1$ を掛けるので、出力は $(\\cos\\theta,\\ -\\sin\\theta)$ です。'], ['$S_2 = 2\\,\\mathrm{Re}(E_x^*E_y) = -2\\cos\\theta\\sin\\theta = -\\sin2\\theta$.', '$S_2 = 2\\,\\mathrm{Re}(E_x^*E_y) = -2\\cos\\theta\\sin\\theta = -\\sin2\\theta$ です。'], ['The light is still linear, now at $-\\theta$: reflected in the fast axis.', '光は直線偏光のままで、向きは $-\\theta$、つまり進相軸について折り返されています。']],
          set: { G: 0.5, phi: 0 },
        };
      }
      if (form === 1) {
        const th = r.int(50, 179), sgn = r.sign(), phi = mod180(th - 45 * sgn);
        return {
          q: [`Linear light arrives at $\\theta = ${th}^\\circ$. At what angle $\\varphi$ (between $0^\\circ$ and $180^\\circ$) must a quarter-wave plate's fast axis be set to make circular light that turns ${sgn > 0 ? 'anticlockwise' : 'clockwise'} as seen looking into the beam?`, `直線偏光が $\\theta = ${th}^\\circ$ で入射します。ビームを正面から見て${sgn > 0 ? '反時計回り' : '時計回り'}に回る円偏光を作るには、4 分の 1 波長板の進相軸を何度（$0^\\circ$ から $180^\\circ$）にすればよいですか。`],
          a: { type: 'num', v: phi, tol: 0.3, unit: ['°', '°'] },
          hint: ['For a quarter-wave plate $\\chi = \\theta - \\varphi$ when $|\\theta - \\varphi| \\le 45^\\circ$, and circular light needs $\\chi = \\pm45^\\circ$.', '4 分の 1 波長板では $|\\theta - \\varphi| \\le 45^\\circ$ のとき $\\chi = \\theta - \\varphi$ で、円偏光には $\\chi = \\pm45^\\circ$ が必要です。'],
          sol: [[`${sgn > 0 ? 'Anticlockwise' : 'Clockwise'} circular light has $\\chi = ${45 * sgn}^\\circ$.`, `${sgn > 0 ? '反時計回り' : '時計回り'}の円偏光は $\\chi = ${45 * sgn}^\\circ$ です。`], [`$\\varphi = \\theta - \\chi = ${th} - (${45 * sgn}) = ${th - 45 * sgn}^\\circ$, which is $${phi}^\\circ$ in $[0^\\circ, 180^\\circ)$.`, `$\\varphi = \\theta - \\chi = ${th} - (${45 * sgn}) = ${th - 45 * sgn}^\\circ$ で、$[0^\\circ, 180^\\circ)$ では $${phi}^\\circ$ です。`], ['Turning the plate a further $90^\\circ$ swaps its fast and slow axes and reverses the sense.', '波長板をさらに $90^\\circ$ 回すと進相軸と遅相軸が入れ替わり、回転の向きが逆になります。']],
          set: { th, G: 0.25, phi },
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k === 0 ? 'Two identical quarter-wave plates are stacked with their fast axes parallel. What does the pair act as?' : 'Two identical quarter-wave plates are stacked with their fast axes crossed at $90^\\circ$. What does the pair act as?', k === 0 ? '同じ 4 分の 1 波長板 2 枚を、進相軸を平行にして重ねます。この組は何としてはたらきますか。' : '同じ 4 分の 1 波長板 2 枚を、進相軸を $90^\\circ$ 交差させて重ねます。この組は何としてはたらきますか。'],
        a: { type: 'choice', opts: [['a half-wave plate', '2 分の 1 波長板'], ['nothing at all: the retardances cancel', '何もしない（位相差が打ち消し合う）'], ['a circular polarizer', '円偏光子'], ['a linear polarizer at 45°', '45° の直線偏光子']], v: k },
        hint: ['Retardances along the same slow axis add; along crossed axes they subtract.', '同じ遅相軸に沿った位相差は足され、交差した軸では引かれます。'],
        sol: [[k === 0 ? 'The slow axes coincide, so the delays add: $\\pi/2 + \\pi/2 = \\pi$.' : 'The slow axis of one is the fast axis of the other, so the delays cancel: $\\pi/2 - \\pi/2 = 0$.', k === 0 ? '遅相軸が一致するので遅れは足され、$\\pi/2 + \\pi/2 = \\pi$ です。' : '一方の遅相軸は他方の進相軸なので遅れは打ち消し、$\\pi/2 - \\pi/2 = 0$ です。'], [k === 0 ? 'In matrices, $\\mathrm{diag}(1, i)^2 = \\mathrm{diag}(1, -1)$: a half-wave plate.' : 'In matrices, $\\mathrm{diag}(1, i)\\,\\mathrm{diag}(i, 1) = i\\,I$: the identity up to a phase.', k === 0 ? '行列では $\\mathrm{diag}(1, i)^2 = \\mathrm{diag}(1, -1)$ で、2 分の 1 波長板です。' : '行列では $\\mathrm{diag}(1, i)\\,\\mathrm{diag}(i, 1) = i\\,I$ で、位相を除いて単位行列です。'], ['No retarder absorbs light, so neither pair can act as a polarizer.', '位相板は光を吸収しないので、どちらの組も偏光子にはなりません。']],
        set: { G: k === 0 ? 0.5 : 0 },
      };
    },
  ];

  /* ---------------- calcite-walkoff ---------------- */
  const nE = (t, no = NO, ne = NE) => 1 / Math.sqrt(Math.cos(t * DEG) ** 2 / (no * no) + Math.sin(t * DEG) ** 2 / (ne * ne));
  const rhoOf = (t, no = NO, ne = NE) => Math.atan((no * no) / (ne * ne) * Math.tan(t * DEG)) - t * DEG;
  Q['calcite-walkoff'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const rho = r.pick([2.5, 3.5, 4.8, 5.5, 6.0, 6.23]), d = r.int(3, 30), s = d * Math.tan(rho * DEG);
        return {
          q: [`The extraordinary ray in a calcite block leans $${rho}^\\circ$ from the ordinary one. How far apart are the two spots after $${d}$ mm of crystal? In mm, two decimals.`, `方解石のブロックの中で、異常光線は常光線から $${rho}^\\circ$ 傾いています。結晶を $${d}$ mm 通ったあと、2 つのスポットの間隔はいくらですか。mm で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.006, unit: ['mm', 'mm'] },
          hint: ['The two rays leave the same point on the top face and travel straight through the thickness.', '2 本の光線は上面の同じ点から出て、厚さ方向にまっすぐ進みます。'],
          sol: [[`$s = d\\tan\\rho = ${d} \\times \\tan${rho}^\\circ$.`, `$s = d\\tan\\rho = ${d} \\times \\tan${rho}^\\circ$ です。`], [`$s = ${d} \\times ${n(Math.tan(rho * DEG), 4)} = ${n(s, 2)}$ mm: the image is doubled by about ${n(100 * Math.tan(rho * DEG), 0)}% of the thickness.`, `$s = ${d} \\times ${n(Math.tan(rho * DEG), 4)} = ${n(s, 2)}$ mm です。像は厚さの約 ${n(100 * Math.tan(rho * DEG), 0)}% だけずれて二重になります。`]],
          set: { d },
        };
      }
      const a = r.int(0, 179), b = r.int(0, 359), Ie = Math.cos((a - b) * DEG) ** 2;
      return {
        q: [`The polarizer is at $\\alpha = ${a}^\\circ$ and the plane containing the optic axis at $\\beta = ${b}^\\circ$. What fraction of the light goes into the extraordinary spot? Three decimals.`, `偏光子は $\\alpha = ${a}^\\circ$、光学軸を含む面は $\\beta = ${b}^\\circ$ にあります。異常光のスポットに入る光の割合はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Ie, tol: 0.0006 },
        hint: ['The e ray is polarized in the plane of the axis; project the input onto it.', '異常光線は軸を含む面内で偏光しています。入力をその向きに射影します。'],
        sol: [[`The angle between the input and the e polarization is $${a} - ${b} = ${a - b}^\\circ$.`, `入力と異常光の偏光のなす角は $${a} - ${b} = ${a - b}^\\circ$ です。`], [`By Malus's law $I_e = \\cos^2(${a - b}^\\circ) = ${n(Ie, 3)}$, and the o spot gets the rest, $${n(1 - Ie, 3)}$.`, `マリュスの法則から $I_e = \\cos^2(${a - b}^\\circ) = ${n(Ie, 3)}$ で、常光のスポットは残りの $${n(1 - Ie, 3)}$ を受けます。`]],
        set: { al: a, rot: b },
      };
    },
    (r) => {
      const form = r.int(0, 2), th = r.pick([15, 20, 25, 30, 35, 40, 44.6, 50, 55, 60, 70, 75]);
      if (form === 0) {
        const nn = nE(th);
        return {
          q: [`In calcite ($n_o = 1.6584$, $n_e = 1.4864$), what index does the extraordinary wave see when its wave normal is $${th}^\\circ$ from the optic axis? Four decimals.`, `方解石（$n_o = 1.6584$、$n_e = 1.4864$）で、波面法線が光学軸から $${th}^\\circ$ のとき、異常光が感じる屈折率はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: nn, tol: 0.00006 },
          hint: ['$1/n^2 = \\cos^2\\theta/n_o^2 + \\sin^2\\theta/n_e^2$.', '$1/n^2 = \\cos^2\\theta/n_o^2 + \\sin^2\\theta/n_e^2$ です。'],
          sol: [[`$1/n^2 = ${n(Math.cos(th * DEG) ** 2, 4)}/${n(NO * NO, 4)} + ${n(Math.sin(th * DEG) ** 2, 4)}/${n(NE * NE, 4)} = ${n(1 / nn / nn, 5)}$.`, `$1/n^2 = ${n(Math.cos(th * DEG) ** 2, 4)}/${n(NO * NO, 4)} + ${n(Math.sin(th * DEG) ** 2, 4)}/${n(NE * NE, 4)} = ${n(1 / nn / nn, 5)}$ です。`], [`$n = ${n(nn, 4)}$, between $n_e$ across the axis and $n_o$ along it.`, `$n = ${n(nn, 4)}$ で、軸に垂直なときの $n_e$ と軸に沿うときの $n_o$ の間にあります。`]],
          set: { th },
        };
      }
      if (form === 1) {
        const rho = rhoOf(th), thr = th * DEG + rho;
        return {
          q: [`In calcite ($n_o = 1.6584$, $n_e = 1.4864$) the wave normal makes $${th}^\\circ$ with the optic axis. What is the walk-off angle $\\rho$? In degrees, two decimals.`, `方解石（$n_o = 1.6584$、$n_e = 1.4864$）で、波面法線が光学軸と $${th}^\\circ$ をなします。ウォークオフ角 $\\rho$ はいくらですか。度で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: rho / DEG, tol: 0.006, unit: ['°', '°'] },
          hint: ['The ray direction obeys $\\tan\\theta_r = (n_o/n_e)^2\\tan\\theta$.', '光線の向きは $\\tan\\theta_r = (n_o/n_e)^2\\tan\\theta$ を満たします。'],
          sol: [[`$(n_o/n_e)^2 = ${n((NO / NE) ** 2, 4)}$, so $\\tan\\theta_r = ${n((NO / NE) ** 2, 4)} \\times \\tan${th}^\\circ = ${n(Math.tan(thr), 4)}$ and $\\theta_r = ${n(thr / DEG, 2)}^\\circ$.`, `$(n_o/n_e)^2 = ${n((NO / NE) ** 2, 4)}$ なので、$\\tan\\theta_r = ${n((NO / NE) ** 2, 4)} \\times \\tan${th}^\\circ = ${n(Math.tan(thr), 4)}$、$\\theta_r = ${n(thr / DEG, 2)}^\\circ$ です。`], [`$\\rho = \\theta_r - \\theta = ${n(rho / DEG, 2)}^\\circ$, with the ray further from the axis than the wave normal, as in every negative crystal.`, `$\\rho = \\theta_r - \\theta = ${n(rho / DEG, 2)}^\\circ$ で、すべての負結晶と同じく、光線は波面法線より軸から離れています。`]],
          set: { th },
        };
      }
      const rho = rhoOf(th), s = r.pick([0.5, 0.8, 1.0, 1.5, 2.0, 2.5, 3.0]), d = s / Math.tan(rho);
      return {
        q: [`A calcite beam displacer cut with its axis at $${th}^\\circ$ to the beam (walk-off $${n(rho / DEG, 2)}^\\circ$) must separate the two beams by $${s}$ mm. How thick must it be? In mm, one decimal.`, `軸がビームと $${th}^\\circ$ をなすように切った方解石のビームディスプレーサー（ウォークオフ $${n(rho / DEG, 2)}^\\circ$）で、2 本のビームを $${s}$ mm 離したいとします。厚さはいくら必要ですか。mm で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: d, tol: 0.06, unit: ['mm', 'mm'] },
        hint: ['Invert $s = d\\tan\\rho$.', '$s = d\\tan\\rho$ を逆に解きます。'],
        sol: [[`$d = s/\\tan\\rho = ${s}/\\tan${n(rho / DEG, 2)}^\\circ = ${s}/${n(Math.tan(rho), 4)}$.`, `$d = s/\\tan\\rho = ${s}/\\tan${n(rho / DEG, 2)}^\\circ = ${s}/${n(Math.tan(rho), 4)}$ です。`], [`$d = ${n(d, 1)}$ mm, roughly ${n(1 / Math.tan(rho), 0)} times the separation.`, `$d = ${n(d, 1)}$ mm で、間隔のおよそ ${n(1 / Math.tan(rho), 0)} 倍です。`]],
        set: { th: Math.round(th * 10) / 10, d: Math.min(30, Math.max(2, Math.round(d))) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [mat, no, ne, ja] = r.pick([['calcite', 1.6584, 1.4864, '方解石'], ['sodium nitrate', 1.587, 1.336, '硝酸ナトリウム'], ['rutile', 2.613, 2.909, 'ルチル'], ['lithium niobate', 2.286, 2.203, 'ニオブ酸リチウム'], ['crystalline quartz', 1.5443, 1.5534, '水晶']]);
        const rm = Math.atan(Math.abs(no * no - ne * ne) / (2 * no * ne)), tm = Math.atan(ne / no);
        return {
          q: [`For ${mat} ($n_o = ${no}$, $n_e = ${ne}$), what is the largest possible walk-off angle? In degrees, two decimals.`, `${ja}（$n_o = ${no}$、$n_e = ${ne}$）で、ウォークオフ角が最大でいくらになりますか。度で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: rm / DEG, tol: 0.006, unit: ['°', '°'] },
          hint: ['Maximize $\\theta_r - \\theta$ with $\\tan\\theta_r = (n_o/n_e)^2\\tan\\theta$; it happens at $\\tan\\theta = n_e/n_o$.', '$\\tan\\theta_r = (n_o/n_e)^2\\tan\\theta$ のもとで $\\theta_r - \\theta$ を最大にします。最大は $\\tan\\theta = n_e/n_o$ で起きます。'],
          sol: [[`At $\\tan\\theta = n_e/n_o$, $\\theta = ${n(tm / DEG, 2)}^\\circ$, and $\\tan\\rho_{\\max} = |n_o^2 - n_e^2|/(2n_on_e)$.`, `$\\tan\\theta = n_e/n_o$、つまり $\\theta = ${n(tm / DEG, 2)}^\\circ$ で、$\\tan\\rho_{\\max} = |n_o^2 - n_e^2|/(2n_on_e)$ です。`], [`$\\tan\\rho_{\\max} = ${n(Math.abs(no * no - ne * ne), 4)}/${n(2 * no * ne, 4)} = ${n(Math.tan(rm), 4)}$, so $\\rho_{\\max} = ${n(rm / DEG, 2)}^\\circ$.`, `$\\tan\\rho_{\\max} = ${n(Math.abs(no * no - ne * ne), 4)}/${n(2 * no * ne, 4)} = ${n(Math.tan(rm), 4)}$ なので、$\\rho_{\\max} = ${n(rm / DEG, 2)}^\\circ$ です。`], [rm / DEG > 2 ? 'A strongly birefringent crystal: a few millimetres separate the beams cleanly.' : 'Weakly birefringent: the beams barely separate, though the phase difference is still large enough for wave plates.', rm / DEG > 2 ? '複屈折が大きい結晶で、数ミリメートルの厚さでビームがはっきり分かれます。' : '複屈折が小さく、ビームはほとんど分かれませんが、位相差は波長板に使うには十分な大きさです。']],
        };
      }
      if (form === 1) {
        const ratio = r.pick([2, 3, 4, 0.5, 0.25, 9, 1.5]), ang = Math.atan(1 / Math.sqrt(ratio)) / DEG;
        return {
          q: [`How far (between $0^\\circ$ and $90^\\circ$) must the polarizer be turned from the plane of the optic axis to make the e spot $${ratio}$ times as bright as the o spot? In degrees, one decimal.`, `異常光のスポットを常光のスポットの $${ratio}$ 倍の明るさにするには、偏光子を光学軸を含む面から何度（$0^\\circ$ から $90^\\circ$）回せばよいですか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: ang, tol: 0.06, unit: ['°', '°'] },
          hint: ['$I_e/I_o = \\cos^2\\delta/\\sin^2\\delta = \\cot^2\\delta$.', '$I_e/I_o = \\cos^2\\delta/\\sin^2\\delta = \\cot^2\\delta$ です。'],
          sol: [[`$\\cot^2\\delta = ${ratio}$ gives $\\tan\\delta = 1/\\sqrt{${ratio}} = ${n(1 / Math.sqrt(ratio), 4)}$.`, `$\\cot^2\\delta = ${ratio}$ から $\\tan\\delta = 1/\\sqrt{${ratio}} = ${n(1 / Math.sqrt(ratio), 4)}$ です。`], [`$\\delta = ${n(ang, 1)}^\\circ$; at $45^\\circ$ the spots are equal, and the light is shared but never lost.`, `$\\delta = ${n(ang, 1)}^\\circ$ です。$45^\\circ$ では 2 つのスポットは等しく、光は分け合われるだけで失われません。`]],
          set: { al: Math.round(30 + ang), rot: 30 },
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k === 0 ? 'In a positive crystal such as quartz ($n_e > n_o$), which way does the extraordinary ray lean compared with the wave normal?' : 'In a negative crystal such as calcite ($n_e < n_o$), which way does the extraordinary ray lean compared with the wave normal?', k === 0 ? '水晶のような正結晶（$n_e > n_o$）では、異常光線は波面法線に比べてどちらへ傾きますか。' : '方解石のような負結晶（$n_e < n_o$）では、異常光線は波面法線に比べてどちらへ傾きますか。'],
        a: { type: 'choice', opts: [['towards the optic axis', '光学軸に近づく向き'], ['away from the optic axis', '光学軸から離れる向き'], ['it does not lean at all', 'まったく傾かない']], v: k, fixed: true },
        hint: ['Use $\\tan\\theta_r = (n_o/n_e)^2\\tan\\theta$ and compare $\\theta_r$ with $\\theta$.', '$\\tan\\theta_r = (n_o/n_e)^2\\tan\\theta$ を使い、$\\theta_r$ と $\\theta$ を比べます。'],
        sol: [[k === 0 ? 'With $n_e > n_o$ the factor $(n_o/n_e)^2$ is below one, so $\\theta_r < \\theta$.' : 'With $n_e < n_o$ the factor $(n_o/n_e)^2$ exceeds one, so $\\theta_r > \\theta$.', k === 0 ? '$n_e > n_o$ では係数 $(n_o/n_e)^2$ は 1 より小さいので、$\\theta_r < \\theta$ です。' : '$n_e < n_o$ では係数 $(n_o/n_e)^2$ は 1 より大きいので、$\\theta_r > \\theta$ です。'], [k === 0 ? 'The ray is closer to the axis than the wave normal: it leans towards the axis.' : 'The ray is further from the axis than the wave normal: it leans away from the axis.', k === 0 ? '光線は波面法線より軸に近く、軸に近づく向きに傾きます。' : '光線は波面法線より軸から遠く、軸から離れる向きに傾きます。'], ['Geometrically, the index ellipse is stretched along or across the axis, and its normal tips the same way.', '幾何学的には、屈折率の楕円が軸に沿って、または軸に垂直に引き伸ばされていて、その法線も同じ向きに傾きます。']],
      };
    },
  ];

  /* ---------------- michelson-coherence ---------------- */
  const KG = PI * PI / (4 * Math.LN2);
  Q['michelson-coherence'] = [
    (r) => {
      const form = r.int(0, 1), lam = r.pick([0.4880, 0.5145, 0.5461, 0.5893, 0.6328, 0.6943]);
      if (form === 0) {
        const d = r.step(5, 60, 0.5), N = (2 * d) / lam;
        return {
          q: [`In a Michelson interferometer lit at $\\lambda = ${lam}\\ \\mu$m, the movable mirror is moved $${d}\\ \\mu$m. How many fringes pass the centre of the field? One decimal.`, `$\\lambda = ${lam}\\ \\mu$m の光で照らしたマイケルソン干渉計で、可動鏡を $${d}\\ \\mu$m 動かします。視野の中心を縞が何本通り過ぎますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: N, tol: 0.06 },
          hint: ['The light goes to the mirror and back, so the path changes by twice the mirror travel.', '光は鏡まで行って戻るので、光路は鏡の移動の 2 倍だけ変わります。'],
          sol: [[`$\\Delta = 2d = ${n(2 * d, 1)}\\ \\mu$m.`, `$\\Delta = 2d = ${n(2 * d, 1)}\\ \\mu$m です。`], [`One fringe per wavelength of path: $N = ${n(2 * d, 1)}/${lam} = ${n(N, 1)}$. Counting fringes is how the metre was once compared with a wavelength of light.`, `光路 1 波長ごとに 1 本なので、$N = ${n(2 * d, 1)}/${lam} = ${n(N, 1)}$ です。かつてメートルは、このように縞を数えて光の波長と比べられました。`]],
        };
      }
      const N = r.int(20, 900), d = (N * lam) / 2;
      return {
        q: [`While the mirror moves, $${N}$ fringes are counted with light of $\\lambda = ${lam}\\ \\mu$m. How far did the mirror move? In micrometres, two decimals.`, `鏡を動かす間に、$\\lambda = ${lam}\\ \\mu$m の光で縞が $${N}$ 本数えられました。鏡はどれだけ動きましたか。マイクロメートルで、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: d, tol: 0.006, unit: ['µm', 'µm'] },
        hint: ['Each fringe is one wavelength of path, half a wavelength of mirror travel.', '縞 1 本は光路で 1 波長、鏡の移動で半波長です。'],
        sol: [[`$d = N\\lambda/2 = ${N} \\times ${lam}/2$.`, `$d = N\\lambda/2 = ${N} \\times ${lam}/2$ です。`], [`$d = ${n(d, 2)}\\ \\mu$m, measured to a fraction of a wavelength without touching anything.`, `$d = ${n(d, 2)}\\ \\mu$m で、何にも触れずに波長以下の精度で測れます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [lam, dl, en, ja] = r.pick([[0.546, 10, 'a 10 nm interference filter', '10 nm 幅の干渉フィルター'], [0.65, 2, 'a 2 nm filter', '2 nm 幅のフィルター'], [0.85, 40, 'a near-infrared LED', '近赤外 LED'], [0.55, 100, 'white light', '白色光'], [1.55, 0.8, 'a telecom laser diode', '通信用レーザーダイオード'], [0.633, 0.002, 'a helium-neon laser', 'ヘリウムネオンレーザー']]), Lc = (lam * lam) / (dl * 1e-3);
        return {
          q: [`Estimate the coherence length $\\lambda^2/\\Delta\\lambda$ of ${en} at $\\lambda = ${lam}\\ \\mu$m with $\\Delta\\lambda = ${dl}$ nm. In micrometres.`, `$\\lambda = ${lam}\\ \\mu$m、$\\Delta\\lambda = ${dl}$ nm の${ja}のコヒーレンス長 $\\lambda^2/\\Delta\\lambda$ を見積もってください。マイクロメートルで答えてください。`],
          a: { type: 'num', v: Lc, rel: 0.005, unit: ['µm', 'µm'] },
          hint: ['Put both lengths in micrometres: $\\Delta\\lambda = ' + dl / 1000 + '\\ \\mu$m.', '両方の長さをマイクロメートルにそろえます。$\\Delta\\lambda = ' + dl / 1000 + '\\ \\mu$m です。'],
          sol: [[`$L_c = ${lam}^2/${dl / 1000} = ${n(lam * lam, 4)}/${dl / 1000}$.`, `$L_c = ${lam}^2/${dl / 1000} = ${n(lam * lam, 4)}/${dl / 1000}$ です。`], [`$L_c = ${n(Lc, 1)}\\ \\mu$m${Lc > 1e4 ? `, that is ${n(Lc / 1e4, 1)} cm` : ''}: fringes survive only while the path difference stays well inside this.`, `$L_c = ${n(Lc, 1)}\\ \\mu$m${Lc > 1e4 ? `、つまり ${n(Lc / 1e4, 1)} cm` : ''} です。縞が残るのは、光路差がこれより十分小さい間だけです。`]],
          set: dl === 10 ? { src: 2 } : dl === 100 ? { src: 3 } : dl < 0.01 ? { src: 0 } : undefined,
        };
      }
      if (form === 1) {
        const Lc = r.pick([3, 12, 29.8, 50, 100]), x = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), D = x * Lc, V = Math.exp(-KG * x * x);
        return {
          q: [`A source with a Gaussian spectrum has coherence length $L_c = ${Lc}\\ \\mu$m. What is the fringe visibility at path difference $${n(D, 2)}\\ \\mu$m? Three decimals.`, `ガウス型のスペクトルをもつ光源のコヒーレンス長が $L_c = ${Lc}\\ \\mu$m です。光路差 $${n(D, 2)}\\ \\mu$m での縞の可視度はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: V, tol: 0.0006 },
          hint: ['$V = \\exp[-(\\pi^2/4\\ln2)(\\Delta/L_c)^2]$, and $\\pi^2/4\\ln2 = 3.560$.', '$V = \\exp[-(\\pi^2/4\\ln2)(\\Delta/L_c)^2]$ で、$\\pi^2/4\\ln2 = 3.560$ です。'],
          sol: [[`$\\Delta/L_c = ${x}$, so the exponent is $-3.560 \\times ${n(x * x, 2)} = ${n(-KG * x * x, 3)}$.`, `$\\Delta/L_c = ${x}$ なので、指数は $-3.560 \\times ${n(x * x, 2)} = ${n(-KG * x * x, 3)}$ です。`], [`$V = ${n(V, 3)}$${Math.abs(V - 0.5) < 0.1 ? ', close to the half-visibility point at $0.44\\,L_c$' : ''}.`, `$V = ${n(V, 3)}$ です${Math.abs(V - 0.5) < 0.1 ? '。可視度が半分になる $0.44\\,L_c$ の近くです' : ''}。`]],
          set: Lc === 29.8 ? { src: 2, pos: Math.round((D / 60) * 1000) / 1000 } : undefined,
        };
      }
      const [l1, l2, en, ja] = r.pick([[0.58900, 0.58959, 'the sodium D lines', 'ナトリウムの D 線'], [0.57696, 0.57907, 'the mercury yellow doublet', '水銀の黄色の二重線'], [0.76649, 0.76990, 'the potassium resonance lines', 'カリウムの共鳴線'], [0.85211, 0.89435, 'the caesium D lines', 'セシウムの D 線']]), per = (l1 * l2) / (l2 - l1), mir = per / 2;
      return {
        q: [`How far must the mirror move between successive visibility minima for ${en}, at $${l1}$ and $${l2}\\ \\mu$m? In micrometres, to the nearest micrometre.`, `${ja}（$${l1}$ と $${l2}\\ \\mu$m）では、可視度が最小になる位置から次の最小の位置まで、鏡をどれだけ動かす必要がありますか。マイクロメートルで、1 の位まで答えてください。`],
        a: { type: 'num', v: mir, tol: 0.6, unit: ['µm', 'µm'] },
        hint: ['The two fringe patterns slip by one fringe when the path changes by $1/(\\sigma_1 - \\sigma_2) = \\lambda_1\\lambda_2/(\\lambda_2 - \\lambda_1)$.', '光路が $1/(\\sigma_1 - \\sigma_2) = \\lambda_1\\lambda_2/(\\lambda_2 - \\lambda_1)$ 変わると、2 組の縞は 1 本ずれます。'],
        sol: [[`Beat period in path: $${l1} \\times ${l2}/(${l2} - ${l1}) = ${n(per, 1)}\\ \\mu$m.`, `光路でのうなりの周期は $${l1} \\times ${l2}/(${l2} - ${l1}) = ${n(per, 1)}\\ \\mu$m です。`], [`The mirror moves half of that: $${n(mir, 0)}\\ \\mu$m. Michelson used exactly this to measure the splitting of spectral lines.`, `鏡の移動はその半分で、$${n(mir, 0)}\\ \\mu$m です。マイケルソンは、まさにこの方法でスペクトル線の分裂を測りました。`]],
        set: l1 === 0.589 ? { src: 1, pos: Math.round(((per / 2) / 1500) * 1000) / 1000 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kind = r.int(0, 1), ratio = r.pick([1.5, 2, 3, 4, 5]), V = (ratio - 1) / (ratio + 1);
        if (kind === 0) return {
          q: [`Two spectral lines, one $${ratio}$ times as bright as the other, are close together. What is the fringe visibility at its lowest? Three decimals.`, `一方が他方の $${ratio}$ 倍明るい 2 本のスペクトル線が、近接しています。可視度は最も低いところでいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: V, tol: 0.0006, show: `\\tfrac{${ratio - 1}}{${ratio + 1}}` },
          hint: ['At the minimum the two patterns are exactly out of step: their fringe amplitudes subtract.', '最小のところでは 2 組の模様がちょうど逆位相になり、縞の振幅が引き算になります。'],
          sol: [[`Out of step, $I = (a_1 + a_2) + (a_1 - a_2)\\cos(\\ldots)$ with $a_1 = ${ratio}$, $a_2 = 1$.`, `逆位相のとき、$a_1 = ${ratio}$、$a_2 = 1$ として $I = (a_1 + a_2) + (a_1 - a_2)\\cos(\\ldots)$ です。`], [`$V = (a_1 - a_2)/(a_1 + a_2) = ${n(ratio - 1, 1)}/${n(ratio + 1, 1)} = ${n(V, 3)}$: unequal lines never quite wash the fringes out.`, `$V = (a_1 - a_2)/(a_1 + a_2) = ${n(ratio - 1, 1)}/${n(ratio + 1, 1)} = ${n(V, 3)}$ です。強さの違う線では、縞は完全には消えません。`]],
          set: ratio === 2 ? { src: 1, pos: 0.196 } : undefined,
        };
        const Vm = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), q = (1 + Vm) / (1 - Vm);
        return {
          q: [`Scanning a lamp with two close lines, the fringe visibility falls to $${Vm}$ at its minima. What is the brightness ratio of the stronger line to the weaker? Two decimals.`, `近接した 2 本の線をもつランプで走査すると、縞の可視度は最小のところで $${Vm}$ まで下がります。強い線と弱い線の明るさの比はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: q, tol: 0.006 },
          hint: ['Invert $V_{\\min} = (q - 1)/(q + 1)$.', '$V_{\\min} = (q - 1)/(q + 1)$ を逆に解きます。'],
          sol: [[`$V_{\\min}(q + 1) = q - 1$ gives $q = (1 + V_{\\min})/(1 - V_{\\min})$.`, `$V_{\\min}(q + 1) = q - 1$ から $q = (1 + V_{\\min})/(1 - V_{\\min})$ です。`], [`$q = ${n(1 + Vm, 2)}/${n(1 - Vm, 2)} = ${n(q, 2)}$: the interferogram measures the line ratio without a spectrometer.`, `$q = ${n(1 + Vm, 2)}/${n(1 - Vm, 2)} = ${n(q, 2)}$ です。インターフェログラムから、分光器を使わずに線の強度比がわかります。`]],
        };
      }
      if (form === 1) {
        const Lc = r.pick([3.1, 10, 29.8, 80]), V = r.pick([0.1, 0.2, 0.3, 0.5, 0.7, 0.9]), D = Lc * Math.sqrt(Math.log(1 / V) / KG);
        return {
          q: [`For a Gaussian source with $L_c = ${Lc}\\ \\mu$m, at what path difference has the visibility fallen to $${V}$? In micrometres, two decimals.`, `$L_c = ${Lc}\\ \\mu$m のガウス型光源で、可視度が $${V}$ まで下がるのは光路差がいくらのときですか。マイクロメートルで、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: D, tol: 0.006, unit: ['µm', 'µm'] },
          hint: ['Take logarithms of $V = \\exp[-3.560(\\Delta/L_c)^2]$.', '$V = \\exp[-3.560(\\Delta/L_c)^2]$ の対数をとります。'],
          sol: [[`$(\\Delta/L_c)^2 = \\ln(1/V)/3.560 = ${n(Math.log(1 / V), 4)}/3.560 = ${n(Math.log(1 / V) / KG, 4)}$.`, `$(\\Delta/L_c)^2 = \\ln(1/V)/3.560 = ${n(Math.log(1 / V), 4)}/3.560 = ${n(Math.log(1 / V) / KG, 4)}$ です。`], [`$\\Delta = ${Lc} \\times ${n(Math.sqrt(Math.log(1 / V) / KG), 4)} = ${n(D, 2)}\\ \\mu$m.`, `$\\Delta = ${Lc} \\times ${n(Math.sqrt(Math.log(1 / V) / KG), 4)} = ${n(D, 2)}\\ \\mu$m です。`]],
          set: Lc === 29.8 ? { src: 2, pos: Math.round((D / 60) * 1000) / 1000 } : Lc === 3.1 && D < 8 ? { src: 3, pos: Math.round((D / 8) * 1000) / 1000 } : undefined,
        };
      }
      const lam = r.pick([0.5, 0.6, 0.55, 0.65]), k = (2 / lam);
      return {
        q: [`For perfectly monochromatic light of $\\lambda = ${lam}\\ \\mu$m, write the detector signal $I/\\bar I$ as a function of the mirror displacement $x = d$ in micrometres.`, `$\\lambda = ${lam}\\ \\mu$m の完全な単色光について、検出器の信号 $I/\\bar I$ を、マイクロメートル単位の鏡の変位 $x = d$ の関数として書いてください。`],
        a: { type: 'expr', v: `1+cos(4*pi*x/${lam})`, vars: ['x'], dom: { x: [0.05, 1.5] }, lhs: ['$I/\\bar I =$', '$I/\\bar I =$'] },
        hint: ['The path difference is twice the mirror displacement.', '光路差は鏡の変位の 2 倍です。'],
        sol: [[`$\\Delta = 2x$, so $I/\\bar I = 1 + \\cos(2\\pi\\Delta/\\lambda) = 1 + \\cos(4\\pi x/${lam})$.`, `$\\Delta = 2x$ なので $I/\\bar I = 1 + \\cos(2\\pi\\Delta/\\lambda) = 1 + \\cos(4\\pi x/${lam})$ です。`], [`That is $1 + \\cos(${n(2 * k, 4)}\\pi x)$: a fringe for every $${lam / 2}\\ \\mu$m of mirror travel, with visibility one for ever.`, `つまり $1 + \\cos(${n(2 * k, 4)}\\pi x)$ で、鏡が $${lam / 2}\\ \\mu$m 動くごとに縞が 1 本現れ、可視度はいつまでも 1 です。`]],
        set: { src: 0 },
      };
    },
  ];
})();
