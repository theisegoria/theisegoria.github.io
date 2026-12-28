'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const RAD = Math.PI / 180, R3 = Math.sqrt(3), MV = ['mV', 'mV'], MS = ['ms', 'ms'], DEG = ['degrees', '度'];
  const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d, paren = (x, d) => (x < 0 ? `(${n(x, d)})` : n(x, d));
  // unit directions of the frontal leads in degrees: 0 is the patient's left, positive toward the feet
  const DIR = { I: 0, II: 60, aVF: 90, III: 120, aVL: -30, aVR: -150 };

  /* ---------------- ecg-vector ---------------- */
  Q['ecg-vector'] = [
    (r) => {
      if (r.chance(0.55)) {
        const D = r.step(0.6, 1.8, 0.1), th = r.pick([0, 30, 45, 60, 120, 135, 150, 180]), v = D * Math.cos(th * RAD);
        return {
          q: [`At some instant the heart vector is $${n(D, 1)}$ mV long and makes an angle of $${th}^\\circ$ with the direction of a lead. What does the lead read? In mV, two decimals.`, `ある瞬間の心臓ベクトルは長さ $${n(D, 1)}$ mV で、ある誘導の方向と $${th}^\\circ$ の角をなします。この誘導の読みはいくらですか。mV で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.006, unit: MV }, hint: ['A lead reads the shadow of the vector on its own direction.', '誘導は、自分の方向に落ちたベクトルの影を読みます。'],
          sol: [[`The reading is $|\\mathbf D|\\cos\\theta=${n(D, 1)}\\times\\cos ${th}^\\circ$.`, `読みは $|\\mathbf D|\\cos\\theta=${n(D, 1)}\\times\\cos ${th}^\\circ$ です。`], [`That is $${n(v, 2)}$ mV: ${th < 90 ? 'positive, because the wave comes toward the electrode.' : 'negative, because the wave goes away from the electrode.'}`, `$${n(v, 2)}$ mV です。${th < 90 ? '波が電極に近づくので正です。' : '波が電極から遠ざかるので負です。'}`]],
        };
      }
      const k = r.int(0, 3), ask = [['a wave of excitation moves straight toward the electrode', '興奮の波が電極にまっすぐ近づくとき'], ['a wave of excitation moves straight away from the electrode', '興奮の波が電極からまっすぐ遠ざかるとき'], ['a wave of excitation passes at right angles to the direction of the electrode', '興奮の波が電極の方向と直角に通り過ぎるとき'], ['every cell of the ventricles is excited', '心室のすべての細胞が興奮しているとき']][k];
      return {
        q: [`What does the trace do while ${ask[0]}?`, `${ask[1]}、波形はどうなりますか。`], a: { type: 'choice', fixed: true, opts: [['It goes up', '上がる'], ['It goes down', '下がる'], ['It stays on the baseline', '基線にとどまる']], v: [0, 1, 2, 2][k] },
        hint: ['Think of the arrow, which points from excited muscle toward resting muscle.', '興奮した筋肉から休んでいる筋肉へ向かう矢印を考えてください。'], set: k === 3 ? { t: 340 } : undefined,
        sol: k === 3 ? [['With all cells at the same voltage there is no edge between excited and resting muscle.', 'すべての細胞が同じ電圧なので、興奮した筋肉と休んでいる筋肉の境目がありません。'], ['The heart vector is zero, so every lead is flat. This is the stretch between the QRS and the T wave.', '心臓ベクトルはゼロなので、どの誘導も平らです。QRS と T 波の間がこれに当たります。']]
          : [['The heart vector points the way the wave is moving, from excited toward resting muscle.', '心臓ベクトルは波の進む向き、つまり興奮した筋肉から休んでいる筋肉の方を向きます。'], [['Its shadow on the lead is positive, so the trace goes up.', 'その影は正なので、波形は上がります。'], ['Its shadow on the lead is negative, so the trace goes down.', 'その影は負なので、波形は下がります。'], ['At a right angle the shadow has no length, so this lead shows nothing. Another lead sees the wave in full.', '直角では影の長さがゼロなので、この誘導には何も写りません。別の誘導からははっきり見えます。']][k]],
      };
    },
    (r) => {
      if (r.chance(0.6)) {
        const x = r.step(0.2, 1.2, 0.05), z = r.step(0.2, 1.2, 0.05), k = r.pick(['II', 'III', 'aVL', 'aVR']), a = DIR[k], v = x * Math.cos(a * RAD) + z * Math.sin(a * RAD);
        return {
          q: [`In the frontal plane the heart vector is $${n(x, 2)}$ mV toward the patient's left and $${n(z, 2)}$ mV toward the feet. What is its shadow on the direction of lead ${k}, which lies at $${a}^\\circ$ (zero is left, positive toward the feet)? In mV, two decimals.`, `前額面での心臓ベクトルは、患者の左へ $${n(x, 2)}$ mV、足の方へ $${n(z, 2)}$ mV です。$${a}^\\circ$ の方向にある ${k} 誘導（0 度が左、正が足の方）に落ちる影はいくらですか。mV で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.006, unit: MV }, set: { plane: 0, a }, hint: ['A unit arrow at angle $\\alpha$ is $(\\cos\\alpha,\\sin\\alpha)$ in these two directions. Take the dot product.', '角度 $\\alpha$ の単位の矢印は、この 2 方向で $(\\cos\\alpha,\\sin\\alpha)$ です。内積を取ってください。'],
          sol: [[`The direction of the lead is $(\\cos ${a < 0 ? `(${a}` : a}^\\circ${a < 0 ? ')' : ''},\\ \\sin ${a < 0 ? `(${a}` : a}^\\circ${a < 0 ? ')' : ''})=(${n(Math.cos(a * RAD), 3)},\\ ${n(Math.sin(a * RAD), 3)})$.`, `誘導の方向は $(${n(Math.cos(a * RAD), 3)},\\ ${n(Math.sin(a * RAD), 3)})$ です。`],
            [`The dot product is $${n(x, 2)}\\times ${paren(Math.cos(a * RAD), 3)}+${n(z, 2)}\\times ${paren(Math.sin(a * RAD), 3)}=${n(v, 2)}$ mV.`, `内積は $${n(x, 2)}\\times ${paren(Math.cos(a * RAD), 3)}+${n(z, 2)}\\times ${paren(Math.sin(a * RAD), 3)}=${n(v, 2)}$ mV です。`], [v > 0 ? 'It is positive, so at this instant the trace of that lead is above the baseline.' : 'It is negative, so at this instant the trace of that lead is below the baseline.', v > 0 ? '正なので、この瞬間にその誘導の波形は基線より上にあります。' : '負なので、この瞬間にその誘導の波形は基線より下にあります。']],
        };
      }
      const A = r.step(10, 30, 2), dV = r.pick([90, 100, 110]), d = r.pick([10, 12, 15, 20]), v = (dV * A) / (4 * Math.PI * d * d);
      return {
        q: [`In a uniform conductor, a flat front of area $A$ with a voltage step $\\Delta V$, seen face on from a large distance $r$, gives $\\Phi=\\Delta V A/(4\\pi r^2)$. Estimate the voltage for a net front of $${A}$ cm², a step of $${dV}$ mV and an electrode $${d}$ cm away. In mV, two decimals.`, `一様な導体の中で、面積 $A$、電圧の段差 $\\Delta V$ の平らな前線を、正面の遠い距離 $r$ から見ると、電位は $\\Phi=\\Delta V A/(4\\pi r^2)$ です。正味の前線が $${A}$ cm²、段差が $${dV}$ mV、電極が $${d}$ cm 離れているときの電圧を見積もってください。mV で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.006, unit: MV }, hint: ['Centimeters cancel. Only the ratio of the area to the square of the distance matters.', 'センチメートルは打ち消し合います。面積と距離の 2 乗の比だけが効きます。'],
        sol: [[`$\\Phi=\\dfrac{${dV}\\times ${A}}{4\\pi\\times ${d}^2}$ mV.`, `$\\Phi=\\dfrac{${dV}\\times ${A}}{4\\pi\\times ${d}^2}$ mV です。`], [`That is $${n(v, 2)}$ mV. A step of a tenth of a volt in the heart arrives at the skin as about a millivolt, the size of a real QRS.`, `$${n(v, 2)}$ mV です。心臓の中の 0.1 ボルトの段差が、皮膚には 1 ミリボルトほどになって届きます。実際の QRS の大きさです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const al = r.step(-60, 120, 5), D = r.step(0.8, 1.8, 0.1), I = round(D * Math.cos(al * RAD), 2), F = round(D * Math.cos((al - 60) * RAD), 2), y = (F - I / 2) / (R3 / 2), v = [Math.hypot(I, y), Math.atan2(y, I) / RAD], g = r.int(0, 1);
        return {
          q: [`At one instant the shadow of the heart vector is $${n(I, 2)}$ mV on the direction $0^\\circ$ (lead I) and $${n(F, 2)}$ mV on the direction $60^\\circ$ (lead II). ${g ? 'At what angle does the vector lie in the frontal plane? In degrees, to a whole number, positive toward the feet.' : 'How long is the vector in the frontal plane? In mV, two decimals.'}`, `ある瞬間の心臓ベクトルの影は、$0^\\circ$ の方向（I 誘導）で $${n(I, 2)}$ mV、$60^\\circ$ の方向（II 誘導）で $${n(F, 2)}$ mV です。${g ? '前額面でのベクトルの角度は何度ですか。整数で、足の方を正として答えてください。' : '前額面でのベクトルの長さはいくらですか。mV で、小数第 2 位まで答えてください。'}`],
          a: { type: 'num', v: v[g], tol: g ? 0.9 : 0.011, unit: g ? DEG : MV }, hint: ['Let the vector be $(x,y)$. Lead I gives $x$; lead II gives $\\tfrac12x+\\tfrac{\\sqrt3}2y$.', 'ベクトルを $(x,y)$ とします。I 誘導は $x$、II 誘導は $\\tfrac12x+\\tfrac{\\sqrt3}2y$ を与えます。'],
          sol: [[`Lead I gives $x=${n(I, 2)}$ directly.`, `I 誘導から、すぐに $x=${n(I, 2)}$ とわかります。`], [`Lead II gives $y=\\dfrac{${n(F, 2)}-\\tfrac12\\times ${paren(I, 2)}}{\\sqrt3/2}=${n(y, 3)}$ mV toward the feet.`, `II 誘導から、足の方への成分は $y=\\dfrac{${n(F, 2)}-\\tfrac12\\times ${paren(I, 2)}}{\\sqrt3/2}=${n(y, 3)}$ mV です。`], [`The length is $\\sqrt{x^2+y^2}=${n(v[0], 2)}$ mV and the angle is $${n(v[1], 0)}^\\circ$. Two leads in a plane fix the vector there; the other four only repeat it.`, `長さは $\\sqrt{x^2+y^2}=${n(v[0], 2)}$ mV、角度は $${n(v[1], 0)}^\\circ$ です。平面内のベクトルは 2 つの誘導で決まり、ほかの 4 つは同じことを繰り返しているだけです。`]],
        };
      }
      if (form === 1) {
        const late = r.step(25, 45, 5), inner = r.step(280, 310, 5), outer = inner - late - r.step(10, 35, 5), v = inner - (late + outer);
        return {
          q: [`Cells under the inner surface of the ventricle are excited first and stay excited for $${inner}$ ms. Cells under the outer surface are excited $${late}$ ms later but stay excited for only $${outer}$ ms. By how many milliseconds do the outer cells recover before the inner ones?`, `心室の内側の面の下の細胞は最初に興奮し、$${inner}$ ms の間興奮しています。外側の面の下の細胞は $${late}$ ms 遅れて興奮しますが、$${outer}$ ms しか続きません。外側の細胞は、内側の細胞より何 ms 早く回復しますか。`],
          a: { type: 'int', v, unit: MS }, set: { t: 512 }, hint: ['Find the moment each group recovers, counted from the first excitation.', '最初の興奮から数えて、それぞれが回復する時刻を求めてください。'],
          sol: [[`The inner cells recover at $${inner}$ ms and the outer cells at $${late}+${outer}=${late + outer}$ ms.`, `内側の細胞は $${inner}$ ms、外側の細胞は $${late}+${outer}=${late + outer}$ ms に回復します。`], [`The outer cells are $${v}$ ms ahead, so recovery runs from outside in.`, `外側の方が $${v}$ ms 早いので、回復は外側から内側へ進みます。`], ['Recovery reverses the voltage step and here it also runs the other way. Two reversals cancel, so the T wave points the same way as the QRS.', '回復では電圧の段差が逆になり、ここでは進む向きも逆です。二つの逆転が打ち消し合うので、T 波は QRS と同じ向きになります。']],
        };
      }
      return {
        q: ['The front of excitation is part of a sphere of radius $R$: a cap that starts on the axis and ends on a circle, seen from the center at angle $x$ from the axis. All of its patches face outward. Find the net area of the front, that is the length of $\\int\\mathbf n\\,dS$, in terms of $R$ and $x$.', '興奮の前線が、半径 $R$ の球の一部だとします。軸の上から始まり、中心から見て軸と角 $x$ をなす円で終わる帽子の形で、どの部分も外を向いています。前線の正味の面積、つまり $\\int\\mathbf n\\,dS$ の長さを、$R$ と $x$ で表してください。'],
        a: { type: 'expr', v: 'pi*R^2*sin(x)^2', vars: ['R', 'x'], dom: { R: [0.5, 3], x: [0.2, 3] } }, hint: ['The sideways parts cancel. Each patch adds its area times the cosine of its angle to the axis.', '横向きの成分は打ち消し合います。各部分は、面積に軸との角の余弦を掛けた分だけ寄与します。'],
        sol: [['A ring at angle $\\theta$ has area $2\\pi R^2\\sin\\theta\\,d\\theta$, and only the part $\\cos\\theta$ of its normal lies along the axis.', '角 $\\theta$ の輪の面積は $2\\pi R^2\\sin\\theta\\,d\\theta$ で、法線のうち軸に沿う成分は $\\cos\\theta$ だけです。'], ['So the net area is $\\int_0^x2\\pi R^2\\sin\\theta\\cos\\theta\\,d\\theta=\\pi R^2\\sin^2x$.', 'したがって正味の面積は $\\int_0^x2\\pi R^2\\sin\\theta\\cos\\theta\\,d\\theta=\\pi R^2\\sin^2x$ です。'], ['This is the area of the opening, whatever the shape of the cap. A closed front has no opening and sends nothing to the skin: that is how most of the QRS cancels itself.', 'これは口の面積で、帽子の形にはよりません。閉じた前線には口がなく、皮膚には何も届きません。QRS の大部分が自分で打ち消し合うのは、このためです。']],
      };
    },
  ];

  /* ---------------- ecg-leads ---------------- */
  const SIGN = [[['Between 0° and 90°', '0° と 90° の間'], 1, 1], [['Between −90° and 0°', '−90° と 0° の間'], 1, -1], [['Between 90° and 180°', '90° と 180° の間'], -1, 1], [['Between −180° and −90°', '−180° と −90° の間'], -1, -1]];
  const CLASS = [['Normal axis', '正常軸'], ['Left axis deviation', '左軸偏位'], ['Right axis deviation', '右軸偏位'], ['Extreme axis, between −90° and −180°', '高度の軸偏位（−90° と −180° の間）']], zone = (a) => (a >= -30 && a <= 90 ? 0 : a < -30 && a >= -90 ? 1 : a > 90 ? 2 : 3);
  Q['ecg-leads'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const I = r.step(-0.6, 1.2, 0.1), III = r.step(-0.6, 1.2, 0.1), II = round(I + III, 1), miss = r.int(0, 2), N = ['I', 'II', 'III'], V = [round(I, 1), II, round(III, 1)], g = [0, 1, 2].filter((k) => k !== miss);
        return {
          q: [`At one instant lead ${N[g[0]]} is $${n(V[g[0]], 1)}$ mV and lead ${N[g[1]]} is $${n(V[g[1]], 1)}$ mV. What is lead ${N[miss]}? In mV.`, `ある瞬間に、${N[g[0]]} 誘導が $${n(V[g[0]], 1)}$ mV、${N[g[1]]} 誘導が $${n(V[g[1]], 1)}$ mV です。${N[miss]} 誘導はいくらですか。mV で答えてください。`],
          a: { type: 'num', v: V[miss], tol: 0.006, unit: MV }, hint: ['Einthoven’s law: lead I plus lead III is lead II.', 'アイントホーフェンの法則：I 誘導と III 誘導の和は II 誘導です。'],
          sol: [['Going round the triangle the differences add up, so $\\mathrm I+\\mathrm{III}=\\mathrm{II}$.', '三角形を一周すると差の合計が合うので、$\\mathrm I+\\mathrm{III}=\\mathrm{II}$ です。'], [`Lead ${N[miss]} is $${miss === 1 ? `${n(V[0], 1)}+${paren(V[2], 1)}` : `${n(V[1], 1)}-${paren(V[miss === 0 ? 2 : 0], 1)}`}=${n(V[miss], 1)}$ mV. A record in which this fails has its cables mixed up or its leads taken at different moments.`, `${N[miss]} 誘導は $${miss === 1 ? `${n(V[0], 1)}+${paren(V[2], 1)}` : `${n(V[1], 1)}-${paren(V[miss === 0 ? 2 : 0], 1)}`}=${n(V[miss], 1)}$ mV です。これが成り立たない記録は、コードを取り違えているか、別の時刻の誘導を比べています。`]],
        };
      }
      if (form === 1) {
        const p = [r.step(-0.6, 0.2, 0.1), r.step(-0.3, 0.6, 0.1), r.step(0.1, 0.9, 0.1)].map((x) => round(x, 1)), k = r.int(0, 3), v = [p[1] - p[0], p[2] - p[0], p[2] - p[1], p[2] - (p[0] + p[1]) / 2][k], N = ['I', 'II', 'III', 'aVF'][k];
        const f = [`${n(p[1], 1)}-${paren(p[0], 1)}`, `${n(p[2], 1)}-${paren(p[0], 1)}`, `${n(p[2], 1)}-${paren(p[1], 1)}`, `${n(p[2], 1)}-\\tfrac12(${paren(p[1], 1)}+${paren(p[0], 1)})`][k];
        return {
          q: [`The potentials at the electrodes are $\\Phi_{RA}=${n(p[0], 1)}$, $\\Phi_{LA}=${n(p[1], 1)}$ and $\\Phi_{LL}=${n(p[2], 1)}$ mV. What does lead ${N} read? In mV, two decimals.`, `電極の電位が $\\Phi_{RA}=${n(p[0], 1)}$、$\\Phi_{LA}=${n(p[1], 1)}$、$\\Phi_{LL}=${n(p[2], 1)}$ mV です。${N} 誘導の読みはいくらですか。mV で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.006, unit: MV }, hint: [k === 3 ? 'aVF compares the left leg with the average of the two arms.' : 'Each limb lead is one electrode minus another: which is the positive one?', k === 3 ? 'aVF は、左足を両腕の平均と比べます。' : '肢誘導は、一つの電極から別の電極を引いたものです。どちらが正の側ですか。'],
          sol: [[`Lead ${N} is $${['\\Phi_{LA}-\\Phi_{RA}', '\\Phi_{LL}-\\Phi_{RA}', '\\Phi_{LL}-\\Phi_{LA}', '\\Phi_{LL}-\\tfrac12(\\Phi_{LA}+\\Phi_{RA})'][k]}$.`, `${N} 誘導は $${['\\Phi_{LA}-\\Phi_{RA}', '\\Phi_{LL}-\\Phi_{RA}', '\\Phi_{LL}-\\Phi_{LA}', '\\Phi_{LL}-\\tfrac12(\\Phi_{LA}+\\Phi_{RA})'][k]}$ です。`], [`That is $${f}=${n(v, 2)}$ mV. Adding the same voltage to all three electrodes would change nothing.`, `$${f}=${n(v, 2)}$ mV です。三つの電極すべてに同じ電圧を足しても、値は変わりません。`]],
        };
      }
      const k = r.int(0, 3), [, a, b] = SIGN[k], w = (s) => (s > 0 ? ['mostly upward', '主に上向き'] : ['mostly downward', '主に下向き']);
      return {
        q: [`The QRS is ${w(a)[0]} in lead I and ${w(b)[0]} in aVF. Where is the axis?`, `QRS が I 誘導で${w(a)[1]}、aVF で${w(b)[1]}です。軸はどこにありますか。`], a: { type: 'choice', fixed: true, opts: SIGN.map((s) => s[0]), v: k }, set: k < 3 ? { view: 0, rot: [0, -90, 90][k] } : undefined,
        hint: ['Lead I looks toward the patient’s left ($0^\\circ$) and aVF toward the feet ($90^\\circ$).', 'I 誘導は患者の左（$0^\\circ$）、aVF は足（$90^\\circ$）の方向です。'],
        sol: [[`Lead I says that the mean arrow points to the patient's ${a > 0 ? 'left' : 'right'}.`, `I 誘導から、平均の矢印は患者の${a > 0 ? '左' : '右'}を向いているとわかります。`], [`aVF says that it points toward the ${b > 0 ? 'feet' : 'head'}. The two together leave one quarter of the circle.`, `aVF から、${b > 0 ? '足' : '頭'}の方を向いているとわかります。二つを合わせると、円の 4 分の 1 に絞られます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        let I, F, al; do { I = r.step(-24, 30, 1); F = r.step(-24, 30, 1); al = Math.atan2((2 * F) / R3, I) / RAD; } while (Math.hypot(I, F) < 10 || Math.abs(I) < 2 || [-90, -30, 90, 180, -180].some((b) => Math.abs(al - b) < 4));
        const s1 = [`$\\tan\\alpha=\\dfrac{2}{\\sqrt3}\\cdot\\dfrac{${F}}{${I}}=${n((2 * F) / R3 / I, 3)}$.`, `$\\tan\\alpha=\\dfrac{2}{\\sqrt3}\\cdot\\dfrac{${F}}{${I}}=${n((2 * F) / R3 / I, 3)}$ です。`], s2 = I < 0 ? [`Lead I is negative, so the arrow points to the right and the angle is $${n(al, 0)}^\\circ$, not $${n(Math.atan((2 * F) / R3 / I) / RAD, 0)}^\\circ$.`, `I 誘導が負なので、矢印は右を向き、角度は $${n(Math.atan((2 * F) / R3 / I) / RAD, 0)}^\\circ$ ではなく $${n(al, 0)}^\\circ$ です。`] : [`Lead I is positive, so the angle is $${n(al, 0)}^\\circ$.`, `I 誘導が正なので、角度は $${n(al, 0)}^\\circ$ です。`], z = zone(al);
        const s3 = [[`The normal range for adults is $-30^\\circ$ to $90^\\circ$, so this is ${['a normal axis', 'left axis deviation', 'right axis deviation', 'an extreme axis'][z]}.`, `成人の正常範囲は $-30^\\circ$ から $90^\\circ$ なので、${CLASS[z][1].replace(/（.*/, '')}です。`]];
        return form ? {
          q: [`The net area of the QRS is $${I}$ mV ms in lead I and $${F}$ mV ms in aVF. How is the axis classified in an adult?`, `QRS の正味の面積は、I 誘導で $${I}$ mV ms、aVF で $${F}$ mV ms です。成人では、この軸はどう分類されますか。`],
          a: { type: 'choice', fixed: true, opts: CLASS, v: z }, hint: ['Find the angle first, then compare it with $-30^\\circ$ and $90^\\circ$.', 'まず角度を求め、$-30^\\circ$ と $90^\\circ$ と比べてください。'], sol: [s1, s2, ...s3],
        } : {
          q: [`The net area of the QRS is $${I}$ mV ms in lead I and $${F}$ mV ms in aVF. Find the axis in degrees, to a whole number.`, `QRS の正味の面積は、I 誘導で $${I}$ mV ms、aVF で $${F}$ mV ms です。軸を度で、整数で求めてください。`],
          a: { type: 'num', v: al, tol: 0.8, unit: DEG }, hint: ['aVF is only $\\sqrt3/2$ as long as lead I in the triangle, so scale it up before taking the arctangent.', '三角形の中で aVF は I 誘導の $\\sqrt3/2$ 倍の長さしかないので、逆正接を取る前に直してください。'], sol: [s1, s2, ...s3],
        };
      }
      const p = [r.step(-0.6, 0, 0.1), r.step(-0.3, 0.3, 0.1), r.step(0, 0.9, 0.1)].map((x) => round(x, 1)), c = round(r.step(-1.2, 1.6, 0.1), 1), w = (p[0] + p[1] + p[2]) / 3, v = c - w, k = r.int(1, 6);
      return {
        q: [`An electrode at position V${k} is at $${n(c, 1)}$ mV while $\\Phi_{RA}=${n(p[0], 1)}$, $\\Phi_{LA}=${n(p[1], 1)}$ and $\\Phi_{LL}=${n(p[2], 1)}$ mV. What does lead V${k} read? In mV, two decimals.`, `V${k} の位置の電極が $${n(c, 1)}$ mV、同じとき $\\Phi_{RA}=${n(p[0], 1)}$、$\\Phi_{LA}=${n(p[1], 1)}$、$\\Phi_{LL}=${n(p[2], 1)}$ mV です。V${k} 誘導の読みはいくらですか。mV で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.006, unit: MV }, set: { view: 1 }, hint: ['A chest lead compares its electrode with the average of the three limb electrodes.', '胸部誘導は、その電極を三つの四肢電極の平均と比べます。'],
        sol: [[`The average of the limbs is $\\tfrac13(${n(p[0], 1)}+${paren(p[1], 1)}+${paren(p[2], 1)})=${n(w, 3)}$ mV.`, `四肢の平均は $\\tfrac13(${n(p[0], 1)}+${paren(p[1], 1)}+${paren(p[2], 1)})=${n(w, 3)}$ mV です。`], [`The lead reads $${n(c, 1)}-${paren(w, 3)}=${n(v, 2)}$ mV.`, `読みは $${n(c, 1)}-${paren(w, 3)}=${n(v, 2)}$ mV です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 2), v = ['a-b/2', '-(a+b)/2', 'b-a/2'][k], N = ['aVL', 'aVR', 'aVF'][k];
        return {
          q: [`At some instant lead I is $a$ and lead II is $b$. Write lead ${N} in terms of $a$ and $b$.`, `ある瞬間に I 誘導が $a$、II 誘導が $b$ です。${N} 誘導を $a$ と $b$ で表してください。`], a: { type: 'expr', v, vars: ['a', 'b'], lhs: [`$\\mathrm{${N}}=$`, `$\\mathrm{${N}}=$`] },
          hint: ['Only differences matter, so put the right arm at zero. Then the left arm is at $a$ and the left leg at $b$.', '差だけが意味をもつので、右腕の電位をゼロと置けます。すると左腕は $a$、左足は $b$ です。'],
          sol: [['With $\\Phi_{RA}=0$, $\\Phi_{LA}=a$ and $\\Phi_{LL}=b$.', '$\\Phi_{RA}=0$ とすると、$\\Phi_{LA}=a$、$\\Phi_{LL}=b$ です。'], [`${N} compares its own electrode with the average of the other two: $${['a-\\tfrac12(0+b)=a-\\tfrac b2', '0-\\tfrac12(a+b)=-\\tfrac{a+b}2', 'b-\\tfrac12(0+a)=b-\\tfrac a2'][k]}$.`, `${N} は自分の電極を残り二つの平均と比べます。$${['a-\\tfrac12(0+b)=a-\\tfrac b2', '0-\\tfrac12(a+b)=-\\tfrac{a+b}2', 'b-\\tfrac12(0+a)=b-\\tfrac a2'][k]}$ です。`], ['Six limb leads carry only two independent signals; the rest are views of the same two.', '六つの肢誘導に含まれる独立な信号は二つだけで、残りは同じ二つを別の向きから見たものです。']],
        };
      }
      if (form === 1) {
        const names = Object.keys(DIR), k = r.pick(names), a = DIR[k], up = r.chance(0.5) ? 90 : -90; let ax = a + up; ax = ((ax + 540) % 360) - 180; if (ax === -180) ax = 180;
        const pick = names.filter((m) => Math.abs(((DIR[m] - ax + 540) % 360) - 180) < 1 || Math.abs(((DIR[m] + 180 - ax + 540) % 360) - 180) < 1)[0], pos = Math.abs(((DIR[pick] - ax + 540) % 360) - 180) < 1;
        return {
          q: [`The QRS is as much above the line as below it in lead ${k}, and it is mostly ${pos ? 'upward' : 'downward'} in lead ${pick}. What is the axis, in degrees between $-180$ and $180$?`, `QRS が ${k} 誘導では基線の上下で同じ面積、${pick} 誘導では主に${pos ? '上向き' : '下向き'}です。軸は $-180$ 度から $180$ 度の間で何度ですか。`],
          a: { type: 'num', v: ax, tol: 0.5, unit: DEG }, hint: [`Lead ${k} lies at $${a}^\\circ$. A lead that reads nothing on balance is at right angles to the arrow.`, `${k} 誘導は $${a}^\\circ$ にあります。差し引きゼロの誘導は、矢印と直角です。`],
          sol: [[`Lead ${k} is at $${a}^\\circ$, so the axis is at right angles to it: $${a}^\\circ\\pm90^\\circ$.`, `${k} 誘導は $${a}^\\circ$ なので、軸はそれと直角、つまり $${a}^\\circ\\pm90^\\circ$ です。`], [`Lead ${pick} lies along that line, and it is mostly ${pos ? 'upward, so the arrow points toward it' : 'downward, so the arrow points away from it'}.`, `${pick} 誘導はその線に沿っていて、主に${pos ? '上向きなので、矢印はその方を向いています' : '下向きなので、矢印はその反対を向いています'}。`], [`The axis is $${ax}^\\circ$. Looking for the balanced lead is the quickest way to read an axis without arithmetic.`, `軸は $${ax}^\\circ$ です。釣り合った誘導を探すのが、計算なしで軸を読む最も速い方法です。`]],
        };
      }
      let I, S, al; do { I = r.step(-20, 28, 1); S = r.step(-20, 34, 1); al = Math.atan2((2 * S - I) / R3, I) / RAD; } while (Math.abs(I) < 3 || Math.hypot(I, (2 * S - I) / R3) < 10 || Math.abs(al) > 176);
      const y = (2 * S - I) / R3;
      return {
        q: [`Only leads I and II were recorded. The net area of the QRS is $${I}$ mV ms in lead I and $${S}$ mV ms in lead II. Find the axis in degrees, to a whole number.`, `I 誘導と II 誘導だけが記録されています。QRS の正味の面積は、I 誘導で $${I}$ mV ms、II 誘導で $${S}$ mV ms です。軸を度で、整数で求めてください。`],
        a: { type: 'num', v: al, tol: 0.8, unit: DEG }, hint: ['First find aVF from leads I and II.', 'まず I 誘導と II 誘導から aVF を求めてください。'],
        sol: [[`$\\mathrm{aVF}=\\mathrm{II}-\\tfrac12\\mathrm I=${S}-\\tfrac12\\times ${paren(I, 0)}=${n(S - I / 2, 1)}$ mV ms.`, `$\\mathrm{aVF}=\\mathrm{II}-\\tfrac12\\mathrm I=${S}-\\tfrac12\\times ${paren(I, 0)}=${n(S - I / 2, 1)}$ mV ms です。`], [`Scaled to the length of lead I, the part toward the feet is $\\tfrac{2}{\\sqrt3}\\times ${paren(S - I / 2, 1)}=${n(y, 2)}$.`, `I 誘導の長さに合わせると、足の方への成分は $\\tfrac{2}{\\sqrt3}\\times ${paren(S - I / 2, 1)}=${n(y, 2)}$ です。`], [`The arrow is $(${I},\\ ${n(y, 2)})$ and its angle is $${n(al, 0)}^\\circ$. Any two limb leads are enough.`, `矢印は $(${I},\\ ${n(y, 2)})$ で、角度は $${n(al, 0)}^\\circ$ です。肢誘導はどれでも二つあれば足ります。`]],
      };
    },
  ];

  /* ---------------- ecg-timing ---------------- */
  const BPM = ['beats per minute', '回/分'];
  Q['ecg-timing'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([2, 2.5, 3, 4, 5, 6, 7.5]), v = 300 / k;
        return {
          q: [`On paper that runs at $25$ mm/s, two neighboring R waves are $${n(k, 1)}$ large squares ($5$ mm each) apart. What is the heart rate in beats per minute?`, `毎秒 $25$ mm で動く紙の上で、隣り合う R 波が、大きなマス（1 マス $5$ mm）で $${n(k, 1)}$ マス離れています。心拍数は毎分何回ですか。`],
          a: { type: 'num', v, tol: 0.6, unit: BPM }, set: { hr: Math.max(40, Math.min(150, Math.round(v / 5) * 5)) }, hint: ['One large square is $0.2$ s.', '大きなマス 1 つは $0.2$ 秒です。'],
          sol: [[`The time between beats is $${n(k, 1)}\\times0.2=${n(k * 0.2, 2)}$ s.`, `拍の間隔は $${n(k, 1)}\\times0.2=${n(k * 0.2, 2)}$ s です。`], [`The rate is $60/${n(k * 0.2, 2)}=${n(v, 0)}$ beats per minute, or $300$ divided by the number of large squares.`, `心拍数は $60/${n(k * 0.2, 2)}=${n(v, 0)}$ 回/分です。$300$ を大きなマスの数で割っても同じです。`]],
        };
      }
      if (form === 1) {
        const k = r.pick([3, 3.5, 4, 4.5, 5.5, 6, 6.5, 7]), v = k * 40, b = v > 200 ? 1 : 0;
        return {
          q: [`The P wave begins $${n(k, 1)}$ small squares before the QRS on paper that runs at $25$ mm/s ($1$ mm squares). How long is the PR interval in ms?`, `毎秒 $25$ mm で動く紙（1 マス $1$ mm）の上で、P 波の始まりが QRS の始まりより小さなマス $${n(k, 1)}$ マス前にあります。PR 間隔は何 ms ですか。`],
          a: { type: 'num', v, tol: 1, unit: MS }, set: { ah: Math.max(50, Math.min(300, Math.round((v - 90) / 5) * 5)), block: 0 }, hint: ['One small square is a twenty-fifth of a second.', '小さなマス 1 つは 25 分の 1 秒です。'],
          sol: [['One small square lasts $1/25=0.04$ s, that is $40$ ms.', '小さなマス 1 つは $1/25=0.04$ s、つまり $40$ ms です。'], [`$${n(k, 1)}\\times40=${n(v, 0)}$ ms, ${b ? 'longer than the usual upper limit of 200 ms' : 'inside the usual range of 120 to 200 ms'}.`, `$${n(k, 1)}\\times40=${n(v, 0)}$ ms で、${b ? 'ふつうの上限 200 ms より長い値です' : 'ふつうの範囲、120 から 200 ms に入ります'}。`]],
        };
      }
      const k = r.int(0, 3), IT = [['The P wave', 'P 波'], ['Most of the flat stretch between the P wave and the QRS', 'P 波と QRS の間の平らな部分の大半'], ['The QRS', 'QRS'], ['The T wave', 'T 波']], OP = [['Excitation of the atria', '心房の興奮'], ['Slow conduction through the AV node', '房室結節をゆっくり伝わること'], ['Excitation of the ventricles', '心室の興奮'], ['Recovery of the ventricles', '心室の回復']];
      return {
        q: [`What does this part of the trace record? ${IT[k][0]}.`, `波形のこの部分は、何を記録していますか。${IT[k][1]}。`], a: { type: 'choice', opts: OP, v: k }, hint: ['Follow the signal in order: atria, node, ventricles, recovery.', '信号を順に追ってください。心房、結節、心室、回復です。'],
        sol: [[`${IT[k][0]}: ${OP[k][0].toLowerCase().replace('av node', 'AV node')}.`, `${IT[k][1]}は、${OP[k][1]}に当たります。`], [['The atria are thin, so their wave is small.', '心房の壁は薄いので、波は小さくなります。'], ['The node is tiny, so it leaves no wave of its own, only a wait.', '結節はとても小さいので、自分の波は残さず、待ち時間だけが見えます。'], ['The ventricles hold most of the muscle, and the fibers reach all of it within a tenth of a second, so the wave is tall and narrow.', '心室は筋肉の大部分を占め、線維が 0.1 秒以内に全体へ届けるので、波は高く細くなります。'], ['Recovery is not carried by the fibers. Each cell ends its action potential in its own time, so the wave is low and broad.', '回復は線維が運ぶものではありません。細胞がそれぞれの時刻に活動電位を終えるので、波は低く幅広くなります。']][k]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        const hr = r.pick([50, 75, 80, 90, 100, 110, 120]), qt = Math.round((400 * Math.cbrt(60 / hr) + r.int(-25, 35)) / 5) * 5, rr = 60 / hr, v = form ? qt / Math.cbrt(rr) : qt / Math.sqrt(rr), N = form ? ['Fridericia’s', 'フリデリシア'] : ['Bazett’s', 'バゼット'], tex = form ? '\\sqrt[3]' : '\\sqrt';
        return {
          q: [`A QT interval of $${qt}$ ms is measured at $${hr}$ beats per minute. Correct it with ${N[0]} formula. In ms, to a whole number.`, `毎分 $${hr}$ 拍で QT 間隔が $${qt}$ ms と測定されました。${N[1]}の式で補正してください。ms で、整数で答えてください。`],
          a: { type: 'num', v, tol: 1.2, unit: MS }, set: { hr, block: 0 }, hint: [`First find $RR$ in seconds. ${form ? 'Fridericia divides by its cube root.' : 'Bazett divides by its square root.'}`, `まず $RR$ を秒で求めます。${form ? 'フリデリシアは立方根で割ります。' : 'バゼットは平方根で割ります。'}`],
          sol: [[`$RR=60/${hr}=${n(rr, 3)}$ s.`, `$RR=60/${hr}=${n(rr, 3)}$ s です。`], [`$QT_c=${qt}/${tex}{${n(rr, 3)}}=${n(v, 0)}$ ms.`, `$QT_c=${qt}/${tex}{${n(rr, 3)}}=${n(v, 0)}$ ms です。`], [`The other formula gives $${n(form ? qt / Math.sqrt(rr) : qt / Math.cbrt(rr), 0)}$ ms. The number depends on the formula, so the formula should be named with it.`, `もう一方の式では $${n(form ? qt / Math.sqrt(rr) : qt / Math.cbrt(rr), 0)}$ ms になります。値は式によって変わるので、どの式を使ったかを添えるべきです。`]],
        };
      }
      const at = r.step(35, 50, 5), hv = r.step(35, 55, 5), ah = r.step(60, 220, 10), pr = at + hv + ah;
      return {
        q: [`The PR interval is $${pr}$ ms. The signal takes $${at}$ ms to reach the AV node and $${hv}$ ms to run from the bundle of His to the ventricular muscle. How long does it spend in the AV node, in ms?`, `PR 間隔は $${pr}$ ms です。信号が房室結節に届くまでに $${at}$ ms、ヒス束から心室の筋肉までに $${hv}$ ms かかります。房室結節で費やす時間は何 ms ですか。`],
        a: { type: 'int', v: ah, unit: MS }, set: { ah, block: 0 }, hint: ['The PR interval is the sum of three stages.', 'PR 間隔は三つの段階の和です。'],
        sol: [[`$${pr}-${at}-${hv}=${ah}$ ms.`, `$${pr}-${at}-${hv}=${ah}$ ms です。`], [ah > 125 ? 'That is longer than the usual 60 to 125 ms, so the extra delay sits in the node. The QRS keeps its shape, because the wiring below is intact.' : 'That is inside the usual range of 60 to 125 ms. A few millimeters of slow tissue take longer than the rest of the path.', ah > 125 ? 'ふつうの 60 から 125 ms より長いので、余分な遅れは結節にあります。下の配線は無事なので、QRS の形は変わりません。' : 'ふつうの範囲、60 から 125 ms に入ります。数ミリの遅い組織が、残りの経路より長い時間をかけています。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 3), D0 = [['PR 170 ms, QRS 140 ms, a second upward wave late in V1 and a broad downward wave at the end of V6', 'PR 170 ms、QRS 140 ms、V1 の遅い時期に 2 つ目の上向きの波、V6 の終わりに幅の広い下向きの波'], ['PR 170 ms, QRS 150 ms, one broad downward wave in V1 and one broad upward wave in V6', 'PR 170 ms、QRS 150 ms、V1 に幅の広い下向きの波、V6 に幅の広い上向きの波'], ['PR 280 ms, QRS 80 ms, the usual shape in V1 and V6', 'PR 280 ms、QRS 80 ms、V1 と V6 の形はふつう'], ['PR 170 ms, QRS 80 ms, the usual shape in V1 and V6, 140 beats per minute', 'PR 170 ms、QRS 80 ms、V1 と V6 の形はふつう、毎分 140 拍']][k];
        const O = [['The right branch', '右脚'], ['The left branch', '左脚'], ['The AV node', '房室結節'], ['Nothing in the path; the sinus node is firing faster', '経路には問題がなく、洞結節が速く興奮している']];
        return {
          q: [`Every P wave is followed by a QRS. The record shows: ${D0[0]}. Where in the conducting system is the change?`, `どの P 波のあとにも QRS が続きます。記録は次のとおりです。${D0[1]}。刺激伝導系のどこに変化がありますか。`], a: { type: 'choice', opts: O, v: k }, set: [{ block: 1 }, { block: 2 }, { block: 0, ah: 190 }, { block: 0, hr: 140 }][k],
          hint: ['The PR interval tests the path down to the bundle. The width of the QRS tests the branches.', 'PR 間隔は束までの経路を、QRS の幅は脚を調べています。'],
          sol: [[['The QRS is wide, so one side is reached through ordinary muscle.', 'QRS が広いので、一方の側へはふつうの筋肉を通って届いています。'], ['The QRS is wide, so one side is reached through ordinary muscle.', 'QRS が広いので、一方の側へはふつうの筋肉を通って届いています。'], ['The QRS is narrow, so both branches work. Only the wait before it is long.', 'QRS が細いので、両方の脚は働いています。長いのはその前の待ち時間だけです。'], ['The PR interval and the QRS are both ordinary, so the path is intact.', 'PR 間隔も QRS もふつうなので、経路は無事です。']][k],
            [['The late part points forward and to the right, toward V1 and away from V6. The right ventricle is the late one.', '遅い部分は前と右、つまり V1 の方を向き、V6 から離れています。遅れているのは右心室です。'], ['The late part points to the left and back, toward V6 and away from V1. The left ventricle is the late one.', '遅い部分は左と後ろ、つまり V6 の方を向き、V1 から離れています。遅れているのは左心室です。'], ['A delay above the point where the bundle divides holds back both sides equally, and the slow place there is the AV node.', '束が分かれる点より上の遅れは、両側を同じだけ待たせます。そこで遅い場所は房室結節です。'], ['Only the time between beats has changed, and that is set by the sinus node.', '変わったのは拍の間隔だけで、それを決めるのは洞結節です。']][k]],
        };
      }
      if (form === 1) {
        const inv = r.chance(0.5);
        return {
          q: [`The same QT interval is corrected with Bazett's formula and with Fridericia's, at a beat interval of $x$ seconds. Write the ratio ${inv ? 'of Fridericia’s value to Bazett’s' : 'of Bazett’s value to Fridericia’s'} as a function of $x$.`, `同じ QT 間隔を、拍の間隔が $x$ 秒のときに、バゼットの式とフリデリシアの式で補正します。${inv ? 'フリデリシアの値をバゼットの値で割った比' : 'バゼットの値をフリデリシアの値で割った比'}を $x$ の関数で表してください。`],
          a: { type: 'expr', v: inv ? 'x^(1/6)' : 'x^(-1/6)', vars: ['x'] }, hint: ['Write both corrections as powers of $x$. The QT itself cancels.', '両方の補正を $x$ のべきで書いてください。QT は約分されます。'],
          sol: [['Bazett gives $QT\\,x^{-1/2}$ and Fridericia $QT\\,x^{-1/3}$.', 'バゼットは $QT\\,x^{-1/2}$、フリデリシアは $QT\\,x^{-1/3}$ です。'], [`The ratio is $x^{${inv ? '-1/3+1/2' : '-1/2+1/3'}}=x^{${inv ? '1/6' : '-1/6'}}$.`, `比は $x^{${inv ? '-1/3+1/2' : '-1/2+1/3'}}=x^{${inv ? '1/6' : '-1/6'}}$ です。`], ['They agree at $x=1$, that is 60 beats a minute. At 120 beats a minute, $x=0.5$, Bazett reads 12% higher.', '$x=1$、つまり毎分 60 拍で一致します。毎分 120 拍、$x=0.5$ では、バゼットの値が 12% 高くなります。']],
        };
      }
      const L0 = r.step(3, 7, 0.5), slow = r.step(0.4, 0.8, 0.1), fast = r.pick([2, 3, 4]), v = (L0 / 100 / slow - L0 / 100 / fast) * 1000;
      return {
        q: [`A stretch of muscle is $${n(L0, 1)}$ cm away. With the fibers intact the signal reaches it at $${fast}$ m/s; without them it creeps through muscle at $${n(slow, 1)}$ m/s. How much later does it arrive? In ms, to a whole number.`, `ある部分の筋肉が $${n(L0, 1)}$ cm 離れています。線維が無事なら、信号は毎秒 $${fast}$ m で届きます。線維がなければ、筋肉の中を毎秒 $${n(slow, 1)}$ m で進みます。どれだけ遅れて届きますか。ms で、整数で答えてください。`],
        a: { type: 'num', v, tol: 0.8, unit: MS }, set: { block: r.int(1, 2) }, hint: ['Time is distance over speed, once for each route.', '時間は距離を速さで割ったものです。経路ごとに計算してください。'],
        sol: [[`Through the fibers: $${n(L0 / 100, 3)}/${fast}=${n((L0 / 100 / fast) * 1000, 1)}$ ms. Through muscle: $${n(L0 / 100, 3)}/${n(slow, 1)}=${n((L0 / 100 / slow) * 1000, 1)}$ ms.`, `線維を通ると $${n(L0 / 100, 3)}/${fast}=${n((L0 / 100 / fast) * 1000, 1)}$ ms、筋肉を通ると $${n(L0 / 100, 3)}/${n(slow, 1)}=${n((L0 / 100 / slow) * 1000, 1)}$ ms です。`], [`The delay is $${n(v, 0)}$ ms. Added to a QRS of about 80 ms, a delay of this kind is what makes a block visible.`, `遅れは $${n(v, 0)}$ ms です。約 80 ms の QRS にこの種の遅れが加わることで、ブロックが見えるようになります。`]],
      };
    },
  ];
})();
