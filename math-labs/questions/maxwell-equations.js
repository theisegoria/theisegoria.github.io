'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6, C0 = 299792458;
  const EPS = '8.854\\times10^{-12}', MU = '4\\pi\\times10^{-7}';

  /* ---------------- 1. four laws ---------------- */
  Q['mx-laws'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.sample([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7], 3), inn = q[0] + q[1], v = (inn * 1e-9) / EPS0;
        return { q: [`Charges of $${q[0]}$ nC and $${q[1]}$ nC are inside a closed box, and $${q[2]}$ nC sits just outside it. What is the flux of $\\mathbf E$ out of the box, in V m?`, `閉じた箱の中に $${q[0]}$ nC と $${q[1]}$ nC の電荷があり、すぐ外に $${q[2]}$ nC の電荷があります。箱から出る $\\mathbf E$ の流束は何 V m ですか。`], a: { type: 'num', v, rel: 0.01, ...(v === 0 ? { tol: 0.5 } : {}) }, hint: ['Which charges count?', 'どの電荷を数えますか。'],
          sol: [['Only the charge inside counts. The outer charge sends as much field into the box as out of it.', '数えるのは中の電荷だけです。外の電荷の場は、箱に入る分と出る分が等しくなります。'], [`$Q = ${inn}$ nC, so the flux is $${inn}\\times10^{-9}/(${EPS}) = ${n(Number(v.toPrecision(4)))}$ V m.`, `$Q = ${inn}$ nC なので、流束は $${inn}\\times10^{-9}/(${EPS}) = ${n(Number(v.toPrecision(4)))}$ V m です。`]] };
      }
      if (form === 1) {
        const f = [r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)], v = -f.reduce((a, b) => a + b, 0);
        return { q: [`The flux of $\\mathbf B$ out of five faces of a cube is $${f.join(',\\,')}$ mWb. What is it for the sixth face, in mWb?`, `立方体の 5 つの面から出る $\\mathbf B$ の流束は $${f.join(',\\,')}$ mWb です。残りの面では何 mWb ですか。`], a: { type: 'int', v }, set: { law: 1 }, hint: ['What must all six add up to?', '6 つの合計はいくつになるはずでしょうか。'],
          sol: [['There is no magnetic charge, so the six fluxes add up to zero.', '磁荷はないので、6 つの流束の合計は $0$ です。'], [`The five add up to $${-v}$, so the sixth is $${v}$ mWb.`, `5 つの合計は $${-v}$ なので、残りは $${v}$ mWb です。`]] };
      }
      const L = [[['a magnetic flux that changes', '磁束の変化'], ['the circulation of $\\mathbf E$ round a loop', '輪に沿った $\\mathbf E$ の循環'], 2], [['the charge inside', '中の電荷'], ['the flux of $\\mathbf E$ out of a closed box', '閉じた箱から出る $\\mathbf E$ の流束'], 0], [['a steady current through the loop', '輪を貫く定常電流'], ['the circulation of $\\mathbf B$ round a loop', '輪に沿った $\\mathbf B$ の循環'], 3], [['nothing: it is always zero', '何もなく、いつも $0$'], ['the flux of $\\mathbf B$ out of a closed box', '閉じた箱から出る $\\mathbf B$ の流束'], 1]], k = r.int(0, 3);
      return { q: [`What fixes ${L[k][1][0]}?`, `${L[k][1][1]}を決めるものは何ですか。`], a: { type: 'choice', opts: L.map((q) => q[0]), v: k }, set: { law: L[k][2] }, hint: ['Boxes go with charge, loops with something that passes through.', '箱は電荷と、輪は貫くものと結びつきます。'],
        sol: [[['This is Faraday\'s law: the circulation is minus the rate at which the magnetic flux through the loop grows.', 'ファラデーの法則です。循環は、輪を貫く磁束が増える速さに負の符号をつけたものです。'], ['This is Gauss\'s law: the flux is the charge inside divided by $\\varepsilon_0$.', 'ガウスの法則です。流束は中の電荷を $\\varepsilon_0$ で割ったものです。'], ['This is Ampère\'s law: the circulation is $\\mu_0$ times the current through the loop.', 'アンペールの法則です。循環は輪を貫く電流の $\\mu_0$ 倍です。'], ['No magnetic charge has ever been found, and the law says so: whatever enters a box leaves it again.', '磁荷は見つかったことがなく、法則もそう述べています。箱に入った磁場は必ず出ていきます。']][k]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick([1, 1.5, 2]), G = r.pick([20, 40, 50, 80, 100]), nT = r.pick([1, 10, 50, 200]), v = nT * G * s * s * 1e-4 * 1e3;
        return { q: [`A flat square coil of ${nT === 1 ? 'one turn' : `$${nT}$ turns`} and side $${s}$ cm lies in a field that points straight through it and grows by $${G}$ T/s. What voltage does it give, in mV?`, `1 辺 $${s}$ cm の正方形の平らなコイル（$${nT}$ 回巻き）を、磁場がまっすぐ貫いています。磁場は毎秒 $${G}$ T ずつ強くなります。生じる電圧の大きさは何 mV ですか。`], a: { type: 'num', v, unit: ['mV', 'mV'] }, hint: ['Each turn collects the change of flux once.', '1 巻きごとに磁束の変化を 1 回ずつ受けます。'],
          sol: [[`The flux through one turn grows by $${G}\\cdot(${s}\\times10^{-2})^2 = ${n(G * s * s * 1e-4)}$ Wb/s.`, `1 巻きを貫く磁束は毎秒 $${G}\\cdot(${s}\\times10^{-2})^2 = ${n(G * s * s * 1e-4)}$ Wb ずつ増えます。`], [`${nT === 1 ? 'That is' : `Times $${nT}$ turns:`} $${n(v)}$ mV. The minus sign in the law tells the direction: the current it drives opposes the growth.`, `${nT === 1 ? 'つまり' : `$${nT}$ 回巻きなので`} $${n(v)}$ mV です。法則の負の符号は向きを表し、流れる電流は磁場の増加を妨げます。`]], ...(G === 50 && nT === 1 ? { set: { law: 2, x: 0, s } } : {}) };
      }
      if (form === 1) {
        const R = r.int(2, 5), q = r.int(2, 9), a = r.int(1, R - 1), rho = (q * 1e-9) / ((4 / 3) * PI * (R / 100) ** 3), E = (rho * (a / 100)) / (3 * EPS0), v = E / 1e3;
        return { q: [`A ball of radius $${R}$ cm holds $${q}$ nC spread evenly. Use Gauss's law on a sphere of radius $${a}$ cm to find $E$ there, in kV/m.`, `半径 $${R}$ cm の球に $${q}$ nC の電荷が均一に入っています。半径 $${a}$ cm の球面にガウスの法則を使い、そこでの $E$ を kV/m で求めてください。`], a: { type: 'num', v, rel: 0.01, unit: ['kV/m', 'kV/m'] }, hint: ['How much of the charge lies inside the smaller sphere?', '小さい球の中には、電荷のうちどれだけがありますか。'],
          sol: [[`Inside the smaller sphere there is $${q}\\cdot(${a}/${R})^3 = ${n(Number((q * (a / R) ** 3).toPrecision(4)))}$ nC.`, `小さい球の中の電荷は $${q}\\cdot(${a}/${R})^3 = ${n(Number((q * (a / R) ** 3).toPrecision(4)))}$ nC です。`], [`Dividing by $\\varepsilon_0$ and by the area $4\\pi(${a}\\ \\mathrm{cm})^2$ gives $E = ${n(Number(v.toPrecision(4)))}$ kV/m.`, `$\\varepsilon_0$ と面積 $4\\pi(${a}\\ \\mathrm{cm})^2$ で割ると $E = ${n(Number(v.toPrecision(4)))}$ kV/m です。`], ['Inside the ball the field grows in proportion to the distance from the center.', '球の中では、場は中心からの距離に比例して強くなります。']] };
      }
      const I = r.sample([-8, -6, -5, -3, 2, 4, 5, 7, 9], 3), thru = I[0] + I[1], v = MU0 * thru * 1e6;
      return { q: [`Wires carrying $${I[0]}$ A and $${I[1]}$ A pass through a loop, counted upward, and a wire with $${I[2]}$ A passes beside it. What is the circulation of $\\mathbf B$ counterclockwise round the loop, in µT m?`, `輪の中を $${I[0]}$ A と $${I[1]}$ A の導線が通り（上向きが正）、輪の外を $${I[2]}$ A の導線が通っています。反時計回りの $\\mathbf B$ の循環は何 µT m ですか。`], a: { type: 'num', v, rel: 0.01, ...(thru === 0 ? { tol: 0.01 } : {}) }, hint: ['Only currents that pierce the loop count.', '数えるのは輪を貫く電流だけです。'],
        sol: [[`The current through the loop is $${I[0]} ${I[1] < 0 ? '-' : '+'} ${Math.abs(I[1])} = ${thru}$ A.`, `輪を貫く電流は $${I[0]} ${I[1] < 0 ? '-' : '+'} ${Math.abs(I[1])} = ${thru}$ A です。`], [`Times $\\mu_0 = ${MU}$ this is $${n(Number(v.toPrecision(4)))}$ µT m. The outer wire changes the field on the loop, but not the sum round it.`, `これに $\\mu_0 = ${MU}$ を掛けると $${n(Number(v.toPrecision(4)))}$ µT m です。外の導線は輪の上の場を変えますが、1 周の合計は変えません。`]] };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-4, 4), v = -(a + b), t = (k, x) => `${Math.abs(k) === 1 ? (k < 0 ? '-' : '') : k}${x}`;
        return { q: [`A magnetic field has the components $(${t(a, 'x')},\\;${t(b, 'y')} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x,\\;kz)$. Which $k$ makes it possible?`, `磁場の成分が $(${t(a, 'x')},\\;${t(b, 'y')} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x,\\;kz)$ です。このような磁場がありうるのは、$k$ がいくつのときですか。`], a: { type: 'int', v }, hint: ['Its divergence has to vanish.', '発散が $0$ でなければなりません。'],
          sol: [['The divergence adds up how fast each component grows along its own axis.', '発散は、各成分が自分の軸の向きにどれだけ速く増えるかの合計です。'], [`That gives $${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} + k = 0$, so $k = ${v}$. The term with $x$ in the second component does not count, because it does not change along $y$.`, `$${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} + k = 0$ より $k = ${v}$ です。2 番目の成分の $x$ の項は $y$ の向きに変化しないので、関係しません。`]] };
      }
      if (form === 1) {
        const R = r.int(2, 6), G = r.pick([10, 20, 40, 60]), d = r.int(R + 1, R + 8), v = (G * (R / 100) ** 2) / (2 * (d / 100));
        return { q: [`In a long coil of radius $${R}$ cm the field grows by $${G}$ T/s. Outside the coil there is no magnetic field. How strong is the electric field $${d}$ cm from the axis, in V/m?`, `半径 $${R}$ cm の長いコイルの中で、磁場が毎秒 $${G}$ T ずつ強くなっています。コイルの外に磁場はありません。軸から $${d}$ cm のところの電場の強さは何 V/m ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['V/m', 'V/m'] }, hint: ['Take a circle round the coil. Which part of its area has a changing field?', 'コイルを囲む円を考えます。磁場が変化しているのは、その面積のどの部分ですか。'],
          sol: [[`A circle of radius $${d}$ cm collects only the flux inside the coil: $${G}\\cdot\\pi(${n(R / 100)})^2$ Wb/s.`, `半径 $${d}$ cm の円が受けるのはコイルの中の磁束だけで、毎秒 $${G}\\cdot\\pi(${n(R / 100)})^2$ Wb です。`], [`Dividing by the length $2\\pi\\cdot${n(d / 100)}$ gives $E = ${n(Number(v.toPrecision(4)))}$ V/m, although $\\mathbf B = 0$ all along the circle.`, `円周 $2\\pi\\cdot${n(d / 100)}$ で割ると $E = ${n(Number(v.toPrecision(4)))}$ V/m です。円の上ではどこでも $\\mathbf B = 0$ なのに、電場があります。`]] };
      }
      if (form === 2) {
        const a = r.int(1, 6), b = r.nz(-6, 6), v = b - a;
        return { q: [`Near a point the electric field is $\\mathbf E = (${a === 1 ? '' : a}y,\\;${b === 1 ? '' : b === -1 ? '-' : b}x,\\;0)$ in V/m, with $x,y$ in meters. How fast does $B_z$ change there, in T/s?`, `ある点の近くで、電場は $\\mathbf E = (${a === 1 ? '' : a}y,\\;${b === 1 ? '' : b === -1 ? '-' : b}x,\\;0)$ です（単位は V/m、$x,y$ はメートル）。そこで $B_z$ は毎秒何 T の割合で変化しますか。`], a: { type: 'int', v: -v }, hint: ['$\\partial B_z/\\partial t = -(\\partial E_y/\\partial x - \\partial E_x/\\partial y)$', '$\\partial B_z/\\partial t = -(\\partial E_y/\\partial x - \\partial E_x/\\partial y)$'],
          sol: [[`The curl has the $z$ component $${b} - ${a} = ${v}$ V/m².`, `回転の $z$ 成分は $${b} - ${a} = ${v}$ V/m² です。`], [`Faraday's law puts a minus sign in front: $\\partial B_z/\\partial t = ${-v}$ T/s.${v === 0 ? ' This field has no curl, so it can stand still.' : ''}`, `ファラデーの法則では負の符号がつくので、$\\partial B_z/\\partial t = ${-v}$ T/s です。${v === 0 ? 'この場には回転がないので、時間とともに変わらない場でありえます。' : ''}`]] };
      }
      const k = r.int(2, 6), a = r.int(1, 5);
      return { q: [`The field of a cloud of charge is $E(r) = ${a === 1 ? '' : a}r^{${k}}$, pointing outward. Its charge density divided by $\\varepsilon_0$ is a function of $r$. Which one?`, `ある電荷の雲が作る場は外向きで、$E(r) = ${a === 1 ? '' : a}r^{${k}}$ です。電荷密度を $\\varepsilon_0$ で割ったものを $r$ の式で表してください。`], a: { type: 'expr', v: `${a * (k + 2)}*r^${k - 1}`, vars: ['r'] }, hint: ['Write down the flux through a sphere of radius $r$, then ask how it grows with $r$.', '半径 $r$ の球面を通る流束を書き、$r$ とともにどう増えるかを考えます。'],
        sol: [[`The flux through a sphere is $4\\pi r^2E = ${4 * a}\\pi r^{${k + 2}}$, and this is the charge inside divided by $\\varepsilon_0$.`, `球面を通る流束は $4\\pi r^2E = ${4 * a}\\pi r^{${k + 2}}$ で、これが中の電荷を $\\varepsilon_0$ で割ったものです。`], [`A shell of thickness $dr$ adds $${4 * a * (k + 2)}\\pi r^{${k + 1}}dr$. Dividing by its volume $4\\pi r^2dr$ leaves $${a * (k + 2)}r${k === 2 ? '' : `^{${k - 1}}`}$.`, `厚さ $dr$ の殻は $${4 * a * (k + 2)}\\pi r^{${k + 1}}dr$ を加えます。体積 $4\\pi r^2dr$ で割ると $${a * (k + 2)}r${k === 2 ? '' : `^{${k - 1}}`}$ が残ります。`]] };
    },
  ];

  /* ---------------- 2. displacement current ---------------- */
  Q['mx-displacement'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const I = r.step(0.2, 2, 0.1), rho = r.int(10, 14), k = r.int(0, 2), b = [0, 0.55, 1][k], w = [['a flat disc across the loop', '輪に張った平らな円板'], ['a bag that passes between the plates', '極板の間を通る袋'], ['a bag that holds the whole capacitor', 'コンデンサー全体を包む袋']][k], v = k === 1 ? 0 : I;
        return { q: [`A current of $${n(I)}$ mA charges a capacitor with plates of radius $10$ cm. The loop round the wire has a radius of $${rho}$ cm, and the surface is ${w[0]}. How much current (moving charge) crosses it, in mA?`, `半径 $10$ cm の極板をもつコンデンサーを $${n(I)}$ mA で充電しています。導線を囲む輪の半径は $${rho}$ cm で、面は${w[1]}です。面を横切る電流（動く電荷）は何 mA ですか。`], a: { type: 'num', v, tol: 0.005, unit: ['mA', 'mA'] }, set: { I, rho, b }, hint: ['Where does the wire end?', '導線はどこで終わっていますか。'],
          sol: [k === 1 ? ['No charge crosses the gap, and the bag is wider than the plates, so it meets neither wire nor plate: zero.', 'すき間を横切る電荷はなく、袋は極板より広いので、導線にも極板にも触れません。したがって $0$ です。'] : [`The wire pierces the surface once, so the current is $${n(I)}$ mA.`, `導線が面を 1 回貫くので、電流は $${n(I)}$ mA です。`], k === 1 ? ['The changing electric field makes up for it: $\\varepsilon_0\\,d\\Phi_E/dt$ equals the current in the wire.', 'それを補うのが変化する電場で、$\\varepsilon_0\\,d\\Phi_E/dt$ は導線の電流に等しくなります。'] : ['No growing electric field passes through this surface, so nothing has to be added.', 'この面を通る、強くなっていく電場はないので、加えるものはありません。']] };
      }
      if (form === 1) {
        const k = r.int(0, 3), S = [['is charging with a steady current', '一定の電流で充電中です', 'it is constant and not zero', '一定で $0$ ではない'], ['is fully charged and the current has stopped', 'すっかり充電され、電流は止まっています', 'it is zero', '$0$ である']][k % 2], v = k % 2;
        return { q: [`A capacitor ${S[0]}. What can you say about the displacement current in the gap?`, `あるコンデンサーは${S[1]}。すき間の変位電流について、何がいえますか。`], a: { type: 'choice', opts: [['it is constant and not zero', '一定で $0$ ではない'], ['it is zero', '$0$ である'], ['it grows with the charge on the plates', '極板の電荷とともに増えていく']], v }, hint: ['It follows the rate of change of $E$, not $E$ itself.', '$E$ そのものではなく、$E$ が変化する速さで決まります。'],
          sol: [['The displacement current is $\\varepsilon_0$ times the rate at which the flux of $\\mathbf E$ grows, and in the gap this equals the current in the wire.', '変位電流は $\\mathbf E$ の流束が増える速さの $\\varepsilon_0$ 倍で、すき間では導線の電流に等しくなります。'], v ? ['The current is zero, so it is zero, however strong the field is.', '電流が $0$ なので、場がどれほど強くても $0$ です。'] : ['The current is steady, so the field grows evenly and the displacement current stays the same.', '電流が一定なので、場は一定の速さで強くなり、変位電流は変わりません。']] };
      }
      const I = r.pick([0.5, 1, 2, 3, 4, 5]), rho = r.pick([2, 4, 5, 8, 10]), v = (MU0 * I) / (2 * PI * (rho / 100)) * 1e6;
      return { q: [`A current of $${I}$ A flows in a long wire that charges a capacitor. How strong is $\\mathbf B$ at $${rho}$ cm from the wire, in µT?`, `コンデンサーを充電する長い導線に $${I}$ A の電流が流れています。導線から $${rho}$ cm のところの $\\mathbf B$ は何 µT ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['µT', 'µT'] }, hint: ['$B = \\mu_0I/2\\pi\\rho$', '$B = \\mu_0I/2\\pi\\rho$'], sol: [['Use the flat disc: the wire pierces it, and by symmetry the field is the same all round the loop.', '平らな円板を使います。導線がそれを貫き、対称性から場は輪のどこでも同じ強さです。'], [`$B = 2\\times10^{-7}\\cdot${I}/${n(rho / 100)} = ${n(Number((v).toPrecision(4)))}$ µT.`, `$B = 2\\times10^{-7}\\cdot${I}/${n(rho / 100)} = ${n(Number((v).toPrecision(4)))}$ µT です。`]] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const I = r.step(0.2, 2, 0.1), rho = r.int(2, 9), v = I * (rho / 10) ** 2;
        return { q: [`Round plates of radius $10$ cm are charged with $${n(I)}$ mA. How much displacement current passes through a circle of radius $${rho}$ cm halfway between them, in mA?`, `半径 $10$ cm の円形の極板を $${n(I)}$ mA で充電しています。極板の間の真ん中に置いた半径 $${rho}$ cm の円を通る変位電流は何 mA ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['mA', 'mA'] }, set: { I, rho, b: 0.55 }, hint: ['The field is the same all over the gap, so compare areas.', '場はすき間のどこでも同じなので、面積を比べます。'],
          sol: [['The displacement current is spread evenly over the plates and adds up to the current in the wire.', '変位電流は極板の広さに均一に広がり、合計は導線の電流に等しくなります。'], [`The circle takes the share $(${rho}/10)^2 = ${n((rho / 10) ** 2)}$, which is $${n(Number(v.toPrecision(4)))}$ mA. The rest of the current of the bag, $${n(Number((I - v).toPrecision(4)))}$ mA, runs outward inside the plate.`, `円の取り分は $(${rho}/10)^2 = ${n((rho / 10) ** 2)}$ なので $${n(Number(v.toPrecision(4)))}$ mA です。袋を通る残りの $${n(Number((I - v).toPrecision(4)))}$ mA は、極板の中を外へ流れます。`]] };
      }
      if (form === 1) {
        const I = r.pick([1, 2, 5, 10]), R = r.pick([2, 4, 5, 8]), v = (I * 1e-3) / (EPS0 * PI * (R / 100) ** 2) / 1e9;
        return { q: [`Round plates of radius $${R}$ cm are charged with $${I}$ mA. How fast does the field between them grow? Answer in units of $10^9$ V/m per second.`, `半径 $${R}$ cm の円形の極板を $${I}$ mA で充電しています。間の電場は毎秒どれだけ強くなりますか。$10^9$ V/m を単位として答えてください。`], a: { type: 'num', v, rel: 0.01 }, hint: ['$E = Q/(\\varepsilon_0\\pi R^2)$, and $Q$ grows by $I$ every second.', '$E = Q/(\\varepsilon_0\\pi R^2)$ で、$Q$ は毎秒 $I$ ずつ増えます。'],
          sol: [[`$dE/dt = I/(\\varepsilon_0\\pi R^2)$ with $\\pi R^2 = ${sig(PI * (R / 100) ** 2, 4)}$ m².`, `$dE/dt = I/(\\varepsilon_0\\pi R^2)$ で、$\\pi R^2 = ${sig(PI * (R / 100) ** 2, 4)}$ m² です。`], [`This gives $${n(Number(v.toPrecision(4)))}\\times10^9$ V/m per second. The distance between the plates does not matter.`, `毎秒 $${n(Number(v.toPrecision(4)))}\\times10^9$ V/m です。極板の間隔は関係しません。`]] };
      }
      const R = r.pick([4, 5, 8, 10]), I = r.pick([0.5, 1, 2, 4]), rho = r.int(1, R - 1), v = ((MU0 * I * (rho / 100)) / (2 * PI * (R / 100) ** 2)) * 1e6;
      return { q: [`Plates of radius $${R}$ cm are charged with $${I}$ A. How strong is $\\mathbf B$ between them, $${rho}$ cm from the axis, in µT?`, `半径 $${R}$ cm の極板を $${I}$ A で充電しています。極板の間で、軸から $${rho}$ cm のところの $\\mathbf B$ は何 µT ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['µT', 'µT'] }, hint: ['Only the displacement current inside the circle counts.', '数えるのは円の内側の変位電流だけです。'],
        sol: [[`Inside the circle the displacement current is $${I}\\cdot(${rho}/${R})^2 = ${n(Number((I * (rho / R) ** 2).toPrecision(4)))}$ A.`, `円の内側の変位電流は $${I}\\cdot(${rho}/${R})^2 = ${n(Number((I * (rho / R) ** 2).toPrecision(4)))}$ A です。`], [`$B = 2\\times10^{-7}\\cdot${n(Number((I * (rho / R) ** 2).toPrecision(4)))}/${n(rho / 100)} = ${n(Number(v.toPrecision(4)))}$ µT.`, `$B = 2\\times10^{-7}\\cdot${n(Number((I * (rho / R) ** 2).toPrecision(4)))}/${n(rho / 100)} = ${n(Number(v.toPrecision(4)))}$ µT です。`]] };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const I = r.step(0.4, 2, 0.2), rho = r.int(3, 9), v = I * (1 - (rho / 10) ** 2);
        return { q: [`Plates of radius $10$ cm are charged with $${n(I)}$ mA. How much charge per second flows outward across the circle of radius $${rho}$ cm inside the upper plate, in mA?`, `半径 $10$ cm の極板を $${n(I)}$ mA で充電しています。上の極板の中で、半径 $${rho}$ cm の円を越えて外へ向かう電流は何 mA ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['mA', 'mA'] }, set: { I, rho, b: 0.55 }, hint: ['The charge spreads evenly over the plate. How much of it must still get past the circle?', '電荷は極板に均一に広がります。円を越えなければならないのは、そのうちどれだけですか。'],
          sol: [[`The part of the plate outside the circle is $1 - (${rho}/10)^2 = ${n(Number((1 - (rho / 10) ** 2).toFixed(4)))}$ of its area.`, `円の外側の面積は、極板の $1 - (${rho}/10)^2 = ${n(Number((1 - (rho / 10) ** 2).toFixed(4)))}$ です。`], [`The charge for that part has to cross the circle: $${n(Number(v.toPrecision(4)))}$ mA. With the displacement current inside the circle it makes up the full $${n(I)}$ mA.`, `その分の電荷は円を越えなければならないので $${n(Number(v.toPrecision(4)))}$ mA です。円の内側の変位電流と合わせると、ちょうど $${n(I)}$ mA になります。`]] };
      }
      if (form === 1) {
        const R = r.pick([3, 4, 5, 6]), d = r.pick([1, 2, 4]), V = r.pick([10, 50, 100, 300]), f = r.pick([1, 5, 10]), w = 2 * PI * f * 1e6, C = (EPS0 * PI * (R / 100) ** 2) / (d / 1000), v = C * w * V * 1e3;
        return { q: [`Plates of radius $${R}$ cm, $${d}$ mm apart, carry a voltage $${V}\\cos\\omega t$ volts at $${f}$ MHz. What is the greatest displacement current between them, in mA?`, `半径 $${R}$ cm、間隔 $${d}$ mm の極板に、$${f}$ MHz の電圧 $${V}\\cos\\omega t$ ボルトをかけます。間を流れる変位電流の最大値は何 mA ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['mA', 'mA'] }, hint: ['The field is the voltage divided by the distance. How fast can it change?', '電場は電圧を間隔で割ったものです。変化の速さの最大値はいくらですか。'],
          sol: [[`The field is $E = V/d$, and its greatest rate of change is $\\omega V_0/d = ${sig((w * V) / (d / 1000), 4)}$ V/m per second.`, `電場は $E = V/d$ で、変化の速さの最大値は毎秒 $\\omega V_0/d = ${sig((w * V) / (d / 1000), 4)}$ V/m です。`], [`Times $\\varepsilon_0$ and the area $${sig(PI * (R / 100) ** 2, 4)}$ m² this is $${n(Number(v.toPrecision(4)))}$ mA. It is the same as $C\\omega V_0$ with $C = ${n(Number((C * 1e12).toPrecision(4)))}$ pF.`, `$\\varepsilon_0$ と面積 $${sig(PI * (R / 100) ** 2, 4)}$ m² を掛けると $${n(Number(v.toPrecision(4)))}$ mA です。$C = ${n(Number((C * 1e12).toPrecision(4)))}$ pF としたときの $C\\omega V_0$ と同じです。`]] };
      }
      if (form === 2) {
        const f = r.pick([50, 60, 1000, 1e6]), m = r.pick([['copper', '銅', 5.8e7], ['sea water', '海水', 4], ['dry glass', '乾いたガラス', 1e-12]]), ratio = (2 * PI * f * EPS0) / m[2], e = Math.log10(ratio), v = Math.floor(e);
        return { q: [`In ${m[0]}, $J = \\sigma E$ with $\\sigma = ${sig(m[2], 2)}$ S/m. Divide the displacement term $\\varepsilon_0\\omega E$ by it at $${n(f)}$ Hz. The ratio is a number between $1$ and $10$ times $10^m$. What is $m$?`, `${m[1]}では $J = \\sigma E$、$\\sigma = ${sig(m[2], 2)}$ S/m です。周波数 $${n(f)}$ Hz で、変位の項 $\\varepsilon_0\\omega E$ をこれで割ります。比は $1$ 以上 $10$ 未満の数と $10^m$ の積になります。$m$ はいくつですか。`], a: { type: 'int', v }, hint: ['$\\omega = 2\\pi f$, and $E$ cancels.', '$\\omega = 2\\pi f$ で、$E$ は約分されます。'],
          sol: [[`The ratio is $\\varepsilon_0\\omega/\\sigma = ${EPS}\\cdot${sig(2 * PI * f, 3)}/${m[2] === 4 ? 4 : `(${sig(m[2], 2)})`} = ${sig(ratio, 3)}$.`, `比は $\\varepsilon_0\\omega/\\sigma = ${EPS}\\cdot${sig(2 * PI * f, 3)}/${m[2] === 4 ? 4 : `(${sig(m[2], 2)})`} = ${sig(ratio, 3)}$ です。`], [`So $m = ${v}$. ${ratio < 1 ? 'The new term is far too small to notice here, which is why nobody had missed it in experiments with wires.' : 'In an insulator the new term is the larger one.'}`, `したがって $m = ${v}$ です。${ratio < 1 ? 'ここでは新しい項は小さすぎて気づきません。導線の実験で誰も不足に気づかなかったのはそのためです。' : '絶縁体では、新しい項のほうが大きくなります。'}`]] };
      }
      const a = r.int(2, 9), v = -a;
      return { q: [`Take the divergence of $\\nabla\\times\\mathbf B = \\mu_0\\mathbf J + \\mu_0\\varepsilon_0\\,\\partial\\mathbf E/\\partial t$. At a point where currents flow out with $\\nabla\\cdot\\mathbf J = ${a}$ A/m³, how fast does the charge density change, in C/m³ per second?`, `$\\nabla\\times\\mathbf B = \\mu_0\\mathbf J + \\mu_0\\varepsilon_0\\,\\partial\\mathbf E/\\partial t$ の発散をとります。$\\nabla\\cdot\\mathbf J = ${a}$ A/m³ で電流が流れ出している点では、電荷密度は毎秒何 C/m³ の割合で変化しますか。`], a: { type: 'int', v }, hint: ['The divergence of a curl is always zero, and $\\varepsilon_0\\nabla\\cdot\\mathbf E = \\rho$.', '回転の発散はいつも $0$ で、$\\varepsilon_0\\nabla\\cdot\\mathbf E = \\rho$ です。'],
        sol: [['The left side has no divergence, so $\\nabla\\cdot\\mathbf J + \\varepsilon_0\\,\\partial(\\nabla\\cdot\\mathbf E)/\\partial t = 0$.', '左辺の発散は $0$ なので、$\\nabla\\cdot\\mathbf J + \\varepsilon_0\\,\\partial(\\nabla\\cdot\\mathbf E)/\\partial t = 0$ です。'], [`With Gauss's law this is $\\nabla\\cdot\\mathbf J + \\partial\\rho/\\partial t = 0$, so $\\partial\\rho/\\partial t = ${v}$: charge that flows out is gone from the place.`, `ガウスの法則を使うと $\\nabla\\cdot\\mathbf J + \\partial\\rho/\\partial t = 0$ となり、$\\partial\\rho/\\partial t = ${v}$ です。流れ出した電荷は、その場所から減ります。`], ['Without the new term the equation would demand $\\nabla\\cdot\\mathbf J = 0$ everywhere, and no capacitor could ever charge.', '新しい項がなければ、どこでも $\\nabla\\cdot\\mathbf J = 0$ となり、コンデンサーは決して充電できません。']] };
    },
  ];

  /* ---------------- 3. the wave ---------------- */
  Q['mx-wave'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const E = r.pick([3, 6, 15, 30, 60, 150, 300, 600]), v = (E / C0) * 1e9;
        return { q: [`In a radio wave in empty space the electric field reaches $${E}$ V/m. How strong is the magnetic field at that moment, in nT?`, `真空中の電波で、電場が $${E}$ V/m になっています。そのときの磁場は何 nT ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['nT', 'nT'] }, hint: ['$E = cB$', '$E = cB$'], sol: [[`$B = E/c = ${E}/(2.998\\times10^8) = ${n(Number(v.toPrecision(4)))}$ nT.`, `$B = E/c = ${E}/(2.998\\times10^8) = ${n(Number(v.toPrecision(4)))}$ nT です。`], ['Both fields reach their peak at the same place and time.', '2 つの場は、同じ場所で同じ時刻に最大になります。']] };
      }
      if (form === 1) {
        const m = r.pick([['polyethylene', 'ポリエチレン', 2.25], ['a plastic', 'あるプラスチック', 4], ['a ceramic', 'あるセラミック', 9], ['a foam', 'ある発泡材', 1.44], ['a glass', 'あるガラス', 6.25]]), v = C0 / Math.sqrt(m[2]) / 1e8;
        return { q: [`How fast does a radio pulse travel in ${m[0]} with $\\varepsilon_r = ${m[2]}$? Answer in units of $10^8$ m/s.`, `$\\varepsilon_r = ${m[2]}$ の${m[1]}の中を、電波のパルスはどれだけの速さで進みますか。$10^8$ m/s を単位として答えてください。`], a: { type: 'num', v, rel: 0.01 }, ...((m[2] * 4) % 1 === 0 ? { set: { er: m[2] } } : {}), hint: ['$v = c/\\sqrt{\\varepsilon_r}$', '$v = c/\\sqrt{\\varepsilon_r}$'], sol: [[`$\\sqrt{${m[2]}} = ${Math.sqrt(m[2])}$, so $v = 2.998/${Math.sqrt(m[2])} = ${n(Number(v.toPrecision(4)))}$ in units of $10^8$ m/s.`, `$\\sqrt{${m[2]}} = ${Math.sqrt(m[2])}$ なので、$v = 2.998/${Math.sqrt(m[2])} = ${n(Number(v.toPrecision(4)))}$（$10^8$ m/s）です。`]] };
      }
      const ax = ['+x', '+y', '+z', '-x', '-y', '-z'], vec = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]], i = r.int(0, 5); let j; do j = r.int(0, 5); while (j % 3 === i % 3);
      const a = vec[i], b = vec[j], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], k = vec.findIndex((q) => q.every((x, t) => x === c[t] || x + c[t] === 0 && x === 0));
      return { q: [`At one point of a wave $\\mathbf E$ points along $${ax[i]}$ and $\\mathbf B$ along $${ax[j]}$. Which way does the wave travel?`, `波のある点で、$\\mathbf E$ は $${ax[i]}$ の向き、$\\mathbf B$ は $${ax[j]}$ の向きです。波はどの向きに進みますか。`], a: { type: 'choice', opts: ax.map((s) => [`$${s}$`, `$${s}$`]), v: k, fixed: true }, hint: ['It goes the way of $\\mathbf E\\times\\mathbf B$.', '$\\mathbf E\\times\\mathbf B$ の向きに進みます。'], sol: [[`Turn $\\mathbf E$ onto $\\mathbf B$ with the fingers of the right hand: the thumb points along $${ax[k]}$.`, `右手の指を $\\mathbf E$ から $\\mathbf B$ へ回すと、親指は $${ax[k]}$ を指します。`], ['The wave travels at right angles to both fields.', '波は 2 つの場のどちらにも垂直に進みます。']] };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const K = r.pick([0.5, 1, 2, 3, 5, 10]), er = r.pick([1, 2.25, 4, 9]), v = (MU0 * C0 * K) / 2 / Math.sqrt(er);
        return { q: [`A wide sheet carries a short current pulse with a peak of $${K}$ A per meter of width, in a medium with $\\varepsilon_r = ${er}$. How high is the pulse of $\\mathbf E$ that leaves it, in V/m?`, `広い板に、幅 1 m あたり最大 $${K}$ A の短い電流が流れます。まわりの媒質は $\\varepsilon_r = ${er}$ です。板から出ていく $\\mathbf E$ のパルスの高さは何 V/m ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['V/m', 'V/m'] }, ...(K === 1 ? { set: { er } } : {}), hint: ['Find $B$ from the jump across the sheet, then use $E = vB$.', '板をはさんだとびから $B$ を求め、$E = vB$ を使います。'],
          sol: [[`The jump of $B$ across the sheet is $\\mu_0K$, half on each side: $B = ${n(Number(((MU0 * K) / 2 * 1e6).toPrecision(4)))}$ µT.`, `板をはさんだ $B$ のとびは $\\mu_0K$ で、両側に半分ずつなので $B = ${n(Number(((MU0 * K) / 2 * 1e6).toPrecision(4)))}$ µT です。`], [`With $v = c/\\sqrt{${er}} = ${n(Number((C0 / Math.sqrt(er) / 1e8).toPrecision(4)))}\\times10^8$ m/s this gives $E = ${n(Number(v.toPrecision(4)))}$ V/m.`, `$v = c/\\sqrt{${er}} = ${n(Number((C0 / Math.sqrt(er) / 1e8).toPrecision(4)))}\\times10^8$ m/s なので $E = ${n(Number(v.toPrecision(4)))}$ V/m です。`]] };
      }
      if (form === 1) {
        const x = r.step(1.5, 3.4, 0.1), er = r.pick([1, 2.25, 4]), v = ((x * Math.sqrt(er)) / C0) * 1e9;
        return { q: [`A receiver stands $${n(x)}$ m from the sheet, in a medium with $\\varepsilon_r = ${er}$. How long after it leaves does the pulse arrive, in ns?`, `受信器が板から $${n(x)}$ m のところにあります。媒質は $\\varepsilon_r = ${er}$ です。パルスは板を出てから何 ns 後に届きますか。`], a: { type: 'num', v, rel: 0.01, unit: ['ns', 'ns'] }, set: { er }, hint: ['Time is distance over speed.', '時間は距離を速さで割ったものです。'], sol: [[`The speed is $${n(Number((C0 / Math.sqrt(er) / 1e8).toPrecision(4)))}\\times10^8$ m/s.`, `速さは $${n(Number((C0 / Math.sqrt(er) / 1e8).toPrecision(4)))}\\times10^8$ m/s です。`], [`$t = ${n(x)}/v = ${n(Number(v.toPrecision(4)))}$ ns. In empty space light needs about $3.3$ ns for every meter.`, `$t = ${n(x)}/v = ${n(Number(v.toPrecision(4)))}$ ns です。真空中では、光は 1 m 進むのに約 $3.3$ ns かかります。`]] };
      }
      const E = r.pick([10, 50, 100, 200, 500, 1000]), v = (E * E) / (MU0 * C0) / 2;
      return { q: [`Light in empty space has an electric field of amplitude $${E}$ V/m. How much power does it carry through a square meter on average, in W/m²?`, `真空中の光の電場の振幅は $${E}$ V/m です。1 平方メートルを通る平均の電力は何 W/m² ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['W/m²', 'W/m²'] }, hint: ['The flow of energy is $EB/\\mu_0$. A squared cosine averages one half.', 'エネルギーの流れは $EB/\\mu_0$ です。余弦の 2 乗の平均は $1/2$ です。'], sol: [[`At the peak the flow is $EB/\\mu_0 = E^2/(\\mu_0c)$, with $\\mu_0c = 376.7$ Ω.`, `最大のときの流れは $EB/\\mu_0 = E^2/(\\mu_0c)$ で、$\\mu_0c = 376.7$ Ω です。`], [`Half of $${E}^2/376.7$ is $${n(Number(v.toPrecision(4)))}$ W/m². Bright sunlight carries about $1000$ W/m².`, `$${E}^2/376.7$ の半分は $${n(Number(v.toPrecision(4)))}$ W/m² です。強い日光は約 $1000$ W/m² です。`]] };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const s = r.pick([0.5, 0.6, 0.75, 1.2, 1.25, 1.5, 1.6]), v = s * s;
        return { q: [`Someone claims to have seen a pulse in empty space moving at $${s}\\,c$. Faraday's law asks for one value of $E/B$, Ampère and Maxwell for another. What is the first divided by the second?`, `真空中で速さ $${s}\\,c$ のパルスを見たという人がいます。ファラデーの法則が求める $E/B$ と、アンペールとマクスウェルの法則が求める $E/B$ は違います。前者は後者の何倍ですか。`], a: { type: 'num', v, rel: 0.005 }, set: { er: 1, u: Number((s * 2.998).toFixed(2)) }, hint: ['One law asks for $E = uB$, the other for $B = uE/c^2$.', '一方は $E = uB$、もう一方は $B = uE/c^2$ を求めます。'],
          sol: [[`Faraday asks for $E/B = u = ${s}\\,c$. The other law asks for $E/B = c^2/u = ${n(Number((1 / s).toPrecision(4)))}\\,c$.`, `ファラデーは $E/B = u = ${s}\\,c$、もう一方は $E/B = c^2/u = ${n(Number((1 / s).toPrecision(4)))}\\,c$ を求めます。`], [`The first divided by the second is $u^2/c^2 = ${n(v)}$. It would have to be $1$, so there is no such pulse.`, `2 つの比は $u^2/c^2 = ${n(v)}$ です。これは $1$ でなければならないので、そのようなパルスはありません。`]] };
      }
      if (form === 1) {
        const a = r.int(2, 9);
        return { q: [`In units where $c = 1$, a wave has $E_z = \\cos(${a}x - \\omega t)$ and lives in empty space. Find $\\omega > 0$, and the amplitude (with sign) of $B_y$ from $\\partial B_y/\\partial t = \\partial E_z/\\partial x$.`, `$c = 1$ となる単位で、真空中の波が $E_z = \\cos(${a}x - \\omega t)$ と表されます。$\\omega > 0$ と、$\\partial B_y/\\partial t = \\partial E_z/\\partial x$ から決まる $B_y$ の振幅（符号も含む）を求めてください。`], a: { type: 'tuple', v: [a, -1], labels: ['$\\omega$', ['amplitude of $B_y$', '$B_y$ の振幅']] }, hint: ['Put both into the wave equation first.', 'まず波動方程式に代入します。'],
          sol: [[`The wave equation gives $\\omega^2 = ${a}^2$, so $\\omega = ${a}$.`, `波動方程式から $\\omega^2 = ${a}^2$、つまり $\\omega = ${a}$ です。`], [`$\\partial E_z/\\partial x = -${a}\\sin(${a}x - ${a}t)$, and this is the time derivative of $-\\cos(${a}x - ${a}t)$. So $B_y$ has the amplitude $-1$.`, `$\\partial E_z/\\partial x = -${a}\\sin(${a}x - ${a}t)$ は $-\\cos(${a}x - ${a}t)$ の時間微分です。したがって $B_y$ の振幅は $-1$ です。`], ['The two are equal in size and opposite in sign, and $\\mathbf E\\times\\mathbf B$ then points along $+x$.', '大きさは等しく、符号は逆です。このとき $\\mathbf E\\times\\mathbf B$ は $+x$ の向きになります。']] };
      }
      if (form === 2) {
        const E0 = r.pick([3, 6, 12, 30]), f = r.pick([100, 500, 900, 2400]), k = (2 * PI * f * 1e6) / C0, v = E0 * k;
        return { q: [`A plane wave of $${f}$ MHz in empty space has an electric field of amplitude $${E0}$ V/m. What is the greatest rate at which its magnetic field changes, in T/s?`, `真空中の $${f}$ MHz の平面波の電場の振幅は $${E0}$ V/m です。磁場が変化する速さの最大値は毎秒何 T ですか。`], a: { type: 'num', v, rel: 0.01, unit: ['T/s', 'T/s'] }, hint: ['By Faraday\'s law it equals the steepest slope of $E$ along the line.', 'ファラデーの法則により、直線に沿った $E$ の最も急な傾きに等しくなります。'],
          sol: [[`The wave number is $k = 2\\pi f/c = ${n(Number(k.toPrecision(4)))}$ per meter.`, `波数は $k = 2\\pi f/c = ${n(Number(k.toPrecision(4)))}$ m⁻¹ です。`], [`The steepest slope of $E$ is $kE_0 = ${n(Number(v.toPrecision(4)))}$ V/m², and that is $\\partial B/\\partial t$ in T/s, although $B$ itself is only $${n(Number((E0 / C0 * 1e9).toPrecision(3)))}$ nT.`, `$E$ の最も急な傾きは $kE_0 = ${n(Number(v.toPrecision(4)))}$ V/m² で、これがそのまま $\\partial B/\\partial t$（T/s）です。$B$ 自体は $${n(Number((E0 / C0 * 1e9).toPrecision(3)))}$ nT しかありません。`]] };
      }
      const p = r.int(2, 6), q = r.int(1, 5);
      return { q: [`In empty space, with $c = 1$, take $E_z = (x - t)^{${p}} + ${q === 1 ? '' : q}(x + t)^{2}$. Which $B_y$, zero at $x = t = 0$, goes with it?`, `真空中で $c = 1$ とし、$E_z = (x - t)^{${p}} + ${q === 1 ? '' : q}(x + t)^{2}$ とします。$x = t = 0$ で $0$ になる $B_y$ はどのような式ですか。`], a: { type: 'expr', v: `-(x-t)^${p}+${q}*(x+t)^2`, vars: ['x', 't'], lhs: ['$B_y =$', '$B_y =$'] }, hint: ['Treat the two parts separately: one goes right, the other left.', '2 つの部分を別々に考えます。一方は右へ、もう一方は左へ進みます。'],
        sol: [['$\\partial B_y/\\partial t = \\partial E_z/\\partial x$. For a function of $x - t$ the slope in $x$ is minus the rate in $t$, so that part of $B_y$ is $-E_z$.', '$\\partial B_y/\\partial t = \\partial E_z/\\partial x$ です。$x - t$ の関数では、$x$ についての傾きは $t$ についての変化率の符号を変えたものなので、その部分の $B_y$ は $-E_z$ です。'], ['For a function of $x + t$ the two are equal, so that part is $+E_z$.', '$x + t$ の関数では両者が等しいので、その部分は $+E_z$ です。'], [`Together $B_y = -(x - t)^{${p}} + ${q === 1 ? '' : q}(x + t)^2$. This also satisfies the other equation, $\\partial E_z/\\partial t = \\partial B_y/\\partial x$.`, `合わせて $B_y = -(x - t)^{${p}} + ${q === 1 ? '' : q}(x + t)^2$ です。もう 1 つの式 $\\partial E_z/\\partial t = \\partial B_y/\\partial x$ も満たします。`]] };
    },
  ];
})();
