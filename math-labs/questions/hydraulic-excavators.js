'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, G = 9.81;
  const area = (d) => (PI * d * d) / 4;

  /* ---------------- excavator-arm ---------------- */
  Q['excavator-arm'] = [
    (r) => {
      const form = r.int(0, 1), bore = r.pick([100, 110, 115, 120, 125, 130, 135, 140, 150]), d = bore / 1000;
      if (form === 0) {
        const F = r.step(50, 400, 5), p = (F * 1000) / area(d) / 1e6;
        return {
          q: [`A cylinder with a $${bore}$ mm bore pushes with $${F}$ kN. What pressure acts on its piston? In MPa, one decimal.`, `内径 $${bore}$ mm のシリンダーが $${F}$ kN で押しています。ピストンにかかる圧力はいくらですか。MPa で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: p, tol: 0.06, unit: ['MPa', 'MPa'] },
          hint: ['$p = F/A$ with $A = \\pi d^2/4$.', '$p = F/A$ で、$A = \\pi d^2/4$ です。'],
          sol: [[`$A = \\pi \\times ${n(d, 3)}^2/4 = ${sig(area(d), 4)}$ m².`, `$A = \\pi \\times ${n(d, 3)}^2/4 = ${sig(area(d), 4)}$ m² です。`], [`$p = ${F * 1000}/${sig(area(d), 4)} = ${n(p, 1)}$ MPa, ${p > 34.3 ? 'more than a typical 34.3 MPa relief setting allows' : 'within a typical 34.3 MPa relief setting'}.`, `$p = ${F * 1000}/${sig(area(d), 4)} = ${n(p, 1)}$ MPa で、典型的なリリーフ設定 34.3 MPa ${p > 34.3 ? 'を超えています' : 'の範囲内です'}。`]],
        };
      }
      const rodD = Math.round(bore * r.step(0.6, 0.75, 0.05) / 5) * 5, F = r.step(20, 200, 5), Ann = area(d) - area(rodD / 1000), p = (F * 1000) / Ann / 1e6;
      return {
        q: [`A cylinder with a $${bore}$ mm bore and a $${rodD}$ mm rod pulls with $${F}$ kN. What pressure is needed on the rod side? In MPa, one decimal.`, `内径 $${bore}$ mm、ロッド径 $${rodD}$ mm のシリンダーが $${F}$ kN で引いています。ロッド側に必要な圧力はいくらですか。MPa で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: p, tol: 0.06, unit: ['MPa', 'MPa'] },
        hint: ['When pulling, oil pushes on the annulus between the bore and the rod.', '引くときは、油はシリンダー内径とロッドの間の環状面を押します。'],
        sol: [[`Annulus: $\\frac{\\pi}{4}(${n(d, 3)}^2 - ${n(rodD / 1000, 3)}^2) = ${sig(Ann, 4)}$ m².`, `環状面：$\\frac{\\pi}{4}(${n(d, 3)}^2 - ${n(rodD / 1000, 3)}^2) = ${sig(Ann, 4)}$ m² です。`], [`$p = ${F * 1000}/${sig(Ann, 4)} = ${n(p, 1)}$ MPa, ${n(1 / (1 - (rodD / bore) ** 2), 2)} times what the same force would need on the piston side.`, `$p = ${F * 1000}/${sig(Ann, 4)} = ${n(p, 1)}$ MPa で、同じ力をピストン側で出す場合の ${n(1 / (1 - (rodD / bore) ** 2), 2)} 倍です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const dV = r.step(40, 300, 1), dL = r.step(0.2, 0.8, 0.01), bore = r.pick([110, 120, 130, 140]), nC = r.pick([1, 2]), A = nC * area(bore / 1000), F = dV / dL, p = (F * 1000) / A / 1e6;
        return {
          q: [`Raising the boom by a small angle increases the potential energy of the attachment at $${dV}$ kJ per radian, while the ${nC === 2 ? 'two boom cylinders' : 'boom cylinder'} lengthen${nC === 2 ? '' : 's'} at $${n(dL, 2)}$ m per radian. What pressure is needed in ${nC === 2 ? 'the two' : 'the'} $${bore}$ mm cylinder${nC === 2 ? 's' : ''}? In MPa, one decimal.`, `ブームを小さな角度だけ上げると、作業機の位置エネルギーが 1 ラジアンあたり $${dV}$ kJ 増え、${nC === 2 ? '2 本の' : ''}ブームシリンダーは 1 ラジアンあたり $${n(dL, 2)}$ m 伸びます。内径 $${bore}$ mm の${nC === 2 ? ' 2 本の' : ''}シリンダーに必要な圧力はいくらですか。MPa で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: p, tol: 0.06, unit: ['MPa', 'MPa'] },
          hint: ['Virtual work: $F = (dV/dq)/(dL/dq)$, then $p = F/A$.', '仮想仕事より $F = (dV/dq)/(dL/dq)$、そして $p = F/A$ です。'],
          sol: [[`$F = ${dV}/${n(dL, 2)} = ${n(F, 1)}$ kN.`, `$F = ${dV}/${n(dL, 2)} = ${n(F, 1)}$ kN です。`], [`Piston area ${nC === 2 ? `$2 \\times ${sig(area(bore / 1000), 4)}$` : `$${sig(area(bore / 1000), 4)}$`} $= ${sig(A, 4)}$ m², so $p = ${n(p, 1)}$ MPa.`, `ピストン面積は ${nC === 2 ? `$2 \\times ${sig(area(bore / 1000), 4)}$` : `$${sig(area(bore / 1000), 4)}$`} $= ${sig(A, 4)}$ m² なので、$p = ${n(p, 1)}$ MPa です。`]],
        };
      }
      if (form === 1) {
        const L1 = r.step(5, 6.2, 0.1), L2 = r.step(2.4, 3.2, 0.05), rr = r.step(Math.abs(L1 - L2) + 1.2, L1 + L2 - 0.4, 0.1), c2 = (rr * rr - L1 * L1 - L2 * L2) / (2 * L1 * L2), q2 = Math.acos(Math.max(-1, Math.min(1, c2))) / DEG;
        return {
          q: [`A boom of $${n(L1, 1)}$ m and an arm of $${n(L2, 2)}$ m must put the bucket pin $${n(rr, 1)}$ m from the boom foot. How far is the arm folded from the straight-out line of the boom, $|q_2|$? In degrees, one decimal.`, `長さ $${n(L1, 1)}$ m のブームと $${n(L2, 2)}$ m のアームで、バケットのピンをブームの根元から $${n(rr, 1)}$ m の位置に置きます。アームはブームの延長線から何度折れていますか（$|q_2|$）。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: q2, tol: 0.06, unit: ['°', '°'] },
          hint: ['Law of cosines: $\\cos q_2 = (r^2 - L_1^2 - L_2^2)/(2L_1L_2)$.', '余弦定理 $\\cos q_2 = (r^2 - L_1^2 - L_2^2)/(2L_1L_2)$ を使います。'],
          sol: [[`$\\cos q_2 = (${n(rr, 1)}^2 - ${n(L1, 1)}^2 - ${n(L2, 2)}^2)/(2 \\times ${n(L1, 1)} \\times ${n(L2, 2)}) = ${n(c2, 4)}$.`, `$\\cos q_2 = (${n(rr, 1)}^2 - ${n(L1, 1)}^2 - ${n(L2, 2)}^2)/(2 \\times ${n(L1, 1)} \\times ${n(L2, 2)}) = ${n(c2, 4)}$ です。`], [`$|q_2| = ${n(q2, 1)}^\\circ$. The arm hangs below the boom, so on the machine $q_2 = -${n(q2, 1)}^\\circ$.`, `$|q_2| = ${n(q2, 1)}^\\circ$ です。アームはブームの下に垂れるので、機械では $q_2 = -${n(q2, 1)}^\\circ$ です。`]],
        };
      }
      const m = r.step(500, 2500, 50), xd = r.step(4, 9, 0.1), lev = r.step(0.4, 0.9, 0.01), F = (m * G * xd) / lev / 1000;
      return {
        q: [`$${m}$ kg of soil sits $${n(xd, 1)}$ m in front of the boom foot pin, horizontally. If the boom cylinders act at a lever arm of $${n(lev, 2)}$ m about that pin, how much extra force must they supply to hold it? In kN.`, `$${m}$ kg の土が、ブームの根元ピンから水平に $${n(xd, 1)}$ m 前方にあります。ブームシリンダーがそのピンまわりに $${n(lev, 2)}$ m のてこの腕ではたらくとき、それを支えるために追加で必要な力はいくらですか。kN で答えてください。`],
        a: { type: 'num', v: F, rel: 0.005, unit: ['kN', 'kN'] },
        hint: ['Balance moments about the pin.', 'ピンまわりのモーメントをつり合わせます。'],
        sol: [[`Moment of the soil: $${m} \\times 9.81 \\times ${n(xd, 1)} = ${n((m * G * xd) / 1000, 1)}$ kN m.`, `土のモーメント：$${m} \\times 9.81 \\times ${n(xd, 1)} = ${n((m * G * xd) / 1000, 1)}$ kN m です。`], [`$F = ${n((m * G * xd) / 1000, 1)}/${n(lev, 2)} = ${n(F, 1)}$ kN: about ${n(xd / lev, 0)} times the soil's weight, the price of a long reach and a short lever.`, `$F = ${n((m * G * xd) / 1000, 1)}/${n(lev, 2)} = ${n(F, 1)}$ kN で、土の重さの約 ${n(xd / lev, 0)} 倍です。長い到達距離と短いてこの代償です。`]],
        set: { pay: Math.min(2500, m) },
      };
    },
    (r) => {
      const form = r.int(0, 2), a = r.step(0.8, 1.4, 0.05), b = r.step(1.8, 2.6, 0.05);
      if (form === 0) return {
        q: [`A cylinder's base pin is $${n(a, 2)}$ m from a joint and its rod pin is $${n(b, 2)}$ m from the same joint, on the other body. Write the cylinder length as a function of the angle $t$ (radians) between the two pins, seen from the joint.`, `シリンダーの根元のピンは関節から $${n(a, 2)}$ m、ロッドのピンは反対側の物体上で同じ関節から $${n(b, 2)}$ m にあります。関節から見た 2 つのピンの間の角 $t$（ラジアン）の関数として、シリンダーの長さを書いてください。`],
        a: { type: 'expr', v: `sqrt(${n(a * a + b * b, 4)}-${n(2 * a * b, 4)}*cos(t))`, vars: ['t'], dom: { t: [0.3, 2.8] }, lhs: ['$L(t) =$', '$L(t) =$'] },
        hint: ['The two pins and the joint form a triangle.', '2 つのピンと関節が三角形をつくります。'],
        sol: [[`By the law of cosines $L^2 = ${n(a, 2)}^2 + ${n(b, 2)}^2 - 2 \\times ${n(a, 2)} \\times ${n(b, 2)}\\cos t$.`, `余弦定理より $L^2 = ${n(a, 2)}^2 + ${n(b, 2)}^2 - 2 \\times ${n(a, 2)} \\times ${n(b, 2)}\\cos t$ です。`], [`$L(t) = \\sqrt{${n(a * a + b * b, 4)} - ${n(2 * a * b, 4)}\\cos t}$, which depends on this joint's angle and nothing else.`, `$L(t) = \\sqrt{${n(a * a + b * b, 4)} - ${n(2 * a * b, 4)}\\cos t}$ で、この関節の角度だけで決まります。`]],
      };
      if (form === 1) return {
        q: [`For the same cylinder ($${n(a, 2)}$ m and $${n(b, 2)}$ m from the joint), write its lever arm $dL/dt$ as a function of $t$.`, `同じシリンダー（関節から $${n(a, 2)}$ m と $${n(b, 2)}$ m）について、てこの腕 $dL/dt$ を $t$ の関数として書いてください。`],
        a: { type: 'expr', v: `${n(a * b, 4)}*sin(t)/sqrt(${n(a * a + b * b, 4)}-${n(2 * a * b, 4)}*cos(t))`, vars: ['t'], dom: { t: [0.3, 2.8] }, lhs: ['$dL/dt =$', '$dL/dt =$'] },
        hint: ['Differentiate $L = \\sqrt{a^2 + b^2 - 2ab\\cos t}$.', '$L = \\sqrt{a^2 + b^2 - 2ab\\cos t}$ を微分します。'],
        sol: [['$dL/dt = ab\\sin t/L$.', '$dL/dt = ab\\sin t/L$ です。'], [`$dL/dt = ${n(a * b, 4)}\\sin t/\\sqrt{${n(a * a + b * b, 4)} - ${n(2 * a * b, 4)}\\cos t}$. It equals the perpendicular distance from the joint to the cylinder line, and vanishes when the pins line up with the joint.`, `$dL/dt = ${n(a * b, 4)}\\sin t/\\sqrt{${n(a * a + b * b, 4)} - ${n(2 * a * b, 4)}\\cos t}$ です。これは関節からシリンダーの線までの垂直な距離に等しく、ピンが関節と一直線に並ぶと 0 になります。`]],
      };
      const bore = r.pick([110, 120, 130]), A = 2 * area(bore / 1000), dL = r.step(0.5, 0.75, 0.01), dV0 = r.step(150, 230, 1), xb = r.step(6, 9, 0.1), pr = 34.3, mMax = ((pr * 1e6 * A * dL) / 1000 - dV0) / ((G * xb) / 1000);
      return {
        q: [`At one pose the empty attachment needs $dV/dq_1 = ${dV0}$ kJ per radian, the bucket's load sits $${n(xb, 1)}$ m horizontally in front of the boom foot, and two $${bore}$ mm boom cylinders lengthen at $${n(dL, 2)}$ m per radian. With a 34.3 MPa relief valve, what is the heaviest load the boom can hold here? In kg, to the nearest 10 kg.`, `ある姿勢で、空の作業機には $dV/dq_1 = ${dV0}$ kJ/rad が必要で、バケットの積荷はブームの根元から水平に $${n(xb, 1)}$ m 前方にあり、内径 $${bore}$ mm の 2 本のブームシリンダーは 1 ラジアンあたり $${n(dL, 2)}$ m 伸びます。リリーフ弁が 34.3 MPa のとき、ここでブームが支えられる最大の積荷はいくらですか。kg で、10 kg の位まで答えてください。`],
        a: { type: 'num', v: mMax, tol: 6, unit: ['kg', 'kg'] },
        hint: ['The cylinders can supply at most $p_rA\\,dL/dq$ of torque; each kilogram of load adds $gx$.', 'シリンダーが出せるトルクは最大で $p_rA\\,dL/dq$ で、積荷 1 kg ごとに $gx$ が加わります。'],
        sol: [[`Available: $34.3 \\times 10^6 \\times ${sig(A, 4)} \\times ${n(dL, 2)} = ${n((pr * 1e6 * A * dL) / 1000, 1)}$ kJ per radian.`, `使える量：$34.3 \\times 10^6 \\times ${sig(A, 4)} \\times ${n(dL, 2)} = ${n((pr * 1e6 * A * dL) / 1000, 1)}$ kJ/rad です。`], [`Left for the load: $${n((pr * 1e6 * A * dL) / 1000 - dV0, 1)}$ kJ per radian, at $9.81 \\times ${n(xb, 1)} = ${n(G * xb, 2)}$ J per radian per kilogram.`, `積荷に残るのは $${n((pr * 1e6 * A * dL) / 1000 - dV0, 1)}$ kJ/rad で、1 kg あたり $9.81 \\times ${n(xb, 1)} = ${n(G * xb, 2)}$ J/rad です。`], [`$m = ${n(mMax, 0)}$ kg. Beyond it the relief valve opens and the boom sinks; at a shorter reach the same pressure holds far more.`, `$m = ${n(mMax, 0)}$ kg です。これを超えるとリリーフ弁が開き、ブームは下がります。到達距離が短ければ、同じ圧力でずっと多くを支えられます。`]],
      };
    },
  ];

  /* ---------------- digging-force ---------------- */
  Q['digging-force'] = [
    (r) => {
      const form = r.int(0, 1), bore = r.pick([100, 110, 115, 120, 130, 135, 140]), A = area(bore / 1000);
      if (form === 0) {
        const p = r.step(25, 38, 0.1), F = p * 1e6 * A / 1000;
        return {
          q: [`What force does a $${bore}$ mm cylinder exert at a relief pressure of $${n(p, 1)}$ MPa, pushing? In kN.`, `内径 $${bore}$ mm のシリンダーが、リリーフ圧 $${n(p, 1)}$ MPa で押すときの力はいくらですか。kN で答えてください。`],
          a: { type: 'num', v: F, rel: 0.005, unit: ['kN', 'kN'] },
          hint: ['$F = pA$.', '$F = pA$ です。'],
          sol: [[`$A = ${sig(A, 4)}$ m².`, `$A = ${sig(A, 4)}$ m² です。`], [`$F = ${n(p, 1)} \\times 10^6 \\times ${sig(A, 4)} = ${n(F, 0)}$ kN, the weight of about ${n(F / 9.81, 0)} tonnes.`, `$F = ${n(p, 1)} \\times 10^6 \\times ${sig(A, 4)} = ${n(F, 0)}$ kN で、約 ${n(F / 9.81, 0)} トンの重さに相当します。`]],
          set: { pr: p },
        };
      }
      const F = r.step(200, 600, 10), p = (F * 1000) / A / 1e6;
      return {
        q: [`What relief pressure lets a $${bore}$ mm cylinder push with $${F}$ kN? In MPa, one decimal.`, `内径 $${bore}$ mm のシリンダーが $${F}$ kN で押すには、リリーフ圧はいくら必要ですか。MPa で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: p, tol: 0.06, unit: ['MPa', 'MPa'] },
        hint: ['$p = F/A$.', '$p = F/A$ です。'],
        sol: [[`$A = ${sig(A, 4)}$ m².`, `$A = ${sig(A, 4)}$ m² です。`], [`$p = ${F * 1000}/${sig(A, 4)} = ${n(p, 1)}$ MPa.`, `$p = ${F * 1000}/${sig(A, 4)} = ${n(p, 1)}$ MPa です。`]],
        ...(p >= 20 && p <= 38 ? { set: { pr: Math.round(p * 10) / 10 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 1), bore = r.pick([110, 115, 120, 125]), A = area(bore / 1000), p = r.step(28, 38, 0.1), R = r.step(1.3, 1.7, 0.05);
      if (form === 0) {
        const lev = r.step(0.25, 0.55, 0.01), F = (p * 1e6 * A * lev) / R / 1000;
        return {
          q: [`A $${bore}$ mm bucket cylinder at $${n(p, 1)}$ MPa acts through a linkage with lever arm $|dL/dq_3| = ${n(lev, 2)}$ m. The teeth are $${n(R, 2)}$ m from the bucket pin. What is the bucket digging force? In kN.`, `$${n(p, 1)}$ MPa の内径 $${bore}$ mm のバケットシリンダーが、てこの腕 $|dL/dq_3| = ${n(lev, 2)}$ m のリンクを通じてはたらきます。爪先はバケットピンから $${n(R, 2)}$ m です。バケット掘削力はいくらですか。kN で答えてください。`],
          a: { type: 'num', v: F, rel: 0.005, unit: ['kN', 'kN'] },
          hint: ['Virtual work: $F_{\\rm tip}R\\,dq = pA\\,dL$.', '仮想仕事：$F_{\\rm tip}R\\,dq = pA\\,dL$ です。'],
          sol: [[`Cylinder force $pA = ${n(p * A * 1000, 0)}$ kN.`, `シリンダーの力は $pA = ${n(p * A * 1000, 0)}$ kN です。`], [`$F = ${n(p * A * 1000, 0)} \\times ${n(lev, 2)}/${n(R, 2)} = ${n(F, 1)}$ kN.`, `$F = ${n(p * A * 1000, 0)} \\times ${n(lev, 2)}/${n(R, 2)} = ${n(F, 1)}$ kN です。`]],
          set: { pr: p },
        };
      }
      const Ft = r.step(60, 140, 1), lev = (Ft * 1000 * R) / (p * 1e6 * A);
      return {
        q: [`A test measures $${Ft}$ kN at the teeth, $${n(R, 2)}$ m from the bucket pin, with a $${bore}$ mm bucket cylinder at $${n(p, 1)}$ MPa. What lever arm $|dL/dq_3|$ does the linkage give at that angle? In metres, three decimals.`, `試験で、バケットピンから $${n(R, 2)}$ m の爪先で $${Ft}$ kN が測定されました。内径 $${bore}$ mm のバケットシリンダーは $${n(p, 1)}$ MPa です。その角度でリンクが与えるてこの腕 $|dL/dq_3|$ はいくらですか。m で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: lev, tol: 0.0006, unit: ['m', 'm'] },
        hint: ['Invert $F = pA\\,|dL/dq|/R$.', '$F = pA\\,|dL/dq|/R$ を逆に解きます。'],
        sol: [[`$|dL/dq_3| = FR/(pA) = ${Ft * 1000} \\times ${n(R, 2)}/(${n(p, 1)} \\times 10^6 \\times ${sig(A, 4)})$.`, `$|dL/dq_3| = FR/(pA) = ${Ft * 1000} \\times ${n(R, 2)}/(${n(p, 1)} \\times 10^6 \\times ${sig(A, 4)})$ です。`], [`$= ${n(lev, 3)}$ m: the linkage multiplies the bucket's swing so that ${n(lev * 1000, 0)} mm of stroke per radian is enough.`, `$= ${n(lev, 3)}$ m です。リンクがバケットの振れを増幅するので、1 ラジアンあたり ${n(lev * 1000, 0)} mm のストロークで足ります。`]],
        set: { pr: p },
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.step(0.4, 0.9, 0.05), b = r.step(1.4, 2.4, 0.05);
      if (form === 0) {
        const p = r.step(30, 36, 0.5), bore = r.pick([120, 130, 135, 140]), A = area(bore / 1000), R = r.step(3.8, 4.6, 0.1), k = (p * 1e6 * A * a * b) / R / 1000;
        return {
          q: [`An arm cylinder ($${bore}$ mm, $${n(p, 1)}$ MPa) has its pins $${n(a, 2)}$ m and $${n(b, 2)}$ m from the arm pin, and the teeth are $${n(R, 1)}$ m from it. Write the crowd force in kN as a function of the angle $t$ between the pins, seen from the arm pin.`, `アームシリンダー（内径 $${bore}$ mm、$${n(p, 1)}$ MPa）のピンはアームピンから $${n(a, 2)}$ m と $${n(b, 2)}$ m にあり、爪先はアームピンから $${n(R, 1)}$ m です。アームピンから見たピンの間の角 $t$ の関数として、アーム掘削力を kN で書いてください。`],
          a: { type: 'expr', v: `${n(k, 4)}*sin(t)/sqrt(${n(a * a + b * b, 4)}-${n(2 * a * b, 4)}*cos(t))`, vars: ['t'], dom: { t: [0.3, 2.8] }, lhs: ['$F(t) =$', '$F(t) =$'] },
          hint: ['$F = pA\\,(dL/dt)/R$ with $dL/dt = ab\\sin t/L$.', '$F = pA\\,(dL/dt)/R$ で、$dL/dt = ab\\sin t/L$ です。'],
          sol: [[`$pA\\,ab/R = ${n(p * A * 1000, 1)} \\times ${n(a * b, 4)}/${n(R, 1)} = ${n(k, 2)}$ kN m.`, `$pA\\,ab/R = ${n(p * A * 1000, 1)} \\times ${n(a * b, 4)}/${n(R, 1)} = ${n(k, 2)}$ kN m です。`], [`$F(t) = ${n(k, 2)}\\sin t/\\sqrt{${n(a * a + b * b, 4)} - ${n(2 * a * b, 4)}\\cos t}$, zero when the pins line up with the arm pin.`, `$F(t) = ${n(k, 2)}\\sin t/\\sqrt{${n(a * a + b * b, 4)} - ${n(2 * a * b, 4)}\\cos t}$ で、ピンがアームピンと一直線に並ぶと 0 になります。`]],
          set: { pr: p },
        };
      }
      const t = Math.acos(a / b) / DEG;
      return {
        q: [`A cylinder's pins are $${n(a, 2)}$ m and $${n(b, 2)}$ m from a joint. At what angle $t$ between them, seen from the joint, is its lever arm $ab\\sin t/L$ greatest? In degrees, one decimal.`, `シリンダーのピンが関節から $${n(a, 2)}$ m と $${n(b, 2)}$ m にあります。関節から見たピンの間の角 $t$ がいくつのとき、てこの腕 $ab\\sin t/L$ が最大になりますか。度で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: t, tol: 0.06, unit: ['°', '°'] },
        hint: ['The lever arm is the distance from the joint to the cylinder line, greatest when the cylinder is perpendicular to the shorter arm.', 'てこの腕は関節からシリンダーの線までの距離で、シリンダーが短い方の腕と直角になるときに最大です。'],
        sol: [[`The distance from the joint to the line can never exceed the shorter pin distance, $${n(a, 2)}$ m, and reaches it when the cylinder is perpendicular to that arm.`, `関節から線までの距離は、短い方のピンの距離 $${n(a, 2)}$ m を超えられず、シリンダーがその腕と直角になるときにそれに達します。`], [`Then the triangle is right-angled at the near pin, so $\\cos t = a/b = ${n(a / b, 4)}$ and $t = ${n(t, 1)}^\\circ$, where the lever arm is $${n(a, 2)}$ m.`, `そのとき三角形は近い方のピンで直角になるので、$\\cos t = a/b = ${n(a / b, 4)}$、$t = ${n(t, 1)}^\\circ$ で、てこの腕は $${n(a, 2)}$ m です。`]],
      };
    },
  ];

  /* ---------------- hydraulic-circuit ---------------- */
  const A120 = area(0.12);
  Q['hydraulic-circuit'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Qv = r.step(20, 260, 5), v = Qv / 60000 / A120;
        return {
          q: [`Oil flows into a 120 mm cylinder at $${Qv}$ L/min. How fast does the piston move? In m/s, three decimals.`, `直径 120 mm のシリンダーに、油が $${Qv}$ L/min で流れ込みます。ピストンの速さはいくらですか。m/s で、小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0006, unit: ['m/s', 'm/s'] },
          hint: ['$v = Q/A$; convert litres per minute to cubic metres per second.', '$v = Q/A$ です。L/min を m³/s に直します。'],
          sol: [[`$Q = ${Qv}/60000 = ${sig(Qv / 60000, 4)}$ m³/s and $A = ${sig(A120, 4)}$ m².`, `$Q = ${Qv}/60000 = ${sig(Qv / 60000, 4)}$ m³/s、$A = ${sig(A120, 4)}$ m² です。`], [`$v = ${n(v, 3)}$ m/s, whatever the load: flow sets speed.`, `$v = ${n(v, 3)}$ m/s で、荷重にはよりません。速さを決めるのは流量です。`]],
          set: { Q: Qv },
        };
      }
      const F = r.step(10, 380, 5), p = (F * 1000) / A120 / 1e6;
      return {
        q: [`A 120 mm cylinder lifts $${F}$ kN. What is the load pressure? In MPa, one decimal.`, `直径 120 mm のシリンダーが $${F}$ kN を持ち上げます。負荷圧力はいくらですか。MPa で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: p, tol: 0.06, unit: ['MPa', 'MPa'] },
        hint: ['$p = F/A$.', '$p = F/A$ です。'],
        sol: [[`$A = ${sig(A120, 4)}$ m².`, `$A = ${sig(A120, 4)}$ m² です。`], [`$p = ${F * 1000}/${sig(A120, 4)} = ${n(p, 1)}$ MPa, whatever the flow: the load sets the pressure${p > 34.3 ? ', and here it is above the 34.3 MPa relief setting, so the cylinder stalls' : ''}.`, `$p = ${F * 1000}/${sig(A120, 4)} = ${n(p, 1)}$ MPa で、流量にはよりません。圧力を決めるのは荷重です${p > 34.3 ? '。ここでは 34.3 MPa のリリーフ設定を超えるので、シリンダーは止まります' : ''}。`]],
        set: { F },
      };
    },
    (r) => {
      const form = r.int(0, 1), F = r.step(30, 330, 5), Qv = r.step(20, 240, 5), pL = (F * 1000) / A120 / 1e6;
      if (form === 0) {
        const Pin = 34.3 * 260 / 60, Pu = pL * Qv / 60, eff = Pu / Pin;
        return {
          q: [`A fixed pump delivers 260 L/min against a 34.3 MPa relief valve while the valve passes $${Qv}$ L/min to a cylinder at $${n(pL, 2)}$ MPa. What fraction of the pump's power reaches the load? In percent, one decimal.`, `固定ポンプが、34.3 MPa のリリーフ弁に向かって 260 L/min を送り、弁は $${Qv}$ L/min を $${n(pL, 2)}$ MPa のシリンダーへ通します。ポンプの動力のうち、荷重に届く割合はいくらですか。% で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: 100 * eff, tol: 0.06, unit: ['%', '%'] },
          hint: ['Power is $pQ$; with MPa and L/min, $pQ/60$ gives kW.', '動力は $pQ$ で、MPa と L/min なら $pQ/60$ で kW になります。'],
          sol: [[`Pump: $34.3 \\times 260/60 = ${n(Pin, 1)}$ kW. Useful: $${n(pL, 2)} \\times ${Qv}/60 = ${n(Pu, 1)}$ kW.`, `ポンプ：$34.3 \\times 260/60 = ${n(Pin, 1)}$ kW、有効：$${n(pL, 2)} \\times ${Qv}/60 = ${n(Pu, 1)}$ kW です。`], [`Efficiency $${n(100 * eff, 1)}$%; the rest heats the oil in the control valve and the relief valve.`, `効率は $${n(100 * eff, 1)}$% で、残りは制御弁とリリーフ弁で油を温めます。`]],
          set: { F, Q: Qv, ls: 0 },
        };
      }
      const dp = 2, Pin = (pL + dp) * Qv / 60, loss = dp * Qv / 60;
      return {
        q: [`A load-sensing pump keeps a 2 MPa margin above a load pressure of $${n(pL, 2)}$ MPa and supplies $${Qv}$ L/min. What pump power does it draw? In kW, one decimal.`, `ロードセンシングポンプが、$${n(pL, 2)}$ MPa の負荷圧力より 2 MPa 高い圧力を保ち、$${Qv}$ L/min を供給します。ポンプの消費動力はいくらですか。kW で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: Pin, tol: 0.06, unit: ['kW', 'kW'] },
        hint: ['$P = (p_L + \\Delta p)Q$.', '$P = (p_L + \\Delta p)Q$ です。'],
        sol: [[`$(${n(pL, 2)} + 2) \\times ${Qv}/60 = ${n(Pin, 1)}$ kW.`, `$(${n(pL, 2)} + 2) \\times ${Qv}/60 = ${n(Pin, 1)}$ kW です。`], [`Only the margin is lost, $${n(loss, 1)}$ kW, for an efficiency of $${n((100 * pL) / (pL + dp), 1)}$%.`, `失われるのは差圧の分 $${n(loss, 1)}$ kW だけで、効率は $${n((100 * pL) / (pL + dp), 1)}$% です。`]],
        ...(pL <= 34.3 ? { set: { F, Q: Qv, ls: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const dp = r.pick([1.5, 2, 2.5, 3]);
        return {
          q: [`A load-sensing pump runs $${n(dp, 1)}$ MPa above the load pressure $p$ (MPa). Write its efficiency as a function of $p$.`, `ロードセンシングポンプが、負荷圧力 $p$（MPa）より $${n(dp, 1)}$ MPa 高い圧力で動きます。その効率を $p$ の関数として書いてください。`],
          a: { type: 'expr', v: `p/(p+${n(dp, 1)})`, vars: ['p'], dom: { p: [1, 30] }, lhs: ['$\\eta(p) =$', '$\\eta(p) =$'] },
          hint: ['Useful power $pQ$ over pump power $(p + \\Delta p)Q$.', '有効動力 $pQ$ をポンプ動力 $(p + \\Delta p)Q$ で割ります。'],
          sol: [[`$\\eta = pQ/((p + ${n(dp, 1)})Q)$; the flow cancels.`, `$\\eta = pQ/((p + ${n(dp, 1)})Q)$ で、流量は約分されます。`], [`$\\eta(p) = p/(p + ${n(dp, 1)})$: excellent for heavy loads, poor for light ones, whatever the speed.`, `$\\eta(p) = p/(p + ${n(dp, 1)})$ で、速さにかかわらず、重い荷重では非常に良く、軽い荷重では悪くなります。`]],
        };
      }
      if (form === 1) {
        const F = r.step(80, 300, 5), pL = (F * 1000) / A120 / 1e6, target = r.step(5, 25, 1) / 100, Qv = (target * 34.3 * 260) / pL;
        return {
          q: [`With a fixed 260 L/min pump and a 34.3 MPa relief valve, a 120 mm cylinder lifts $${F}$ kN. What valve flow gives an efficiency of $${n(target * 100, 0)}$%? In L/min, one decimal.`, `260 L/min の固定ポンプと 34.3 MPa のリリーフ弁で、直径 120 mm のシリンダーが $${F}$ kN を持ち上げます。効率が $${n(target * 100, 0)}$% になる弁の流量はいくらですか。L/min で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: Qv, tol: 0.06, unit: ['L/min', 'L/min'] },
          hint: ['For a fixed pump, $\\eta = p_LQ/(p_rQ_p)$.', '固定ポンプでは $\\eta = p_LQ/(p_rQ_p)$ です。'],
          sol: [[`$p_L = ${F * 1000}/${sig(A120, 4)} = ${n(pL, 2)}$ MPa.`, `$p_L = ${F * 1000}/${sig(A120, 4)} = ${n(pL, 2)}$ MPa です。`], [`$Q = \\eta p_rQ_p/p_L = ${n(target, 2)} \\times 34.3 \\times 260/${n(pL, 2)} = ${n(Qv, 1)}$ L/min.`, `$Q = \\eta p_rQ_p/p_L = ${n(target, 2)} \\times 34.3 \\times 260/${n(pL, 2)} = ${n(Qv, 1)}$ L/min です。`], [Qv > 260 ? ['That is more than the pump delivers: the efficiency cannot be reached at this load.', 'これはポンプの吐出量を超えるので、この荷重ではその効率に届きません。'] : ['Even moving at that rate, most of the pump power still becomes heat.', 'その流量で動かしても、ポンプの動力の大部分はやはり熱になります。']][0]],
          ...(Qv <= 260 && Qv >= 10 ? { set: { F, Q: Math.round(Qv / 5) * 5, ls: 0 } } : {}),
        };
      }
      const p = r.step(20, 38, 0.5), rho = r.pick([850, 860, 870, 880]), c = r.pick([1800, 1850, 1900, 1950, 2000]), dT = (p * 1e6) / (rho * c);
      return {
        q: [`Oil ($\\rho = ${rho}$ kg/m³, $c = ${c}$ J/kg K) passes through a relief valve from $${n(p, 1)}$ MPa to tank pressure. How much hotter does it come out, if no heat escapes? In kelvin, one decimal.`, `油（$\\rho = ${rho}$ kg/m³、$c = ${c}$ J/kg K）が、リリーフ弁を通って $${n(p, 1)}$ MPa からタンク圧力まで下がります。熱が逃げないとすると、出てくる油は何度熱くなりますか。K で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: dT, tol: 0.06, unit: ['K', 'K'] },
        hint: ['Each cubic metre gives up $\\Delta p$ joules, and heats $\\rho$ kilograms.', '1 m³ ごとに $\\Delta p$ ジュールを失い、それが $\\rho$ kg を温めます。'],
        sol: [[`Energy per kilogram: $\\Delta p/\\rho = ${n(p * 1e6 / rho, 0)}$ J/kg.`, `1 kg あたりのエネルギーは $\\Delta p/\\rho = ${n(p * 1e6 / rho, 0)}$ J/kg です。`], [`$\\Delta T = ${n(p * 1e6 / rho, 0)}/${c} = ${n(dT, 1)}$ K, independent of the flow: this is why machines need oil coolers.`, `$\\Delta T = ${n(p * 1e6 / rho, 0)}/${c} = ${n(dT, 1)}$ K で、流量にはよりません。機械にオイルクーラーが必要なのはこのためです。`]],
      };
    },
  ];
})();
