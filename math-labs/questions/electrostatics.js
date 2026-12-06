'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, K = 8.9875517923e9, EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6, NANO = 1e-9;
  const sgn = (q) => (q > 0 ? `+${q}` : `${q}`);
  const NC = ['nC', 'nC'];

  /* ---------------- estat-gauss ---------------- */
  Q['estat-gauss'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const qs = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)], inside = r.pick([[0, 1], [0, 2], [1, 2], [0], [1], [2], [0, 1, 2]]), enc = inside.reduce((s, i) => s + qs[i], 0);
        const names = inside.map((i) => `$q_${i + 1}$`);
        const listEn = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`;
        const listJa = names.join('、');
        return {
          q: [`Three point charges are $q_1 = ${sgn(qs[0])}$ nC, $q_2 = ${sgn(qs[1])}$ nC and $q_3 = ${sgn(qs[2])}$ nC. A closed surface encloses ${listEn} only. What is $\\varepsilon_0\\Phi$, the flux through it times $\\varepsilon_0$, in nC?`, `三つの点電荷 $q_1 = ${sgn(qs[0])}$ nC、$q_2 = ${sgn(qs[1])}$ nC、$q_3 = ${sgn(qs[2])}$ nC があります。閉曲面が ${listJa} だけを囲んでいます。その面を貫く流束の $\\varepsilon_0$ 倍 $\\varepsilon_0\\Phi$ は何 nC ですか。`],
          a: { type: 'int', v: enc },
          hint: ['Gauss: only the enclosed charge counts, whatever the shape of the surface.', 'ガウスの法則です。面の形によらず、囲まれた電荷だけが効きます。'],
          sol: [[`$\\varepsilon_0\\Phi = q_{\\rm enc} = ${inside.map((i) => `(${sgn(qs[i])})`).join(' + ')}$ nC.`, `$\\varepsilon_0\\Phi = q_{\\rm enc} = ${inside.map((i) => `(${sgn(qs[i])})`).join(' + ')}$ nC です。`], [`So $\\varepsilon_0\\Phi = ${enc}$ nC; the charge outside sends in as much flux as it takes out.`, `よって $\\varepsilon_0\\Phi = ${enc}$ nC です。外側の電荷は、入れる流束と同じだけ出していきます。`]],
          set: { q1: qs[0], q2: qs[1], q3: qs[2] },
        };
      }
      if (form === 1) {
        const q = r.pick([1, 2, 3, 4, 5, 8, 10]), Rc = r.int(2, 30), F = (q * NANO) / EPS0;
        return {
          q: [`A point charge of $${q}$ nC sits at the centre of a sphere of radius $${Rc}$ cm. What is the electric flux through the sphere, in $\\mathrm{N\\,m^2/C}$?`, `半径 $${Rc}$ cm の球の中心に $${q}$ nC の点電荷があります。球を貫く電場の流束は何 $\\mathrm{N\\,m^2/C}$ ですか。`],
          a: { type: 'num', v: F, rel: 0.01, unit: ['N m²/C', 'N m²/C'] },
          hint: ['$\\Phi = q_{\\rm enc}/\\varepsilon_0$; the radius does not enter.', '$\\Phi = q_{\\rm enc}/\\varepsilon_0$ で、半径は関係しません。'],
          sol: [[`$\\Phi = q/\\varepsilon_0 = ${q}\\times10^{-9} / 8.854\\times10^{-12}$.`, `$\\Phi = q/\\varepsilon_0 = ${q}\\times10^{-9} / 8.854\\times10^{-12}$ です。`], [`$\\Phi = ${sig(F, 4)}\\ \\mathrm{N\\,m^2/C}$: the field falls as $1/R^2$ while the area grows as $R^2$, so the radius cancels.`, `$\\Phi = ${sig(F, 4)}\\ \\mathrm{N\\,m^2/C}$ です。場は $1/R^2$ で弱くなり、面積は $R^2$ で増えるので、半径は打ち消し合います。`]],
        };
      }
      const what = r.int(0, 1);
      return {
        q: [what ? 'A charge outside a closed surface is moved closer to it, still staying outside. What happens to the flux through the surface?' : 'A charge inside a closed surface is moved to a new place, still inside. What happens to the flux through the surface?', what ? '閉曲面の外にある電荷を、外にとどめたまま面に近づけます。面を貫く流束はどうなりますか。' : '閉曲面の中にある電荷を、中にとどめたまま別の場所へ動かします。面を貫く流束はどうなりますか。'],
        a: { type: 'choice', opts: [['It does not change', '変わらない'], ['It increases, because the field on the surface is stronger', '面上の場が強くなるので増える'], ['It decreases', '減る'], ['It changes sign', '符号が変わる']], v: 0 },
        hint: ['Only the enclosed charge fixes the total flux.', '全流束を決めるのは囲まれた電荷だけです。'],
        sol: [[what ? 'The field on the surface does grow, but the flux in on the near side grows exactly as much as the flux out on the far side.' : 'The field on the surface rearranges, but the total flux is still $q/\\varepsilon_0$.', what ? '面上の場は確かに強くなりますが、近い側で入る流束と遠い側で出る流束がちょうど同じだけ増えます。' : '面上の場の分布は変わりますが、全流束は $q/\\varepsilon_0$ のままです。'], ['The flux is unchanged: Gauss counts charge, not where it is.', '流束は変わりません。ガウスの法則が数えるのは電荷の量で、位置ではありません。']],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const q = r.pick([2, 3, 4, 5, 6]), Rc = r.int(5, 20), dc = r.pick([0.3, 0.5, 0.8, 1.2, 1.5, 2]) * Rc, inside = dc < Rc, q2 = r.nz(-4, 4), d2 = 2.5 * Rc;
        const F = ((inside ? q : 0) * NANO) / EPS0;
        return {
          q: [`A sphere of radius $${Rc}$ cm. A charge of $${q}$ nC is $${n(dc, 2)}$ cm from its centre and a charge of $${q2}$ nC is $${n(d2, 1)}$ cm from it. Find the flux through the sphere in $\\mathrm{N\\,m^2/C}$.`, `半径 $${Rc}$ cm の球があります。$${q}$ nC の電荷が中心から $${n(dc, 2)}$ cm、$${q2}$ nC の電荷が $${n(d2, 1)}$ cm の位置にあります。球を貫く流束を $\\mathrm{N\\,m^2/C}$ で求めてください。`],
          a: { type: 'num', v: F, rel: 0.01, tol: 1, unit: ['N m²/C', 'N m²/C'] },
          hint: ['Decide which charges are inside: compare each distance with the radius.', 'どの電荷が内側にあるか、距離と半径を比べて決めます。'],
          sol: [[`$${n(dc, 2)} ${inside ? '<' : '>'} ${Rc}$, so the $${q}$ nC charge is ${inside ? 'inside' : 'outside'}; $${n(d2, 1)} > ${Rc}$, so the other is outside.`, `$${n(dc, 2)} ${inside ? '<' : '>'} ${Rc}$ なので $${q}$ nC の電荷は${inside ? '内側' : '外側'}、$${n(d2, 1)} > ${Rc}$ なのでもう一方は外側です。`], [`$\\Phi = q_{\\rm enc}/\\varepsilon_0 = ${inside ? `${q}\\times10^{-9}/8.854\\times10^{-12} = ${sig(F, 4)}` : '0'}\\ \\mathrm{N\\,m^2/C}$.`, `$\\Phi = q_{\\rm enc}/\\varepsilon_0 = ${inside ? `${q}\\times10^{-9}/8.854\\times10^{-12} = ${sig(F, 4)}` : '0'}\\ \\mathrm{N\\,m^2/C}$ です。`]],
        };
      }
      if (form === 1) {
        const q = r.pick([1, 2, 3, 5]), Rc = r.int(4, 20), dc = r.pick([0.25, 0.5, 0.75, 1.5, 2, 3]) * Rc, Vm = (K * q * NANO) / (Math.max(dc, Rc) / 100);
        return {
          q: [`A point charge of $${q}$ nC is $${n(dc, 2)}$ cm from the centre of an imaginary sphere of radius $${Rc}$ cm. What is the average of its potential over the sphere, in volts?`, `$${q}$ nC の点電荷が、半径 $${Rc}$ cm の仮想的な球の中心から $${n(dc, 2)}$ cm の位置にあります。球面上でのこの電荷の電位の平均は何ボルトですか。`],
          a: { type: 'num', v: Vm, rel: 0.01, unit: ['V', 'V'] },
          hint: ['The mean of $1/|\\mathbf r-\\mathbf r_q|$ over a sphere is $1/\\max(d,R)$.', '球面上での $1/|\\mathbf r-\\mathbf r_q|$ の平均は $1/\\max(d,R)$ です。'],
          sol: [[`The charge is ${dc < Rc ? 'inside, so the mean is $kq/R$' : 'outside, so the mean is $kq/d$, the potential at the centre'}.`, `電荷は${dc < Rc ? '内側にあるので平均は $kq/R$' : '外側にあるので平均は中心での電位 $kq/d$'} です。`], [`$\\langle V\\rangle = 8.988\\times10^9\\times${q}\\times10^{-9}/${n(Math.max(dc, Rc) / 100, 4)} = ${sig(Vm, 4)}$ V.`, `$\\langle V\\rangle = 8.988\\times10^9\\times${q}\\times10^{-9}/${n(Math.max(dc, Rc) / 100, 4)} = ${sig(Vm, 4)}$ V です。`]],
        };
      }
      if (form === 2) {
        const Qn = r.pick([2, 4, 5, 10, 20]), Rc = r.int(5, 20), rc = r.pick([0.2, 0.4, 0.5, 0.8, 1.5, 2, 3]) * Rc, inside = rc < Rc;
        const E = inside ? (K * Qn * NANO * (rc / 100)) / Math.pow(Rc / 100, 3) : (K * Qn * NANO) / Math.pow(rc / 100, 2);
        return {
          q: [`A ball of radius $${Rc}$ cm carries $${Qn}$ nC spread uniformly through its volume. Find the field strength $${n(rc, 2)}$ cm from its centre, in N/C.`, `半径 $${Rc}$ cm の球の体積全体に $${Qn}$ nC の電荷が一様に分布しています。中心から $${n(rc, 2)}$ cm の点での電場の強さを N/C で求めてください。`],
          a: { type: 'num', v: E, rel: 0.01, unit: ['N/C', 'N/C'] },
          hint: ['Take a Gaussian sphere through the point; by symmetry $E$ is constant on it, so $E\\cdot4\\pi r^2 = q_{\\rm enc}/\\varepsilon_0$.', '点を通るガウス球をとります。対称性から球面上で $E$ は一定なので、$E\\cdot4\\pi r^2 = q_{\\rm enc}/\\varepsilon_0$ です。'],
          sol: [[inside ? `Inside, $q_{\\rm enc} = Q r^3/R^3$, so $E = kQr/R^3$.` : 'Outside, all the charge is enclosed, so $E = kQ/r^2$.', inside ? `内側では $q_{\\rm enc} = Q r^3/R^3$ なので $E = kQr/R^3$ です。` : '外側では全電荷が囲まれるので $E = kQ/r^2$ です。'], [`$E = ${sig(E, 4)}$ N/C${inside ? ', growing linearly from zero at the centre' : ', as if all the charge sat at the centre'}.`, `$E = ${sig(E, 4)}$ N/C です。${inside ? '中心の 0 から直線的に増えます' : 'すべての電荷が中心にあるのと同じです'}。`]],
        };
      }
      const lam = r.pick([1, 2, 5, 10, 20]), rc = r.int(1, 40), E = (2 * K * lam * NANO) / (rc / 100);
      return {
        q: [`A long straight wire carries $${lam}$ nC per metre. Use a Gaussian cylinder to find the field $${rc}$ cm from it, in N/C.`, `長い直線の導線に 1 m あたり $${lam}$ nC の電荷があります。ガウスの円柱を使って、導線から $${rc}$ cm の点の電場を N/C で求めてください。`],
        a: { type: 'num', v: E, rel: 0.01, unit: ['N/C', 'N/C'] },
        hint: ['Flux leaves only through the curved side: $E\\cdot2\\pi r\\ell = \\lambda\\ell/\\varepsilon_0$.', '流束が出るのは側面だけです。$E\\cdot2\\pi r\\ell = \\lambda\\ell/\\varepsilon_0$ です。'],
        sol: [[`$E = \\lambda/(2\\pi\\varepsilon_0 r) = 2k\\lambda/r = 2\\times8.988\\times10^9\\times${lam}\\times10^{-9}/${n(rc / 100, 3)}$.`, `$E = \\lambda/(2\\pi\\varepsilon_0 r) = 2k\\lambda/r = 2\\times8.988\\times10^9\\times${lam}\\times10^{-9}/${n(rc / 100, 3)}$ です。`], [`$E = ${sig(E, 4)}$ N/C, falling as $1/r$ rather than $1/r^2$ because the flux spreads over a cylinder.`, `$E = ${sig(E, 4)}$ N/C です。流束が円柱面に広がるので、$1/r^2$ ではなく $1/r$ で減ります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0 || form === 1) {
        const b = r.pick([1, 2, 3, 4]), Qv = r.pick([2, 4, 6, 8, 9, 12]);
        const v = form === 0 ? `${Qv}*r/${b ** 3}` : `${Qv}*(3*${b * b}-r^2)/(2*${b ** 3})`;
        return {
          q: [form === 0 ? `In units with $1/4\\pi\\varepsilon_0 = 1$, a ball of radius $${b}$ carries charge $${Qv}$ spread uniformly. Write the field strength $E(r)$ inside it, $0<r<${b}$.` : `In units with $1/4\\pi\\varepsilon_0 = 1$, a ball of radius $${b}$ carries charge $${Qv}$ spread uniformly. Write the potential $V(r)$ inside it, $0<r<${b}$, with $V\\to0$ at infinity.`, form === 0 ? `$1/4\\pi\\varepsilon_0 = 1$ となる単位で、半径 $${b}$ の球に電荷 $${Qv}$ が一様に分布しています。内部 $0<r<${b}$ での電場の強さ $E(r)$ を書いてください。` : `$1/4\\pi\\varepsilon_0 = 1$ となる単位で、半径 $${b}$ の球に電荷 $${Qv}$ が一様に分布しています。無限遠で $V\\to0$ として、内部 $0<r<${b}$ での電位 $V(r)$ を書いてください。`],
          a: { type: 'expr', v, vars: ['r'], dom: { r: [0.1 * b, 0.95 * b] }, lhs: form === 0 ? ['$E(r) =$', '$E(r) =$'] : ['$V(r) =$', '$V(r) =$'] },
          hint: [form === 0 ? 'The enclosed charge at radius $r$ is $Q r^3/R^3$.' : 'Integrate $E$ inward from the surface, where $V = Q/R$.', form === 0 ? '半径 $r$ で囲まれる電荷は $Q r^3/R^3$ です。' : '表面での値 $V = Q/R$ から内側へ $E$ を積分します。'],
          sol: form === 0
            ? [[`Gauss: $E\\cdot4\\pi r^2 = 4\\pi\\,q_{\\rm enc} = 4\\pi\\cdot${Qv}r^3/${b ** 3}$.`, `ガウスの法則より $E\\cdot4\\pi r^2 = 4\\pi\\,q_{\\rm enc} = 4\\pi\\cdot${Qv}r^3/${b ** 3}$ です。`], [`$E = ${Qv}r/${b ** 3}$: zero at the centre, matching $Q/R^2 = ${n(Qv / (b * b), 4)}$ at the surface.`, `$E = ${Qv}r/${b ** 3}$ です。中心で 0 になり、表面では $Q/R^2 = ${n(Qv / (b * b), 4)}$ に一致します。`]]
            : [[`$V(r) = Q/R + \\int_r^R E\\,dr' = ${Qv}/${b} + ${Qv}(${b * b}-r^2)/(2\\cdot${b ** 3})$.`, `$V(r) = Q/R + \\int_r^R E\\,dr' = ${Qv}/${b} + ${Qv}(${b * b}-r^2)/(2\\cdot${b ** 3})$ です。`], [`$V = ${Qv}(3\\cdot${b * b}-r^2)/(2\\cdot${b ** 3})$, which is $1.5$ times the surface value at the centre.`, `$V = ${Qv}(3\\cdot${b * b}-r^2)/(2\\cdot${b ** 3})$ で、中心では表面の値の $1.5$ 倍になります。`]],
        };
      }
      if (form === 2) {
        const qa = r.nz(-4, 4), qb = r.pick([2, 4, 6, -2, -4, -6]), F = qa + qb / 2;
        return {
          q: [`A charge of $${qa}$ nC is well inside a closed sphere and a charge of $${qb}$ nC lies exactly on its surface. What does the surface integral $\\varepsilon_0\\oint\\mathbf E\\cdot d\\mathbf A$ give, in nC?`, `閉じた球の内側に $${qa}$ nC の電荷があり、球面のちょうど上に $${qb}$ nC の電荷があります。面積分 $\\varepsilon_0\\oint\\mathbf E\\cdot d\\mathbf A$ は何 nC になりますか。`],
          a: { type: 'num', v: F, tol: 0.01 },
          hint: ['Close to the surface it looks like a plane: how much of the flux of a charge on a plane goes to each side?', '面のごく近くでは球面は平面に見えます。平面上の電荷の流束は、両側にどれだけずつ分かれますか。'],
          sol: [['A charge on a smooth surface sends half its flux to each side, so it contributes half its charge.', '滑らかな面の上の電荷は流束を両側に半分ずつ送るので、電荷の半分だけ寄与します。'], [`$${qa} + ${qb}/2 = ${n(F, 2)}$ nC. In the figure, drag a charge onto the gold circle to see the quadrature give exactly this.`, `$${qa} + ${qb}/2 = ${n(F, 2)}$ nC です。図で電荷を金色の円の上にドラッグすると、数値積分がちょうどこの値になります。`]],
        };
      }
      return {
        q: ['In a region with no charge, can the electrostatic potential have a local minimum, so that a positive test charge would sit there in stable equilibrium?', '電荷のない領域で、静電ポテンシャルが極小になり、正の試験電荷がそこで安定につり合うことはありますか。'],
        a: { type: 'choice', opts: [['No: the mean of V over any small sphere equals its value at the centre', 'ない。どんな小さな球面上でも V の平均は中心の値に等しいから'], ['Yes, midway between two equal positive charges', 'ある。等しい二つの正の電荷のちょうど中間'], ['Yes, if the charges are arranged symmetrically enough', 'ある。電荷を十分対称に並べれば'], ['Only in two dimensions', '2 次元でだけある']], v: 0 },
        hint: ['Use the mean value property that the figure checks: $\\langle V\\rangle_{\\rm sphere} = V(\\text{centre})$ when no charge is inside.', '図で確かめた平均値の性質を使います。内部に電荷がなければ $\\langle V\\rangle_{\\rm sphere} = V(\\text{中心})$ です。'],
        sol: [['At a strict minimum, every small sphere around the point would have mean greater than the centre value, which the mean value property forbids.', '狭義の極小点なら、そのまわりのどんな小さな球面でも平均は中心の値より大きくなり、平均値の性質に反します。'], ["Midway between two equal charges is a saddle: stable along the line, unstable across it. This is Earnshaw's theorem: no stable electrostatic trap.", '等しい二つの電荷の中間は鞍点で、結ぶ線に沿っては安定ですが、横には不安定です。これがアーンショーの定理で、静電場だけで安定に閉じ込めることはできません。']],
      };
    },
  ];

  /* ---------------- estat-images ---------------- */
  Q['estat-images'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([1, 2, 3, 5, -2, -4]), d = r.pick([0.5, 1, 1.5, 2, 2.5]);
        return {
          q: [`A charge of $${q}$ nC is $${d}$ cm above a large grounded conducting plane. Give the image charge (in nC) and its distance below the plane (in cm).`, `大きな接地導体平面の上 $${d}$ cm に $${q}$ nC の電荷があります。鏡像電荷（nC）と、平面から下へのその距離（cm）を答えてください。`],
          a: { type: 'tuple', v: [-q, d], labels: ["$q'$", '$d$'], tol: 0.01 },
          hint: ['The image must make the potential zero everywhere on the plane.', '鏡像は平面上のどこでも電位を 0 にしなければなりません。'],
          sol: [[`Every point of the plane is equidistant from $(0, ${d})$ and $(0, -${d})$, so equal and opposite charges there cancel.`, `平面上のどの点も $(0, ${d})$ と $(0, -${d})$ から等距離なので、そこに大きさが等しく符号が逆の電荷を置けば打ち消し合います。`], [`$q' = ${-q}$ nC at $${d}$ cm below: the mirror image, with the sign reversed.`, `$q' = ${-q}$ nC が下 $${d}$ cm にあります。符号を反転した鏡映です。`]],
          set: q > 0 && q <= 3 ? { mode: 0, q, s: d <= 2.5 ? d : 2.5 } : { mode: 0, s: d },
        };
      }
      const a = r.pick([2, 3, 4, 5, 6]), k = r.pick([1.5, 2, 2.5, 3, 4]), D = a * k, q = r.pick([2, 3, 4, 6, 12]);
      if (form === 1) {
        const qi = (-q * a) / D;
        return {
          q: [`A charge of $${q}$ nC is $${n(D, 2)}$ cm from the centre of a grounded conducting sphere of radius $${a}$ cm. What is the image charge, in nC?`, `半径 $${a}$ cm の接地導体球の中心から $${n(D, 2)}$ cm の位置に $${q}$ nC の電荷があります。鏡像電荷は何 nC ですか。`],
          a: { type: 'num', v: qi, tol: 0.005, unit: NC },
          hint: ["$q' = -qa/D$.", "$q' = -qa/D$ です。"],
          sol: [[`$q' = -${q}\\times${a}/${n(D, 2)}$.`, `$q' = -${q}\\times${a}/${n(D, 2)}$ です。`], [`$q' = ${n(qi, 4)}$ nC, smaller in size than $q$: a grounded sphere catches only the fraction $a/D$ of the flux of $q$.`, `$q' = ${n(qi, 4)}$ nC で、$q$ より小さくなります。接地した球が受け止めるのは $q$ の流束の $a/D$ の割合だけです。`]],
          set: { mode: 1, s: Math.round((k - 1) * 20) / 20 <= 2.5 ? Math.round((k - 1) * 20) / 20 : 2.5 },
        };
      }
      const b = (a * a) / D;
      return {
        q: [`A charge is $${n(D, 2)}$ cm from the centre of a grounded conducting sphere of radius $${a}$ cm. How far from the centre is its image, in cm?`, `半径 $${a}$ cm の接地導体球の中心から $${n(D, 2)}$ cm の位置に電荷があります。鏡像は中心から何 cm のところにありますか。`],
        a: { type: 'num', v: b, tol: 0.005, unit: ['cm', 'cm'] },
        hint: ['$b = a^2/D$, the inverse point of the charge in the sphere.', '$b = a^2/D$ で、電荷の球に関する反転点です。'],
        sol: [[`$b = ${a}^2/${n(D, 2)} = ${a * a}/${n(D, 2)}$.`, `$b = ${a}^2/${n(D, 2)} = ${a * a}/${n(D, 2)}$ です。`], [`$b = ${n(b, 4)}$ cm, inside the sphere on the line to the charge; $bD = a^2$, so the closer the charge, the closer the image comes to the surface.`, `$b = ${n(b, 4)}$ cm で、電荷へ向かう線上の球の内側にあります。$bD = a^2$ なので、電荷が近いほど鏡像も表面に近づきます。`]],
        set: { mode: 1, s: Math.min(2.5, Math.round((k - 1) * 20) / 20) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([1, 2, 3, 5, 10]), d = r.pick([0.5, 1, 2, 3, 5]), F = (K * (q * NANO) ** 2) / Math.pow(2 * d / 100, 2);
        return {
          q: [`A charge of $${q}$ nC is $${d}$ cm above a large grounded conducting plane. How large is the force pulling it towards the plane, in newtons?`, `大きな接地導体平面の上 $${d}$ cm に $${q}$ nC の電荷があります。平面へ引き寄せる力の大きさは何ニュートンですか。`],
          a: { type: 'num', v: F, rel: 0.01, unit: ['N', 'N'] },
          hint: ['The force is the Coulomb attraction of the image, a distance $2d$ away.', '力は距離 $2d$ にある鏡像からのクーロン引力です。'],
          sol: [[`$F = kq^2/(2d)^2 = 8.988\\times10^9\\times(${q}\\times10^{-9})^2/(${n(2 * d / 100, 3)})^2$.`, `$F = kq^2/(2d)^2 = 8.988\\times10^9\\times(${q}\\times10^{-9})^2/(${n(2 * d / 100, 3)})^2$ です。`], [`$F = ${sig(F, 4)}$ N. The image is a bookkeeping device, but this force is real: it is the pull of the induced charge on the plane.`, `$F = ${sig(F, 4)}$ N です。鏡像は計算上の工夫ですが、この力は本物で、平面上の誘導電荷による引力です。`]],
          set: q <= 3 && d <= 2.5 ? { mode: 0, q, s: d } : { mode: 0 },
        };
      }
      if (form === 1) {
        const q = r.pick([1, 2, 4, 5]), d = r.pick([1, 2, 4, 5]), x = r.pick([0, 0, 1, 2, 3]) * d / 2, sg = (-q * NANO * (d / 100)) / (2 * PI * Math.pow((x * x + d * d) / 1e4, 1.5)) / NANO;
        return {
          q: [`A charge of $${q}$ nC is $${d}$ cm above a grounded conducting plane. What is the induced surface charge density ${x ? `$${n(x, 2)}$ cm from the foot of the perpendicular` : 'directly below it'}, in $\\mathrm{nC/m^2}$?`, `接地導体平面の上 $${d}$ cm に $${q}$ nC の電荷があります。${x ? `垂線の足から $${n(x, 2)}$ cm の点` : '真下の点'}での誘導表面電荷密度は何 $\\mathrm{nC/m^2}$ ですか。`],
          a: { type: 'num', v: sg, rel: 0.01, unit: ['nC/m²', 'nC/m²'] },
          hint: ['$\\sigma = -\\dfrac{qd}{2\\pi(x^2+d^2)^{3/2}}$, from $\\sigma = \\varepsilon_0E_n$ with the field of $q$ and its image.', '$\\sigma = -\\dfrac{qd}{2\\pi(x^2+d^2)^{3/2}}$ です。$q$ と鏡像の場を使った $\\sigma = \\varepsilon_0E_n$ から得られます。'],
          sol: [[`With lengths in metres, $\\sigma = -${q}\\times${n(d / 100, 3)}/(2\\pi\\times(${n(x / 100, 4)}^2+${n(d / 100, 3)}^2)^{3/2})$ nC/m².`, `長さをメートルにして $\\sigma = -${q}\\times${n(d / 100, 3)}/(2\\pi\\times(${n(x / 100, 4)}^2+${n(d / 100, 3)}^2)^{3/2})$ nC/m² です。`], [`$\\sigma = ${sig(sg, 4)}\\ \\mathrm{nC/m^2}$, ${x ? 'smaller than directly below' : 'the largest value anywhere on the plane'}.`, `$\\sigma = ${sig(sg, 4)}\\ \\mathrm{nC/m^2}$ で、${x ? '真下より小さくなります' : '平面上で最大の値です'}。`]],
        };
      }
      const a = r.pick([2, 3, 5, 10]), k = r.pick([1.5, 2, 3, 4]), D = a * k, q = r.pick([2, 3, 6, 12]), which = r.int(0, 1);
      if (which === 0) {
        const tot = (-q * a) / D;
        return {
          q: [`A charge of $${q}$ nC is $${n(D, 2)}$ cm from the centre of a grounded conducting sphere of radius $${a}$ cm. What total charge is induced on the sphere, in nC?`, `半径 $${a}$ cm の接地導体球の中心から $${n(D, 2)}$ cm の位置に $${q}$ nC の電荷があります。球に誘導される電荷の合計は何 nC ですか。`],
          a: { type: 'num', v: tot, tol: 0.005, unit: NC },
          hint: ['By Gauss, the induced charge equals the image charge inside the sphere.', 'ガウスの法則により、誘導電荷の合計は球の内側の鏡像電荷に等しくなります。'],
          sol: [["The field outside is that of $q$ and $q' = -qa/D$; a Gaussian surface just outside the sphere encloses only $q'$.", "外側の場は $q$ と $q' = -qa/D$ の場です。球のすぐ外のガウス面が囲むのは $q'$ だけです。"], [`$Q_{\\rm ind} = -${q}\\times${a}/${n(D, 2)} = ${n(tot, 4)}$ nC; the rest of the flux of $q$ escapes to infinity (charge flows up from the ground).`, `$Q_{\\rm ind} = -${q}\\times${a}/${n(D, 2)} = ${n(tot, 4)}$ nC です。$q$ の残りの流束は無限遠へ逃げます（電荷は大地から流れ込みます）。`]],
          set: { mode: 1, s: Math.min(2.5, k - 1) },
        };
      }
      const V = (K * q * NANO) / (D / 100);
      return {
        q: [`A charge of $${q}$ nC is $${n(D, 2)}$ cm from the centre of an insulated, uncharged conducting sphere of radius $${a}$ cm. What is the potential of the sphere, in volts?`, `半径 $${a}$ cm の絶縁された帯電していない導体球の中心から $${n(D, 2)}$ cm の位置に $${q}$ nC の電荷があります。球の電位は何ボルトですか。`],
        a: { type: 'num', v: V, rel: 0.01, unit: ['V', 'V'] },
        hint: ['The potential of a conductor is the same everywhere in it, so evaluate it at the centre.', '導体の電位は内部のどこでも同じなので、中心で求めます。'],
        sol: [['The induced charges all sit at distance $a$ from the centre and add to zero, so they contribute nothing there; only $q$ does.', '誘導電荷はすべて中心から距離 $a$ にあり、合計が 0 なので中心での寄与は 0 です。寄与するのは $q$ だけです。'], [`$V = kq/D = 8.988\\times10^9\\times${q}\\times10^{-9}/${n(D / 100, 4)} = ${sig(V, 4)}$ V, the same as the images $-qa/D$ at $a^2/D$ and $+qa/D$ at the centre give.`, `$V = kq/D = 8.988\\times10^9\\times${q}\\times10^{-9}/${n(D / 100, 4)} = ${sig(V, 4)}$ V です。$a^2/D$ にある $-qa/D$ と中心の $+qa/D$ という鏡像が与える値と同じです。`]],
        set: { mode: 2, s: Math.min(2.5, k - 1) },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const kk = r.pick([0.5, 1, 1.5, 2, 3, 4]), fr = 1 - 1 / Math.sqrt(1 + kk * kk);
        return {
          q: [`A charge sits a height $d$ above a grounded plane. What fraction of the total induced charge lies within a distance $\\rho = ${kk}d$ of the foot of the perpendicular? Three decimals.`, `電荷が接地平面の上、高さ $d$ にあります。誘導電荷の合計のうち、垂線の足から距離 $\\rho = ${kk}d$ 以内にある割合はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: fr, tol: 0.0015 },
          hint: ['Integrate $\\sigma\\,2\\pi\\rho\\,d\\rho$ from $0$ to $\\rho$: the result is $-q(1 - d/\\sqrt{\\rho^2+d^2})$.', '$\\sigma\\,2\\pi\\rho\\,d\\rho$ を $0$ から $\\rho$ まで積分すると $-q(1 - d/\\sqrt{\\rho^2+d^2})$ になります。'],
          sol: [[`The fraction is $1 - d/\\sqrt{\\rho^2+d^2} = 1 - 1/\\sqrt{1+${kk * kk}}$.`, `割合は $1 - d/\\sqrt{\\rho^2+d^2} = 1 - 1/\\sqrt{1+${kk * kk}}$ です。`], [`That is $${n(fr, 4)}$: independent of $q$ and of the scale, and slow to approach $1$, because $\\sigma$ falls only as $\\rho^{-3}$.`, `これは $${n(fr, 4)}$ で、$q$ にも尺度にもよりません。$\\sigma$ は $\\rho^{-3}$ でしか減らないので、1 への近づき方は遅いのです。`]],
          set: { mode: 0, s: 1 },
        };
      }
      if (form === 1) {
        const nn = r.pick([2, 3, 4, 5]), a = r.pick([1, 2, 3, 5]), which = r.int(0, 1);
        return {
          q: [which ? `A charge $q$ is outside a grounded conducting sphere of radius $${a}$ cm. How far from the centre must it be for the image to sit $${n(a / nn, 3)}$ cm from the centre?` : `A charge $q$ is outside a grounded conducting sphere of radius $${a}$ cm. How far from the centre must it be for the total induced charge to be $-q/${nn}$? Answer in cm.`, which ? `電荷 $q$ が半径 $${a}$ cm の接地導体球の外にあります。鏡像が中心から $${n(a / nn, 3)}$ cm の位置に来るには、電荷を中心から何 cm に置けばよいですか。` : `電荷 $q$ が半径 $${a}$ cm の接地導体球の外にあります。誘導電荷の合計が $-q/${nn}$ になるには、電荷を中心から何 cm に置けばよいですか。`],
          a: { type: 'num', v: nn * a, tol: 0.01, unit: ['cm', 'cm'] },
          hint: [which ? 'Invert $b = a^2/D$.' : 'The induced charge is $-qa/D$.', which ? '$b = a^2/D$ を逆に解きます。' : '誘導電荷は $-qa/D$ です。'],
          sol: [[which ? `$D = a^2/b = ${a * a}/${n(a / nn, 3)}$.` : `$-qa/D = -q/${nn}$ gives $D = ${nn}a$.`, which ? `$D = a^2/b = ${a * a}/${n(a / nn, 3)}$ です。` : `$-qa/D = -q/${nn}$ から $D = ${nn}a$ です。`], [`$D = ${nn * a}$ cm. Either way the answer is $D = ${nn}a$: the image charge and the image distance shrink together, $q'/q = b/a = a/D$.`, `$D = ${nn * a}$ cm です。どちらで考えても答えは $D = ${nn}a$ になります。鏡像電荷と鏡像の距離は一緒に小さくなり、$q'/q = b/a = a/D$ です。`]],
          set: { mode: 1, s: Math.min(2.5, nn - 1) },
        };
      }
      if (form === 2) {
        const q = r.pick([1, 2, 3]), d = r.pick([0.5, 1, 1.5, 2]);
        return {
          q: [`In units where lengths are in cm and charge in nC, a charge $${q}$ sits a height $${d}$ above a grounded plane. Write the induced surface charge density $\\sigma(x)$ along the plane, as a function of the distance $x$ from the foot of the perpendicular.`, `長さを cm、電荷を nC で表す単位で、電荷 $${q}$ が接地平面の上、高さ $${d}$ にあります。垂線の足からの距離 $x$ の関数として、平面に沿った誘導表面電荷密度 $\\sigma(x)$ を書いてください。`],
          a: { type: 'expr', v: `-${q}*${d}/(2*pi*(x^2+${d * d})^(3/2))`, vars: ['x'], dom: { x: [0, 3] }, lhs: ['$\\sigma(x) =$', '$\\sigma(x) =$'] },
          hint: ['Find $E_n$ just above the plane from $q$ and its image, then $\\sigma = \\varepsilon_0E_n$.', '$q$ と鏡像から平面のすぐ上の $E_n$ を求め、$\\sigma = \\varepsilon_0E_n$ とします。'],
          sol: [[`At $(x, 0)$ the two charges give a field $-2\\cdot\\dfrac{q}{4\\pi\\varepsilon_0}\\dfrac{d}{(x^2+d^2)^{3/2}}$ normal to the plane; the parallel parts cancel.`, `点 $(x, 0)$ では二つの電荷が平面に垂直な場 $-2\\cdot\\dfrac{q}{4\\pi\\varepsilon_0}\\dfrac{d}{(x^2+d^2)^{3/2}}$ をつくり、平行な成分は打ち消し合います。`], [`$\\sigma = \\varepsilon_0E_n = -\\dfrac{${q}\\cdot${d}}{2\\pi(x^2+${d * d})^{3/2}}$, which integrates over the plane to $-${q}$.`, `$\\sigma = \\varepsilon_0E_n = -\\dfrac{${q}\\cdot${d}}{2\\pi(x^2+${d * d})^{3/2}}$ で、平面全体で積分すると $-${q}$ になります。`]],
          set: { mode: 0, q, s: d },
        };
      }
      const q = r.pick([1, 2, 3]);
      return {
        q: [`In units with $1/4\\pi\\varepsilon_0 = 1$, a charge $${q}$ is a distance $D$ from the centre of a grounded sphere of radius $1$. Write the magnitude of the attractive force $F(D)$.`, `$1/4\\pi\\varepsilon_0 = 1$ となる単位で、電荷 $${q}$ が半径 $1$ の接地球の中心から距離 $D$ にあります。引力の大きさ $F(D)$ を書いてください。`],
        a: { type: 'expr', v: `${q * q}*D/(D^2-1)^2`, vars: ['D'], dom: { D: [1.3, 4] }, lhs: ['$F(D) =$', '$F(D) =$'] },
        hint: ["The image $q' = -q/D$ sits at $1/D$, a distance $D - 1/D$ from $q$.", "鏡像 $q' = -q/D$ は $1/D$ にあり、$q$ からの距離は $D - 1/D$ です。"],
        sol: [[`$F = \\dfrac{q\\cdot q/D}{(D-1/D)^2} = \\dfrac{${q * q}/D}{(D^2-1)^2/D^2}$.`, `$F = \\dfrac{q\\cdot q/D}{(D-1/D)^2} = \\dfrac{${q * q}/D}{(D^2-1)^2/D^2}$ です。`], [`$F = ${q * q}D/(D^2-1)^2$: like $${q * q}/D^3$ far away, which is the pull on a charge by the dipole it induces, and like $${q * q}/(4(D-1)^2)$ close in, the plane result.`, `$F = ${q * q}D/(D^2-1)^2$ です。遠くでは $${q * q}/D^3$ のようにふるまい、これは電荷が誘導した双極子による引力です。近くでは平面の結果 $${q * q}/(4(D-1)^2)$ のようにふるまいます。`]],
        set: { mode: 1, q },
      };
    },
  ];

  /* ---------------- estat-multipoles ---------------- */
  // charges on the z-axis: axial moments M_l = sum q z^l; on the axis V = sum M_l / r^(l+1)
  const axial = (ch, l) => ch.reduce((s, c) => s + c.q * Math.pow(c.z, l), 0);
  const chText = (ch) => ch.map((c) => `$${sgn(c.q)}q$ at $z = ${n(c.z, 2)}a$`);
  const listEn = (a) => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  Q['estat-multipoles'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 4), qs = L0(r, k), tot = qs.reduce((s, x) => s + x, 0);
        return {
          q: [`A cluster holds the charges ${qs.map((x) => `$${sgn(x)}$ nC`).join(', ')}. What coefficient multiplies $1/(4\\pi\\varepsilon_0 r)$ in its potential far away, in nC?`, `電荷の集まりに ${qs.map((x) => `$${sgn(x)}$ nC`).join('、')} の電荷があります。遠方での電位で $1/(4\\pi\\varepsilon_0 r)$ に掛かる係数は何 nC ですか。`],
          a: { type: 'int', v: tot },
          hint: ['The monopole term is the total charge.', '単極子の項は全電荷です。'],
          sol: [[`$q_{\\rm tot} = ${qs.map((x) => `(${sgn(x)})`).join(' + ')}$.`, `$q_{\\rm tot} = ${qs.map((x) => `(${sgn(x)})`).join(' + ')}$ です。`], [tot ? `$${tot}$ nC: far enough away the cluster looks like a single charge of this size.` : '$0$: the cluster is neutral, so its potential falls faster than $1/r$, at least as $1/r^2$.', tot ? `$${tot}$ nC です。十分遠くでは、この大きさの一つの電荷のように見えます。` : '$0$ です。中性なので、電位は $1/r$ より速く、少なくとも $1/r^2$ で減ります。']],
          set: { cfg: tot ? 0 : 1 },
        };
      }
      if (form === 1) {
        const q = r.pick([1, 2, 5, 10]), s = r.pick([1, 2, 4, 5]), p = q * NANO * s * 1e-3;
        return {
          q: [`Charges $+${q}$ nC and $-${q}$ nC are $${s}$ mm apart. What is the size of their dipole moment, in $\\mathrm{C\\,m}$?`, `$+${q}$ nC と $-${q}$ nC の電荷が $${s}$ mm 離れています。双極子モーメントの大きさは何 $\\mathrm{C\\,m}$ ですか。`],
          a: { type: 'num', v: p, rel: 0.01, unit: ['C m', 'C m'] },
          hint: ['$p = qs$, pointing from the negative charge to the positive one.', '$p = qs$ で、向きは負の電荷から正の電荷へです。'],
          sol: [[`$p = ${q}\\times10^{-9}\\times${s}\\times10^{-3}$.`, `$p = ${q}\\times10^{-9}\\times${s}\\times10^{-3}$ です。`], [`$p = ${sig(p, 3)}\\ \\mathrm{C\\,m}$; it does not depend on where the origin is, because the total charge is zero.`, `$p = ${sig(p, 3)}\\ \\mathrm{C\\,m}$ です。全電荷が 0 なので、原点のとり方によりません。`]],
          set: { cfg: 1 },
        };
      }
      const which = r.int(0, 2);
      const opts = [[['As $1/r^2$', '$1/r^2$ で'], ['As $1/r$', '$1/r$ で'], ['As $1/r^3$', '$1/r^3$ で'], ['Exponentially', '指数関数的に']], [['As $1/r^3$', '$1/r^3$ で'], ['As $1/r^2$', '$1/r^2$ で'], ['As $1/r^4$', '$1/r^4$ で'], ['As $1/r$', '$1/r$ で']], [['As $1/r^3$', '$1/r^3$ で'], ['As $1/r^2$', '$1/r^2$ で'], ['As $1/r^4$', '$1/r^4$ で'], ['As $1/r$', '$1/r$ で']]][which];
      return {
        q: [['How does the potential of an electric dipole fall off far away?', 'How does the electric field of a dipole fall off far away?', 'How does the potential of a quadrupole fall off far away?'][which], ['電気双極子の電位は、遠方でどのように減りますか。', '双極子の電場は、遠方でどのように減りますか。', '四重極の電位は、遠方でどのように減りますか。'][which]],
        a: { type: 'choice', opts, v: 0 },
        hint: ['The $\\ell$-pole potential goes as $1/r^{\\ell+1}$, and the field has one more power.', '$\\ell$ 重極の電位は $1/r^{\\ell+1}$ で、場はさらにべきが一つ増えます。'],
        sol: [[['$V = p\\cos\\theta/4\\pi\\varepsilon_0 r^2$: the two charges nearly cancel, leaving a difference of order $s/r$ times $q/r$.', '$\\mathbf E = -\\nabla V$ adds one power: the dipole field falls as $1/r^3$.', 'A quadrupole is two opposite dipoles; their potentials cancel to one more order, $1/r^3$.'][which], ['$V = p\\cos\\theta/4\\pi\\varepsilon_0 r^2$ です。二つの電荷はほとんど打ち消し合い、$q/r$ の $s/r$ 倍程度の差が残ります。', '$\\mathbf E = -\\nabla V$ でべきが一つ増え、双極子の場は $1/r^3$ で減ります。', '四重極は向きが逆の二つの双極子で、電位はさらに一次高く打ち消し合い、$1/r^3$ になります。'][which]], ['The steeper fall-off is what the figure measures as the slope of the log-log curves.', 'この急な減り方を、図では両対数グラフの傾きとして測っています。']],
        set: { cfg: which === 2 ? 2 : 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([1, 2, 3, 5]), e = r.int(-12, -10), rr = r.pick([0.1, 0.2, 0.5, 1]), th = r.pick([0, 30, 45, 60, 120, 135]), V = (K * p * Math.pow(10, e) * Math.cos(th * DEG)) / (rr * rr);
        return {
          q: [`A dipole of moment $${p}\\times10^{${e}}\\ \\mathrm{C\\,m}$ points along $+z$. Find its potential at distance $${rr}$ m in a direction $${th}^\\circ$ from the $+z$ axis, in volts.`, `大きさ $${p}\\times10^{${e}}\\ \\mathrm{C\\,m}$ の双極子が $+z$ を向いています。$+z$ 軸から $${th}^\\circ$ の方向、距離 $${rr}$ m の点での電位をボルトで求めてください。`],
          a: { type: 'num', v: V, rel: 0.01, unit: ['V', 'V'] },
          hint: ['$V = \\dfrac{p\\cos\\theta}{4\\pi\\varepsilon_0 r^2}$.', '$V = \\dfrac{p\\cos\\theta}{4\\pi\\varepsilon_0 r^2}$ です。'],
          sol: [[`$V = 8.988\\times10^9\\times${p}\\times10^{${e}}\\times\\cos${th}^\\circ/${rr}^2$.`, `$V = 8.988\\times10^9\\times${p}\\times10^{${e}}\\times\\cos${th}^\\circ/${rr}^2$ です。`], [`$V = ${sig(V, 4)}$ V${th > 90 ? ', negative on the side the dipole points away from' : ''}.`, `$V = ${sig(V, 4)}$ V です。${th > 90 ? '双極子が向いていない側では負になります。' : ''}`]],
          set: { cfg: 1, th },
        };
      }
      if (form === 1) {
        const q = r.pick([1, 2, 3]), s = r.pick([1, 2, 5]), z = r.pick([10, 20, 50]), Qzz = 4 * q * s * s, V2 = (K * q * NANO * 2 * s * s * 1e-4) / Math.pow(z / 100, 3);
        return {
          q: [`A linear quadrupole has $+${q}$ nC at $z = \\pm${s}$ cm and $-${2 * q}$ nC at the origin. Using the quadrupole term, find its potential on the axis at $z = ${z}$ cm, in volts.`, `線形四重極が、$z = \\pm${s}$ cm に $+${q}$ nC、原点に $-${2 * q}$ nC をもっています。四重極の項を使って、軸上 $z = ${z}$ cm での電位をボルトで求めてください。`],
          a: { type: 'num', v: V2, rel: 0.01, unit: ['V', 'V'] },
          hint: ['$Q_{zz} = \\sum q_i(3z_i^2 - r_i^2)$, and on the axis $V = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{Q_{zz}}{2z^3}$.', '$Q_{zz} = \\sum q_i(3z_i^2 - r_i^2)$ で、軸上では $V = \\dfrac{1}{4\\pi\\varepsilon_0}\\dfrac{Q_{zz}}{2z^3}$ です。'],
          sol: [[`$Q_{zz} = 2\\times${q}\\times2\\times${s}^2 = ${Qzz}\\ \\mathrm{nC\\,cm^2}$; the charge and the dipole moment are both zero.`, `$Q_{zz} = 2\\times${q}\\times2\\times${s}^2 = ${Qzz}\\ \\mathrm{nC\\,cm^2}$ で、電荷と双極子モーメントはどちらも 0 です。`], [`$V = k\\,Q_{zz}/(2z^3) = ${sig(V2, 4)}$ V. The exact value is $kq(\\tfrac{1}{z-s}+\\tfrac{1}{z+s}-\\tfrac{2}{z}) = ${sig(K * q * NANO * (1 / ((z - s) / 100) + 1 / ((z + s) / 100) - 2 / (z / 100)), 4)}$ V, close because $s/z$ is small.`, `$V = k\\,Q_{zz}/(2z^3) = ${sig(V2, 4)}$ V です。正確な値は $kq(\\tfrac{1}{z-s}+\\tfrac{1}{z+s}-\\tfrac{2}{z}) = ${sig(K * q * NANO * (1 / ((z - s) / 100) + 1 / ((z + s) / 100) - 2 / (z / 100)), 4)}$ V で、$s/z$ が小さいので近い値です。`]],
          set: { cfg: 2, th: 0 },
        };
      }
      const I = r.pick([0.5, 1, 2, 5]), a = r.pick([1, 2, 5, 10]), z = r.pick([0, 1, 2, 5]) * a, which = r.int(0, 1);
      if (which === 0) {
        const m = I * PI * (a / 100) ** 2;
        return {
          q: [`A circular loop of radius $${a}$ cm carries $${I}$ A. What is its magnetic dipole moment, in $\\mathrm{A\\,m^2}$?`, `半径 $${a}$ cm の円形ループに $${I}$ A が流れています。磁気双極子モーメントは何 $\\mathrm{A\\,m^2}$ ですか。`],
          a: { type: 'num', v: m, rel: 0.01, unit: ['A m²', 'A m²'] },
          hint: ['$m = IA$, the current times the area enclosed.', '$m = IA$、電流と囲む面積の積です。'],
          sol: [[`$m = I\\pi a^2 = ${I}\\times\\pi\\times${n(a / 100, 2)}^2$.`, `$m = I\\pi a^2 = ${I}\\times\\pi\\times${n(a / 100, 2)}^2$ です。`], [`$m = ${sig(m, 4)}\\ \\mathrm{A\\,m^2}$, along the axis by the right-hand rule; far away the loop's field is that of this dipole.`, `$m = ${sig(m, 4)}\\ \\mathrm{A\\,m^2}$ で、向きは右手の規則による軸の向きです。遠くでのループの場はこの双極子の場です。`]],
          set: { cfg: 4 },
        };
      }
      const B = (MU0 * I * (a / 100) ** 2) / (2 * Math.pow((a / 100) ** 2 + (z / 100) ** 2, 1.5)) * 1e6;
      return {
        q: [`A circular loop of radius $${a}$ cm carries $${I}$ A. Find the field on its axis ${z ? `$${z}$ cm from the centre` : 'at the centre'}, in microtesla.`, `半径 $${a}$ cm の円形ループに $${I}$ A が流れています。軸上で${z ? `中心から $${z}$ cm の点` : '中心'}での磁場をマイクロテスラで求めてください。`],
        a: { type: 'num', v: B, rel: 0.01, unit: ['μT', 'μT'] },
        hint: ['Biot–Savart on the axis: $B = \\dfrac{\\mu_0Ia^2}{2(a^2+z^2)^{3/2}}$.', '軸上のビオ・サバールの法則：$B = \\dfrac{\\mu_0Ia^2}{2(a^2+z^2)^{3/2}}$ です。'],
        sol: [[`Every element of the loop is at distance $\\sqrt{a^2+z^2}$ and its field has axial part $\\dfrac{\\mu_0I\\,d\\ell}{4\\pi(a^2+z^2)}\\cdot\\dfrac{a}{\\sqrt{a^2+z^2}}$; the sideways parts cancel round the loop.`, `ループのどの要素も距離 $\\sqrt{a^2+z^2}$ にあり、その場の軸方向の成分は $\\dfrac{\\mu_0I\\,d\\ell}{4\\pi(a^2+z^2)}\\cdot\\dfrac{a}{\\sqrt{a^2+z^2}}$ です。横向きの成分はループ一周で打ち消し合います。`], [`$B = ${sig(B, 4)}\\ \\mu\\mathrm{T}$${z ? `; the dipole formula $\\mu_0m/2\\pi z^3$ would give $${sig(MU0 * I * PI * (a / 100) ** 2 / (2 * PI * (z / 100) ** 3) * 1e6, 4)}\\ \\mu\\mathrm{T}$` : ''}.`, `$B = ${sig(B, 4)}\\ \\mu\\mathrm{T}$ です。${z ? `双極子の式 $\\mu_0m/2\\pi z^3$ なら $${sig(MU0 * I * PI * (a / 100) ** 2 / (2 * PI * (z / 100) ** 3) * 1e6, 4)}\\ \\mu\\mathrm{T}$ になります。` : ''}`]],
        set: { cfg: 4, th: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        // charges on the axis; find the power of the first surviving term beyond order L
        const shapes = [
          [{ q: 1, z: 1 }, { q: 1, z: -1 }], [{ q: 1, z: 1 }, { q: -1, z: -1 }], [{ q: 1, z: 1 }, { q: -2, z: 0 }, { q: 1, z: -1 }], [{ q: 1, z: 1 }],
          [{ q: 2, z: 1 }, { q: -1, z: -1 }], [{ q: 1, z: 2 }, { q: -1, z: 1 }, { q: -1, z: -1 }, { q: 1, z: -2 }], [{ q: 1, z: 1 }, { q: -3, z: 0 }, { q: 1, z: -1 }], [{ q: -1, z: 2 }, { q: 2, z: 1 }, { q: -1, z: 0 }],
        ];
        const ch = r.pick(shapes), Lt = r.int(0, 1);
        let lst = Lt + 1; while (lst < 8 && Math.abs(axial(ch, lst)) < 1e-12) lst++;
        const names = [['monopole', '単極子'], ['dipole', '双極子']][Lt];
        const mom = L0m(ch);
        return {
          q: [`Point charges ${listEn(chText(ch))} lie on the $z$-axis. You keep the multipole expansion up to and including the ${names[0]} term. The error on the axis then falls as $r^{-n}$ for large $r$. What is $n$?`, `点電荷 ${chText(ch).join('、')} が $z$ 軸上にあります。多重極展開を${names[1]}の項まで残します。このとき軸上の誤差は、大きな $r$ で $r^{-n}$ のように減ります。$n$ はいくつですか。`],
          a: { type: 'int', v: lst + 1 },
          hint: ['On the axis $V = \\sum_\\ell M_\\ell/r^{\\ell+1}$ with $M_\\ell = \\sum q_iz_i^\\ell$. Find the first non-zero $M_\\ell$ beyond the terms you kept.', '軸上では $V = \\sum_\\ell M_\\ell/r^{\\ell+1}$、$M_\\ell = \\sum q_iz_i^\\ell$ です。残した項より先で最初に 0 でない $M_\\ell$ を探します。'],
          sol: [[`$M_0, M_1, M_2, M_3 = ${mom.join(',\\ ')}$ (in units of $q$ and $a$).`, `$M_0, M_1, M_2, M_3 = ${mom.join(',\\ ')}$ です（$q$ と $a$ を単位とします）。`], [`The first non-zero moment beyond order ${Lt} is $M_${lst}$, so the error falls as $r^{-${lst + 1}}$: a term that vanishes leaves the error unchanged, which is why the slopes in the figure can skip a step.`, `次数 ${Lt} より先で最初に 0 でないのは $M_${lst}$ なので、誤差は $r^{-${lst + 1}}$ で減ります。消える項は誤差を変えないので、図の傾きは一段飛ぶことがあります。`]],
        };
      }
      if (form === 1) {
        const s = r.pick([0.2, 0.4, 0.6, 1, 2]);
        return {
          q: [`Charges $+q$ at $z = ${s / 2}$ and $-q$ at $z = -${s / 2}$. On the axis, to leading order in $1/z$, what is the relative error $(V - V_{\\rm dip})/V_{\\rm dip}$ of the dipole approximation? Write it as a function of $z$.`, `$z = ${s / 2}$ に $+q$、$z = -${s / 2}$ に $-q$ があります。軸上で、$1/z$ の最低次の近似で、双極子近似の相対誤差 $(V - V_{\\rm dip})/V_{\\rm dip}$ はいくらですか。$z$ の関数として書いてください。`],
          a: { type: 'expr', v: `${n(s * s / 4, 4)}/z^2`, vars: ['z'], dom: { z: [3, 8] }, lhs: ['$\\dfrac{V-V_{\\rm dip}}{V_{\\rm dip}} \\approx$', '$\\dfrac{V-V_{\\rm dip}}{V_{\\rm dip}} \\approx$'] },
          hint: ['Combine $\\dfrac{q}{z-h}-\\dfrac{q}{z+h} = \\dfrac{2qh}{z^2-h^2}$ with $h = s/2$, and expand.', '$h = s/2$ として $\\dfrac{q}{z-h}-\\dfrac{q}{z+h} = \\dfrac{2qh}{z^2-h^2}$ をまとめ、展開します。'],
          sol: [[`$V = \\dfrac{2qh}{z^2}\\left(1-\\dfrac{h^2}{z^2}\\right)^{-1} = V_{\\rm dip}\\left(1+\\dfrac{h^2}{z^2}+\\cdots\\right)$ with $V_{\\rm dip} = qs/z^2$.`, `$V = \\dfrac{2qh}{z^2}\\left(1-\\dfrac{h^2}{z^2}\\right)^{-1} = V_{\\rm dip}\\left(1+\\dfrac{h^2}{z^2}+\\cdots\\right)$、ただし $V_{\\rm dip} = qs/z^2$ です。`], [`The relative error is $h^2/z^2 = ${n(s * s / 4, 4)}/z^2$: there is no $1/z$ term because the pair has no quadrupole moment, so the error falls as $z^{-2}$ relative, $z^{-4}$ absolute.`, `相対誤差は $h^2/z^2 = ${n(s * s / 4, 4)}/z^2$ です。対には四重極モーメントがないので $1/z$ の項はなく、誤差は相対で $z^{-2}$、絶対値で $z^{-4}$ のように減ります。`]],
          set: { cfg: 1, th: 0 },
        };
      }
      const pc = r.pick([1, 2, 5, 10, 20]), z = 1 / Math.sqrt(Math.pow(1 + pc / 100, 2 / 3) - 1);
      return {
        q: [`On the axis of a current loop of radius $a$, the point-dipole formula overestimates the true field. At what distance $z/a$ from the centre is the overestimate $${pc}\\%$? Three significant figures.`, `電流ループ（半径 $a$）の軸上では、点双極子の式は本当の場を大きめに見積もります。その過大評価が $${pc}\\%$ になるのは中心から距離 $z/a$ がいくらのときですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: z, rel: 0.005 },
        hint: ['$B_{\\rm dip}/B = (a^2+z^2)^{3/2}/z^3 = (1+a^2/z^2)^{3/2}$.', '$B_{\\rm dip}/B = (a^2+z^2)^{3/2}/z^3 = (1+a^2/z^2)^{3/2}$ です。'],
        sol: [[`Solve $(1+a^2/z^2)^{3/2} = ${n(1 + pc / 100, 2)}$: $a^2/z^2 = ${n(1 + pc / 100, 2)}^{2/3} - 1 = ${n(Math.pow(1 + pc / 100, 2 / 3) - 1, 5)}$.`, `$(1+a^2/z^2)^{3/2} = ${n(1 + pc / 100, 2)}$ を解くと、$a^2/z^2 = ${n(1 + pc / 100, 2)}^{2/3} - 1 = ${n(Math.pow(1 + pc / 100, 2 / 3) - 1, 5)}$ です。`], [`$z/a = ${sig(z, 3)}$. For small errors $\\varepsilon \\approx \\tfrac32(a/z)^2$, the $r^{-2}$ law the figure measures.`, `$z/a = ${sig(z, 3)}$ です。誤差が小さいときは $\\varepsilon \\approx \\tfrac32(a/z)^2$ で、図で測った $r^{-2}$ の法則です。`]],
        set: z >= 1.5 && z <= 8 ? { cfg: 4, th: 0, r: Math.round(z * 10) / 10 } : { cfg: 4, th: 0 },
      };
    },
  ];
  // a few non-zero charges in nC; the axial moments M_0..M_3 of an axis cluster, as TeX numbers
  function L0(r, k) { const out = []; for (let i = 0; i < k; i++) out.push(r.nz(-4, 4)); return out; }
  function L0m(ch) { return [0, 1, 2, 3].map((l) => n(axial(ch, l), 3)); }
})();
